<?php

namespace App\Http\Controllers\Api;

use App\Blog\BlogText;
use App\Http\Controllers\Controller;
use App\Models\BlogCategory;
use App\Models\BlogPost;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PublicBlogController extends Controller
{
    private function query(string $locale)
    {
        return BlogPost::query()->where('status', 'published')->whereDate('published_at', '<=', now('Asia/Kabul')->toDateString())
            ->whereHas('translations', fn ($q) => $q->where('locale', $locale)->whereNotNull('title')->where('title', '!=', '')->whereNotNull('body')->whereNotNull('reading_minutes'))
            ->with(['translations' => fn ($q) => $q->where('locale', $locale), 'category.translations' => fn ($q) => $q->where('locale', $locale), 'featuredMedia']);
    }

    private function shape(BlogPost $post, ?string $author): array
    {
        $translation = $post->translations->first();

        return ['id' => $post->id, 'slug' => $post->slug, 'published_at' => $post->published_at,
            'image' => $post->featuredMedia?->url(), 'category' => $post->category?->translations->first()?->name,
            'title' => $translation->title, 'body' => $translation->body, 'excerpt' => BlogText::excerpt($translation->body),
            'reading_minutes' => $translation->reading_minutes, 'author' => $author];
    }

    public function index(Request $request)
    {
        $input = $request->validate(['locale' => ['required', Rule::in(['en', 'fa', 'ps'])], 'per_page' => ['integer', 'min:1', 'max:50'], 'exclude' => ['nullable', 'integer'], 'search' => ['nullable', 'string', 'max:100'], 'categories' => ['nullable', 'array', 'max:50'], 'categories.*' => ['integer', 'min:1'], 'include_filters' => ['boolean']]);
        $author = User::query()->orderBy('id')->value('name');
        $posts = $this->query($input['locale'])->when($input['exclude'] ?? null, fn ($q, $id) => $q->where('id', '!=', $id))
            ->when(trim($input['search'] ?? ''), function ($q, $search) use ($input) {
                $escaped = str_replace(['!', '%', '_'], ['!!', '!%', '!_'], $search);
                $q->whereHas('translations', fn ($translation) => $translation->where('locale', $input['locale'])->whereRaw("title LIKE ? ESCAPE '!'", ['%'.$escaped.'%']));
            })
            ->when($input['categories'] ?? [], fn ($q, $categories) => $q->whereIn('blog_category_id', $categories))
            ->orderByDesc('published_at')->orderByDesc('id')->paginate($input['per_page'] ?? 12);

        $result = $posts->through(fn ($post) => $this->shape($post, $author))->toArray();
        if ($input['include_filters'] ?? false) {
            $categoryIds = $this->query($input['locale'])->select('blog_category_id')->whereNotNull('blog_category_id');
            $result['filters']['categories'] = BlogCategory::query()->whereIn('id', $categoryIds)
                ->whereHas('translations', fn ($q) => $q->where('locale', $input['locale']))
                ->with(['translations' => fn ($q) => $q->where('locale', $input['locale'])])->get()
                ->map(fn ($category) => ['id' => $category->id, 'name' => $category->translations->first()->name])
                ->sortBy('name')->values();
        }

        return $result;
    }

    public function show(Request $request, string $slug)
    {
        $input = $request->validate(['locale' => ['required', Rule::in(['en', 'fa', 'ps'])]]);
        $post = $this->query($input['locale'])->where('slug', $slug)->firstOrFail();

        return ['data' => $this->shape($post, User::query()->orderBy('id')->value('name'))];
    }
}
