<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Response;
use PDO;
use Throwable;

final class ReportController
{
    public function __construct(private readonly PDO $pdo)
    {
    }

    public function transactions(): void
    {
        try {
            $stmt = $this->pdo->query(
                'SELECT type, COUNT(*) AS total_count, SUM(amount) AS total_amount
                 FROM transactions
                 GROUP BY type'
            );
            Response::json(['transaction_report' => $stmt->fetchAll()], 200);
        } catch (Throwable $e) {
            Response::json(['error' => 'Failed to generate transaction report.'], 500);
        }
    }

    public function accountSummary(): void
    {
        try {
            $stmt = $this->pdo->query(
                'SELECT
                    a.id AS account_id,
                    a.account_number,
                    a.account_type,
                    a.balance,
                    COUNT(t.id) AS total_transactions
                 FROM accounts a
                 LEFT JOIN transactions t
                    ON t.from_account_id = a.id OR t.to_account_id = a.id
                 GROUP BY a.id, a.account_number, a.account_type, a.balance
                 ORDER BY a.id DESC'
            );
            Response::json(['account_summary' => $stmt->fetchAll()], 200);
        } catch (Throwable $e) {
            Response::json(['error' => 'Failed to generate account summary.'], 500);
        }
    }
}
