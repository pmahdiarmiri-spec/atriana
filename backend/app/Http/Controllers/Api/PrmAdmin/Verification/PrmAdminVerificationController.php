<?php

namespace App\Http\Controllers\Api\PrmAdmin\Verification;

use App\Http\Controllers\Controller;
use App\Http\Requests\PrmAdmin\Verification\PrmAdminReviewVerificationRequest;
use App\Models\PrmVerification\PrmUserVerification;
use App\Services\PrmAdmin\Verification\PrmAdminVerificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PrmAdminVerificationController extends Controller
{
    public function __construct(
        protected PrmAdminVerificationService $verificationService
    ) {
    }

    public function index(Request $request): JsonResponse
    {
        $data = $this->verificationService->list($request->only([
            'status',
            'scope',
            'search',
            'per_page',
        ]));

        return response()->json([
            'status' => 'success',
            'code' => 'prm_admin_verifications_listed',
            'data' => $data,
        ]);
    }

    public function show(PrmUserVerification $verification): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'code' => 'prm_admin_verification_retrieved',
            'verification' => $this->verificationService->show($verification),
        ]);
    }

    public function review(
        PrmAdminReviewVerificationRequest $request,
        PrmUserVerification $verification
    ): JsonResponse {
        $reviewed = $this->verificationService->review(
            verification: $verification,
            admin: $request->user(),
            data: $request->validated(),
            ipAddress: $request->ip(),
            userAgent: $request->userAgent()
        );

        return response()->json([
            'status' => 'success',
            'code' => 'prm_admin_verification_reviewed',
            'message' => 'وضعیت احراز هویت با موفقیت به‌روزرسانی شد.',
            'verification' => $reviewed,
        ]);
    }
}
