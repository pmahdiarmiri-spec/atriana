"use client";

import { ReactNode, useState } from "react";
import { PrmBusinessProfileStatus } from "@/types/prm-business-profile";

interface PrmAdminBusinessProfileReviewModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (status: PrmBusinessProfileStatus, rejectionReason?: string) => Promise<void>;
    isSubmitting: boolean;
}

export function PrmAdminBusinessProfileReviewModal({
    isOpen,
    onClose,
    onSubmit,
    isSubmitting,
}: PrmAdminBusinessProfileReviewModalProps): ReactNode {
    const [prmStatus, setPrmStatus] = useState<PrmBusinessProfileStatus>("approved");
    const [prmReason, setPrmReason] = useState<string>("");

    if (!isOpen) return null;

    const prmHandleConfirm = async (): Promise<void> => {
        await onSubmit(prmStatus, prmStatus === "rejected" ? prmReason : undefined);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
            <div className="w-full max-w-md p-6 rounded-2xl bg-slate-900 border border-white/10 shadow-2xl text-slate-100 flex flex-col gap-4">
                <h3 className="text-base font-bold text-white">بررسی و تغییر وضعیت نمایه تجاری</h3>
                
                <div className="flex flex-col gap-2">
                    <label className="text-xs text-slate-400">تصمیم نظارتی</label>
                    <select
                        className="w-full p-2.5 rounded-lg bg-slate-800 border border-slate-700 text-sm text-slate-200"
                        value={prmStatus}
                        onChange={(e) => setPrmStatus(e.target.value as PrmBusinessProfileStatus)}
                    >
                        <option value="approved">تأیید و انتشار عمومی</option>
                        <option value="rejected">رد درخواست و نیاز به ویرایش</option>
                    </select>
                </div>

                {prmStatus === "rejected" && (
                    <div className="flex flex-col gap-2">
                        <label className="text-xs text-slate-400">دلیل رد برای کاربر (الزامی)</label>
                        <textarea
                            rows={3}
                            className="w-full p-2.5 rounded-lg bg-slate-800 border border-slate-700 text-sm text-slate-200"
                            placeholder="علت رد نمایه، عکس یا مدارک تجاری..."
                            value={prmReason}
                            onChange={(e) => setPrmReason(e.target.value)}
                        />
                    </div>
                )}

                <div className="flex justify-end gap-3 mt-4 pt-3 border-t border-white/10">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 text-xs font-semibold rounded-lg text-slate-400 hover:text-white"
                        disabled={isSubmitting}
                    >
                        انصراف
                    </button>
                    <button
                        type="button"
                        onClick={prmHandleConfirm}
                        className="px-5 py-2 text-xs font-bold rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950"
                        disabled={isSubmitting || (prmStatus === "rejected" && !prmReason.trim())}
                    >
                        {isSubmitting ? "در حال ثبت..." : "ثبت نتیجه بررسی"}
                    </button>
                </div>
            </div>
        </div>
    );
}
