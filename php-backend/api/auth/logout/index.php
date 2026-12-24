<?php
/**
 * POST /api/auth/logout  — destroy session
 * GET  /api/auth/logout  — also destroy + redirect to /
 */
require_once $_SERVER['DOCUMENT_ROOT'] . '/api/config/auth.php';

boot();
$_SESSION = [];
if (ini_get('session.use_cookies')) {
    $p = session_get_cookie_params();
    setcookie(session_name(), '', time() - 3600,
        $p['path'], $p['domain'], $p['secure'], $p['httponly']);
}
session_destroy();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    header('Location: /', true, 303);
    exit;
}
json_response(['success' => true]);
