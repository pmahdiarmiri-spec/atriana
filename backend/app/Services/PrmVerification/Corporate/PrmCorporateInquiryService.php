<?php

namespace App\Services\PrmVerification\Corporate;

use Illuminate\Support\Facades\Http;
use RuntimeException;

class PrmCorporateInquiryService
{
    public function inquire(string $nationalId): array
    {
        $apiKey = trim((string) (config('services.shahkar.api_key') ?: env('SHAHKAR_API_KEY', '')));
        $endpoint = trim((string) (config('services.shahkar.company_info_url') ?: env('COMPANY_INFO_BASE_URL', 'https://s.api.ir/api/sw1/CompanyInfo')));

        if (empty($apiKey)) {
            throw new RuntimeException('کلید وبسرویس استعلام شرکت تنظیم نشده است.');
        }

        $authorizationHeader = str_starts_with(strtolower($apiKey), 'bearer ')
            ? $apiKey
            : 'Bearer ' . $apiKey;

        $client = Http::timeout(15)->withHeaders([
            'Content-Type' => 'application/json',
            'Accept' => 'application/json',
            'Authorization' => $authorizationHeader,
        ]);

        if (app()->isLocal()) {
            $client = $client->withoutVerifying();
        }

        $response = $client->post($endpoint, [
            'nationalID' => $nationalId,
        ]);

        if ($response->failed()) {
            $remoteMessage = $response->json('message') ?? $response->body();
            throw new RuntimeException('خطا در ارتباط با سامانه استعلام اشخاص حقوقی: ' . $response->status() . ' - ' . $remoteMessage);
        }

        $payload = $response->json();

        if (!is_array($payload) || empty($payload['data'])) {
            $message = $payload['message'] ?? 'اطلاعاتی برای این شناسه ملی یافت نشد.';
            throw new RuntimeException((string) $message);
        }

        $data = $payload['data'];

        return [
            'company_type' => $data['companyType'] ?? null,
            'company_name' => $data['name'] ?? null,
            'national_id' => (string) ($data['nationalID'] ?? $nationalId),
            'register_number' => isset($data['registerNumber']) ? (string) $data['registerNumber'] : null,
            'register_date' => $data['registerDate'] ?? null,
            'is_active' => (bool) ($data['active'] ?? false),
            'address' => $data['address'] ?? null,
            'postal_code' => isset($data['postalCode']) ? (string) $data['postalCode'] : null,
            'province' => $data['province'] ?? null,
            'city' => $data['city'] ?? null,
            'end_date' => $data['endDate'] ?? null,
        ];
    }
}
