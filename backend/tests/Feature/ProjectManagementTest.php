<?php

namespace Tests\Feature;

use App\Models\Project;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProjectManagementTest extends TestCase
{
    use RefreshDatabase;

    private function payload(): array
    {
        return ['reference' => 'RRSWO/2026-123456789', 'start_date' => '2020-01-01', 'end_date' => '2020-12-31', 'project_status' => 'ongoing', 'publication_status' => 'published', 'translations' => ['en' => ['title' => 'School project', 'donor' => 'Client Foundation'], 'fa' => ['title' => 'پروژه مکتب', 'donor' => 'بنیاد'], 'ps' => ['title' => '', 'donor' => '']]];
    }

    public function test_management_requires_authentication(): void
    {
        $project = Project::factory()->create();
        $this->getJson('/api/projects')->assertUnauthorized();
        $this->postJson('/api/projects', $this->payload())->assertUnauthorized();
        $this->getJson('/api/projects/'.$project->id)->assertUnauthorized();
        $this->putJson('/api/projects/'.$project->id, $this->payload())->assertUnauthorized();
        $this->deleteJson('/api/projects/'.$project->id)->assertUnauthorized();
    }

    public function test_creation_editing_filtering_public_visibility_and_deletion(): void
    {
        $this->actingAs(User::factory()->create());
        $payload = $this->payload();
        $id = $this->postJson('/api/projects', $payload)->assertCreated()->assertJsonPath('data.translations.fa.title', 'پروژه مکتب')->json('data.id');
        $this->getJson('/api/public/projects?status=ongoing&locale=en')->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.reference', $payload['reference']);
        $this->getJson('/api/public/projects?status=ongoing&locale=ps')->assertOk()->assertJsonPath('data.0.translation', null);
        $this->getJson('/api/public/projects?status=completed&locale=en')->assertJsonCount(0, 'data');
        $this->getJson('/api/projects?search=بنیاد&project_status=ongoing&publication_status=published&per_page=1')->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('meta.total', 1);
        $payload['project_status'] = 'completed';
        $payload['publication_status'] = 'draft';
        $payload['translations']['fa'] = ['title' => '', 'donor' => ''];
        $this->putJson('/api/projects/'.$id, $payload)->assertOk()->assertJsonMissingPath('data.translations.fa');
        $this->getJson('/api/projects?project_status=completed&publication_status=draft')->assertJsonCount(1, 'data');
        $this->getJson('/api/public/projects?status=completed&locale=en')->assertJsonCount(0, 'data');
        $payload['publication_status'] = 'published';
        $this->putJson('/api/projects/'.$id, $payload)->assertOk();
        $this->getJson('/api/public/projects?status=ongoing&locale=en')->assertJsonCount(0, 'data');
        $this->getJson('/api/public/projects?status=completed&locale=en')->assertJsonCount(1, 'data');
        $this->deleteJson('/api/projects/'.$id)->assertNoContent();
        $this->assertDatabaseMissing('projects', ['id' => $id]);
        $this->assertDatabaseMissing('project_translations', ['project_id' => $id]);
    }

    public function test_validation_rejects_invalid_data(): void
    {
        $this->actingAs(User::factory()->create());
        foreach (['reference' => str_repeat('A', 51), 'start_date' => '2026-02-30', 'end_date' => '2019-01-01', 'project_status' => 'unknown', 'publication_status' => 'unknown'] as $field => $value) {
            $payload = $this->payload();
            $payload[$field] = $value;
            $this->postJson('/api/projects', $payload)->assertUnprocessable()->assertJsonValidationErrors($field);
        }
        $payload = $this->payload();
        $payload['reference'] = 'A B';
        $this->postJson('/api/projects', $payload)->assertUnprocessable()->assertJsonValidationErrors('reference');
        $payload = $this->payload();
        $payload['translations']['en']['title'] = ' ';
        $this->postJson('/api/projects', $payload)->assertUnprocessable()->assertJsonValidationErrors('translations.en.title');
        $payload = $this->payload();
        $payload['translations']['ps'] = ['title' => 'بنیاد', 'donor' => ''];
        $this->postJson('/api/projects', $payload)->assertUnprocessable()->assertJsonValidationErrors('translations.ps.donor');
        $payload = $this->payload();
        $payload['translations']['de'] = [];
        $this->postJson('/api/projects', $payload)->assertUnprocessable()->assertJsonValidationErrors('translations');
        $this->getJson('/api/public/projects?status=invalid&locale=en')->assertUnprocessable();
        $this->getJson('/api/public/projects?status=ongoing&locale=invalid')->assertUnprocessable();
    }

    public function test_long_and_non_latin_references_and_pagination(): void
    {
        $this->actingAs(User::factory()->create());
        $payload = $this->payload();
        $payload['reference'] = str_repeat('A', 50);
        $this->postJson('/api/projects', $payload)->assertCreated();
        $payload['reference'] = 'پروژه/۱۴۰۵-۱۲';
        $this->postJson('/api/projects', $payload)->assertCreated();
        $this->getJson('/api/projects?per_page=1&page=2')->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('meta.last_page', 2);
        $this->getJson('/api/public/projects?status=ongoing&locale=fa&per_page=1&page=2')->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('meta.last_page', 2);
    }
}
