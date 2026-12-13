"use client";

import { ReactNode } from "react";

interface PrmBusinessProfileScopeSectionProps {
    formData: any;
    onToggleRole: (role: string) => void;
    onToggleIncoterm: (incoterm: string) => void;
    onToggleLogistics: (mode: string) => void;
    onChange: (field: string, value: any) => void;
}

const PRM_ROLES = [
    { id: "supplier_merchant", label: "تأمین‌کننده / بازرگان مستقل" },
    { id: "trade_broker", label: "کارگزار و بروکر معاملات" },
    { id: "customs_broker", label: "کارگزار رسمی گمرک و ترخیص‌کار" },
    { id: "qc_inspector", label: "نماینده بازرسی کیفیت و کالا" },
    { id: "trade_consultant", label: "مشاور امور بازرگانی و قراردادها" },
    { id: "logistics_broker", label: "فورواردر و کارگزار لجستیک" },
];

const PRM_INCOTERMS = ["EXW", "FCA", "CPT", "CIP", "DAP", "DPU", "DDP", "FAS", "FOB", "CFR", "CIF"];
const PRM_LOGISTICS = ["دریایی", "زمینی (جاده‌ای)", "ریلی", "هوایی", "چندوجهی (Multimodal)"];

export function PrmBusinessProfileScopeSection({
    formData,
    onToggleRole,
    onToggleIncoterm,
    onToggleLogistics,
    onChange,
}: PrmBusinessProfileScopeSectionProps): ReactNode {
    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <h3 className="prm-bp-section-title">۲. حوزه فعالیت و تخصص تجاری</h3>

            <div className="prm-bp-form-group">
                <label className="prm-bp-label">نقش تجاری در زنجیره تأمین (انتخاب یک یا چند مورد)</label>
                <div className="prm-bp-pills-container">
                    {PRM_ROLES.map((role) => {
                        const isSelected = (formData.trade_roles || []).includes(role.id);
                        return (
                            <button
                                key={role.id}
                                type="button"
                                className={`prm-bp-pill-btn ${isSelected ? "prm-bp-pill-btn-active" : ""}`}
                                onClick={() => onToggleRole(role.id)}
                            >
                                {role.label}
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="prm-bp-grid-2">
                <div className="prm-bp-form-group">
                    <label className="prm-bp-label">سابقه فعالیت در تجارت بین‌الملل (سال)</label>
                    <input
                        type="number"
                        min="0"
                        max="80"
                        className="prm-bp-input"
                        value={formData.experience_years || 0}
                        onChange={(e) => onChange("experience_years", parseInt(e.target.value) || 0)}
                    />
                </div>
            </div>

            <div className="prm-bp-form-group">
                <label className="prm-bp-label">قوانین و ترم‌های اینکوترمز مسلط</label>
                <div className="prm-bp-pills-container">
                    {PRM_INCOTERMS.map((term) => {
                        const isSelected = (formData.incoterms_mastery || []).includes(term);
                        return (
                            <button
                                key={term}
                                type="button"
                                className={`prm-bp-pill-btn ${isSelected ? "prm-bp-pill-btn-active" : ""}`}
                                onClick={() => onToggleIncoterm(term)}
                            >
                                {term}
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="prm-bp-form-group">
                <label className="prm-bp-label">شیوه‌های حمل‌ونقل و لجستیک مسلط</label>
                <div className="prm-bp-pills-container">
                    {PRM_LOGISTICS.map((mode) => {
                        const isSelected = (formData.logistics_expertise || []).includes(mode);
                        return (
                            <button
                                key={mode}
                                type="button"
                                className={`prm-bp-pill-btn ${isSelected ? "prm-bp-pill-btn-active" : ""}`}
                                onClick={() => onToggleLogistics(mode)}
                            >
                                {mode}
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
