<?php
/** GET — list all courses with timelines (PIN required)
 *  POST — create course + timelines (PIN required)
 *  PUT  — update course + replace timelines atomically (PIN required) */
require_once $_SERVER['DOCUMENT_ROOT'] . '/api/config/auth.php';

$user = require_auth('ADMIN');
$db   = get_db();
$m    = $_SERVER['REQUEST_METHOD'];

function fetch_courses_with_timelines(PDO $db): array {
    $courses = $db->query(
        "SELECT c.id, c.name, c.category, c.duration, c.base_fee, c.is_active,
                c.category_id, c.subcategory_id,
                cat.name AS category_name, sub.name AS subcategory_name
         FROM courses c
         LEFT JOIN course_categories cat ON cat.id = c.category_id
         LEFT JOIN course_subcategories sub ON sub.id = c.subcategory_id
         ORDER BY c.name"
    )->fetchAll();

    foreach ($courses as &$c) {
        $c = row_bools($c, ['is_active']);
        $c['baseFee'] = (float)$c['base_fee'];
        $c['courseCategory']    = $c['category_name'] ? ['name' => $c['category_name']] : null;
        $c['courseSubcategory'] = $c['subcategory_name'] ? ['name' => $c['subcategory_name']] : null;
        unset($c['base_fee'], $c['category_name'], $c['subcategory_name']);

        $ts = $db->prepare(
            "SELECT id, label, duration_months, billing_mode, total_fee, year_fee, semester_fee
             FROM course_timelines WHERE course_id = ? AND is_active = 1 ORDER BY created_at"
        );
        $ts->execute([$c['id']]);
        $c['timelines'] = array_map(function($t) {
            $t['totalFee']      = (float)$t['total_fee'];
            $t['yearFee']       = $t['year_fee'] !== null ? (float)$t['year_fee'] : null;
            $t['semesterFee']   = $t['semester_fee'] !== null ? (float)$t['semester_fee'] : null;
            $t['durationMonths'] = (int)$t['duration_months'];
            $t['billingMode']   = $t['billing_mode'];
            unset($t['total_fee'], $t['year_fee'], $t['semester_fee'],
                  $t['duration_months'], $t['billing_mode']);
            return $t;
        }, $ts->fetchAll());
    }
    return $courses;
}

if ($m === 'GET') {
    require_pin_unlock();
    json_response(fetch_courses_with_timelines($db));
}

if ($m === 'POST') {
    require_pin_unlock();
    $b = get_json_body();
    $name = trim($b['name'] ?? '');
    if (!$name) json_error('name is required', 400);

    $id = new_id();
    $db->prepare(
        "INSERT INTO courses (id,name,category,category_id,subcategory_id,duration,base_fee)
         VALUES (?,?,?,?,?,?,?)"
    )->execute([
        $id, $name,
        $b['category'] ?? 'General',
        $b['categoryId'] ?? null,
        $b['subcategoryId'] ?? null,
        $b['duration'] ?? '1 Year',
        (float)($b['baseFee'] ?? 0),
    ]);

    foreach ($b['timelines'] ?? [] as $t) {
        $db->prepare(
            "INSERT INTO course_timelines (id,course_id,label,duration_months,billing_mode,total_fee,year_fee,semester_fee)
             VALUES (?,?,?,?,?,?,?,?)"
        )->execute([
            new_id(), $id,
            $t['label'] ?? '',
            (int)($t['durationMonths'] ?? 12),
            $t['billingMode'] ?? 'YEAR_WISE',
            (float)($t['totalFee'] ?? 0),
            isset($t['yearFee'])     ? (float)$t['yearFee']     : null,
            isset($t['semesterFee']) ? (float)$t['semesterFee'] : null,
        ]);
    }

    activity_log($db, $user['id'], $user['role'], 'COURSE_CREATED', 'Course', "Course '$name' created");
    $stmt = $db->prepare("SELECT * FROM courses WHERE id=?");
    $stmt->execute([$id]);
    json_response($stmt->fetch(), 201);
}

if ($m === 'PUT') {
    require_pin_unlock();
    $b  = get_json_body();
    $id = $b['id'] ?? '';
    if (!$id) json_error('id is required', 400);

    $sets = []; $vals = [];
    $map  = ['name'=>'name','category'=>'category','duration'=>'duration',
             'categoryId'=>'category_id','subcategoryId'=>'subcategory_id'];
    foreach ($map as $key => $col) {
        if (array_key_exists($key, $b)) { $sets[] = "$col=?"; $vals[] = $b[$key]; }
    }
    if (array_key_exists('baseFee', $b)) { $sets[] = 'base_fee=?'; $vals[] = (float)$b['baseFee']; }
    if ($sets) {
        $vals[] = $id;
        $db->prepare("UPDATE courses SET " . implode(',', $sets) . " WHERE id=?")->execute($vals);
    }

    // Replace all timelines atomically
    if (array_key_exists('timelines', $b)) {
        $db->prepare("DELETE FROM course_timelines WHERE course_id=?")->execute([$id]);
        foreach ($b['timelines'] as $t) {
            $db->prepare(
                "INSERT INTO course_timelines (id,course_id,label,duration_months,billing_mode,total_fee,year_fee,semester_fee)
                 VALUES (?,?,?,?,?,?,?,?)"
            )->execute([
                new_id(), $id,
                $t['label'] ?? '',
                (int)($t['durationMonths'] ?? 12),
                $t['billingMode'] ?? 'YEAR_WISE',
                (float)($t['totalFee'] ?? 0),
                isset($t['yearFee'])     ? (float)$t['yearFee']     : null,
                isset($t['semesterFee']) ? (float)$t['semesterFee'] : null,
            ]);
        }
    }

    activity_log($db, $user['id'], $user['role'], 'COURSE_UPDATED', 'Course', "Course $id updated");
    json_response(fetch_courses_with_timelines($db));
}

method_not_allowed();
