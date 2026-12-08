<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\BlogPost;
use App\Models\Program;
use App\Models\Project;
use App\Models\Service;
use App\Models\Vacancy;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;

class DashboardOverviewController extends Controller
{
    public function __invoke(Request $request): array
    {
        $locale = $request->validate(['locale' => ['required', 'in:en,fa,ps']])['locale'];
        $today = now('Asia/Kabul')->startOfDay();
        // English is mandatory for publication, so each public post is counted once.
        $published = fn () => BlogPost::query()->publiclyEligible('en');
        $publishedPrograms = fn () => Program::query()->publiclyEligible('en');
        $publishing = collect(range(5, 0))->map(function ($offset) use ($today, $published, $publishedPrograms) {
            $month = $today->copy()->startOfMonth()->subMonths($offset);

            return [
                'id' => $month->format('Y-m'),
                'blogPosts' => $published()->whereDate('published_at', '>=', $month->toDateString())->whereDate('published_at', '<', $month->copy()->addMonth()->toDateString())->count(),
                'activities' => $publishedPrograms()->whereDate('published_at', '>=', $month->toDateString())->whereDate('published_at', '<', $month->copy()->addMonth()->toDateString())->count(),
            ];
        });

        $modules = [
            ['model' => BlogPost::class, 'type' => 'blog', 'path' => 'blog', 'status' => 'status'],
            ['model' => Program::class, 'type' => 'activity', 'path' => 'activities', 'status' => 'status'],
            ['model' => Vacancy::class, 'type' => 'job', 'path' => 'jobs', 'status' => 'status'],
            ['model' => Project::class, 'type' => 'project', 'path' => 'projects', 'status' => 'publication_status'],
            ['model' => Service::class, 'type' => 'service', 'path' => 'services', 'status' => null],
        ];
        $drafts = 0;
        $attention = collect();
        $recent = collect();
        foreach ($modules as $module) {
            $model = $module['model'];
            $status = $module['status'];
            if ($status) {
                $drafts += $model::query()->where($status, 'draft')->count();
                $model::query()->where($status, 'draft')->with('translations')->latest('updated_at')->limit(3)->get()
                    ->each(fn ($record) => $attention->push($this->item($record, $module, $locale) + ['kind' => 'draftContent']));
            }
            $query = $model::query();
            if ($status) {
                $query->where($status, 'published');
            }
            // Optional languages that have no saved translation are unambiguously absent.
            $query->where(fn ($q) => $q->whereDoesntHave('translations', fn ($t) => $t->where('locale', 'fa'))
                ->orWhereDoesntHave('translations', fn ($t) => $t->where('locale', 'ps')))
                ->with('translations')->latest('updated_at')->limit(3)->get()
                ->each(function ($record) use ($attention, $module, $locale) {
                    $missing = collect(['fa', 'ps'])->reject(fn ($language) => $record->translations->contains('locale', $language))->values();
                    $attention->push($this->item($record, $module, $locale) + ['kind' => 'missingTranslation', 'missing' => $missing]);
                });
            $model::query()->with('translations')->latest('updated_at')->limit(4)->get()
                ->each(fn ($record) => $recent->push($this->item($record, $module, $locale)));
        }
        $jobs = Vacancy::query()->publiclyEligible($locale);
        (clone $jobs)->whereDate('closing_date', '<=', $today->copy()->addDays(7)->toDateString())
            ->with('translations')->orderBy('closing_date')->limit(3)->get()
            ->each(fn ($record) => $attention->push($this->item($record, $modules[1], $locale) + ['kind' => 'jobDeadline', 'deadline' => $record->closing_date]));

        return ['data' => [
            'summaries' => [
                ['id' => 'publishedBlogs', 'value' => $published()->count()],
                ['id' => 'publishedActivities', 'value' => $publishedPrograms()->count()],
                ['id' => 'openJobs', 'value' => $jobs->count()],
                ['id' => 'drafts', 'value' => $drafts],
            ],
            'publishing' => $publishing,
            // Daily aggregates cover six complete Gregorian or Solar Hijri months.
            'publishingDaily' => $published()->whereDate('published_at', '>=', $today->copy()->subDays(190)->toDateString())
                ->selectRaw('published_at as date, count(*) as total')->groupBy('published_at')->orderBy('published_at')->get(),
            'programPublishingDaily' => $publishedPrograms()->whereDate('published_at', '>=', $today->copy()->subDays(190)->toDateString())
                ->selectRaw('published_at as date, count(*) as total')->groupBy('published_at')->orderBy('published_at')->get(),
            'today' => $today->toDateString(),
            'attention' => $attention->values(),
            'recentContent' => $recent->sortByDesc('sortDate')->take(4)->values(),
        ]];
    }

    private function item(Model $record, array $module, string $locale): array
    {
        $translation = $record->translations->firstWhere('locale', $locale) ?? $record->translations->firstWhere('locale', 'en');

        return [
            'id' => $module['type'].'-'.$record->id,
            'title' => $translation?->title,
            'titleLocale' => $translation?->locale,
            'type' => $module['type'],
            'status' => $module['status'] ? $record->{$module['status']} : 'published',
            'date' => $record->updated_at->copy()->timezone('Asia/Kabul')->toDateString(),
            'sortDate' => $record->updated_at->toISOString(),
            'path' => $module['path'].'/'.$record->id.'/edit',
        ];
    }
}
