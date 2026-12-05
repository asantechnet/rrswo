<?php

namespace App\Console\Commands;

use App\Models\BrandingSetting;
use App\Models\MediaItem;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;

class BackfillLegacyMedia extends Command
{
    protected $signature = 'media:backfill-legacy-assets {--dry-run : Report the associations without changing records}';

    protected $description = 'Register existing branding and profile files in the media library without moving or deleting them';

    public function handle(): int
    {
        $changes = 0;

        BrandingSetting::query()->each(function (BrandingSetting $branding) use (&$changes): void {
            foreach ([
                'dark_logo_path' => 'dark_logo_media_id',
                'white_logo_path' => 'white_logo_media_id',
                'favicon_path' => 'favicon_media_id',
            ] as $pathField => $mediaField) {
                $changes += $this->attach($branding, $pathField, $mediaField, "branding #{$branding->id}");
            }
        });

        User::query()->each(function (User $user) use (&$changes): void {
            $changes += $this->attach($user, 'profile_photo_path', 'profile_photo_media_id', "user #{$user->id}");
        });

        $this->info($this->option('dry-run')
            ? "Dry run complete: {$changes} association(s) can be backfilled."
            : "Backfill complete: {$changes} association(s) registered.");

        return self::SUCCESS;
    }

    private function attach(object $record, string $pathField, string $mediaField, string $label): int
    {
        if ($record->{$mediaField} !== null || ! is_string($record->{$pathField}) || $record->{$pathField} === '') {
            return 0;
        }

        $path = $record->{$pathField};
        if (! Storage::disk('public')->exists($path)) {
            $this->warn("Skipped {$label}: {$path} is missing from the public disk.");

            return 0;
        }

        $media = MediaItem::query()->where('path', $path)->first();
        if ($media === null && $this->option('dry-run')) {
            if (! $this->isSupportedImage($path)) {
                $this->warn("Skipped {$label}: {$path} is not a supported image.");

                return 0;
            }

            $this->line("{$label}: {$path} -> new media item");

            return 1;
        }

        $media ??= $this->createFromPath($path);
        if ($media === null) {
            $this->warn("Skipped {$label}: {$path} is not a supported image.");

            return 0;
        }

        $this->line("{$label}: {$path} -> media #{$media->id}");
        if (! $this->option('dry-run')) {
            $record->{$mediaField} = $media->id;
            $record->save();
        }

        return 1;
    }

    private function createFromPath(string $path): ?MediaItem
    {
        $disk = Storage::disk('public');
        $mime = $disk->mimeType($path);
        if (! $this->isSupportedImage($path, $mime)) {
            return null;
        }

        $width = null;
        $height = null;
        if (! in_array($mime, ['image/x-icon', 'image/vnd.microsoft.icon'], true)) {
            $dimensions = @getimagesize($disk->path($path));
            if (! is_array($dimensions)) {
                return null;
            }
            $width = $dimensions[0] ?? null;
            $height = $dimensions[1] ?? null;
        }

        return MediaItem::query()->create([
            'path' => $path,
            'original_name' => basename($path),
            'mime_type' => $mime,
            'file_size' => $disk->size($path),
            'width' => $width,
            'height' => $height,
        ]);
    }

    private function isSupportedImage(string $path, ?string $mime = null): bool
    {
        $disk = Storage::disk('public');
        $mime ??= $disk->mimeType($path);
        if (! is_string($mime) || ! in_array($mime, MediaItem::IMAGE_MIME_TYPES, true)) {
            return false;
        }

        if (in_array($mime, ['image/x-icon', 'image/vnd.microsoft.icon'], true)) {
            return true;
        }

        return is_array(@getimagesize($disk->path($path)));
    }
}
