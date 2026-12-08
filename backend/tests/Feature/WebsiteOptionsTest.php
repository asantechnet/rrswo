<?php

namespace Tests\Feature;

use App\Models\MediaItem;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Tests\TestCase;

class WebsiteOptionsTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_public_read_returns_defaults_without_creating_options(): void
    {
        $this->getJson('/api/website-options')
            ->assertOk()
            ->assertJsonPath('data.show_donate_button', false)
            ->assertJsonPath('data.breadcrumb_background_url', null)
            ->assertJsonPath('data.contact_us_image_url', null);

        $this->assertDatabaseCount('website_options', 0);
    }

    public function test_update_requires_an_authenticated_administrator(): void
    {
        $this->putJson('/api/website-options', ['show_donate_button' => true])
            ->assertUnauthorized();
    }

    public function test_an_administrator_can_save_public_options_with_media_library_images(): void
    {
        $user = User::factory()->create();
        $breadcrumb = $this->image('media/breadcrumb.png');
        $contact = $this->image('media/contact.webp', 'image/webp');

        $this->actingAs($user, 'web')->putJson('/api/website-options', [
            'show_donate_button' => true,
            'breadcrumb_background_media_id' => $breadcrumb->id,
            'contact_us_media_id' => $contact->id,
        ])->assertOk()
            ->assertJsonPath('data.show_donate_button', true)
            ->assertJsonPath('data.breadcrumb_background_media_id', $breadcrumb->id)
            ->assertJsonPath('data.contact_us_media_id', $contact->id);

        $this->getJson('/api/website-options')
            ->assertJsonPath('data.show_donate_button', true)
            ->assertJsonPath('data.breadcrumb_background_url', fn (string $url): bool => str_ends_with($url, '/storage/media/breadcrumb.png'))
            ->assertJsonPath('data.contact_us_image_url', fn (string $url): bool => str_ends_with($url, '/storage/media/contact.webp'));

        $this->actingAs($user, 'web')->deleteJson("/api/media/{$breadcrumb->id}")
            ->assertConflict()
            ->assertJsonPath('usage.0', 'website_options.breadcrumb_background');
    }

    public function test_invalid_or_incompatible_images_are_rejected(): void
    {
        $user = User::factory()->create();
        $icon = $this->image('media/icon.ico', 'image/x-icon');

        $this->actingAs($user, 'web')->putJson('/api/website-options', [
            'show_donate_button' => true,
            'breadcrumb_background_media_id' => $icon->id,
        ])->assertUnprocessable()->assertJsonValidationErrors('breadcrumb_background_media_id');
    }

    private function image(string $path, string $mimeType = 'image/png'): MediaItem
    {
        return MediaItem::query()->create([
            'path' => $path,
            'original_name' => basename($path),
            'mime_type' => $mimeType,
            'file_size' => 1024,
            'width' => 1200,
            'height' => 600,
        ]);
    }
}
