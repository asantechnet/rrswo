<?php

namespace Tests\Feature;

use App\Mail\DatabaseSmtpTransport;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Symfony\Component\Mailer\Envelope;
use Symfony\Component\Mailer\SentMessage;
use Symfony\Component\Mailer\Transport\Dsn;
use Symfony\Component\Mailer\Transport\TransportInterface;
use Symfony\Component\Mime\RawMessage;
use Tests\TestCase;

class EmailConfigurationTest extends TestCase
{
    use RefreshDatabase;

    private function settings(string $host = 'smtp.example.test', string $password = 'secret-one'): array
    {
        return ['host' => $host, 'port' => 587, 'encryption' => 'tls', 'username' => 'mailer', 'password' => $password, 'sender_email' => 'sender@example.test', 'sender_name' => 'Sender'];
    }

    public function test_endpoints_require_authentication(): void
    {
        $this->getJson('/api/email-configuration')->assertUnauthorized();
        $this->putJson('/api/email-configuration', $this->settings())->assertUnauthorized();
        $this->postJson('/api/email-configuration/undo')->assertUnauthorized();
        $this->postJson('/api/email-configuration/test', ['recipient' => 'x@example.test'])->assertUnauthorized();
    }

    public function test_encrypted_password_save_history_and_single_undo(): void
    {
        $this->actingAs(User::factory()->create());
        $this->postJson('/api/email-configuration/undo')->assertStatus(409);
        $this->putJson('/api/email-configuration', $this->settings('a.example.test'))->assertOk()->assertJsonPath('has_previous', false)->assertDontSee('secret-one');
        $first = json_decode(DB::table('email_configurations')->value('current'), true);
        $this->assertNotSame('secret-one', $first['password']);
        $this->assertTrue(hash_equals('secret-one', Crypt::decryptString($first['password'])));
        $this->putJson('/api/email-configuration', $this->settings('b.example.test', ''))->assertOk()->assertDontSee('secret-one');
        $second = json_decode(DB::table('email_configurations')->value('current'), true);
        $this->assertSame($first['password'], $second['password']);
        $this->putJson('/api/email-configuration', $this->settings('c.example.test', 'secret-two'))->assertOk()->assertDontSee('secret-two');
        $this->postJson('/api/email-configuration/undo')->assertOk()->assertJsonPath('settings.host', 'b.example.test')->assertJsonPath('has_previous', false)->assertDontSee('secret-one')->assertDontSee('secret-two');
        $this->assertTrue(hash_equals('secret-one', Crypt::decryptString(json_decode(DB::table('email_configurations')->value('current'), true)['password'])));
        $this->postJson('/api/email-configuration/undo')->assertStatus(409);
    }

    public function test_validation_failure_does_not_change_current_or_previous(): void
    {
        $this->actingAs(User::factory()->create());
        $this->putJson('/api/email-configuration', $this->settings('a.example.test', ''))->assertUnprocessable();
        $this->putJson('/api/email-configuration', $this->settings())->assertOk();
        $this->putJson('/api/email-configuration', $this->settings('b.example.test'))->assertOk();
        $before = DB::table('email_configurations')->first();
        $this->putJson('/api/email-configuration', array_merge($this->settings(), ['port' => 99999]))->assertUnprocessable();
        $this->assertEquals($before, DB::table('email_configurations')->first());
    }

    public function test_no_configuration_or_smtp_failure_does_not_fallback_and_errors_are_safe(): void
    {
        $user = User::factory()->create(['password' => Hash::make('Current password!')]);
        $this->actingAs($user);
        config(['mail.mailers.smtp.host' => 'fallback.example.test']);
        $this->postJson('/api/email-configuration/test', ['recipient' => 'x@example.test'])->assertStatus(503)->assertJsonPath('code', 'EMAIL_NOT_CONFIGURED');
        $this->postJson('/api/profile/email-change', ['email' => 'new@example.test', 'current_password' => 'Current password!', 'locale' => 'en'])->assertStatus(503);
        $this->assertDatabaseMissing('pending_email_changes', ['user_id' => $user->id]);
        $this->postJson('/api/auth/forgot-password', ['email' => $user->email, 'locale' => 'en'])->assertOk()->assertDontSee('have been sent');
    }

    public function test_notifications_and_test_action_use_fresh_saved_configuration(): void
    {
        $capture = new class
        {
            public array $configs = [];

            public array $senders = [];
        };
        Mail::extend('database-smtp', fn () => new class($capture) extends DatabaseSmtpTransport
        {
            public function __construct(private object $capture) {}

            protected function createTransport(Dsn $dsn): TransportInterface
            {
                $this->capture->configs[] = [$dsn->getHost(), $dsn->getUser(), $dsn->getPassword(), $dsn->getBooleanOption('require_tls')];

                return new class($this->capture) implements TransportInterface
                {
                    public function __construct(private object $capture) {}

                    public function send(RawMessage $message, ?Envelope $envelope = null): ?SentMessage
                    {
                        $this->capture->senders[] = $envelope->getSender()->getAddress();

                        return new SentMessage($message, $envelope);
                    }

                    public function __toString(): string
                    {
                        return 'fake';
                    }
                };
            }
        });
        Mail::purge('dashboard');
        $user = User::factory()->create(['password' => Hash::make('Current password!')]);
        $this->actingAs($user);
        $this->putJson('/api/email-configuration', $this->settings('a.example.test'))->assertOk();
        $this->postJson('/api/auth/forgot-password', ['email' => $user->email, 'locale' => 'en'])->assertOk();
        $this->putJson('/api/email-configuration', $this->settings('b.example.test', 'secret-two'))->assertOk();
        $this->postJson('/api/profile/email-change', ['email' => 'new@example.test', 'current_password' => 'Current password!', 'locale' => 'en'])->assertOk();
        $this->postJson('/api/email-configuration/test', ['recipient' => 'test@example.test'])->assertOk()->assertJsonPath('code', 'EMAIL_TEST_ACCEPTED');
        $this->assertSame(['a.example.test', 'b.example.test', 'b.example.test'], array_column($capture->configs, 0));
        $this->assertSame('mailer', $capture->configs[1][1]);
        $this->assertTrue(hash_equals('secret-two', $capture->configs[1][2]));
        $this->assertTrue($capture->configs[1][3]);
        $this->assertSame(['sender@example.test', 'sender@example.test', 'sender@example.test'], $capture->senders);
    }

    public function test_database_failures_preserve_both_snapshots(): void
    {
        $this->actingAs(User::factory()->create());
        $this->putJson('/api/email-configuration', $this->settings('a.example.test'))->assertOk();
        $this->putJson('/api/email-configuration', $this->settings('b.example.test'))->assertOk();
        $before = DB::table('email_configurations')->first();
        DB::statement("CREATE TRIGGER reject_email_config BEFORE UPDATE ON email_configurations BEGIN SELECT RAISE(ABORT, 'failure'); END");
        $this->putJson('/api/email-configuration', $this->settings('c.example.test'))->assertStatus(503);
        $this->postJson('/api/email-configuration/undo')->assertStatus(503);
        $this->assertEquals($before, DB::table('email_configurations')->first());
        DB::statement('DROP TRIGGER reject_email_config');
    }

    public function test_transport_failures_are_sanitized(): void
    {
        Mail::extend('database-smtp', fn () => new class extends DatabaseSmtpTransport
        {
            protected function createTransport(Dsn $dsn): TransportInterface
            {
                throw new \RuntimeException('sensitive transport detail');
            }
        });
        Mail::purge('dashboard');
        $this->actingAs(User::factory()->create());
        $this->putJson('/api/email-configuration', $this->settings())->assertOk();
        $this->postJson('/api/email-configuration/test', ['recipient' => 'test@example.test'])
            ->assertStatus(503)->assertJsonPath('code', 'EMAIL_TEST_FAILED')->assertDontSee('sensitive transport detail')->assertDontSee('secret-one');
    }

    public function test_test_email_validates_and_rate_limits(): void
    {
        $this->actingAs(User::factory()->create());
        $this->postJson('/api/email-configuration/test', ['recipient' => 'bad'])->assertUnprocessable();
        for ($i = 0; $i < 4; $i++) {
            $this->postJson('/api/email-configuration/test', ['recipient' => 'test@example.test'])->assertStatus(503);
        }
        $this->postJson('/api/email-configuration/test', ['recipient' => 'test@example.test'])->assertStatus(429);
    }
}
