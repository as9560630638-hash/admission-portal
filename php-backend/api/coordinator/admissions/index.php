<?php
/** GET — read-only admissions list for coordinator's center */
require_once $_SERVER['DOCUMENT_ROOT'] . '/api/config/auth.php';

$user = require_auth('COORDINATOR');
$db   = get_db();
if ($_SERVER['REQUEST_METHOD'] !== 'GET') method_not_allowed();

$center_id = $user['center_id'] ?? null;
if (!$center_id) json_error('No center assigned to this coordinator', 403);

$status = $_GET['status'] ?? '';
$search = $_GET['search'] ?? '';

$where  = ['sa.center_id = ?']; $params = [$center_id];
if ($status && $status !== 'ALL') { $where[] = 'sa.status = ?'; $params[] = $status; }
if ($search) {
    $like = "%$search%";
    $where[] = '(sa.student_name LIKE ? OR sa.application_no LIKE ? OR sa.phone LIKE ?)';
    array_push($params, $like, $like, $like);
}

$stmt = $db->prepare(
    "SELECT sa.id, sa.application_no, sa.student_name, sa.phone, sa.status,
            sa.rejection_reason, sa.rejected_by_role,
            sa.total_fee, sa.paid_fee, sa.created_at,
            c.name AS course_name
     FROM student_admissions sa
     LEFT JOIN courses c ON c.id = sa.course_id
     WHERE " . implode(' AND ', $where) . "
     ORDER BY sa.created_at DESC LIMIT 300"
);
$stmt->execute($params);
$rows = $stmt->fetchAll();

foreach ($rows as &$r) {
    $r['applicationNo']   = $r['application_no'];
    $r['studentName']     = $r['student_name'];
    $r['rejectionReason'] = $r['rejection_reason'];
    $r['rejectedByRole']  = $r['rejected_by_role'];
    $r['totalFee']        = (float)$r['total_fee'];
    $r['paidFee']         = (float)$r['paid_fee'];
    $r['createdAt']       = $r['created_at'];
    $r['course']          = $r['course_name'] ? ['name' => $r['course_name']] : null;
    foreach (['application_no','student_name','rejection_reason','rejected_by_role',
              'total_fee','paid_fee','created_at','course_name'] as $k)
        unset($r[$k]);
}

json_response($rows);
