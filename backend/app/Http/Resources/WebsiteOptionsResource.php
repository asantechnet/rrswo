<?php

namespace App\Http\Resources;

use App\Models\WebsiteOption;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin WebsiteOption */
class WebsiteOptionsResource extends JsonResource
{
    /** @return array<string, bool|int|string|null> */
    public function toArray(Request $request): array
    {
        return [
            'show_donate_button' => (bool) $this->show_donate_button,
            'breadcrumb_background_url' => $this->breadcrumbBackgroundMedia?->url(),
            'contact_us_image_url' => $this->contactUsMedia?->url(),
            'breadcrumb_background_media_id' => $this->breadcrumb_background_media_id,
            'contact_us_media_id' => $this->contact_us_media_id,
        ];
    }
}
