<?php

namespace App\Http\Controllers\Api\PrmVerification;

use App\Http\Controllers\Controller;
use App\Http\Requests\PrmVerification\PrmSubmitPersonalVerificationRequest;
use App\Services\PrmVerification\PrmVerificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PrmVerificationController extends Controller
{
    public function __construct(
        protected PrmVerificationService $verificationService
    ) {
    }

    public function status(Request $request): JsonResponse
    {
        $overview = $this->verificationService->getOverview($request->user());

        return response()->json([
            'status' => 'success',
            'code' => 'prm_verification_overview_retrieved',
            'verification' => $overview,
        ]);
    }

    public function submitPersonal(PrmSubmitPersonalVerificationRequest $request): JsonResponse
    {
        $this->verificationService->submitPersonal(
            user: $request->user(),
            data: $request->validated(),
            nationalCardFront: $request->file('national_card_front')
        );

        $overview = $this->verificationService->getOverview($request->user()->fresh());

        return response()->json([
            'status' => 'success',
            'code' => 'prm_personal_verification_submitted',
            'message' => 'درخواست احراز هویت شخصی شما با موفقیت ثبت شد و در صف بررسی قرار گرفت.',
            'verification' => $overview,
        ]);
    }
}
