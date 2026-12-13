import { ReactNode } from "react";
import { cookies } from "next/headers";
import { PrmAdminBusinessProfileDetail } from "@/components/prm-admin/business-profiles/prm-admin-business-profile-detail/prm-admin-business-profile-detail";

interface PrmAdminBusinessProfileDetailPageProps {
    params: Promise<{
        locale: string;
        id: string;
    }>;
}

export default async function PrmAdminBusinessProfileDetailPage({
    params,
}: PrmAdminBusinessProfileDetailPageProps): Promise<ReactNode> {
    const { locale, id } = await params;
    const cookieStore = await cookies();
    const token = cookieStore.get("prm_admin_token")?.value || "";

    return <PrmAdminBusinessProfileDetail token={token} profileId={id} locale={locale} />;
}
