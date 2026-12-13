"use client";

import { ReactNode } from "react";

interface PrmBusinessProfileCredentialsSectionProps {
    formData: any;
    onChange: (field: string, value: any) => void;
    onTrackRecordChange: (field: string, value: any) => void;
}

export function PrmBusinessProfileCredentialsSection({
    formData,
    onChange,
    onTrackRecordChange,
}: PrmBusinessProfileCredentialsSectionProps): ReactNode {
    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <h3 className="prm-bp-section-title">۳. اعتبارسنجی و سوابق تجاری</h3>

            <div className="prm-bp-grid-2">
                <div className="prm-bp-form-group">
                    <label className="prm-bp-label">شماره کارت بازرگانی حقیقی (اختیاری)</label>
                    <input
                        type="text"
                        placeholder="در صورت داشتن کارت فعال وارد کنید"
                        className="prm-bp-input"
                        value={formData.commercial_card_number || ""}
                        onChange={(e) => onChange("commercial_card_number", e.target.value)}
                    />
                </div>

                <div className="prm-bp-form-group">
                    <label className="prm-bp-label">تصویر کارت بازرگانی یا مدرک رسمی</label>
                    <input
                        type="file"
                        accept="image/*,.pdf"
                        className="prm-bp-input"
                        onChange={(e) => onChange("commercial_card_file", e.target.files?.[0] || null)}
                    />
                </div>
            </div>

            <div className="prm-bp-grid-3">
                <div className="prm-bp-form-group">
                    <label className="prm-bp-label">تناژ کل مبادلات موفق (تقریبی)</label>
                    <input
                        type="text"
                        placeholder="مثال: بالای ۲۵,۰۰۰ تن"
                        className="prm-bp-input"
                        value={formData.track_record?.annual_tonnage || ""}
                        onChange={(e) => onTrackRecordChange("annual_tonnage", e.target.value)}
                    />
                </div>

                <div className="prm-bp-form-group">
                    <label className="prm-bp-label">تعداد کل معاملات موفق</label>
                    <input
                        type="text"
                        placeholder="مثال: ۳۰ الی ۵۰ معامله"
                        className="prm-bp-input"
                        value={formData.track_record?.deal_count_range || ""}
                        onChange={(e) => onTrackRecordChange("deal_count_range", e.target.value)}
                    />
                </div>

                <div className="prm-bp-form-group">
                    <label className="prm-bp-label">سقف ارزش معاملات انجام‌شده</label>
                    <input
                        type="text"
                        placeholder="مثال: ۲ تا ۵ میلیون دلار"
                        className="prm-bp-input"
                        value={formData.track_record?.max_deal_value_usd || ""}
                        onChange={(e) => onTrackRecordChange("max_deal_value_usd", e.target.value)}
                    />
                </div>
            </div>

            <div style={{ display: "flex", gap: 32, marginTop: 12 }}>
                <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", fontSize: "0.9rem" }}>
                    <input
                        type="checkbox"
                        checked={!!formData.can_provide_samples}
                        onChange={(e) => onChange("can_provide_samples", e.target.checked)}
                    />
                    امکان ارسال نمونه کالا (Sample Availability)
                </label>

                <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", fontSize: "0.9rem" }}>
                    <input
                        type="checkbox"
                        checked={!!formData.can_arrange_inspection}
                        onChange={(e) => onChange("can_arrange_inspection", e.target.checked)}
                    />
                    امکان بازرسی حضوری پای بار توسط خریدار (Inspection Availability)
                </label>
            </div>
        </div>
    );
}
