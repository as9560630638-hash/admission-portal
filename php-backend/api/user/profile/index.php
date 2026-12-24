<?php
/** GET/PUT — authenticated user's own profile */
require_once $_SERVER['DOCUMENT_ROOT'] . '/api/config/auth.php';

$user = require_auth('ADMIN', 'MANAGER', 'COORDINATOR');
$db   = get_db();
$m    = $_SERVER['REQUEST_METHOD'];

if ($m === 'GET') {
    $stmt = $db->prepare("SELECT id, name, email, phone, role, center_id, is_active, created_at FROM users WHERE id=?");
    $stmt->execute([$user['id']]);
    json_response(row_bools($stmt->fetch(), ['is_active']));
}

if ($m === 'PUT') {
    $b = get_json_body();
    $sets=[]; $vals=[];
    foreach (['name','phone'] as $f)
        if (array_key_exists($f,$b)) { $sets[]="$f=?"; $vals[]=$b[$f]; }

    // Password change
    if (!empty($b['newPassword'])) {
        if (empty($b['currentPassword'])) json_error('currentPassword is required', 400);
        $ps = $db->prepare("SELECT password_hash FROM users WHERE id=?");
        $ps->execute([$user['id']]);
        $hash = $ps->fetchColumn();
        if (!password_verify($b['currentPassword'], $hash))
            json_error('Current password is incorrect', 400);
        $sets[]='password_hash=?'; $vals[]=password_hash($b['newPassword'], PASSWORD_BCRYPT, ['cost'=>12]);
    }

    if ($sets) {
        $vals[]=$user['id'];
        $db->prepare("UPDATE users SET ".implode(',',$sets)." WHERE id=?")->execute($vals);
    }

    $stmt = $db->prepare("SELECT id, name, email, phone, role, center_id, is_active, created_at FROM users WHERE id=?");
    $stmt->execute([$user['id']]);
    json_response(row_bools($stmt->fetch(), ['is_active']));
}

method_not_allowed();
