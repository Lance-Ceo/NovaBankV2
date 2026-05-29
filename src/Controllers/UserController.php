<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\ApiException;
use App\Core\Request;
use App\Core\Response;
use App\Services\EncryptionService;
use App\Services\Validator;
use PDO;
use Throwable;

final class UserController
{
    public function __construct(
        private readonly PDO $pdo,
        private readonly EncryptionService $encryptionService
    ) {
    }

    public function profile(int $userId): void
    {
        try {
            $stmt = $this->pdo->prepare('SELECT id, name, email_encrypted, email_iv, email_tag, phone_encrypted, phone_iv, phone_tag, address_encrypted, address_iv, address_tag, role, created_at FROM users WHERE id = :id');
            $stmt->execute(['id' => $userId]);
            $user = $stmt->fetch();
            if (!$user) {
                Response::json(['error' => 'User not found.'], 404);
                return;
            }

            Response::json([
                'id' => (int) $user['id'],
                'name' => $user['name'],
                'email' => $this->encryptionService->decrypt($user['email_encrypted'], $user['email_iv'], $user['email_tag']),
                'phone' => $this->encryptionService->decrypt($user['phone_encrypted'], $user['phone_iv'], $user['phone_tag']),
                'address' => $this->encryptionService->decrypt($user['address_encrypted'], $user['address_iv'], $user['address_tag']),
                'role' => $user['role'],
                'created_at' => $user['created_at'],
            ]);
        } catch (ApiException $e) {
            Response::json(['error' => $e->getMessage()], $e->status());
        } catch (Throwable $e) {
            Response::json(['error' => 'Failed to fetch profile.'], 500);
        }
    }

    public function updateProfile(Request $request, int $userId): void
    {
        try {
            $data = $request->json();
            $errors = Validator::required($data, ['name', 'email', 'phone', 'address']);
            if ($emailError = Validator::email($data['email'] ?? null)) {
                $errors['email'] = $emailError;
            }
            if ($errors) {
                Response::json(['errors' => $errors], 422);
                return;
            }

            $emailEncrypted = $this->encryptionService->encrypt((string) $data['email']);
            $phoneEncrypted = $this->encryptionService->encrypt((string) $data['phone']);
            $addressEncrypted = $this->encryptionService->encrypt((string) $data['address']);

            $update = $this->pdo->prepare(
                'UPDATE users SET
                    name = :name,
                    email_encrypted = :email_encrypted, email_iv = :email_iv, email_tag = :email_tag,
                    phone_encrypted = :phone_encrypted, phone_iv = :phone_iv, phone_tag = :phone_tag,
                    address_encrypted = :address_encrypted, address_iv = :address_iv, address_tag = :address_tag
                 WHERE id = :id'
            );
            $update->execute([
                'name' => trim((string) $data['name']),
                'email_encrypted' => $emailEncrypted['ciphertext'],
                'email_iv' => $emailEncrypted['iv'],
                'email_tag' => $emailEncrypted['tag'],
                'phone_encrypted' => $phoneEncrypted['ciphertext'],
                'phone_iv' => $phoneEncrypted['iv'],
                'phone_tag' => $phoneEncrypted['tag'],
                'address_encrypted' => $addressEncrypted['ciphertext'],
                'address_iv' => $addressEncrypted['iv'],
                'address_tag' => $addressEncrypted['tag'],
                'id' => $userId,
            ]);

            Response::json(['message' => 'Profile updated successfully.'], 200);
        } catch (ApiException $e) {
            Response::json(['error' => $e->getMessage()], $e->status());
        } catch (Throwable $e) {
            Response::json(['error' => 'Failed to update profile.'], 500);
        }
    }

    public function changePassword(Request $request, int $userId): void
    {
        try {
            $data = $request->json();
            $errors = Validator::required($data, ['current_password', 'new_password']);
            if ($newPassError = Validator::minLength($data['new_password'] ?? null, 8, 'new_password')) {
                $errors['new_password'] = $newPassError;
            }
            if ($errors) {
                Response::json(['errors' => $errors], 422);
                return;
            }

            $stmt = $this->pdo->prepare('SELECT password_hash FROM users WHERE id = :id');
            $stmt->execute(['id' => $userId]);
            $user = $stmt->fetch();
            if (!$user || !password_verify((string) $data['current_password'], $user['password_hash'])) {
                Response::json(['error' => 'Current password is incorrect.'], 401);
                return;
            }

            $update = $this->pdo->prepare('UPDATE users SET password_hash = :password_hash WHERE id = :id');
            $update->execute([
                'password_hash' => password_hash((string) $data['new_password'], PASSWORD_DEFAULT),
                'id' => $userId,
            ]);

            Response::json(['message' => 'Password changed successfully.'], 200);
        } catch (Throwable $e) {
            Response::json(['error' => 'Failed to change password.'], 500);
        }
    }
}
