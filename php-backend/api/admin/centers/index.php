<?php
/** GET  — list all centres
 *  POST — create centre (manager + coordinator mandatory)
 *  PUT  — update centre */
require_once $_SERVER['DOCUMENT_ROOT'] . '/api/config/auth.php';

$user = require_auth('ADMIN');
$db   = get_db();
$m    = $_SERVER['REQUEST_METHOD'];

function validate_staff(PDO $db, ?string $managerId, ?string $coordinatorId): ?string {
    if ($managerId) {
        $r = $db->prepare("SELECT role FROM users WHERE id=?");
        $r->execute([$managerId]);
        $row = $r->fetch();
        if (!$row)                      return 'Manager user not found';
        if ($row['role'] !== 'MANAGER') return 'Assigned manager must have MANAGER role';
    }
    if ($coordinatorId) {
        $r = $db->prepare("SELECT role FROM users WHERE id=?");
        $r->execute([$coordinatorId]);
        $row = $r->fetch();
        if (!$row)                           return 'Coordinator user not found';
        if ($row['role'] !== 'COORDINATOR')  return 'Assigned coordinator must have COORDINATOR role';
    }
    return null;
}

function fetch_center(PDO $db, string $id): array {
    $stmt = $db->prepare(
        "SELECT cc.*,
                m.id AS mgr_id, m.name AS mgr_name, m.email AS mgr_email,
                co.id AS coord_id, co.name AS coord_name, co.email AS coord_email,
                (SELECT COUNT(*) FROM student_admissions WHERE center_id=cc.id) AS admission_count,
                (SELECT COUNT(*) FROM courses WHERE center_id=cc.id) AS course_count
         FROM computer_centers cc
         LEFT JOIN users m  ON m.id  = cc.manager_id
         LEFT JOIN users co ON co.id = cc.coordinator_id
         WHERE cc.id=?"
    );
    $stmt->execute([$id]);
    $row = $stmt->fetch();
    return format_center($row);
}

function format_center(array $r): array {
    $r['walletBalance'] = (float)$r['wallet_balance'];
    $r['contactPerson'] = $r['contact_person'];
    $r['managerId']     = $r['manager_id'];
    $r['coordinatorId'] = $r['coordinator_id'];
    $r['createdAt']     = $r['created_at'];
    $r['manager']     = $r['mgr_id']   ? ['id'=>$r['mgr_id'],  'name'=>$r['mgr_name'],  'email'=>$r['mgr_email']]  : null;
    $r['coordinator'] = $r['coord_id'] ? ['id'=>$r['coord_id'],'name'=>$r['coord_name'],'email'=>$r['coord_email']] : null;
    $r['_count'] = ['admissions'=>(int)($r['admission_count']??0), 'courses'=>(int)($r['course_count']??0), 'issues'=>0];
    foreach (['wallet_balance','contact_person','manager_id','coordinator_id','created_at',
              'mgr_id','mgr_name','mgr_email','coord_id','coord_name','coord_email',
              'admission_count','course_count'] as $k) unset($r[$k]);
    return $r;
}

if ($m === 'GET') {
    $rows = $db->query(
        "SELECT cc.*,
                m.id AS mgr_id, m.name AS mgr_name, m.email AS mgr_email,
                co.id AS coord_id, co.name AS coord_name, co.email AS coord_email,
                (SELECT COUNT(*) FROM student_admissions sa WHERE sa.center_id=cc.id) AS admission_count,
                (SELECT COUNT(*) FROM courses c WHERE c.center_id=cc.id) AS course_count
         FROM computer_centers cc
         LEFT JOIN users m  ON m.id  = cc.manager_id
         LEFT JOIN users co ON co.id = cc.coordinator_id
         ORDER BY cc.created_at DESC"
    )->fetchAll();
    json_response(array_map('format_center', $rows));
}

if ($m === 'POST') {
    $b = get_json_body();
    $password      = $b['password']      ?? null;
    $managerId     = $b['managerId']     ?? null;
    $coordinatorId = $b['coordinatorId'] ?? null;

    if (!$managerId)     json_error('A Manager must be assigned before creating a center.', 400);
    if (!$coordinatorId) json_error('A Coordinator must be assigned before creating a center.', 400);

    $err = validate_staff($db, $managerId, $coordinatorId);
    if ($err) json_error($err, 400);

    $id = new_id();
    $db->prepare(
        "INSERT INTO computer_centers
         (id,name,code,address,city,state,phone,email,contact_person,manager_id,coordinator_id)
         VALUES (?,?,?,?,?,?,?,?,?,?,?)"
    )->execute([
        $id, $b['name']??'', $b['code']??'',
        $b['address']??'', $b['city']??'', $b['state']??'',
        $b['phone']??'', $b['email']??'', $b['contactPerson']??null,
        $managerId, $coordinatorId,
    ]);

    if ($password) {
        $db->prepare(
            "INSERT INTO users (id,name,email,password_hash,role,center_id) VALUES (?,?,?,?,?,?)"
        )->execute([
            new_id(),
            $b['contactPerson'] ?? $b['name'] ?? '',
            $b['email'] ?? '',
            password_hash($password, PASSWORD_BCRYPT),
            'CENTER', $id,
        ]);
    }

    activity_log($db, $user['id'], $user['role'], 'CREATED_CENTER',
                 'ComputerCenter', ($b['name']??'') . ' registered');
    json_response(fetch_center($db, $id));
}

if ($m === 'PUT') {
    $b  = get_json_body();
    $id = $b['id'] ?? '';
    if (!$id) json_error('id is required', 400);

    $managerId     = $b['managerId']     ?? null;
    $coordinatorId = $b['coordinatorId'] ?? null;
    $err = validate_staff($db, $managerId, $coordinatorId);
    if ($err) json_error($err, 400);

    $sets = []; $vals = [];
    $map  = ['name','code','address','city','state','phone','email','status'];
    foreach ($map as $f) {
        if (array_key_exists($f, $b)) { $sets[] = "$f=?"; $vals[] = $b[$f]; }
    }
    if (array_key_exists('contactPerson', $b))  { $sets[] = 'contact_person=?'; $vals[] = $b['contactPerson']; }
    if ($managerId !== null)     { $sets[] = 'manager_id=?';     $vals[] = $managerId; }
    if ($coordinatorId !== null) { $sets[] = 'coordinator_id=?'; $vals[] = $coordinatorId; }

    if ($sets) {
        $vals[] = $id;
        $db->prepare("UPDATE computer_centers SET " . implode(',', $sets) . " WHERE id=?")->execute($vals);
    }
    json_response(fetch_center($db, $id));
}

method_not_allowed();
