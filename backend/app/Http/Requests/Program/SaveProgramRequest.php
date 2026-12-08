<?php

namespace App\Http\Requests\Program;

use App\Blog\BlogText;
use App\Rules\SafeTipTapDocument;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveProgramRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'status' => ['required', Rule::in(['draft', 'published'])],
            'published_at' => ['nullable', 'date_format:Y-m-d'],
            'program_category_id' => ['nullable', 'integer', Rule::exists('program_categories', 'id')],
            'featured_media_id' => ['nullable', 'integer', Rule::exists('media_items', 'id')->whereIn('mime_type', ['image/jpeg', 'image/png', 'image/webp'])],
            'translations' => ['required', 'array:en,fa,ps'],
            'translations.en.title' => ['required', 'string', 'max:255'],
            'translations.*' => ['array:title,description,location'],
            'translations.*.title' => ['nullable', 'string', 'max:255'],
            'translations.*.description' => ['nullable', 'array', new SafeTipTapDocument],
            'translations.*.location' => ['nullable', 'string', 'max:255'],
        ];
    }

    protected function withValidator($validator): void
    {
        $validator->after(function ($validator): void {
            if ($this->input('status') !== 'published') {
                return;
            }

            foreach (['published_at', 'program_category_id', 'featured_media_id'] as $field) {
                if (! $this->input($field)) {
                    $validator->errors()->add($field, 'This field is required to publish.');
                }
            }

            $translations = $this->input('translations', []);
            if (! is_array($translations)) {
                return;
            }

            foreach (['en', 'fa', 'ps'] as $locale) {
                $entry = $translations[$locale] ?? [];
                if (! is_array($entry)) {
                    continue;
                }
                $started = collect($entry)->contains(fn ($value) => is_string($value)
                    ? trim($value) !== ''
                    : (is_array($value) && trim(BlogText::plainText($value)) !== ''));
                if ($locale !== 'en' && ! $started) {
                    continue;
                }
                foreach (['title', 'description', 'location'] as $field) {
                    $value = $entry[$field] ?? null;
                    if ($field === 'description' ? trim(BlogText::plainText($value)) === '' : ! filled($value)) {
                        $validator->errors()->add("translations.$locale.$field", 'Complete this translation before publishing.');
                    }
                }
            }
        });
    }
}
