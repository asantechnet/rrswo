<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FooterSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FooterSettingsController extends Controller
{
    public function show(): JsonResponse
    {
        $setting = FooterSetting::query()->where('site_key', 'site')->first();

        return response()->json(['data' => $setting ? $setting->only(['translations', 'phone', 'whatsapp_phone', 'email', 'instagram', 'facebook', 'twitter', 'youtube']) : $this->defaults()]);
    }

    public function update(Request $request): JsonResponse
    {
        $rules = [
            'translations' => ['required', 'array:en,fa,ps', 'required_array_keys:en,fa,ps'],
            'phone' => ['bail', 'required', 'string', 'max:30', 'regex:/^\+[1-9][0-9 ()-]{7,28}$/', function (string $attribute, mixed $value, \Closure $fail): void {
                $digits = preg_replace('/\D/', '', $value);
                if (strlen($digits) < 8 || strlen($digits) > 15) {
                    $fail('The phone number must contain 8 to 15 digits.');
                }
            }],
            'whatsapp_phone' => ['bail', 'nullable', 'string', 'max:30', 'regex:/^\+[1-9][0-9 ()-]{7,28}$/', function (string $attribute, mixed $value, \Closure $fail): void {
                $digits = preg_replace('/\D/', '', $value);
                if (strlen($digits) < 8 || strlen($digits) > 15) {
                    $fail('The WhatsApp phone number must contain 8 to 15 digits.');
                }
            }],
            'email' => ['required', 'email', 'max:255'],
        ];
        foreach (['en', 'fa', 'ps'] as $locale) {
            $rules["translations.$locale"] = ['required', 'array:description,address'];
            $rules["translations.$locale.description"] = ['required', 'string', 'max:100'];
            $rules["translations.$locale.address"] = ['required', 'string', 'max:255'];
        }
        foreach (['instagram', 'facebook', 'twitter', 'youtube'] as $field) {
            $rules[$field] = ['nullable', 'string', 'max:2048', 'url:http,https'];
        }
        $validated = $request->validate($rules);
        foreach (['whatsapp_phone', 'instagram', 'facebook', 'twitter', 'youtube'] as $field) {
            $validated[$field] = $validated[$field] ?? null;
        }
        FooterSetting::query()->updateOrCreate(['site_key' => 'site'], $validated);

        return $this->show();
    }

    private function defaults(): array
    {
        return [
            'translations' => [
                'en' => ['description' => 'Working with communities for dignity, opportunity, and lasting change.', 'address' => 'Kabul, Afghanistan'],
                'fa' => ['description' => 'همراه با جوامع برای کرامت، فرصت و تغییر پایدار.', 'address' => 'کابل، افغانستان'],
                'ps' => ['description' => 'له ټولنو سره د کرامت، فرصت او تلپاتې بدلون لپاره کار کوو.', 'address' => 'کابل، افغانستان'],
            ],
            'phone' => '+93 79 433 0304', 'whatsapp_phone' => null, 'email' => 'info@rrswo.org',
            'instagram' => null, 'facebook' => null, 'twitter' => null, 'youtube' => null,
        ];
    }
}
