<?php

declare(strict_types=1);

namespace App\Services;

use App\Core\ApiException;

final class EncryptionService
{
    private const CIPHER = 'aes-256-gcm';

    public function encrypt(string $plainText): array
    {
        $iv = random_bytes(12);
        $tag = '';
        $cipherText = openssl_encrypt(
            $plainText,
            self::CIPHER,
            ENCRYPTION_KEY,
            OPENSSL_RAW_DATA,
            $iv,
            $tag
        );

        if ($cipherText === false) {
            throw new ApiException('Encryption failed.', 500);
        }

        return [
            'ciphertext' => base64_encode($cipherText),
            'iv' => base64_encode($iv),
            'tag' => base64_encode($tag),
        ];
    }

    public function decrypt(string $cipherTextB64, string $ivB64, string $tagB64): string
    {
        $cipherText = base64_decode($cipherTextB64, true);
        $iv = base64_decode($ivB64, true);
        $tag = base64_decode($tagB64, true);

        if ($cipherText === false || $iv === false || $tag === false) {
            throw new ApiException('Encrypted payload is invalid.', 500);
        }

        $plainText = openssl_decrypt(
            $cipherText,
            self::CIPHER,
            ENCRYPTION_KEY,
            OPENSSL_RAW_DATA,
            $iv,
            $tag
        );

        if ($plainText === false) {
            throw new ApiException('Decryption failed for sensitive data.', 500);
        }

        return $plainText;
    }
}
