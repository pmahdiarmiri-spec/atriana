<?php

namespace App\Http\Controllers\Api\PrmBusinessProfile;

use App\Http\Controllers\Controller;
use App\Http\Requests\PrmBusinessProfile\PrmSaveBusinessProfileRequest;
use App\Http\Resources\PrmBusinessProfile\PrmBusinessProfileResource;
use App\Services\PrmBusinessProfile\PrmBusinessProfileService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PrmBusinessProfileController extends Controller
{
    public function __construct(
        protected PrmBusinessProfileService $profileService
    ) {
    }

    public function show(Request $request): JsonResponse
    {
        $overview = $this->profileService->getProfileOverview($request->user());

        return response()->json([
            'status' => 'success',
            'code' => 'prm_business_profile_loaded',
            'is_verified' => $overview['is_verified'],
            'has_profile' => $overview['has_profile'],
            'default_prefill' => $overview['default_prefill'],
            'profile' => $overview['profile'] ? new PrmBusinessProfileResource($overview['profile']) : null,
        ]);
    }

    public function store(PrmSaveBusinessProfileRequest $request): JsonResponse
    {
        $profile = $this->profileService->submitProfile(
            user: $request->user(),
            data: $request->validated(),
            avatar: $request->file('avatar'),
            commercialCard: $request->file('commercial_card')
        );

        return response()->json([
            'status' => 'success',
            'code' => 'prm_business_profile_submitted',
            'message' => 'پروفایل تجاری شما با موفقیت ثبت شد و برای بررسی کارشناسان آتریانا ارسال گردید.',
            'profile' => new PrmBusinessProfileResource($profile),
        ]);
    }
}
