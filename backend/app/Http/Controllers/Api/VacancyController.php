<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Vacancy\SaveVacancyRequest;
use App\Http\Resources\VacancyResource;
use App\Models\Vacancy;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class VacancyController extends Controller
{
    public function index(Request $request)
    {
        $input = $request->validate(['search' => ['nullable', 'string', 'max:100'], 'status' => ['nullable', Rule::in(['draft', 'published'])], 'sort' => ['nullable', Rule::in(['updated_at', 'closing_date', 'title'])], 'direction' => ['nullable', Rule::in(['asc', 'desc'])], 'per_page' => ['integer', 'min:1', 'max:50']]);
        $query = Vacancy::query()->with('translations');
        if ($search = trim($input['search'] ?? '')) {
            $query->whereHas('translations', fn ($q) => $q->where('title', 'like', "%$search%")->orWhere('department', 'like', "%$search%"));
        }
        if (isset($input['status'])) {
            $query->where('status', $input['status']);
        }
        $sort = $input['sort'] ?? 'updated_at';
        $direction = $input['direction'] ?? 'desc';
        if ($sort === 'title') {
            $query->orderByRaw('(SELECT title FROM vacancy_translations WHERE vacancy_id = vacancies.id AND locale = ?) '.($direction === 'asc' ? 'asc' : 'desc'), ['en']);
        } else {
            $query->orderBy($sort, $direction);
        }

        return VacancyResource::collection($query->orderByDesc('id')->paginate($input['per_page'] ?? 12));
    }

    public function store(SaveVacancyRequest $request): VacancyResource
    {
        $job = DB::transaction(function () use ($request) {
            DB::table('vacancy_slug_locks')->where('id', 1)->lockForUpdate()->first();
            $input = $request->validated();
            $base = rtrim(Str::limit(Str::slug(data_get($input, 'translations.en.title', '')), 160, ''), '-') ?: 'job-'.strtolower((string) Str::ulid());
            $slug = $base;
            for ($suffix = 1; Vacancy::where('slug', $slug)->exists(); $suffix++) {
                $slug = $base.'-'.$suffix;
            }

            return $this->persist(new Vacancy(['slug' => $slug]), $input);
        });

        return new VacancyResource($job->load('translations'));
    }

    public function show(Vacancy $vacancy): VacancyResource
    {
        return new VacancyResource($vacancy->load('translations'));
    }

    public function update(SaveVacancyRequest $request, Vacancy $vacancy): VacancyResource
    {
        $job = DB::transaction(fn () => $this->persist($vacancy, $request->validated()));

        return new VacancyResource($job->load('translations'));
    }

    public function destroy(Vacancy $vacancy)
    {
        $vacancy->delete();

        return response()->noContent();
    }

    private function persist(Vacancy $job, array $input): Vacancy
    {
        $job->fill(collect($input)->only(['status', 'closing_date'])->all());
        $job->save();
        foreach (['en', 'fa', 'ps'] as $locale) {
            $entry = $input['translations'][$locale] ?? [];
            $job->translations()->updateOrCreate(['locale' => $locale], collect(['title' => null, 'summary' => null, 'description' => null, 'department' => null, 'employment_type' => null, 'location' => null])->merge($entry)->all());
        }

        return $job;
    }
}
