<?php

use App\Http\Controllers\Api\PrmVerification\PrmVerificationController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1/verification')->middleware('auth:sanctum')->group(function () {
    Route::get('/status', [PrmVerificationController::class, 'status']);
    Route::post('/personal', [PrmVerificationController::class, 'submitPersonal']);
});
