<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Profile\RequestEmailChangeRequest;
use App\Http\Requests\Profile\UpdatePasswordRequest;
use App\Http\Requests\Profile\UpdateProfileRequest;
use App\Media\MediaUploadService;
use App\Models\MediaItem;
use App\Models\User;
use App\Notifications\VerifyEmailChangeNotification;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\Response;
use Throwable;

class ProfileController extends Controller
{
    public function update(UpdateProfileRequest $request, MediaUploadService $mediaUpload): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $newMedia = null;

        if ($request->hasFile('photo')) {
            try {
                $newMedia = $mediaUpload->store($request->file('photo'));
            } catch (Throwable) {
                return $this->storageFailureResponse();
            }
        }

        $removingPhoto = $request->boolean('remove_photo') && $newMedia === null && ! $request->has('photo_media_id');

        try {
            $user->name = $request->validated('name');

            if ($newMedia !== null) {
                $user->profile_photo_path = $newMedia->path;
                $user->profile_photo_media_id = $newMedia->id;
            } elseif ($request->has('photo_media_id')) {
                $media = MediaItem::query()->findOrFail($request->integer('photo_media_id'));
                $user->profile_photo_path = $media->path;
                $user->profile_photo_media_id = $media->id;
            } elseif ($removingPhoto) {
                $user->profile_photo_path = null;
                $user->profile_photo_media_id = null;
            }

            $user->save();
        } catch (Throwable) {
            if ($newMedia !== null) {
                $this->deleteNewMedia($newMedia);
            }

            return response()->json([
                'code' => 'PROFILE_UPDATE_FAILED',
                'message' => 'Your profile could not be saved. Please try again.',
            ], Response::HTTP_SERVICE_UNAVAILABLE);
        }

        return response()->json([
            'code' => 'PROFILE_UPDATED',
            'message' => 'Your profile has been updated.',
            'user' => $this->administrator($user->fresh()),
        ]);
    }

    public function requestEmailChange(RequestEmailChangeRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        try {
            DB::transaction(function () use ($request, $user): void {
                $user->pendingEmailChange()->delete();

                $pendingEmailChange = $user->pendingEmailChange()->create([
                    'email' => $request->validated('email'),
                    'expires_at' => now()->addMinutes(config('auth.email_change.expire')),
                ]);

                Notification::route('mail', [$pendingEmailChange->email => $user->name])
                    ->notify(new VerifyEmailChangeNotification(
                        $pendingEmailChange,
                        $user->name,
                        $request->validated('locale'),
                    ));
            });
        } catch (Throwable) {
            return response()->json([
                'code' => 'EMAIL_CHANGE_DELIVERY_FAILED',
                'message' => 'We could not send the verification email. Please try again.',
            ], Response::HTTP_SERVICE_UNAVAILABLE);
        }

        return response()->json([
            'code' => 'EMAIL_CHANGE_VERIFICATION_SENT',
            'message' => 'Check the new email address for a verification link.',
        ]);
    }

    public function updatePassword(UpdatePasswordRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $newPassword = $request->validated('password');

        $user->forceFill(['password' => $newPassword])->save();
        Auth::guard('web')->logoutOtherDevices($newPassword);

        return response()->json([
            'code' => 'PASSWORD_UPDATED',
            'message' => 'Your password has been updated. Other sessions have been signed out.',
            'user' => $this->administrator($user->fresh()),
        ]);
    }

    private function deleteNewMedia(MediaItem $media): void
    {
        if (str_starts_with($media->path, 'media/')) {
            Storage::disk('public')->delete($media->path);
        }
        $media->delete();
    }

    private function storageFailureResponse(): JsonResponse
    {
        return response()->json([
            'code' => 'PROFILE_PHOTO_STORAGE_FAILED',
            'message' => 'Your photo could not be stored. Please try again.',
        ], Response::HTTP_SERVICE_UNAVAILABLE);
    }

    /**
     * @return array{id: int, name: string, email: string, profile_photo_url: ?string, profile_photo_media_id: ?int}
     */
    private function administrator(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'profile_photo_url' => $user->profilePhotoUrl(),
            'profile_photo_media_id' => $user->profile_photo_media_id,
        ];
    }
}
