<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProgramResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'status' => $this->status,
            'published_at' => $this->published_at,
            'program_category_id' => $this->program_category_id,
            'category' => $this->category ? [
                'id' => $this->category->id,
                'slug' => $this->category->slug,
                'names' => $this->category->translations->pluck('name', 'locale'),
            ] : null,
            'featured_media_id' => $this->featured_media_id,
            'featured_media' => $this->featuredMedia ? (new MediaItemResource($this->featuredMedia))->toArray($request) : null,
            'translations' => $this->translations->keyBy('locale')->map(fn ($translation) => $translation->only(['title', 'description', 'location'])),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
