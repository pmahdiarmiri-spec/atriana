<?php

namespace App\Http\Requests\PrmAdmin\Verification;

use App\Enums\PrmVerification\PrmVerificationStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PrmAdminReviewVerificationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'status' => [
                'required',
                'string',
                Rule::in([
                    PrmVerificationStatus::BASIC_VERIFIED->value,
                    PrmVerificationStatus::VIP_VERIFIED->value,
                    PrmVerificationStatus::REJECTED->value,
                ]),
            ],
            'rejection_reason' => [
                'required_if:status,' . PrmVerificationStatus::REJECTED->value,
                'nullable',
                'string',
                'max:1000',
            ],
            'admin_notes' => ['nullable', 'string', 'max:1000'],
        ];
    }

    public function messages(): array
    {
        return [
            'status.required' => 'انتخاب وضعیت بررسی الزامی است.',
            'status.in' => 'وضعیت انتخاب‌شده معتبر نیست.',
            'rejection_reason.required_if' => 'در صورت رد درخواست، وارد کردن دلیل رد الزامی است.',
        ];
    }
}
