<?php

namespace App\Http\Controllers\Api;

use App\Blog\BlogText;
use App\Http\Controllers\Controller;
use App\Models\Program;
use App\Models\ProgramCategory;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PublicProgramController extends Controller
{
    private function eligible(string $locale)
    {
        return Program::query()->publiclyEligible($locale)->with([
            'translations' => fn ($query) => $query->where('locale', $locale),
            'category.translations' => fn ($query) => $query->where('locale', $locale),
            'featuredMedia',
        ]);
    }

    private function shape(Program $program): array
    {
        $translation = $program->translations->first();
        $category = $program->category?->translations->first();

        return [
            'id' => $program->id,
            'slug' => $program->slug,
            'published_at' => $program->published_at,
            'image' => $program->featuredMedia?->url(),
            'category' => $category?->name,
            'title' => $translation->title,
            'description' => $translation->description,
            'excerpt' => BlogText::excerpt($translation->description),
            'location' => $translation->location,
        ];
    }

    public function index(Request $request)
    {
        $input = $request->validate([
            'locale' => ['required', Rule::in(['en', 'fa', 'ps'])],
            'search' => ['nullable', 'string', 'max:100'],
            'categories' => ['nullable', 'array'],
            'categories.*' => ['integer', Rule::exists('program_categories', 'id')],
            'exclude' => ['nullable', 'integer'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:50'],
        ]);
        $query = $this->eligible($input['locale']);

        if ($search = trim($input['search'] ?? '')) {
            $query->where(function ($nested) use ($input, $search): void {
                $nested->whereHas('translations', function ($translation) use ($input, $search): void {
                    $translation->where('locale', $input['locale'])->where(function ($fields) use ($search): void {
                        $fields->where('title', 'like', "%{$search}%")
                            ->orWhere('location', 'like', "%{$search}%")
                            ->orWhere('description', 'like', "%{$search}%");
                    });
                })->orWhereHas('category.translations', function ($category) use ($input, $search): void {
                    $category->where('locale', $input['locale'])->where('name', 'like', "%{$search}%");
                });
            });
        }
        if (! empty($input['categories'])) {
            $query->whereIn('program_category_id', $input['categories']);
        }
        if (! empty($input['exclude'])) {
            $query->where('id', '!=', $input['exclude']);
        }

        return $query->orderByDesc('published_at')->orderByDesc('id')
            ->paginate($input['per_page'] ?? 12)
            ->through(fn (Program $program): array => $this->shape($program));
    }

    public function categories(Request $request): array
    {
        $locale = $request->validate(['locale' => ['required', Rule::in(['en', 'fa', 'ps'])]])['locale'];

        return ['data' => ProgramCategory::query()
            ->whereHas('programs', fn ($programs) => $programs->publiclyEligible($locale))
            ->with(['translations' => fn ($translations) => $translations->where('locale', $locale)])
            ->orderByDesc('id')
            ->get()
            ->map(fn (ProgramCategory $category) => ['id' => $category->id, 'slug' => $category->slug, 'name' => $category->translations->first()?->name])];
    }

    public function show(Request $request, string $slug): array
    {
        $locale = $request->validate(['locale' => ['required', Rule::in(['en', 'fa', 'ps'])]])['locale'];

        return ['data' => $this->shape($this->eligible($locale)->where('slug', $slug)->firstOrFail())];
    }
}
