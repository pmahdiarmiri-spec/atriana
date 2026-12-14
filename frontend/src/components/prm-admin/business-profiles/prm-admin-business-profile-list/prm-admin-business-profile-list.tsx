"use client";

import { ReactNode, useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import styles from "./prm-admin-business-profile-list.module.css";
import { prmGetAdminBusinessProfiles } from "@/lib/prm-admin/business-profiles/prm-admin-business-profiles-api";
import { PrmBusinessProfileData, PrmBusinessProfileStatus } from "@/types/prm-business-profile";

interface PrmAdminBusinessProfileListProps {
    token: string;
    locale: string;
}

export function PrmAdminBusinessProfileList({
    token,
    locale,
}: PrmAdminBusinessProfileListProps): ReactNode {
    const router = useRouter();
    const [profiles, setProfiles] = useState<PrmBusinessProfileData[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [search, setSearch] = useState<string>("");
    const [statusFilter, setStatusFilter] = useState<string>("");
    const [error, setError] = useState<string | null>(null);

    const fetchProfiles = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            const activeToken = token || (typeof window !== "undefined" ? window.localStorage.getItem("prm_admin_token") || "" : "");

            const data = await prmGetAdminBusinessProfiles(activeToken, {
                search: search || undefined,
                status: (statusFilter as PrmBusinessProfileStatus) || undefined,
            });

            if (data && Array.isArray(data.data)) {
                setProfiles(data.data);
            } else if (Array.isArray(data)) {
                setProfiles(data);
            } else {
                setProfiles([]);
            }
        } catch (err: unknown) {
            setError("خطا در دریافت اطلاعات نمایه‌های تجاری");
        } finally {
            setLoading(false);
        }
    }, [token, search, statusFilter]);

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
                            <th>نام و نام خانوادگی</th>
                            <th>نام انگلیسی</th>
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
                                    <td>{`${profile.first_name_fa || ""} ${profile.last_name_fa || ""}`.trim() || "---"}</td>
                                    <td>{`${profile.first_name_en || ""} ${profile.last_name_en || ""}`.trim() || "---"}</td>
                                    <td>{profile.headline || "---"}</td>
                                    <td>{`${profile.country?.name_fa || ""} / ${profile.city?.name_fa || ""}`}</td>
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
