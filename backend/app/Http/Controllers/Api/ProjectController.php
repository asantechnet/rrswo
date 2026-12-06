<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Project\SaveProjectRequest;
use App\Http\Resources\ProjectResource;
use App\Models\Project;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ProjectController extends Controller
{
    public function index(Request $request)
    {
        $input = $request->validate(['search' => ['nullable', 'string', 'max:100'], 'project_status' => ['nullable', 'in:ongoing,completed'], 'publication_status' => ['nullable', 'in:draft,published'], 'per_page' => ['nullable', 'integer', 'min:1', 'max:50']]);
        $query = Project::query()->with('translations')->latest('id');
        if ($search = trim($input['search'] ?? '')) {
            $query->where(fn ($q) => $q->where('reference', 'like', "%{$search}%")->orWhereHas('translations', fn ($q) => $q->where('title', 'like', "%{$search}%")->orWhere('donor', 'like', "%{$search}%")));
        }
        foreach (['project_status', 'publication_status'] as $field) {
            if (! empty($input[$field])) {
                $query->where($field, $input[$field]);
            }
        }

        return ProjectResource::collection($query->paginate($input['per_page'] ?? 12));
    }

    public function publicIndex(Request $request)
    {
        $input = $request->validate(['locale' => ['required', 'in:en,fa,ps'], 'status' => ['required', 'in:ongoing,completed'], 'per_page' => ['nullable', 'integer', 'min:1', 'max:50']]);
        $projects = Project::query()->where('publication_status', 'published')->where('project_status', $input['status'])->with(['translations' => fn ($q) => $q->where('locale', $input['locale'])])->latest('id')->paginate($input['per_page'] ?? 12);

        return response()->json(['data' => $projects->getCollection()->map(fn ($project) => ['id' => $project->id, 'reference' => $project->reference, 'start_date' => $project->start_date, 'end_date' => $project->end_date, 'translation' => $project->translations->first()?->only(['title', 'donor'])]), 'meta' => ['current_page' => $projects->currentPage(), 'last_page' => $projects->lastPage(), 'total' => $projects->total()]]);
    }

    public function store(SaveProjectRequest $request): ProjectResource
    {
        return new ProjectResource(DB::transaction(fn () => $this->persist(new Project, $request->validated())));
    }

    public function show(Project $project): ProjectResource
    {
        return new ProjectResource($project->load('translations'));
    }

    public function update(SaveProjectRequest $request, Project $project): ProjectResource
    {
        return new ProjectResource(DB::transaction(fn () => $this->persist($project, $request->validated())));
    }

    public function destroy(Project $project)
    {
        $project->delete();

        return response()->noContent();
    }

    private function persist(Project $project, array $input): Project
    {
        $project->fill($input)->save();
        foreach (['en', 'fa', 'ps'] as $locale) {
            $entry = $input['translations'][$locale] ?? null;
            if (! is_array($entry) || ! filled($entry['title'] ?? null)) {
                $project->translations()->where('locale', $locale)->delete();

                continue;
            } $project->translations()->updateOrCreate(['locale' => $locale], $entry);
        }

        return $project->load('translations');
    }
}
