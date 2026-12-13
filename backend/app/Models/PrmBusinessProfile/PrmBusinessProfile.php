<?php

namespace App\Models\PrmBusinessProfile;

use App\Enums\PrmBusinessProfile\PrmBusinessProfileStatus;
use App\Models\City;
use App\Models\Country;
use App\Models\Province;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PrmBusinessProfile extends Model
{
    use HasFactory;

    protected $table = 'prm_business_profiles';

    protected $fillable = [
        'user_id',
        'status',
        'avatar_path',
        'first_name_fa',
        'last_name_fa',
        'first_name_en',
        'last_name_en',
        'headline',
        'country_id',
        'province_id',
        'city_id',
        'languages',
        'business_phone',
        'linkedin_url',
        'trade_bio',
        'trade_roles',
        'target_industries',
        'target_countries',
        'experience_years',
        'incoterms_mastery',
        'logistics_expertise',
        'commercial_card_number',
        'commercial_card_path',
        'certifications',
        'can_provide_samples',
        'can_arrange_inspection',
        'track_record',
        'rejection_reason',
        'reviewed_by',
        'submitted_at',
        'reviewed_at',
    ];

    protected function casts(): array
    {
        return [
            'status' => PrmBusinessProfileStatus::class,
            'languages' => 'array',
            'trade_roles' => 'array',
            'target_industries' => 'array',
            'target_countries' => 'array',
            'incoterms_mastery' => 'array',
            'logistics_expertise' => 'array',
            'certifications' => 'array',
            'track_record' => 'array',
            'can_provide_samples' => 'boolean',
            'can_arrange_inspection' => 'boolean',
            'experience_years' => 'integer',
            'submitted_at' => 'datetime',
            'reviewed_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function country(): BelongsTo
    {
        return $this->belongsTo(Country::class);
    }

    public function province(): BelongsTo
    {
        return $this->belongsTo(Province::class);
    }

    public function city(): BelongsTo
    {
        return $this->belongsTo(City::class);
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }
}
