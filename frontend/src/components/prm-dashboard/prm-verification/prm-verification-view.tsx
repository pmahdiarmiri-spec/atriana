"use client";

import { useEffect, useState } from "react";
import {
    PrmVerificationOverview,
    PrmVerificationScope,
} from "@/types/prm-verification";
import { prmGetVerificationStatus } from "@/lib/prm-verification/prm-verification-api";
import { PrmVerificationBadge } from "./prm-verification-badge";
import { PrmPersonalVerificationPanel } from "./personal/prm-personal-verification-panel";
import { PrmCorporateVerificationPanel } from "./corporate/prm-corporate-verification-panel";
import { PrmOrganizationalVerificationPanel } from "./organizational/prm-organizational-verification-panel";
import "@/styles/dashboard/prm-verification.css";

interface PrmVerificationViewProps {
    token: string;
    initialFirstName?: string | null;
    initialLastName?: string | null;
    onVerificationUpdated?: (overview: PrmVerificationOverview) => void;
}

export function PrmVerificationView({
    token,
    initialFirstName,
    initialLastName,
    onVerificationUpdated,
}: PrmVerificationViewProps): React.ReactNode {
    const [prmActiveScope, setPrmActiveScope] =
        useState<PrmVerificationScope>("personal");
    const [prmOverview, setPrmOverview] =
        useState<PrmVerificationOverview | null>(null);
    const [prmLoading, setPrmLoading] = useState<boolean>(true);
    const [prmError, setPrmError] = useState<string>("");

    useEffect(() => {
        let isMounted = true;

        async function loadStatus(): Promise<void> {
            try {
                const overview = await prmGetVerificationStatus(token);
                if (!isMounted) {
                    return;
                }
                setPrmOverview(overview);
                onVerificationUpdated?.(overview);
            } catch (error) {
                if (isMounted) {
                    setPrmError(
                        error instanceof Error
                            ? error.message
                            : "خطا در دریافت اطلاعات احراز هویت",
                    );
                }
            } finally {
                if (isMounted) {
                    setPrmLoading(false);
                }
            }
        }

        if (token) {
            loadStatus();
        }

        return () => {
            isMounted = false;
        };
    }, [token, onVerificationUpdated]);

    const handleVerificationUpdated = (overview: PrmVerificationOverview): void => {
        setPrmOverview(overview);
        onVerificationUpdated?.(overview);
    };

    if (prmLoading) {
        return (
            <div className="prm-verification-container">
                <p>در حال بارگذاری وضعیت احراز هویت...</p>
            </div>
        );
    }

    const personalStatus = prmOverview?.scopes?.personal?.status ?? "unverified";
    const corporateStatus = prmOverview?.scopes?.corporate?.status ?? "unverified";

    return (
        <section id="prm-verification-section" className="prm-verification-container">
            <div className="prm-verification-header">
                <div className="prm-verification-title-group">
                    <h2>مرکز احراز هویت آتریانا</h2>
                    <p>
                        برای استفاده کامل از امکانات تجاری و دریافت نشان اعتبار، احراز هویت خود را تکمیل کنید.
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <PrmVerificationBadge status={personalStatus} scope="personal" />
                    <PrmVerificationBadge status={corporateStatus} scope="corporate" />
                </div>
            </div>

            {prmError && (
                <div className="prm-verification-badge prm-verification-badge-rejected">
                    {prmError}
                </div>
            )}

            <div className="prm-verification-tabs">
                <button
                    type="button"
                    className={`prm-verification-tab ${
                        prmActiveScope === "personal"
                            ? "prm-verification-tab-active"
                            : ""
                    }`}
                    onClick={() => setPrmActiveScope("personal")}
                >
                    <span>احراز هویت شخصی</span>
                </button>

                <button
                    type="button"
                    className={`prm-verification-tab ${
                        prmActiveScope === "corporate"
                            ? "prm-verification-tab-active"
                            : ""
                    }`}
                    onClick={() => setPrmActiveScope("corporate")}
                >
                    <span>احراز هویت شرکتی</span>
                </button>

                <button
                    type="button"
                    className={`prm-verification-tab ${
                        prmActiveScope === "organizational"
                            ? "prm-verification-tab-active"
                            : ""
                    }`}
                    onClick={() => setPrmActiveScope("organizational")}
                >
                    <span>احراز هویت سازمانی</span>
                    <span className="prm-verification-tab-soon">به زودی</span>
                </button>
            </div>

            {prmActiveScope === "personal" && (
                <PrmPersonalVerificationPanel
                    token={token}
                    initialFirstName={initialFirstName}
                    initialLastName={initialLastName}
                    overview={prmOverview}
                    onVerificationUpdated={handleVerificationUpdated}
                />
            )}

            {prmActiveScope === "corporate" && (
                <PrmCorporateVerificationPanel
                    token={token}
                    overview={prmOverview}
                    onSuccess={handleVerificationUpdated}
                />
            )}

            {prmActiveScope === "organizational" && (
                <PrmOrganizationalVerificationPanel />
            )}
        </section>
    );
}
