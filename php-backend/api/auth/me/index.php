<?php
/** GET /api/auth/me — return current session user */
require_once $_SERVER['DOCUMENT_ROOT'] . '/api/config/auth.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') method_not_allowed();

$user = get_session_user();
if (!$user) json_error('Unauthorized', 401);

json_response([
    'authenticated' => true,
    'user'          => $user,
    'redirectTo'    => dashboard_path($user['role']),
]);
