<?php

namespace App\Services\PrmVerification\Corporate;

use App\Enums\PrmVerification\PrmVerificationScope;
use App\Enums\PrmVerification\PrmVerificationStatus;
use App\Models\PrmVerification\PrmUserVerification;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use RuntimeException;

class PrmCorporateVerificationService
{
    public function submitCorporate(
        User $user,
        array $data,
        ?UploadedFile $officialGazetteFile = null,
        ?UploadedFile $latestChangesFile = null,
        ?UploadedFile $introLetterFile = null
    ): PrmUserVerification {
        return DB::transaction(function () use (
            $user,
            $data,
            $officialGazetteFile,
            $latestChangesFile,
            $introLetterFile
        ) {
            $existing = PrmUserVerification::where('user_id', $user->id)
                ->where('scope', PrmVerificationScope::CORPORATE->value)
                ->first();

            if (
                $existing &&
                in_array($existing->status, [
                    PrmVerificationStatus::PENDING,
                    PrmVerificationStatus::BASIC_VERIFIED,
                    PrmVerificationStatus::VIP_VERIFIED,
                ], true)
            ) {
                throw new RuntimeException('درخواست احراز هویت شرکتی شما قبلاً ثبت شده و تا زمان بررسی یا رد شدن، امکان ویرایش اطلاعات وجود ندارد.');
            }

            $representativeUserId = $user->id;
            $hasDifferentRepresentative = filter_var($data['has_representative'] ?? false, FILTER_VALIDATE_BOOLEAN);

            if ($hasDifferentRepresentative && !empty($data['rep_mobile'])) {
                $representative = User::firstOrCreate(
                    ['mobile' => $data['rep_mobile']],
                    [
                        'first_name' => $data['rep_first_name'],
                        'last_name' => $data['rep_last_name'],
                        'name' => trim($data['rep_first_name'] . ' ' . $data['rep_last_name']),
                        'is_active' => true,
                        'password' => Hash::make(Str::random(24)),
                    ]
                );

                $representativeUserId = $representative->id;
            }

            $gazettePath = $officialGazetteFile?->store('prm_verifications/corporate/gazette', 'public');
            $changesPath = $latestChangesFile?->store('prm_verifications/corporate/changes', 'public');
            $introPath = $introLetterFile?->store('prm_verifications/corporate/intro', 'public');

            $metadata = [
                'company_name' => $data['company_name'],
                'company_type' => $data['company_type'] ?? null,
                'national_id' => $data['national_id'],
                'register_number' => $data['register_number'],
                'register_date' => $data['register_date'] ?? null,
                'economic_code' => $data['economic_code'],
                'province' => $data['province'],
                'city' => $data['city'],
                'company_phone' => $data['company_phone'],
                'company_email' => $data['company_email'],
                'website' => $data['website'] ?? null,
                'ceo' => [
                    'first_name' => $data['ceo_first_name'],
                    'last_name' => $data['ceo_last_name'],
                    'national_code' => $data['ceo_national_code'],
                    'mobile' => $data['ceo_mobile'],
                ],
                'has_representative' => $hasDifferentRepresentative,
                'representative_user_id' => $representativeUserId,
                'representative' => $hasDifferentRepresentative ? [
                    'first_name' => $data['rep_first_name'] ?? null,
                    'last_name' => $data['rep_last_name'] ?? null,
                    'national_code' => $data['rep_national_code'] ?? null,
                    'mobile' => $data['rep_mobile'] ?? null,
                    'position' => $data['rep_position'] ?? null,
                ] : null,
                'documents' => [
                    'official_gazette_path' => $gazettePath ?? ($existing?->metadata['documents']['official_gazette_path'] ?? null),
                    'latest_changes_path' => $changesPath ?? ($existing?->metadata['documents']['latest_changes_path'] ?? null),
                    'intro_letter_path' => $introPath ?? ($existing?->metadata['documents']['intro_letter_path'] ?? null),
                ],
                'vip_requested' => filter_var($data['vip_requested'] ?? false, FILTER_VALIDATE_BOOLEAN),
            ];

            return PrmUserVerification::updateOrCreate(
                [
                    'user_id' => $user->id,
                    'scope' => PrmVerificationScope::CORPORATE->value,
                ],
                [
                    'status' => PrmVerificationStatus::PENDING,
                    'business_role' => $data['business_role'],
                    'first_name' => $data['ceo_first_name'],
                    'last_name' => $data['ceo_last_name'],
                    'national_code' => $data['ceo_national_code'],
                    'postal_code' => $data['postal_code'],
                    'address' => $data['address'],
                    'rejection_reason' => null,
                    'submitted_at' => now(),
                    'metadata' => $metadata,
                ]
            );
        });
    }
}
