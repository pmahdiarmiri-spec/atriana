"use client";

import React, { useState } from "react";
import {
    Building2,
    Crown,
    ExternalLink,
    FileText,
    ShieldCheck,
    UserCheck,
    X,
    XCircle,
} from "lucide-react";
import {
    PrmAdminReviewDecision,
    PrmAdminVerificationItem,
} from "@/types/prm-admin/prm-admin-verification";
import { prmAdminReviewVerification } from "@/lib/prm-admin/prm-admin-api";

interface PrmAdminCorporateVerificationModalProps {
    token: string;
    item: PrmAdminVerificationItem;
    onClose: () => void;
    onReviewed: (updated: PrmAdminVerificationItem) => void;
}

const prmRoleLabels: Record<string, string> = {
    broker: "دلال",
    intermediary: "واسطه تجاری",
    exporter: "صادرکننده",
    importer: "واردکننده",
    merchant: "بازرگان",
    customs_clearance: "ترخیصکار گمرکی",
    manufacturer: "تولیدکننده",
    sales_agent: "نماینده فروش",
    logistics_agent: "کارگزار حمل‌ونقل بین‌الملل",
};

export const PrmAdminCorporateVerificationModal: React.FC<
    PrmAdminCorporateVerificationModalProps
> = ({ token, item, onClose, onReviewed }) => {
    const [rejectionReason, setRejectionReason] = useState<string>(
        item.rejection_reason ?? "",
    );
    const [adminNotes, setAdminNotes] = useState<string>(
        item.admin_notes ?? "",
    );
    const [submitting, setSubmitting] = useState<boolean>(false);
    const [error, setError] = useState<string>("");

    const company = item.metadata;

    const handleDecision = async (
        decision: PrmAdminReviewDecision,
    ): Promise<void> => {
        setError("");

        if (decision === "rejected" && !rejectionReason.trim()) {
            setError("لطفاً دلیل رد درخواست را وارد کنید.");
            return;
        }

        setSubmitting(true);

        try {
            const response = await prmAdminReviewVerification(token, item.id, {
                status: decision,
                rejection_reason:
                    decision === "rejected" ? rejectionReason.trim() : undefined,
                admin_notes: adminNotes.trim() || undefined,
            });
            onReviewed(response.verification);
            onClose();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "خطا در ثبت وضعیت بررسی شرکت",
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div
            id="prm-corporate-review-modal"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4"
        >
            <div className="w-full max-w-3xl rounded-2xl bg-slate-900/95 border border-white/15 shadow-[0_24px_80px_-12px_rgba(0,0,0,0.75)] backdrop-blur-2xl overflow-hidden">
                <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-gradient-to-l from-amber-500/10 via-transparent to-transparent">
                    <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300">
                            <Building2 className="w-4 h-4" />
                        </div>
                        <div>
                            <h3 className="text-sm font-bold text-slate-100">
                                بررسی احراز هویت شرکتی:{" "}
                                {company?.company_name ?? "نامشخص"}
                            </h3>
                            {company?.vip_requested && (
                                <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-[10px] font-semibold text-amber-200">
                                    <Crown className="w-3 h-3" />
                                    متقاضی دریافت نشان VIP
                                </span>
                            )}
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
                    {error && (
                        <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300">
                            {error}
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-white/[0.03] p-4 rounded-xl border border-white/10">
                        <div>
                            <span className="text-slate-400">نام شرکت: </span>
                            <span className="text-slate-100 font-semibold">
                                {company?.company_name ?? "-"}
                            </span>
                        </div>
                        <div>
                            <span className="text-slate-400">نوع شرکت: </span>
                            <span className="text-slate-100">
                                {company?.company_type ?? "-"}
                            </span>
                        </div>
                        <div>
                            <span className="text-slate-400">شناسه ملی: </span>
                            <span className="text-slate-100 font-mono">
                                {company?.national_id ?? "-"}
                            </span>
                        </div>
                        <div>
                            <span className="text-slate-400">شماره ثبت: </span>
                            <span className="text-slate-100 font-mono">
                                {company?.register_number ?? "-"}
                            </span>
                        </div>
                        <div>
                            <span className="text-slate-400">کد اقتصادی: </span>
                            <span className="text-slate-100 font-mono">
                                {company?.economic_code ?? "-"}
                            </span>
                        </div>
                        <div>
                            <span className="text-slate-400">نقش تجاری: </span>
                            <span className="text-amber-300 font-semibold">
                                {item.business_role
                                    ? prmRoleLabels[item.business_role] ??
                                      item.business_role
                                    : "-"}
                            </span>
                        </div>
                        <div>
                            <span className="text-slate-400">استان / شهر: </span>
                            <span className="text-slate-100">
                                {company?.province ?? "-"} /{" "}
                                {company?.city ?? "-"}
                            </span>
                        </div>
                        <div>
                            <span className="text-slate-400">تلفن شرکت: </span>
                            <span className="text-slate-100 font-mono">
                                {company?.company_phone ?? "-"}
                            </span>
                        </div>
                        <div>
                            <span className="text-slate-400">ایمیل شرکت: </span>
                            <span className="text-slate-100 font-mono">
                                {company?.company_email ?? "-"}
                            </span>
                        </div>
                        <div>
                            <span className="text-slate-400">کد پستی: </span>
                            <span className="text-slate-100 font-mono">
                                {item.postal_code ?? "-"}
                            </span>
                        </div>
                        {company?.website && (
                            <div className="md:col-span-2">
                                <span className="text-slate-400">وب‌سایت: </span>
                                <a
                                    href={company.website}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-amber-300 hover:underline font-mono"
                                >
                                    {company.website}
                                </a>
                            </div>
                        )}
                        {item.address && (
                            <div className="md:col-span-2">
                                <span className="text-slate-400">آدرس: </span>
                                <span className="text-slate-200">
                                    {item.address}
                                </span>
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-white/[0.03] p-4 rounded-xl border border-white/10">
                        <div className="md:col-span-2 flex items-center gap-1.5 text-slate-200 font-semibold">
                            <UserCheck className="w-4 h-4 text-emerald-400" />
                            <span>اطلاعات مدیرعامل</span>
                        </div>
                        <div>
                            <span className="text-slate-400">نام و نام خانوادگی: </span>
                            <span className="text-slate-100">
                                {company?.ceo?.first_name ?? item.first_name}{" "}
                                {company?.ceo?.last_name ?? item.last_name}
                            </span>
                        </div>
                        <div>
                            <span className="text-slate-400">کد ملی: </span>
                            <span className="text-slate-100 font-mono">
                                {company?.ceo?.national_code ??
                                    item.national_code ??
                                    "-"}
                            </span>
                        </div>
                        <div>
                            <span className="text-slate-400">موبایل مدیرعامل: </span>
                            <span className="text-slate-100 font-mono">
                                {company?.ceo?.mobile ?? "-"}
                            </span>
                        </div>
                        <div>
                            <span className="text-slate-400">موبایل اکانت ثبت‌کننده: </span>
                            <span className="text-slate-100 font-mono">
                                {item.user?.mobile ?? "-"}
                            </span>
                        </div>
                    </div>

                    {company?.has_representative && company.representative && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-amber-500/[0.04] p-4 rounded-xl border border-amber-500/20">
                            <div className="md:col-span-2 text-amber-300 font-semibold">
                                اطلاعات نماینده معرفی‌شده
                            </div>
                            <div>
                                <span className="text-slate-400">نام نماینده: </span>
                                <span className="text-slate-100">
                                    {company.representative.first_name}{" "}
                                    {company.representative.last_name}
                                </span>
                            </div>
                            <div>
                                <span className="text-slate-400">سمت: </span>
                                <span className="text-slate-100">
                                    {company.representative.position ?? "-"}
                                </span>
                            </div>
                            <div>
                                <span className="text-slate-400">کد ملی: </span>
                                <span className="text-slate-100 font-mono">
                                    {company.representative.national_code ?? "-"}
                                </span>
                            </div>
                            <div>
                                <span className="text-slate-400">موبایل: </span>
                                <span className="text-slate-100 font-mono">
                                    {company.representative.mobile ?? "-"}
                                </span>
                            </div>
                        </div>
                    )}

                    <div className="space-y-2">
                        <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                            <FileText className="w-4 h-4 text-amber-400" />
                            <span>مدارک بارگذاری‌شده شرکت</span>
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                            {company?.documents?.official_gazette_url ? (
                                <a
                                    href={company.documents.official_gazette_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-amber-500/40 text-slate-200 transition-colors"
                                >
                                    <span>روزنامه رسمی</span>
                                    <ExternalLink className="w-3.5 h-3.5 text-amber-300" />
                                </a>
                            ) : (
                                <div className="px-3 py-2.5 rounded-xl bg-white/[0.02] border border-white/5 text-slate-500">
                                    روزنامه رسمی ندارد
                                </div>
                            )}

                            {company?.documents?.latest_changes_url ? (
                                <a
                                    href={company.documents.latest_changes_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-amber-500/40 text-slate-200 transition-colors"
                                >
                                    <span>آگهی آخرین تغییرات</span>
                                    <ExternalLink className="w-3.5 h-3.5 text-amber-300" />
                                </a>
                            ) : (
                                <div className="px-3 py-2.5 rounded-xl bg-white/[0.02] border border-white/5 text-slate-500">
                                    آخرین تغییرات ندارد
                                </div>
                            )}

                            {company?.documents?.intro_letter_url ? (
                                <a
                                    href={company.documents.intro_letter_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-amber-500/40 text-slate-200 transition-colors"
                                >
                                    <span>معرفی‌نامه</span>
                                    <ExternalLink className="w-3.5 h-3.5 text-amber-300" />
                                </a>
                            ) : (
                                <div className="px-3 py-2.5 rounded-xl bg-white/[0.02] border border-white/5 text-slate-500">
                                    معرفی‌نامه ندارد
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-slate-300 block">
                            یادداشت داخلی ادمین (اختیاری)
                        </label>
                        <textarea
                            rows={2}
                            value={adminNotes}
                            onChange={(e) => setAdminNotes(e.target.value)}
                            className="w-full rounded-xl bg-slate-950/70 border border-white/10 p-3 text-slate-100 outline-none focus:border-amber-500/50"
                            placeholder="توضیحات داخلی برای تیم مدیریت..."
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-slate-300 block">
                            دلیل رد درخواست (فقط در صورت رد)
                        </label>
                        <textarea
                            rows={2}
                            value={rejectionReason}
                            onChange={(e) => setRejectionReason(e.target.value)}
                            className="w-full rounded-xl bg-slate-950/70 border border-white/10 p-3 text-slate-100 outline-none focus:border-red-500/50"
                            placeholder="مثلاً روزنامه رسمی منقضی شده یا خوانا نیست..."
                        />
                    </div>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2.5 px-6 py-4 border-t border-white/10 bg-slate-950/50">
                    <button
                        type="button"
                        disabled={submitting}
                        onClick={() => handleDecision("rejected")}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-red-500/15 text-red-300 border border-red-500/30 hover:bg-red-500/25 disabled:opacity-50"
                    >
                        <XCircle className="w-4 h-4" />
                        <span>رد درخواست</span>
                    </button>

                    <button
                        type="button"
                        disabled={submitting}
                        onClick={() => handleDecision("basic_verified")}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25 disabled:opacity-50"
                    >
                        <ShieldCheck className="w-4 h-4" />
                        <span>تایید پایه شرکت</span>
                    </button>

                    <button
                        type="button"
                        disabled={submitting}
                        onClick={() => handleDecision("vip_verified")}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-lg shadow-amber-500/20 hover:opacity-95 disabled:opacity-50"
                    >
                        <Crown className="w-4 h-4" />
                        <span>تایید مستقیم VIP شرکت</span>
                    </button>
                </div>
            </div>
        </div>
    );
};
