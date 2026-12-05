<?php

namespace App\Http\Controllers\Api\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class AuthenticatedSessionController extends Controller
{
    public function store(LoginRequest $request): JsonResponse
    {
        if (! $request->hasSession()) {
            return response()->json([
                'code' => 'STATEFUL_ORIGIN_REQUIRED',
                'message' => 'This sign-in request must come from the configured website.',
            ], Response::HTTP_FORBIDDEN);
        }

        $credentials = $request->safe()->only(['email', 'password']);

        if (! Auth::guard('web')->attempt($credentials, $request->boolean('remember'))) {
            return response()->json([
                'code' => 'INVALID_CREDENTIALS',
                'message' => 'The provided credentials are incorrect.',
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        $request->session()->regenerate();

        return response()->json([
            'user' => $this->administrator($request),
        ]);
    }

    public function show(Request $request): JsonResponse
    {
        return response()->json([
            'user' => $this->administrator($request),
        ]);
    }

    public function destroy(Request $request): Response
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->noContent();
    }

    /**
     * @return array{id: int, name: string, email: string, profile_photo_url: ?string}
     */
    private function administrator(Request $request): array
    {
        $user = $request->user();

        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'profile_photo_url' => $user->profilePhotoUrl(),
        ];
    }
}
