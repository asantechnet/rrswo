<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Service\SaveServiceRequest;
use App\Http\Resources\ServiceResource;
use App\Models\Service;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ServiceController extends Controller
{
    public function index(Request $request)
    {
        $input = $request->validate(['search' => ['nullable', 'string', 'max:100'], 'per_page' => ['nullable', 'integer', 'min:1', 'max:50']]);
        $query = Service::query()->with('translations')->orderBy('id');
        if ($search = trim($input['search'] ?? '')) {
            $query->whereHas('translations', fn ($query) => $query->where('title', 'like', "%{$search}%"));
        }

        return ServiceResource::collection($query->paginate($input['per_page'] ?? 12));
    }

    public function publicIndex(Request $request)
    {
        $input = $request->validate(['locale' => ['required', 'in:en,fa,ps']]);
        $services = Service::query()->with(['translations' => fn ($query) => $query->where('locale', $input['locale'])])->orderBy('id')->get();

        return response()->json(['data' => $services->map(fn ($service) => [
            'id' => $service->id,
            'icon' => $service->icon,
            'translation' => $service->translations->first()?->only(['title', 'description', 'focus']),
        ])]);
    }

    public function store(SaveServiceRequest $request): ServiceResource
    {
        return new ServiceResource(DB::transaction(fn () => $this->persist(new Service, $request->validated())));
    }

    public function show(Service $service): ServiceResource
    {
        return new ServiceResource($service->load('translations'));
    }

    public function update(SaveServiceRequest $request, Service $service): ServiceResource
    {
        return new ServiceResource(DB::transaction(fn () => $this->persist($service, $request->validated())));
    }

    public function destroy(Service $service)
    {
        $service->delete();

        return response()->noContent();
    }

    private function persist(Service $service, array $input): Service
    {
        $service->fill(['icon' => $input['icon']])->save();
        foreach (['en', 'fa', 'ps'] as $locale) {
            $entry = $input['translations'][$locale] ?? null;
            if (! is_array($entry) || ! filled($entry['title'] ?? null)) {
                $service->translations()->where('locale', $locale)->delete();

                continue;
            }
            $service->translations()->updateOrCreate(['locale' => $locale], $entry);
        }

        return $service->load('translations');
    }
}
