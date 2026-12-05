<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Blog\SaveBlogPostRequest;
use App\Http\Resources\BlogPostResource;
use App\Models\BlogPost;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class BlogPostController extends Controller
{
    public function index(Request $request)
    {
        $input = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', Rule::in(['draft', 'published'])],
            'category_id' => ['nullable', 'integer', 'exists:blog_categories,id'],
            'sort' => ['nullable', Rule::in(['updated_at', 'published_at', 'title'])],
            'direction' => ['nullable', Rule::in(['asc', 'desc'])],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:50'],
        ]);
        $query = BlogPost::query()->with(['translations', 'category.translations', 'featuredMedia']);
        if ($search = trim($input['search'] ?? '')) {
            $query->where(function ($nested) use ($search): void {
                $nested->where('slug', 'like', "%{$search}%")
                    ->orWhereHas('translations', fn ($q) => $q->where('title', 'like', "%{$search}%"));
            });
        }
        if (isset($input['status'])) {
            $query->where('status', $input['status']);
        }
        if (isset($input['category_id'])) {
            $query->where('blog_category_id', $input['category_id']);
        }
        $sort = $input['sort'] ?? 'updated_at';
        $direction = $input['direction'] ?? 'desc';
        if ($sort === 'title') {
            $query->orderByRaw('(SELECT title FROM blog_post_translations WHERE blog_post_id = blog_posts.id AND locale = ?) '.($direction === 'asc' ? 'asc' : 'desc'), ['en']);
        } else {
            $query->orderBy($sort, $direction);
        }

        return BlogPostResource::collection($query->orderBy('id', 'desc')->paginate($input['per_page'] ?? 12));
    }

    public function store(SaveBlogPostRequest $request): BlogPostResource
    {
        $post = DB::transaction(function () use ($request) {
            DB::table('blog_slug_locks')->where('id', 1)->lockForUpdate()->first();
            $input = $request->validated();
            $base = Str::slug(data_get($input, 'translations.en.title', ''));
            $base = Str::limit($base, 160, '');
            $base = rtrim($base, '-') ?: 'post-'.strtolower((string) Str::ulid());
            $slug = $base;
            for ($suffix = 1; BlogPost::where('slug', $slug)->exists(); $suffix++) {
                $slug = $base.'-'.$suffix;
            }
            $post = new BlogPost;
            $post->slug = $slug;

            return $this->persist($post, $input);
        });

        return new BlogPostResource($post->load(['translations', 'category.translations', 'featuredMedia']));
    }

    public function show(BlogPost $blogPost): BlogPostResource
    {
        return new BlogPostResource($blogPost->load(['translations', 'category.translations', 'featuredMedia']));
    }

    public function update(SaveBlogPostRequest $request, BlogPost $blogPost): BlogPostResource
    {
        $post = DB::transaction(fn () => $this->persist($blogPost, $request->validated()));

        return new BlogPostResource($post->load(['translations', 'category.translations', 'featuredMedia']));
    }

    public function destroy(BlogPost $blogPost)
    {
        $blogPost->delete();

        return response()->noContent();
    }

    private function persist(BlogPost $post, array $input): BlogPost
    {
        $post->fill(collect($input)->only(['status', 'published_at', 'blog_category_id', 'featured_media_id'])->all());
        if ($post->status === 'published' && ! $post->published_at) {
            $post->published_at = now()->toDateString();
        }
        $post->save();
        foreach (['en', 'fa', 'ps'] as $locale) {
            $translation = $input['translations'][$locale] ?? [];
            if (! array_filter($translation, fn ($value) => $value !== null && $value !== '' && $value !== [])) {
                // Keep the row and its original legacy fields, if any.
                $post->translations()->where('locale', $locale)->update(['title' => null, 'body' => null, 'reading_minutes' => null]);

                continue;
            }
            $post->translations()->updateOrCreate(['locale' => $locale], collect($translation)->only(['title', 'body', 'reading_minutes'])->all());
        }

        return $post;
    }
}
