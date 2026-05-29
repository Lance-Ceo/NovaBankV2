<?php

declare(strict_types=1);

namespace App\Services;

use App\Core\ApiException;

final class JwtService
{
    public function __construct(private readonly array $config)
    {
    }

    public function issue(int $userId, string $role): string
    {
        $header = ['alg' => 'HS256', 'typ' => 'JWT'];
        $now = time();
        $payload = [
            'iss' => $this->config['issuer'],
            'sub' => $userId,
            'role' => $role,
            'iat' => $now,
            'exp' => $now + $this->config['ttl'],
            'jti' => bin2hex(random_bytes(16)),
        ];

        $segments = [
            $this->base64UrlEncode(json_encode($header, JSON_UNESCAPED_SLASHES) ?: '{}'),
            $this->base64UrlEncode(json_encode($payload, JSON_UNESCAPED_SLASHES) ?: '{}'),
        ];
        $signingInput = implode('.', $segments);
        $signature = hash_hmac('sha256', $signingInput, $this->config['secret'], true);
        $segments[] = $this->base64UrlEncode($signature);

        return implode('.', $segments);
    }

    public function verify(string $token): array
    {
        $parts = explode('.', $token);
        if (count($parts) !== 3) {
            throw new ApiException('Invalid token format.', 401);
        }

        [$headerB64, $payloadB64, $signatureB64] = $parts;
        $signingInput = $headerB64 . '.' . $payloadB64;
        $expectedSignature = $this->base64UrlEncode(
            hash_hmac('sha256', $signingInput, $this->config['secret'], true)
        );

        if (!hash_equals($expectedSignature, $signatureB64)) {
            throw new ApiException('Invalid token signature.', 401);
        }

        $payload = json_decode($this->base64UrlDecode($payloadB64), true);
        if (!is_array($payload)) {
            throw new ApiException('Invalid token payload.', 401);
        }

        if (($payload['exp'] ?? 0) < time()) {
            throw new ApiException('Token has expired.', 401);
        }

        return $payload;
    }

    private function base64UrlEncode(string $input): string
    {
        return rtrim(strtr(base64_encode($input), '+/', '-_'), '=');
    }

    private function base64UrlDecode(string $input): string
    {
        $remainder = strlen($input) % 4;
        if ($remainder !== 0) {
            $input .= str_repeat('=', 4 - $remainder);
        }
        return base64_decode(strtr($input, '-_', '+/')) ?: '';
    }
}
