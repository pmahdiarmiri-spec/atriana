import { api } from '@/lib/api';
import {
    PrmAdminBusinessProfileListParams,
    PrmAdminBusinessProfileListResponse,
    PrmAdminReviewBusinessProfilePayload,
} from '@/types/prm-admin-business-profile';
import { PrmBusinessProfileData } from '@/types/prm-business-profile';

export async function prmGetAdminBusinessProfiles(
    token: string,
    params: PrmAdminBusinessProfileListParams = {}
): Promise<PrmAdminBusinessProfileListResponse['data']> {
    const authToken = token || (typeof window !== 'undefined' ? window.localStorage.getItem('prm_admin_token') || '' : '');
    const response = await api.get<PrmAdminBusinessProfileListResponse>('/v1/admin/business-profiles', {
        headers: {
            Authorization: `Bearer ${authToken}`,
        },
        params,
    });
    return response.data.data;
}

export async function prmGetAdminBusinessProfile(
    token: string,
    id: number | string
): Promise<PrmBusinessProfileData> {
    const authToken = token || (typeof window !== 'undefined' ? window.localStorage.getItem('prm_admin_token') || '' : '');
    const response = await api.get<{ status: string; profile: PrmBusinessProfileData }>(
        `/v1/admin/business-profiles/${id}`,
        {
            headers: {
                Authorization: `Bearer ${authToken}`,
            },
        }
    );
    return response.data.profile;
}

export async function prmReviewAdminBusinessProfile(
    token: string,
    id: number | string,
    payload: PrmAdminReviewBusinessProfilePayload
): Promise<PrmBusinessProfileData> {
    const authToken = token || (typeof window !== 'undefined' ? window.localStorage.getItem('prm_admin_token') || '' : '');
    const response = await api.post<{ status: string; profile: PrmBusinessProfileData }>(
        `/v1/admin/business-profiles/${id}/review`,
        payload,
        {
            headers: {
                Authorization: `Bearer ${authToken}`,
            },
        }
    );
    return response.data.profile;
}
