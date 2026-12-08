"use client";

import { PrmVerificationStatus } from "@/types/prm-verification";

interface PrmVerificationBadgeProps {
    status: PrmVerificationStatus;
    scope?: "personal" | "corporate" | "organizational";
}

export function PrmVerificationBadge({
    status,
    scope,
}: PrmVerificationBadgeProps): React.ReactNode {
    const scopeLabel =
        scope === "corporate"
            ? "احراز هویت شرکتی: "
            : scope === "personal"
              ? "احراز هویت شخصی: "
              : scope === "organizational"
                ? "احراز هویت سازمانی: "
                : "";

    if (status === "vip_verified") {
        return (
            <span className="prm-verification-badge prm-verification-badge-vip">
                {scopeLabel}تایید ویژه (VIP)
            </span>
        );
    }

    if (status === "basic_verified") {
        return (
            <span className="prm-verification-badge prm-verification-badge-basic">
                {scopeLabel}تایید شده
            </span>
        );
    }

    if (status === "pending") {
        return (
            <span className="prm-verification-badge prm-verification-badge-pending">
                {scopeLabel}در انتظار بررسی
            </span>
        );
    }

    if (status === "rejected") {
        return (
            <span className="prm-verification-badge prm-verification-badge-rejected">
                {scopeLabel}رد شده
            </span>
        );
    }

    return (
        <span className="prm-verification-badge prm-verification-badge-unverified">
            {scopeLabel}احراز هویت نشده
        </span>
    );
}
