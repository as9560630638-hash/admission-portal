<?php
/** GET  — list centres + recent wallet transactions (PIN required)
 *  POST — recharge a centre wallet (PIN required) */
require_once $_SERVER['DOCUMENT_ROOT'] . '/api/config/auth.php';

$user = require_auth('ADMIN');
$db   = get_db();
$m    = $_SERVER['REQUEST_METHOD'];

if ($m === 'GET') {
    require_pin_unlock();
    $centers = $db->query(
        "SELECT id, name, code, wallet_balance FROM computer_centers ORDER BY name"
    )->fetchAll();
    foreach ($centers as &$c) {
        $c['walletBalance'] = (float)$c['wallet_balance'];
        unset($c['wallet_balance']);
    }

    $txns = $db->query(
        "SELECT wt.id, wt.center_id, wt.amount, wt.type, wt.note, wt.created_at,
                cc.name AS center_name
         FROM wallet_transactions wt
         JOIN computer_centers cc ON cc.id = wt.center_id
         ORDER BY wt.created_at DESC
         LIMIT 20"
    )->fetchAll();
    foreach ($txns as &$t) {
        $t['amount']    = (float)$t['amount'];
        $t['center']    = ['name' => $t['center_name']];
        $t['centerId']  = $t['center_id'];
        $t['createdAt'] = $t['created_at'];
        unset($t['center_name'], $t['center_id'], $t['created_at']);
    }
    json_response(['centers' => $centers, 'transactions' => $txns]);
}

if ($m === 'POST') {
    require_pin_unlock();
    $b        = get_json_body();
    $centerId = $b['centerId'] ?? '';
    $amount   = (float)($b['amount'] ?? 0);
    $note     = $b['note'] ?? null;
    if (!$centerId || $amount <= 0) json_error('centerId and amount are required', 400);

    $db->beginTransaction();
    $txId = new_id();
    $db->prepare(
        "INSERT INTO wallet_transactions (id,center_id,amount,type,note) VALUES (?,?,?,?,?)"
    )->execute([$txId, $centerId, $amount, 'RECHARGE', $note]);
    $db->prepare(
        "UPDATE computer_centers SET wallet_balance = wallet_balance + ? WHERE id=?"
    )->execute([$amount, $centerId]);
    $db->commit();

    activity_log($db, $user['id'], $user['role'], 'WALLET_RECHARGED',
                 'WalletTransaction', "Wallet recharged ₹$amount");
    $stmt = $db->prepare("SELECT * FROM wallet_transactions WHERE id=?");
    $stmt->execute([$txId]);
    json_response($stmt->fetch());
}

method_not_allowed();
