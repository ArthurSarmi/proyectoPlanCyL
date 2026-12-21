<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class VenueResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'address' => $this->address,
            'city' => $this->city,
            'province' => $this->province,
            'latitude' => $this->latitude !== null ? (float) $this->latitude : null,
            'longitude' => $this->longitude !== null ? (float) $this->longitude : null,
            'average_rating' => $this->when(
                isset($this->reviews_avg_rating) || $this->relationLoaded('reviews'),
                function () {
                    if (isset($this->reviews_avg_rating)) {
                        return round((float) $this->reviews_avg_rating, 1);
                    }
                    $avg = $this->reviews->avg('rating');

                    return $avg !== null ? round((float) $avg, 1) : null;
                }
            ),
            'reviews_count' => $this->when(
                isset($this->reviews_count) || $this->relationLoaded('reviews'),
                fn () => isset($this->reviews_count) ? (int) $this->reviews_count : $this->reviews->count()
            ),
            'reviews' => ReviewResource::collection($this->whenLoaded('reviews')),
            'upcoming_events' => EventResource::collection($this->whenLoaded('events')),
        ];
    }
}
