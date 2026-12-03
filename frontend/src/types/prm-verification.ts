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
        corporate: PrmFutureScopeVerificationData;
        organizational: PrmFutureScopeVerificationData;
    };
}
