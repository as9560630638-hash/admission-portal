<?php
/** GET /api/admin/settings  — read (no PIN)
 *  PUT /api/admin/settings  — write (PIN required) */
require_once $_SERVER['DOCUMENT_ROOT'] . '/api/config/auth.php';

$BOOLS = ['fluctuating_fees_enabled','wallet_recharge_enabled',
          'multiple_fee_plans_enabled','next_year_auto_update_enabled'];

$user = require_auth('ADMIN');
$db   = get_db();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $row = $db->query("SELECT * FROM system_settings WHERE id='singleton'")->fetch();
    if (!$row) {
        $row = ['id'=>'singleton','fluctuating_fees_enabled'=>false,
                'wallet_recharge_enabled'=>true,'multiple_fee_plans_enabled'=>true,
                'next_year_auto_update_enabled'=>true,'secondary_pin_hash'=>null];
    }
    unset($row['secondary_pin_hash']); // never expose PIN hash
    json_response(row_bools($row, $BOOLS));
}

if ($_SERVER['REQUEST_METHOD'] === 'PUT') {
    require_pin_unlock();
    $body = get_json_body();
    unset($body['id'], $body['secondary_pin_hash']); // never allow overwrite via this endpoint

    $sets = [];
    $vals = [];
    $allowed = ['fluctuating_fees_enabled','wallet_recharge_enabled',
                'multiple_fee_plans_enabled','next_year_auto_update_enabled'];
    foreach ($allowed as $f) {
        if (array_key_exists($f, $body)) {
            $sets[] = "$f = ?";
            $vals[] = $body[$f] ? 1 : 0;
        }
    }
    if ($sets) {
        $db->prepare("UPDATE system_settings SET " . implode(', ', $sets) . " WHERE id='singleton'")
           ->execute($vals);
    }
    activity_log($db, $user['id'], $user['role'], 'SETTINGS_UPDATED', 'SystemSetting', 'System settings updated');
    $row = $db->query("SELECT * FROM system_settings WHERE id='singleton'")->fetch();
    unset($row['secondary_pin_hash']);
    json_response(row_bools($row, $BOOLS));
}

method_not_allowed();
