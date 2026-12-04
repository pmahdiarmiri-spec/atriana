<?php

namespace App\Services\PrmNotifications\Channels;

use App\Enums\PrmVerification\PrmVerificationStatus;
use App\Services\PrmNotifications\Contracts\PrmNotificationServiceInterface;
use App\Services\PrmSms\DTO\PrmSmsResultDto;
use App\Services\PrmSms\PrmSmsService;

class PrmVerificationSmsNotificationService implements PrmNotificationServiceInterface
{
    private PrmSmsService $smsService;

    public function __construct(PrmSmsService $smsService)
    {
        $this->smsService = $smsService;
    }

    public function send(string $target, array $data): PrmSmsResultDto
    {
        $status = $data['status'] instanceof PrmVerificationStatus
            ? $data['status']
            : PrmVerificationStatus::from((string) $data['status']);

        return $this->sendStatusUpdate($target, $status, $data);
    }

    public function sendStatusUpdate(string $mobile, PrmVerificationStatus $status, array $context = []): PrmSmsResultDto
    {
        $fullName = trim((string) ($context['full_name'] ?? ''));
        $greetingName = $fullName !== '' ? "، {$fullName}" : '';

        $scopeLabel = trim((string) ($context['scope_label'] ?? ''));
        $scopeText = $scopeLabel !== '' ? " {$scopeLabel}" : '';

        $roleLabel = trim((string) ($context['role_label'] ?? ''));
        $roleText = $roleLabel !== '' ? " ({$roleLabel})" : '';

        $rejectionReason = trim((string) ($context['rejection_reason'] ?? ''));
        $reasonLine = $rejectionReason !== '' ? "\nعلت: {$rejectionReason}" : '';

        $text = match ($status) {
            PrmVerificationStatus::PENDING => "کاربر گرامی{$greetingName}\nدرخواست احراز هویت{$scopeText} شما در پلتفرم آتریانا با موفقیت ثبت شد و در صف بررسی کارشناسان قرار گرفت.\nگروه آتریانا",
            PrmVerificationStatus::VIP_VERIFIED => "فرهیخته گرامی{$greetingName}\nاحراز هویت{$scopeText} جنابعالی{$roleText} در پلتفرم آتریانا به سطح «تایید ویژه (VIP)» ارتقا یافت.\nسپاس از همراهی ارزشمند شما\nگروه آتریانا",
            PrmVerificationStatus::BASIC_VERIFIED => "همراه گرامی{$greetingName}\nاحراز هویت{$scopeText} جنابعالی{$roleText} در پلتفرم آتریانا به سطح «تایید پایه» رسید.\nسپاس از همراهی شما\nگروه آتریانا",
            PrmVerificationStatus::REJECTED => "کاربر گرامی{$greetingName}\nدرخواست احراز هویت{$scopeText} شما در پلتفرم آتریانا تایید نگردید.{$reasonLine}\nلطفاً جهت اصلاح اطلاعات به پنل کاربری مراجعه فرمایید.\nگروه آتریانا",
            default => "کاربر گرامی{$greetingName}\nوضعیت احراز هویت{$scopeText} شما در پلتفرم آتریانا بهروزرسانی شد.\nگروه آتریانا",
        };

        return $this->smsService->send($mobile, $text);
    }
}
