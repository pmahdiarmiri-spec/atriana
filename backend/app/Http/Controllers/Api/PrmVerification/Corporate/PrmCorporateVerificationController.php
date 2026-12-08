<?php

namespace App\Http\Controllers\Api\PrmVerification\Corporate;

use App\Http\Controllers\Controller;
use App\Http\Requests\PrmVerification\Corporate\PrmCorporateInquiryRequest;
use App\Http\Requests\PrmVerification\Corporate\PrmSubmitCorporateVerificationRequest;
use App\Services\PrmVerification\Corporate\PrmCorporateInquiryService;
use App\Services\PrmVerification\Corporate\PrmCorporateVerificationService;
use App\Services\PrmVerification\PrmVerificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;
use RuntimeException;
use Throwable;

class PrmCorporateVerificationController extends Controller
{
    public function __construct(
        protected PrmCorporateInquiryService $inquiryService,
        protected PrmCorporateVerificationService $corporateService,
        protected PrmVerificationService $verificationService
    ) {
    }

    public function inquiry(PrmCorporateInquiryRequest $request): JsonResponse
    {
        try {
            $companyData = $this->inquiryService->inquire($request->validated('national_id'));

            return response()->json([
                'status' => 'success',
                'code' => 'prm_corporate_inquiry_success',
                'company' => $companyData,
            ]);
        } catch (Throwable $exception) {
            Log::error('prm_corporate_inquiry_failed', [
                'national_id' => $request->validated('national_id'),
                'error' => $exception->getMessage(),
            ]);

            return response()->json([
                'status' => 'error',
                'code' => 'prm_corporate_inquiry_failed',
                'message' => $exception->getMessage(),
            ], 422);
        }
    }

    public function submit(PrmSubmitCorporateVerificationRequest $request): JsonResponse
    {
        try {
            $this->corporateService->submitCorporate(
                user: $request->user(),
                data: $request->validated(),
                officialGazetteFile: $request->file('official_gazette_file'),
                latestChangesFile: $request->file('latest_changes_file'),
                introLetterFile: $request->file('intro_letter_file')
            );

            $overview = $this->verificationService->getOverview($request->user()->fresh());

            return response()->json([
                'status' => 'success',
                'code' => 'prm_corporate_verification_submitted',
                'message' => 'درخواست احراز هویت شرکتی با موفقیت ثبت شد و در صف بررسی قرار گرفت.',
                'verification' => $overview,
            ]);
        } catch (RuntimeException $exception) {
            return response()->json([
                'status' => 'error',
                'code' => 'prm_corporate_verification_locked',
                'message' => $exception->getMessage(),
            ], 422);
        }
    }
}
