<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Information\SaveInformationEntryRequest;
use App\Models\InformationEntry;
use App\Models\MediaItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Throwable;

class InformationEntryController extends Controller
{
    public function index(Request $request, string $type): JsonResponse
    {
        $input = $request->validate(['search' => ['nullable', 'string', 'max:100'], 'status' => ['nullable', Rule::in(['draft', 'published'])], 'sort' => ['nullable', Rule::in(['updated_at', 'created_at', 'title'])], 'per_page' => ['nullable', 'integer', 'min:1', 'max:50']]);
        $query = InformationEntry::query()->with('media')->where('type', $type);
        if ($search = trim($input['search'] ?? '')) {
            $field = $type === 'success-story' ? 'caption' : 'title';
            $query->where(function ($nested) use ($field, $search): void {
                foreach (['en', 'fa', 'ps'] as $locale) {
                    $nested->orWhere("translations->$locale->$field", 'like', '%'.$search.'%');
                }
            });
        }
        if (! empty($input['status'])) {
            $query->where('status', $input['status']);
        }
        $sort = $input['sort'] ?? 'updated_at';
        if ($sort === 'title') {
            $field = $type === 'success-story' ? 'caption' : 'title';
            $query->orderBy("translations->en->$field");
        } else {
            $query->orderByDesc($sort);
        }
        $query->orderByDesc('id');
        $results = $query->paginate($input['per_page'] ?? 12);

        return response()->json(['data' => $results->getCollection()->map(fn (InformationEntry $entry) => $this->adminData($entry)), 'meta' => ['last_page' => $results->lastPage(), 'total' => $results->total()]]);
    }

    public function show(string $type, int $id): JsonResponse
    {
        return response()->json(['data' => $this->adminData($this->find($type, $id)->load('media'))]);
    }

    public function publicIndex(Request $request, string $type): JsonResponse
    {
        $input = $request->validate(['locale' => ['required', Rule::in(['en', 'fa', 'ps'])]]);
        $entries = InformationEntry::query()->with('media')->where('type', $type)->where('status', 'published')->latest('id')->get();

        return response()->json(['data' => $entries->filter(fn (InformationEntry $entry) => ! empty($entry->translations[$input['locale']]))->map(fn (InformationEntry $entry) => [
            'id' => $entry->id,
            'translation' => $entry->translations[$input['locale']],
            'start_date' => $entry->start_date,
            'end_date' => $entry->end_date,
            'legacy_report_year' => $entry->legacy_report_year,
            'has_pdf' => $entry->pdf_path !== null,
            'image' => $entry->media?->url(),
        ])->values()]);
    }

    public function pdf(string $type, int $id): StreamedResponse
    {
        $entry = InformationEntry::query()->where('type', $type)->where('status', 'published')->findOrFail($id);
        abort_unless($this->isManagedPdf($entry->pdf_path) && Storage::disk('local')->exists($entry->pdf_path), 404);

        return Storage::disk('local')->download($entry->pdf_path, $type.'-'.$entry->id.'.pdf', ['Content-Type' => 'application/pdf', 'X-Content-Type-Options' => 'nosniff', 'Cache-Control' => 'private, no-store']);
    }

    public function store(SaveInformationEntryRequest $request, string $type): JsonResponse
    {
        return $this->save($request, $type, null);
    }

    public function update(SaveInformationEntryRequest $request, string $type, int $id): JsonResponse
    {
        return $this->save($request, $type, $id);
    }

    public function destroy(string $type, int $id): JsonResponse
    {
        $path = DB::transaction(function () use ($type, $id): ?string {
            $entry = InformationEntry::query()->where('type', $type)->lockForUpdate()->findOrFail($id);
            $path = $entry->pdf_path;
            $entry->delete();

            return $path;
        });
        $this->deletePdf($path);

        return response()->json(null, 204);
    }

    private function save(SaveInformationEntryRequest $request, string $type, ?int $id): JsonResponse
    {
        $fields = $type === 'success-story' ? ['caption'] : ($type === 'policies' ? ['title', 'description'] : ['title']);
        $input = $request->validated();
        $newPath = null;
        $newName = null;
        if ($request->hasFile('pdf')) {
            $originalName = basename(str_replace('\\', '/', $request->file('pdf')->getClientOriginalName()));
            $newName = mb_substr(preg_replace('/[\x00-\x1f\x7f]/u', '', $originalName) ?: 'document.pdf', 0, 200);
            $newPath = $request->file('pdf')->store('information-pdfs', 'local');
            if (! $newPath) {
                abort(503, 'The PDF could not be stored.');
            }
        }
        $oldPath = null;
        try {
            $entry = DB::transaction(function () use ($type, $id, $input, $fields, $newPath, $newName, &$oldPath): InformationEntry {
                $entry = $id ? InformationEntry::query()->where('type', $type)->lockForUpdate()->findOrFail($id) : new InformationEntry(['type' => $type]);
                if ($type === 'success-story') {
                    MediaItem::query()->whereKey($input['media_id'])->lockForUpdate()->firstOrFail();
                }
                $remove = (bool) ($input['remove_pdf'] ?? false);
                $path = $newPath ?: ($remove ? null : $entry->pdf_path);
                if ($type === 'reports' && ! $path) {
                    throw ValidationException::withMessages(['pdf' => 'A PDF is required.']);
                }
                $oldPath = $path !== $entry->pdf_path ? $entry->pdf_path : null;
                $translations = [];
                foreach (['en', 'fa', 'ps'] as $locale) {
                    $translation = $input['translations'][$locale] ?? [];
                    if (is_array($translation) && filled($translation[$fields[0]] ?? null)) {
                        $translations[$locale] = collect($translation)->only($fields)->all();
                    }
                }
                $startDate = $type === 'reports' ? ($input['start_date'] ?? null) : null;
                $endDate = $type === 'reports' ? ($input['end_date'] ?? null) : null;
                $pdfName = $newPath ? $newName : ($remove ? null : $entry->pdf_name);
                $entry->fill(['status' => $input['status'], 'translations' => $translations, 'start_date' => $startDate, 'end_date' => $endDate, 'media_id' => $type === 'success-story' ? $input['media_id'] : null, 'pdf_path' => $type === 'success-story' ? null : $path, 'pdf_name' => $type === 'success-story' ? null : $pdfName]);
                if ($startDate || $endDate) {
                    $entry->legacy_report_year = null;
                }
                $entry->save();

                return $entry->load('media');
            });
        } catch (Throwable $exception) {
            $this->deletePdf($newPath);
            throw $exception;
        }
        $this->deletePdf($oldPath);

        return response()->json(['data' => $this->adminData($entry)], $id ? 200 : 201);
    }

    private function find(string $type, int $id): InformationEntry
    {
        return InformationEntry::query()->where('type', $type)->findOrFail($id);
    }

    private function adminData(InformationEntry $entry): array
    {
        return ['id' => $entry->id, 'status' => $entry->status, 'translations' => $entry->translations, 'start_date' => $entry->start_date, 'end_date' => $entry->end_date, 'legacy_report_year' => $entry->legacy_report_year, 'media_id' => $entry->media_id, 'image' => $entry->media?->url(), 'has_pdf' => $entry->pdf_path !== null, 'pdf_name' => $entry->pdf_name, 'created_at' => $entry->created_at?->toDateString()];
    }

    private function deletePdf(?string $path): void
    {
        if ($this->isManagedPdf($path) && ! Storage::disk('local')->delete($path)) {
            Log::warning('Could not remove an information PDF.', ['path' => $path]);
        }
    }

    private function isManagedPdf(?string $path): bool
    {
        return $path !== null && preg_match('~\Ainformation-pdfs/[a-zA-Z0-9]{40}\.pdf\z~', $path) === 1;
    }
}
