<?php

namespace App\Http\Requests\Branding;

use App\Models\MediaItem;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;

class UpdateBrandingRequest extends FormRequest
{
    /**
     * Determine if the current administrator can update site branding.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * SVG is intentionally excluded. It can contain active content and is not
     * appropriate for an administrator-uploaded public asset without a
     * dedicated sanitization pipeline.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'primary_color' => ['required', 'string', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'secondary_color' => ['required', 'string', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'show_donate_button' => ['sometimes', 'boolean'],
            'dark_logo' => ['nullable', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'white_logo' => ['nullable', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            // PNG is the recommended format. ICO is retained for legacy
            // browser/favicon compatibility; SVG is deliberately not accepted.
            'favicon' => ['nullable', 'file', 'mimes:png,ico', 'max:1024'],
            'dark_logo_media_id' => ['nullable', 'integer', 'exists:media_items,id'],
            'white_logo_media_id' => ['nullable', 'integer', 'exists:media_items,id'],
            'favicon_media_id' => ['nullable', 'integer', 'exists:media_items,id'],
            'remove_dark_logo' => ['sometimes', 'boolean'],
            'remove_white_logo' => ['sometimes', 'boolean'],
            'remove_favicon' => ['sometimes', 'boolean'],
        ];
    }

    public function after(): array
    {
        return [function (Validator $validator): void {
            foreach ([
                'dark_logo_media_id' => 'isLogoCompatible',
                'white_logo_media_id' => 'isLogoCompatible',
                'favicon_media_id' => 'isFaviconCompatible',
            ] as $field => $compatibilityMethod) {
                $id = $this->integer($field);
                if ($id <= 0 || $validator->errors()->has($field)) {
                    continue;
                }

                $media = MediaItem::query()->find($id);
                if ($media === null || ! $media->{$compatibilityMethod}()) {
                    $validator->errors()->add($field, 'The selected image is not compatible with this field.');
                }
            }
        }];
    }
}
