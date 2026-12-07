<?php

namespace App\Http\Requests\PrmVerification\Corporate;

use App\Enums\PrmVerification\PrmPersonalBusinessRole;
use App\Rules\PrmVerification\PrmIranianCompanyNationalIdRule;
use App\Rules\PrmVerification\PrmIranianNationalCodeRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PrmSubmitCorporateVerificationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'national_id' => ['required', 'string', 'size:11', new PrmIranianCompanyNationalIdRule()],
            'company_name' => ['required', 'string', 'min:2', 'max:200'],
            'company_type' => ['nullable', 'string', 'max:120'],
            'register_number' => ['required', 'string', 'max:50'],
            'register_date' => ['nullable', 'string', 'max:30'],
            'economic_code' => ['required', 'string', 'regex:/^\d{12}$/'],
            'business_role' => ['required', 'string', Rule::enum(PrmPersonalBusinessRole::class)],
            'province' => ['required', 'string', 'max:100'],
            'city' => ['required', 'string', 'max:100'],
            'postal_code' => ['required', 'string', 'regex:/^\d{10}$/'],
            'address' => ['required', 'string', 'max:500'],
            'company_phone' => ['required', 'string', 'max:20'],
            'company_email' => ['required', 'email', 'max:150'],
            'website' => ['nullable', 'url', 'max:200'],
            'ceo_first_name' => ['required', 'string', 'min:2', 'max:100'],
            'ceo_last_name' => ['required', 'string', 'min:2', 'max:100'],
            'ceo_national_code' => ['required', 'string', 'size:10', new PrmIranianNationalCodeRule()],
            'ceo_mobile' => ['required', 'string', 'regex:/^09\d{9}$/'],
            'has_representative' => ['nullable', 'boolean'],
            'rep_first_name' => ['required_if:has_representative,true,1', 'nullable', 'string', 'min:2', 'max:100'],
            'rep_last_name' => ['required_if:has_representative,true,1', 'nullable', 'string', 'min:2', 'max:100'],
            'rep_national_code' => ['required_if:has_representative,true,1', 'nullable', 'string', 'size:10', new PrmIranianNationalCodeRule()],
            'rep_mobile' => ['required_if:has_representative,true,1', 'nullable', 'string', 'regex:/^09\d{9}$/'],
            'rep_position' => ['required_if:has_representative,true,1', 'nullable', 'string', 'max:120'],
            'vip_requested' => ['nullable', 'boolean'],
            'official_gazette_file' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png,webp', 'max:10240'],
            'latest_changes_file' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png,webp', 'max:10240'],
            'intro_letter_file' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png,webp', 'max:10240'],
        ];
    }

    public function messages(): array
    {
        return [
            'national_id.required' => 'وارد کردن شناسه ملی شرکت الزامی است.',
            'company_name.required' => 'وارد کردن نام شرکت الزامی است.',
            'register_number.required' => 'وارد کردن شماره ثبت الزامی است.',
            'economic_code.required' => 'وارد کردن کد اقتصادی الزامی است.',
            'economic_code.regex' => 'کد اقتصادی باید ۱۲ رقم عددی باشد.',
            'postal_code.regex' => 'کد پستی باید ۱۰ رقم عددی باشد.',
            'ceo_mobile.regex' => 'شماره موبایل مدیرعامل باید ۱۱ رقم و با 09 شروع شود.',
            'rep_mobile.regex' => 'شماره موبایل نماینده باید ۱۱ رقم و با 09 شروع شود.',
            'rep_first_name.required_if' => 'نام نماینده الزامی است.',
            'rep_last_name.required_if' => 'نام خانوادگی نماینده الزامی است.',
            'rep_national_code.required_if' => 'کد ملی نماینده الزامی است.',
            'rep_mobile.required_if' => 'موبایل نماینده الزامی است.',
        ];
    }
}
