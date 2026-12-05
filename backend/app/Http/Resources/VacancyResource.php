<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class VacancyResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return ['id' => $this->id, 'slug' => $this->slug, 'status' => $this->status, 'closing_date' => $this->closing_date,
            'translations' => $this->translations->keyBy('locale')->map(fn ($t) => collect($t->toArray())->only(['title', 'summary', 'description', 'department', 'employment_type', 'location'])),
            'created_at' => $this->created_at, 'updated_at' => $this->updated_at];
    }
}
