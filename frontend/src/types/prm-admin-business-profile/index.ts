import { PrmBusinessProfileData, PrmBusinessProfileStatus } from "@/types/prm-business-profile";
import { PrmPaginatedResponse } from "@/types/prm-admin";

export interface PrmAdminBusinessProfileListParams {
    status?: PrmBusinessProfileStatus;
    search?: string;
    per_page?: number;
    page?: number;
}

export type PrmAdminBusinessProfileListResponse = PrmPaginatedResponse<PrmBusinessProfileData>;

export interface PrmAdminReviewBusinessProfilePayload {
    status: PrmBusinessProfileStatus;
    rejection_reason?: string;
}
