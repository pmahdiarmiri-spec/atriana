<?php

use App\Http\Controllers\Api\PrmBusinessProfile\PrmBusinessProfileController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1/business-profile')->middleware('auth:sanctum')->group(function () {
    Route::get('/me', [PrmBusinessProfileController::class, 'show']);
    Route::post('/save', [PrmBusinessProfileController::class, 'store']);
});
