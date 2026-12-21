<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EventResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $primaryCategory = null;
        if ($this->relationLoaded('categories')) {
            $primaryCategory = $this->categories->first(fn ($cat) => (bool) ($cat->pivot->is_primary ?? false))
                ?? $this->categories->first();
        }

        return [
            'id' => $this->id,
            'external_id' => $this->external_id,
            'is_custom' => (bool) $this->is_custom,
            'title' => $this->title,
            'description' => $this->description,
            'image_url' => $this->image_url,
            'source_url' => $this->source_url,
            'starts_at' => $this->starts_at?->toIso8601String(),
            'ends_at' => $this->ends_at?->toIso8601String(),
            'price_info' => $this->price_info,
            'is_free' => (bool) $this->is_free,
            'synced_at' => $this->synced_at?->toIso8601String(),
            'venue' => new VenueResource($this->whenLoaded('venue')),
            'categories' => CategoryResource::collection($this->whenLoaded('categories')),
            'primary_category' => $primaryCategory ? new CategoryResource($primaryCategory) : null,
            'distance_km' => $this->when(
                isset($this->distance_km),
                fn () => round((float) $this->distance_km, 2)
            ),
            'is_saved' => $this->when(
                isset($this->is_saved),
                fn () => (bool) $this->is_saved
            ),
            'weather' => $this->when(
                array_key_exists('weather', $this->resource->getAttributes()) || isset($this->weather),
                fn () => $this->weather
            ),
        ];
    }
}
