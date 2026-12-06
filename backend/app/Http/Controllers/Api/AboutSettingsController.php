<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AboutSetting;
use App\Models\MediaItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class AboutSettingsController extends Controller
{
    public function show(): JsonResponse
    {
        $setting = AboutSetting::query()->where('site_key', 'site')->first();

        return response()->json(['data' => $this->content($setting, false)]);
    }

    public function edit(): JsonResponse
    {
        $setting = AboutSetting::query()->where('site_key', 'site')->first();

        return response()->json(['data' => $this->content($setting, true)]);
    }

    public function update(Request $request): JsonResponse
    {
        $rules = [];
        foreach (['en', 'fa', 'ps'] as $locale) {
            foreach (['home', 'overview', 'approach'] as $section) {
                $prefix = "translations.$locale.$section";
                $rules[$prefix] = ['required', 'array'];
                $rules["$prefix.title"] = ['required', 'string', 'max:80'];
                $rules["$prefix.paragraph"] = ['required', 'string', $section === 'home' ? 'max:350' : 'max:500'];
            }
            $rules["translations.$locale.home.benefits"] = ['required', 'array', 'size:4'];
            $rules["translations.$locale.home.benefits.*"] = ['required', 'string', 'max:40'];
        }
        $rules['translations'] = ['required', 'array:en,fa,ps', 'required_array_keys:en,fa,ps'];
        foreach (['home_media_id', 'overview_media_id', 'approach_media_id'] as $field) {
            $rules[$field] = ['nullable', 'integer', Rule::exists('media_items', 'id')->whereIn('mime_type', ['image/jpeg', 'image/png', 'image/webp'])];
        }
        $validated = $request->validate($rules);
        $translations = [];
        foreach (['en', 'fa', 'ps'] as $locale) {
            foreach (['home', 'overview', 'approach'] as $section) {
                $allowed = $section === 'home' ? ['title', 'paragraph', 'benefits'] : ['title', 'paragraph'];
                $translations[$locale][$section] = array_intersect_key(
                    $validated['translations'][$locale][$section],
                    array_flip($allowed),
                );
            }
        }
        $validated['translations'] = $translations;
        $setting = DB::transaction(function () use ($validated): AboutSetting {
            $setting = AboutSetting::query()->where('site_key', 'site')->lockForUpdate()->firstOrNew(['site_key' => 'site']);
            $setting->fill($validated);
            $setting->save();

            return $setting;
        });

        return response()->json(['data' => $this->content($setting, true)]);
    }

    private function content(?AboutSetting $setting, bool $includeMediaIds): array
    {
        $images = [];
        foreach (['home', 'overview', 'approach'] as $section) {
            $id = $setting?->{"{$section}_media_id"};
            $media = $id ? MediaItem::query()->find($id) : null;
            $images[$section] = $media && Storage::disk('public')->exists($media->path) ? $media->url() : null;
        }

        $content = ['translations' => $setting?->translations, 'images' => $images];
        if ($includeMediaIds) {
            $content['media_ids'] = $setting ? [
                'home' => $setting->home_media_id,
                'overview' => $setting->overview_media_id,
                'approach' => $setting->approach_media_id,
            ] : null;
        }

        return $content;
    }
}
