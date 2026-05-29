<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\ApiException;
use App\Core\Request;
use App\Core\Response;
use App\Services\EncryptionService;
use App\Services\JwtService;
use App\Services\Validator;
use PDO;
use Throwable;

final class AuthController
{
    public function __construct(
        private readonly PDO $pdo,
        private readonly JwtService $jwtService,
        private readonly EncryptionService $encryptionService
    ) {
    }

    public function register(Request $request): void
    {
        try {
            $data = $request->json();
            $errors = Validator::required($data, ['name', 'email', 'password', 'phone', 'address']);
            if ($emailError = Validator::email($data['email'] ?? null)) {
                $errors['email'] = $emailError;
            }
            if ($passwordError = Validator::minLength($data['password'] ?? null, 8, 'password')) {
                $errors['password'] = $passwordError;
            }
            if ($errors) {
                Response::json(['errors' => $errors], 422);
                return;
            }

            $stmt = $this->pdo->query('SELECT id, email_encrypted, email_iv, email_tag FROM users');
            foreach ($stmt->fetchAll() as $user) {
                $existingEmail = $this->encryptionService->decrypt($user['email_encrypted'], $user['email_iv'], $user['email_tag']);
                if (strcasecmp($existingEmail, (string) $data['email']) === 0) {
                    Response::json(['error' => 'Email already registered.'], 409);
                    return;
                }
            }

            $emailEncrypted = $this->encryptionService->encrypt((string) $data['email']);
            $phoneEncrypted = $this->encryptionService->encrypt((string) $data['phone']);
            $addressEncrypted = $this->encryptionService->encrypt((string) $data['address']);
            $passwordHash = password_hash((string) $data['password'], PASSWORD_DEFAULT);

            $insert = $this->pdo->prepare(
                'INSERT INTO users (name, email_encrypted, email_iv, email_tag, phone_encrypted, phone_iv, phone_tag, address_encrypted, address_iv, address_tag, password_hash, role)
                 VALUES (:name, :email_encrypted, :email_iv, :email_tag, :phone_encrypted, :phone_iv, :phone_tag, :address_encrypted, :address_iv, :address_tag, :password_hash, :role)'
            );
            $insert->execute([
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
                'password_hash' => $passwordHash,
                'role' => 'user',
            ]);

            Response::json(['message' => 'User registered successfully.'], 201);
        } catch (ApiException $e) {
            Response::json(['error' => $e->getMessage()], $e->status());
        } catch (Throwable $e) {
            Response::json(['error' => 'Registration failed.'], 500);
        }
    }

    public function login(Request $request): void
    {
        try {
            $data = $request->json();
            $errors = Validator::required($data, ['email', 'password']);
            if ($errors) {
                Response::json(['errors' => $errors], 422);
                return;
            }

            $stmt = $this->pdo->query('SELECT * FROM users');
            $user = null;
            foreach ($stmt->fetchAll() as $row) {
                $decryptedEmail = $this->encryptionService->decrypt($row['email_encrypted'], $row['email_iv'], $row['email_tag']);
                if (strcasecmp($decryptedEmail, (string) $data['email']) === 0) {
                    $user = $row;
                    break;
                }
            }

            if (!$user || !password_verify((string) $data['password'], $user['password_hash'])) {
                Response::json(['error' => 'Invalid credentials.'], 401);
                return;
            }

            $token = $this->jwtService->issue((int) $user['id'], (string) $user['role']);
            Response::json(['token' => $token], 200);
        } catch (ApiException $e) {
            Response::json(['error' => $e->getMessage()], $e->status());
        } catch (Throwable $e) {
            Response::json(['error' => 'Login failed.'], 500);
        }
    }

    public function logout(string $token): void
    {
        try {
            $insert = $this->pdo->prepare('INSERT INTO revoked_tokens (token_hash) VALUES (:token_hash)');
            $insert->execute(['token_hash' => hash('sha256', $token)]);
            Response::json(['message' => 'Logged out successfully.'], 200);
        } catch (Throwable $e) {
            Response::json(['error' => 'Logout failed.'], 500);
        }
    }
}
