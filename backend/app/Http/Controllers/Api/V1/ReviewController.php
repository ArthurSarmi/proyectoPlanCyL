<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreReviewRequest;
use App\Http\Resources\ReviewResource;
use App\Models\Review;
use App\Models\Venue;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ReviewController extends Controller
{
    public function upsert(StoreReviewRequest $request, Venue $venue): JsonResponse
    {
        $validated = $request->validated();

        $review = Review::updateOrCreate(
            [
                'user_id' => $request->user()->id,
                'venue_id' => $venue->id,
            ],
            [
                'rating' => $validated['rating'],
                'comment' => $validated['comment'] ?? null,
            ]
        );

        $review->load('user');
        $status = $review->wasRecentlyCreated ? Response::HTTP_CREATED : Response::HTTP_OK;

        return (new ReviewResource($review))
            ->response()
            ->setStatusCode($status);
    }

    public function destroy(Request $request, Review $review): JsonResponse
    {
        if ($review->user_id !== $request->user()->id) {
            return response()->json([
                'message' => 'No tienes permiso para eliminar esta reseña.',
            ], Response::HTTP_FORBIDDEN);
        }

        $review->delete();

        return response()->json([
            'message' => 'Reseña eliminada correctamente.',
        ]);
    }
}
