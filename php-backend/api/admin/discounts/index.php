<?php
/** GET   — list discounts (PIN required)
 *  POST  — create discount (PIN required)
 *  PATCH — toggle or edit discount (PIN required) */
require_once $_SERVER['DOCUMENT_ROOT'] . '/api/config/auth.php';

$user = require_auth('ADMIN');
$db   = get_db();
$m    = $_SERVER['REQUEST_METHOD'];

if ($m === 'GET') {
    require_pin_unlock();
    $rows = $db->query(
        "SELECT id, name, scope, type, value, is_active,
                category_id, subcategory_id, course_id, timeline_id
         FROM discounts ORDER BY name"
    )->fetchAll();
    json_response(array_map(fn($r) => array_merge(
        row_bools($r, ['is_active']), ['value' => (float)$r['value']]
    ), $rows));
}

if ($m === 'POST') {
    require_pin_unlock();
    $b = get_json_body();
    if (!($b['name'] ?? '')) json_error('name is required', 400);
    if (!isset($b['value']))  json_error('value is required', 400);

    $id = new_id();
    $db->prepare(
        "INSERT INTO discounts (id,name,scope,type,value,category_id,subcategory_id,course_id,timeline_id)
         VALUES (?,?,?,?,?,?,?,?,?)"
    )->execute([
        $id,
        trim($b['name']),
        $b['scope'] ?? 'GLOBAL',
        $b['type']  ?? 'FLAT',
        (float)$b['value'],
        $b['categoryId']    ?? null,
        $b['subcategoryId'] ?? null,
        $b['courseId']      ?? null,
        $b['timelineId']    ?? null,
    ]);

    $stmt = $db->prepare("SELECT * FROM discounts WHERE id=?");
    $stmt->execute([$id]);
    $row = $stmt->fetch();
    json_response(array_merge(row_bools($row, ['is_active']), ['value' => (float)$row['value']]), 201);
}

if ($m === 'PATCH') {
    require_pin_unlock();
    $b  = get_json_body();
    $id = $b['id'] ?? '';
    if (!$id) json_error('id is required', 400);

    $sets = []; $vals = [];
    if (array_key_exists('isActive', $b))   { $sets[] = 'is_active=?'; $vals[] = $b['isActive'] ? 1 : 0; }
    if (array_key_exists('name', $b))        { $sets[] = 'name=?';      $vals[] = trim($b['name']); }
    if (array_key_exists('scope', $b))       { $sets[] = 'scope=?';     $vals[] = $b['scope']; }
    if (array_key_exists('type', $b))        { $sets[] = 'type=?';      $vals[] = $b['type']; }
    if (array_key_exists('value', $b))       { $sets[] = 'value=?';     $vals[] = (float)$b['value']; }

    if (!$sets) json_error('Nothing to update', 400);
    $vals[] = $id;
    $db->prepare("UPDATE discounts SET " . implode(',', $sets) . " WHERE id=?")->execute($vals);

    $stmt = $db->prepare("SELECT * FROM discounts WHERE id=?");
    $stmt->execute([$id]);
    $row = $stmt->fetch();
    json_response(array_merge(row_bools($row, ['is_active']), ['value' => (float)$row['value']]));
}

method_not_allowed();
