<?php

namespace App\Http\Requests\Vacancy;

use App\Rules\SafeTipTapDocument;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveVacancyRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'status' => ['required', Rule::in(['draft', 'published'])],
            'closing_date' => ['nullable', 'date_format:Y-m-d'],
            'translations' => ['required', 'array:en,fa,ps'],
            'translations.en.title' => ['required', 'string', 'max:255'],
            'translations.*' => ['array:title,summary,description,department,employment_type,location'],
            'translations.*.title' => ['nullable', 'string', 'max:255'],
            'translations.*.summary' => ['nullable', 'string', 'max:2000'],
            'translations.*.description' => ['nullable', 'array', new SafeTipTapDocument],
            'translations.*.department' => ['nullable', 'string', 'max:255'],
            'translations.*.employment_type' => ['nullable', 'string', 'max:255'],
            'translations.*.location' => ['nullable', 'string', 'max:255'],
        ];
    }

    protected function withValidator($validator): void
    {
        $validator->after(function ($validator): void {
            if ($this->input('status') !== 'published') {
                return;
            }
            if (! $this->input('closing_date')) {
                $validator->errors()->add('closing_date', 'A closing date is required to publish.');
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
                $started = collect($entry)->contains(fn ($value, $key) => $key === 'description' ? $this->hasText($value) : filled($value));
                if ($locale !== 'en' && ! $started) {
                    continue;
                }
                foreach (['title', 'summary', 'description', 'department', 'employment_type', 'location'] as $field) {
                    $value = $entry[$field] ?? null;
                    if ($field === 'description' ? ! $this->hasText($value) : ! filled($value)) {
                        $validator->errors()->add("translations.$locale.$field", 'Complete this translation before publishing.');
                    }
                }
            }
        });
    }

    private function hasText(mixed $node): bool
    {
        if (! is_array($node)) {
            return false;
        }
        if (isset($node['text']) && is_string($node['text']) && trim($node['text']) !== '') {
            return true;
        }
        foreach (is_array($node['content'] ?? null) ? $node['content'] : [] as $child) {
            if ($this->hasText($child)) {
                return true;
            }
        }

        return false;
    }
}
