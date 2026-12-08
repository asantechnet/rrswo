<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ProgramCategory;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ProgramCategoryController extends Controller
{
    public function index()
    {
        return ProgramCategory::with('translations')->orderBy('slug')->get()
            ->map(fn (ProgramCategory $category): array => $this->shape($category));
    }

    public function store(Request $request)
    {
        return $this->save($request, new ProgramCategory);
    }

    public function update(Request $request, ProgramCategory $programCategory)
    {
        return $this->save($request, $programCategory);
    }

    public function destroy(ProgramCategory $programCategory)
    {
        $programCategory->delete();

        return response()->noContent();
    }

    private function save(Request $request, ProgramCategory $category): array
    {
        $input = $request->validate([
            'names' => ['required', 'array'],
            'names.en' => ['required', 'string', $category->exists ? 'max:255' : 'max:240'],
            'names.fa' => ['nullable', 'string', $category->exists ? 'max:255' : 'max:240'],
            'names.ps' => ['nullable', 'string', $category->exists ? 'max:255' : 'max:240'],
        ]);

        $category = DB::transaction(function () use ($category, $input): ProgramCategory {
            if (! $category->exists) {
                DB::table('program_category_slug_locks')->where('id', 1)->lockForUpdate()->first();
                $baseName = trim($input['names']['en']);
                $base = rtrim(Str::limit(Str::slug($baseName), 160, ''), '-')
                    ?: 'category-'.strtolower((string) Str::ulid());
                $suffix = 0;

                do {
                    $slug = $base.($suffix ? '-'.$suffix : '');
                    $name = $baseName.($suffix ? ' '.$suffix : '');
                    $taken = ProgramCategory::where('slug', $slug)->exists()
                        || DB::table('program_category_translations')
                            ->where('locale', 'en')
                            ->whereRaw('LOWER(name) = LOWER(?)', [$name])
                            ->exists();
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
                    $category->translations()->updateOrCreate(
                        ['locale' => $locale],
                        ['name' => $input['names'][$locale]],
                    );
                } else {
                    $category->translations()->where('locale', $locale)->delete();
                }
            }

            return $category;
        });

        return $this->shape($category->load('translations'));
    }

    /** @return array{id: int, slug: string, names: Collection<string, string>} */
    private function shape(ProgramCategory $category): array
    {
        return [
            'id' => $category->id,
            'slug' => $category->slug,
            'names' => $category->translations->pluck('name', 'locale'),
        ];
    }
}
