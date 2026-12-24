<?php
/** POST /api/admin/security/set-pin — set/change secondary PIN (requires account password) */
require_once $_SERVER['DOCUMENT_ROOT'] . '/api/config/auth.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') method_not_allowed();

$user = require_auth('ADMIN');
$body = get_json_body();

$currentPassword = $body['currentPassword'] ?? '';
$newPin          = $body['newPin'] ?? '';

if (!$currentPassword) json_error('currentPassword is required', 400);
if (!$newPin)          json_error('newPin is required', 400);
if (!preg_match('/^\d{4,8}$/', $newPin)) json_error('PIN must be 4–8 digits', 400);

$db   = get_db();
$stmt = $db->prepare('SELECT password_hash FROM users WHERE id = ?');
$stmt->execute([$user['id']]);
$row  = $stmt->fetch();

if (!$row || !password_verify($currentPassword, $row['password_hash'])) {
    json_error('Incorrect account password', 401);
}

$hash = password_hash($newPin, PASSWORD_BCRYPT, ['cost' => 12]);
$db->prepare("UPDATE system_settings SET secondary_pin_hash = ? WHERE id = 'singleton'")
   ->execute([$hash]);

activity_log($db, $user['id'], $user['role'], 'SECURITY_PIN_CHANGED',
             'SystemSetting', 'Secondary transaction/fees PIN updated');

json_response(['success' => true, 'message' => 'Secondary PIN updated successfully']);
