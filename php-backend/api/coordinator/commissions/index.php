<?php
/** GET — coordinator's commission records */
require_once $_SERVER['DOCUMENT_ROOT'] . '/api/config/auth.php';

$user = require_auth('COORDINATOR');
$db   = get_db();
if ($_SERVER['REQUEST_METHOD'] !== 'GET') method_not_allowed();

$stmt = $db->prepare(
    "SELECT cc.id, cc.amount, cc.status, cc.paid_at, cc.created_at,
            sa.application_no, sa.student_name
     FROM coordinator_commissions cc
     LEFT JOIN student_admissions sa ON sa.id = cc.admission_id
     WHERE cc.coordinator_id = ?
     ORDER BY cc.created_at DESC"
);
$stmt->execute([$user['id']]);
$rows = $stmt->fetchAll();

$total_earned = 0.0; $total_paid = 0.0;
foreach ($rows as &$r) {
    $r['amount'] = (float)$r['amount'];
    $total_earned += $r['amount'];
    if ($r['status'] === 'PAID') $total_paid += $r['amount'];
    $r['applicationNo'] = $r['application_no'];
    $r['studentName']   = $r['student_name'];
    unset($r['application_no'], $r['student_name']);
}

json_response([
    'commissions'  => $rows,
    'totalEarned'  => $total_earned,
    'totalPaid'    => $total_paid,
    'totalPending' => $total_earned - $total_paid,
]);
