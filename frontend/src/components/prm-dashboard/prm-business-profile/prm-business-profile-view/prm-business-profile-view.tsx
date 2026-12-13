"use client";

import { ReactNode, useEffect, useState } from "react";
import { prmGetBusinessProfileOverview, prmSaveBusinessProfile } from "@/lib/prm-business-profile/prm-business-profile-api";
import { PrmBusinessProfileOverviewResponse } from "@/types/prm-business-profile";
import { PrmBusinessProfileStatusBadge } from "../prm-business-profile-status-badge/prm-business-profile-status-badge";
import { PrmBusinessProfileGate } from "../prm-business-profile-gate/prm-business-profile-gate";
import { PrmBusinessProfilePersonalSection } from "../prm-business-profile-personal-section/prm-business-profile-personal-section";
import { PrmBusinessProfileScopeSection } from "../prm-business-profile-scope-section/prm-business-profile-scope-section";
import { PrmBusinessProfileCredentialsSection } from "../prm-business-profile-credentials-section/prm-business-profile-credentials-section";
import "@/styles/dashboard/business-profile/prm-business-profile.css";

interface PrmBusinessProfileViewProps {
    token: string;
    onGoToVerification: () => void;
}

export function PrmBusinessProfileView({ token, onGoToVerification }: PrmBusinessProfileViewProps): ReactNode {
    const [prmLoading, setPrmLoading] = useState<boolean>(true);
    const [prmSubmitting, setPrmSubmitting] = useState<boolean>(false);
    const [prmIsVerified, setPrmIsVerified] = useState<boolean>(false);
    const [prmOverview, setPrmOverview] = useState<PrmBusinessProfileOverviewResponse | null>(null);
    const [prmMessage, setPrmMessage] = useState<string>("");

    const [prmFormData, setPrmFormData] = useState<any>({
        first_name_fa: "",
        last_name_fa: "",
        first_name_en: "",
        last_name_en: "",
        headline: "",
        country_id: 1,
        province_id: null,
        city_id: null,
        business_phone: "",
        linkedin_url: "",
        trade_bio: "",
        trade_roles: [],
        languages: [],
        target_industries: [],
        target_countries: [],
        experience_years: 0,
        incoterms_mastery: [],
        logistics_expertise: [],
        commercial_card_number: "",
        commercial_card_file: null,
        avatar_file: null,
        can_provide_samples: false,
        can_arrange_inspection: false,
        track_record: {
            annual_tonnage: "",
            deal_count_range: "",
            max_deal_value_usd: "",
        },
    });

    useEffect(() => {
        prmGetBusinessProfileOverview(token)
            .then((res) => {
                setPrmOverview(res);
                setPrmIsVerified(res.is_verified);

                if (res.profile) {
                    setPrmFormData({
                        ...res.profile,
                        country_id: res.profile.country?.id,
                        province_id: res.profile.province?.id,
                        city_id: res.profile.city?.id,
                    });
                } else if (res.default_prefill) {
                    setPrmFormData((prev: any) => ({
                        ...prev,
                        ...res.default_prefill,
                    }));
                }
            })
            .catch((err) => {
                if (err.response?.status === 403) {
                    setPrmIsVerified(false);
                }
            })
            .finally(() => {
                setPrmLoading(false);
            });
    }, [token]);

    const prmHandleChange = (field: string, value: any) => {
        setPrmFormData((prev: any) => ({
            ...prev,
            [field]: value,
        }));
    };

    const prmHandleTrackRecordChange = (field: string, value: any) => {
        setPrmFormData((prev: any) => ({
            ...prev,
            track_record: {
                ...prev.track_record,
                [field]: value,
            },
        }));
    };

    const prmHandleToggleArrayItem = (key: string, item: string) => {
        setPrmFormData((prev: any) => {
            const currentList: string[] = prev[key] || [];
            const exists = currentList.includes(item);
            const updated = exists ? currentList.filter((i) => i !== item) : [...currentList, item];
            return {
                ...prev,
                [key]: updated,
            };
        });
    };

    const prmHandleSubmit = async () => {
        setPrmSubmitting(true);
        setPrmMessage("");

        try {
            const formData = new FormData();
            formData.append("first_name_fa", prmFormData.first_name_fa || "");
            formData.append("last_name_fa", prmFormData.last_name_fa || "");
            formData.append("first_name_en", prmFormData.first_name_en || "");
            formData.append("last_name_en", prmFormData.last_name_en || "");
            formData.append("headline", prmFormData.headline || "");
            formData.append("country_id", String(prmFormData.country_id || 1));
            if (prmFormData.province_id) formData.append("province_id", String(prmFormData.province_id));
            if (prmFormData.city_id) formData.append("city_id", String(prmFormData.city_id));
            formData.append("business_phone", prmFormData.business_phone || "");
            if (prmFormData.linkedin_url) formData.append("linkedin_url", prmFormData.linkedin_url);
            formData.append("trade_bio", prmFormData.trade_bio || "");
            formData.append("experience_years", String(prmFormData.experience_years || 0));
            formData.append("can_provide_samples", prmFormData.can_provide_samples ? "1" : "0");
            formData.append("can_arrange_inspection", prmFormData.can_arrange_inspection ? "1" : "0");

            (prmFormData.trade_roles || []).forEach((role: string, idx: number) => {
                formData.append(`trade_roles[${idx}]`, role);
            });

            (prmFormData.incoterms_mastery || []).forEach((term: string, idx: number) => {
                formData.append(`incoterms_mastery[${idx}]`, term);
            });

            (prmFormData.logistics_expertise || []).forEach((mode: string, idx: number) => {
                formData.append(`logistics_expertise[${idx}]`, mode);
            });

            if (prmFormData.commercial_card_number) {
                formData.append("commercial_card_number", prmFormData.commercial_card_number);
            }

            if (prmFormData.commercial_card_file) {
                formData.append("commercial_card", prmFormData.commercial_card_file);
            }

            if (prmFormData.avatar_file) {
                formData.append("avatar", prmFormData.avatar_file);
            }

            if (prmFormData.track_record) {
                formData.append("track_record[annual_tonnage]", prmFormData.track_record.annual_tonnage || "");
                formData.append("track_record[deal_count_range]", prmFormData.track_record.deal_count_range || "");
                formData.append("track_record[max_deal_value_usd]", prmFormData.track_record.max_deal_value_usd || "");
            }

            const updatedProfile = await prmSaveBusinessProfile(token, formData);
            setPrmOverview((prev) => (prev ? { ...prev, profile: updatedProfile } : null));
            setPrmMessage("پروفایل تجاری با موفقیت ذخیره شد و در صف تأیید کارشناسان قرار گرفت.");
        } catch {
            setPrmMessage("خطا در ارسال اطلاعات. لطفاً فیلدهای الزامی را بررسی فرمایید.");
        } finally {
            setPrmSubmitting(false);
        }
    };

    if (prmLoading) {
        return (
            <div className="prm-bp-container">
                <div className="prm-bp-liquid-card" style={{ textAlign: "center", padding: 48 }}>
                    درحال بارگذاری اطلاعات پروفایل تجاری...
                </div>
            </div>
        );
    }

    if (!prmIsVerified) {
        return <PrmBusinessProfileGate onGoToVerification={onGoToVerification} />;
    }

    return (
        <div className="prm-bp-container">
            <div className="prm-bp-liquid-card">
                <div className="prm-bp-header">
                    <div className="prm-bp-title-group">
                        <h1>پروفایل تجاری اشخاص (Business Profile)</h1>
                        <p>معرفی توانمندی‌ها و تسلط حرفه‌ای در زنجیره ارزش و بازرگانی بین‌الملل</p>
                    </div>
                    <PrmBusinessProfileStatusBadge status={prmOverview?.profile?.status} />
                </div>

                {prmMessage && (
                    <div style={{ marginTop: 20, padding: 14, borderRadius: 12, background: "rgba(15, 23, 42, 0.05)", fontWeight: 600, color: "var(--prm-primary-color)" }}>
                        {prmMessage}
                    </div>
                )}

                <PrmBusinessProfilePersonalSection
                    formData={prmFormData}
                    onChange={prmHandleChange}
                />

                <PrmBusinessProfileScopeSection
                    formData={prmFormData}
                    onToggleRole={(role) => prmHandleToggleArrayItem("trade_roles", role)}
                    onToggleIncoterm={(term) => prmHandleToggleArrayItem("incoterms_mastery", term)}
                    onToggleLogistics={(mode) => prmHandleToggleArrayItem("logistics_expertise", mode)}
                    onChange={prmHandleChange}
                />

                <PrmBusinessProfileCredentialsSection
                    formData={prmFormData}
                    onChange={prmHandleChange}
                    onTrackRecordChange={prmHandleTrackRecordChange}
                />

                <div className="prm-bp-actions">
                    <button
                        type="button"
                        className="prm-bp-submit-btn"
                        onClick={prmHandleSubmit}
                        disabled={prmSubmitting}
                    >
                        {prmSubmitting ? "در حال ثبت اطلاعات..." : "ارسال برای بررسی و انتشار رسمی"}
                    </button>
                </div>
            </div>
        </div>
    );
}
