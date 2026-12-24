<?php
/** GET/POST/PUT/DELETE — board CRUD */
require_once $_SERVER['DOCUMENT_ROOT'] . '/api/config/auth.php';

$user = require_auth('ADMIN');
$db   = get_db();
$m    = $_SERVER['REQUEST_METHOD'];

if ($m === 'GET') {
    $rows = $db->query("SELECT * FROM boards ORDER BY name")->fetchAll();
    json_response(array_map(fn($r) => row_bools($r, ['is_active']), $rows));
}

if ($m === 'POST') {
    $b = get_json_body();
    if (!($b['name']??'')) json_error('name is required', 400);
    if (!($b['code']??'')) json_error('code is required', 400);
    $id = new_id();
    $db->prepare(
        "INSERT INTO boards (id,name,code,state) VALUES (?,?,?,?)"
    )->execute([$id, $b['name'], $b['code'], $b['state']??null]);
    $stmt = $db->prepare("SELECT * FROM boards WHERE id=?");
    $stmt->execute([$id]);
    json_response(row_bools($stmt->fetch(), ['is_active']), 201);
}

if ($m === 'PUT') {
    $b = get_json_body(); $id = $b['id']??'';
    if (!$id) json_error('id is required', 400);
    $sets=[]; $vals=[];
    foreach (['name','code','state'] as $f)
        if (array_key_exists($f,$b)) { $sets[]="$f=?"; $vals[]=$b[$f]; }
    if (array_key_exists('isActive',$b)) { $sets[]='is_active=?'; $vals[]=$b['isActive']?1:0; }
    if ($sets) { $vals[]=$id; $db->prepare("UPDATE boards SET ".implode(',',$sets)." WHERE id=?")->execute($vals); }
    $stmt = $db->prepare("SELECT * FROM boards WHERE id=?");
    $stmt->execute([$id]);
    json_response(row_bools($stmt->fetch(), ['is_active']));
}

if ($m === 'DELETE') {
    $id = $_GET['id']??'';
    if (!$id) json_error('id is required', 400);
    $db->prepare("DELETE FROM boards WHERE id=?")->execute([$id]);
    json_response(['deleted' => true]);
}

method_not_allowed();
