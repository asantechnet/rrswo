<?php

namespace Tests\Feature;

use App\Models\User;
use App\Notifications\AdminResetPasswordNotification;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use RuntimeException;
use Tests\TestCase;

class PasswordResetTest extends TestCase
{
    use LazilyRefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        config()->set('app.frontend_url', 'http://localhost:5173');
    }

    public function test_returns_the_same_neutral_response_for_known_and_unknown_email_addresses(): void
    {
        Notification::fake();

        $user = User::factory()->create(['email' => 'administrator@example.test']);

        $unknownResponse = $this->postJson('/api/auth/forgot-password', [
            'email' => 'unknown@example.test',
            'locale' => 'en',
        ]);
        $knownResponse = $this->postJson('/api/auth/forgot-password', [
            'email' => $user->email,
            'locale' => 'en',
        ]);

        $unknownResponse
            ->assertOk()
            ->assertJsonPath('code', 'PASSWORD_RESET_LINK_SENT');
        $knownResponse
            ->assertOk()
            ->assertJson($unknownResponse->json());

        Notification::assertSentTo($user, AdminResetPasswordNotification::class);
    }

    public function test_returns_a_neutral_response_when_reset_delivery_fails(): void
    {
        Password::shouldReceive('sendResetLink')
            ->once()
            ->andThrow(new RuntimeException('SMTP is unavailable.'));

        $this->postJson('/api/auth/forgot-password', [
            'email' => 'administrator@example.test',
            'locale' => 'en',
        ])
            ->assertOk()
            ->assertJsonPath('code', 'PASSWORD_RESET_LINK_SENT');
    }

    public function test_generates_a_localized_reset_notification_without_sending_real_email(): void
    {
        Notification::fake();

        $user = User::factory()->create(['email' => 'administrator@example.test']);

        $this->postJson('/api/auth/forgot-password', [
            'email' => $user->email,
            'locale' => 'fa',
        ])->assertOk();

        Notification::assertSentTo(
            $user,
            AdminResetPasswordNotification::class,
            function (AdminResetPasswordNotification $notification) use ($user): bool {
                $rendered = $notification->toMail($user)->render();

                $this->assertStringContainsString('بازنشانی رمز عبور', $rendered);
                $this->assertStringContainsString('/fa/dashboard/reset-password/', $rendered);

                return true;
            },
        );
    }

    public function test_resets_the_password_and_rejects_the_old_password_and_reused_token(): void
    {
        $oldPassword = 'Current password!';
        $newPassword = 'Updated password!';
        $user = User::factory()->create([
            'email' => 'administrator@example.test',
            'password' => Hash::make($oldPassword),
        ]);
        $token = Password::createToken($user);

        $response = $this->postJson('/api/auth/reset-password', [
            'email' => $user->email,
            'token' => $token,
            'password' => $newPassword,
            'password_confirmation' => $newPassword,
        ]);

        $response
            ->assertOk()
            ->assertJsonPath('code', 'PASSWORD_RESET');
        $this->assertFalse(Hash::check($oldPassword, $user->fresh()->password));
        $this->assertTrue(Hash::check($newPassword, $user->fresh()->password));

        $this->postJson('/api/auth/reset-password', [
            'email' => $user->email,
            'token' => $token,
            'password' => $newPassword,
            'password_confirmation' => $newPassword,
        ])
            ->assertUnprocessable()
            ->assertJsonPath('code', 'RESET_LINK_INVALID');
    }

    public function test_returns_an_invalid_link_response_for_a_random_reset_token(): void
    {
        $user = User::factory()->create(['email' => 'administrator@example.test']);

        $this->postJson('/api/auth/reset-password', [
            'email' => $user->email,
            'token' => 'not-a-valid-password-reset-token',
            'password' => 'Updated password!',
            'password_confirmation' => 'Updated password!',
        ])
            ->assertUnprocessable()
            ->assertJsonPath('code', 'RESET_LINK_INVALID');
    }

    public function test_returns_an_invalid_link_response_for_an_expired_reset_token(): void
    {
        $user = User::factory()->create(['email' => 'administrator@example.test']);
        $token = Password::createToken($user);

        $this->travel(config('auth.passwords.users.expire') + 1)->minutes();

        $this->postJson('/api/auth/reset-password', [
            'email' => $user->email,
            'token' => $token,
            'password' => 'Updated password!',
            'password_confirmation' => 'Updated password!',
        ])
            ->assertUnprocessable()
            ->assertJsonPath('code', 'RESET_LINK_INVALID');
    }
}
