<?php
/** GET — wallet balance + transactions per center owned by manager */
require_once $_SERVER['DOCUMENT_ROOT'] . '/api/config/auth.php';

$user = require_auth('MANAGER');
$db   = get_db();
if ($_SERVER['REQUEST_METHOD'] !== 'GET') method_not_allowed();

$center_ids = manager_center_ids($db, $user['id']);

$center_id = $_GET['centerId'] ?? '';
if ($center_id && !in_array($center_id, $center_ids, true))
    json_error('Center not in your scope', 403);

// If a specific center requested return its data; otherwise return all centers summary
if ($center_id) {
    $cs = $db->prepare("SELECT id, name, code, wallet_balance FROM computer_centers WHERE id=?");
    $cs->execute([$center_id]);
    $center = $cs->fetch();
    if (!$center) json_error('Center not found', 404);

    $ts = $db->prepare(
        "SELECT wt.*, u.name AS actor_name
         FROM wallet_transactions wt
         LEFT JOIN users u ON u.id = wt.actor_id
         WHERE wt.center_id = ?
         ORDER BY wt.created_at DESC LIMIT 100"
    );
    $ts->execute([$center_id]);

    json_response([
        'center'       => $center,
        'balance'      => (float)$center['wallet_balance'],
        'transactions' => $ts->fetchAll(),
    ]);
}

// All centers summary
if ($center_ids) {
    $ph      = implode(',', array_fill(0, count($center_ids), '?'));
    $centers = $db->prepare(
        "SELECT id, name, code, wallet_balance FROM computer_centers WHERE id IN ($ph)"
    );
    $centers->execute($center_ids);
    $rows = $centers->fetchAll();
    foreach ($rows as &$r) $r['wallet_balance'] = (float)$r['wallet_balance'];
    json_response($rows);
}

json_response([]);
