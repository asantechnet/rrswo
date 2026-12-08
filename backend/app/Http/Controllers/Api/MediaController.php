<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Media\StoreMediaRequest;
use App\Http\Resources\MediaItemResource;
use App\Media\MediaUploadService;
use App\Models\AboutSetting;
use App\Models\BannerSetting;
use App\Models\BlogPost;
use App\Models\BrandingSetting;
use App\Models\HomeHeroSetting;
use App\Models\InformationEntry;
use App\Models\MediaItem;
use App\Models\User;
use App\Models\WebsiteOption;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\Response;
use Throwable;

class MediaController extends Controller
{
    public function index(Request $request)
    {
        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:48'],
        ]);
        $search = trim((string) ($validated['search'] ?? ''));
        $perPage = $validated['per_page'] ?? 24;

        $items = MediaItem::query()
            ->when($search !== '', function ($query) use ($search): void {
                $query->where(function ($nested) use ($search): void {
                    $nested->where('original_name', 'like', "%{$search}%");
                });
            })
            ->latest('id')
            ->paginate($perPage)
            ->withQueryString();

        return MediaItemResource::collection($items);
    }

    public function store(StoreMediaRequest $request, MediaUploadService $media): MediaItemResource|JsonResponse
    {
        try {
            $item = $media->store($request->file('file'));
        } catch (Throwable) {
            return response()->json([
                'code' => 'MEDIA_STORAGE_FAILED',
                'message' => 'The image could not be stored. Please try again.',
            ], Response::HTTP_SERVICE_UNAVAILABLE);
        }

        return new MediaItemResource($item);
    }

    public function destroy(MediaItem $medium): JsonResponse
    {
        try {
            $usage = DB::transaction(function () use ($medium): array {
                $lockedMedia = MediaItem::query()->lockForUpdate()->findOrFail($medium->id);
                $usage = $this->usageFor($lockedMedia);

                if ($usage !== []) {
                    return $usage;
                }

                $lockedMedia->delete();

                return [];
            });
        } catch (Throwable) {
            return response()->json([
                'code' => 'MEDIA_DELETE_FAILED',
                'message' => 'The image could not be deleted. Please try again.',
            ], Response::HTTP_SERVICE_UNAVAILABLE);
        }

        if ($usage !== []) {
            return response()->json([
                'code' => 'MEDIA_IN_USE',
                'usage' => $usage,
                'message' => 'This image is currently in use and cannot be deleted.',
            ], Response::HTTP_CONFLICT);
        }

        if (str_starts_with($medium->path, 'media/')) {
            Storage::disk('public')->delete($medium->path);
        }

        return response()->json(['code' => 'MEDIA_DELETED']);
    }

    /** @return list<string> */
    private function usageFor(MediaItem $media): array
    {
        $usage = [];

        $branding = BrandingSetting::query()
            ->where('dark_logo_media_id', $media->id)
            ->orWhere('white_logo_media_id', $media->id)
            ->orWhere('favicon_media_id', $media->id)
            ->first();

        if ($branding !== null) {
            if ($branding->dark_logo_media_id === $media->id) {
                $usage[] = 'branding.dark_logo';
            }
            if ($branding->white_logo_media_id === $media->id) {
                $usage[] = 'branding.white_logo';
            }
            if ($branding->favicon_media_id === $media->id) {
                $usage[] = 'branding.favicon';
            }
        }

        $websiteOptions = WebsiteOption::query()
            ->where('breadcrumb_background_media_id', $media->id)
            ->orWhere('contact_us_media_id', $media->id)
            ->first();

        if ($websiteOptions !== null) {
            if ($websiteOptions->breadcrumb_background_media_id === $media->id) {
                $usage[] = 'website_options.breadcrumb_background';
            }
            if ($websiteOptions->contact_us_media_id === $media->id) {
                $usage[] = 'website_options.contact_us_image';
            }
        }

        if (User::query()->where('profile_photo_media_id', $media->id)->exists()) {
            $usage[] = 'profile.photo';
        }
        if (BlogPost::query()->where('featured_media_id', $media->id)->exists()) {
            $usage[] = 'blog.featured_image';
        }
        if (InformationEntry::query()->where('media_id', $media->id)->exists()) {
            $usage[] = 'success_story.image';
        }
        foreach (['home', 'overview', 'approach'] as $section) {
            if (AboutSetting::query()->where("{$section}_media_id", $media->id)->exists()) {
                $usage[] = "about.$section";
            }
        }

        if (BannerSetting::query()->where('media_id', $media->id)->exists()) {
            $usage[] = 'banner.image';
        }

        if (HomeHeroSetting::query()->where('media_id', $media->id)->exists()) {
            $usage[] = 'home.hero_image';
        }

        return $usage;
    }
}
