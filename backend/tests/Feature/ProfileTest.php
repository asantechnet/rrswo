<?php

namespace Tests\Feature;

use App\Models\User;
use App\Notifications\VerifyEmailChangeNotification;
use Illuminate\Auth\Events\OtherDeviceLogout;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Tests\TestCase;

class ProfileTest extends TestCase
{
    use LazilyRefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        config()->set('app.frontend_url', 'http://frontend.test');
    }

    public function test_rejects_unauthenticated_profile_requests(): void
    {
        $this->postJson('/api/profile', [])->assertUnauthorized();
        $this->putJson('/api/profile/password', [])->assertUnauthorized();
        $this->postJson('/api/profile/email-change', [])->assertUnauthorized();
    }

    public function test_updates_the_authenticated_administrators_name_and_photo(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('profile-photos/old-photo.jpg', 'old image');
        $user = User::factory()->create([
            'name' => 'Original administrator',
            'profile_photo_path' => 'profile-photos/old-photo.jpg',
        ]);

        $this->actingAs($user, 'web')
            ->stateful()
            ->post('/api/profile', [
                'name' => 'Updated administrator',
                'photo' => $this->validPhoto('updated-photo.png'),
            ], ['Accept' => 'application/json'])
            ->assertOk()
            ->assertJsonPath('code', 'PROFILE_UPDATED')
            ->assertJsonPath('user.name', 'Updated administrator');

        $user->refresh();

        $this->assertNotNull($user->profile_photo_path);
        $this->assertStringStartsWith('media/', $user->profile_photo_path);
        Storage::disk('public')->assertExists($user->profile_photo_path);
        Storage::disk('public')->assertExists('profile-photos/old-photo.jpg');
        $this->assertNotNull($user->profile_photo_media_id);
    }

    public function test_rejects_invalid_and_oversized_profile_photos(): void
    {
        Storage::fake('public');
        $user = User::factory()->create();

        $this->actingAs($user, 'web')
            ->stateful()
            ->post('/api/profile', [
                'name' => $user->name,
                'photo' => UploadedFile::fake()->create('not-an-image.pdf', 50, 'application/pdf'),
            ], ['Accept' => 'application/json'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['photo']);

        $this->actingAs($user, 'web')
            ->stateful()
            ->post('/api/profile', [
                'name' => $user->name,
                'photo' => $this->validPhoto('large-photo.png')->size(5121),
            ], ['Accept' => 'application/json'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['photo']);
    }

    public function test_removing_a_profile_association_keeps_legacy_files_and_other_users_unchanged(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('profile-photos/own-photo.jpg', 'own image');
        Storage::disk('public')->put('profile-photos/another-photo.jpg', 'other image');
        Storage::disk('public')->put('site-assets/unrelated.jpg', 'unrelated image');
        $user = User::factory()->create(['profile_photo_path' => 'profile-photos/own-photo.jpg']);
        $anotherUser = User::factory()->create([
            'name' => 'Another administrator',
            'profile_photo_path' => 'profile-photos/another-photo.jpg',
        ]);

        $this->actingAs($user, 'web')
            ->stateful()
            ->post('/api/profile', [
                'id' => $anotherUser->id,
                'name' => 'Updated name',
                'profile_photo_path' => 'site-assets/unrelated.jpg',
                'remove_photo' => true,
            ], ['Accept' => 'application/json'])
            ->assertOk();

        $this->assertNull($user->fresh()->profile_photo_path);
        $this->assertSame('Another administrator', $anotherUser->fresh()->name);
        $this->assertSame('profile-photos/another-photo.jpg', $anotherUser->fresh()->profile_photo_path);
        Storage::disk('public')->assertExists('profile-photos/own-photo.jpg');
        Storage::disk('public')->assertExists('profile-photos/another-photo.jpg');
        Storage::disk('public')->assertExists('site-assets/unrelated.jpg');
    }

    public function test_rejects_an_incorrect_current_password_when_changing_the_password(): void
    {
        $user = User::factory()->create(['password' => Hash::make('Correct current password!')]);

        $this->actingAs($user, 'web')
            ->stateful()
            ->putJson('/api/profile/password', [
                'current_password' => 'Wrong current password!',
                'password' => 'A new secure password!',
                'password_confirmation' => 'A new secure password!',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['current_password']);

        $this->assertTrue(Hash::check('Correct current password!', $user->fresh()->password));
    }

    public function test_changes_the_password_keeps_the_current_session_and_invalidates_other_sessions(): void
    {
        Event::fake([OtherDeviceLogout::class]);
        $user = User::factory()->create(['password' => Hash::make('Correct current password!')]);

        $this->actingAs($user, 'web')
            ->stateful()
            ->putJson('/api/profile/password', [
                'current_password' => 'Correct current password!',
                'password' => 'A new secure password!',
                'password_confirmation' => 'A new secure password!',
            ])
            ->assertOk()
            ->assertJsonPath('code', 'PASSWORD_UPDATED');

        $this->assertTrue(Hash::check('A new secure password!', $user->fresh()->password));
        Event::assertDispatched(OtherDeviceLogout::class, fn (OtherDeviceLogout $event): bool => $event->user->is($user));

        $this->stateful()
            ->getJson('/api/auth/me')
            ->assertOk()
            ->assertJsonPath('user.id', $user->id);
    }

    public function test_sends_a_verification_email_without_changing_the_active_login_email(): void
    {
        Notification::fake();
        $user = User::factory()->create([
            'email' => 'current@example.test',
            'password' => Hash::make('Correct current password!'),
        ]);

        $this->actingAs($user, 'web')
            ->stateful()
            ->postJson('/api/profile/email-change', [
                'email' => 'new-address@example.test',
                'current_password' => 'Correct current password!',
                'locale' => 'fa',
            ])
            ->assertOk()
            ->assertJsonPath('code', 'EMAIL_CHANGE_VERIFICATION_SENT');

        $this->assertSame('current@example.test', $user->fresh()->email);
        $this->assertDatabaseHas('pending_email_changes', [
            'user_id' => $user->id,
            'email' => 'new-address@example.test',
        ]);
        Notification::assertSentOnDemandOnce(VerifyEmailChangeNotification::class);
    }

    public function test_rejects_an_incorrect_current_password_when_requesting_an_email_change(): void
    {
        Notification::fake();
        $user = User::factory()->create([
            'password' => Hash::make('Correct current password!'),
        ]);

        $this->actingAs($user, 'web')
            ->stateful()
            ->postJson('/api/profile/email-change', [
                'email' => 'new-address@example.test',
                'current_password' => 'Wrong current password!',
                'locale' => 'en',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['current_password']);

        $this->assertDatabaseMissing('pending_email_changes', ['user_id' => $user->id]);
        Notification::assertNothingSent();
    }

    public function test_verifies_a_pending_email_change_once_and_keeps_the_link_safe_after_use(): void
    {
        $user = User::factory()->create([
            'email' => 'current@example.test',
            'email_verified_at' => null,
        ]);
        $change = $user->pendingEmailChange()->create([
            'email' => 'verified@example.test',
            'expires_at' => now()->addMinutes(30),
        ]);
        $verificationUrl = URL::temporarySignedRoute(
            'profile.email-change.verify',
            $change->expires_at,
            ['pendingEmailChange' => $change->id, 'locale' => 'en'],
        );

        $this->get($verificationUrl)
            ->assertRedirect('http://frontend.test/dashboard/profile?email-change=verified');

        $this->assertSame('verified@example.test', $user->fresh()->email);
        $this->assertNotNull($user->fresh()->email_verified_at);
        $this->assertDatabaseMissing('pending_email_changes', ['id' => $change->id]);

        $this->get($verificationUrl)
            ->assertRedirect('http://frontend.test/dashboard/profile?email-change=invalid');
    }

    public function test_rejects_invalid_and_expired_email_change_links(): void
    {
        $this->get('/api/profile/email-change/verify/999?signature=invalid')
            ->assertForbidden();

        $user = User::factory()->create();
        $change = $user->pendingEmailChange()->create([
            'email' => 'expired@example.test',
            'expires_at' => now()->addMinute(),
        ]);
        $verificationUrl = URL::temporarySignedRoute(
            'profile.email-change.verify',
            $change->expires_at,
            ['pendingEmailChange' => $change->id, 'locale' => 'ps'],
        );

        $this->travel(2)->minutes();

        $this->get($verificationUrl)->assertForbidden();
        $this->assertSame($user->email, $user->fresh()->email);
    }

    private function stateful(): static
    {
        return $this->withHeader('Origin', 'http://localhost:5173');
    }

    private function validPhoto(string $name): UploadedFile
    {
        return UploadedFile::fake()->createWithContent(
            $name,
            base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScL3YQAAAABJRU5ErkJggg=='),
        );
    }
}
