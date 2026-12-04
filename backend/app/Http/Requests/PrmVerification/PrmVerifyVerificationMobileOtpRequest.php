<?php

namespace App\Http\Requests\PrmVerification;

use Illuminate\Foundation\Http\FormRequest;

class PrmVerifyVerificationMobileOtpRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'mobile' => ['required', 'string', 'regex:/^09\d{9}$/'],
            'code' => ['required', 'string', 'size:5', 'regex:/^\d{5}$/'],
        ];
    }

    public function messages(): array
    {
        return [
            'mobile.required' => 'وارد کردن شماره موبایل الزامی است.',
            'mobile.regex' => 'شماره موبایل باید ۱۱ رقم و با 09 شروع شود.',
            'code.required' => 'وارد کردن کد تایید ۵ رقمی الزامی است.',
            'code.size' => 'کد تایید احراز هویت باید دقیقاً ۵ رقم باشد.',
            'code.regex' => 'کد تایید باید فقط شامل اعداد باشد.',
        ];
    }
}
