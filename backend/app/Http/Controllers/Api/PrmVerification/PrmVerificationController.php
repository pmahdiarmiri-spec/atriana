<?php

namespace App\Http\Controllers\Api\PrmVerification;

use App\Http\Controllers\Controller;
use App\Http\Requests\PrmVerification\PrmSendVerificationMobileOtpRequest;
use App\Http\Requests\PrmVerification\PrmSubmitPersonalVerificationRequest;
use App\Http\Requests\PrmVerification\PrmVerifyVerificationMobileOtpRequest;
use App\Services\PrmVerification\PrmVerificationMobileOtpService;
use App\Services\PrmVerification\PrmVerificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PrmVerificationController extends Controller
{
    public function __construct(
        protected PrmVerificationService $verificationService,
        protected PrmVerificationMobileOtpService $mobileOtpService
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

    public function sendMobileOtp(PrmSendVerificationMobileOtpRequest $request): JsonResponse
    {
        $this->mobileOtpService->sendOtp(
            user: $request->user(),
            mobile: $request->validated('mobile')
        );

        return response()->json([
            'status' => 'success',
            'code' => 'prm_verification_mobile_otp_sent',
            'message' => 'کد تایید احراز هویت ۵ رقمی به شماره موبایل شما ارسال شد.',
        ]);
    }

    public function verifyMobileOtp(PrmVerifyVerificationMobileOtpRequest $request): JsonResponse
    {
        $updatedUser = $this->mobileOtpService->verifyOtp(
            user: $request->user(),
            mobile: $request->validated('mobile'),
            code: $request->validated('code')
        );

        $overview = $this->verificationService->getOverview($updatedUser);

        return response()->json([
            'status' => 'success',
            'code' => 'prm_verification_mobile_verified',
            'message' => 'شماره موبایل شما با موفقیت تایید شد.',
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
