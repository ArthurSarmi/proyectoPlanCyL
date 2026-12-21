<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\EventResource;
use App\Models\Event;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AgendaController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $now = now();

        $savedEvents = $request->user()
            ->savedEvents()
            ->with(['venue', 'categories'])
            ->orderBy('starts_at')
            ->get()
            ->each(fn (Event $event) => $event->setAttribute('is_saved', true));

        $upcoming = $savedEvents
            ->filter(fn (Event $event): bool => ($event->ends_at ?? $event->starts_at)->gte($now->copy()->startOfDay()))
            ->values();

        $past = $savedEvents
            ->filter(fn (Event $event): bool => ($event->ends_at ?? $event->starts_at)->lt($now->copy()->startOfDay()))
            ->sortByDesc('starts_at')
            ->values();

        return response()->json([
            'upcoming' => EventResource::collection($upcoming),
            'past' => EventResource::collection($past),
        ]);
    }

    public function store(Request $request, Event $event): JsonResponse
    {
        $request->user()->savedEvents()->syncWithoutDetaching([$event->id]);

        return response()->json([
            'message' => 'Evento guardado en Mi Agenda.',
            'event_id' => $event->id,
            'saved' => true,
        ], Response::HTTP_CREATED);
    }

    public function destroy(Request $request, Event $event): JsonResponse
    {
        $request->user()->savedEvents()->detach($event->id);

        return response()->json([
            'message' => 'Evento eliminado de Mi Agenda.',
            'event_id' => $event->id,
            'saved' => false,
        ]);
    }
}
