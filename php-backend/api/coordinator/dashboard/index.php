<?php
/** GET /api/coordinator/dashboard */
require_once $_SERVER['DOCUMENT_ROOT'] . '/api/config/auth.php';

$user = require_auth('COORDINATOR');
if ($_SERVER['REQUEST_METHOD'] !== 'GET') method_not_allowed();

$db        = get_db();
$center_id = $user['center_id'] ?? null;

if (!$center_id) {
    json_response([
        'stats'            => ['totalAdmissions'=>0,'pendingAdmissions'=>0,
                               'approvedAdmissions'=>0,'rejectedAdmissions'=>0,
                               'totalCommission'=>0.0,'paidCommission'=>0.0],
        'recentAdmissions' => [],
    ]);
}

$stmt = $db->prepare("SELECT COUNT(*) FROM student_admissions WHERE center_id=?");
$stmt->execute([$center_id]); $totalAdmissions = (int)$stmt->fetchColumn();

$stmt = $db->prepare("SELECT COUNT(*) FROM student_admissions WHERE center_id=? AND status='PENDING'");
$stmt->execute([$center_id]); $pendingAdmissions = (int)$stmt->fetchColumn();

$stmt = $db->prepare("SELECT COUNT(*) FROM student_admissions WHERE center_id=? AND status='APPROVED'");
$stmt->execute([$center_id]); $approvedAdmissions = (int)$stmt->fetchColumn();

$stmt = $db->prepare("SELECT COUNT(*) FROM student_admissions WHERE center_id=? AND status='REJECTED'");
$stmt->execute([$center_id]); $rejectedAdmissions = (int)$stmt->fetchColumn();

$stmt = $db->prepare("SELECT COALESCE(SUM(amount),0) FROM coordinator_commissions WHERE coordinator_id=?");
$stmt->execute([$user['id']]); $totalCommission = (float)$stmt->fetchColumn();

$stmt = $db->prepare("SELECT COALESCE(SUM(amount),0) FROM coordinator_commissions WHERE coordinator_id=? AND status='PAID'");
$stmt->execute([$user['id']]); $paidCommission = (float)$stmt->fetchColumn();

$stmt = $db->prepare(
    "SELECT sa.application_no, sa.student_name, sa.status, sa.created_at,
            c.name AS course_name
     FROM student_admissions sa
     LEFT JOIN courses c ON c.id = sa.course_id
     WHERE sa.center_id = ?
     ORDER BY sa.created_at DESC LIMIT 5"
);
$stmt->execute([$center_id]);
$recentAdmissions = $stmt->fetchAll();

json_response([
    'stats' => [
        'totalAdmissions'    => $totalAdmissions,
        'pendingAdmissions'  => $pendingAdmissions,
        'approvedAdmissions' => $approvedAdmissions,
        'rejectedAdmissions' => $rejectedAdmissions,
        'totalCommission'    => $totalCommission,
        'paidCommission'     => $paidCommission,
    ],
    'recentAdmissions' => $recentAdmissions,
]);
