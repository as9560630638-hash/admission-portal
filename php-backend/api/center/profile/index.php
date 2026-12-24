<?php
/** GET/PUT — center profile (manager-only write) */
require_once $_SERVER['DOCUMENT_ROOT'] . '/api/config/auth.php';

$user = require_auth('MANAGER', 'COORDINATOR');
$db   = get_db();
$m    = $_SERVER['REQUEST_METHOD'];

$center_id = $_GET['id'] ?? ($user['center_id'] ?? null);
if (!$center_id) json_error('id is required', 400);

// Scope guard
if ($user['role'] === 'MANAGER') {
    $owned = manager_center_ids($db, $user['id']);
    if (!in_array($center_id, $owned, true)) json_error('Not in your scope', 403);
} else {
    if ($user['center_id'] !== $center_id) json_error('Not your center', 403);
}

if ($m === 'GET') {
    $stmt = $db->prepare(
        "SELECT cc.*,
                u_m.name AS manager_name,
                u_c.name AS coordinator_name
         FROM computer_centers cc
         LEFT JOIN users u_m ON u_m.id = cc.manager_id
         LEFT JOIN users u_c ON u_c.id = cc.coordinator_id
         WHERE cc.id = ?"
    );
    $stmt->execute([$center_id]);
    $r = $stmt->fetch();
    if (!$r) json_error('Center not found', 404);
    $r['manager']     = $r['manager_name']     ? ['name' => $r['manager_name']]     : null;
    $r['coordinator'] = $r['coordinator_name'] ? ['name' => $r['coordinator_name']] : null;
    unset($r['manager_name'], $r['coordinator_name']);
    json_response(row_bools($r, ['is_active']));
}

if ($m === 'PUT') {
    if ($user['role'] !== 'MANAGER') json_error('Only managers can update center profile', 403);

    $b = get_json_body();
    $sets=[]; $vals=[];
    foreach (['name','code','address','city','state','phone','email','status'] as $f)
        if (array_key_exists($f,$b)) { $sets[]="$f=?"; $vals[]=$b[$f]; }
    if ($sets) {
        $vals[]=$center_id;
        $db->prepare("UPDATE computer_centers SET ".implode(',',$sets)." WHERE id=?")->execute($vals);
    }
    $stmt = $db->prepare("SELECT * FROM computer_centers WHERE id=?");
    $stmt->execute([$center_id]);
    json_response(row_bools($stmt->fetch(), ['is_active']));
}

method_not_allowed();
