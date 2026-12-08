<?php

namespace Tests\Feature;

use App\Models\BlogPost;
use App\Models\MediaItem;
use App\Models\Program;
use App\Models\ProgramCategory;
use App\Models\Project;
use App\Models\Service;
use App\Models\User;
use App\Models\Vacancy;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DashboardOverviewTest extends TestCase
{
    use RefreshDatabase;

    public function test_authentication_and_empty_overview(): void
    {
        $this->getJson('/api/dashboard/overview?locale=en')->assertUnauthorized();
        $this->actingAs(User::factory()->create());
        $this->getJson('/api/dashboard/overview?locale=xx')->assertUnprocessable();
        $response = $this->getJson('/api/dashboard/overview?locale=fa')->assertOk();
        $response->assertJsonPath('data.summaries.0.value', 0)->assertJsonPath('data.summaries.1.value', 0)
            ->assertJsonPath('data.summaries.2.value', 0)->assertJsonPath('data.summaries.3.value', 0)
            ->assertJsonCount(6, 'data.publishing')->assertJsonCount(0, 'data.attention')->assertJsonCount(0, 'data.recentContent');
        $response->assertJsonPath('data.publishing.0.activities', 0);
    }

    public function test_counts_public_eligibility_dates_translations_and_records(): void
    {
        $this->travelTo(now()->parse('2026-12-06 12:00:00', 'Asia/Kabul'));
        $this->actingAs(User::factory()->create());
        foreach (['2026-07-01', '2026-12-06', '2026-12-07', '2026-06-30'] as $i => $date) {
            $post = BlogPost::create(['slug' => 'post-'.$i, 'status' => 'published', 'published_at' => $date]);
            $post->translations()->create(['locale' => 'en', 'title' => 'Post '.$i, 'body' => ['type' => 'doc'], 'reading_minutes' => 1]);
        }
        $draft = BlogPost::create(['slug' => 'draft', 'status' => 'draft']);
        $draft->translations()->create(['locale' => 'en', 'title' => 'Draft post']);
        $media = MediaItem::create(['path' => 'media/program.jpg', 'original_name' => 'program.jpg', 'mime_type' => 'image/jpeg', 'file_size' => 5]);
        $programCategory = ProgramCategory::create(['slug' => 'education']);
        $programCategory->translations()->create(['locale' => 'en', 'name' => 'Education']);
        $program = Program::create(['slug' => 'program', 'status' => 'published', 'published_at' => '2026-12-06', 'program_category_id' => $programCategory->id, 'featured_media_id' => $media->id]);
        $program->translations()->create(['locale' => 'en', 'title' => 'Program', 'description' => ['type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Description']]]]], 'location' => 'Ghor']);
        $programDraft = Program::create(['slug' => 'draft-program', 'status' => 'draft']);
        $programDraft->translations()->create(['locale' => 'en', 'title' => 'Draft program']);
        $project = Project::create(['reference' => 'P1', 'start_date' => '2026-01-01', 'end_date' => '2026-12-31', 'project_status' => 'ongoing', 'publication_status' => 'draft']);
        $project->translations()->create(['locale' => 'en', 'title' => 'Draft project', 'donor' => 'Donor']);
        $service = Service::create(['icon' => 'Heart']);
        $service->translations()->create(['locale' => 'en', 'title' => 'Service', 'description' => 'Description']);
        foreach (['2026-12-05', '2026-12-06', '2026-12-13', '2026-12-14'] as $i => $date) {
            $job = Vacancy::create(['slug' => 'job-'.$i, 'status' => 'published', 'closing_date' => $date]);
            $job->translations()->create(['locale' => 'en', 'title' => 'Job '.$i, 'summary' => 'Summary', 'description' => ['type' => 'doc'], 'department' => 'Team', 'employment_type' => 'Full time', 'location' => 'Kabul']);
            if ($i === 1) {
                $job->translations()->create(['locale' => 'fa', 'title' => 'عنوان', 'summary' => 'Summary', 'description' => ['type' => 'doc'], 'department' => 'Team', 'employment_type' => 'Full time', 'location' => 'Kabul']);
            }
        }
        $jobDraft = Vacancy::create(['slug' => 'draft-job', 'status' => 'draft']);
        $jobDraft->translations()->create(['locale' => 'en', 'title' => 'Draft job']);
        $response = $this->getJson('/api/dashboard/overview?locale=en')->assertOk();
        $response->assertJsonPath('data.summaries.0.value', 3)->assertJsonPath('data.summaries.1.value', 1)->assertJsonPath('data.summaries.2.value', 3)->assertJsonPath('data.summaries.3.value', 4)
            ->assertJsonPath('data.publishing.0.id', '2026-07')->assertJsonPath('data.publishing.0.blogPosts', 1)
            ->assertJsonPath('data.publishing.5.blogPosts', 1)->assertJsonCount(4, 'data.recentContent');
        $attention = collect($response->json('data.attention'));
        $this->assertSame(4, $attention->where('kind', 'draftContent')->count());
        $this->assertSame(['2026-12-06', '2026-12-13'], $attention->where('kind', 'jobDeadline')->pluck('deadline')->values()->all());
        $this->assertTrue($attention->contains(fn ($item) => $item['id'] === 'service-'.$service->id && $item['kind'] === 'missingTranslation' && $item['missing'] === ['fa', 'ps']));
        $this->assertTrue($attention->contains(fn ($item) => $item['id'] === 'blog-'.$draft->id && $item['path'] === 'blog/'.$draft->id.'/edit'));
        $this->getJson('/api/dashboard/overview?locale=fa')->assertOk()->assertJsonPath('data.summaries.2.value', 1);
        $this->getJson('/api/dashboard/overview?locale=ps')->assertOk()->assertJsonPath('data.summaries.2.value', 0);
    }

    public function test_kabul_midnight_controls_publication_and_job_closing(): void
    {
        $this->actingAs(User::factory()->create());
        $post = BlogPost::create(['slug' => 'scheduled', 'status' => 'published', 'published_at' => '2026-01-02']);
        $post->translations()->create(['locale' => 'en', 'title' => 'Scheduled', 'body' => ['type' => 'doc'], 'reading_minutes' => 1]);
        $job = Vacancy::create(['slug' => 'closing', 'status' => 'published', 'closing_date' => '2026-01-01']);
        $job->translations()->create(['locale' => 'en', 'title' => 'Job', 'summary' => 'S', 'description' => ['type' => 'doc'], 'department' => 'D', 'employment_type' => 'E', 'location' => 'L']);
        $this->travelTo(now()->parse('2026-01-01 19:29:59', 'UTC'));
        $this->getJson('/api/dashboard/overview?locale=en')->assertJsonPath('data.summaries.0.value', 0)->assertJsonPath('data.summaries.2.value', 1);
        $this->travelTo(now()->parse('2026-01-01 19:30:00', 'UTC'));
        $this->getJson('/api/dashboard/overview?locale=en')->assertJsonPath('data.summaries.0.value', 1)->assertJsonPath('data.summaries.2.value', 0);
    }

    public function test_daily_publishing_aggregates_cover_solar_month_boundaries(): void
    {
        $this->travelTo(now()->parse('2026-03-21 12:00:00', 'Asia/Kabul'));
        $this->actingAs(User::factory()->create());
        foreach (['2026-03-19', '2026-03-20', '2026-03-21', '2026-03-22'] as $index => $date) {
            $post = BlogPost::create(['slug' => 'calendar-'.$index, 'status' => 'published', 'published_at' => $date]);
            $post->translations()->create(['locale' => 'en', 'title' => 'Post', 'body' => ['type' => 'doc'], 'reading_minutes' => 1]);
        }
        $response = $this->getJson('/api/dashboard/overview?locale=fa')->assertOk();
        $response->assertJsonPath('data.today', '2026-03-21')->assertJsonCount(3, 'data.publishingDaily')
            ->assertJsonPath('data.publishingDaily.0.date', '2026-03-19')
            ->assertJsonPath('data.publishingDaily.1.date', '2026-03-20')
            ->assertJsonPath('data.publishingDaily.2.date', '2026-03-21');
    }
}
