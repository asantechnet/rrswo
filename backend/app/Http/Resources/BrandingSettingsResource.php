<?php

namespace App\Http\Resources;

use App\Models\BrandingSetting;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin BrandingSetting */
class BrandingSettingsResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * Only public, browser-safe settings are exposed. Storage paths and other
     * administrative data remain server-side.
     *
     * @return array<string, string|int|bool|null>
     */
    public function toArray(Request $request): array
    {
        return [
            'primary_color' => $this->primary_color,
            'secondary_color' => $this->secondary_color,
            'show_donate_button' => (bool) $this->show_donate_button,
            'dark_logo_url' => $this->darkLogoMedia?->url() ?? $this->assetUrl($this->dark_logo_path),
            'white_logo_url' => $this->whiteLogoMedia?->url() ?? $this->assetUrl($this->white_logo_path),
            'favicon_url' => $this->faviconMedia?->url() ?? $this->assetUrl($this->favicon_path),
            'dark_logo_media_id' => $this->dark_logo_media_id,
            'white_logo_media_id' => $this->white_logo_media_id,
            'favicon_media_id' => $this->favicon_media_id,
        ];
    }
}
