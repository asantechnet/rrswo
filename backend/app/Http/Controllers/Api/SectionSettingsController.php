<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\BannerSetting;
use App\Models\MediaItem;
use App\Models\TestimonialSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class SectionSettingsController extends Controller
{
    public function show(string $section): JsonResponse
    {
        return response()->json(['data' => $this->content($section, false)]);
    }

    public function edit(string $section): JsonResponse
    {
        return response()->json(['data' => $this->content($section, true)]);
    }

    public function update(Request $request, string $section): JsonResponse
    {
        $fields = $section === 'testimonial' ? ['quote' => 10001, 'name' => 255, 'role' => 255] : ['title' => 255, 'description' => 10001];
        $rules = ['translations' => ['required', 'array:en,fa,ps', 'required_array_keys:en,fa,ps']];
        foreach (['en', 'fa', 'ps'] as $locale) {
            $rules["translations.$locale"] = ['required', 'array:'.implode(',', array_keys($fields))];
            foreach ($fields as $field => $limit) {
                $rules["translations.$locale.$field"] = ['required', 'string', "max:$limit"];
            }
        }
        if ($section === 'banner') {
            $rules['media_id'] = ['nullable', 'integer', Rule::exists('media_items', 'id')->whereIn('mime_type', ['image/jpeg', 'image/png', 'image/webp'])];
        }
        $validated = $request->validate($rules);
        DB::transaction(function () use ($section, $validated): void {
            if ($section === 'banner' && ! empty($validated['media_id'])) {
                MediaItem::query()->whereKey($validated['media_id'])->lockForUpdate()->firstOrFail();
            }
            $model = $section === 'testimonial' ? TestimonialSetting::class : BannerSetting::class;
            $setting = $model::query()->where('site_key', 'site')->lockForUpdate()->firstOrNew(['site_key' => 'site']);
            $setting->fill($validated);
            $setting->save();
        });

        return response()->json(['data' => $this->content($section, true)]);
    }

    private function content(string $section, bool $editing): array
    {
        $model = $section === 'testimonial' ? TestimonialSetting::class : BannerSetting::class;
        $setting = $model::query()->where('site_key', 'site')->first();
        $content = ['translations' => $setting?->translations];
        if ($section === 'banner') {
            $media = $setting?->media_id ? MediaItem::query()->find($setting->media_id) : null;
            $content['image'] = $media && Storage::disk('public')->exists($media->path) ? $media->url() : null;
            if ($editing) {
                $content['media_id'] = $setting?->media_id;
            }
        }

        return $content;
    }
}
