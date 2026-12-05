<?php

namespace Tests\Feature;

use App\Models\HomeHeroSetting;
use App\Models\MediaItem;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class HomeHeroTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_initial_content_is_public_and_does_not_create_a_record(): void
    {
        $response = $this->getJson('/api/home-hero')->assertOk()
            ->assertJsonPath('data.translations.en.subtitle', 'Rah-e-Rahnaward Social Welfare Organization')
            ->assertJsonPath('data.initial_image', true)
            ->assertJsonMissingPath('data.media_id');
        foreach (['en', 'fa', 'ps'] as $locale) {
            foreach (['subtitle' => 55, 'title' => 80, 'description' => 260] as $field => $limit) {
                $value = $response->json("data.translations.$locale.$field");
                $this->assertNotEmpty($value);
                $this->assertLessThanOrEqual($limit, mb_strlen($value));
            }
        }
        $this->assertDatabaseCount('home_hero_settings', 0);
        $this->getJson('/api/home-hero/edit')->assertUnauthorized();
        $this->putJson('/api/home-hero', $this->payload())->assertUnauthorized();
    }

    public function test_authenticated_save_public_read_and_media_deletion_protection(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('media/hero.jpg', 'image');
        $media = MediaItem::query()->create(['path' => 'media/hero.jpg', 'original_name' => 'hero.jpg', 'mime_type' => 'image/jpeg', 'file_size' => 100]);
        $payload = $this->payload();
        $payload['media_id'] = $media->id;
        $this->actingAs(User::factory()->create(), 'web')->putJson('/api/home-hero', $payload)->assertOk()->assertJsonPath('data.media_id', $media->id);
        $this->getJson('/api/home-hero')->assertOk()->assertJsonPath('data.translations.fa.title', 'fa title')->assertJsonPath('data.translations.ps.description', 'ps description')->assertJsonPath('data.initial_image', false)->assertJsonMissingPath('data.media_id');
        $this->deleteJson("/api/media/{$media->id}")->assertConflict()->assertJsonPath('usage.0', 'home.hero_image');
        $this->putJson('/api/home-hero', $this->payload())->assertOk();
        $this->assertDatabaseCount('media_items', 1);
        $this->deleteJson("/api/media/{$media->id}")->assertOk();
        $this->assertDatabaseCount('home_hero_settings', 1);
    }

    public function test_limits_and_media_validation_preserve_saved_content(): void
    {
        $this->actingAs(User::factory()->create(), 'web')->putJson('/api/home-hero', $this->payload())->assertOk();
        $invalid = $this->payload();
        $invalid['translations']['en']['subtitle'] = str_repeat('a', 56);
        $invalid['translations']['fa']['title'] = str_repeat('ی', 81);
        $invalid['translations']['ps']['description'] = str_repeat('ا', 261);
        $invalid['media_id'] = 999999;
        $this->putJson('/api/home-hero', $invalid)->assertUnprocessable()->assertJsonValidationErrors(['translations.en.subtitle', 'translations.fa.title', 'translations.ps.description', 'media_id']);
        $this->assertSame('en subtitle', HomeHeroSetting::query()->sole()->translations['en']['subtitle']);
        $invalid = $this->payload();
        $icon = MediaItem::query()->create(['path' => 'media/icon.ico', 'original_name' => 'icon.ico', 'mime_type' => 'image/x-icon', 'file_size' => 100]);
        $invalid['media_id'] = $icon->id;
        $this->putJson('/api/home-hero', $invalid)->assertUnprocessable()->assertJsonValidationErrors('media_id');
        $valid = $this->payload();
        $valid['translations']['en']['subtitle'] = str_repeat('a', 55);
        $valid['translations']['fa']['title'] = str_repeat('ی', 80);
        $valid['translations']['ps']['description'] = str_repeat('ا', 260);
        $this->putJson('/api/home-hero', $valid)->assertOk();
    }

    public function test_saved_missing_image_and_translation_are_never_replaced_by_defaults(): void
    {
        Storage::fake('public');
        $media = MediaItem::query()->create(['path' => 'media/missing.jpg', 'original_name' => 'missing.jpg', 'mime_type' => 'image/jpeg', 'file_size' => 100]);
        $payload = $this->payload();
        unset($payload['translations']['ps']);
        HomeHeroSetting::query()->create(['site_key' => 'site', 'translations' => $payload['translations'], 'media_id' => $media->id, 'use_initial_image' => false]);
        $this->getJson('/api/home-hero')->assertOk()->assertJsonPath('data.image', null)->assertJsonPath('data.initial_image', false)->assertJsonMissingPath('data.translations.ps');
    }

    public function test_initial_image_can_be_kept_on_save(): void
    {
        $payload = $this->payload();
        $payload['use_initial_image'] = true;
        $this->actingAs(User::factory()->create(), 'web')->putJson('/api/home-hero', $payload)->assertOk();
        $this->getJson('/api/home-hero')->assertJsonPath('data.initial_image', true)->assertJsonPath('data.translations.en.title', 'en title');
    }

    public function test_missing_or_oversized_library_images_cannot_be_selected(): void
    {
        Storage::fake('public');
        $media = MediaItem::query()->create(['path' => 'media/missing.jpg', 'original_name' => 'missing.jpg', 'mime_type' => 'image/jpeg', 'file_size' => 100]);
        $payload = $this->payload();
        $payload['media_id'] = $media->id;
        $this->actingAs(User::factory()->create(), 'web')->putJson('/api/home-hero', $payload)->assertUnprocessable()->assertJsonValidationErrors('media_id');
        Storage::disk('public')->put($media->path, 'image');
        $media->update(['file_size' => 5 * 1024 * 1024 + 1]);
        $this->putJson('/api/home-hero', $payload)->assertUnprocessable()->assertJsonValidationErrors('media_id');
    }

    private function payload(): array
    {
        $translations = [];
        foreach (['en', 'fa', 'ps'] as $locale) {
            $translations[$locale] = ['subtitle' => "$locale subtitle", 'title' => "$locale title", 'description' => "$locale description"];
        }

        return ['translations' => $translations, 'media_id' => null, 'use_initial_image' => false];
    }
}
