<?php

namespace App\Enums\PrmVerification;

enum PrmVerificationStatus: string
{
    case UNVERIFIED = 'unverified';
    case PENDING = 'pending';
    case BASIC_VERIFIED = 'basic_verified';
    case VIP_VERIFIED = 'vip_verified';
    case REJECTED = 'rejected';
}
