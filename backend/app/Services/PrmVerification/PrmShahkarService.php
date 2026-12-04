<?php

namespace App\Services\PrmVerification;

use Illuminate\Support\Facades\Http;
use RuntimeException;

class PrmShahkarService
{
    public function verify(string $nationalCode, string $mobile, bool $isCompany = false): bool
    {
        $apiKey = config('services.shahkar.api_key');
        $baseUrl = config('services.shahkar.base_url', 'https://s.api.ir/api/sw1/Shahkar');

        if (blank($apiKey)) {
            throw new RuntimeException('کلید وب‌سرویس شاهکار در تنظیمات سیستم تعریف نشده است.');
        }

        $response = Http::timeout(15)
            ->withHeaders([
                'Content-Type' => 'application/json',
                'Authorization' => 'Bearer ' . $apiKey,
            ])
            ->post($baseUrl, [
                'nationalCode' => $nationalCode,
                'mobile' => $mobile,
                'isCompany' => $isCompany,
            ]);

        if (! $response->successful()) {
            throw new RuntimeException('خطا در برقراری ارتباط با سامانه استعلام شاهکار. لطفاً دقایقی دیگر مجدداً تلاش کنید.');
        }

        $payload = $response->json();

        if (! is_array($payload) || ! ($payload['success'] ?? false)) {
            $message = $payload['message'] ?? 'استعلام از سامانه شاهکار با خطا مواجه شد.';
            throw new RuntimeException((string) $message);
        }

        return (bool) ($payload['data'] ?? false);
    }
}
