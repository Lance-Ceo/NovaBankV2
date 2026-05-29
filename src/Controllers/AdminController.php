<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\ApiException;
use App\Core\Response;
use App\Services\EncryptionService;
use PDO;
use Throwable;

final class AdminController
{
    public function __construct(
        private readonly PDO $pdo,
        private readonly EncryptionService $encryptionService
    ) {
    }

    public function users(): void
    {
        try {
            $stmt = $this->pdo->query('SELECT id, name, email_encrypted, email_iv, email_tag, phone_encrypted, phone_iv, phone_tag, role, created_at FROM users ORDER BY id DESC');
            $users = [];
            foreach ($stmt->fetchAll() as $row) {
                $users[] = [
                    'id' => (int) $row['id'],
                    'name' => $row['name'],
                    'email' => $this->encryptionService->decrypt($row['email_encrypted'], $row['email_iv'], $row['email_tag']),
                    'phone' => $this->encryptionService->decrypt($row['phone_encrypted'], $row['phone_iv'], $row['phone_tag']),
                    'role' => $row['role'],
                    'created_at' => $row['created_at'],
                ];
            }
            Response::json(['users' => $users], 200);
        } catch (ApiException $e) {
            Response::json(['error' => $e->getMessage()], $e->status());
        } catch (Throwable $e) {
            Response::json(['error' => 'Failed to fetch users.'], 500);
        }
    }

    public function accounts(): void
    {
        try {
            $stmt = $this->pdo->query('SELECT * FROM accounts ORDER BY id DESC');
            Response::json(['accounts' => $stmt->fetchAll()], 200);
        } catch (Throwable $e) {
            Response::json(['error' => 'Failed to fetch accounts.'], 500);
        }
    }
}
