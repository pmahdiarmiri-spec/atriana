<?php

namespace App\Http\Requests\PrmVerification;

use App\Enums\PrmVerification\PrmPersonalBusinessRole;
use App\Rules\PrmVerification\PrmIranianNationalCodeRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PrmSubmitPersonalVerificationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'first_name' => ['required', 'string', 'min:2', 'max:100'],
            'last_name' => ['required', 'string', 'min:2', 'max:100'],
            'national_code' => ['required', 'string', 'size:10', new PrmIranianNationalCodeRule()],
            'business_role' => ['required', 'string', Rule::enum(PrmPersonalBusinessRole::class)],
            'birth_date' => ['required', 'string', 'max:20'],
            'postal_code' => ['nullable', 'string', 'regex:/^\d{10}$/'],
            'address' => ['nullable', 'string', 'max:500'],
            'national_card_front' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ];
    }

    public function messages(): array
    {
        return [
            'first_name.required' => 'وارد کردن نام الزامی است.',
            'last_name.required' => 'وارد کردن نام خانوادگی الزامی است.',
            'national_code.required' => 'وارد کردن کد ملی الزامی است.',
            'national_code.size' => 'کد ملی باید دقیقاً ۱۰ رقم باشد.',
            'business_role.required' => 'انتخاب نقش تجاری الزامی است.',
            'birth_date.required' => 'وارد کردن تاریخ تولد الزامی است.',
            'postal_code.regex' => 'کد پستی باید ۱۰ رقم عددی باشد.',
            'national_card_front.image' => 'فایل تصویر کارت ملی باید فرمت عکس معتبر داشته باشد.',
            'national_card_front.max' => 'حجم تصویر کارت ملی نباید بیشتر از ۵ مگابایت باشد.',
        ];
    }
}
