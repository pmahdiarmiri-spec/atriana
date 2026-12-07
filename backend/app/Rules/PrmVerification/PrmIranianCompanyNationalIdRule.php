<?php

namespace App\Rules\PrmVerification;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class PrmIranianCompanyNationalIdRule implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        $code = preg_replace('/[^0-9]/', '', (string) $value);

        if (strlen($code) !== 11 || preg_match('/^(\d)\1{10}$/', $code)) {
            $fail('شناسه ملی شرکت باید ۱۱ رقم معتبر باشد.');
            return;
        }

        $multipliers = [29, 27, 23, 19, 17, 29, 27, 23, 19, 17];
        $tensPlusTwo = ((int) $code[9]) + 2;
        $sum = 0;

        for ($i = 0; $i < 10; $i++) {
            $sum += (((int) $code[$i]) + $tensPlusTwo) * $multipliers[$i];
        }

        $remainder = $sum % 11;
        if ($remainder === 10) {
            $remainder = 0;
        }

        if ($remainder !== (int) $code[10]) {
            $fail('شناسه ملی وارد شده معتبر نیست.');
        }
    }
}
