<?php

declare(strict_types=1);

return [
    'db' => [
        'host' => getenv('DB_HOST') ?: '127.0.0.1',
        'port' => (int) (getenv('DB_PORT') ?: 3306),
        'name' => getenv('DB_NAME') ?: 'banking_api',
        'user' => getenv('DB_USER') ?: 'root',
        'pass' => getenv('DB_PASS') ?: '',
        'charset' => 'utf8mb4',
    ],
    'jwt' => [
        'secret' => getenv('JWT_SECRET') ?: 'replace-with-strong-jwt-secret',
        'issuer' => getenv('JWT_ISSUER') ?: 'banking-api',
        'ttl' => (int) (getenv('JWT_TTL_SECONDS') ?: 3600),
    ],
];
