<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Branding\UpdateBrandingRequest;
use App\Http\Resources\BrandingSettingsResource;
use App\Media\MediaUploadService;
use App\Models\BrandingSetting;
use App\Models\MediaItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\Response;
use Throwable;

class BrandingController extends Controller
{
    /**
     * Return public branding without creating a settings row on first visit.
     */
    public function show(): BrandingSettingsResource
    {
        $settings = BrandingSetting::query()
            ->with(['darkLogoMedia', 'whiteLogoMedia', 'faviconMedia'])
            ->where('site_key', BrandingSetting::SINGLETON_KEY)
            ->first()
            ?? new BrandingSetting(BrandingSetting::defaultAttributes());

        return new BrandingSettingsResource($settings);
    }

    /**
     * Save every branding value together, so colors and assets become visible
     * in one confirmed server response.
     */
    public function update(UpdateBrandingRequest $request, MediaUploadService $mediaUpload): BrandingSettingsResource|JsonResponse
    {
        $uploadedMedia = [];

        try {
            foreach (['dark_logo', 'white_logo', 'favicon'] as $field) {
                if ($request->hasFile($field)) {
                    $uploadedMedia[$field] = $mediaUpload->store($request->file($field));
                }
            }
        } catch (Throwable) {
            $this->deleteNewMedia($uploadedMedia);

            return $this->storageFailureResponse();
        }

        try {
            $settings = DB::transaction(function () use ($uploadedMedia, $request): BrandingSetting {
                $settings = BrandingSetting::query()
                    ->where('site_key', BrandingSetting::SINGLETON_KEY)
                    ->lockForUpdate()
                    ->first();
                $settings ??= new BrandingSetting(BrandingSetting::defaultAttributes());

                $settings->primary_color = strtolower($request->validated('primary_color'));
                $settings->secondary_color = strtolower($request->validated('secondary_color'));
                if ($request->has('show_donate_button')) {
                    $settings->show_donate_button = $request->boolean('show_donate_button');
                }

                foreach ([
                    'dark_logo' => ['path' => 'dark_logo_path', 'media' => 'dark_logo_media_id'],
                    'white_logo' => ['path' => 'white_logo_path', 'media' => 'white_logo_media_id'],
                    'favicon' => ['path' => 'favicon_path', 'media' => 'favicon_media_id'],
                ] as $uploadField => $pathField) {
                    if (isset($uploadedMedia[$uploadField])) {
                        $settings->{$pathField['path']} = $uploadedMedia[$uploadField]->path;
                        $settings->{$pathField['media']} = $uploadedMedia[$uploadField]->id;
                    } elseif ($request->has("{$uploadField}_media_id")) {
                        $media = MediaItem::query()->findOrFail($request->integer("{$uploadField}_media_id"));
                        $settings->{$pathField['path']} = $media->path;
                        $settings->{$pathField['media']} = $media->id;
                    } elseif ($request->boolean("remove_{$uploadField}")) {
                        $settings->{$pathField['path']} = null;
                        $settings->{$pathField['media']} = null;
                    }
                }

                $settings->save();

                return $settings->fresh();
            });
        } catch (Throwable) {
            $this->deleteNewMedia($uploadedMedia);

            return response()->json([
                'code' => 'BRANDING_UPDATE_FAILED',
                'message' => 'Branding could not be saved. Please try again.',
            ], Response::HTTP_SERVICE_UNAVAILABLE);
        }

        return new BrandingSettingsResource($settings->load(['darkLogoMedia', 'whiteLogoMedia', 'faviconMedia']));
    }

    /** @param array<string, MediaItem> $media */
    private function deleteNewMedia(array $media): void
    {
        foreach ($media as $item) {
            if (str_starts_with($item->path, 'media/')) {
                Storage::disk('public')->delete($item->path);
            }
            $item->delete();
        }
    }

    private function storageFailureResponse(): JsonResponse
    {
        return response()->json([
            'code' => 'BRANDING_ASSET_STORAGE_FAILED',
            'message' => 'A branding asset could not be stored. Please try again.',
        ], Response::HTTP_SERVICE_UNAVAILABLE);
    }
}
