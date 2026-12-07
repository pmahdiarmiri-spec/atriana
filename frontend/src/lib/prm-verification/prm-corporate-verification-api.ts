import { PrmVerificationOverview } from "@/types/prm-verification";

const prmApiBaseUrl =
    process.env.NEXT_PUBLIC_PRM_API_URL ?? "http://api.atriana.test/api";

export interface PrmCorporateInquiryResult {
    company_type: string | null;
    company_name: string | null;
    national_id: string;
    register_number: string | null;
    register_date: string | null;
    is_active: boolean;
    address: string | null;
    postal_code: string | null;
    province: string | null;
    city: string | null;
    end_date: string | null;
}

export async function prmInquireCorporateByNationalId(
    token: string,
    nationalId: string,
): Promise<PrmCorporateInquiryResult> {
    const response = await fetch(
        `${prmApiBaseUrl}/v1/verification/corporate/inquiry`,
        {
            method: "POST",
            headers: {
                Accept: "application/json",
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ national_id: nationalId }),
        },
    );

    const data = await response.json();

    if (!response.ok) {
        const firstError = data?.errors
            ? (Object.values(data.errors)[0] as string[])?.[0]
            : null;
        throw new Error(
            firstError ?? data?.message ?? "خطا در استعلام اطلاعات شرکت",
        );
    }

    return data.company as PrmCorporateInquiryResult;
}

export async function prmSubmitCorporateVerification(
    token: string,
    formData: FormData,
): Promise<{ message: string; verification: PrmVerificationOverview }> {
    const response = await fetch(
        `${prmApiBaseUrl}/v1/verification/corporate/submit`,
        {
            method: "POST",
            headers: {
                Accept: "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: formData,
        },
    );

    const data = await response.json();

    if (!response.ok) {
        const firstError = data?.errors
            ? (Object.values(data.errors)[0] as string[])?.[0]
            : null;
        throw new Error(
            firstError ?? data?.message ?? "خطا در ثبت احراز هویت شرکتی",
        );
    }

    return {
        message: data.message,
        verification: data.verification as PrmVerificationOverview,
    };
}
