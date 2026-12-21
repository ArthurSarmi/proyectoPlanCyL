<?php

use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function (): void {
    Route::get('/health', function () {
        return response()->json([
            'app' => config('app.name'),
            'status' => 'ok',
            'version' => 'v1',
        ]);
    });
});
