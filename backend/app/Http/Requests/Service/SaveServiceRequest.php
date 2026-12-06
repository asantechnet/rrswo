<?php

namespace App\Http\Requests\Service;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveServiceRequest extends FormRequest
{
    public const ICONS = ['education', 'rights', 'women', 'health', 'children', 'food', 'heart', 'handshake', 'home', 'book', 'globe', 'users', 'briefcase', 'lightbulb', 'leaf', 'stethoscope', 'accessibility', 'building', 'hand-heart', 'school', 'house-heart', 'heart-pulse', 'shield', 'wheat', 'baby', 'book-heart', 'book-open-check', 'brain', 'calendar-heart', 'circle-dollar', 'clipboard-check', 'clipboard-list', 'cloud-sun', 'droplets', 'earth', 'flower', 'gift', 'hand-coins', 'heart-plus', 'helping-hand', 'hospital', 'landmark', 'languages', 'library', 'map-pin', 'megaphone', 'microscope', 'pill', 'recycle', 'ribbon', 'salad', 'shield-alert', 'shirt', 'smile', 'sparkles', 'sun', 'tree', 'tractor', 'truck', 'umbrella', 'utensils', 'warehouse', 'person', 'user-check', 'wallet', 'footprints', 'book-marked', 'pencil', 'notebook', 'puzzle', 'trophy', 'award', 'book-text', 'coins', 'apple', 'cooking-pot', 'fish', 'bird', 'trees', 'mountain', 'rain', 'shield-plus', 'ambulance', 'cross', 'syringe', 'thermometer', 'glasses', 'milk'];

    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'icon' => ['required', Rule::in(self::ICONS)],
            'translations' => ['required', 'array:en,fa,ps'],
            'translations.en' => ['required', 'array:title,description,focus'],
            'translations.fa' => ['nullable', 'array:title,description,focus'],
            'translations.ps' => ['nullable', 'array:title,description,focus'],
            'translations.en.title' => ['required', 'string', 'max:60'],
            'translations.en.description' => ['required', 'string', 'max:180'],
            'translations.en.focus' => ['required', 'string', 'max:120'],
            'translations.*.title' => ['nullable', 'string', 'max:60'],
            'translations.*.description' => ['nullable', 'string', 'max:180'],
            'translations.*.focus' => ['nullable', 'string', 'max:120'],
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
                foreach (['title', 'description', 'focus'] as $field) {
                    if (! is_string($entry[$field] ?? null) || trim($entry[$field]) === '') {
                        $validator->errors()->add("translations.$locale.$field", 'Complete all fields in this translation.');
                    }
                }
            }
        });
    }
}
