import {
    PrmPersonalBusinessRole,
    PrmVerificationScope,
    PrmVerificationStatus,
} from "@/types/prm-verification";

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
