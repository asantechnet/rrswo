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
        } catch (Throwable) {
            // Preserve the neutral response and avoid logging transport details.
        }

        return response()->json([
            'code' => 'PASSWORD_RESET_LINK_SENT',
            'message' => 'If an account matches, a reset email may be sent if email delivery is available.',
        ]);
    }
}
