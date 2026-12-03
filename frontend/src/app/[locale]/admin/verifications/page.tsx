import React from "react";
import { PrmAdminLayout } from "@/components/prm-admin/dashboard/layout/prm-admin-layout";
import { PrmAdminVerificationList } from "@/components/prm-admin/verifications/prm-admin-verification-list";

interface PrmAdminVerificationsPageProps {
    params: Promise<{ locale: string }>;
}

export default async function PrmAdminVerificationsPage({
    params,
}: PrmAdminVerificationsPageProps): Promise<React.ReactNode> {
    const { locale } = await params;

    return (
        <PrmAdminLayout locale={locale}>
            <PrmAdminVerificationList />
        </PrmAdminLayout>
    );
}
