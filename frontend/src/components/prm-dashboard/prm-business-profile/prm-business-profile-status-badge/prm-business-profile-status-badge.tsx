"use client";

import { ReactNode } from "react";
import { PrmBusinessProfileStatus } from "@/types/prm-business-profile";

interface PrmBusinessProfileStatusBadgeProps {
    status?: PrmBusinessProfileStatus;
}

export function PrmBusinessProfileStatusBadge({ status = "draft" }: PrmBusinessProfileStatusBadgeProps): ReactNode {
    const prmStatusMap: Record<PrmBusinessProfileStatus, { text: string; className: string }> = {
        draft: { text: "پیش‌نویس اولیه", className: "prm-bp-badge-draft" },
        pending_review: { text: "در حال بررسی کارشناسان", className: "prm-bp-badge-pending" },
        approved: { text: "تأیید شده و عمومی", className: "prm-bp-badge-approved" },
        rejected: { text: "نیازمند ویرایش", className: "prm-bp-badge-rejected" },
    };

    const current = prmStatusMap[status] || prmStatusMap.draft;

    return (
        <span className={`prm-bp-badge ${current.className}`}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: "currentColor" }} />
            {current.text}
        </span>
    );
}
