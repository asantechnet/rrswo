<?php

namespace App\Http\Requests\Profile;

use App\Models\MediaItem;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;

class UpdateProfileRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'photo' => ['nullable', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'photo_media_id' => ['nullable', 'integer', 'exists:media_items,id'],
            'remove_photo' => ['sometimes', 'boolean'],
        ];
    }

    public function after(): array
    {
        return [function (Validator $validator): void {
            $id = $this->integer('photo_media_id');
            if ($id <= 0 || $validator->errors()->has('photo_media_id')) {
                return;
            }

            $media = MediaItem::query()->find($id);
            if ($media === null || ! $media->isProfilePhotoCompatible()) {
                $validator->errors()->add('photo_media_id', 'The selected image is not compatible with a profile photo.');
            }
        }];
    }
}
