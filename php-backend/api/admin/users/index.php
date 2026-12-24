<?php
/** GET  — list all users
 *  POST — create user */
require_once $_SERVER['DOCUMENT_ROOT'] . '/api/config/auth.php';

$user = require_auth('ADMIN');
$db   = get_db();
$m    = $_SERVER['REQUEST_METHOD'];

if ($m === 'GET') {
    $rows = $db->query(
        "SELECT u.id, u.name, u.email, u.role, u.center_id, u.created_at,
                c.name AS center_name, c.code AS center_code
         FROM users u
         LEFT JOIN computer_centers c ON c.id = u.center_id
         ORDER BY u.created_at DESC"
    )->fetchAll();

    foreach ($rows as &$r) {
        $r['centerId']  = $r['center_id'];
        $r['createdAt'] = $r['created_at'];
        $r['center']    = $r['center_name'] ? ['name'=>$r['center_name'],'code'=>$r['center_code']] : null;

        // centres where this user is manager
        $s = $db->prepare("SELECT id,name,code FROM computer_centers WHERE manager_id=?");
        $s->execute([$r['id']]);
        $r['managedCenters'] = $s->fetchAll();

        // centres where this user is coordinator
        $s2 = $db->prepare("SELECT id,name,code FROM computer_centers WHERE coordinator_id=?");
        $s2->execute([$r['id']]);
        $r['coordCenters'] = $s2->fetchAll();

        unset($r['center_id'], $r['created_at'], $r['center_name'], $r['center_code']);
    }
    json_response($rows);
}

if ($m === 'POST') {
    $b = get_json_body();
    ['name'=>$name, 'email'=>$email, 'password'=>$pass, 'role'=>$role] =
        array_merge(['name'=>'','email'=>'','password'=>'','role'=>''], $b);

    if (!$name || !$email || !$pass || !$role)
        json_error('name, email, password and role are required', 400);

    $valid = ['ADMIN','MANAGER','ACCOUNTANT','CENTER','COORDINATOR'];
    if (!in_array($role, $valid, true)) json_error('Invalid role', 400);

    $email = strtolower(trim($email));
    $check = $db->prepare("SELECT id FROM users WHERE email=?");
    $check->execute([$email]);
    if ($check->fetch()) json_error('Email already in use', 409);

    $centerId = $b['centerId'] ?? null;
    if ($centerId) {
        $cx = $db->prepare("SELECT id FROM computer_centers WHERE id=?");
        $cx->execute([$centerId]);
        if (!$cx->fetch()) json_error('Center not found', 404);
    }

    $id   = new_id();
    $hash = password_hash($pass, PASSWORD_BCRYPT);
    $db->prepare(
        "INSERT INTO users (id,name,email,password_hash,role,center_id) VALUES (?,?,?,?,?,?)"
    )->execute([$id, $name, $email, $hash, $role, $centerId]);

    if ($centerId) {
        if ($role === 'MANAGER')
            $db->prepare("UPDATE computer_centers SET manager_id=? WHERE id=?")->execute([$id,$centerId]);
        elseif ($role === 'COORDINATOR')
            $db->prepare("UPDATE computer_centers SET coordinator_id=? WHERE id=?")->execute([$id,$centerId]);
    }

    $stmt = $db->prepare("SELECT id,name,email,role,center_id FROM users WHERE id=?");
    $stmt->execute([$id]);
    $u = $stmt->fetch();
    $u['centerId'] = $u['center_id']; unset($u['center_id']);
    json_response(['user' => $u], 201);
}

method_not_allowed();
