<?php

namespace Tests\Feature;

use App\Models\BrandingSetting;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class BrandingSettingsTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_public_read_returns_defaults_without_creating_a_setting(): void
    {
        $this->getJson('/api/branding')
            ->assertOk()
            ->assertJsonPath('data.primary_color', '#0e2366')
            ->assertJsonPath('data.secondary_color', '#6688ee')
            ->assertJsonPath('data.show_donate_button', false)
            ->assertJsonPath('data.dark_logo_url', null)
            ->assertJsonPath('data.white_logo_url', null)
            ->assertJsonPath('data.favicon_url', null);

        $this->assertDatabaseCount('branding_settings', 0);
    }

    public function test_an_unauthenticated_administrator_cannot_update_branding(): void
    {
        $this->postJson('/api/branding', $this->validColors())
            ->assertUnauthorized();
    }

    public function test_donate_button_setting_is_saved_and_exposed_publicly(): void
    {
        $this->actingAs(User::factory()->create(), 'web');

        $this->postJson('/api/branding', [...$this->validColors(), 'show_donate_button' => true])
            ->assertOk()->assertJsonPath('data.show_donate_button', true);
        $this->getJson('/api/branding')->assertJsonPath('data.show_donate_button', true);
        $this->postJson('/api/branding', $this->validColors())->assertOk()->assertJsonPath('data.show_donate_button', true);
        $this->postJson('/api/branding', [...$this->validColors(), 'show_donate_button' => false])
            ->assertOk()->assertJsonPath('data.show_donate_button', false);
        $this->getJson('/api/branding')->assertJsonPath('data.show_donate_button', false);
        $this->postJson('/api/branding', [...$this->validColors(), 'show_donate_button' => 'invalid'])
            ->assertUnprocessable()->assertJsonValidationErrors('show_donate_button');
    }

    public function test_an_authenticated_administrator_can_save_colours_and_allowed_assets(): void
    {
        Storage::fake('public');
        $user = User::factory()->create();

        $this->actingAs($user, 'web')
            ->stateful()
            ->post('/api/branding', [
                ...$this->validColors('#1a2b3c', '#aabbcc'),
                'dark_logo' => $this->png('dark-logo.png'),
                'white_logo' => $this->png('white-logo.png'),
                'favicon' => $this->png('favicon.png'),
            ], ['Accept' => 'application/json'])
            ->assertOk()
            ->assertJsonPath('data.primary_color', '#1a2b3c')
            ->assertJsonPath('data.secondary_color', '#aabbcc')
            ->assertJsonPath('data.dark_logo_url', fn (?string $url): bool => str_contains((string) $url, '/storage/media/'))
            ->assertJsonPath('data.white_logo_url', fn (?string $url): bool => str_contains((string) $url, '/storage/media/'))
            ->assertJsonPath('data.favicon_url', fn (?string $url): bool => str_contains((string) $url, '/storage/media/'));

        $settings = BrandingSetting::query()->sole();
        $this->assertSame('#1a2b3c', $settings->primary_color);
        $this->assertSame('#aabbcc', $settings->secondary_color);
        Storage::disk('public')->assertExists($settings->dark_logo_path);
        Storage::disk('public')->assertExists($settings->white_logo_path);
        Storage::disk('public')->assertExists($settings->favicon_path);
        $this->assertNotNull($settings->dark_logo_media_id);
    }

    public function test_rejects_invalid_hex_colours_and_asset_types_or_sizes(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user, 'web')
            ->stateful()
            ->post('/api/branding', [
                ...$this->validColors('blue'),
                'dark_logo' => UploadedFile::fake()->create('logo.svg', 4, 'image/svg+xml'),
                'favicon' => UploadedFile::fake()->create('favicon.pdf', 4, 'application/pdf'),
            ], ['Accept' => 'application/json'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['primary_color', 'dark_logo', 'favicon']);

        $this->actingAs($user, 'web')
            ->stateful()
            ->post('/api/branding', [
                ...$this->validColors(),
                'white_logo' => UploadedFile::fake()->create('large.png', 2049, 'image/png'),
            ], ['Accept' => 'application/json'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['white_logo']);
    }

    public function test_replacing_or_removing_an_asset_keeps_library_media_and_never_deletes_unrelated_files(): void
    {
        Storage::fake('public');
        $user = User::factory()->create();

        $this->actingAs($user, 'web')
            ->stateful()
            ->post('/api/branding', [
                ...$this->validColors(),
                'dark_logo' => $this->png('first.png'),
            ], ['Accept' => 'application/json'])
            ->assertOk();

        $settings = BrandingSetting::query()->sole();
        $firstPath = $settings->dark_logo_path;
        Storage::disk('public')->put('site-assets/unrelated.png', 'unrelated');

        $this->actingAs($user, 'web')
            ->stateful()
            ->post('/api/branding', [
                ...$this->validColors(),
                'dark_logo' => $this->png('replacement.png'),
            ], ['Accept' => 'application/json'])
            ->assertOk();

        $replacementPath = $settings->fresh()->dark_logo_path;
        Storage::disk('public')->assertExists($firstPath);
        Storage::disk('public')->assertExists($replacementPath);
        Storage::disk('public')->assertExists('site-assets/unrelated.png');

        $this->actingAs($user, 'web')
            ->stateful()
            ->post('/api/branding', [
                ...$this->validColors(),
                'remove_dark_logo' => true,
            ], ['Accept' => 'application/json'])
            ->assertOk()
            ->assertJsonPath('data.dark_logo_url', null);

        Storage::disk('public')->assertExists($replacementPath);
        Storage::disk('public')->assertExists('site-assets/unrelated.png');
        $this->assertDatabaseHas('media_items', ['path' => $firstPath]);
        $this->assertDatabaseHas('media_items', ['path' => $replacementPath]);
    }

    public function test_an_invalid_follow_up_upload_keeps_the_previously_saved_asset(): void
    {
        Storage::fake('public');
        $user = User::factory()->create();
        $settings = BrandingSetting::create([
            ...BrandingSetting::defaultAttributes(),
            'dark_logo_path' => 'branding/previous.png',
        ]);
        Storage::disk('public')->put($settings->dark_logo_path, 'previous asset');

        $this->actingAs($user, 'web')
            ->stateful()
            ->post('/api/branding', [
                ...$this->validColors(),
                'dark_logo' => UploadedFile::fake()->create('unsafe.svg', 4, 'image/svg+xml'),
                'remove_dark_logo' => true,
            ], ['Accept' => 'application/json'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['dark_logo']);

        $this->assertSame('branding/previous.png', $settings->fresh()->dark_logo_path);
        Storage::disk('public')->assertExists('branding/previous.png');
    }

    public function test_removing_an_unrelated_path_never_deletes_that_file(): void
    {
        Storage::fake('public');
        $user = User::factory()->create();
        BrandingSetting::create([
            ...BrandingSetting::defaultAttributes(),
            'favicon_path' => 'site-assets/unrelated.ico',
        ]);
        Storage::disk('public')->put('site-assets/unrelated.ico', 'unrelated');

        $this->actingAs($user, 'web')
            ->stateful()
            ->post('/api/branding', [
                ...$this->validColors(),
                'remove_favicon' => true,
            ], ['Accept' => 'application/json'])
            ->assertOk();

        Storage::disk('public')->assertExists('site-assets/unrelated.ico');
    }

    /**
     * @return array{primary_color: string, secondary_color: string}
     */
    private function validColors(string $primary = '#0e2366', string $secondary = '#6688ee'): array
    {
        return [
            'primary_color' => $primary,
            'secondary_color' => $secondary,
        ];
    }

    private function png(string $name): UploadedFile
    {
        return UploadedFile::fake()->createWithContent(
            $name,
            base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScL3YQAAAABJRU5ErkJggg=='),
        );
    }

    private function stateful(): static
    {
        return $this->withHeader('Origin', 'http://localhost:5173');
    }
}
