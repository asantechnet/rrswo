<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

#[Fillable([
    'path',
    'original_name',
    'mime_type',
    'file_size',
    'width',
    'height',
])]
class MediaItem extends Model
{
    public const MAX_FILE_SIZE_KILOBYTES = 5120;

    /** @var list<string> */
    public const IMAGE_MIME_TYPES = [
        'image/jpeg',
        'image/png',
        'image/webp',
        'image/x-icon',
        'image/vnd.microsoft.icon',
    ];

    public function url(): string
    {
        return Storage::disk('public')->url($this->path);
    }

    public function isFaviconCompatible(): bool
    {
        return in_array($this->mime_type, ['image/png', 'image/x-icon', 'image/vnd.microsoft.icon'], true)
            && $this->file_size <= 1024 * 1024;
    }

    public function isLogoCompatible(): bool
    {
        return in_array($this->mime_type, ['image/jpeg', 'image/png', 'image/webp'], true)
            && $this->file_size <= 2 * 1024 * 1024;
    }

    public function isProfilePhotoCompatible(): bool
    {
        return in_array($this->mime_type, ['image/jpeg', 'image/png', 'image/webp'], true)
            && $this->file_size <= 5 * 1024 * 1024;
    }

    public function isWebsiteImageCompatible(): bool
    {
        return in_array($this->mime_type, ['image/jpeg', 'image/png', 'image/webp'], true)
            && $this->file_size <= self::MAX_FILE_SIZE_KILOBYTES * 1024;
    }
}
