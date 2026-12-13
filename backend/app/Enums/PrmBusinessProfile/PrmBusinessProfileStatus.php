<?php

namespace App\Enums\PrmBusinessProfile;

enum PrmBusinessProfileStatus: string
{
    case DRAFT = 'draft';
    case PENDING_REVIEW = 'pending_review';
    case APPROVED = 'approved';
    case REJECTED = 'rejected';
}
