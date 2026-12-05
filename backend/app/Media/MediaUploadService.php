<?php

namespace App\Media;

use App\Models\MediaItem;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use InvalidArgumentException;
use Throwable;

class MediaUploadService
{
    /**
     * @return array{mime_type: string, extension: string, width: ?int, height: ?int}
     */
    public function inspect(UploadedFile $file): array
    {
        $mimeType = $file->getMimeType();

        if (! is_string($mimeType) || ! in_array($mimeType, MediaItem::IMAGE_MIME_TYPES, true)) {
            throw new InvalidArgumentException('Unsupported image type.');
        }

        $extension = match ($mimeType) {
            'image/jpeg' => 'jpg',
            'image/png' => 'png',
            'image/webp' => 'webp',
            'image/x-icon', 'image/vnd.microsoft.icon' => 'ico',
        };

        if ($extension === 'ico') {
            $signature = file_get_contents($file->getRealPath(), false, null, 0, 4);

            if ($signature !== "\x00\x00\x01\x00") {
                throw new InvalidArgumentException('The icon file is invalid.');
            }

            return [
                'mime_type' => $mimeType,
                'extension' => $extension,
                'width' => null,
                'height' => null,
            ];
        }

        $dimensions = @getimagesize($file->getRealPath());

        if (! is_array($dimensions) || ! isset($dimensions[0], $dimensions[1], $dimensions['mime']) || $dimensions['mime'] !== $mimeType) {
            throw new InvalidArgumentException('The uploaded file is not a valid image.');
        }

        return [
            'mime_type' => $mimeType,
            'extension' => $extension,
            'width' => $dimensions[0],
            'height' => $dimensions[1],
        ];
    }

    public function store(UploadedFile $file): MediaItem
    {
        $metadata = $this->inspect($file);
        $path = sprintf('media/%s.%s', (string) Str::uuid(), $metadata['extension']);

        try {
            $stored = Storage::disk('public')->putFileAs('media', $file, basename($path));

            if (! is_string($stored) || $stored === '') {
                throw new \RuntimeException('Media storage returned no path.');
            }

            return MediaItem::query()->create([
                'path' => $stored,
                'original_name' => Str::limit($file->getClientOriginalName(), 255, ''),
                'mime_type' => $metadata['mime_type'],
                'file_size' => $file->getSize() ?: 0,
                'width' => $metadata['width'],
                'height' => $metadata['height'],
            ]);
        } catch (Throwable $exception) {
            Storage::disk('public')->delete($path);

            throw $exception;
        }
    }
}
