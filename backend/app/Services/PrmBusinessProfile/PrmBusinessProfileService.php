<?php

namespace App\Services\PrmBusinessProfile;

use App\Enums\PrmBusinessProfile\PrmBusinessProfileStatus;
use App\Models\PrmBusinessProfile\PrmBusinessProfile;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Symfony\Component\HttpKernel\Exception\HttpException;

class PrmBusinessProfileService
{
    public function ensurePersonalVerification(User $user): void
    {
        $verification = $user->personalVerification;

        if (!$verification || !$verification->isVerified()) {
            throw new HttpException(
                403,
                'جهت دسترسی به پروفایل تجاری ابتدا باید فرآیند احراز هویت شخصی خود را تکمیل و تأییدیه دریافت کنید.'
            );
        }
    }

    public function getProfileOverview(User $user): array
    {
        $this->ensurePersonalVerification($user);

        $profile = PrmBusinessProfile::query()->where('user_id', $user->id)->first();

        return [
            'is_verified' => true,
            'has_profile' => $profile !== null,
            'default_prefill' => [
                'first_name_fa' => $profile ? $profile->first_name_fa : $user->first_name,
                'last_name_fa' => $profile ? $profile->last_name_fa : $user->last_name,
                'country_id' => $profile ? $profile->country_id : $user->country_id,
                'province_id' => $profile ? $profile->province_id : $user->province_id,
                'city_id' => $profile ? $profile->city_id : $user->city_id,
                'business_phone' => $profile ? $profile->business_phone : $user->mobile,
            ],
            'profile' => $profile,
        ];
    }

    public function submitProfile(
        User $user,
        array $data,
        ?UploadedFile $avatar = null,
        ?UploadedFile $commercialCard = null
    ): PrmBusinessProfile {
        $this->ensurePersonalVerification($user);

        $profile = PrmBusinessProfile::query()->firstOrNew(['user_id' => $user->id]);

        if ($avatar) {
            $avatarPath = $avatar->store('prm-business-profiles/avatars', 'public');
            $profile->avatar_path = $avatarPath;
        }

        if ($commercialCard) {
            $cardPath = $commercialCard->store('prm-business-profiles/documents', 'public');
            $profile->commercial_card_path = $cardPath;
        }

        $profile->first_name_fa = $data['first_name_fa'];
        $profile->last_name_fa = $data['last_name_fa'];
        $profile->first_name_en = $data['first_name_en'];
        $profile->last_name_en = $data['last_name_en'];
        $profile->headline = $data['headline'];
        $profile->country_id = $data['country_id'];
        $profile->province_id = $data['province_id'] ?? null;
        $profile->city_id = $data['city_id'] ?? null;
        $profile->business_phone = $data['business_phone'];
        $profile->linkedin_url = $data['linkedin_url'] ?? null;
        $profile->trade_bio = $data['trade_bio'];
        $profile->trade_roles = $data['trade_roles'];
        $profile->languages = $data['languages'] ?? [];
        $profile->target_industries = $data['target_industries'] ?? [];
        $profile->target_countries = $data['target_countries'] ?? [];
        $profile->experience_years = $data['experience_years'];
        $profile->incoterms_mastery = $data['incoterms_mastery'] ?? [];
        $profile->logistics_expertise = $data['logistics_expertise'] ?? [];
        $profile->commercial_card_number = $data['commercial_card_number'] ?? null;
        $profile->certifications = $data['certifications'] ?? [];
        $profile->can_provide_samples = (bool) ($data['can_provide_samples'] ?? false);
        $profile->can_arrange_inspection = (bool) ($data['can_arrange_inspection'] ?? false);
        $profile->track_record = $data['track_record'] ?? [];
        $profile->status = PrmBusinessProfileStatus::PENDING_REVIEW;
        $profile->submitted_at = now();
        $profile->rejection_reason = null;

        $profile->save();

        return $profile;
    }
}
