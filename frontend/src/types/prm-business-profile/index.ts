export type PrmBusinessProfileStatus = 'draft' | 'pending_review' | 'approved' | 'rejected';

export interface PrmBusinessProfileLanguage {
    code: string;
    fluency: string;
}

export interface PrmBusinessProfileCertification {
    title: string;
    issuer: string;
}

export interface PrmBusinessProfileTrackRecord {
    annual_tonnage?: string;
    deal_count_range?: string;
    max_deal_value_usd?: string;
}

export interface PrmBusinessProfileData {
    id: number;
    status: PrmBusinessProfileStatus;
    avatar_url: string | null;
    first_name_fa: string;
    last_name_fa: string;
    first_name_en: string;
    last_name_en: string;
    headline: string;
    country: {
        id: number;
        name_fa: string;
        name_en: string;
    };
    province?: {
        id: number;
        name_fa: string;
    };
    city?: {
        id: number;
        name_fa: string;
    };
    business_phone: string;
    linkedin_url?: string;
    trade_bio: string;
    languages: PrmBusinessProfileLanguage[];
    trade_roles: string[];
    target_industries: string[];
    target_countries: string[];
    experience_years: number;
    incoterms_mastery: string[];
    logistics_expertise: string[];
    commercial_card_number?: string;
    commercial_card_url?: string;
    certifications: PrmBusinessProfileCertification[];
    can_provide_samples: boolean;
    can_arrange_inspection: boolean;
    track_record: PrmBusinessProfileTrackRecord;
    rejection_reason?: string;
    submitted_at?: string;
    reviewed_at?: string;
}

export interface PrmBusinessProfileOverviewResponse {
    status: string;
    code: string;
    is_verified: boolean;
    has_profile: boolean;
    default_prefill: {
        first_name_fa?: string;
        last_name_fa?: string;
        country_id?: number;
        province_id?: number;
        city_id?: number;
        business_phone?: string;
    };
    profile: PrmBusinessProfileData | null;
}
