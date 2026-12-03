<?php

namespace App\Models\PrmVerification;

use App\Enums\PrmVerification\PrmPersonalBusinessRole;
use App\Enums\PrmVerification\PrmVerificationScope;
use App\Enums\PrmVerification\PrmVerificationStatus;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PrmUserVerification extends Model
{
    use HasFactory;

    protected $table = 'prm_user_verifications';

    protected $fillable = [
        'user_id',
        'scope',
        'status',
        'business_role',
        'first_name',
        'last_name',
        'national_code',
        'birth_date',
        'postal_code',
        'address',
        'national_card_front_path',
        'rejection_reason',
        'admin_notes',
        'reviewed_by',
        'submitted_at',
        'reviewed_at',
        'vip_granted_at',
        'metadata',
    ];

    protected function casts(): array
    {
        return [
            'scope' => PrmVerificationScope::class,
            'status' => PrmVerificationStatus::class,
            'business_role' => PrmPersonalBusinessRole::class,
            'submitted_at' => 'datetime',
            'reviewed_at' => 'datetime',
            'vip_granted_at' => 'datetime',
            'metadata' => 'array',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    public function isVip(): bool
    {
        return $this->status === PrmVerificationStatus::VIP_VERIFIED;
    }

    public function isVerified(): bool
    {
        return in_array($this->status, [
            PrmVerificationStatus::BASIC_VERIFIED,
            PrmVerificationStatus::VIP_VERIFIED,
        ], true);
    }
}
