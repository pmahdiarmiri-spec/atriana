<?php

namespace App\Enums\PrmVerification;

enum PrmVerificationScope: string
{
    case PERSONAL = 'personal';
    case CORPORATE = 'corporate';
    case ORGANIZATIONAL = 'organizational';
}
