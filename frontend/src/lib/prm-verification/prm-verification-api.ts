import { PrmVerificationOverview } from "@/types/prm-verification";

const prmApiBaseUrl =
    process.env.NEXT_PUBLIC_PRM_API_URL ?? "http://api.atriana.test/api";

export async function prmGetVerificationStatus(
    token: string,
): Promise<PrmVerificationOverview> {
    const response = await fetch(`${prmApiBaseUrl}/v1/verification/status`, {
        headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
        },
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data?.message ?? "خطا در دریافت وضعیت احراز هویت");
    }

    return data.verification as PrmVerificationOverview;
}

export async function prmSubmitPersonalVerification(
    token: string,
    formData: FormData,
): Promise<{ message: string; verification: PrmVerificationOverview }> {
    const response = await fetch(`${prmApiBaseUrl}/v1/verification/personal`, {
        method: "POST",
        headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
        },
        body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
        const firstError = data?.errors
            ? (Object.values(data.errors)[0] as string[])?.[0]
            : null;
        throw new Error(
            firstError ?? data?.message ?? "خطا در ثبت اطلاعات احراز هویت",
        );
    }

    return {
        message: data.message,
        verification: data.verification as PrmVerificationOverview,
    };
}
