<?php
/** GET — list centers owned/managed by this manager */
require_once $_SERVER['DOCUMENT_ROOT'] . '/api/config/auth.php';

$user = require_auth('MANAGER');
$db   = get_db();
if ($_SERVER['REQUEST_METHOD'] !== 'GET') method_not_allowed();

$center_ids = manager_center_ids($db, $user['id']);

if (!$center_ids) { json_response([]); }

$ph   = implode(',', array_fill(0, count($center_ids), '?'));
$stmt = $db->prepare(
    "SELECT cc.*,
            u_m.name AS manager_name,
            u_c.name AS coordinator_name,
            (SELECT COUNT(*) FROM student_admissions sa WHERE sa.center_id = cc.id) AS admission_count
     FROM computer_centers cc
     LEFT JOIN users u_m ON u_m.id = cc.manager_id
     LEFT JOIN users u_c ON u_c.id = cc.coordinator_id
     WHERE cc.id IN ($ph)
     ORDER BY cc.name"
);
$stmt->execute($center_ids);
$rows = $stmt->fetchAll();

foreach ($rows as &$r) {
    $r['_count']      = ['studentAdmissions' => (int)$r['admission_count']];
    $r['manager']     = $r['manager_name']     ? ['name' => $r['manager_name']]     : null;
    $r['coordinator'] = $r['coordinator_name'] ? ['name' => $r['coordinator_name']] : null;
    unset($r['admission_count'], $r['manager_name'], $r['coordinator_name']);
    $r = row_bools($r, ['is_active']);
}

json_response($rows);
