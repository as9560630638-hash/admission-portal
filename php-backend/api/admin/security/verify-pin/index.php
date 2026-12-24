<?php
/** POST   /api/admin/security/verify-pin  — verify PIN, unlock session for 30 min
 *  DELETE /api/admin/security/verify-pin  — lock immediately ("Lock Now") */
require_once $_SERVER['DOCUMENT_ROOT'] . '/api/config/auth.php';

$user = require_auth('ADMIN');
$m    = $_SERVER['REQUEST_METHOD'];

if ($m === 'POST') {
    check_pin_rate_limit();

    $body = get_json_body();
    $pin  = trim($body['pin'] ?? '');
    if (!$pin) json_error('PIN is required', 400);

    $db   = get_db();
    $row  = $db->query("SELECT secondary_pin_hash FROM system_settings WHERE id='singleton'")->fetch();
    if (!($row['secondary_pin_hash'] ?? null)) {
        json_error('Secondary PIN not configured. Please set it in Admin → Settings.', 400);
    }

    if (!password_verify($pin, $row['secondary_pin_hash'])) {
        $left = record_pin_failure();
        json_response(['error' => 'Incorrect PIN', 'attemptsLeft' => $left], 401);
    }

    clear_pin_attempts();
    boot();
    $_SESSION['pin_unlocked_at'] = time();
    json_response(['success' => true, 'unlockedFor' => 1800]);
}

if ($m === 'DELETE') {
    boot();
    unset($_SESSION['pin_unlocked_at']);
    json_response(['success' => true, 'message' => 'Fees & transactions locked.']);
}

method_not_allowed();
