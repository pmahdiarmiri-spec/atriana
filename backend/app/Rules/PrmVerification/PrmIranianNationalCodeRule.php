<?php

namespace App\Rules\PrmVerification;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class PrmIranianNationalCodeRule implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        $code = preg_replace('/[^0-9]/', '', (string) $value);

        if (strlen($code) !== 10 || preg_match('/^(\d)\1{9}$/', $code)) {
            $fail('کد ملی وارد شده معتبر نیست.');
            return;
        }

        $sum = 0;
        for ($i = 0; $i < 9; $i++) {
            $sum += ((int) $code[$i]) * (10 - $i);
        }

        $remainder = $sum % 11;
        $controlDigit = (int) $code[9];
        $isValid = ($remainder < 2 && $controlDigit === $remainder) || ($remainder >= 2 && $controlDigit === (11 - $remainder));

        if (!$isValid) {
            $fail('کد ملی وارد شده معتبر نیست.');
        }
    }
}
