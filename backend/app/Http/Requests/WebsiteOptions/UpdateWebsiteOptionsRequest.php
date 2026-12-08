<?php

namespace App\Http\Requests\WebsiteOptions;

use App\Models\MediaItem;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;

class UpdateWebsiteOptionsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, array<int, string>> */
    public function rules(): array
    {
        return [
            'show_donate_button' => ['required', 'boolean'],
            'breadcrumb_background_media_id' => ['nullable', 'integer', 'exists:media_items,id'],
            'contact_us_media_id' => ['nullable', 'integer', 'exists:media_items,id'],
        ];
    }

    public function after(): array
    {
        return [function (Validator $validator): void {
            foreach (['breadcrumb_background_media_id', 'contact_us_media_id'] as $field) {
                $id = $this->integer($field);
                if ($id <= 0 || $validator->errors()->has($field)) {
                    continue;
                }

                $media = MediaItem::query()->find($id);
                if ($media === null || ! $media->isWebsiteImageCompatible()) {
                    $validator->errors()->add($field, 'The selected image is not compatible with this field.');
                }
            }
        }];
    }
}
