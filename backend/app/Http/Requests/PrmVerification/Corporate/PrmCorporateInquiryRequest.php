<?php

namespace App\Http\Requests\PrmVerification\Corporate;

use App\Rules\PrmVerification\PrmIranianCompanyNationalIdRule;
use Illuminate\Foundation\Http\FormRequest;

class PrmCorporateInquiryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'national_id' => ['required', 'string', 'size:11', new PrmIranianCompanyNationalIdRule()],
        ];
    }

    public function messages(): array
    {
        return [
            'national_id.required' => 'وارد کردن شناسه ملی شرکت الزامی است.',
            'national_id.size' => 'شناسه ملی شرکت باید دقیقاً ۱۱ رقم باشد.',
        ];
    }
}
