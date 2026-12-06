<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

#[Signature('rrswo:admin:create')]
#[Description('Create the initial administrator without modifying an existing account')]
class CreateInitialAdministrator extends Command
{
    public function handle(): int
    {
        $email = config('auth.initial_administrator.email');
        if (! is_string($email) || trim($email) === '') {
            $this->error('Set INITIAL_ADMIN_EMAIL to the initial administrator email.');

            return self::FAILURE;
        }

        $password = config('auth.initial_administrator.password') ?: $this->secret(
            'Initial administrator password',
        );

        if (! is_string($password) || $password === '') {
            $this->error('An initial administrator password is required.');

            return self::FAILURE;
        }

        $validator = Validator::make([
            'email' => $email,
            'password' => $password,
        ], [
            'email' => ['required', 'email', 'max:255'],
            'password' => ['required', 'string', 'min:8', 'max:255'],
        ]);

        if ($validator->fails()) {
            $this->error('The initial administrator details are invalid.');

            return self::FAILURE;
        }

        if (User::query()->where('email', $email)->exists()) {
            $this->info('An administrator with this email already exists. Nothing was changed.');

            return self::SUCCESS;
        }

        User::query()->create([
            'name' => 'Admin',
            'email' => $email,
            'password' => Hash::make($password),
        ]);

        $this->info('Initial administrator created.');

        return self::SUCCESS;
    }
}
