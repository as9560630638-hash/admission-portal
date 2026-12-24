<?php
/** GET    — list categories with subcategories (no PIN)
 *  POST   — create category or subcategory (PIN required)
 *  PUT    — edit (PIN required)
 *  DELETE — delete with cascade unlink (PIN required) */
require_once $_SERVER['DOCUMENT_ROOT'] . '/api/config/auth.php';

$user = require_auth('ADMIN');
$db   = get_db();
$m    = $_SERVER['REQUEST_METHOD'];

// ── GET ───────────────────────────────────────────────────────────────────────
if ($m === 'GET') {
    $cats = $db->query(
        "SELECT id, name, description, is_active FROM course_categories ORDER BY name"
    )->fetchAll();
    foreach ($cats as &$c) {
        $c = row_bools($c, ['is_active']);
        $s = $db->prepare(
            "SELECT id, name, description, category_id, is_active FROM course_subcategories WHERE category_id = ? ORDER BY name"
        );
        $s->execute([$c['id']]);
        $subs = $s->fetchAll();
        $c['subcategories'] = array_map(fn($r) => row_bools($r, ['is_active']), $subs);
    }
    json_response($cats);
}

// ── POST ──────────────────────────────────────────────────────────────────────
if ($m === 'POST') {
    require_pin_unlock();
    $body        = get_json_body();
    $name        = trim($body['name'] ?? '');
    $description = $body['description'] ?? null;
    $parentId    = $body['parentId'] ?? $body['categoryId'] ?? null;
    $isSub       = !empty($body['subcategory']) || $parentId;

    if (!$name) json_error('name is required', 400);

    if ($isSub) {
        if (!$parentId) json_error('categoryId is required for subcategory', 400);
        $exists = $db->prepare("SELECT id FROM course_categories WHERE id = ?");
        $exists->execute([$parentId]);
        if (!$exists->fetch()) json_error('Parent category not found', 404);

        $id = new_id();
        $db->prepare(
            "INSERT INTO course_subcategories (id,name,description,category_id) VALUES (?,?,?,?)"
        )->execute([$id, $name, $description, $parentId]);
        $sub = $db->prepare("SELECT id,name,description,category_id,is_active FROM course_subcategories WHERE id=?");
        $sub->execute([$id]);
        json_response(row_bools($sub->fetch(), ['is_active']), 201);
    }

    $id = new_id();
    $db->prepare("INSERT INTO course_categories (id,name,description) VALUES (?,?,?)")
       ->execute([$id, $name, $description]);
    $cat = $db->prepare("SELECT id,name,description,is_active FROM course_categories WHERE id=?");
    $cat->execute([$id]);
    json_response(row_bools($cat->fetch(), ['is_active']), 201);
}

// ── PUT ───────────────────────────────────────────────────────────────────────
if ($m === 'PUT') {
    require_pin_unlock();
    $body = get_json_body();
    $id   = $body['id'] ?? '';
    $type = $body['type'] ?? 'category'; // 'category' | 'subcategory'
    if (!$id) json_error('id is required', 400);

    $sets = []; $vals = [];
    foreach (['name','description'] as $f) {
        if (array_key_exists($f, $body)) { $sets[] = "$f=?"; $vals[] = $body[$f]; }
    }
    if (array_key_exists('isActive', $body)) {
        $sets[] = 'is_active=?'; $vals[] = $body['isActive'] ? 1 : 0;
    }
    if (!$sets) json_error('Nothing to update', 400);
    $vals[] = $id;

    $table = $type === 'subcategory' ? 'course_subcategories' : 'course_categories';
    $db->prepare("UPDATE $table SET " . implode(',', $sets) . " WHERE id=?")->execute($vals);
    $row = $db->prepare("SELECT * FROM $table WHERE id=?")->execute([$id]) && null;
    $stmt = $db->prepare("SELECT * FROM $table WHERE id=?");
    $stmt->execute([$id]);
    json_response(row_bools($stmt->fetch(), ['is_active']));
}

// ── DELETE ────────────────────────────────────────────────────────────────────
if ($m === 'DELETE') {
    require_pin_unlock();
    $id   = $_GET['id']   ?? '';
    $type = $_GET['type'] ?? 'category';
    if (!$id) json_error('id is required', 400);

    if ($type === 'subcategory') {
        $db->prepare("UPDATE courses SET subcategory_id=NULL WHERE subcategory_id=?")->execute([$id]);
        $db->prepare("UPDATE discounts SET subcategory_id=NULL WHERE subcategory_id=?")->execute([$id]);
        $db->prepare("DELETE FROM course_subcategories WHERE id=?")->execute([$id]);
        json_response(['deleted' => true]);
    }

    // Category: cascade unlink courses, discounts, and subcategories
    $subs = $db->prepare("SELECT id FROM course_subcategories WHERE category_id=?");
    $subs->execute([$id]);
    foreach ($subs->fetchAll(PDO::FETCH_COLUMN) as $sid) {
        $db->prepare("UPDATE courses SET subcategory_id=NULL WHERE subcategory_id=?")->execute([$sid]);
        $db->prepare("UPDATE discounts SET subcategory_id=NULL WHERE subcategory_id=?")->execute([$sid]);
    }
    $db->prepare("UPDATE courses SET category_id=NULL, subcategory_id=NULL WHERE category_id=?")->execute([$id]);
    $db->prepare("UPDATE discounts SET category_id=NULL WHERE category_id=?")->execute([$id]);
    $db->prepare("DELETE FROM course_subcategories WHERE category_id=?")->execute([$id]);
    $db->prepare("DELETE FROM course_categories WHERE id=?")->execute([$id]);
    json_response(['deleted' => true]);
}

method_not_allowed();
