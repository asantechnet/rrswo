<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

#[Fillable([
    'site_key',
    'primary_color',
    'secondary_color',
    'show_donate_button',
    'dark_logo_path',
    'white_logo_path',
    'favicon_path',
    'dark_logo_media_id',
    'white_logo_media_id',
    'favicon_media_id',
])]
class BrandingSetting extends Model
{
    public const SINGLETON_KEY = 'site';

    public const DEFAULT_PRIMARY_COLOR = '#0e2366';

    public const DEFAULT_SECONDARY_COLOR = '#6688ee';

    /**
     * @return array{site_key: string, primary_color: string, secondary_color: string, dark_logo_path: null, white_logo_path: null, favicon_path: null}
     */
    public static function defaultAttributes(): array
    {
        return [
            'site_key' => self::SINGLETON_KEY,
            'primary_color' => self::DEFAULT_PRIMARY_COLOR,
            'secondary_color' => self::DEFAULT_SECONDARY_COLOR,
            'show_donate_button' => false,
            'dark_logo_path' => null,
            'white_logo_path' => null,
            'favicon_path' => null,
        ];
    }

    public function assetUrl(?string $path): ?string
    {
        return $path !== null && $path !== ''
            ? Storage::disk('public')->url($path)
            : null;
    }

    public function darkLogoMedia(): BelongsTo
    {
        return $this->belongsTo(MediaItem::class, 'dark_logo_media_id');
    }

    public function whiteLogoMedia(): BelongsTo
    {
        return $this->belongsTo(MediaItem::class, 'white_logo_media_id');
    }

    public function faviconMedia(): BelongsTo
    {
        return $this->belongsTo(MediaItem::class, 'favicon_media_id');
    }
}
