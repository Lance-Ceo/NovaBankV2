<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Services\EncryptionService;
use App\Services\Validator;
use PDO;
use Throwable;

final class AccountController
{
    public function __construct(
        private readonly PDO $pdo,
        private readonly EncryptionService $encryptionService
    ) {
    }

    public function create(Request $request, int $userId): void
    {
        try {
            $data = $request->json();
            $errors = Validator::required($data, ['account_type']);
            if ($errors) {
                Response::json(['errors' => $errors], 422);
                return;
            }

            $accountNumber = (string) random_int(1000000000, 9999999999);
            $insert = $this->pdo->prepare('INSERT INTO accounts (user_id, account_number, account_type, balance) VALUES (:user_id, :account_number, :account_type, :balance)');
            $insert->execute([
                'user_id' => $userId,
                'account_number' => $accountNumber,
                'account_type' => trim((string) $data['account_type']),
                'balance' => 0,
            ]);

            Response::json([
                'message' => 'Account created successfully.',
                'account_id' => (int) $this->pdo->lastInsertId(),
                'account_number' => $accountNumber,
            ], 201);
        } catch (Throwable $e) {
            Response::json(['error' => 'Failed to create account.'], 500);
        }
    }

    public function show(int $accountId, int $userId, bool $isAdmin): void
    {
        try {
            $stmt = $this->pdo->prepare('SELECT * FROM accounts WHERE id = :id');
            $stmt->execute(['id' => $accountId]);
            $account = $stmt->fetch();
            if (!$account) {
                Response::json(['error' => 'Account not found.'], 404);
                return;
            }

            if (!$isAdmin && (int) $account['user_id'] !== $userId) {
                Response::json(['error' => 'Forbidden account access.'], 403);
                return;
            }

            Response::json($account, 200);
        } catch (Throwable $e) {
            Response::json(['error' => 'Failed to fetch account.'], 500);
        }
    }

    public function byUser(int $targetUserId, int $requestUserId, bool $isAdmin): void
    {
        try {
            if (!$isAdmin && $targetUserId !== $requestUserId) {
                Response::json(['error' => 'Forbidden user account listing.'], 403);
                return;
            }

            $stmt = $this->pdo->prepare('SELECT * FROM accounts WHERE user_id = :user_id ORDER BY id DESC');
            $stmt->execute(['user_id' => $targetUserId]);
            Response::json(['accounts' => $stmt->fetchAll()], 200);
        } catch (Throwable $e) {
            Response::json(['error' => 'Failed to fetch accounts.'], 500);
        }
    }

    public function lookup(Request $request): void
    {
        try {
            $query = trim((string) ($request->query()['query'] ?? ''));
            if ($query === '') {
                Response::json(['error' => 'Query parameter is required.'], 400);
                return;
            }

            $stmt = $this->pdo->query('SELECT id, name, email_encrypted, email_iv, email_tag FROM users');
            $foundUser = null;
            $foundEmail = '';
            foreach ($stmt->fetchAll() as $user) {
                $decryptedEmail = $this->encryptionService->decrypt($user['email_encrypted'], $user['email_iv'], $user['email_tag']);
                if (strcasecmp($decryptedEmail, $query) === 0 || strcasecmp($user['name'], $query) === 0) {
                    $foundUser = $user;
                    $foundEmail = $decryptedEmail;
                    break;
                }
            }

            if (!$foundUser) {
                Response::json(['error' => 'Recipient not found.'], 404);
                return;
            }

            // Find their primary account (checking or savings)
            $accStmt = $this->pdo->prepare('SELECT id, account_number, account_type FROM accounts WHERE user_id = :user_id ORDER BY id ASC LIMIT 1');
            $accStmt->execute(['user_id' => $foundUser['id']]);
            $account = $accStmt->fetch();

            if (!$account) {
                Response::json(['error' => 'Recipient does not have an active account.'], 404);
                return;
            }

            Response::json([
                'user_id' => (int) $foundUser['id'],
                'name' => $foundUser['name'],
                'email' => $foundEmail,
                'account_id' => (int) $account['id'],
                'account_number' => $account['account_number'],
                'account_type' => $account['account_type'],
            ], 200);
        } catch (Throwable $e) {
            Response::json(['error' => 'Failed to resolve recipient.'], 500);
        }
    }
}
