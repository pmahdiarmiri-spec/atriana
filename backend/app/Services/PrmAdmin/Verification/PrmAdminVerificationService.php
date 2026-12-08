<?php

namespace App\Services\PrmAdmin\Verification;

use App\Enums\PrmVerification\PrmVerificationScope;
use App\Enums\PrmVerification\PrmVerificationStatus;
use App\Models\PrmAdminAuditLog;
use App\Models\PrmVerification\PrmUserVerification;
use App\Models\User;
use App\Services\PrmNotifications\Channels\PrmVerificationSmsNotificationService;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Throwable;

class PrmAdminVerificationService
{
    public function __construct(
        protected PrmVerificationSmsNotificationService $verificationSmsService
    ) {
    }

    public function list(array $filters): LengthAwarePaginator
    {
        $query = PrmUserVerification::query()
            ->with(['user:id,name,first_name,last_name,email,mobile', 'reviewer:id,name,email'])
            ->latest('submitted_at');

        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (!empty($filters['scope'])) {
            $query->where('scope', $filters['scope']);
        }

        if (!empty($filters['search'])) {
            $search = trim((string) $filters['search']);
            $query->where(function ($q) use ($search) {
                $q->where('first_name', 'like', "%{$search}%")
                    ->orWhere('last_name', 'like', "%{$search}%")
                    ->orWhere('national_code', 'like', "%{$search}%")
                    ->orWhere('metadata->company_name', 'like', "%{$search}%")
                    ->orWhere('metadata->national_id', 'like', "%{$search}%")
                    ->orWhereHas('user', function ($uq) use ($search) {
                        $uq->where('mobile', 'like', "%{$search}%")
                            ->orWhere('email', 'like', "%{$search}%");
                    });
            });
        }

        $paginator = $query->paginate((int) ($filters['per_page'] ?? 15));

        $paginator->getCollection()->transform(function (PrmUserVerification $item) {
            return $this->formatVerification($item);
        });

        return $paginator;
    }

    public function show(PrmUserVerification $verification): array
    {
        $verification->load(['user:id,name,first_name,last_name,email,mobile', 'reviewer:id,name,email']);

        return $this->formatVerification($verification);
    }

    public function review(
        PrmUserVerification $verification,
        User $admin,
        array $data,
        ?string $ipAddress = null,
        ?string $userAgent = null
    ): array {
        $newStatus = PrmVerificationStatus::from($data['status']);

        $result = DB::transaction(function () use ($verification, $admin, $data, $newStatus, $ipAddress, $userAgent) {
            $previousStatus = $verification->status->value;

            $verification->status = $newStatus;
            $verification->reviewed_by = $admin->id;
            $verification->reviewed_at = now();
            $verification->admin_notes = $data['admin_notes'] ?? $verification->admin_notes;

            if ($newStatus === PrmVerificationStatus::REJECTED) {
                $verification->rejection_reason = $data['rejection_reason'] ?? null;
                $verification->vip_granted_at = null;
            } elseif ($newStatus === PrmVerificationStatus::VIP_VERIFIED) {
                $verification->rejection_reason = null;
                $verification->vip_granted_at = $verification->vip_granted_at ?? now();
            } else {
                $verification->rejection_reason = null;
                $verification->vip_granted_at = null;
            }

            $verification->save();

            PrmAdminAuditLog::query()->create([
                'user_id' => $admin->id,
                'action' => 'verification_reviewed',
                'target_type' => PrmUserVerification::class,
                'target_id' => $verification->id,
                'payload' => [
                    'verification_user_id' => $verification->user_id,
                    'scope' => $verification->scope->value,
                    'previous_status' => $previousStatus,
                    'new_status' => $newStatus->value,
                    'rejection_reason' => $verification->rejection_reason,
                ],
                'ip_address' => $ipAddress,
                'user_agent' => $userAgent,
            ]);

            $verification->load(['user:id,name,first_name,last_name,email,mobile', 'reviewer:id,name,email']);

            return $verification;
        });

        $mobile = $result->user?->mobile;
        if (filled($mobile)) {
            try {
                $this->verificationSmsService->sendStatusUpdate((string) $mobile, $newStatus);
            } catch (Throwable) {
            }
        }

        return $this->formatVerification($result);
    }

    protected function formatVerification(PrmUserVerification $item): array
    {
        $metadata = $item->metadata;

        if ($item->scope === PrmVerificationScope::CORPORATE && is_array($metadata)) {
            $documents = $metadata['documents'] ?? [];
            $metadata['documents'] = [
                'official_gazette_url' => !empty($documents['official_gazette_path'])
                    ? Storage::disk('public')->url($documents['official_gazette_path'])
                    : null,
                'latest_changes_url' => !empty($documents['latest_changes_path'])
                    ? Storage::disk('public')->url($documents['latest_changes_path'])
                    : null,
                'intro_letter_url' => !empty($documents['intro_letter_path'])
                    ? Storage::disk('public')->url($documents['intro_letter_path'])
                    : null,
            ];
        }

        return [
            'id' => $item->id,
            'user_id' => $item->user_id,
            'scope' => $item->scope->value,
            'status' => $item->status->value,
            'is_vip' => $item->status === PrmVerificationStatus::VIP_VERIFIED,
            'business_role' => $item->business_role?->value,
            'first_name' => $item->first_name,
            'last_name' => $item->last_name,
            'national_code' => $item->national_code,
            'birth_date' => $item->birth_date,
            'postal_code' => $item->postal_code,
            'address' => $item->address,
            'national_card_front_url' => $item->national_card_front_path
                ? Storage::disk('public')->url($item->national_card_front_path)
                : null,
            'metadata' => $metadata,
            'rejection_reason' => $item->rejection_reason,
            'admin_notes' => $item->admin_notes,
            'submitted_at' => $item->submitted_at?->toIso8601String(),
            'reviewed_at' => $item->reviewed_at?->toIso8601String(),
            'vip_granted_at' => $item->vip_granted_at?->toIso8601String(),
            'user' => $item->user ? [
                'id' => $item->user->id,
                'name' => $item->user->name,
                'email' => $item->user->email,
                'mobile' => $item->user->mobile,
            ] : null,
            'reviewer' => $item->reviewer ? [
                'id' => $item->reviewer->id,
                'name' => $item->reviewer->name,
                'email' => $item->reviewer->email,
            ] : null,
        ];
    }
}
