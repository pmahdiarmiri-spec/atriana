<?php

namespace App\Services\PrmVerification;

use App\Enums\PrmVerification\PrmVerificationScope;
use App\Enums\PrmVerification\PrmVerificationStatus;
use App\Models\PrmVerification\PrmUserVerification;
use App\Models\User;
use App\Services\PrmNotifications\Channels\PrmVerificationSmsNotificationService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Throwable;

class PrmVerificationService
{
    public function __construct(
        protected PrmShahkarService $shahkarService,
        protected PrmVerificationSmsNotificationService $smsNotificationService
    ) {
    }

    public function getOverview(User $user): array
    {
        $verifications = $user->verifications()->get()->keyBy(fn (PrmUserVerification $item) => $item->scope->value);

        $personal = $verifications->get(PrmVerificationScope::PERSONAL->value);
        $corporate = $verifications->get(PrmVerificationScope::CORPORATE->value);
        $organizational = $verifications->get(PrmVerificationScope::ORGANIZATIONAL->value);

        $personalStatus = $personal?->status ?? PrmVerificationStatus::UNVERIFIED;
        $corporateStatus = $corporate?->status ?? PrmVerificationStatus::UNVERIFIED;

        $corporateDocs = is_array($corporate?->metadata['documents'] ?? null)
            ? $corporate->metadata['documents']
            : [];

        $gazettePath = $corporateDocs['official_gazette_path'] ?? null;
        $changesPath = $corporateDocs['latest_changes_path'] ?? null;
        $introPath = $corporateDocs['intro_letter_path'] ?? null;

        return [
            'overall_status' => $personalStatus->value,
            'is_vip' => $personalStatus === PrmVerificationStatus::VIP_VERIFIED
                || $corporateStatus === PrmVerificationStatus::VIP_VERIFIED,
            'mobile' => $user->mobile,
            'mobile_verified' => filled($user->mobile) && filled($user->mobile_verified_at),
            'scopes' => [
                'personal' => [
                    'scope' => PrmVerificationScope::PERSONAL->value,
                    'status' => $personalStatus->value,
                    'is_vip' => $personalStatus === PrmVerificationStatus::VIP_VERIFIED,
                    'first_name' => $personal?->first_name ?? $user->first_name,
                    'last_name' => $personal?->last_name ?? $user->last_name,
                    'national_code' => $personal?->national_code,
                    'business_role' => $personal?->business_role?->value,
                    'birth_date' => $personal?->birth_date,
                    'postal_code' => $personal?->postal_code,
                    'address' => $personal?->address,
                    'has_national_card_front' => filled($personal?->national_card_front_path),
                    'national_card_front_url' => $personal?->national_card_front_path
                        ? Storage::disk('public')->url($personal->national_card_front_path)
                        : null,
                    'rejection_reason' => $personal?->rejection_reason,
                    'submitted_at' => $personal?->submitted_at?->toIso8601String(),
                    'reviewed_at' => $personal?->reviewed_at?->toIso8601String(),
                ],
                'corporate' => [
                    'scope' => PrmVerificationScope::CORPORATE->value,
                    'status' => $corporateStatus->value,
                    'is_vip' => $corporateStatus === PrmVerificationStatus::VIP_VERIFIED,
                    'is_available' => true,
                    'business_role' => $corporate?->business_role?->value,
                    'first_name' => $corporate?->first_name,
                    'last_name' => $corporate?->last_name,
                    'national_code' => $corporate?->national_code,
                    'postal_code' => $corporate?->postal_code,
                    'address' => $corporate?->address,
                    'rejection_reason' => $corporate?->rejection_reason,
                    'submitted_at' => $corporate?->submitted_at?->toIso8601String(),
                    'reviewed_at' => $corporate?->reviewed_at?->toIso8601String(),
                    'metadata' => $corporate?->metadata,
                    'documents' => [
                        'official_gazette_url' => filled($gazettePath)
                            ? Storage::disk('public')->url($gazettePath)
                            : null,
                        'latest_changes_url' => filled($changesPath)
                            ? Storage::disk('public')->url($changesPath)
                            : null,
                        'intro_letter_url' => filled($introPath)
                            ? Storage::disk('public')->url($introPath)
                            : null,
                    ],
                ],
                'organizational' => [
                    'scope' => PrmVerificationScope::ORGANIZATIONAL->value,
                    'status' => ($organizational?->status ?? PrmVerificationStatus::UNVERIFIED)->value,
                    'is_available' => false,
                ],
            ],
        ];
    }

    public function submitPersonal(User $user, array $data, ?UploadedFile $nationalCardFront = null): PrmUserVerification
    {
        if (blank($user->mobile) || blank($user->mobile_verified_at)) {
            throw ValidationException::withMessages([
                'mobile' => ['ابتدا باید شماره موبایل خود را ثبت و با کد تایید ۵ رقمی احراز هویت کنید.'],
            ]);
        }

        try {
            $isMatched = $this->shahkarService->verify(
                nationalCode: $data['national_code'],
                mobile: $user->mobile,
                isCompany: false
            );
        } catch (Throwable $exception) {
            throw ValidationException::withMessages([
                'national_code' => [$exception->getMessage()],
            ]);
        }

        if (! $isMatched) {
            throw ValidationException::withMessages([
                'national_code' => ['کد ملی وارد شده با شماره موبایل ثبتشده مطابقت ندارد. شماره موبایل حتماً باید به نام صاحب کد ملی باشد.'],
            ]);
        }

        $verification = DB::transaction(function () use ($user, $data, $nationalCardFront) {
            $verification = PrmUserVerification::query()->firstOrNew([
                'user_id' => $user->id,
                'scope' => PrmVerificationScope::PERSONAL->value,
            ]);

            if (
                $verification->exists &&
                in_array($verification->status, [
                    PrmVerificationStatus::PENDING,
                    PrmVerificationStatus::BASIC_VERIFIED,
                    PrmVerificationStatus::VIP_VERIFIED,
                ], true)
            ) {
                abort(422, 'درخواست احراز هویت شما پیشتر ثبت شده است و در این وضعیت امکان ویرایش وجود ندارد.');
            }

            $cardPath = $verification->national_card_front_path;

            if ($nationalCardFront !== null) {
                if (filled($cardPath) && Storage::disk('public')->exists($cardPath)) {
                    Storage::disk('public')->delete($cardPath);
                }

                $cardPath = $nationalCardFront->store('prm-verifications/national-cards', 'public');
            }

            if (blank($cardPath)) {
                abort(422, 'آپلود تصویر روی کارت ملی الزامی است.');
            }

            $verification->fill([
                'status' => PrmVerificationStatus::PENDING,
                'business_role' => $data['business_role'],
                'first_name' => $data['first_name'],
                'last_name' => $data['last_name'],
                'national_code' => $data['national_code'],
                'birth_date' => $data['birth_date'],
                'postal_code' => $data['postal_code'] ?? null,
                'address' => $data['address'] ?? null,
                'national_card_front_path' => $cardPath,
                'rejection_reason' => null,
                'submitted_at' => now(),
            ]);

            $verification->save();

            $userUpdates = [];
            if (blank($user->first_name)) {
                $userUpdates['first_name'] = $data['first_name'];
            }
            if (blank($user->last_name)) {
                $userUpdates['last_name'] = $data['last_name'];
            }
            if (blank($user->name)) {
                $userUpdates['name'] = trim($data['first_name'] . ' ' . $data['last_name']);
            }
            if (! empty($userUpdates)) {
                $user->update($userUpdates);
            }

            return $verification->fresh();
        });

        try {
            $this->smsNotificationService->sendStatusUpdate(
                mobile: $user->mobile,
                status: PrmVerificationStatus::PENDING,
                context: [
                    'full_name' => trim($data['first_name'] . ' ' . $data['last_name']),
                    'scope_label' => 'شخصی',
                ]
            );
        } catch (Throwable) {
        }

        return $verification;
    }
}
