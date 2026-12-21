<?php

use App\Http\Controllers\Api\V1\AdminController;
use App\Http\Controllers\Api\V1\AgendaController;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\CategoryController;
use App\Http\Controllers\Api\V1\EventController;
use App\Http\Controllers\Api\V1\ReviewController;
use App\Http\Controllers\Api\V1\TransparencyController;
use App\Http\Controllers\Api\V1\VenueController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function (): void {
    // Salud de la API
    Route::get('/health', function () {
        return response()->json([
            'app' => config('app.name'),
            'status' => 'ok',
            'version' => 'v1',
        ]);
    });

    // Públicos (Sin autenticación)
    Route::get('/events', [EventController::class, 'index']);
    Route::get('/events/{event}', [EventController::class, 'show']);
    Route::get('/events/{event}/ics', [EventController::class, 'ics']);
    Route::get('/venues/{venue}', [VenueController::class, 'show']);
    Route::get('/categories', [CategoryController::class, 'index']);
    Route::get('/stats/transparency', [TransparencyController::class, 'index']);

    // Autenticación pública (Sanctum)
    Route::prefix('auth')->group(function (): void {
        Route::post('/register', [AuthController::class, 'register']);
        Route::post('/login', [AuthController::class, 'login']);
    });

    // Rutas de usuario autenticado (auth:sanctum)
    Route::middleware('auth:sanctum')->group(function (): void {
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::get('/auth/me', [AuthController::class, 'me']);
        Route::patch('/auth/me', [AuthController::class, 'updateMe']);

        Route::get('/agenda', [AgendaController::class, 'index']);
        Route::post('/agenda/{event}', [AgendaController::class, 'store']);
        Route::delete('/agenda/{event}', [AgendaController::class, 'destroy']);

        Route::post('/venues/{venue}/reviews', [ReviewController::class, 'upsert']);
        Route::delete('/reviews/{review}', [ReviewController::class, 'destroy']);

        // Rutas de administrador (auth:sanctum + admin)
        Route::middleware('admin')->prefix('admin')->group(function (): void {
            Route::get('/stats', [AdminController::class, 'stats']);
            Route::post('/sync', [AdminController::class, 'sync']);
            Route::post('/events', [AdminController::class, 'storeEvent']);
            Route::patch('/events/{event}', [AdminController::class, 'updateEvent']);
            Route::delete('/events/{event}', [AdminController::class, 'destroyEvent']);
            Route::delete('/reviews/{review}', [AdminController::class, 'destroyReview']);
            Route::get('/sync-logs', [AdminController::class, 'syncLogs']);
        });
    });
});
