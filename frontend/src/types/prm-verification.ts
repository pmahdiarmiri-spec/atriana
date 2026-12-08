export type PrmVerificationScope = "personal" | "corporate" | "organizational";

export type PrmVerificationStatus =
    | "unverified"
    | "pending"
    | "basic_verified"
    | "vip_verified"
    | "rejected";

export type PrmPersonalBusinessRole =
    | "broker"
    | "intermediary"
    | "exporter"
    | "importer"
    | "merchant"
    | "customs_clearance"
    | "manufacturer"
    | "sales_agent"
    | "logistics_agent";

export interface PrmPersonalVerificationData {
    scope: "personal";
    status: PrmVerificationStatus;
    is_vip: boolean;
    first_name: string | null;
    last_name: string | null;
    national_code: string | null;
    business_role: PrmPersonalBusinessRole | null;
    birth_date: string | null;
    postal_code: string | null;
    address: string | null;
    has_national_card_front: boolean;
    national_card_front_url: string | null;
    rejection_reason: string | null;
    submitted_at: string | null;
    reviewed_at: string | null;
}

export interface PrmCorporateVerificationMetadata {
    company_name?: string;
    company_type?: string | null;
    national_id?: string;
    register_number?: string;
    register_date?: string | null;
    economic_code?: string;
    province?: string;
    city?: string;
    company_phone?: string;
    company_email?: string;
    website?: string | null;
    ceo?: {
        first_name?: string;
        last_name?: string;
        national_code?: string;
        mobile?: string;
    };
    has_representative?: boolean;
    representative_user_id?: number;
    representative?: {
        first_name?: string | null;
        last_name?: string | null;
        national_code?: string | null;
        mobile?: string | null;
        position?: string | null;
    } | null;
    documents?: {
        official_gazette_path?: string | null;
        latest_changes_path?: string | null;
        intro_letter_path?: string | null;
    };
    vip_requested?: boolean;
}

export interface PrmCorporateVerificationData {
    scope: "corporate";
    status: PrmVerificationStatus;
    is_vip: boolean;
    is_available: boolean;
    business_role: PrmPersonalBusinessRole | null;
    first_name: string | null;
    last_name: string | null;
    national_code: string | null;
    postal_code: string | null;
    address: string | null;
    rejection_reason: string | null;
    submitted_at: string | null;
    reviewed_at: string | null;
    metadata: PrmCorporateVerificationMetadata | null;
    documents?: {
        official_gazette_url?: string | null;
        latest_changes_url?: string | null;
        intro_letter_url?: string | null;
    };
}

export interface PrmFutureScopeVerificationData {
    scope: "corporate" | "organizational";
    status: PrmVerificationStatus;
    is_available: boolean;
}

export interface PrmVerificationOverview {
    overall_status: PrmVerificationStatus;
    is_vip: boolean;
    scopes: {
        personal: PrmPersonalVerificationData;
        corporate: PrmCorporateVerificationData;
        organizational: PrmFutureScopeVerificationData;
    };
}
