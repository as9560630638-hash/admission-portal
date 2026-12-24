<?php
/**
 * POST /api/auth/login-form
 * Phase-2 login: validates creds, starts session, sets cookie, 303-redirects to dashboard.
 * Accepts both application/x-www-form-urlencoded (native form submit) and JSON.
 */
require_once $_SERVER['DOCUMENT_ROOT'] . '/api/config/auth.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') method_not_allowed();

$ct = $_SERVER['CONTENT_TYPE'] ?? '';
if (str_contains($ct, 'application/x-www-form-urlencoded')) {
    $email = strtolower(trim($_POST['email'] ?? ''));
    $pass  = $_POST['password'] ?? '';
} else {
    $body  = get_json_body();
    $email = strtolower(trim($body['email'] ?? ''));
    $pass  = $body['password'] ?? '';
}

$fail = function(string $e = 'invalid') {
    header('Location: /?login=1&error=' . urlencode($e), true, 303);
    exit;
};

if (!$email || !$pass) $fail('required');

$db   = get_db();
$stmt = $db->prepare('SELECT id, name, email, password_hash, role, center_id FROM users WHERE email = ?');
$stmt->execute([$email]);
$user = $stmt->fetch();

if (!$user || !password_verify($pass, $user['password_hash'])) $fail('invalid');

// Start session and store user
boot();
session_regenerate_id(true);
$_SESSION['user'] = [
    'id'       => $user['id'],
    'name'     => $user['name'],
    'email'    => $user['email'],
    'role'     => $user['role'],
    'centerId' => $user['center_id'],
];

$redirect = dashboard_path($user['role']);
header('Location: ' . $redirect, true, 303);
exit;
