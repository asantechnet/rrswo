<?php

namespace Tests\Feature;

use App\Models\InformationEntry;
use App\Models\MediaItem;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class InformationEntriesTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_management_is_protected_and_public_lists_only_show_published_translations(): void
    {
        $this->getJson('/api/information/policies')->assertUnauthorized();
        $this->postJson('/api/information/policies', [])->assertUnauthorized();
        $this->deleteJson('/api/information/policies/1')->assertUnauthorized();
        InformationEntry::factory()->create(['status' => 'draft']);
        InformationEntry::factory()->create(['status' => 'published', 'translations' => ['en' => ['title' => 'Public title', 'description' => 'Public text']]]);
        $this->getJson('/api/public/information/policies?locale=en')->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.translation.title', 'Public title');
        $this->getJson('/api/public/information/policies?locale=fa')->assertOk()->assertJsonCount(0, 'data');
    }

    public function test_validation_and_search_for_localized_content(): void
    {
        $this->actingAs(User::factory()->create(), 'web');
        $payload = ['status' => 'published', 'translations' => ['en' => ['title' => 'Policy', 'description' => 'Some text'], 'fa' => ['title' => 'Only title']]];
        $this->postJson('/api/information/policies', $payload)->assertUnprocessable()->assertJsonValidationErrors('translations.fa.description');
        $payload['translations']['fa']['description'] = 'Complete';
        $this->postJson('/api/information/policies', $payload)->assertCreated();
        $this->getJson('/api/public/information/policies?locale=fa')->assertJsonPath('data.0.translation.title', 'Only title');
        $this->getJson('/api/information/policies?search=Policy&status=published')->assertOk()->assertJsonCount(1, 'data');
        $this->getJson('/api/information/policies?status=draft')->assertJsonCount(0, 'data');
        $payload['translations']['fa'] = ['title' => 'پالیسی', 'description' => 'متن'];
        $this->postJson('/api/information/policies', $payload)->assertCreated();
        $this->getJson('/api/information/policies?search='.urlencode('پالیسی'))->assertOk()->assertJsonCount(1, 'data');
        $this->postJson('/api/information/success-story', ['status' => 'draft', 'translations' => ['en' => ['caption' => str_repeat('a', 121)]]])->assertUnprocessable()->assertJsonValidationErrors(['media_id', 'translations.en.caption']);
        $this->postJson('/api/information/reports', ['status' => 'draft', 'translations' => ['en' => ['title' => 'Report']], 'start_date' => '2026-12-01', 'end_date' => '2026-10-01'])->assertUnprocessable()->assertJsonValidationErrors('end_date');
    }

    public function test_pdf_is_private_until_published_and_replacement_and_delete_clean_up(): void
    {
        Storage::fake('local');
        $this->actingAs(User::factory()->create(), 'web');
        $payload = ['status' => 'draft', 'translations' => ['en' => ['title' => 'Report']], 'start_date' => '2024-10-01', 'end_date' => '2024-12-01'];
        $this->postJson('/api/information/reports', $payload)->assertUnprocessable()->assertJsonValidationErrors('pdf');
        $response = $this->post('/api/information/reports', [...$payload, 'pdf' => $this->pdf('report.pdf')], ['Accept' => 'application/json'])->assertCreated()->assertJsonPath('data.pdf_name', 'report.pdf');
        $id = $response->json('data.id');
        $old = InformationEntry::findOrFail($id)->pdf_path;
        Storage::disk('local')->assertExists($old);
        $this->get("/api/public/information/reports/$id/pdf")->assertNotFound();
        $this->post('/api/information/reports/'.$id, [...$payload, 'status' => 'published', 'pdf' => $this->pdf('new.pdf')], ['Accept' => 'application/json'])->assertOk()->assertJsonPath('data.pdf_name', 'new.pdf');
        $this->getJson('/api/public/information/reports?locale=en')->assertJsonPath('data.0.start_date', '2024-10-01')->assertJsonPath('data.0.end_date', '2024-12-01');
        $new = InformationEntry::findOrFail($id)->pdf_path;
        $this->assertNotSame($old, $new);
        Storage::disk('local')->assertMissing($old);
        Storage::disk('local')->assertExists($new);
        $this->get("/api/public/information/reports/$id/pdf")->assertOk()->assertHeader('content-type', 'application/pdf');
        $this->postJson('/api/information/reports/'.$id, $payload)->assertOk();
        $this->get("/api/public/information/reports/$id/pdf")->assertNotFound();
        $this->postJson('/api/information/reports/'.$id, [...$payload, 'status' => 'published'])->assertOk();
        $this->postJson('/api/information/reports/'.$id, [...$payload, 'remove_pdf' => true])->assertUnprocessable();
        Storage::disk('local')->assertExists($new);
        Storage::disk('local')->put('information-pdfs/unrelated.pdf', 'unrelated');
        $this->deleteJson('/api/information/reports/'.$id)->assertNoContent();
        Storage::disk('local')->assertMissing($new);
        Storage::disk('local')->assertExists('information-pdfs/unrelated.pdf');
    }

    public function test_bad_pdfs_are_rejected_and_story_images_are_protected(): void
    {
        Storage::fake('local');
        Storage::fake('public');
        $this->actingAs(User::factory()->create(), 'web');
        $payload = ['status' => 'draft', 'translations' => ['en' => ['title' => 'Policy', 'description' => 'Text']]];
        $this->post('/api/information/policies', [...$payload, 'pdf' => UploadedFile::fake()->createWithContent('fake.pdf', 'not a pdf')], ['Accept' => 'application/json'])->assertUnprocessable()->assertJsonValidationErrors('pdf');
        $this->post('/api/information/policies', [...$payload, 'pdf' => UploadedFile::fake()->create('large.pdf', 10241, 'application/pdf')], ['Accept' => 'application/json'])->assertUnprocessable()->assertJsonValidationErrors('pdf');
        $media = MediaItem::query()->create(['path' => 'media/story.jpg', 'original_name' => 'story.jpg', 'mime_type' => 'image/jpeg', 'file_size' => 100]);
        Storage::disk('public')->put($media->path, 'image');
        $story = $this->postJson('/api/information/success-story', ['status' => 'published', 'media_id' => $media->id, 'translations' => ['en' => ['caption' => 'A community learns together']]])->assertCreated();
        $this->deleteJson('/api/media/'.$media->id)->assertConflict()->assertJsonFragment(['success_story.image']);
        $this->deleteJson('/api/information/success-story/'.$story->json('data.id'))->assertNoContent();
        $this->assertDatabaseHas('media_items', ['id' => $media->id]);
        Storage::disk('public')->assertExists($media->path);
        $this->deleteJson('/api/media/'.$media->id)->assertOk();
    }

    public function test_policy_pdf_can_be_removed_without_deleting_other_documents(): void
    {
        Storage::fake('local');
        $this->actingAs(User::factory()->create(), 'web');
        $payload = ['status' => 'published', 'translations' => ['en' => ['title' => 'Policy', 'description' => 'Text']]];
        $id = $this->post('/api/information/policies', [...$payload, 'pdf' => $this->pdf('policy.pdf')], ['Accept' => 'application/json'])->assertCreated()->json('data.id');
        $path = InformationEntry::findOrFail($id)->pdf_path;
        $this->postJson('/api/information/policies/'.$id, [...$payload, 'remove_pdf' => true])->assertOk()->assertJsonPath('data.has_pdf', false)->assertJsonPath('data.pdf_name', null);
        Storage::disk('local')->assertMissing($path);
        $this->get('/api/public/information/policies/'.$id.'/pdf')->assertNotFound();
    }

    public function test_report_date_migration_preserves_existing_year_and_accepts_ranges(): void
    {
        $migration = require database_path('migrations/2026_12_07_112444_add_report_dates_to_information_entries_table.php');
        $migration->down();
        DB::table('information_entries')->insert(['type' => 'reports', 'status' => 'published', 'translations' => json_encode(['en' => ['title' => 'Earlier report']]), 'year' => 2022]);
        $migration->up();
        $entry = InformationEntry::query()->where('type', 'reports')->sole();
        $this->assertSame(2022, (int) $entry->legacy_report_year);
        $this->getJson('/api/public/information/reports?locale=en')->assertJsonPath('data.0.legacy_report_year', 2022)->assertJsonPath('data.0.start_date', null);

        $this->actingAs(User::factory()->create(), 'web');
        Storage::fake('local');
        $entry->update(['pdf_path' => $this->pdf('old.pdf')->store('information-pdfs', 'local')]);
        $this->postJson('/api/information/reports/'.$entry->id, ['status' => 'published', 'translations' => ['en' => ['title' => 'Earlier report']], 'start_date' => '2026-10-01', 'end_date' => '2026-12-01'])
            ->assertOk()->assertJsonPath('data.start_date', '2026-10-01')->assertJsonPath('data.end_date', '2026-12-01')->assertJsonPath('data.legacy_report_year', null);
    }

    public function test_dashboard_sorting_and_optional_report_dates_are_validated(): void
    {
        $this->actingAs(User::factory()->create(), 'web');
        InformationEntry::factory()->create(['translations' => ['en' => ['title' => 'Zebra', 'description' => 'Text']]]);
        InformationEntry::factory()->create(['translations' => ['en' => ['title' => 'Alpha', 'description' => 'Text']]]);
        $this->getJson('/api/information/policies?sort=title')->assertOk()->assertJsonPath('data.0.translations.en.title', 'Alpha');
        $this->getJson('/api/information/policies?sort=unexpected')->assertUnprocessable()->assertJsonValidationErrors('sort');
        Storage::fake('local');
        $payload = ['status' => 'published', 'translations' => ['en' => ['title' => 'Report']], 'start_date' => '2026-10-01'];
        $this->post('/api/information/reports', [...$payload, 'pdf' => $this->pdf('report.pdf')], ['Accept' => 'application/json'])->assertCreated()->assertJsonPath('data.start_date', '2026-10-01')->assertJsonPath('data.end_date', null);
        $this->postJson('/api/information/reports', [...$payload, 'start_date' => '2026-02-30'])->assertUnprocessable()->assertJsonValidationErrors('start_date');
    }

    private function pdf(string $name): UploadedFile
    {
        return UploadedFile::fake()->createWithContent($name, "%PDF-1.4\n1 0 obj\n<<>>\nendobj\n%%EOF");
    }
}
