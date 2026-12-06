<?php

namespace App\Http\Requests\Project;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveProjectRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'reference' => ['required', 'string', 'max:50', 'regex:/\A[\p{L}\p{N}\/-]+\z/u'],
            'start_date' => ['required', 'date_format:Y-m-d'], 'end_date' => ['required', 'date_format:Y-m-d', 'after_or_equal:start_date'],
            'project_status' => ['required', Rule::in(['ongoing', 'completed'])], 'publication_status' => ['required', Rule::in(['draft', 'published'])],
            'translations' => ['required', 'array:en,fa,ps'], 'translations.en' => ['required', 'array:title,donor'], 'translations.fa' => ['nullable', 'array:title,donor'], 'translations.ps' => ['nullable', 'array:title,donor'],
            'translations.en.title' => ['required', 'string', 'max:255'], 'translations.en.donor' => ['required', 'string', 'max:255'], 'translations.*.title' => ['nullable', 'string', 'max:255'], 'translations.*.donor' => ['nullable', 'string', 'max:255'],
        ];
    }

    protected function withValidator($validator): void
    {
        $validator->after(function ($validator): void {
            foreach (['fa', 'ps'] as $locale) {
                $entry = $this->input("translations.$locale");
                if (! is_array($entry) || ! collect($entry)->contains(fn ($value) => is_string($value) && trim($value) !== '')) {
                    continue;
                }
                foreach (['title', 'donor'] as $field) {
                    if (! is_string($entry[$field] ?? null) || trim($entry[$field]) === '') {
                        $validator->errors()->add("translations.$locale.$field", 'Complete all fields in this translation.');
                    }
                }
            }
        });
    }
}
