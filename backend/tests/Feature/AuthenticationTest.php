<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AuthenticationTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_returns_200_and_regenerates_a_session_for_valid_credentials(): void
    {
        $password = 'Current password!';
        $user = User::factory()->create([
            'email' => 'admin@example.test',
            'password' => Hash::make($password),
        ]);

        $response = $this->stateful()->postJson('/api/auth/login', [
            'email' => $user->email,
            'password' => $password,
            'remember' => true,
        ]);

        $response
            ->assertOk()
            ->assertJsonPath('user.id', $user->id)
            ->assertJsonPath('user.email', $user->email)
            ->assertCookie(config('session.cookie'));
    }

    public function test_returns_422_for_incorrect_credentials(): void
    {
        $user = User::factory()->create([
            'email' => 'admin@example.test',
            'password' => Hash::make('Correct password!'),
        ]);

        $response = $this->stateful()->postJson('/api/auth/login', [
            'email' => $user->email,
            'password' => 'Incorrect password!',
        ]);

        $response
            ->assertUnprocessable()
            ->assertJsonPath('code', 'INVALID_CREDENTIALS');
    }

    public function test_returns_422_validation_errors_for_missing_login_fields(): void
    {
        $response = $this->stateful()->postJson('/api/auth/login', []);

        $response
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['email', 'password']);
    }

    public function test_returns_429_after_too_many_failed_login_attempts(): void
    {
        $payload = [
            'email' => 'rate-limit@example.test',
            'password' => 'Incorrect password!',
        ];

        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->stateful()
                ->postJson('/api/auth/login', $payload)
                ->assertUnprocessable();
        }

        $this->stateful()
            ->postJson('/api/auth/login', $payload)
            ->assertTooManyRequests()
            ->assertJsonPath('code', 'LOGIN_THROTTLED');
    }

    public function test_returns_401_for_an_unauthenticated_administrator_request(): void
    {
        $this->getJson('/api/auth/me')->assertUnauthorized();
    }

    public function test_returns_the_current_authenticated_administrator(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user, 'web')
            ->stateful()
            ->getJson('/api/auth/me')
            ->assertOk()
            ->assertJsonPath('user.id', $user->id)
            ->assertJsonPath('user.email', $user->email);
    }

    public function test_logout_invalidates_the_authenticated_administrator_session(): void
    {
        $password = 'Current password!';
        $user = User::factory()->create([
            'password' => Hash::make($password),
        ]);

        $this->stateful()
            ->postJson('/api/auth/login', [
                'email' => $user->email,
                'password' => $password,
            ])
            ->assertOk();

        $this->stateful()
            ->postJson('/api/auth/logout')
            ->assertNoContent();

        $this->assertGuest('web');
    }

    public function test_initial_administrator_command_hashes_a_new_password_and_preserves_an_existing_account(): void
    {
        config()->set('auth.initial_administrator', [
            'email' => 'administrator@example.test',
            'password' => 'Local test password!',
        ]);

        $this->artisan('rrswo:admin:create')
            ->assertExitCode(0);

        $administrator = User::query()
            ->where('email', 'administrator@example.test')
            ->firstOrFail();
        $originalHash = $administrator->password;

        $this->assertTrue(Hash::check('Local test password!', $administrator->password));

        $this->artisan('rrswo:admin:create')
            ->assertExitCode(0);

        $this->assertSame($originalHash, $administrator->fresh()->password);
    }

    public function test_initial_administrator_requires_an_explicit_email(): void
    {
        config()->set('auth.initial_administrator', ['email' => null, 'password' => 'Local test password!']);

        $this->artisan('rrswo:admin:create')->assertExitCode(1);

        $this->assertDatabaseCount('users', 0);
    }

    private function stateful(): static
    {
        return $this->withHeader('Origin', 'http://localhost:5173');
    }
}
