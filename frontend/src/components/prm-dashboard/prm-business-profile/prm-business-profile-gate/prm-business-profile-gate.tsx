"use client";

import { ReactNode } from "react";

interface PrmBusinessProfileGateProps {
    onGoToVerification: () => void;
}

export function PrmBusinessProfileGate({ onGoToVerification }: PrmBusinessProfileGateProps): ReactNode {
    return (
        <div className="prm-bp-liquid-card prm-bp-gate-box">
            <svg className="prm-bp-gate-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            <h2 style={{ fontSize: "1.3rem", fontWeight: 800, color: "var(--prm-primary-color)", margin: 0 }}>
                احراز هویت اولیه الزامی است
            </h2>
            <p style={{ maxWidth: 480, fontSize: "0.92rem", color: "var(--prm-text-light)", lineHeight: 1.6, margin: 0 }}>
                برای ساخت نمایه و پروفایل تجاری بین‌المللی در پلتفرم آتریانا، ابتدا باید هویت شخصی شما توسط واحد نظارت احراز و تأیید شود.
            </p>
            <button
                type="button"
                className="prm-bp-submit-btn"
                style={{ marginTop: 12 }}
                onClick={onGoToVerification}
            >
                ورود به بخش احراز هویت
            </button>
        </div>
    );
}
