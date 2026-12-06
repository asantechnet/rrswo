<?php

namespace Tests\Feature;

use App\Models\Service;
use App\Models\User;
use Carbon\Carbon;
use Database\Seeders\ServiceSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ServiceManagementTest extends TestCase
{
    use RefreshDatabase;

    private function payload(): array
    {
        return ['icon' => 'education', 'translations' => ['en' => ['title' => 'Learning', 'description' => 'Description', 'focus' => 'Focus'], 'fa' => ['title' => '', 'description' => '', 'focus' => ''], 'ps' => ['title' => '', 'description' => '', 'focus' => '']]];
    }

    public function test_service_character_limits_are_applied_to_all_translations(): void
    {
        $this->actingAs(User::factory()->create());
        foreach (['title' => 60, 'description' => 180, 'focus' => 120] as $field => $limit) {
            $payload = $this->payload();
            $payload['translations']['fa'] = ['title' => 'عنوان', 'description' => 'عنوان', 'focus' => 'عنوان'];
            $payload['translations']['fa'][$field] = str_repeat('ب', $limit - 1).'😀';
            $this->postJson('/api/services', $payload)->assertCreated();
            $payload['translations']['fa'][$field] .= '😀';
            $this->postJson('/api/services', $payload)->assertUnprocessable()->assertJsonValidationErrors("translations.fa.$field");
        }
    }

    public function test_management_requires_authentication(): void
    {
        $service = Service::factory()->create();
        $this->getJson('/api/services')->assertUnauthorized();
        $this->postJson('/api/services', $this->payload())->assertUnauthorized();
        $this->getJson('/api/services/'.$service->id)->assertUnauthorized();
        $this->putJson('/api/services/'.$service->id, $this->payload())->assertUnauthorized();
        $this->deleteJson('/api/services/'.$service->id)->assertUnauthorized();
        $this->getJson('/api/public/services?locale=en')->assertOk();
    }

    public function test_management_validation_search_pagination_and_delete(): void
    {
        $this->travelTo(Carbon::parse('2026-12-05 21:00:00', 'UTC'));
        $this->actingAs(User::factory()->create());
        $payload = $this->payload();
        $id = $this->postJson('/api/services', $payload)->assertCreated()->assertJsonPath('data.translations.en.title', 'Learning')->json('data.id');
        $payload['icon'] = 'hospital';
        $this->putJson('/api/services/'.$id, $payload)->assertOk()->assertJsonPath('data.icon', 'hospital');
        $this->getJson('/api/public/services?locale=en')->assertOk()->assertJsonPath('data.0.icon', 'hospital');
        $payload['icon'] = '<script>';
        $this->postJson('/api/services', $payload)->assertUnprocessable()->assertJsonValidationErrors('icon');
        $payload = $this->payload();
        $payload['translations']['en']['title'] = '   ';
        $this->postJson('/api/services', $payload)->assertUnprocessable()->assertJsonValidationErrors('translations.en.title');
        $payload = $this->payload();
        $payload['translations']['de'] = ['title' => 'Unexpected'];
        $this->postJson('/api/services', $payload)->assertUnprocessable()->assertJsonValidationErrors('translations');
        $payload = $this->payload();
        $payload['translations']['fa']['title'] = 'عنوان';
        $this->putJson('/api/services/'.$id, $payload)->assertUnprocessable()->assertJsonValidationErrors(['translations.fa.description', 'translations.fa.focus']);
        $payload['translations']['fa'] = ['title' => 'عنوان', 'description' => 'توضیح', 'focus' => 'تمرکز'];
        $this->putJson('/api/services/'.$id, $payload)->assertOk()->assertJsonPath('data.translations.fa.title', 'عنوان');
        $this->getJson('/api/services?search=عنوان&per_page=1')->assertOk()->assertJsonCount(1, 'data');
        $this->getJson('/api/services/'.$id)->assertOk()->assertJsonPath('data.created_at', '2026-12-06')->assertJsonMissingPath('data.sort_order');
        $payload['translations']['fa'] = ['title' => '', 'description' => '', 'focus' => ''];
        $this->putJson('/api/services/'.$id, $payload)->assertOk()->assertJsonMissingPath('data.translations.fa');
        $this->deleteJson('/api/services/'.$id)->assertNoContent();
        $this->assertDatabaseMissing('services', ['id' => $id]);
        $this->assertDatabaseMissing('service_translations', ['service_id' => $id]);
    }

    public function test_public_reads_preserve_order_and_missing_translations(): void
    {
        $this->actingAs(User::factory()->create());
        $first = $this->payload();
        $id = $this->postJson('/api/services', $first)->json('data.id');
        $second = $this->payload();
        $second['translations']['en']['title'] = 'Second';
        $second['translations']['fa'] = ['title' => 'عنوان', 'description' => 'توضیح', 'focus' => 'تمرکز'];
        $this->postJson('/api/services', $second)->assertCreated();
        $third = $this->payload();
        $third['translations']['en']['title'] = 'Third';
        $this->postJson('/api/services', $third)->assertCreated();
        $this->getJson('/api/public/services?locale=en')->assertOk()->assertJsonPath('data.0.id', $id)->assertJsonPath('data.1.translation.title', 'Second')->assertJsonPath('data.2.translation.title', 'Third')->assertJsonMissingPath('data.0.sort_order')->assertJsonMissingPath('data.0.translations');
        $this->getJson('/api/services?per_page=1&page=2')->assertOk()->assertJsonPath('meta.last_page', 3)->assertJsonPath('data.0.translations.en.title', 'Second');
        $this->getJson('/api/public/services?locale=fa')->assertOk()->assertJsonPath('data.1.translation.title', 'عنوان')->assertJsonPath('data.0.translation', null);
        $this->deleteJson('/api/services/'.$id)->assertNoContent();
        $this->getJson('/api/public/services?locale=en')->assertOk()->assertJsonPath('data.0.translation.title', 'Second')->assertJsonPath('data.1.translation.title', 'Third');
        $this->getJson('/api/public/services?locale=unknown')->assertUnprocessable();
    }

    public function test_initialization_is_repeatable_and_does_not_restore_deleted_or_overwrite_edited_services(): void
    {
        $this->seed(ServiceSeeder::class);
        $this->assertDatabaseCount('services', 6);
        $this->assertDatabaseCount('service_translations', 18);
        $this->getJson('/api/public/services?locale=en')->assertOk()
            ->assertJsonPath('data.0.translation.title', 'Education and skills')
            ->assertJsonPath('data.1.icon', 'rights')
            ->assertJsonPath('data.2.icon', 'women')
            ->assertJsonPath('data.3.icon', 'health')
            ->assertJsonPath('data.4.icon', 'children')
            ->assertJsonPath('data.5.icon', 'food');
        $this->getJson('/api/public/services?locale=fa')->assertOk()->assertJsonPath('data.0.translation.title', 'آموزش و مهارت‌ها');
        $this->getJson('/api/public/services?locale=ps')->assertOk()->assertJsonPath('data.0.translation.title', 'زده‌کړه او مهارتونه');
        $first = Service::orderBy('id')->firstOrFail();
        $first->translations()->where('locale', 'en')->update(['title' => 'Edited']);
        Service::orderBy('id')->skip(1)->firstOrFail()->delete();
        $this->seed(ServiceSeeder::class);
        $this->assertDatabaseCount('services', 5);
        $this->assertDatabaseHas('service_translations', ['service_id' => $first->id, 'locale' => 'en', 'title' => 'Edited']);
        $this->getJson('/api/public/services?locale=ps')->assertOk()->assertJsonCount(5, 'data');
    }
}
