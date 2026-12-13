"use client";

import { ReactNode, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { prmGetAdminBusinessProfile, prmReviewAdminBusinessProfile } from "@/lib/prm-admin/business-profiles/prm-admin-business-profiles-api";
import { PrmBusinessProfileData, PrmBusinessProfileStatus } from "@/types/prm-business-profile";
import { PrmAdminBusinessProfileReviewModal } from "../prm-admin-business-profile-review-modal/prm-admin-business-profile-review-modal";

interface PrmAdminBusinessProfileDetailProps {
    token: string;
    profileId: string | number;
    locale: string;
}

export function PrmAdminBusinessProfileDetail({
    token,
    profileId,
    locale,
}: PrmAdminBusinessProfileDetailProps): ReactNode {
    const router = useRouter();
    const [prmProfile, setPrmProfile] = useState<PrmBusinessProfileData | null>(null);
    const [prmLoading, setPrmLoading] = useState<boolean>(true);
    const [prmModalOpen, setPrmModalOpen] = useState<boolean>(false);
    const [prmSubmitting, setPrmSubmitting] = useState<boolean>(false);

    useEffect(() => {
        prmGetAdminBusinessProfile(token, profileId)
            .then((res) => setPrmProfile(res))
            .finally(() => setPrmLoading(false));
    }, [token, profileId]);

    const prmHandleReviewSubmit = async (status: PrmBusinessProfileStatus, rejectionReason?: string): Promise<void> => {
        setPrmSubmitting(true);
        try {
            const updated = await prmReviewAdminBusinessProfile(token, profileId, {
                status,
                rejection_reason: rejectionReason,
            });
            setPrmProfile(updated);
            setPrmModalOpen(false);
        } finally {
            setPrmSubmitting(false);
        }
    };

    if (prmLoading || !prmProfile) {
        return <div className="p-8 text-center text-slate-400">درحال بارگذاری اطلاعات نمایه...</div>;
    }

    return (
        <div className="flex flex-col gap-6 w-full p-6 text-slate-100 max-w-5xl mx-auto">
            <div className="flex justify-between items-center border-b border-white/10 pb-4">
                <button
                    type="button"
                    onClick={() => router.push(`/${locale}/admin/business-profiles`)}
                    className="text-xs text-slate-400 hover:text-white"
                >
                    ← بازگشت به لیست
                </button>
                <button
                    type="button"
                    onClick={() => setPrmModalOpen(true)}
                    className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs"
                >
                    تعیین وضعیت و ثبت نظر نظارتی
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-6 rounded-2xl bg-slate-900 border border-white/10 flex flex-col items-center text-center gap-4">
                    <div className="w-32 h-32 rounded-full overflow-hidden border-2 border-amber-500/40 shadow-xl bg-slate-800">
                        {prmProfile.avatar_url ? (
                            <img src={prmProfile.avatar_url} alt="" className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-xs text-slate-500">
                                بدون عکس پرسنلی
                            </div>
                        )}
                    </div>
                    <div>
                        <h2 className="text-base font-black text-white">
                            {prmProfile.first_name_fa} {prmProfile.last_name_fa}
                        </h2>
                        <p className="text-xs text-slate-400 font-mono mt-0.5">
                            {prmProfile.first_name_en} {prmProfile.last_name_en}
                        </p>
                    </div>
                    <div className="w-full pt-4 border-t border-white/10 text-xs flex flex-col gap-2 text-right">
                        <div>
                            <span className="text-slate-400">تلفن مستقیم:</span>{" "}
                            <span className="font-mono text-slate-200" dir="ltr">{prmProfile.business_phone}</span>
                        </div>
                        {prmProfile.linkedin_url && (
                            <div>
                                <span className="text-slate-400">لینکدین:</span>{" "}
                                <a href={prmProfile.linkedin_url} target="_blank" rel="noreferrer" className="text-amber-400 underline">مشاهده نمایه</a>
                            </div>
                        )}
                    </div>
                </div>

                <div className="md:col-span-2 p-6 rounded-2xl bg-slate-900 border border-white/10 flex flex-col gap-4 text-xs">
                    <div>
                        <span className="text-slate-400">تیتر تجاری:</span>
                        <p className="text-sm font-bold text-white mt-1">{prmProfile.headline}</p>
                    </div>

                    <div>
                        <span className="text-slate-400">بیوگرافی تجاری:</span>
                        <p className="text-slate-300 mt-1 leading-relaxed bg-white/5 p-3 rounded-xl">{prmProfile.trade_bio}</p>
                    </div>

                    <div>
                        <span className="text-slate-400">نقش‌های تجاری در زنجیره تأمین:</span>
                        <div className="flex flex-wrap gap-2 mt-1">
                            {prmProfile.trade_roles?.map((r) => (
                                <span key={r} className="px-2.5 py-1 rounded bg-slate-800 border border-white/10 text-slate-300">
                                    {r}
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-2">
                        <div>
                            <span className="text-slate-400">سابقه تجارت:</span>
                            <span className="font-bold text-white mr-2">{prmProfile.experience_years} سال</span>
                        </div>
                        <div>
                            <span className="text-slate-400">کارت بازرگانی:</span>
                            <span className="font-mono text-slate-200 mr-2">{prmProfile.commercial_card_number || "ندارد"}</span>
                        </div>
                    </div>

                    {prmProfile.commercial_card_url && (
                        <div className="pt-2">
                            <a
                                href={prmProfile.commercial_card_url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-block px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 font-semibold"
                            >
                                مشاهده فایل پیوست مدرک بازرگانی ↗
                            </a>
                        </div>
                    )}
                </div>
            </div>

            <PrmAdminBusinessProfileReviewModal
                isOpen={prmModalOpen}
                onClose={() => setPrmModalOpen(false)}
                onSubmit={prmHandleReviewSubmit}
                isSubmitting={prmSubmitting}
            />
        </div>
    );
}
