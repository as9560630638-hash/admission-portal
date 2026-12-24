<?php
/** GET /api/manager/dashboard */
require_once $_SERVER['DOCUMENT_ROOT'] . '/api/config/auth.php';

$user = require_auth('MANAGER');
if ($_SERVER['REQUEST_METHOD'] !== 'GET') method_not_allowed();

$db = get_db();
$center_ids = manager_center_ids($db, $user['id']);

if (!$center_ids) {
    json_response([
        'stats'            => ['totalAdmissions'=>0,'pendingAdmissions'=>0,'approvedAdmissions'=>0,
                               'rejectedAdmissions'=>0,'totalRevenue'=>0.0,'walletTotal'=>0.0,'totalCenters'=>0],
        'recentAdmissions' => [],
    ]);
}

$ph = implode(',', array_fill(0, count($center_ids), '?'));

$stmt = $db->prepare("SELECT COUNT(*) FROM student_admissions WHERE center_id IN ($ph)");
$stmt->execute($center_ids); $totalAdmissions = (int)$stmt->fetchColumn();

$stmt = $db->prepare("SELECT COUNT(*) FROM student_admissions WHERE center_id IN ($ph) AND status='PENDING'");
$stmt->execute($center_ids); $pendingAdmissions = (int)$stmt->fetchColumn();

$stmt = $db->prepare("SELECT COUNT(*) FROM student_admissions WHERE center_id IN ($ph) AND status='APPROVED'");
$stmt->execute($center_ids); $approvedAdmissions = (int)$stmt->fetchColumn();

$stmt = $db->prepare("SELECT COUNT(*) FROM student_admissions WHERE center_id IN ($ph) AND status='REJECTED'");
$stmt->execute($center_ids); $rejectedAdmissions = (int)$stmt->fetchColumn();

$stmt = $db->prepare("SELECT COALESCE(SUM(paid_fee),0) FROM student_admissions WHERE center_id IN ($ph)");
$stmt->execute($center_ids); $totalRevenue = (float)$stmt->fetchColumn();

$stmt = $db->prepare("SELECT COALESCE(SUM(wallet_balance),0) FROM computer_centers WHERE id IN ($ph)");
$stmt->execute($center_ids); $walletTotal = (float)$stmt->fetchColumn();

$stmt = $db->prepare(
    "SELECT sa.application_no, sa.student_name, sa.status, sa.created_at,
            c.name AS course_name, cc.name AS center_name
     FROM student_admissions sa
     LEFT JOIN courses c ON c.id = sa.course_id
     LEFT JOIN computer_centers cc ON cc.id = sa.center_id
     WHERE sa.center_id IN ($ph)
     ORDER BY sa.created_at DESC LIMIT 5"
);
$stmt->execute($center_ids);
$recentAdmissions = $stmt->fetchAll();

json_response([
    'stats' => [
        'totalAdmissions'    => $totalAdmissions,
        'pendingAdmissions'  => $pendingAdmissions,
        'approvedAdmissions' => $approvedAdmissions,
        'rejectedAdmissions' => $rejectedAdmissions,
        'totalRevenue'       => $totalRevenue,
        'walletTotal'        => $walletTotal,
        'totalCenters'       => count($center_ids),
    ],
    'recentAdmissions' => $recentAdmissions,
]);
