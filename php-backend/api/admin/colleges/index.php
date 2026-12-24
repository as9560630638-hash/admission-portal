<?php
/** GET/POST/PUT/DELETE — college CRUD */
require_once $_SERVER['DOCUMENT_ROOT'] . '/api/config/auth.php';

$user = require_auth('ADMIN');
$db   = get_db();
$m    = $_SERVER['REQUEST_METHOD'];

if ($m === 'GET') {
    $rows = $db->query(
        "SELECT c.*, u.name AS university_name
         FROM colleges c LEFT JOIN universities u ON u.id=c.university_id ORDER BY c.name"
    )->fetchAll();
    json_response(array_map(fn($r) => row_bools($r, ['is_active']), $rows));
}

if ($m === 'POST') {
    $b = get_json_body();
    if (!($b['name']??'')) json_error('name is required', 400);
    if (!($b['code']??'')) json_error('code is required', 400);
    $id = new_id();
    $db->prepare(
        "INSERT INTO colleges (id,name,code,university_id,location,city,state,phone,email)
         VALUES (?,?,?,?,?,?,?,?,?)"
    )->execute([
        $id, $b['name'], $b['code'], $b['universityId']??null,
        $b['location']??'', $b['city']??'', $b['state']??'',
        $b['phone']??null, $b['email']??null,
    ]);
    $stmt = $db->prepare("SELECT * FROM colleges WHERE id=?");
    $stmt->execute([$id]);
    json_response(row_bools($stmt->fetch(), ['is_active']), 201);
}

if ($m === 'PUT') {
    $b=$b=get_json_body(); $id=$b['id']??'';
    if (!$id) json_error('id is required', 400);
    $sets=[]; $vals=[];
    foreach (['name','code','location','city','state','phone','email'] as $f)
        if (array_key_exists($f,$b)) { $sets[]="$f=?"; $vals[]=$b[$f]; }
    if (array_key_exists('universityId',$b)) { $sets[]='university_id=?'; $vals[]=$b['universityId']; }
    if (array_key_exists('isActive',$b))     { $sets[]='is_active=?';     $vals[]=$b['isActive']?1:0; }
    if ($sets) { $vals[]=$id; $db->prepare("UPDATE colleges SET ".implode(',',$sets)." WHERE id=?")->execute($vals); }
    $stmt=$db->prepare("SELECT * FROM colleges WHERE id=?"); $stmt->execute([$id]);
    json_response(row_bools($stmt->fetch(), ['is_active']));
}

if ($m === 'DELETE') {
    $id=$_GET['id']??''; if (!$id) json_error('id is required', 400);
    $db->prepare("DELETE FROM colleges WHERE id=?")->execute([$id]);
    json_response(['deleted'=>true]);
}

method_not_allowed();
