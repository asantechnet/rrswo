<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Program\SaveProgramRequest;
use App\Http\Resources\ProgramResource;
use App\Models\Program;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class ProgramController extends Controller
{
    public function index(Request $request)
    {
        $input = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', Rule::in(['draft', 'published'])],
            'category_id' => ['nullable', 'integer', Rule::exists('program_categories', 'id')],
            'sort' => ['nullable', Rule::in(['updated_at', 'published_at', 'title'])],
            'direction' => ['nullable', Rule::in(['asc', 'desc'])],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:50'],
        ]);
        $query = Program::query()->with(['translations', 'category.translations', 'featuredMedia']);

        if ($search = trim($input['search'] ?? '')) {
            $query->where(function ($nested) use ($search): void {
                $nested->where('slug', 'like', "%{$search}%")
                    ->orWhereHas('translations', fn ($translation) => $translation
                        ->where('title', 'like', "%{$search}%")
                        ->orWhere('location', 'like', "%{$search}%"))
                    ->orWhereHas('category.translations', fn ($translation) => $translation
                        ->where('name', 'like', "%{$search}%"));
            });
        }
        if (isset($input['status'])) {
            $query->where('status', $input['status']);
        }
        if (isset($input['category_id'])) {
            $query->where('program_category_id', $input['category_id']);
        }

        $sort = $input['sort'] ?? 'updated_at';
        $direction = $input['direction'] ?? 'desc';
        if ($sort === 'title') {
            $query->orderByRaw('(SELECT title FROM program_translations WHERE program_id = programs.id AND locale = ?) '.($direction === 'asc' ? 'asc' : 'desc'), ['en']);
        } else {
            $query->orderBy($sort, $direction);
        }

        return ProgramResource::collection($query->orderByDesc('id')->paginate($input['per_page'] ?? 12));
    }

    public function store(SaveProgramRequest $request): ProgramResource
    {
        $program = DB::transaction(function () use ($request): Program {
            DB::table('program_slug_locks')->where('id', 1)->lockForUpdate()->first();
            $input = $request->validated();
            $base = rtrim(Str::limit(Str::slug(data_get($input, 'translations.en.title', '')), 160, ''), '-') ?: 'program-'.strtolower((string) Str::ulid());
            $slug = $base;
            for ($suffix = 1; Program::where('slug', $slug)->exists(); $suffix++) {
                $slug = $base.'-'.$suffix;
            }

            return $this->persist(new Program(['slug' => $slug]), $input);
        });

        return new ProgramResource($program->load(['translations', 'category.translations', 'featuredMedia']));
    }

    public function show(Program $program): ProgramResource
    {
        return new ProgramResource($program->load(['translations', 'category.translations', 'featuredMedia']));
    }

    public function update(SaveProgramRequest $request, Program $program): ProgramResource
    {
        $program = DB::transaction(fn (): Program => $this->persist($program, $request->validated()));

        return new ProgramResource($program->load(['translations', 'category.translations', 'featuredMedia']));
    }

    public function destroy(Program $program)
    {
        $program->delete();

        return response()->noContent();
    }

    /**
     * @param  array{status: string, published_at?: string|null, program_category_id?: int|null, featured_media_id?: int|null, translations: array<string, array<string, string|null>>}  $input
     */
    private function persist(Program $program, array $input): Program
    {
        $program->fill(collect($input)->only(['status', 'published_at', 'program_category_id', 'featured_media_id'])->all());
        if ($program->status === 'published' && ! $program->published_at) {
            $program->published_at = now('Asia/Kabul')->toDateString();
        }
        $program->save();

        foreach (['en', 'fa', 'ps'] as $locale) {
            $entry = $input['translations'][$locale] ?? [];
            $program->translations()->updateOrCreate(
                ['locale' => $locale],
                collect(['title' => null, 'description' => null, 'location' => null])->merge($entry)->all(),
            );
        }

        return $program;
    }
}
