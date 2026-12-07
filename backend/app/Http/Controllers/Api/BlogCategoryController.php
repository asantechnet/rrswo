<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\BlogCategory;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class BlogCategoryController extends Controller
{
    public function index()
    {
        return BlogCategory::with('translations')->orderBy('slug')->get()->map(fn ($category) => $this->shape($category));
    }

    public function store(Request $request)
    {
        return $this->save($request, new BlogCategory);
    }

    public function update(Request $request, BlogCategory $blogCategory)
    {
        return $this->save($request, $blogCategory);
    }

    public function destroy(BlogCategory $blogCategory)
    {
        $blogCategory->delete();

        return response()->noContent();
    }

    private function save(Request $request, BlogCategory $category)
    {
        $input = $request->validate([
            'names' => ['required', 'array'],
            'names.en' => ['required', 'string', $category->exists ? 'max:255' : 'max:240'],
            'names.fa' => ['nullable', 'string', $category->exists ? 'max:255' : 'max:240'],
            'names.ps' => ['nullable', 'string', $category->exists ? 'max:255' : 'max:240'],
        ]);
        $category = DB::transaction(function () use ($category, $input) {
            if (! $category->exists) {
                DB::table('blog_slug_locks')->where('id', 1)->lockForUpdate()->first();
                $baseName = trim($input['names']['en']);
                $base = rtrim(Str::limit(Str::slug($baseName), 160, ''), '-') ?: 'category-'.strtolower((string) Str::ulid());
                $suffix = 0;
                do {
                    $slug = $base.($suffix ? '-'.$suffix : '');
                    $name = $baseName.($suffix ? ' '.$suffix : '');
                    $taken = BlogCategory::where('slug', $slug)->exists() || DB::table('blog_category_translations')->where('locale', 'en')->whereRaw('LOWER(name) = LOWER(?)', [$name])->exists();
                    if ($taken) {
                        $suffix++;
                    }
                } while ($taken);
                $category->slug = $slug;
                if ($suffix) {
                    foreach (['en', 'fa', 'ps'] as $locale) {
                        if (filled($input['names'][$locale] ?? null)) {
                            $input['names'][$locale] = trim($input['names'][$locale]).' '.$suffix;
                        }
                    }
                }
            }
            $category->save();
            foreach (['en', 'fa', 'ps'] as $locale) {
                if (filled($input['names'][$locale] ?? null)) {
                    $category->translations()->updateOrCreate(['locale' => $locale], ['name' => $input['names'][$locale]]);
                } else {
                    $category->translations()->where('locale', $locale)->delete();
                }
            }

            return $category;
        });

        return $this->shape($category->load('translations'));
    }

    private function shape(BlogCategory $category): array
    {
        return ['id' => $category->id, 'slug' => $category->slug, 'names' => $category->translations->pluck('name', 'locale')];
    }
}
