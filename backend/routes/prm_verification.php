<?php

use App\Http\Controllers\Api\PrmVerification\PrmVerificationController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1/verification')->middleware('auth:sanctum')->group(function () {
    Route::get('/status', [PrmVerificationController::class, 'status']);
    Route::post('/mobile/send-otp', [PrmVerificationController::class, 'sendMobileOtp']);
    Route::post('/mobile/verify-otp', [PrmVerificationController::class, 'verifyMobileOtp']);
    Route::post('/personal', [PrmVerificationController::class, 'submitPersonal']);
});
