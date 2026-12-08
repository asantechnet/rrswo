<?php

namespace Tests\Feature;

use App\Models\MediaItem;
use App\Models\ProgramCategory;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ProgramManagementTest extends TestCase
{
    use RefreshDatabase;

    private function media(): MediaItem
    {
        Storage::fake('public');
        Storage::disk('public')->put('media/program.jpg', 'image');

        return MediaItem::create([
            'path' => 'media/program.jpg',
            'original_name' => 'program.jpg',
            'mime_type' => 'image/jpeg',
            'file_size' => 5,
        ]);
    }

    private function category(string $name = 'Education', array $translations = []): ProgramCategory
    {
        $category = ProgramCategory::create(['slug' => str($name)->slug()]);
        foreach (['en' => $name, ...$translations] as $locale => $translatedName) {
            $category->translations()->create(['locale' => $locale, 'name' => $translatedName]);
        }

        return $category;
    }

    private function description(string $text): array
    {
        return ['type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => $text]]]]];
    }

    private function payload(string $status = 'published', ?int $mediaId = null, ?int $categoryId = null): array
    {
        return [
            'status' => $status,
            'published_at' => '2026-12-05',
            'program_category_id' => $categoryId,
            'featured_media_id' => $mediaId,
            'translations' => [
                'en' => [
                    'title' => 'Monitoring community-based classrooms in Ghor',
                    'description' => $this->description('RRSWO and provincial education officials reviewed learning conditions, teaching practice, and student participation in community-based classes.'),
                    'location' => 'Firozkoh & Chaharsada, Ghor',
                ],
            ],
        ];
    }

    public function test_program_category_management_requires_authentication_and_supports_create_edit_and_delete(): void
    {
        $this->getJson('/api/program-categories')->assertUnauthorized();
        $this->postJson('/api/program-categories', ['names' => ['en' => 'Education']])->assertUnauthorized();

        $this->actingAs(User::factory()->create());
        $created = $this->postJson('/api/program-categories', [
            'names' => ['en' => 'Education', 'fa' => 'آموزش', 'ps' => 'زده کړه'],
        ])->assertOk()->json();

        $this->getJson('/api/program-categories')->assertOk()
            ->assertJsonPath('0.names.en', 'Education');
        $this->putJson('/api/program-categories/'.$created['id'], [
            'names' => ['en' => 'Education and learning'],
        ])->assertOk()->assertJsonPath('names.en', 'Education and learning');

        $this->deleteJson('/api/program-categories/'.$created['id'])->assertNoContent();
        $this->getJson('/api/program-categories')->assertOk()->assertJsonCount(0);
    }

    public function test_management_requires_authentication_and_generates_stable_unique_slugs(): void
    {
        $this->getJson('/api/programs')->assertUnauthorized();
        $this->postJson('/api/programs', $this->payload())->assertUnauthorized();
        $this->actingAs(User::factory()->create());
        $media = $this->media();
        $category = $this->category();
        $first = $this->postJson('/api/programs', $this->payload('published', $media->id, $category->id))
            ->assertCreated()->json('data');
        $second = $this->postJson('/api/programs', $this->payload('published', $media->id, $category->id))
            ->assertCreated()->json('data');

        $this->assertSame('monitoring-community-based-classrooms-in-ghor', $first['slug']);
        $this->assertSame('monitoring-community-based-classrooms-in-ghor-1', $second['slug']);
        $this->assertSame('Education', $first['category']['names']['en']);
        $changed = $this->payload('draft', $media->id, $category->id);
        $changed['translations']['en']['title'] = 'Changed title';
        $this->putJson('/api/programs/'.$first['id'], $changed)->assertOk()
            ->assertJsonPath('data.slug', $first['slug'])
            ->assertJsonPath('data.status', 'draft');
        $this->deleteJson('/api/programs/'.$second['id'])->assertNoContent();
    }

    public function test_publishing_requires_a_date_category_image_and_complete_started_translations(): void
    {
        $this->actingAs(User::factory()->create());
        $media = $this->media();
        $category = $this->category();
        $this->postJson('/api/programs', $this->payload('published', null, $category->id))
            ->assertUnprocessable()->assertJsonValidationErrors('featured_media_id');
        $this->postJson('/api/programs', $this->payload('published', $media->id))
            ->assertUnprocessable()->assertJsonValidationErrors('program_category_id');
        $missingDate = $this->payload('published', $media->id, $category->id);
        $missingDate['published_at'] = '';
        $this->postJson('/api/programs', $missingDate)
            ->assertUnprocessable()->assertJsonValidationErrors('published_at');
        $partialTranslation = $this->payload('published', $media->id, $category->id);
        $partialTranslation['translations']['fa'] = ['title' => 'عنوان'];
        $this->postJson('/api/programs', $partialTranslation)
            ->assertUnprocessable()->assertJsonValidationErrors('translations.fa.description');
        $draft = $this->payload('draft');
        $draft['published_at'] = null;
        $draft['translations']['en'] = ['title' => 'Draft program'];
        $this->postJson('/api/programs', $draft)->assertCreated()->assertJsonPath('data.status', 'draft');
    }

    public function test_deleting_a_category_keeps_its_program_as_an_unassigned_draft_candidate(): void
    {
        $this->actingAs(User::factory()->create());
        $media = $this->media();
        $category = $this->category();
        $program = $this->postJson('/api/programs', $this->payload('draft', $media->id, $category->id))
            ->assertCreated()->json('data');

        $this->deleteJson('/api/program-categories/'.$category->id)->assertNoContent();
        $this->getJson('/api/programs/'.$program['id'])->assertOk()
            ->assertJsonPath('data.program_category_id', null)
            ->assertJsonPath('data.category', null);
    }

    public function test_public_programs_require_a_published_date_image_category_and_requested_language(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-05 19:29:59', 'UTC'));
        $this->actingAs(User::factory()->create());
        $media = $this->media();
        $category = $this->category();
        $program = $this->postJson('/api/programs', $this->payload('published', $media->id, $category->id))
            ->assertCreated()->json('data');
        $this->getJson('/api/public/programs?locale=en&search=classrooms')->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.slug', $program['slug'])
            ->assertJsonPath('data.0.category', 'Education')
            ->assertJsonPath('data.0.excerpt', 'RRSWO and provincial education officials reviewed learning conditions, teaching practice, and student participation in community-based classes.');
        $this->getJson('/api/public/programs/'.$program['slug'].'?locale=fa')->assertNotFound();
        $future = $this->payload('published', $media->id, $category->id);
        $future['published_at'] = '2026-12-06';
        $this->postJson('/api/programs', $future)->assertCreated();
        $this->getJson('/api/public/programs?locale=en')->assertOk()->assertJsonCount(1, 'data');
        $this->travelTo(CarbonImmutable::parse('2026-12-05 19:30:00', 'UTC'));
        $this->getJson('/api/public/programs?locale=en')->assertOk()->assertJsonCount(2, 'data');
        $this->travelBack();
    }

    public function test_management_listing_filters_sorts_and_paginates_by_managed_category(): void
    {
        $this->actingAs(User::factory()->create());
        $media = $this->media();
        $education = $this->category();
        $health = $this->category('Health');
        $this->postJson('/api/programs', $this->payload('draft', $media->id, $education->id))->assertCreated();
        $second = $this->payload('draft', $media->id, $health->id);
        $second['translations']['en']['title'] = 'Health awareness';
        $this->postJson('/api/programs', $second)->assertCreated();

        $this->getJson('/api/programs?search=Health&status=draft&category_id='.$health->id.'&sort=title&per_page=1')
            ->assertOk()->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.translations.en.title', 'Health awareness')
            ->assertJsonPath('data.0.category.names.en', 'Health');
        $this->getJson('/api/programs?per_page=1&page=2')->assertOk()->assertJsonPath('meta.last_page', 2);
    }
}
