<?php
/** GET — active courses visible to coordinator */
require_once $_SERVER['DOCUMENT_ROOT'] . '/api/config/auth.php';

$user = require_auth('COORDINATOR');
$db   = get_db();
if ($_SERVER['REQUEST_METHOD'] !== 'GET') method_not_allowed();

$rows = $db->query(
    "SELECT co.id, co.name, co.code, co.duration_months, co.total_fee, co.is_active,
            cat.name AS category_name, sub.name AS subcategory_name
     FROM courses co
     LEFT JOIN course_categories    cat ON cat.id = co.category_id
     LEFT JOIN course_subcategories sub ON sub.id = co.subcategory_id
     WHERE co.is_active = 1
     ORDER BY co.name"
)->fetchAll();

foreach ($rows as &$r) {
    $r['courseCategory']    = $r['category_name']    ? ['name' => $r['category_name']]    : null;
    $r['courseSubcategory'] = $r['subcategory_name'] ? ['name' => $r['subcategory_name']] : null;
    $r['totalFee']          = (float)$r['total_fee'];
    unset($r['category_name'], $r['subcategory_name'], $r['total_fee']);
    $r = row_bools($r, ['is_active']);
}

json_response($rows);
