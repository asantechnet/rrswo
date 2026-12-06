<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProjectResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return ['id' => $this->id, 'reference' => $this->reference, 'start_date' => $this->start_date, 'end_date' => $this->end_date, 'project_status' => $this->project_status, 'publication_status' => $this->publication_status, 'translations' => $this->translations->keyBy('locale')->map(fn ($item) => $item->only(['title', 'donor']))];
    }
}
