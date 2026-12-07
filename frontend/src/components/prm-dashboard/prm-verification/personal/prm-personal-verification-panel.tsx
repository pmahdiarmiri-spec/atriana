"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import {
    PrmPersonalBusinessRole,
    PrmVerificationOverview,
} from "@/types/prm-verification";
import {
    prmSendVerificationMobileOtp,
    prmSubmitPersonalVerification,
    prmVerifyVerificationMobileOtp,
} from "@/lib/prm-verification/prm-verification-api";
import { PrmCalendarPicker } from "@/components/layout/prm-calendar-picker";

interface PrmPersonalVerificationPanelProps {
    token: string;
    initialFirstName?: string | null;
    initialLastName?: string | null;
    overview: PrmVerificationOverview | null;
    onVerificationUpdated: (overview: PrmVerificationOverview) => void;
}

const prmBusinessRoleOptions: Array<{
    value: PrmPersonalBusinessRole;
    label: string;
}> = [
    { value: "broker", label: "دلال" },
    { value: "intermediary", label: "واسطه تجاری" },
    { value: "exporter", label: "صادرکننده" },
    { value: "importer", label: "واردکننده" },
    { value: "merchant", label: "بازرگان" },
    { value: "customs_clearance", label: "ترخیصکار گمرکی" },
    { value: "manufacturer", label: "تولیدکننده" },
    { value: "sales_agent", label: "نماینده فروش" },
    { value: "logistics_agent", label: "کارگزار حملونقل بینالملل" },
];

export function PrmPersonalVerificationPanel({
    token,
    initialFirstName,
    initialLastName,
    overview,
    onVerificationUpdated,
}: PrmPersonalVerificationPanelProps): React.ReactNode {
    const [prmSubmitting, setPrmSubmitting] = useState<boolean>(false);
    const [prmError, setPrmError] = useState<string>("");
    const [prmSuccess, setPrmSuccess] = useState<string>("");

    const [prmFirstName, setPrmFirstName] = useState<string>(
        initialFirstName ?? "",
    );
    const [prmLastName, setPrmLastName] = useState<string>(
        initialLastName ?? "",
    );
    const [prmNationalCode, setPrmNationalCode] = useState<string>("");
    const [prmMobile, setPrmMobile] = useState<string>("");
    const [prmMobileVerified, setPrmMobileVerified] = useState<boolean>(false);
    const [prmOtpCode, setPrmOtpCode] = useState<string>("");
    const [prmOtpSent, setPrmOtpSent] = useState<boolean>(false);
    const [prmOtpLoading, setPrmOtpLoading] = useState<boolean>(false);

    const [prmBusinessRole, setPrmBusinessRole] = useState<string>("");
    const [prmBirthDate, setPrmBirthDate] = useState<string>("");
    const [prmPostalCode, setPrmPostalCode] = useState<string>("");
    const [prmAddress, setPrmAddress] = useState<string>("");
    const [prmCardFile, setPrmCardFile] = useState<File | null>(null);
    const [prmCardPreview, setPrmCardPreview] = useState<string | null>(null);

    useEffect(() => {
        if (!overview) {
            return;
        }
        const personal = overview.scopes.personal;
        const overviewWithMobile = overview as PrmVerificationOverview & {
            mobile?: string | null;
            mobile_verified?: boolean;
        };
        setPrmFirstName(personal.first_name ?? initialFirstName ?? "");
        setPrmLastName(personal.last_name ?? initialLastName ?? "");
        setPrmNationalCode(personal.national_code ?? "");
        setPrmMobile(overviewWithMobile.mobile ?? "");
        setPrmMobileVerified(Boolean(overviewWithMobile.mobile_verified));
        setPrmBusinessRole(personal.business_role ?? "");
        setPrmBirthDate(personal.birth_date ?? "");
        setPrmPostalCode(personal.postal_code ?? "");
        setPrmAddress(personal.address ?? "");
        setPrmCardPreview(personal.national_card_front_url ?? null);
    }, [overview, initialFirstName, initialLastName]);

    const currentStatus = overview?.overall_status ?? "unverified";
    const isFormLocked =
        currentStatus === "pending" ||
        currentStatus === "basic_verified" ||
        currentStatus === "vip_verified";

    const prmHandleNumericInput = (
        value: string,
        maxLength: number,
        setter: (val: string) => void,
    ): void => {
        if (isFormLocked) {
            return;
        }
        const onlyDigits = value.replace(/[^0-9]/g, "").slice(0, maxLength);
        setter(onlyDigits);
    };

    const prmHandleSendOtp = async (): Promise<void> => {
        if (isFormLocked) {
            return;
        }
        setPrmError("");
        setPrmSuccess("");

        if (!/^09\d{9}$/.test(prmMobile)) {
            setPrmError("شماره موبایل باید ۱۱ رقم و با 09 شروع شود.");
            return;
        }

        setPrmOtpLoading(true);
        try {
            const res = await prmSendVerificationMobileOtp(token, prmMobile);
            setPrmOtpSent(true);
            setPrmSuccess(res.message);
        } catch (error) {
            setPrmError(
                error instanceof Error
                    ? error.message
                    : "خطا در ارسال کد تایید",
            );
        } finally {
            setPrmOtpLoading(false);
        }
    };

    const prmHandleVerifyOtp = async (): Promise<void> => {
        if (isFormLocked) {
            return;
        }
        setPrmError("");
        setPrmSuccess("");

        if (prmOtpCode.length !== 5) {
            setPrmError("کد تایید احراز هویت باید دقیقاً ۵ رقم باشد.");
            return;
        }

        setPrmOtpLoading(true);
        try {
            const res = await prmVerifyVerificationMobileOtp(
                token,
                prmMobile,
                prmOtpCode,
            );
            setPrmMobileVerified(true);
            setPrmOtpSent(false);
            setPrmOtpCode("");
            setPrmSuccess(res.message);
            onVerificationUpdated(res.verification);
        } catch (error) {
            setPrmError(
                error instanceof Error
                    ? error.message
                    : "خطا در تایید کد احراز هویت",
            );
        } finally {
            setPrmOtpLoading(false);
        }
    };

    const prmHandleFileChange = (event: ChangeEvent<HTMLInputElement>): void => {
        if (isFormLocked) {
            return;
        }
        const file = event.target.files?.[0] ?? null;
        if (!file) {
            return;
        }
        setPrmCardFile(file);
        setPrmCardPreview(URL.createObjectURL(file));
    };

    const prmHandleSubmit = async (
        event: FormEvent<HTMLFormElement>,
    ): Promise<void> => {
        event.preventDefault();
        if (isFormLocked) {
            return;
        }
        setPrmError("");
        setPrmSuccess("");

        if (!prmMobileVerified) {
            setPrmError(
                "ابتدا باید شماره موبایل خود را با کد تایید ۵ رقمی احراز هویت کنید.",
            );
            return;
        }

        if (prmNationalCode.length !== 10) {
            setPrmError("کد ملی باید دقیقاً ۱۰ رقم عددی باشد.");
            return;
        }

        if (!prmBusinessRole) {
            setPrmError("لطفاً نقش تجاری خود را از لیست انتخاب کنید.");
            return;
        }

        if (!prmBirthDate.trim()) {
            setPrmError("انتخاب تاریخ تولد الزامی است.");
            return;
        }

        if (!prmCardFile && !overview?.scopes.personal.has_national_card_front) {
            setPrmError("آپلود تصویر روی کارت ملی الزامی است.");
            return;
        }

        const formData = new FormData();
        formData.append("first_name", prmFirstName.trim());
        formData.append("last_name", prmLastName.trim());
        formData.append("national_code", prmNationalCode);
        formData.append("business_role", prmBusinessRole);
        formData.append("birth_date", prmBirthDate.trim());
        if (prmPostalCode) {
            formData.append("postal_code", prmPostalCode);
        }
        if (prmAddress.trim()) {
            formData.append("address", prmAddress.trim());
        }
        if (prmCardFile) {
            formData.append("national_card_front", prmCardFile);
        }

        setPrmSubmitting(true);

        try {
            const result = await prmSubmitPersonalVerification(token, formData);
            setPrmSuccess(result.message);
            onVerificationUpdated(result.verification);
        } catch (error) {
            setPrmError(
                error instanceof Error
                    ? error.message
                    : "خطا در ثبت اطلاعات احراز هویت",
            );
        } finally {
            setPrmSubmitting(false);
        }
    };

    const rejectionReason = overview?.scopes.personal.rejection_reason;
    const lockedInputStyle = isFormLocked ? { cursor: "default" } : undefined;

    return (
        <form
            id="prm-personal-verification-panel"
            className="prm-verification-form"
            onSubmit={prmHandleSubmit}
        >
            {isFormLocked && (
                <div className="prm-verification-field prm-verification-field-full">
                    <div className="prm-verification-badge prm-verification-badge-pending">
                        {currentStatus === "pending"
                            ? "درخواست احراز هویت شما ثبت گردیده و در حال بررسی است؛ در این مرحله امکان ویرایش اطلاعات وجود ندارد."
                            : "اطلاعات احراز هویت شما تایید شده است و امکان ویرایش آن وجود ندارد."}
                    </div>
                </div>
            )}

            {rejectionReason && (
                <div className="prm-verification-field prm-verification-field-full">
                    <div className="prm-verification-badge prm-verification-badge-rejected">
                        دلیل رد قبلی: {rejectionReason}
                    </div>
                </div>
            )}

            {prmError && (
                <div className="prm-verification-field prm-verification-field-full">
                    <div className="prm-verification-badge prm-verification-badge-rejected">
                        {prmError}
                    </div>
                </div>
            )}

            {prmSuccess && (
                <div className="prm-verification-field prm-verification-field-full">
                    <div className="prm-verification-badge prm-verification-badge-basic">
                        {prmSuccess}
                    </div>
                </div>
            )}

            <div className="prm-verification-field prm-verification-field-full">
                <label htmlFor="prm-verify-mobile">
                    شماره موبایل (تاکید مهم: سیمکارت حتماً باید به نام صاحب کد ملی باشد)
                </label>
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                    <input
                        id="prm-verify-mobile"
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        className="prm-verification-input prm-verification-numeric"
                        style={{ ...lockedInputStyle, flex: 1, minWidth: "200px" }}
                        value={prmMobile}
                        onChange={(e) => {
                            prmHandleNumericInput(e.target.value, 11, setPrmMobile);
                            setPrmMobileVerified(false);
                            setPrmOtpSent(false);
                        }}
                        placeholder="09120000000"
                        readOnly={isFormLocked}
                        required
                    />
                    {!isFormLocked && !prmMobileVerified && (
                        <button
                            type="button"
                            className="prm-verification-submit-btn"
                            style={{ width: "auto", padding: "0 16px" }}
                            onClick={prmHandleSendOtp}
                            disabled={prmOtpLoading}
                        >
                            {prmOtpLoading ? "در حال ارسال..." : "ارسال کد تایید ۵ رقمی"}
                        </button>
                    )}
                    {prmMobileVerified && (
                        <span className="prm-verification-badge prm-verification-badge-basic">
                            موبایل تایید شده
                        </span>
                    )}
                </div>
            </div>

            {!isFormLocked && prmOtpSent && !prmMobileVerified && (
                <div className="prm-verification-field prm-verification-field-full">
                    <label htmlFor="prm-verify-mobile-otp">
                        تایید کد احراز هویت (۵ رقمی)
                    </label>
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                        <input
                            id="prm-verify-mobile-otp"
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            className="prm-verification-input prm-verification-numeric"
                            style={{ flex: 1, minWidth: "160px" }}
                            value={prmOtpCode}
                            onChange={(e) =>
                                prmHandleNumericInput(e.target.value, 5, setPrmOtpCode)
                            }
                            placeholder="کد ۵ رقمی پیامکشده"
                        />
                        <button
                            type="button"
                            className="prm-verification-submit-btn"
                            style={{ width: "auto", padding: "0 16px" }}
                            onClick={prmHandleVerifyOtp}
                            disabled={prmOtpLoading}
                        >
                            {prmOtpLoading ? "در حال بررسی..." : "تایید کد"}
                        </button>
                    </div>
                </div>
            )}

            <div className="prm-verification-field">
                <label htmlFor="prm-verify-first-name">نام دقیق (مطابق کارت ملی)</label>
                <input
                    id="prm-verify-first-name"
                    type="text"
                    className="prm-verification-input"
                    style={lockedInputStyle}
                    value={prmFirstName}
                    onChange={(e) => setPrmFirstName(e.target.value)}
                    readOnly={isFormLocked}
                    required
                />
            </div>

            <div className="prm-verification-field">
                <label htmlFor="prm-verify-last-name">نام خانوادگی دقیق (مطابق کارت ملی)</label>
                <input
                    id="prm-verify-last-name"
                    type="text"
                    className="prm-verification-input"
                    style={lockedInputStyle}
                    value={prmLastName}
                    onChange={(e) => setPrmLastName(e.target.value)}
                    readOnly={isFormLocked}
                    required
                />
            </div>

            <div className="prm-verification-field">
                <label htmlFor="prm-verify-national-code">کد ملی (۱۰ رقم بدون خط تیره)</label>
                <input
                    id="prm-verify-national-code"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    className="prm-verification-input prm-verification-numeric"
                    style={lockedInputStyle}
                    value={prmNationalCode}
                    onChange={(e) =>
                        prmHandleNumericInput(e.target.value, 10, setPrmNationalCode)
                    }
                    placeholder="مثلاً 1234567890"
                    readOnly={isFormLocked}
                    required
                />
            </div>

            <div className="prm-verification-field">
                <label htmlFor="prm-verify-business-role">نقش تجاری شما</label>
                <select
                    id="prm-verify-business-role"
                    className="prm-verification-select"
                    style={lockedInputStyle}
                    value={prmBusinessRole}
                    onChange={(e) => setPrmBusinessRole(e.target.value)}
                    disabled={isFormLocked}
                    required
                >
                    <option value="">انتخاب کنید...</option>
                    {prmBusinessRoleOptions.map((role) => (
                        <option key={role.value} value={role.value}>
                            {role.label}
                        </option>
                    ))}
                </select>
            </div>

            <div className="prm-verification-field">
                <label htmlFor="prm-verify-birth-date">تاریخ تولد</label>
                <PrmCalendarPicker
                    id="prm-verify-birth-date"
                    value={prmBirthDate}
                    onChange={setPrmBirthDate}
                    placeholder="انتخاب تاریخ تولد"
                    disabled={isFormLocked}
                    required
                />
            </div>

            <div className="prm-verification-field">
                <label htmlFor="prm-verify-postal-code">کد پستی (اختیاری - ۱۰ رقم)</label>
                <input
                    id="prm-verify-postal-code"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    className="prm-verification-input prm-verification-numeric"
                    style={lockedInputStyle}
                    value={prmPostalCode}
                    onChange={(e) =>
                        prmHandleNumericInput(e.target.value, 10, setPrmPostalCode)
                    }
                    placeholder="کد پستی ۱۰ رقمی"
                    readOnly={isFormLocked}
                />
            </div>

            <div className="prm-verification-field prm-verification-field-full">
                <label htmlFor="prm-verify-address">آدرس محل سکونت یا دفتر کار (اختیاری)</label>
                <textarea
                    id="prm-verify-address"
                    rows={2}
                    className="prm-verification-textarea"
                    style={lockedInputStyle}
                    value={prmAddress}
                    onChange={(e) => setPrmAddress(e.target.value)}
                    readOnly={isFormLocked}
                />
            </div>

            <div className="prm-verification-field prm-verification-field-full">
                <label htmlFor="prm-verify-card-front">تصویر روی کارت ملی (فقط رو)</label>
                <label
                    htmlFor={isFormLocked ? undefined : "prm-verify-card-front"}
                    className="prm-verification-upload-box"
                    style={lockedInputStyle}
                >
                    <input
                        id="prm-verify-card-front"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        hidden
                        disabled={isFormLocked}
                        onChange={prmHandleFileChange}
                    />
                    {prmCardPreview ? (
                        <img
                            src={prmCardPreview}
                            alt="پیشنمایش روی کارت ملی"
                            className="prm-verification-preview"
                        />
                    ) : (
                        <span>برای انتخاب تصویر روی کارت ملی کلیک کنید (حداکثر ۵ مگابایت)</span>
                    )}
                </label>
            </div>

            {!isFormLocked && (
                <div className="prm-verification-field prm-verification-field-full">
                    <button
                        type="submit"
                        className="prm-verification-submit-btn"
                        disabled={prmSubmitting}
                    >
                        {prmSubmitting
                            ? "در حال استعلام شاهکار و ارسال اطلاعات..."
                            : "ثبت و ارسال برای احراز هویت"}
                    </button>
                </div>
            )}
        </form>
    );
}
