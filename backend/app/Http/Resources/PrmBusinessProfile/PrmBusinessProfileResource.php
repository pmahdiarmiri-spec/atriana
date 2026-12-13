<?php

namespace App\Http\Resources\PrmBusinessProfile;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

class PrmBusinessProfileResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'status' => $this->status->value,
            'avatar_url' => $this->avatar_path ? Storage::disk('public')->url($this->avatar_path) : null,
            'first_name_fa' => $this->first_name_fa,
            'last_name_fa' => $this->last_name_fa,
            'first_name_en' => $this->first_name_en,
            'last_name_en' => $this->last_name_en,
            'headline' => $this->headline,
            'country' => [
                'id' => $this->country?->id,
                'name_fa' => $this->country?->name_fa,
                'name_en' => $this->country?->name_en,
            ],
            'province' => [
                'id' => $this->province?->id,
                'name_fa' => $this->province?->name_fa,
            ],
            'city' => [
                'id' => $this->city?->id,
                'name_fa' => $this->city?->name_fa,
            ],
            'business_phone' => $this->business_phone,
            'linkedin_url' => $this->linkedin_url,
            'trade_bio' => $this->trade_bio,
            'languages' => $this->languages ?? [],
            'trade_roles' => $this->trade_roles ?? [],
            'target_industries' => $this->target_industries ?? [],
            'target_countries' => $this->target_countries ?? [],
            'experience_years' => (int) $this->experience_years,
            'incoterms_mastery' => $this->incoterms_mastery ?? [],
            'logistics_expertise' => $this->logistics_expertise ?? [],
            'commercial_card_number' => $this->commercial_card_number,
            'commercial_card_url' => $this->commercial_card_path ? Storage::disk('public')->url($this->commercial_card_path) : null,
            'certifications' => $this->certifications ?? [],
            'can_provide_samples' => (bool) $this->can_provide_samples,
            'can_arrange_inspection' => (bool) $this->can_arrange_inspection,
            'track_record' => $this->track_record ?? [],
            'rejection_reason' => $this->rejection_reason,
            'submitted_at' => $this->submitted_at?->toIso8601String(),
            'reviewed_at' => $this->reviewed_at?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
