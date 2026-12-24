<?php
/** GET/POST/PUT/DELETE — university CRUD */
require_once $_SERVER['DOCUMENT_ROOT'] . '/api/config/auth.php';

$user = require_auth('ADMIN');
$db   = get_db();
$m    = $_SERVER['REQUEST_METHOD'];

if ($m === 'GET') {
    $rows = $db->query("SELECT * FROM universities ORDER BY name")->fetchAll();
    json_response(array_map(fn($r) => row_bools($r, ['is_active']), $rows));
}

if ($m === 'POST') {
    $b = get_json_body();
    if (!($b['name']??'')) json_error('name is required', 400);
    if (!($b['code']??'')) json_error('code is required', 400);
    $id = new_id();
    $db->prepare(
        "INSERT INTO universities (id,name,code,location,city,state,phone,email,website)
         VALUES (?,?,?,?,?,?,?,?,?)"
    )->execute([
        $id, $b['name'], $b['code'],
        $b['location']??'', $b['city']??'', $b['state']??'',
        $b['phone']??null, $b['email']??null, $b['website']??null,
    ]);
    $stmt = $db->prepare("SELECT * FROM universities WHERE id=?");
    $stmt->execute([$id]);
    json_response(row_bools($stmt->fetch(), ['is_active']), 201);
}

if ($m === 'PUT') {
    $b = get_json_body(); $id = $b['id']??'';
    if (!$id) json_error('id is required', 400);
    $sets=[]; $vals=[];
    foreach (['name','code','location','city','state','phone','email','website'] as $f)
        if (array_key_exists($f,$b)) { $sets[]="$f=?"; $vals[]=$b[$f]; }
    if (array_key_exists('isActive',$b)) { $sets[]='is_active=?'; $vals[]=$b['isActive']?1:0; }
    if ($sets) { $vals[]=$id; $db->prepare("UPDATE universities SET ".implode(',',$sets)." WHERE id=?")->execute($vals); }
    $stmt = $db->prepare("SELECT * FROM universities WHERE id=?");
    $stmt->execute([$id]);
    json_response(row_bools($stmt->fetch(), ['is_active']));
}

if ($m === 'DELETE') {
    $id = $_GET['id']??'';
    if (!$id) json_error('id is required', 400);
    $db->prepare("DELETE FROM universities WHERE id=?")->execute([$id]);
    json_response(['deleted'=>true]);
}

method_not_allowed();
