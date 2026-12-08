import {
    PrmPersonalBusinessRole,
    PrmVerificationScope,
    PrmVerificationStatus,
} from "@/types/prm-verification";

export interface PrmAdminCorporateMetadata {
    company_name: string;
    company_type: string | null;
    national_id: string;
    register_number: string;
    register_date: string | null;
    economic_code: string;
    province: string;
    city: string;
    company_phone: string;
    company_email: string;
    website: string | null;
    ceo: {
        first_name: string;
        last_name: string;
        national_code: string;
        mobile: string;
    };
    has_representative: boolean;
    representative_user_id: number | null;
    representative: {
        first_name: string | null;
        last_name: string | null;
        national_code: string | null;
        mobile: string | null;
        position: string | null;
    } | null;
    documents: {
        official_gazette_url: string | null;
        latest_changes_url: string | null;
        intro_letter_url: string | null;
    };
    vip_requested: boolean;
}

export interface PrmAdminVerificationItem {
    id: number;
    user_id: number;
    scope: PrmVerificationScope;
    status: PrmVerificationStatus;
    is_vip: boolean;
    business_role: PrmPersonalBusinessRole | null;
    first_name: string | null;
    last_name: string | null;
    national_code: string | null;
    birth_date: string | null;
    postal_code: string | null;
    address: string | null;
    national_card_front_url: string | null;
    metadata: PrmAdminCorporateMetadata | null;
    rejection_reason: string | null;
    admin_notes: string | null;
    submitted_at: string | null;
    reviewed_at: string | null;
    vip_granted_at: string | null;
    user: {
        id: number;
        name: string | null;
        email: string | null;
        mobile: string | null;
    } | null;
    reviewer: {
        id: number;
        name: string | null;
        email: string | null;
    } | null;
}

export type PrmAdminReviewDecision =
    | "basic_verified"
    | "vip_verified"
    | "rejected";
