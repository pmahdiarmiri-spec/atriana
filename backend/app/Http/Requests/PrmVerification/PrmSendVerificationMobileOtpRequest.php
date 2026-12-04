<?php

namespace App\Http\Requests\PrmVerification;

use Illuminate\Foundation\Http\FormRequest;

class PrmSendVerificationMobileOtpRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'mobile' => ['required', 'string', 'regex:/^09\d{9}$/'],
        ];
    }

    public function messages(): array
    {
        return [
            'mobile.required' => 'وارد کردن شماره موبایل الزامی است.',
            'mobile.regex' => 'شماره موبایل باید ۱۱ رقم و با 09 شروع شود.',
        ];
    }
}
