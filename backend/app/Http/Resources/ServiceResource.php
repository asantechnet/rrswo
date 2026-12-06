<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ServiceResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'icon' => $this->icon,
            'created_at' => $this->created_at?->copy()->setTimezone('Asia/Kabul')->toDateString(),
            'translations' => $this->translations->keyBy('locale')->map(fn ($item) => [
                'title' => $item->title,
                'description' => $item->description,
                'focus' => $item->focus,
            ]),
        ];
    }
}
