import { api } from '@/lib/api';
import { PrmBusinessProfileOverviewResponse, PrmBusinessProfileData } from '@/types/prm-business-profile';

export async function prmGetBusinessProfileOverview(token: string): Promise<PrmBusinessProfileOverviewResponse> {
    const response = await api.get<PrmBusinessProfileOverviewResponse>('/v1/business-profile/me', {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response.data;
}

export async function prmSaveBusinessProfile(token: string, formData: FormData): Promise<PrmBusinessProfileData> {
    const response = await api.post<{ status: string; profile: PrmBusinessProfileData }>('/v1/business-profile/save', formData, {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data.profile;
}
