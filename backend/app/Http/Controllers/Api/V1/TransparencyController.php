<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\SyncLogResource;
use App\Models\Event;
use App\Models\SyncLog;
use App\Models\Venue;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class TransparencyController extends Controller
{
    public function index(): JsonResponse
    {
        $today = now()->startOfDay();

        $countsByProvince = Event::query()
            ->join('venues', 'events.venue_id', '=', 'venues.id')
            ->where(function ($q) use ($today): void {
                $q->where('events.starts_at', '>=', $today)
                    ->orWhere(function ($ongoing) use ($today): void {
                        $ongoing->whereNotNull('events.ends_at')
                            ->where('events.ends_at', '>=', $today);
                    });
            })
            ->select('venues.province', DB::raw('COUNT(events.id) as total'))
            ->groupBy('venues.province')
            ->pluck('total', 'venues.province');

        $provinces = collect(config('plancyl.provinces', []))->map(fn (string $province): array => [
            'province' => $province,
            'events_count' => (int) ($countsByProvince[$province] ?? 0),
        ])->values();

        $totalActiveEvents = Event::query()
            ->where(function ($q) use ($today): void {
                $q->where('starts_at', '>=', $today)
                    ->orWhere(function ($ongoing) use ($today): void {
                        $ongoing->whereNotNull('ends_at')
                            ->where('ends_at', '>=', $today);
                    });
            })
            ->count();

        $lastSync = SyncLog::query()->latest('synced_at')->first();

        return response()->json([
            'total_active_events' => $totalActiveEvents,
            'total_events' => Event::count(),
            'total_venues' => Venue::count(),
            'by_province' => $provinces,
            'last_sync' => $lastSync ? new SyncLogResource($lastSync) : null,
            'official_source_url' => config('plancyl.jcyl_official_portal_url'),
        ]);
    }
}
