"use client";

import { PrmVerificationStatus } from "@/types/prm-verification";

interface PrmVerificationBadgeProps {
    status: PrmVerificationStatus;
}

export function PrmVerificationBadge({
    status,
}: PrmVerificationBadgeProps): React.ReactNode {
    if (status === "vip_verified") {
        return (
            <span className="prm-verification-badge prm-verification-badge-vip">
                تایید ویژه (VIP)
            </span>
        );
    }

    if (status === "basic_verified") {
        return (
            <span className="prm-verification-badge prm-verification-badge-basic">
                تایید شده
            </span>
        );
    }

    if (status === "pending") {
        return (
            <span className="prm-verification-badge prm-verification-badge-pending">
                در انتظار بررسی
            </span>
        );
    }

    if (status === "rejected") {
        return (
            <span className="prm-verification-badge prm-verification-badge-rejected">
                رد شده
            </span>
        );
    }

    return (
        <span className="prm-verification-badge prm-verification-badge-unverified">
            احراز هویت نشده
        </span>
    );
}
