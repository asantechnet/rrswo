<?php

namespace App\Http\Requests\Information;

use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class SaveInformationEntryRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, array<mixed>>
     */
    public function rules(): array
    {
        $type = $this->route('type');
        $fields = $this->fields();
        $rules = [
            'status' => ['required', Rule::in(['draft', 'published'])],
            'translations' => ['required', 'array:en,fa,ps'],
            'start_date' => ['nullable', 'date_format:Y-m-d'],
            'end_date' => ['nullable', 'date_format:Y-m-d'],
            'media_id' => [$type === 'success-story' ? 'required' : 'nullable', 'integer', Rule::exists('media_items', 'id')->whereIn('mime_type', ['image/jpeg', 'image/png', 'image/webp'])],
            'pdf' => ['nullable', 'file', 'mimes:pdf', 'extensions:pdf', 'max:10240'],
            'remove_pdf' => ['nullable', 'boolean'],
        ];
        foreach (['en', 'fa', 'ps'] as $locale) {
            $rules["translations.$locale"] = [$locale === 'en' ? 'required' : 'nullable', 'array:'.implode(',', $fields)];
            foreach ($fields as $field) {
                $limit = $field === 'caption' ? 120 : ($field === 'description' ? 3000 : 160);
                $rules["translations.$locale.$field"] = [$locale === 'en' ? 'required' : 'nullable', 'string', "max:$limit"];
            }
        }

        return $rules;
    }

    protected function prepareForValidation(): void
    {
        $translations = $this->input('translations');
        if (is_string($translations)) {
            $translations = json_decode($translations, true);
        }
        if (is_array($translations)) {
            foreach ($translations as $locale => $entry) {
                if (is_array($entry)) {
                    foreach ($entry as $field => $value) {
                        if (is_string($value)) {
                            $translations[$locale][$field] = Str::trim($value);
                        }
                    }
                }
            }
        }
        $this->merge(['translations' => $translations]);
    }

    public function after(): array
    {
        return [function (Validator $validator): void {
            if ($this->filled('start_date') && $this->filled('end_date') && ! $validator->errors()->has('start_date') && ! $validator->errors()->has('end_date') && $this->input('end_date') < $this->input('start_date')) {
                $validator->errors()->add('end_date', 'The end date must be on or after the start date.');
            }
            foreach (['fa', 'ps'] as $locale) {
                $entry = $this->input("translations.$locale", []);
                if (is_array($entry) && collect($entry)->contains(fn ($value) => is_string($value) && trim($value) !== '')) {
                    foreach ($this->fields() as $field) {
                        if (! is_string($entry[$field] ?? null) || trim($entry[$field]) === '') {
                            $validator->errors()->add("translations.$locale.$field", 'Complete this translation.');
                        }
                    }
                }
            }
            if ($this->route('type') === 'success-story' && $this->hasFile('pdf')) {
                $validator->errors()->add('pdf', 'A story cannot have a PDF.');
            }
            if ($this->hasFile('pdf') && ! $validator->errors()->has('pdf') && file_get_contents($this->file('pdf')->getRealPath(), false, null, 0, 5) !== '%PDF-') {
                $validator->errors()->add('pdf', 'Upload a valid PDF file.');
            }
        }];
    }

    private function fields(): array
    {
        return $this->route('type') === 'success-story' ? ['caption'] : ($this->route('type') === 'policies' ? ['title', 'description'] : ['title']);
    }
}
