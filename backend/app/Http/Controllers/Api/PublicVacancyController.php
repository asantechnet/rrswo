<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Vacancy;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PublicVacancyController extends Controller
{
    private function eligible(string $locale)
    {
        return Vacancy::query()->where('status', 'published')->whereDate('closing_date', '>=', now('Asia/Kabul')->toDateString())
            ->whereHas('translations', function ($q) use ($locale) {
                $q->where('locale', $locale);
                foreach (['title', 'summary', 'department', 'employment_type', 'location'] as $field) {
                    $q->whereNotNull($field)->where($field, '!=', '');
                }
                $q->whereNotNull('description');
            })->with(['translations' => fn ($q) => $q->where('locale', $locale)]);
    }

    private function shape(Vacancy $job): array
    {
        $t = $job->translations->first();

        return ['id' => $job->id, 'slug' => $job->slug, 'closing_date' => $job->closing_date, 'title' => $t->title, 'summary' => $t->summary, 'description' => $t->description, 'department' => $t->department, 'employment_type' => $t->employment_type, 'location' => $t->location];
    }

    public function index(Request $request)
    {
        $input = $request->validate(['locale' => ['required', Rule::in(['en', 'fa', 'ps'])], 'search' => ['nullable', 'string', 'max:100'], 'department' => ['nullable', 'string', 'max:255'], 'employment_type' => ['nullable', 'string', 'max:255'], 'location' => ['nullable', 'string', 'max:255'], 'departments' => ['nullable', 'array', 'max:50'], 'departments.*' => ['string', 'max:255'], 'employment_types' => ['nullable', 'array', 'max:50'], 'employment_types.*' => ['string', 'max:255'], 'locations' => ['nullable', 'array', 'max:50'], 'locations.*' => ['string', 'max:255'], 'exclude' => ['nullable', 'integer'], 'per_page' => ['integer', 'min:1', 'max:50']]);
        $locale = $input['locale'];
        $query = $this->eligible($locale);
        $options = $this->eligible($locale)->get()->flatMap->translations;
        foreach (['department', 'employment_type', 'location'] as $field) {
            if (! empty($input[$field])) {
                $query->whereHas('translations', fn ($q) => $q->where('locale', $locale)->where($field, $input[$field]));
            }
        }
        foreach (['department' => 'departments', 'employment_type' => 'employment_types', 'location' => 'locations'] as $field => $parameter) {
            if (! empty($input[$parameter])) {
                $query->whereHas('translations', fn ($q) => $q->where('locale', $locale)->whereIn($field, $input[$parameter]));
            }
        }
        if ($search = trim($input['search'] ?? '')) {
            $query->whereHas('translations', fn ($q) => $q->where('locale', $locale)->where(fn ($q) => $q->where('title', 'like', "%$search%")->orWhere('summary', 'like', "%$search%")->orWhere('department', 'like', "%$search%")));
        }
        if (! empty($input['exclude'])) {
            $query->where('id', '!=', $input['exclude']);
        }
        $page = $query->orderBy('closing_date')->orderByDesc('id')->paginate($input['per_page'] ?? 12)->through(fn ($job) => $this->shape($job));

        return response()->json(array_merge($page->toArray(), ['filters' => collect(['department', 'employment_type', 'location'])->mapWithKeys(fn ($field) => [$field => $options->pluck($field)->filter()->unique()->sort()->values()])]));
    }

    public function show(Request $request, string $slug)
    {
        $input = $request->validate(['locale' => ['required', Rule::in(['en', 'fa', 'ps'])]]);

        return ['data' => $this->shape($this->eligible($input['locale'])->where('slug', $slug)->firstOrFail())];
    }
}
