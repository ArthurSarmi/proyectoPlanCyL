<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SyncLog extends Model
{
    public $timestamps = false;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'source',
        'status',
        'records_fetched',
        'records_created',
        'records_updated',
        'error_message',
        'synced_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'records_fetched' => 'integer',
            'records_created' => 'integer',
            'records_updated' => 'integer',
            'synced_at' => 'datetime',
        ];
    }
}
