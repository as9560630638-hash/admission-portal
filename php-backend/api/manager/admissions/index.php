<?php
/** GET/POST/PUT — manager admissions (scoped to manager's centers) */
require_once $_SERVER['DOCUMENT_ROOT'] . '/api/config/auth.php';

$user = require_auth('MANAGER');
$db   = get_db();
$m    = $_SERVER['REQUEST_METHOD'];

$center_ids = manager_center_ids($db, $user['id']);

if ($m === 'GET') {
    $status = $_GET['status'] ?? '';
    $search = $_GET['search'] ?? '';
    $center = $_GET['centerId'] ?? '';

    $where  = ['1=1']; $params = [];

    if ($center_ids) {
        $ph = implode(',', array_fill(0, count($center_ids), '?'));
        $where[] = "sa.center_id IN ($ph)";
        array_push($params, ...$center_ids);
    } else {
        $where[] = '1=0'; // no centers — return empty
    }

    if ($center && in_array($center, $center_ids, true)) {
        $where[] = 'sa.center_id = ?'; $params[] = $center;
    }
    if ($status && $status !== 'ALL') { $where[] = 'sa.status = ?'; $params[] = $status; }
    if ($search) {
        $like = "%$search%";
        $where[] = '(sa.student_name LIKE ? OR sa.application_no LIKE ? OR sa.phone LIKE ?)';
        array_push($params, $like, $like, $like);
    }

    $sql = "SELECT sa.id, sa.application_no, sa.student_name, sa.phone, sa.email,
                   sa.status, sa.rejection_reason, sa.rejected_by_role, sa.rejected_at,
                   sa.total_fee, sa.paid_fee, sa.created_at, sa.center_id,
                   c.name AS course_name,
                   cc.name AS center_name, cc.code AS center_code
            FROM student_admissions sa
            LEFT JOIN courses c  ON c.id  = sa.course_id
            LEFT JOIN computer_centers cc ON cc.id = sa.center_id
            WHERE " . implode(' AND ', $where) . "
            ORDER BY sa.created_at DESC LIMIT 500";

    $stmt = $db->prepare($sql);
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
        $r['centerId']        = $r['center_id'];
        $r['course']  = $r['course_name']  ? ['name' => $r['course_name']]  : null;
        $r['center']  = $r['center_name']  ? ['name' => $r['center_name'], 'code' => $r['center_code']] : null;
        foreach (['application_no','student_name','rejection_reason','rejected_by_role',
                  'total_fee','paid_fee','created_at','center_id',
                  'course_name','center_name','center_code'] as $k)
            unset($r[$k]);
    }
    json_response($rows);
}

if ($m === 'POST') {
    $b = get_json_body();

    // Scope guard: manager must own the target center
    $cid = $b['centerId'] ?? '';
    if (!$cid || !in_array($cid, $center_ids, true))
        json_error('Center not found or not in your scope', 403);

    foreach (['studentName','phone','courseId'] as $f)
        if (!($b[$f]??'')) json_error("$f is required", 400);

    // Resolve fee from course
    $cs = $db->prepare("SELECT total_fee FROM courses WHERE id=?");
    $cs->execute([$b['courseId']]);
    $course = $cs->fetch();
    if (!$course) json_error('Course not found', 404);

    $id    = new_id();
    $appNo = next_application_no($db);
    $db->prepare(
        "INSERT INTO student_admissions
         (id,application_no,center_id,course_id,student_name,father_name,mother_name,
          dob,gender,phone,email,address,city,state,pin_code,
          qualification,board_id,college_id,university_id,
          total_fee,paid_fee,status)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,0,'PENDING')"
    )->execute([
        $id, $appNo, $cid, $b['courseId'],
        $b['studentName'],    $b['fatherName']??null,  $b['motherName']??null,
        $b['dob']??null,      $b['gender']??null,       $b['phone'],
        $b['email']??null,    $b['address']??null,      $b['city']??null,
        $b['state']??null,    $b['pinCode']??null,
        $b['qualification']??null, $b['boardId']??null,
        $b['collegeId']??null, $b['universityId']??null,
        (float)$course['total_fee'],
    ]);

    activity_log($db, $user['id'], 'CREATE', 'student_admissions', "Created admission $appNo");
    $stmt = $db->prepare("SELECT * FROM student_admissions WHERE id=?");
    $stmt->execute([$id]);
    json_response($stmt->fetch(), 201);
}

if ($m === 'PUT') {
    $b  = get_json_body();
    $id = $b['id'] ?? '';
    if (!$id) json_error('id is required', 400);

    // Fetch existing to scope-check
    $existing = $db->prepare("SELECT * FROM student_admissions WHERE id=?");
    $existing->execute([$id]);
    $row = $existing->fetch();
    if (!$row) json_error('Admission not found', 404);
    if (!in_array($row['center_id'], $center_ids, true))
        json_error('Not in your scope', 403);

    // Reject requires a reason
    if (($b['status']??'') === 'REJECTED' && !($b['rejectionReason']??''))
        json_error('rejectionReason is required when rejecting', 400);

    $sets=[]; $vals=[];
    foreach (['student_name'=>'studentName','father_name'=>'fatherName','mother_name'=>'motherName',
              'dob'=>'dob','gender'=>'gender','phone'=>'phone','email'=>'email',
              'address'=>'address','city'=>'city','state'=>'state','pin_code'=>'pinCode',
              'qualification'=>'qualification'] as $col => $key)
        if (array_key_exists($key,$b)) { $sets[]="$col=?"; $vals[]=$b[$key]; }

    if (array_key_exists('status',$b)) {
        $sets[]='status=?'; $vals[]=$b['status'];
        if ($b['status'] === 'REJECTED') {
            $sets[]='rejection_reason=?';  $vals[]=$b['rejectionReason'];
            $sets[]='rejected_by_role=?';  $vals[]='MANAGER';
            $sets[]='rejected_at=NOW()';
        }
    }
    if (array_key_exists('paidFee',$b)) { $sets[]='paid_fee=?'; $vals[]=(float)$b['paidFee']; }

    if ($sets) {
        $vals[]=$id;
        $db->prepare("UPDATE student_admissions SET ".implode(',',$sets)." WHERE id=?")->execute($vals);
    }

    activity_log($db, $user['id'], 'UPDATE', 'student_admissions', "Updated admission id=$id");
    $stmt = $db->prepare("SELECT * FROM student_admissions WHERE id=?");
    $stmt->execute([$id]);
    json_response($stmt->fetch());
}

method_not_allowed();
