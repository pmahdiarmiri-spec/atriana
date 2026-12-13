<?php

namespace App\Http\Requests\PrmAdmin\BusinessProfiles;

use App\Enums\PrmBusinessProfile\PrmBusinessProfileStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PrmAdminReviewBusinessProfileRequest extends FormRequest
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
                    PrmBusinessProfileStatus::APPROVED->value,
                    PrmBusinessProfileStatus::REJECTED->value,
                ]),
            ],
            'rejection_reason' => [
                'required_if:status,' . PrmBusinessProfileStatus::REJECTED->value,
                'nullable',
                'string',
                'max:1000',
            ],
        ];
    }
}
