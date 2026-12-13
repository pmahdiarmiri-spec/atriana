import { ReactNode } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { PrmAdminBusinessProfileList } from "@/components/prm-admin/business-profiles/prm-admin-business-profile-list/prm-admin-business-profile-list";

interface PrmAdminBusinessProfilesPageProps {
    params: Promise<{
        locale: string;
    }>;
}

export default async function PrmAdminBusinessProfilesPage({
    params,
}: PrmAdminBusinessProfilesPageProps): Promise<ReactNode> {
    const { locale } = await params;
    const cookieStore = await cookies();
    
    const token = 
        cookieStore.get("prm_admin_token")?.value || 
        cookieStore.get("admin_token")?.value || 
        cookieStore.get("token")?.value || 
        "";

    if (!token) {
        redirect(`/${locale}/admin/login`);
    }

    return <PrmAdminBusinessProfileList token={token} locale={locale} />;
}
