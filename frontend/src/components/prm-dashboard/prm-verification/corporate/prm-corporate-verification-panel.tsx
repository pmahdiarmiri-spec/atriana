"use client";

import { useState } from "react";
import {
    prmInquireCorporateByNationalId,
    prmSubmitCorporateVerification,
} from "@/lib/prm-verification/prm-corporate-verification-api";
import { PrmVerificationOverview } from "@/types/prm-verification";
import { PrmVerificationBadge } from "../prm-verification-badge";

interface PrmCorporateVerificationPanelProps {
    token: string;
    initialNationalId?: string;
    overview?: PrmVerificationOverview | null;
    onSuccess: (overview: PrmVerificationOverview) => void;
}

export function PrmCorporateVerificationPanel({
    token,
    initialNationalId = "",
    overview,
    onSuccess,
}: PrmCorporateVerificationPanelProps): React.ReactNode {
    const [nationalId, setNationalId] = useState(initialNationalId);
    const [companyName, setCompanyName] = useState("");
    const [companyType, setCompanyType] = useState("");
    const [registerNumber, setRegisterNumber] = useState("");
    const [registerDate, setRegisterDate] = useState("");
    const [isActiveCompany, setIsActiveCompany] = useState<boolean | null>(null);
    const [province, setProvince] = useState("");
    const [city, setCity] = useState("");
    const [postalCode, setPostalCode] = useState("");
    const [address, setAddress] = useState("");
    const [economicCode, setEconomicCode] = useState("");
    const [businessRole, setBusinessRole] = useState("exporter");
    const [companyPhone, setCompanyPhone] = useState("");
    const [companyEmail, setCompanyEmail] = useState("");
    const [website, setWebsite] = useState("");
    const [ceoFirstName, setCeoFirstName] = useState("");
    const [ceoLastName, setCeoLastName] = useState("");
    const [ceoNationalCode, setCeoNationalCode] = useState("");
    const [ceoMobile, setCeoMobile] = useState("");
    const [hasRepresentative, setHasRepresentative] = useState(false);
    const [repFirstName, setRepFirstName] = useState("");
    const [repLastName, setRepLastName] = useState("");
    const [repNationalCode, setRepNationalCode] = useState("");
    const [repMobile, setRepMobile] = useState("");
    const [repPosition, setRepPosition] = useState("");
    const [vipRequested, setVipRequested] = useState(true);
    const [gazetteFile, setGazetteFile] = useState<File | null>(null);
    const [changesFile, setChangesFile] = useState<File | null>(null);
    const [introFile, setIntroFile] = useState<File | null>(null);
    const [inquiring, setInquiring] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    async function handleInquiry(): Promise<void> {
        setErrorMessage(null);
        setSuccessMessage(null);
        setInquiring(true);

        try {
            const company = await prmInquireCorporateByNationalId(token, nationalId.trim());
            setCompanyName(company.company_name ?? "");
            setCompanyType(company.company_type ?? "");
            setRegisterNumber(company.register_number ?? "");
            setRegisterDate(company.register_date ?? "");
            setIsActiveCompany(company.is_active);
            setProvince(company.province ?? "");
            setCity(company.city ?? "");
            setPostalCode(company.postal_code ?? "");
            setAddress(company.address ?? "");
            setSuccessMessage("اطلاعات ثبتی شرکت با موفقیت استعلام و جایگذاری شد.");
        } catch (err) {
            setErrorMessage(err instanceof Error ? err.message : "خطا در استعلام شرکت");
        } finally {
            setInquiring(false);
        }
    }

    async function handleSubmit(event: React.FormEvent): Promise<void> {
        event.preventDefault();
        setErrorMessage(null);
        setSuccessMessage(null);
        setSubmitting(true);

        try {
            const formData = new FormData();
            formData.append("national_id", nationalId.trim());
            formData.append("company_name", companyName.trim());
            formData.append("company_type", companyType.trim());
            formData.append("register_number", registerNumber.trim());
            formData.append("register_date", registerDate.trim());
            formData.append("economic_code", economicCode.trim());
            formData.append("business_role", businessRole);
            formData.append("province", province.trim());
            formData.append("city", city.trim());
            formData.append("postal_code", postalCode.trim());
            formData.append("address", address.trim());
            formData.append("company_phone", companyPhone.trim());
            formData.append("company_email", companyEmail.trim());
            if (website.trim()) {
                formData.append("website", website.trim());
            }
            formData.append("ceo_first_name", ceoFirstName.trim());
            formData.append("ceo_last_name", ceoLastName.trim());
            formData.append("ceo_national_code", ceoNationalCode.trim());
            formData.append("ceo_mobile", ceoMobile.trim());
            formData.append("has_representative", hasRepresentative ? "1" : "0");
            if (hasRepresentative) {
                formData.append("rep_first_name", repFirstName.trim());
                formData.append("rep_last_name", repLastName.trim());
                formData.append("rep_national_code", repNationalCode.trim());
                formData.append("rep_mobile", repMobile.trim());
                formData.append("rep_position", repPosition.trim());
            }
            formData.append("vip_requested", vipRequested ? "1" : "0");
            if (gazetteFile) {
                formData.append("official_gazette_file", gazetteFile);
            }
            if (changesFile) {
                formData.append("latest_changes_file", changesFile);
            }
            if (introFile) {
                formData.append("intro_letter_file", introFile);
            }

            const result = await prmSubmitCorporateVerification(token, formData);
            setSuccessMessage(result.message);
            onSuccess(result.verification);
        } catch (err) {
            setErrorMessage(err instanceof Error ? err.message : "خطا در ثبت احراز هویت شرکت");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6" id="prm-corporate-verification-form">
            <div className="prm-glass-card flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h3 className="text-lg font-bold text-slate-900">احراز هویت حقوقی و شرکتی</h3>
                    <p className="text-sm text-slate-600">
                        ابتدا شناسه ملی ۱۱ رقمی شرکت را وارد و استعلام بگیرید، سپس اطلاعات تکمیلی و مدارک را ثبت کنید.
                    </p>
                </div>
                {overview?.status && <PrmVerificationBadge status={overview.status} />}
            </div>

            {errorMessage && (
                <div className="rounded-2xl border border-red-200 bg-red-50/80 p-4 text-sm text-red-700">
                    {errorMessage}
                </div>
            )}

            {successMessage && (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 text-sm text-emerald-700">
                    {successMessage}
                </div>
            )}

            <div className="prm-glass-card space-y-4">
                <h4 className="font-semibold text-slate-900">۱. استعلام شناسه ملی شرکت</h4>
                <div className="flex flex-col gap-3 sm:flex-row">
                    <input
                        type="text"
                        maxLength={11}
                        value={nationalId}
                        onChange={(e) => setNationalId(e.target.value)}
                        placeholder="شناسه ملی ۱۱ رقمی (مثلاً 14007650912)"
                        className="prm-glass-input"
                        required
                    />
                    <button
                        type="button"
                        onClick={handleInquiry}
                        disabled={inquiring || nationalId.trim().length !== 11}
                        className="prm-btn-primary shrink-0"
                    >
                        {inquiring ? "در حال استعلام..." : "استعلام اطلاعات شرکت"}
                    </button>
                </div>
                {isActiveCompany === false && (
                    <p className="text-sm font-medium text-amber-700">
                        هشدار: وضعیت ثبتی این شرکت در سامانه غیرفعال گزارش شده است.
                    </p>
                )}
            </div>

            <div className="prm-glass-card grid grid-cols-1 gap-4 md:grid-cols-2">
                <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="نام رسمی شرکت"
                    className="prm-glass-input"
                    required
                />
                <input
                    type="text"
                    value={companyType}
                    onChange={(e) => setCompanyType(e.target.value)}
                    placeholder="نوع شخصیت حقوقی (سهامی خاص، مسئولیت محدود...)"
                    className="prm-glass-input"
                />
                <input
                    type="text"
                    value={registerNumber}
                    onChange={(e) => setRegisterNumber(e.target.value)}
                    placeholder="شماره ثبت"
                    className="prm-glass-input"
                    required
                />
                <input
                    type="text"
                    value={registerDate}
                    onChange={(e) => setRegisterDate(e.target.value)}
                    placeholder="تاریخ ثبت (مثلاً 1400/01/01)"
                    className="prm-glass-input"
                />
                <input
                    type="text"
                    maxLength={12}
                    value={economicCode}
                    onChange={(e) => setEconomicCode(e.target.value)}
                    placeholder="کد اقتصادی ۱۲ رقمی"
                    className="prm-glass-input"
                    required
                />
                <select
                    value={businessRole}
                    onChange={(e) => setBusinessRole(e.target.value)}
                    className="prm-glass-input"
                >
                    <option value="exporter">صادرکننده</option>
                    <option value="importer">واردکننده</option>
                    <option value="manufacturer">تولیدکننده</option>
                    <option value="merchant">بازرگان</option>
                    <option value="broker">کارگزار</option>
                    <option value="customs_clearance">ترخیص‌کار</option>
                    <option value="logistics_agent">نماینده لجستیک</option>
                </select>
                <input
                    type="text"
                    value={province}
                    onChange={(e) => setProvince(e.target.value)}
                    placeholder="استان"
                    className="prm-glass-input"
                    required
                />
                <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="شهر"
                    className="prm-glass-input"
                    required
                />
                <input
                    type="text"
                    maxLength={10}
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="کد پستی ۱۰ رقمی"
                    className="prm-glass-input"
                    required
                />
                <input
                    type="text"
                    value={companyPhone}
                    onChange={(e) => setCompanyPhone(e.target.value)}
                    placeholder="تلفن ثابت شرکت"
                    className="prm-glass-input"
                    required
                />
                <input
                    type="email"
                    value={companyEmail}
                    onChange={(e) => setCompanyEmail(e.target.value)}
                    placeholder="ایمیل رسمی شرکت"
                    className="prm-glass-input"
                    required
                />
                <input
                    type="url"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="وب‌سایت (اختیاری)"
                    className="prm-glass-input"
                />
                <textarea
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="نشانی کامل قانونی شرکت"
                    className="prm-glass-input md:col-span-2"
                    rows={2}
                    required
                />
            </div>

            <div className="prm-glass-card grid grid-cols-1 gap-4 md:grid-cols-2">
                <h4 className="font-semibold text-slate-900 md:col-span-2">۲. مشخصات مدیرعامل</h4>
                <input
                    type="text"
                    value={ceoFirstName}
                    onChange={(e) => setCeoFirstName(e.target.value)}
                    placeholder="نام مدیرعامل"
                    className="prm-glass-input"
                    required
                />
                <input
                    type="text"
                    value={ceoLastName}
                    onChange={(e) => setCeoLastName(e.target.value)}
                    placeholder="نام خانوادگی مدیرعامل"
                    className="prm-glass-input"
                    required
                />
                <input
                    type="text"
                    maxLength={10}
                    value={ceoNationalCode}
                    onChange={(e) => setCeoNationalCode(e.target.value)}
                    placeholder="کد ملی مدیرعامل"
                    className="prm-glass-input"
                    required
                />
                <input
                    type="text"
                    maxLength={11}
                    value={ceoMobile}
                    onChange={(e) => setCeoMobile(e.target.value)}
                    placeholder="موبایل مدیرعامل (09...)"
                    className="prm-glass-input"
                    required
                />
            </div>

            <div className="prm-glass-card space-y-4">
                <label className="flex cursor-pointer items-center gap-3 font-medium text-slate-800">
                    <input
                        type="checkbox"
                        checked={hasRepresentative}
                        onChange={(e) => setHasRepresentative(e.target.checked)}
                    />
                    نماینده قانونی / بازرگانی شرکت شخص دیگری است (ثبت خودکار کاربر نماینده)
                </label>

                {hasRepresentative && (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <input
                            type="text"
                            value={repFirstName}
                            onChange={(e) => setRepFirstName(e.target.value)}
                            placeholder="نام نماینده"
                            className="prm-glass-input"
                            required
                        />
                        <input
                            type="text"
                            value={repLastName}
                            onChange={(e) => setRepLastName(e.target.value)}
                            placeholder="نام خانوادگی نماینده"
                            className="prm-glass-input"
                            required
                        />
                        <input
                            type="text"
                            maxLength={10}
                            value={repNationalCode}
                            onChange={(e) => setRepNationalCode(e.target.value)}
                            placeholder="کد ملی نماینده"
                            className="prm-glass-input"
                            required
                        />
                        <input
                            type="text"
                            maxLength={11}
                            value={repMobile}
                            onChange={(e) => setRepMobile(e.target.value)}
                            placeholder="شماره موبایل نماینده (09...)"
                            className="prm-glass-input"
                            required
                        />
                        <input
                            type="text"
                            value={repPosition}
                            onChange={(e) => setRepPosition(e.target.value)}
                            placeholder="سمت نماینده در شرکت"
                            className="prm-glass-input md:col-span-2"
                            required
                        />
                    </div>
                )}
            </div>

            <div className="prm-glass-card grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">روزنامه رسمی تاسیس</label>
                    <input
                        type="file"
                        accept=".pdf,image/*"
                        onChange={(e) => setGazetteFile(e.target.files?.[0] ?? null)}
                        className="prm-glass-input"
                    />
                </div>
                <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">آخرین آگهی تغییرات</label>
                    <input
                        type="file"
                        accept=".pdf,image/*"
                        onChange={(e) => setChangesFile(e.target.files?.[0] ?? null)}
                        className="prm-glass-input"
                    />
                </div>
                <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">معرفی‌نامه رسمی نماینده</label>
                    <input
                        type="file"
                        accept=".pdf,image/*"
                        onChange={(e) => setIntroFile(e.target.files?.[0] ?? null)}
                        className="prm-glass-input"
                    />
                </div>
            </div>

            <div className="prm-glass-card flex flex-wrap items-center justify-between gap-4">
                <label className="flex cursor-pointer items-center gap-3 font-medium text-slate-900">
                    <input
                        type="checkbox"
                        checked={vipRequested}
                        onChange={(e) => setVipRequested(e.target.checked)}
                    />
                    درخواست نشان ویژه شرکت‌های VIP آتریانا
                </label>
                <button type="submit" disabled={submitting} className="prm-btn-primary">
                    {submitting ? "در حال ارسال..." : "ثبت نهایی و ارسال برای تایید"}
                </button>
            </div>
        </form>
    );
}
