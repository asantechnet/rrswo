<?php

namespace App\Http\Controllers\Api\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\ForgotPasswordRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Password;
use Throwable;

class PasswordResetLinkController extends Controller
{
    public function store(ForgotPasswordRequest $request): JsonResponse
    {
        try {
            Password::sendResetLink($request->safe()->only('email'));
        } catch (Throwable $exception) {
            report($exception);
        }

        return response()->json([
            'code' => 'PASSWORD_RESET_LINK_SENT',
            'message' => 'If an administrator account matches this address, reset instructions have been sent.',
        ]);
    }
}
