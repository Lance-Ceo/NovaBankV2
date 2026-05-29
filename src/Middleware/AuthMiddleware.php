<?php

declare(strict_types=1);

namespace App\Middleware;

use App\Core\ApiException;
use App\Core\Request;
use App\Services\JwtService;
use PDO;

final class AuthMiddleware
{
    public function __construct(
        private readonly JwtService $jwtService,
        private readonly PDO $pdo
    ) {
    }

    public function authenticate(Request $request): array
    {
        $headers = $request->headers();
        $auth = $headers['authorization'] ?? '';
        if (!preg_match('/^Bearer\s+(.+)$/i', $auth, $matches)) {
            throw new ApiException('Missing or invalid Authorization header.', 401);
        }

        $token = trim($matches[1]);
        $stmt = $this->pdo->prepare('SELECT id FROM revoked_tokens WHERE token_hash = :hash LIMIT 1');
        $stmt->execute(['hash' => hash('sha256', $token)]);
        if ($stmt->fetch()) {
            throw new ApiException('Token has been revoked.', 401);
        }

        return $this->jwtService->verify($token) + ['token' => $token];
    }

    public function requireAdmin(array $claims): void
    {
        if (($claims['role'] ?? '') !== 'admin') {
            throw new ApiException('Admin access required.', 403);
        }
    }
}
