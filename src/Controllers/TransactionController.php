<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Services\Validator;
use PDO;
use Throwable;

final class TransactionController
{
    public function __construct(private readonly PDO $pdo)
    {
    }

    public function deposit(Request $request, int $userId, bool $isAdmin): void
    {
        $this->creditOrDebit($request, $userId, $isAdmin, 'deposit');
    }

    public function withdraw(Request $request, int $userId, bool $isAdmin): void
    {
        $this->creditOrDebit($request, $userId, $isAdmin, 'withdraw');
    }

    private function creditOrDebit(Request $request, int $userId, bool $isAdmin, string $type): void
    {
        try {
            $data = $request->json();
            $errors = Validator::required($data, ['account_id', 'amount']);
            if ($amountError = Validator::positiveAmount($data['amount'] ?? null, 'amount')) {
                $errors['amount'] = $amountError;
            }
            if ($errors) {
                Response::json(['errors' => $errors], 422);
                return;
            }

            $amount = (float) $data['amount'];
            $this->pdo->beginTransaction();

            $stmt = $this->pdo->prepare('SELECT * FROM accounts WHERE id = :id FOR UPDATE');
            $stmt->execute(['id' => (int) $data['account_id']]);
            $account = $stmt->fetch();
            if (!$account) {
                $this->pdo->rollBack();
                Response::json(['error' => 'Account not found.'], 404);
                return;
            }
            if (!$isAdmin && (int) $account['user_id'] !== $userId) {
                $this->pdo->rollBack();
                Response::json(['error' => 'Forbidden account access.'], 403);
                return;
            }

            $newBalance = (float) $account['balance'];
            if ($type === 'deposit') {
                $newBalance += $amount;
            } else {
                if ($newBalance < $amount) {
                    $this->pdo->rollBack();
                    Response::json(['error' => 'Insufficient funds.'], 409);
                    return;
                }
                $newBalance -= $amount;
            }

            $update = $this->pdo->prepare('UPDATE accounts SET balance = :balance WHERE id = :id');
            $update->execute(['balance' => $newBalance, 'id' => (int) $data['account_id']]);

            $insert = $this->pdo->prepare(
                'INSERT INTO transactions (type, from_account_id, to_account_id, amount, description)
                 VALUES (:type, :from_account_id, :to_account_id, :amount, :description)'
            );
            $insert->execute([
                'type' => $type,
                'from_account_id' => $type === 'withdraw' ? (int) $data['account_id'] : null,
                'to_account_id' => $type === 'deposit' ? (int) $data['account_id'] : null,
                'amount' => $amount,
                'description' => $type . ' transaction',
            ]);

            $this->pdo->commit();
            Response::json(['message' => ucfirst($type) . ' successful.', 'balance' => $newBalance], 200);
        } catch (Throwable $e) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }
            Response::json(['error' => ucfirst($type) . ' failed.'], 500);
        }
    }

    public function transfer(Request $request, int $userId, bool $isAdmin): void
    {
        try {
            $data = $request->json();
            $errors = Validator::required($data, ['from_account_id', 'to_account_id', 'amount']);
            if ($amountError = Validator::positiveAmount($data['amount'] ?? null, 'amount')) {
                $errors['amount'] = $amountError;
            }
            if (($data['from_account_id'] ?? null) === ($data['to_account_id'] ?? null)) {
                $errors['to_account_id'] = 'to_account_id must be different from from_account_id.';
            }
            if ($errors) {
                Response::json(['errors' => $errors], 422);
                return;
            }

            $fromId = (int) $data['from_account_id'];
            $toId = (int) $data['to_account_id'];
            $amount = (float) $data['amount'];

            $this->pdo->beginTransaction();
            $stmt = $this->pdo->prepare('SELECT * FROM accounts WHERE id IN (:from_id, :to_id) FOR UPDATE');
            $stmt->execute(['from_id' => $fromId, 'to_id' => $toId]);
            $accounts = $stmt->fetchAll();
            if (count($accounts) !== 2) {
                $this->pdo->rollBack();
                Response::json(['error' => 'One or both accounts not found.'], 404);
                return;
            }

            $from = null;
            $to = null;
            foreach ($accounts as $acc) {
                if ((int) $acc['id'] === $fromId) {
                    $from = $acc;
                } elseif ((int) $acc['id'] === $toId) {
                    $to = $acc;
                }
            }

            if (!$from || !$to) {
                $this->pdo->rollBack();
                Response::json(['error' => 'Transfer accounts invalid.'], 404);
                return;
            }

            if (!$isAdmin && (int) $from['user_id'] !== $userId) {
                $this->pdo->rollBack();
                Response::json(['error' => 'Forbidden source account access.'], 403);
                return;
            }
            if ((float) $from['balance'] < $amount) {
                $this->pdo->rollBack();
                Response::json(['error' => 'Insufficient funds.'], 409);
                return;
            }

            $update = $this->pdo->prepare('UPDATE accounts SET balance = :balance WHERE id = :id');
            $update->execute(['balance' => (float) $from['balance'] - $amount, 'id' => $fromId]);
            $update->execute(['balance' => (float) $to['balance'] + $amount, 'id' => $toId]);

            $insert = $this->pdo->prepare(
                'INSERT INTO transactions (type, from_account_id, to_account_id, amount, description)
                 VALUES (:type, :from_account_id, :to_account_id, :amount, :description)'
            );
            $insert->execute([
                'type' => 'transfer',
                'from_account_id' => $fromId,
                'to_account_id' => $toId,
                'amount' => $amount,
                'description' => 'fund transfer',
            ]);

            $this->pdo->commit();
            Response::json(['message' => 'Transfer successful.'], 200);
        } catch (Throwable $e) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }
            Response::json(['error' => 'Transfer failed.'], 500);
        }
    }

    public function byAccount(int $accountId, int $userId, bool $isAdmin): void
    {
        try {
            $accountStmt = $this->pdo->prepare('SELECT * FROM accounts WHERE id = :id');
            $accountStmt->execute(['id' => $accountId]);
            $account = $accountStmt->fetch();
            if (!$account) {
                Response::json(['error' => 'Account not found.'], 404);
                return;
            }

            if (!$isAdmin && (int) $account['user_id'] !== $userId) {
                Response::json(['error' => 'Forbidden account access.'], 403);
                return;
            }

            $stmt = $this->pdo->prepare(
                'SELECT * FROM transactions WHERE from_account_id = :account_id OR to_account_id = :account_id ORDER BY created_at DESC'
            );
            $stmt->execute(['account_id' => $accountId]);
            Response::json(['transactions' => $stmt->fetchAll()], 200);
        } catch (Throwable $e) {
            Response::json(['error' => 'Failed to fetch transactions.'], 500);
        }
    }
}
