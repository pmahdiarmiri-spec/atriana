<?php

namespace App\Services\PrmVerification;

use App\Models\User;
use App\Services\PrmSms\PrmSmsService;
use Illuminate\Support\Facades\Cache;
use Illuminate\Validation\ValidationException;

class PrmVerificationMobileOtpService
{
    private const OTP_TTL_SECONDS = 180;
    private const COOLDOWN_SECONDS = 60;

    public function __construct(
        protected PrmSmsService $smsService
    ) {
    }

    public function sendOtp(User $user, string $mobile): void
    {
        $this->ensureMobileIsAvailable($user, $mobile);

        $cooldownKey = $this->cooldownKey($user->id, $mobile);
        if (Cache::has($cooldownKey)) {
            throw ValidationException::withMessages([
                'mobile' => ['لطفاً ۶۰ ثانیه صبر کنید و سپس مجدداً درخواست کد تایید دهید.'],
            ]);
        }

        $code = (string) random_int(10000, 99999);
        Cache::put($this->otpKey($user->id, $mobile), $code, self::OTP_TTL_SECONDS);
        Cache::put($cooldownKey, true, self::COOLDOWN_SECONDS);

        $text = "کد تایید احراز هویت شما در پلتفرم آتریانا: {$code}\nاین کد تا ۳ دقیقه معتبر است.";
        $this->smsService->send($mobile, $text);
    }

    public function verifyOtp(User $user, string $mobile, string $code): User
    {
        $this->ensureMobileIsAvailable($user, $mobile);

        $otpKey = $this->otpKey($user->id, $mobile);
        $cachedCode = Cache::get($otpKey);

        if ($cachedCode === null || (string) $cachedCode !== $code) {
            throw ValidationException::withMessages([
                'code' => ['کد تایید احراز هویت نامعتبر یا منقضی شده است.'],
            ]);
        }

        Cache::forget($otpKey);

        $updates = [
            'mobile_verified_at' => now(),
        ];

        if ($user->mobile !== $mobile) {
            $updates['mobile'] = $mobile;
        }

        $user->update($updates);

        return $user->fresh();
    }

    protected function ensureMobileIsAvailable(User $user, string $mobile): void
    {
        $exists = User::query()
            ->where('mobile', $mobile)
            ->where('id', '!=', $user->id)
            ->exists();

        if ($exists) {
            throw ValidationException::withMessages([
                'mobile' => ['این شماره موبایل قبلاً در سیستم برای کاربر دیگری ثبت شده است.'],
            ]);
        }
    }

    private function otpKey(int $userId, string $mobile): string
    {
        return "prm_verify_mobile_otp:{$userId}:{$mobile}";
    }

    private function cooldownKey(int $userId, string $mobile): string
    {
        return "prm_verify_mobile_cooldown:{$userId}:{$mobile}";
    }
}
