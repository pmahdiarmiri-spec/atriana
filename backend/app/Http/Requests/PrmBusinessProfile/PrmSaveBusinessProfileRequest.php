<?php

namespace App\Http\Requests\PrmBusinessProfile;

use Illuminate\Foundation\Http\FormRequest;

class PrmSaveBusinessProfileRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'first_name_fa' => ['required', 'string', 'max:100'],
            'last_name_fa' => ['required', 'string', 'max:100'],
            'first_name_en' => ['required', 'string', 'max:100', 'regex:/^[a-zA-Z\s]+$/'],
            'last_name_en' => ['required', 'string', 'max:100', 'regex:/^[a-zA-Z\s]+$/'],
            'headline' => ['required', 'string', 'max:80'],
            'country_id' => ['required', 'integer', 'exists:countries,id'],
            'province_id' => ['nullable', 'integer', 'exists:provinces,id'],
            'city_id' => ['nullable', 'integer', 'exists:cities,id'],
            'business_phone' => ['required', 'string', 'max:30'],
            'linkedin_url' => ['nullable', 'url', 'max:255'],
            'trade_bio' => ['required', 'string', 'max:3000'],
            'avatar' => ['nullable', 'file', 'image', 'mimes:jpeg,png,webp,jpg', 'max:3072'],
            'commercial_card' => ['nullable', 'file', 'mimes:jpeg,png,webp,pdf', 'max:5120'],
            'commercial_card_number' => ['nullable', 'string', 'max:60'],
            'experience_years' => ['required', 'integer', 'min:0', 'max:80'],
            'can_provide_samples' => ['required', 'boolean'],
            'can_arrange_inspection' => ['required', 'boolean'],
            'trade_roles' => ['required', 'array', 'min:1'],
            'trade_roles.*' => ['string', 'max:100'],
            'languages' => ['nullable', 'array'],
            'languages.*.code' => ['required_with:languages', 'string', 'max:10'],
            'languages.*.fluency' => ['required_with:languages', 'string', 'max:50'],
            'target_industries' => ['nullable', 'array'],
            'target_industries.*' => ['string', 'max:120'],
            'target_countries' => ['nullable', 'array'],
            'target_countries.*' => ['string', 'max:100'],
            'incoterms_mastery' => ['nullable', 'array'],
            'incoterms_mastery.*' => ['string', 'max:20'],
            'logistics_expertise' => ['nullable', 'array'],
            'logistics_expertise.*' => ['string', 'max:50'],
            'certifications' => ['nullable', 'array'],
            'certifications.*.title' => ['required_with:certifications', 'string', 'max:150'],
            'certifications.*.issuer' => ['required_with:certifications', 'string', 'max:150'],
            'track_record' => ['nullable', 'array'],
            'track_record.annual_tonnage' => ['nullable', 'string', 'max:100'],
            'track_record.deal_count_range' => ['nullable', 'string', 'max:100'],
            'track_record.max_deal_value_usd' => ['nullable', 'string', 'max:100'],
        ];
    }
}
