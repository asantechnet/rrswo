<?php

namespace App\Http\Controllers\Api\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\ResetPasswordRequest;
use App\Models\User;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

class NewPasswordController extends Controller
{
    public function store(ResetPasswordRequest $request): JsonResponse
    {
        $status = Password::reset(
            $request->safe()->only([
                'email',
                'password',
                'password_confirmation',
                'token',
            ]),
            function (User $user, string $password): void {
                $user->forceFill([
                    'password' => Hash::make($password),
                    'remember_token' => Str::random(60),
                ])->save();

                event(new PasswordReset($user));
            },
        );

        if ($status === Password::PASSWORD_RESET) {
            return response()->json([
                'code' => 'PASSWORD_RESET',
                'message' => 'Your password has been reset.',
            ]);
        }

        return response()->json([
            'code' => 'RESET_LINK_INVALID',
            'message' => 'This password reset link is invalid or has expired.',
        ], Response::HTTP_UNPROCESSABLE_ENTITY);
    }
}
