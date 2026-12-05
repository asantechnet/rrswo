<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\ValidationException;
use Throwable;

class EmailConfigurationController extends Controller
{
    public function show(): JsonResponse
    {
        return response()->json($this->view());
    }

    public function update(Request $request): JsonResponse
    {
        $data = $request->validate([
            'host' => ['required', 'string', 'max:253', 'regex:/^(?=.{1,253}$)[a-zA-Z0-9](?:[a-zA-Z0-9.-]*[a-zA-Z0-9])?$/'],
            'port' => ['required', 'integer', 'min:1', 'max:65535'],
            'encryption' => ['required', 'in:ssl,tls'],
            'username' => ['nullable', 'string', 'max:255'],
            'password' => ['nullable', 'string', 'max:1024'],
            'sender_email' => ['required', 'email:rfc', 'max:255'],
            'sender_name' => ['required', 'string', 'max:255'],
        ]);
        try {
            $result = DB::transaction(function () use ($data): array {
                $row = DB::table('email_configurations')->where('id', 1)->lockForUpdate()->first();
                if (! $row) {
                    throw new \RuntimeException('Settings unavailable.');
                }
                $current = $row->current ? json_decode($row->current, true, flags: JSON_THROW_ON_ERROR) : null;
                $username = $data['username'] ?? null;
                $password = isset($data['password']) && $data['password'] !== '' ? Crypt::encryptString($data['password']) : ($current['password'] ?? null);
                if ($username && ! $password) {
                    throw ValidationException::withMessages(['password' => 'A password is required when a username is provided.']);
                }
                $settings = [
                    'host' => $data['host'], 'port' => (int) $data['port'], 'encryption' => $data['encryption'],
                    'username' => $username, 'password' => $password,
                    'sender_email' => $data['sender_email'], 'sender_name' => $data['sender_name'],
                ];
                DB::table('email_configurations')->where('id', 1)->update(['previous' => $row->current, 'current' => json_encode($settings, JSON_THROW_ON_ERROR)]);

                return $this->publicSettings($settings, (bool) $row->current);
            });
        } catch (ValidationException $exception) {
            throw $exception;
        } catch (Throwable) {
            return response()->json(['code' => 'EMAIL_CONFIG_SAVE_FAILED'], 503);
        }

        return response()->json($result);
    }

    public function undo(): JsonResponse
    {
        try {
            $restored = DB::transaction(function (): ?array {
                $row = DB::table('email_configurations')->where('id', 1)->lockForUpdate()->first();
                if (! $row || ! $row->previous) {
                    return null;
                }
                $settings = json_decode($row->previous, true, flags: JSON_THROW_ON_ERROR);
                DB::table('email_configurations')->where('id', 1)->update(['current' => $row->previous, 'previous' => null]);

                return $this->publicSettings($settings, false);
            });
        } catch (Throwable) {
            return response()->json(['code' => 'EMAIL_CONFIG_UNDO_FAILED'], 503);
        }
        if (! $restored) {
            return response()->json(['code' => 'EMAIL_CONFIG_NO_HISTORY'], 409);
        }

        return response()->json($restored);
    }

    public function test(Request $request): JsonResponse
    {
        $data = $request->validate(['recipient' => ['required', 'email:rfc', 'max:255']]);
        if (! DB::table('email_configurations')->where('id', 1)->value('current')) {
            return response()->json(['code' => 'EMAIL_NOT_CONFIGURED'], 503);
        }
        try {
            $sent = Mail::raw('This is a test of the saved email configuration.', function ($message) use ($data): void {
                $message->to($data['recipient'])->subject('Email configuration test');
            });
            if (! $sent) {
                return response()->json(['code' => 'EMAIL_TEST_FAILED'], 503);
            }
        } catch (Throwable) {
            return response()->json(['code' => 'EMAIL_TEST_FAILED'], 503);
        }

        return response()->json(['code' => 'EMAIL_TEST_ACCEPTED']);
    }

    private function view(): array
    {
        $row = DB::table('email_configurations')->where('id', 1)->first();
        $settings = $row?->current ? json_decode($row->current, true, flags: JSON_THROW_ON_ERROR) : null;

        return $this->publicSettings($settings, (bool) $row?->previous);
    }

    private function publicSettings(?array $settings, bool $hasPrevious): array
    {
        $hasPassword = ! empty($settings['password']);
        if ($settings) {
            unset($settings['password']);
        }

        return ['settings' => $settings, 'has_password' => $hasPassword, 'has_previous' => $hasPrevious];
    }
}
