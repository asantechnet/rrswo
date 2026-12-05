<?php

namespace Tests\Feature;

use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class VacancyTest extends TestCase
{
    use RefreshDatabase;

    private function payload(string $status = 'published'): array
    {
        return ['status' => $status, 'closing_date' => '2026-12-05', 'translations' => ['en' => [
            'title' => 'Project Officer', 'summary' => 'A role', 'department' => 'Education', 'employment_type' => 'Full-time', 'location' => 'Kabul',
            'description' => ['type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Apply here']]]]],
        ]]];
    }

    public function test_management_requires_authentication_and_slugs_are_unique_and_stable(): void
    {
        $this->postJson('/api/vacancies', $this->payload())->assertUnauthorized();
        $this->getJson('/api/vacancies')->assertUnauthorized();
        $this->getJson('/api/vacancies/1')->assertUnauthorized();
        $this->putJson('/api/vacancies/1', $this->payload())->assertUnauthorized();
        $this->deleteJson('/api/vacancies/1')->assertUnauthorized();
        $this->actingAs(User::factory()->create());
        $first = $this->postJson('/api/vacancies', $this->payload())->assertCreated()->json('data');
        $second = $this->postJson('/api/vacancies', $this->payload())->assertCreated()->json('data');
        $this->assertNotSame($first['slug'], $second['slug']);
        $changed = $this->payload('draft');
        $changed['translations']['en']['title'] = 'Changed';
        $this->putJson('/api/vacancies/'.$first['id'], $changed)->assertOk()->assertJsonPath('data.slug', $first['slug'])->assertJsonPath('data.status', 'draft');
        $this->deleteJson('/api/vacancies/'.$second['id'])->assertNoContent();
    }

    public function test_visibility_translation_filters_and_kabul_date(): void
    {
        $this->travelTo(Carbon::parse('2026-12-05 19:29:00', 'UTC'));
        $this->actingAs(User::factory()->create());
        $job = $this->postJson('/api/vacancies', $this->payload())->assertCreated()->json('data');
        $this->getJson('/api/public/vacancies?locale=en&department=Education&search=Officer&per_page=1')->assertOk()->assertJsonCount(1, 'data');
        $this->getJson('/api/public/vacancies/'.$job['slug'].'?locale=fa')->assertNotFound();
        $this->travelTo(Carbon::parse('2026-12-05 19:30:00', 'UTC'));
        $this->getJson('/api/public/vacancies/'.$job['slug'].'?locale=en')->assertNotFound();
    }

    public function test_publish_validation_and_unsafe_documents(): void
    {
        $this->actingAs(User::factory()->create());
        $blank = $this->payload('draft');
        $blank['translations']['en']['title'] = '  ';
        $this->postJson('/api/vacancies', $blank)->assertUnprocessable()->assertJsonValidationErrors('translations.en.title');
        $partial = $this->payload();
        $partial['translations']['fa'] = ['title' => 'عنوان'];
        $this->postJson('/api/vacancies', $partial)->assertUnprocessable()->assertJsonValidationErrors('translations.fa.summary');
        $unsafe = $this->payload('draft');
        $unsafe['translations']['en']['description'] = ['type' => 'doc', 'content' => [['type' => 'script']]];
        $this->postJson('/api/vacancies', $unsafe)->assertUnprocessable()->assertJsonValidationErrors('translations.en.description');
        $unsafe = $this->payload('draft');
        $unsafe['translations']['en']['description']['content'][0]['content'][0]['marks'] = [['type' => 'link', 'attrs' => ['href' => 'javascript:alert(1)']]];
        $this->postJson('/api/vacancies', $unsafe)->assertUnprocessable()->assertJsonValidationErrors('translations.en.description');
        $empty = $this->payload();
        $empty['translations']['en']['description'] = ['type' => 'doc', 'content' => [['type' => 'paragraph']]];
        $this->postJson('/api/vacancies', $empty)->assertUnprocessable()->assertJsonValidationErrors('translations.en.description');
    }

    public function test_public_pagination_filters_related_and_publishing_transitions(): void
    {
        $this->travelTo(Carbon::parse('2026-12-05 12:00:00', 'Asia/Kabul'));
        $this->actingAs(User::factory()->create());
        $first = $this->postJson('/api/vacancies', $this->payload())->assertCreated()->json('data');
        $other = $this->payload();
        $other['translations']['en']['title'] = 'Finance Officer';
        $other['translations']['en']['department'] = 'Finance';
        $other['translations']['fa'] = $other['translations']['en'];
        $other['translations']['fa']['title'] = 'عنوان';
        $second = $this->postJson('/api/vacancies', $other)->assertCreated()->json('data');
        $draft = $this->postJson('/api/vacancies', $this->payload('draft'))->assertCreated()->json('data');

        $this->getJson('/api/public/vacancies?locale=en&per_page=1')->assertOk()->assertJsonPath('total', 2)->assertJsonPath('last_page', 2)->assertJsonCount(1, 'data');
        $this->getJson('/api/public/vacancies?locale=en&per_page=1&page=2')->assertOk()->assertJsonCount(1, 'data');
        $this->getJson('/api/public/vacancies?locale=en&department=Finance&employment_type=Full-time&location=Kabul')->assertOk()->assertJsonPath('total', 1)->assertJsonPath('data.0.id', $second['id']);
        $this->getJson('/api/public/vacancies?locale=en&departments[]=Finance&departments[]=Education')->assertOk()->assertJsonPath('total', 2);
        $this->getJson('/api/public/vacancies?locale=en&exclude='.$first['id'])->assertOk()->assertJsonPath('total', 1)->assertJsonPath('data.0.id', $second['id']);
        $this->getJson('/api/public/vacancies?locale=fa')->assertOk()->assertJsonPath('total', 1)->assertJsonPath('data.0.title', 'عنوان');
        $this->getJson('/api/public/vacancies/'.$draft['slug'].'?locale=en')->assertNotFound();
        $this->putJson('/api/vacancies/'.$draft['id'], $this->payload())->assertOk();
        $this->getJson('/api/public/vacancies/'.$draft['slug'].'?locale=en')->assertOk()->assertJsonPath('data.description.content.0.content.0.text', 'Apply here');
        $this->putJson('/api/vacancies/'.$draft['id'], $this->payload('draft'))->assertOk();
        $this->getJson('/api/public/vacancies/'.$draft['slug'].'?locale=en')->assertNotFound();
    }
}
