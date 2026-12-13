"use client";

import { ReactNode, useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import styles from "./prm-admin-business-profile-list.module.css";

interface PrmAdminBusinessProfileListProps {
    token: string;
    locale: string;
}

interface PrmBusinessProfileItem {
    id: number | string;
    user?: {
        name?: string;
        phone?: string;
        avatar?: string;
    };
    passport_name?: string;
    headline?: string;
    country?: string;
    city?: string;
    status: string;
    created_at?: string;
}

export function PrmAdminBusinessProfileList({
    token,
    locale,
}: PrmAdminBusinessProfileListProps): ReactNode {
    const router = useRouter();
    const [profiles, setProfiles] = useState<PrmBusinessProfileItem[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [search, setSearch] = useState<string>("");
    const [statusFilter, setStatusFilter] = useState<string>("");
    const [error, setError] = useState<string | null>(null);

    const fetchProfiles = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            
            const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
            const response = await axios.get(`${apiBase}/admin/business-profiles`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: "application/json",
                },
                params: {
                    search: search || undefined,
                    status: statusFilter || undefined,
                },
            });

            if (response.data && response.data.data) {
                setProfiles(response.data.data);
            } else if (Array.isArray(response.data)) {
                setProfiles(response.data);
            } else {
                setProfiles([]);
            }
        } catch (err: unknown) {
            if (axios.isAxiosError(err) && err.response?.status === 401) {
                router.push(`/${locale}/admin/login`);
                return;
            }
            setError("خطا در دریافت اطلاعات نمایه‌های تجاری");
        } finally {
            setLoading(false);
        }
    }, [token, search, statusFilter, locale, router]);

    useEffect(() => {
        fetchProfiles();
    }, [fetchProfiles]);

    return (
        <section className={styles["prm-profile-list-container"]}>
            <header className={styles["prm-profile-list-header"]}>
                <div className={styles["prm-profile-list-title-group"]}>
                    <h1 className={styles["prm-profile-list-title"]}>
                        مدیریت نمایه‌های تجاری (Business Profiles)
                    </h1>
                    <p className={styles["prm-profile-list-subtitle"]}>
                        بررسی مدارک، اعتبارسنجی تخصص‌ها و تأیید هویت حرفه‌ای کاربران
                    </p>
                </div>
            </header>

            <div className={styles["prm-profile-list-toolbar"]}>
                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="جستجوی نام، تلفن، تیتر..."
                    className={styles["prm-profile-input-search"]}
                />

                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className={styles["prm-profile-select-status"]}
                >
                    <option value="">تمام وضعیت‌ها</option>
                    <option value="pending">در انتظار بررسی</option>
                    <option value="approved">تأیید شده</option>
                    <option value="rejected">رد شده</option>
                </select>
            </div>

            {error && <div className={styles["prm-profile-error-box"]}>{error}</div>}

            <div className={styles["prm-profile-table-wrapper"]}>
                <table className={styles["prm-profile-table"]}>
                    <thead>
                        <tr>
                            <th>کاربر و عکس</th>
                            <th>نام انگلیسی (پاسپورت)</th>
                            <th>تیتر تجاری</th>
                            <th>کشور / شهر</th>
                            <th>وضعیت</th>
                            <th>تاریخ ثبت</th>
                            <th>عملیات</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={7} className={styles["prm-profile-loading-cell"]}>
                                    در حال بارگذاری اطلاعات...
                                </td>
                            </tr>
                        ) : profiles.length === 0 ? (
                            <tr>
                                <td colSpan={7} className={styles["prm-profile-empty-cell"]}>
                                    موردی یافت نشد.
                                </td>
                            </tr>
                        ) : (
                            profiles.map((profile) => (
                                <tr key={profile.id}>
                                    <td>{profile.user?.name || "---"}</td>
                                    <td>{profile.passport_name || "---"}</td>
                                    <td>{profile.headline || "---"}</td>
                                    <td>{`${profile.country || ""} / ${profile.city || ""}`}</td>
                                    <td>
                                        <span className={`${styles["prm-profile-badge"]} ${styles[`prm-status-${profile.status}`]}`}>
                                            {profile.status}
                                        </span>
                                    </td>
                                    <td>{profile.created_at || "---"}</td>
                                    <td>
                                        <button
                                            onClick={() => router.push(`/${locale}/admin/business-profiles/${profile.id}`)}
                                            className={styles["prm-btn-action"]}
                                        >
                                            مشاهده
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
