<?php

namespace App\Services\PrmAdmin\BusinessProfiles;

use App\Enums\PrmBusinessProfile\PrmBusinessProfileStatus;
use App\Models\PrmBusinessProfile\PrmBusinessProfile;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class PrmAdminBusinessProfileService
{
    public function list(array $filters): LengthAwarePaginator
    {
        $perPage = (int) ($filters['per_page'] ?? 15);
        $query = PrmBusinessProfile::query()->with(['user', 'country', 'province', 'city', 'reviewer']);

        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (!empty($filters['search'])) {
            $term = '%' . $filters['search'] . '%';
            $query->where(function ($q) use ($term) {
                $q->where('first_name_fa', 'like', $term)
                  ->orWhere('last_name_fa', 'like', $term)
                  ->orWhere('first_name_en', 'like', $term)
                  ->orWhere('last_name_en', 'like', $term)
                  ->orWhere('headline', 'like', $term)
                  ->orWhere('business_phone', 'like', $term);
            });
        }

        return $query->latest('submitted_at')->paginate($perPage);
    }

    public function show(PrmBusinessProfile $profile): PrmBusinessProfile
    {
        return $profile->load(['user', 'country', 'province', 'city', 'reviewer']);
    }

    public function review(PrmBusinessProfile $profile, User $admin, array $data): PrmBusinessProfile
    {
        $profile->status = PrmBusinessProfileStatus::from($data['status']);
        $profile->rejection_reason = $data['status'] === PrmBusinessProfileStatus::REJECTED->value
            ? $data['rejection_reason']
            : null;
        $profile->reviewed_by = $admin->id;
        $profile->reviewed_at = now();
        $profile->save();

        return $profile->load(['user', 'country', 'province', 'city', 'reviewer']);
    }
}
