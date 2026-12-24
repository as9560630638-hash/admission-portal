<?php
/** GET /api/admin/dashboard */
require_once $_SERVER['DOCUMENT_ROOT'] . '/api/config/auth.php';

require_auth('ADMIN');
if ($_SERVER['REQUEST_METHOD'] !== 'GET') method_not_allowed();

$db = get_db();

$totalAdmissions  = (int)$db->query("SELECT COUNT(*) FROM student_admissions")->fetchColumn();
$pendingAdmissions = (int)$db->query("SELECT COUNT(*) FROM student_admissions WHERE status='PENDING'")->fetchColumn();
$approvedAdmissions = (int)$db->query("SELECT COUNT(*) FROM student_admissions WHERE status='APPROVED'")->fetchColumn();
$rejectedAdmissions = (int)$db->query("SELECT COUNT(*) FROM student_admissions WHERE status='REJECTED'")->fetchColumn();
$totalCenters     = (int)$db->query("SELECT COUNT(*) FROM computer_centers")->fetchColumn();
$activeCenters    = (int)$db->query("SELECT COUNT(*) FROM computer_centers WHERE status='ACTIVE'")->fetchColumn();
$totalUsers       = (int)$db->query("SELECT COUNT(*) FROM users")->fetchColumn();
$totalRevenue     = (float)$db->query("SELECT COALESCE(SUM(paid_fee),0) FROM student_admissions")->fetchColumn();
$walletTotal      = (float)$db->query("SELECT COALESCE(SUM(wallet_balance),0) FROM computer_centers")->fetchColumn();

$recentAdmissions = $db->query(
    "SELECT sa.application_no, sa.student_name, sa.status, sa.created_at,
            c.name AS course_name, cc.name AS center_name
     FROM student_admissions sa
     LEFT JOIN courses c ON c.id = sa.course_id
     LEFT JOIN computer_centers cc ON cc.id = sa.center_id
     ORDER BY sa.created_at DESC LIMIT 5"
)->fetchAll();

$recentLogs = $db->query(
    "SELECT al.action, al.entity_type, al.details, al.created_at,
            u.name AS actor_name
     FROM activity_logs al
     LEFT JOIN users u ON u.id = al.actor_id
     ORDER BY al.created_at DESC LIMIT 10"
)->fetchAll();

json_response([
    'stats' => [
        'totalAdmissions'    => $totalAdmissions,
        'pendingAdmissions'  => $pendingAdmissions,
        'approvedAdmissions' => $approvedAdmissions,
        'rejectedAdmissions' => $rejectedAdmissions,
        'totalCenters'       => $totalCenters,
        'activeCenters'      => $activeCenters,
        'totalUsers'         => $totalUsers,
        'totalRevenue'       => $totalRevenue,
        'walletTotal'        => $walletTotal,
    ],
    'recentAdmissions' => $recentAdmissions,
    'recentLogs'       => $recentLogs,
]);
