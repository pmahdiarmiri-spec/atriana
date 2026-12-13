"use client";

import { ChangeEvent, ReactNode, useRef, useState } from "react";

interface PrmBusinessProfileAvatarUploaderProps {
    currentAvatarUrl?: string | null;
    onFileSelected: (file: File | null) => void;
}

export function PrmBusinessProfileAvatarUploader({
    currentAvatarUrl,
    onFileSelected,
}: PrmBusinessProfileAvatarUploaderProps): ReactNode {
    const [prmPreviewUrl, setPrmPreviewUrl] = useState<string | null>(currentAvatarUrl || null);
    const prmFileInputReference = useRef<HTMLInputElement>(null);

    const prmHandleFileChange = (e: ChangeEvent<HTMLInputElement>): void => {
        const file = e.target.files?.[0] || null;
        if (file) {
            const objectUrl = URL.createObjectURL(file);
            setPrmPreviewUrl(objectUrl);
            onFileSelected(file);
        }
    };

    const prmHandleClear = (): void => {
        setPrmPreviewUrl(null);
        onFileSelected(null);
        if (prmFileInputReference.current) {
            prmFileInputReference.current.value = "";
        }
    };

    return (
        <div className="prm-bp-form-group" style={{ marginBottom: 20 }}>
            <label className="prm-bp-label">تصویر پرسنلی و رسمی پروفایل (الزامی)</label>
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                <div
                    style={{
                        width: 96,
                        height: 96,
                        borderRadius: "50%",
                        border: "2px dashed var(--prm-secondary-color)",
                        background: "rgba(255, 255, 255, 0.9)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        overflow: "hidden",
                        position: "relative",
                        boxShadow: "0 4px 14px rgba(15, 23, 42, 0.08)",
                    }}
                >
                    {prmPreviewUrl ? (
                        <img
                            src={prmPreviewUrl}
                            alt="Avatar Preview"
                            style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                    ) : (
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            style={{ width: 36, height: 36, color: "var(--prm-text-light)" }}
                        >
                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                            <circle cx="12" cy="7" r="4" />
                        </svg>
                    )}
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <input
                        ref={prmFileInputReference}
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/jpg"
                        style={{ display: "none" }}
                        onChange={prmHandleFileChange}
                    />
                    <div style={{ display: "flex", gap: 10 }}>
                        <button
                            type="button"
                            className="prm-bp-pill-btn prm-bp-pill-btn-active"
                            onClick={() => prmFileInputReference.current?.click()}
                        >
                            {prmPreviewUrl ? "تغییر تصویر" : "بارگذاری عکس پرسنلی"}
                        </button>
                        {prmPreviewUrl && (
                            <button
                                type="button"
                                className="prm-bp-pill-btn"
                                onClick={prmHandleClear}
                                style={{ color: "#ef4444" }}
                            >
                                حذف
                            </button>
                        )}
                    </div>
                    <span style={{ fontSize: "0.8rem", color: "var(--prm-text-light)" }}>
                        فرمت‌های مجاز: JPG, PNG, WEBP (حداکثر حجم ۳ مگابایت)
                    </span>
                </div>
            </div>
        </div>
    );
}
