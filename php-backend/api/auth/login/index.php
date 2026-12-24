<?php
/**
 * POST /api/auth/login
 * Phase-1 credential check — validates email/password, returns JSON.
 * Does NOT set a session. The login page then submits a form to /api/auth/login-form
 * which sets the session and redirects (reliable on iOS Safari).
 */
require_once $_SERVER['DOCUMENT_ROOT'] . '/api/config/auth.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') method_not_allowed();

$body  = get_json_body();
$email = strtolower(trim($body['email'] ?? ''));
$pass  = $body['password'] ?? '';

if (!$email || !$pass) json_error('Email and password are required', 400);

$db   = get_db();
$stmt = $db->prepare('SELECT id, name, email, password_hash, role, center_id FROM users WHERE email = ?');
$stmt->execute([$email]);
$user = $stmt->fetch();

if (!$user || !password_verify($pass, $user['password_hash'])) {
    json_error('Invalid email or password', 401);
}

json_response([
    'success'    => true,
    'role'       => $user['role'],
    'redirectTo' => dashboard_path($user['role']),
]);
