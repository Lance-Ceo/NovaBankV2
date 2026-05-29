<?php

declare(strict_types=1);

// CORS headers support
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

use App\Controllers\AccountController;
use App\Controllers\AdminController;
use App\Controllers\AuthController;
use App\Controllers\ReportController;
use App\Controllers\TransactionController;
use App\Controllers\UserController;
use App\Core\ApiException;
use App\Core\Database;
use App\Core\Env;
use App\Core\Request;
use App\Core\Response;
use App\Core\Router;
use App\Middleware\AuthMiddleware;
use App\Services\EncryptionService;
use App\Services\JwtService;

require __DIR__ . '/../src/Core/Autoload.php';
Env::load(__DIR__ . '/../.env');
require __DIR__ . '/../security.php';

$config = require __DIR__ . '/../config.php';
$db = (new Database($config['db']))->pdo();
$request = new Request();
$router = new Router();

$jwtService = new JwtService($config['jwt']);
$encryptionService = new EncryptionService();
$authMiddleware = new AuthMiddleware($jwtService, $db);

$authController = new AuthController($db, $jwtService, $encryptionService);
$userController = new UserController($db, $encryptionService);
$accountController = new AccountController($db, $encryptionService);
$transactionController = new TransactionController($db);
$adminController = new AdminController($db, $encryptionService);
$reportController = new ReportController($db);

$router->add('POST', '/api/auth/register', function (Request $request) use ($authController): void {
    $authController->register($request);
});

$router->add('POST', '/api/auth/login', function (Request $request) use ($authController): void {
    $authController->login($request);
});

$router->add('POST', '/api/auth/logout', function (Request $request) use ($authController, $authMiddleware): void {
    $claims = $authMiddleware->authenticate($request);
    $authController->logout($claims['token']);
});

$router->add('GET', '/api/users/profile', function (Request $request) use ($userController, $authMiddleware): void {
    $claims = $authMiddleware->authenticate($request);
    $userController->profile((int) $claims['sub']);
});

$router->add('PUT', '/api/users/profile', function (Request $request) use ($userController, $authMiddleware): void {
    $claims = $authMiddleware->authenticate($request);
    $userController->updateProfile($request, (int) $claims['sub']);
});

$router->add('PUT', '/api/users/change-password', function (Request $request) use ($userController, $authMiddleware): void {
    $claims = $authMiddleware->authenticate($request);
    $userController->changePassword($request, (int) $claims['sub']);
});

$router->add('POST', '/api/accounts', function (Request $request) use ($accountController, $authMiddleware): void {
    $claims = $authMiddleware->authenticate($request);
    $accountController->create($request, (int) $claims['sub']);
});

$router->add('GET', '/api/accounts/lookup', function (Request $request) use ($accountController, $authMiddleware): void {
    $claims = $authMiddleware->authenticate($request);
    $accountController->lookup($request);
});

$router->add('GET', '/api/accounts/{account_id}', function (Request $request, array $params) use ($accountController, $authMiddleware): void {
    $claims = $authMiddleware->authenticate($request);
    $accountController->show((int) $params['account_id'], (int) $claims['sub'], ($claims['role'] ?? '') === 'admin');
});

$router->add('GET', '/api/accounts/user/{user_id}', function (Request $request, array $params) use ($accountController, $authMiddleware): void {
    $claims = $authMiddleware->authenticate($request);
    $accountController->byUser((int) $params['user_id'], (int) $claims['sub'], ($claims['role'] ?? '') === 'admin');
});

$router->add('POST', '/api/transactions/deposit', function (Request $request) use ($transactionController, $authMiddleware): void {
    $claims = $authMiddleware->authenticate($request);
    $transactionController->deposit($request, (int) $claims['sub'], ($claims['role'] ?? '') === 'admin');
});

$router->add('POST', '/api/transactions/withdraw', function (Request $request) use ($transactionController, $authMiddleware): void {
    $claims = $authMiddleware->authenticate($request);
    $transactionController->withdraw($request, (int) $claims['sub'], ($claims['role'] ?? '') === 'admin');
});

$router->add('POST', '/api/transactions/transfer', function (Request $request) use ($transactionController, $authMiddleware): void {
    $claims = $authMiddleware->authenticate($request);
    $transactionController->transfer($request, (int) $claims['sub'], ($claims['role'] ?? '') === 'admin');
});

$router->add('GET', '/api/transactions/{account_id}', function (Request $request, array $params) use ($transactionController, $authMiddleware): void {
    $claims = $authMiddleware->authenticate($request);
    $transactionController->byAccount((int) $params['account_id'], (int) $claims['sub'], ($claims['role'] ?? '') === 'admin');
});

$router->add('GET', '/api/admin/users', function (Request $request) use ($adminController, $authMiddleware): void {
    $claims = $authMiddleware->authenticate($request);
    $authMiddleware->requireAdmin($claims);
    $adminController->users();
});

$router->add('GET', '/api/admin/accounts', function (Request $request) use ($adminController, $authMiddleware): void {
    $claims = $authMiddleware->authenticate($request);
    $authMiddleware->requireAdmin($claims);
    $adminController->accounts();
});

$router->add('GET', '/api/reports/transactions', function (Request $request) use ($reportController, $authMiddleware): void {
    $claims = $authMiddleware->authenticate($request);
    $authMiddleware->requireAdmin($claims);
    $reportController->transactions();
});

$router->add('GET', '/api/reports/account-summary', function (Request $request) use ($reportController, $authMiddleware): void {
    $claims = $authMiddleware->authenticate($request);
    $authMiddleware->requireAdmin($claims);
    $reportController->accountSummary();
});

try {
    $router->dispatch($request);
} catch (ApiException $e) {
    Response::json(['error' => $e->getMessage()], $e->status());
} catch (Throwable $e) {
    Response::json(['error' => 'Internal server error.'], 500);
}
