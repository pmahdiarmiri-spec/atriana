"use client";

import { ReactNode } from "react";
import { PrmBusinessProfileAvatarUploader } from "../prm-business-profile-avatar-uploader/prm-business-profile-avatar-uploader";

interface PrmBusinessProfilePersonalSectionProps {
    formData: any;
    onChange: (field: string, value: any) => void;
}

export function PrmBusinessProfilePersonalSection({
    formData,
    onChange,
}: PrmBusinessProfilePersonalSectionProps): ReactNode {
    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <h3 className="prm-bp-section-title">۱. اطلاعات فردی و هویتی تجاری</h3>

            <PrmBusinessProfileAvatarUploader
                currentAvatarUrl={formData.avatar_url}
                onFileSelected={(file) => onChange("avatar_file", file)}
            />

            <div className="prm-bp-grid-2">
                <div className="prm-bp-form-group">
                    <label className="prm-bp-label">نام و نام خانوادگی (فارسی)</label>
                    <input
                        type="text"
                        className="prm-bp-input"
                        value={`${formData.first_name_fa || ""} ${formData.last_name_fa || ""}`.trim()}
                        readOnly
                        disabled
                        style={{ opacity: 0.8 }}
                    />
                </div>

                <div className="prm-bp-form-group">
                    <label className="prm-bp-label">نام و نام خانوادگی به انگلیسی (مطابق گذرنامه)</label>
                    <div style={{ display: "flex", gap: 8 }}>
                        <input
                            type="text"
                            placeholder="First Name (e.g. Mahdiar)"
                            className="prm-bp-input"
                            value={formData.first_name_en || ""}
                            onChange={(e) => onChange("first_name_en", e.target.value)}
                        />
                        <input
                            type="text"
                            placeholder="Last Name (e.g. Miri)"
                            className="prm-bp-input"
                            value={formData.last_name_en || ""}
                            onChange={(e) => onChange("last_name_en", e.target.value)}
                        />
                    </div>
                </div>
            </div>

            <div className="prm-bp-form-group">
                <label className="prm-bp-label">عنوان حرفه‌ای / تیتر تجاری (حداکثر ۸۰ کاراکتر)</label>
                <input
                    type="text"
                    maxLength={80}
                    placeholder="مثال: کارگزار رسمی گمرک بندرعباس | تامین‌کننده تخصصی مشتقات نفتی"
                    className="prm-bp-input"
                    value={formData.headline || ""}
                    onChange={(e) => onChange("headline", e.target.value)}
                />
            </div>

            <div className="prm-bp-grid-2">
                <div className="prm-bp-form-group">
                    <label className="prm-bp-label">شماره تماس تجاری مستقیم (همراه کد کشور)</label>
                    <input
                        type="text"
                        dir="ltr"
                        placeholder="+989120000000"
                        className="prm-bp-input"
                        value={formData.business_phone || ""}
                        onChange={(e) => onChange("business_phone", e.target.value)}
                    />
                </div>

                <div className="prm-bp-form-group">
                    <label className="prm-bp-label">لینک پروفایل لینکدین</label>
                    <input
                        type="url"
                        dir="ltr"
                        placeholder="https://linkedin.com/in/username"
                        className="prm-bp-input"
                        value={formData.linkedin_url || ""}
                        onChange={(e) => onChange("linkedin_url", e.target.value)}
                    />
                </div>
            </div>

            <div className="prm-bp-form-group">
                <label className="prm-bp-label">بیوگرافی تجاری خلاصه (شرح توان اجرایی و سوابق کلیدی)</label>
                <textarea
                    rows={4}
                    className="prm-bp-textarea"
                    placeholder="شرحی بر پتانسیل تجاری، توان لجستیکی و نحوه برقراری ارتباط با خریداران یا فروشندگان بین‌المللی..."
                    value={formData.trade_bio || ""}
                    onChange={(e) => onChange("trade_bio", e.target.value)}
                />
            </div>
        </div>
    );
}
