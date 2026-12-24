<?php
/** GET/PUT — center-level admission view + status update */
require_once $_SERVER['DOCUMENT_ROOT'] . '/api/config/auth.php';

$user = require_auth('MANAGER', 'COORDINATOR');
$db   = get_db();
$m    = $_SERVER['REQUEST_METHOD'];

// Resolve the single center this endpoint is scoped to
// (MANAGER may own many; we require ?centerId= here for simplicity, or fall back to user.center_id)
$center_id = $_GET['centerId'] ?? ($user['center_id'] ?? null);
if (!$center_id) json_error('centerId is required', 400);

// Scope guard
if ($user['role'] === 'MANAGER') {
    $owned = manager_center_ids($db, $user['id']);
    if (!in_array($center_id, $owned, true)) json_error('Not in your scope', 403);
} else {
    if ($user['center_id'] !== $center_id) json_error('Not your center', 403);
}

if ($m === 'GET') {
    $status = $_GET['status'] ?? '';
    $search = $_GET['search'] ?? '';

    $where = ['sa.center_id = ?']; $params = [$center_id];
    if ($status && $status !== 'ALL') { $where[] = 'sa.status = ?'; $params[] = $status; }
    if ($search) {
        $like = "%$search%";
        $where[] = '(sa.student_name LIKE ? OR sa.application_no LIKE ? OR sa.phone LIKE ?)';
        array_push($params, $like, $like, $like);
    }

    $stmt = $db->prepare(
        "SELECT sa.*, c.name AS course_name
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
}

if ($m === 'PUT') {
    $b  = get_json_body();
    $id = $b['id'] ?? '';
    if (!$id) json_error('id is required', 400);

    // Confirm the admission belongs to this center
    $ex = $db->prepare("SELECT center_id FROM student_admissions WHERE id=?");
    $ex->execute([$id]);
    $row = $ex->fetch();
    if (!$row || $row['center_id'] !== $center_id)
        json_error('Admission not found in this center', 404);

    if (($b['status']??'') === 'REJECTED' && !($b['rejectionReason']??''))
        json_error('rejectionReason is required when rejecting', 400);

    // Coordinators can only view, not change status
    if ($user['role'] === 'COORDINATOR')
        json_error('Coordinators cannot update admissions', 403);

    $sets=[]; $vals=[];
    if (array_key_exists('status',$b)) {
        $sets[]='status=?'; $vals[]=$b['status'];
        if ($b['status'] === 'REJECTED') {
            $sets[]='rejection_reason=?'; $vals[]=$b['rejectionReason'];
            $sets[]='rejected_by_role=?'; $vals[]='MANAGER';
            $sets[]='rejected_at=NOW()';
        }
    }
    if (array_key_exists('paidFee',$b)) { $sets[]='paid_fee=?'; $vals[]=(float)$b['paidFee']; }

    if ($sets) {
        $vals[]=$id;
        $db->prepare("UPDATE student_admissions SET ".implode(',',$sets)." WHERE id=?")->execute($vals);
    }

    $stmt = $db->prepare("SELECT * FROM student_admissions WHERE id=?");
    $stmt->execute([$id]);
    json_response($stmt->fetch());
}

method_not_allowed();
