<?php

namespace App\Http\Requests\Media;

use App\Media\MediaUploadService;
use App\Models\MediaItem;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use InvalidArgumentException;

class StoreMediaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'file' => ['required', 'file', 'max:'.MediaItem::MAX_FILE_SIZE_KILOBYTES],
        ];
    }

    public function after(): array
    {
        return [function (Validator $validator): void {
            if ($validator->errors()->has('file') || ! $this->hasFile('file')) {
                return;
            }

            try {
                app(MediaUploadService::class)->inspect($this->file('file'));
            } catch (InvalidArgumentException) {
                $validator->errors()->add('file', 'Upload a valid JPG, PNG, WebP, or ICO image.');
            }
        }];
    }
}
