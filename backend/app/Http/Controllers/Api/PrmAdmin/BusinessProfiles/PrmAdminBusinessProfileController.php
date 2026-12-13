<?php

namespace App\Http\Controllers\Api\PrmAdmin\BusinessProfiles;

use App\Http\Controllers\Controller;
use App\Http\Requests\PrmAdmin\BusinessProfiles\PrmAdminReviewBusinessProfileRequest;
use App\Http\Resources\PrmBusinessProfile\PrmBusinessProfileResource;
use App\Models\PrmBusinessProfile\PrmBusinessProfile;
use App\Services\PrmAdmin\BusinessProfiles\PrmAdminBusinessProfileService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PrmAdminBusinessProfileController extends Controller
{
    public function __construct(
        protected PrmAdminBusinessProfileService $businessProfileService
    ) {
    }

    public function index(Request $request): JsonResponse
    {
        $paginated = $this->businessProfileService->list($request->only([
            'status',
            'search',
            'per_page',
        ]));

        return response()->json([
            'status' => 'success',
            'code' => 'prm_admin_business_profiles_listed',
            'data' => $paginated,
        ]);
    }

    public function show(PrmBusinessProfile $profile): JsonResponse
    {
        $loaded = $this->businessProfileService->show($profile);

        return response()->json([
            'status' => 'success',
            'code' => 'prm_admin_business_profile_retrieved',
            'profile' => new PrmBusinessProfileResource($loaded),
        ]);
    }

    public function review(
        PrmAdminReviewBusinessProfileRequest $request,
        PrmBusinessProfile $profile
    ): JsonResponse {
        $reviewed = $this->businessProfileService->review(
            profile: $profile,
            admin: $request->user(),
            data: $request->validated()
        );

        return response()->json([
            'status' => 'success',
            'code' => 'prm_admin_business_profile_reviewed',
            'message' => 'وضعیت پروفایل تجاری با موفقیت به‌روزرسانی شد.',
            'profile' => new PrmBusinessProfileResource($reviewed),
        ]);
    }
}
