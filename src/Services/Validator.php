<?php

declare(strict_types=1);

namespace App\Services;

final class Validator
{
    public static function required(array $input, array $fields): array
    {
        $errors = [];
        foreach ($fields as $field) {
            if (!isset($input[$field]) || trim((string) $input[$field]) === '') {
                $errors[$field] = "$field is required.";
            }
        }
        return $errors;
    }

    public static function email(?string $email): ?string
    {
        if ($email === null || filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return null;
        }
        return 'Invalid email format.';
    }

    public static function minLength(?string $value, int $min, string $field): ?string
    {
        if ($value === null || strlen($value) >= $min) {
            return null;
        }
        return "$field must be at least $min characters.";
    }

    public static function positiveAmount(mixed $value, string $field): ?string
    {
        if (!is_numeric($value) || (float) $value <= 0) {
            return "$field must be a positive number.";
        }
        return null;
    }
}
