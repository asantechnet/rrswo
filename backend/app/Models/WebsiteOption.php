<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'site_key',
    'show_donate_button',
    'breadcrumb_background_media_id',
    'contact_us_media_id',
])]
class WebsiteOption extends Model
{
    public const SINGLETON_KEY = 'site';

    /** @return array{site_key: string, show_donate_button: bool, breadcrumb_background_media_id: null, contact_us_media_id: null} */
    public static function defaultAttributes(): array
    {
        return [
            'site_key' => self::SINGLETON_KEY,
            'show_donate_button' => false,
            'breadcrumb_background_media_id' => null,
            'contact_us_media_id' => null,
        ];
    }

    public function breadcrumbBackgroundMedia(): BelongsTo
    {
        return $this->belongsTo(MediaItem::class, 'breadcrumb_background_media_id');
    }

    public function contactUsMedia(): BelongsTo
    {
        return $this->belongsTo(MediaItem::class, 'contact_us_media_id');
    }
}
