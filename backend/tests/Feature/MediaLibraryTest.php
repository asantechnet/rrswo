<?php

namespace Tests\Feature;

use App\Models\MediaItem;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class MediaLibraryTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_media_management_requires_authentication(): void
    {
        $this->getJson('/api/media')->assertUnauthorized();
        $this->postJson('/api/media', [])->assertUnauthorized();
    }

    public function test_an_administrator_can_upload_list_and_search_images(): void
    {
        Storage::fake('public');
        $user = User::factory()->create();

        $response = $this->actingAs($user, 'web')->post('/api/media', [
            'file' => $this->png('community-photo.png'),
        ], ['Accept' => 'application/json'])
            ->assertCreated()
            ->assertJsonPath('data.filename', 'community-photo.png')
            ->assertJsonPath('data.mime_type', 'image/png')
            ->assertJsonPath('data.width', 1)
            ->assertJsonPath('data.height', 1);

        $id = $response->json('data.id');
        $item = MediaItem::query()->findOrFail($id);
        Storage::disk('public')->assertExists($item->path);

        MediaItem::query()->create([
            'path' => 'media/other.png', 'original_name' => 'other-image.png', 'mime_type' => 'image/png', 'file_size' => 1,
        ]);

        $this->actingAs($user, 'web')->getJson('/api/media?search=community&per_page=1')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $id)
            ->assertJsonPath('meta.total', 1);
    }

    public function test_rejects_invalid_image_uploads_and_file_sizes(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user, 'web')->post('/api/media', [
            'file' => UploadedFile::fake()->create('unsafe.svg', 3, 'image/svg+xml'),
        ], ['Accept' => 'application/json'])->assertUnprocessable()->assertJsonValidationErrors(['file']);

        $this->actingAs($user, 'web')->post('/api/media', [
            'file' => UploadedFile::fake()->create('large.png', 5121, 'image/png'),
        ], ['Accept' => 'application/json'])->assertUnprocessable()->assertJsonValidationErrors(['file']);
    }

    public function test_branding_and_profile_can_reference_library_media_and_block_deletion(): void
    {
        Storage::fake('public');
        $user = User::factory()->create();
        $logo = $this->media('media/shared-logo.png');

        $this->actingAs($user, 'web')->post('/api/branding', [
            'primary_color' => '#0e2366', 'secondary_color' => '#6688ee', 'dark_logo_media_id' => $logo->id,
        ], ['Accept' => 'application/json'])->assertOk()->assertJsonPath('data.dark_logo_media_id', $logo->id);

        $this->actingAs($user, 'web')->post('/api/profile', [
            'name' => $user->name, 'photo_media_id' => $logo->id,
        ], ['Accept' => 'application/json'])->assertOk()->assertJsonPath('user.profile_photo_media_id', $logo->id);

        $this->actingAs($user, 'web')->deleteJson("/api/media/{$logo->id}")
            ->assertConflict()
            ->assertJsonPath('code', 'MEDIA_IN_USE')
            ->assertJsonPath('usage.0', 'branding.dark_logo');

        Storage::disk('public')->assertExists($logo->path);
    }

    public function test_removing_an_association_does_not_delete_the_library_item(): void
    {
        Storage::fake('public');
        $user = User::factory()->create();
        $logo = $this->media('media/removable-logo.png');

        $this->actingAs($user, 'web')->post('/api/branding', [
            'primary_color' => '#0e2366', 'secondary_color' => '#6688ee', 'dark_logo_media_id' => $logo->id,
        ], ['Accept' => 'application/json'])->assertOk();

        $this->actingAs($user, 'web')->post('/api/branding', [
            'primary_color' => '#0e2366', 'secondary_color' => '#6688ee', 'remove_dark_logo' => true,
        ], ['Accept' => 'application/json'])->assertOk();

        $this->assertDatabaseHas('media_items', ['id' => $logo->id]);
        Storage::disk('public')->assertExists($logo->path);
    }

    public function test_rejects_a_library_item_that_is_not_compatible_with_a_favicon(): void
    {
        Storage::fake('public');
        $user = User::factory()->create();
        $photo = $this->media('media/not-a-favicon.jpg', 'image/jpeg');

        $this->actingAs($user, 'web')->post('/api/branding', [
            'primary_color' => '#0e2366',
            'secondary_color' => '#6688ee',
            'favicon_media_id' => $photo->id,
        ], ['Accept' => 'application/json'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['favicon_media_id']);
    }

    public function test_deleting_unused_media_only_deletes_its_owned_file(): void
    {
        Storage::fake('public');
        $user = User::factory()->create();
        $media = $this->media('media/unused.png');
        Storage::disk('public')->put('site-assets/unrelated.png', 'unrelated');

        $this->actingAs($user, 'web')->deleteJson("/api/media/{$media->id}")
            ->assertOk()
            ->assertJsonPath('code', 'MEDIA_DELETED');

        $this->assertDatabaseMissing('media_items', ['id' => $media->id]);
        Storage::disk('public')->assertMissing($media->path);
        Storage::disk('public')->assertExists('site-assets/unrelated.png');
    }

    public function test_backfill_registers_existing_assets_without_moving_or_deleting_files(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('branding/legacy.png', base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScL3YQAAAABJRU5ErkJggg=='));
        $user = User::factory()->create(['profile_photo_path' => 'branding/legacy.png']);

        $this->artisan('media:backfill-legacy-assets')->assertSuccessful();

        $this->assertNotNull($user->fresh()->profile_photo_media_id);
        Storage::disk('public')->assertExists('branding/legacy.png');
        $this->assertDatabaseHas('media_items', ['path' => 'branding/legacy.png']);
    }

    public function test_backfill_dry_run_does_not_create_media_or_change_associations(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('profile-photos/legacy.png', base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScL3YQAAAABJRU5ErkJggg=='));
        $user = User::factory()->create(['profile_photo_path' => 'profile-photos/legacy.png']);

        $this->artisan('media:backfill-legacy-assets --dry-run')->assertSuccessful();

        $this->assertNull($user->fresh()->profile_photo_media_id);
        $this->assertDatabaseMissing('media_items', ['path' => 'profile-photos/legacy.png']);
        Storage::disk('public')->assertExists('profile-photos/legacy.png');
    }

    private function media(string $path, string $mimeType = 'image/png'): MediaItem
    {
        Storage::disk('public')->put($path, base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScL3YQAAAABJRU5ErkJggg=='));

        return MediaItem::query()->create([
            'path' => $path, 'original_name' => basename($path), 'mime_type' => $mimeType, 'file_size' => 70, 'width' => 1, 'height' => 1,
        ]);
    }

    private function png(string $name): UploadedFile
    {
        return UploadedFile::fake()->createWithContent($name, base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScL3YQAAAABJRU5ErkJggg=='));
    }
}
