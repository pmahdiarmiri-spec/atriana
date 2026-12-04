"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import "@/styles/layout/prm-calendar-picker.css";

export type PrmCalendarMode = "jalali" | "gregorian";

interface PrmCalendarPickerProps {
    id?: string;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    disabled?: boolean;
    required?: boolean;
    defaultMode?: PrmCalendarMode;
    className?: string;
}

const prmJalaliMonths = [
    "فروردین",
    "اردیبهشت",
    "خرداد",
    "تیر",
    "مرداد",
    "شهریور",
    "مهر",
    "آبان",
    "آذر",
    "دی",
    "بهمن",
    "اسفند",
];

const prmGregorianMonths = [
    "ژانویه",
    "فوریه",
    "مارس",
    "آوریل",
    "مه",
    "ژوئن",
    "ژوئیه",
    "اوت",
    "سپتامبر",
    "اکتبر",
    "نوامبر",
    "دسامبر",
];

const prmWeekDays = ["ش", "ی", "د", "س", "چ", "پ", "ج"];

function prmDiv(a: number, b: number): number {
    return Math.floor(a / b);
}

function prmIsJalaliLeap(jy: number): boolean {
    const breaks = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178];
    let jp = breaks[0];
    let jump = 0;
    for (let i = 1; i < breaks.length; i++) {
        const jm = breaks[i];
        jump = jm - jp;
        if (jy < jm) break;
        jp = jm;
    }
    let n = jy - jp;
    if (jump - n < 6) n = n - jump + prmDiv(jump + 4, 33) * 33;
    let leap = (((n + 1) % 33) - 1) % 4;
    if (leap === -1) leap = 4;
    return leap === 0;
}

function prmIsGregorianLeap(gy: number): boolean {
    return (gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0;
}

function prmJalaliMonthLength(jy: number, jm: number): number {
    if (jm <= 6) return 31;
    if (jm <= 11) return 30;
    return prmIsJalaliLeap(jy) ? 30 : 29;
}

function prmGregorianMonthLength(gy: number, gm: number): number {
    const lengths = [31, prmIsGregorianLeap(gy) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    return lengths[gm - 1] ?? 30;
}

function prmGregorianToJalali(gy: number, gm: number, gd: number): [number, number, number] {
    const gdm = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
    const gy2 = gm > 2 ? gy + 1 : gy;
    let days = 355666 + 365 * gy + prmDiv(gy2 + 3, 4) - prmDiv(gy2 + 99, 100) + prmDiv(gy2 + 399, 400) + gd + gdm[gm - 1];
    let jy = -1595 + 33 * prmDiv(days, 12053);
    days %= 12053;
    jy += 4 * prmDiv(days, 1461);
    days %= 1461;
    if (days > 365) {
        jy += prmDiv(days - 1, 365);
        days = (days - 1) % 365;
    }
    const jm = days < 186 ? 1 + prmDiv(days, 31) : 7 + prmDiv(days - 186, 30);
    const jd = 1 + (days < 186 ? days % 31 : (days - 186) % 30);
    return [jy, jm, jd];
}

function prmJalaliToGregorian(jy: number, jm: number, jd: number): [number, number, number] {
    jy += 1595;
    let days = -355668 + 365 * jy + prmDiv(jy, 33) * 8 + prmDiv((jy % 33) + 3, 4) + jd + (jm < 7 ? (jm - 1) * 31 : (jm - 7) * 30 + 186);
    let gy = 400 * prmDiv(days, 146097);
    days %= 146097;
    if (days > 36524) {
        gy += 100 * prmDiv(--days, 36524);
        days %= 36524;
        if (days >= 365) days++;
    }
    gy += 4 * prmDiv(days, 1461);
    days %= 1461;
    if (days > 365) {
        gy += prmDiv(days - 1, 365);
        days = (days - 1) % 365;
    }
    let gd = days + 1;
    const salA = [0, 31, prmIsGregorianLeap(gy) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    let gm = 0;
    for (gm = 1; gm <= 12 && gd > salA[gm]; gm++) {
        gd -= salA[gm];
    }
    return [gy, gm, gd];
}

function prmPad(num: number): string {
    return num < 10 ? `0${num}` : String(num);
}

function prmParseDateString(val: string): [number, number, number] | null {
    const cleaned = val.trim().replace(/-/g, "/");
    const parts = cleaned.split("/");
    if (parts.length !== 3) return null;
    const y = Number(parts[0]);
    const m = Number(parts[1]);
    const d = Number(parts[2]);
    if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) return null;
    if (m < 1 || m > 12 || d < 1 || d > 31) return null;
    return [y, m, d];
}

export function PrmCalendarPicker({
    id,
    value,
    onChange,
    placeholder = "انتخاب تاریخ",
    disabled = false,
    required = false,
    defaultMode = "jalali",
    className = "",
}: PrmCalendarPickerProps): React.ReactNode {
    const containerRef = useRef<HTMLDivElement>(null);
    const [prmOpen, setPrmOpen] = useState<boolean>(false);
    const [prmMode, setPrmMode] = useState<PrmCalendarMode>(defaultMode);

    const now = new Date();
    const [todayJy, todayJm] = prmGregorianToJalali(now.getFullYear(), now.getMonth() + 1, now.getDate());

    const [prmViewYear, setPrmViewYear] = useState<number>(() => {
        const parsed = prmParseDateString(value);
        if (parsed) return parsed[0];
        return defaultMode === "jalali" ? todayJy : now.getFullYear();
    });

    const [prmViewMonth, setPrmViewMonth] = useState<number>(() => {
        const parsed = prmParseDateString(value);
        if (parsed) return parsed[1];
        return defaultMode === "jalali" ? todayJm : now.getMonth() + 1;
    });

    useEffect(() => {
        const parsed = prmParseDateString(value);
        if (parsed) {
            const [y, m] = parsed;
            if (y < 1600) {
                setPrmMode("jalali");
                setPrmViewYear(y);
                setPrmViewMonth(m);
            } else {
                setPrmMode("gregorian");
                setPrmViewYear(y);
                setPrmViewMonth(m);
            }
        }
    }, [value]);

    useEffect(() => {
        const handleOutsideClick = (event: MouseEvent): void => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setPrmOpen(false);
            }
        };
        if (prmOpen) {
            document.addEventListener("mousedown", handleOutsideClick);
        }
        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
        };
    }, [prmOpen]);

    const prmSwitchMode = (targetMode: PrmCalendarMode): void => {
        if (targetMode === prmMode) return;
        if (targetMode === "gregorian") {
            const [gy, gm] = prmJalaliToGregorian(prmViewYear, prmViewMonth, 1);
            setPrmViewYear(gy);
            setPrmViewMonth(gm);
        } else {
            const [jy, jm] = prmGregorianToJalali(prmViewYear, prmViewMonth, 1);
            setPrmViewYear(jy);
            setPrmViewMonth(jm);
        }
        setPrmMode(targetMode);
    };

    const prmYearOptions = useMemo(() => {
        const current = prmMode === "jalali" ? todayJy : now.getFullYear();
        const start = current - 100;
        const end = current + 10;
        const years: number[] = [];
        for (let y = end; y >= start; y--) {
            years.push(y);
        }
        return years;
    }, [prmMode, todayJy]);

    const prmDaysInMonth =
        prmMode === "jalali"
            ? prmJalaliMonthLength(prmViewYear, prmViewMonth)
            : prmGregorianMonthLength(prmViewYear, prmViewMonth);

    const prmFirstDayOffset = useMemo(() => {
        let gDate: Date;
        if (prmMode === "jalali") {
            const [gy, gm, gd] = prmJalaliToGregorian(prmViewYear, prmViewMonth, 1);
            gDate = new Date(gy, gm - 1, gd);
        } else {
            gDate = new Date(prmViewYear, prmViewMonth - 1, 1);
        }
        return (gDate.getDay() + 1) % 7;
    }, [prmMode, prmViewYear, prmViewMonth]);

    const prmSelected = prmParseDateString(value);

    const prmHandleSelectDay = (day: number): void => {
        const formatted = `${prmViewYear}/${prmPad(prmViewMonth)}/${prmPad(day)}`;
        onChange(formatted);
        setPrmOpen(false);
    };

    const prmHandlePrevMonth = (): void => {
        if (prmViewMonth === 1) {
            setPrmViewMonth(12);
            setPrmViewYear((y) => y - 1);
        } else {
            setPrmViewMonth((m) => m - 1);
        }
    };

    const prmHandleNextMonth = (): void => {
        if (prmViewMonth === 12) {
            setPrmViewMonth(1);
            setPrmViewYear((y) => y + 1);
        } else {
            setPrmViewMonth((m) => m + 1);
        }
    };

    const prmMonthNames = prmMode === "jalali" ? prmJalaliMonths : prmGregorianMonths;

    return (
        <div ref={containerRef} className={`prm-calendar-wrapper ${className}`}>
            <input
                id={id}
                type="text"
                readOnly
                required={required}
                value={value}
                placeholder={placeholder}
                onClick={() => {
                    if (!disabled) {
                        setPrmOpen((prev) => !prev);
                    }
                }}
                className={`prm-calendar-input ${disabled ? "prm-calendar-input-locked" : ""}`}
            />

            {prmOpen && !disabled && (
                <div className="prm-calendar-popover" dir="rtl">
                    <div className="prm-calendar-mode-switch">
                        <button
                            type="button"
                            className={`prm-calendar-mode-btn ${prmMode === "jalali" ? "prm-calendar-mode-active" : ""}`}
                            onClick={() => prmSwitchMode("jalali")}
                        >
                            شمسی
                        </button>
                        <button
                            type="button"
                            className={`prm-calendar-mode-btn ${prmMode === "gregorian" ? "prm-calendar-mode-active" : ""}`}
                            onClick={() => prmSwitchMode("gregorian")}
                        >
                            میلادی
                        </button>
                    </div>

                    <div className="prm-calendar-header">
                        <button
                            type="button"
                            className="prm-calendar-nav-btn"
                            onClick={prmHandlePrevMonth}
                            aria-label="ماه قبل"
                        >
                            ‹
                        </button>

                        <div className="prm-calendar-selectors">
                            <select
                                className="prm-calendar-select"
                                value={prmViewMonth}
                                onChange={(e) => setPrmViewMonth(Number(e.target.value))}
                            >
                                {prmMonthNames.map((name, idx) => (
                                    <option key={name} value={idx + 1}>
                                        {name}
                                    </option>
                                ))}
                            </select>

                            <select
                                className="prm-calendar-select"
                                value={prmViewYear}
                                onChange={(e) => setPrmViewYear(Number(e.target.value))}
                            >
                                {prmYearOptions.map((y) => (
                                    <option key={y} value={y}>
                                        {y}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <button
                            type="button"
                            className="prm-calendar-nav-btn"
                            onClick={prmHandleNextMonth}
                            aria-label="ماه بعد"
                        >
                            ›
                        </button>
                    </div>

                    <div className="prm-calendar-weekdays">
                        {prmWeekDays.map((wd) => (
                            <span key={wd} className="prm-calendar-weekday">
                                {wd}
                            </span>
                        ))}
                    </div>

                    <div className="prm-calendar-days">
                        {Array.from({ length: prmFirstDayOffset }).map((_, idx) => (
                            <span key={`empty-${idx}`} className="prm-calendar-day-empty" />
                        ))}

                        {Array.from({ length: prmDaysInMonth }).map((_, idx) => {
                            const day = idx + 1;
                            const isSelected =
                                prmSelected !== null &&
                                prmSelected[0] === prmViewYear &&
                                prmSelected[1] === prmViewMonth &&
                                prmSelected[2] === day;

                            return (
                                <button
                                    key={day}
                                    type="button"
                                    className={`prm-calendar-day ${isSelected ? "prm-calendar-day-selected" : ""}`}
                                    onClick={() => prmHandleSelectDay(day)}
                                >
                                    {day}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}
