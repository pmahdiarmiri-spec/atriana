"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Building2, Crown, Eye, Search, User } from "lucide-react";
import { PrmAdminVerificationItem } from "@/types/prm-admin/prm-admin-verification";
import { prmAdminGetVerifications } from "@/lib/prm-admin/prm-admin-api";
import { PrmAdminVerificationReviewModal } from "./prm-admin-verification-review-modal";
import { PrmAdminCorporateVerificationModal } from "./corporate/prm-admin-corporate-verification-modal";

const prmStatusBadgeMap: Record<string, { label: string; className: string }> = {
    pending: {
        label: "در انتظار بررسی",
        className: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    },
    basic_verified: {
        label: "تایید پایه",
        className: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    },
    vip_verified: {
        label: "تایید ویژه (VIP)",
        className: "bg-orange-500/20 text-amber-200 border-amber-400/50",
    },
    rejected: {
        label: "رد شده",
        className: "bg-red-500/15 text-red-300 border-red-500/30",
    },
    unverified: {
        label: "احراز نشده",
        className: "bg-slate-500/15 text-slate-300 border-slate-500/30",
    },
};

export const PrmAdminVerificationList: React.FC = () => {
    const [token, setToken] = useState<string>("");
    const [items, setItems] = useState<PrmAdminVerificationItem[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [statusFilter, setStatusFilter] = useState<string>("");
    const [scopeFilter, setScopeFilter] = useState<string>("");
    const [search, setSearch] = useState<string>("");
    const [selectedItem, setSelectedItem] =
        useState<PrmAdminVerificationItem | null>(null);

    const loadVerifications = useCallback(
        async (authToken: string) => {
            setLoading(true);
            try {
                const res = await prmAdminGetVerifications(authToken, {
                    status: statusFilter || undefined,
                    scope: scopeFilter || undefined,
                    search: search.trim() || undefined,
                });
                setItems(res.data.data);
            } catch {
                setItems([]);
            } finally {
                setLoading(false);
            }
        },
        [statusFilter, scopeFilter, search],
    );

    useEffect(() => {
        const storedToken = window.localStorage.getItem("prm_admin_token") ?? "";
        setToken(storedToken);
        if (storedToken) {
            loadVerifications(storedToken);
        }
    }, [loadVerifications]);

    const handleReviewed = (updated: PrmAdminVerificationItem): void => {
        setItems((prev) =>
            prev.map((row) => (row.id === updated.id ? updated : row)),
        );
    };

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-lg font-bold text-slate-100">
                        مدیریت احراز هویت کاربران و شرکت‌ها
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">
                        بررسی مدارک حقیقی و حقوقی، تایید پایه، ارتقای مستقیم به VIP یا رد درخواست‌ها
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                    <div className="relative">
                        <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="جستجو نام، شرکت، شناسه/کد ملی، موبایل..."
                            className="pr-9 pl-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-slate-100 outline-none focus:border-amber-500/40"
                        />
                    </div>

                    <select
                        value={scopeFilter}
                        onChange={(e) => setScopeFilter(e.target.value)}
                        className="px-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-xs text-slate-100 outline-none focus:border-amber-500/40"
                    >
                        <option value="">همه نوع‌ها</option>
                        <option value="personal">شخصی (حقیقی)</option>
                        <option value="corporate">شرکتی (حقوقی)</option>
                    </select>

                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="px-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-xs text-slate-100 outline-none focus:border-amber-500/40"
                    >
                        <option value="">همه وضعیت‌ها</option>
                        <option value="pending">در انتظار بررسی</option>
                        <option value="basic_verified">تایید پایه</option>
                        <option value="vip_verified">تایید ویژه (VIP)</option>
                        <option value="rejected">رد شده</option>
                    </select>
                </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-right text-xs">
                        <thead className="bg-white/[0.04] text-slate-300 border-b border-white/10">
                            <tr>
                                <th className="px-4 py-3">نوع</th>
                                <th className="px-4 py-3">نام / نام شرکت</th>
                                <th className="px-4 py-3">کد ملی / شناسه ملی</th>
                                <th className="px-4 py-3">موبایل</th>
                                <th className="px-4 py-3">نقش تجاری</th>
                                <th className="px-4 py-3">وضعیت</th>
                                <th className="px-4 py-3">عملیات</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {loading ? (
                                <tr>
                                    <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                                        در حال بارگذاری...
                                    </td>
                                </tr>
                            ) : items.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                                        موردی یافت نشد.
                                    </td>
                                </tr>
                            ) : (
                                items.map((item) => {
                                    const badge =
                                        prmStatusBadgeMap[item.status] ??
                                        prmStatusBadgeMap.unverified;
                                    const isCorporate = item.scope === "corporate";

                                    return (
                                        <tr key={item.id} className="hover:bg-white/[0.02]">
                                            <td className="px-4 py-3">
                                                {isCorporate ? (
                                                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-500/10 text-amber-300 border border-amber-500/25 text-[11px]">
                                                        <Building2 className="w-3 h-3" />
                                                        شرکتی
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-500/15 text-slate-300 border border-slate-500/25 text-[11px]">
                                                        <User className="w-3 h-3" />
                                                        شخصی
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 font-medium text-slate-100">
                                                {isCorporate ? (
                                                    <div className="flex items-center gap-1.5">
                                                        <span>
                                                            {item.metadata?.company_name ??
                                                                `${item.first_name ?? ""} ${item.last_name ?? ""}`}
                                                        </span>
                                                        {item.metadata?.vip_requested && (
                                                            <Crown className="w-3.5 h-3.5 text-amber-400" />
                                                        )}
                                                    </div>
                                                ) : (
                                                    <span>
                                                        {item.first_name} {item.last_name}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 font-mono text-slate-300">
                                                {isCorporate
                                                    ? item.metadata?.national_id ?? "-"
                                                    : item.national_code ?? "-"}
                                            </td>
                                            <td className="px-4 py-3 font-mono text-slate-300">
                                                {item.user?.mobile ?? "-"}
                                            </td>
                                            <td className="px-4 py-3 text-slate-300">
                                                {item.business_role ?? "-"}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span
                                                    className={`inline-flex px-2.5 py-1 rounded-full border text-[11px] font-semibold ${badge.className}`}
                                                >
                                                    {badge.label}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <button
                                                    type="button"
                                                    onClick={() => setSelectedItem(item)}
                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/15 text-amber-300 border border-amber-500/30 hover:bg-amber-500/25"
                                                >
                                                    <Eye className="w-3.5 h-3.5" />
                                                    <span>بررسی</span>
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {selectedItem && token && selectedItem.scope === "corporate" && (
                <PrmAdminCorporateVerificationModal
                    token={token}
                    item={selectedItem}
                    onClose={() => setSelectedItem(null)}
                    onReviewed={handleReviewed}
                />
            )}

            {selectedItem && token && selectedItem.scope !== "corporate" && (
                <PrmAdminVerificationReviewModal
                    token={token}
                    item={selectedItem}
                    onClose={() => setSelectedItem(null)}
                    onReviewed={handleReviewed}
                />
            )}
        </div>
    );
};
