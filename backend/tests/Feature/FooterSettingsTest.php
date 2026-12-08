<?php

namespace Tests\Feature;

use App\Models\FooterSetting;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Tests\TestCase;

class FooterSettingsTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_public_defaults_do_not_create_or_overwrite_settings(): void
    {
        $this->getJson('/api/footer-settings')->assertOk()->assertJsonPath('data.phone', '+93 79 433 0304')->assertJsonPath('data.whatsapp_phone', null)->assertJsonPath('data.translations.fa.address', 'کابل، افغانستان')->assertJsonPath('data.facebook', null);
        $this->assertDatabaseCount('footer_settings', 0);
        $this->actingAs(User::factory()->create(), 'web')->putJson('/api/footer-settings', $this->payload())->assertOk();
        $this->getJson('/api/footer-settings')->assertJsonPath('data.translations.ps.description', 'متن آزمایشی')->assertJsonPath('data.whatsapp_phone', '+93 77 760 5740')->assertJsonPath('data.facebook', 'https://facebook.com/example')->assertJsonPath('data.instagram', null);
        $this->assertDatabaseCount('footer_settings', 1);
    }

    public function test_update_requires_authentication_and_reuses_one_record(): void
    {
        $this->putJson('/api/footer-settings', $this->payload())->assertUnauthorized();
        $this->actingAs(User::factory()->create(), 'web')->putJson('/api/footer-settings', $this->payload())->assertOk();
        $values = $this->payload();
        $values['phone'] = '+1 202 555 0100';
        $values['whatsapp_phone'] = null;
        $values['facebook'] = null;
        $this->putJson('/api/footer-settings', $values)->assertOk()->assertJsonPath('data.facebook', null);
        $this->getJson('/api/footer-settings')->assertJsonPath('data.phone', '+1 202 555 0100')->assertJsonPath('data.whatsapp_phone', null);
        $this->assertDatabaseCount('footer_settings', 1);
    }

    public function test_validation_rejects_invalid_values_without_overwriting_saved_content(): void
    {
        $this->actingAs(User::factory()->create(), 'web')->putJson('/api/footer-settings', $this->payload())->assertOk();
        $invalid = $this->payload();
        $invalid['translations']['fa']['description'] = str_repeat('ب', 101);
        $invalid['phone'] = '123';
        $invalid['whatsapp_phone'] = '123';
        $invalid['email'] = 'invalid';
        $invalid['youtube'] = 'javascript:alert(1)';
        $this->putJson('/api/footer-settings', $invalid)->assertUnprocessable()->assertJsonValidationErrors(['translations.fa.description', 'phone', 'whatsapp_phone', 'email', 'youtube']);
        $this->assertSame($this->payload()['phone'], FooterSetting::query()->sole()->phone);
        $invalid = $this->payload();
        $invalid['translations']['en']['extra'] = 'unexpected';
        $this->putJson('/api/footer-settings', $invalid)->assertUnprocessable();
    }

    public function test_description_counts_unicode_code_points(): void
    {
        $this->actingAs(User::factory()->create(), 'web');
        $payload = $this->payload();
        $payload['translations']['ps']['description'] = str_repeat('ب', 99).'😀';
        $this->putJson('/api/footer-settings', $payload)->assertOk();
        $payload['translations']['ps']['description'] .= '😀';
        $this->putJson('/api/footer-settings', $payload)->assertUnprocessable()->assertJsonValidationErrors('translations.ps.description');
    }

    private function payload(): array
    {
        return [
            'translations' => array_fill_keys(['en', 'fa', 'ps'], ['description' => 'متن آزمایشی', 'address' => 'Kabul']),
            'phone' => '+93 79 433 0304', 'whatsapp_phone' => '+93 77 760 5740', 'email' => 'info@rrswo.org',
            'instagram' => null, 'facebook' => 'https://facebook.com/example', 'twitter' => null, 'youtube' => null,
        ];
    }
}
