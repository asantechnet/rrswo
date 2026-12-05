<?php

namespace App\Http\Requests\Blog;

use App\Rules\SafeTipTapDocument;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveBlogPostRequest extends FormRequest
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
            'blog_category_id' => ['nullable', 'integer', 'exists:blog_categories,id'],
            'featured_media_id' => ['nullable', 'integer', Rule::exists('media_items', 'id')->whereIn('mime_type', ['image/jpeg', 'image/png', 'image/webp'])],
            'translations' => ['required', 'array'],
            'translations.en.title' => ['required', 'string', 'max:255'],
            'translations.*' => ['array:title,body,reading_minutes'],
            'translations.*.title' => ['nullable', 'string', 'max:255'],
            'translations.*.body' => ['nullable', 'array', new SafeTipTapDocument],
            'translations.*.reading_minutes' => ['nullable', 'integer', 'min:1', 'max:999'],
        ];
    }

    protected function withValidator($validator): void
    {
        $validator->after(function ($validator): void {
            $translations = $this->input('translations', []);
            if (! is_array($translations)) {
                return;
            }
            if (array_diff(array_keys($translations), ['en', 'fa', 'ps'])) {
                $validator->errors()->add('translations', 'Only English, Dari and Pashto are supported.');
            }
            if ($this->input('status') !== 'published') {
                return;
            }
            foreach (['published_at', 'blog_category_id', 'featured_media_id'] as $field) {
                if (! $this->input($field)) {
                    $validator->errors()->add($field, 'This field is required to publish.');
                }
            }
            foreach (['title', 'body', 'reading_minutes'] as $field) {
                $value = data_get($translations, "en.$field");
                if ($value === null || $value === '' || ($field === 'body' && ! $this->hasBodyText($value))) {
                    $validator->errors()->add("translations.en.$field", 'English '.$field.' is required to publish.');
                }
            }
            foreach (['fa', 'ps'] as $locale) {
                $entry = $translations[$locale] ?? [];
                if (! is_array($entry) || array_filter($entry, fn ($value, $key) => $key === 'body' ? $this->hasBodyText($value) : ($value !== null && $value !== '' && $value !== []), ARRAY_FILTER_USE_BOTH) === []) {
                    continue;
                }
                foreach (['title', 'body', 'reading_minutes'] as $field) {
                    if (empty($entry[$field]) || ($field === 'body' && ! $this->hasBodyText($entry[$field]))) {
                        $validator->errors()->add("translations.$locale.$field", 'Complete this translation before publishing.');
                    }
                }
            }
        });
    }

    private function hasBodyText(mixed $node): bool
    {
        if (! is_array($node)) {
            return false;
        }
        if (trim((string) ($node['text'] ?? '')) !== '') {
            return true;
        }
        foreach (is_array($node['content'] ?? null) ? $node['content'] : [] as $child) {
            if ($this->hasBodyText($child)) {
                return true;
            }
        }

        return false;
    }
}
