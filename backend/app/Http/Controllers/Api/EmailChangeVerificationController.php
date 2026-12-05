<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PendingEmailChange;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;
use Throwable;

class EmailChangeVerificationController extends Controller
{
    /**
     * Handle the incoming request.
     */
    public function __invoke(Request $request, string $pendingEmailChange): RedirectResponse|JsonResponse
    {
        $locale = $this->locale($request);

        try {
            $verified = DB::transaction(function () use ($pendingEmailChange): bool {
                $change = PendingEmailChange::query()
                    ->with('user')
                    ->lockForUpdate()
                    ->find($pendingEmailChange);

                if ($change === null || $change->expires_at->isPast() || $change->user === null) {
                    $change?->delete();

                    return false;
                }

                $emailIsAlreadyInUse = User::query()
                    ->where('email', $change->email)
                    ->whereKeyNot($change->user_id)
                    ->exists();

                if ($emailIsAlreadyInUse) {
                    $change->delete();

                    return false;
                }

                $change->user->forceFill([
                    'email' => $change->email,
                    'email_verified_at' => now(),
                ])->save();
                $change->delete();

                return true;
            });
        } catch (Throwable) {
            return $this->redirectOrRespond($locale, 'invalid');
        }

        return $this->redirectOrRespond($locale, $verified ? 'verified' : 'invalid');
    }

    private function locale(Request $request): string
    {
        $locale = $request->query('locale');

        return in_array($locale, ['en', 'fa', 'ps'], true) ? $locale : 'en';
    }

    private function redirectOrRespond(string $locale, string $result): RedirectResponse|JsonResponse
    {
        $frontendUrl = rtrim((string) config('app.frontend_url'), '/');

        if ($frontendUrl === '') {
            return response()->json([
                'code' => $result === 'verified' ? 'EMAIL_CHANGE_VERIFIED' : 'EMAIL_CHANGE_LINK_INVALID',
                'message' => $result === 'verified'
                    ? 'Your email address has been verified.'
                    : 'This email-change link is invalid, expired, or has already been used.',
            ], $result === 'verified' ? Response::HTTP_OK : Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        $prefix = $locale === 'en' ? '' : "/{$locale}";

        return redirect()->away("{$frontendUrl}{$prefix}/dashboard/profile?email-change={$result}");
    }
}
