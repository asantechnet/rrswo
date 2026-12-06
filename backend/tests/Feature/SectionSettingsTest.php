<?php

namespace Tests\Feature;

use App\Models\BannerSetting;
use App\Models\MediaItem;
use App\Models\TestimonialSetting;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class SectionSettingsTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_public_reads_leave_defaults_uninitialized_and_editing_requires_authentication(): void
    {
        foreach (['testimonial', 'banner'] as $section) {
            $this->getJson("/api/section-settings/$section")->assertOk()->assertJsonPath('data.translations', null);
            $this->getJson("/api/section-settings/$section/edit")->assertUnauthorized();
            $this->putJson("/api/section-settings/$section", [])->assertUnauthorized();
        }
        $this->assertDatabaseCount('testimonial_settings', 0);
        $this->assertDatabaseCount('banner_settings', 0);
    }

    public function test_testimonial_translations_are_saved_once_and_validation_preserves_previous_values(): void
    {
        $payload = $this->payload('testimonial');
        $this->actingAs(User::factory()->create(), 'web')->putJson('/api/section-settings/testimonial', $payload)->assertOk();
        $this->getJson('/api/section-settings/testimonial')->assertJsonPath('data.translations.fa.quote', 'fa quote')->assertJsonPath('data.translations.ps.role', 'ps role');
        $invalid = $payload;
        $invalid['translations']['fa']['name'] = '';
        unset($invalid['translations']['ps']['quote']);
        $this->putJson('/api/section-settings/testimonial', $invalid)->assertUnprocessable()->assertJsonValidationErrors(['translations.fa.name', 'translations.ps.quote']);
        $this->assertSame($payload['translations'], TestimonialSetting::query()->sole()->translations);
        $this->putJson('/api/section-settings/testimonial', $payload)->assertOk();
        $this->assertDatabaseCount('testimonial_settings', 1);
    }

    public function test_banner_image_is_shared_protected_and_can_be_detached_without_deleting_media(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('media/banner.jpg', 'image');
        $media = MediaItem::query()->create(['path' => 'media/banner.jpg', 'original_name' => 'banner.jpg', 'mime_type' => 'image/jpeg', 'file_size' => 100]);
        $payload = $this->payload('banner');
        $payload['media_id'] = $media->id;
        $this->actingAs(User::factory()->create(), 'web')->putJson('/api/section-settings/banner', $payload)->assertOk()->assertJsonPath('data.media_id', $media->id);
        $this->getJson('/api/section-settings/banner')->assertOk()->assertJsonPath('data.translations.ps.title', 'ps title')->assertJsonMissingPath('data.media_id')->assertJsonPath('data.image', $media->url());
        $this->deleteJson("/api/media/{$media->id}")->assertStatus(409)->assertJsonPath('code', 'MEDIA_IN_USE')->assertJsonPath('usage.0', 'banner.image');
        $invalid = $payload;
        $invalid['media_id'] = 99999;
        $this->putJson('/api/section-settings/banner', $invalid)->assertUnprocessable()->assertJsonValidationErrors('media_id');
        $this->assertSame($media->id, BannerSetting::query()->sole()->media_id);
        $payload['media_id'] = null;
        $this->putJson('/api/section-settings/banner', $payload)->assertOk();
        $this->assertDatabaseCount('media_items', 1);
        Storage::disk('public')->assertExists('media/banner.jpg');
        $this->deleteJson("/api/media/{$media->id}")->assertOk();
    }

    public function test_localized_character_limits_count_unicode_code_points(): void
    {
        $this->actingAs(User::factory()->create(), 'web');
        foreach (['testimonial' => ['quote' => 350, 'name' => 60, 'role' => 80], 'banner' => ['title' => 80, 'description' => 150]] as $section => $fields) {
            foreach ($fields as $field => $limit) {
                $payload = $this->payload($section);
                $payload['translations']['ps'][$field] = str_repeat('ب', $limit - 2).'👩‍';
                $this->putJson("/api/section-settings/$section", $payload)->assertOk();
                $payload['translations']['ps'][$field] .= '😀';
                $this->putJson("/api/section-settings/$section", $payload)->assertUnprocessable()->assertJsonValidationErrors("translations.ps.$field");
            }
        }
    }

    private function payload(string $section): array
    {
        $fields = $section === 'testimonial' ? ['quote', 'name', 'role'] : ['title', 'description'];
        $translations = [];
        foreach (['en', 'fa', 'ps'] as $locale) {
            foreach ($fields as $field) {
                $translations[$locale][$field] = "$locale $field";
            }
        }

        return ['translations' => $translations, ...($section === 'banner' ? ['media_id' => null] : [])];
    }
}
