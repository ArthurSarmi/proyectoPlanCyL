<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SyncLogResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'source' => $this->source,
            'status' => $this->status,
            'records_fetched' => (int) $this->records_fetched,
            'records_created' => (int) $this->records_created,
            'records_updated' => (int) $this->records_updated,
            'error_message' => $this->error_message,
            'synced_at' => $this->synced_at?->toIso8601String(),
        ];
    }
}
