<?php
/**
 * Database connection — edit DB_* constants before deploying.
 * On cPanel: use cPanel > MySQL Databases to create the DB and user.
 */

define('DB_HOST', 'localhost');
define('DB_NAME', 'admissions_portal');
define('DB_USER', 'root');
define('DB_PASS', '');               // XAMPP default; change for cPanel
define('DB_CHARSET', 'utf8mb4');

function get_db(): PDO {
    static $pdo = null;
    if ($pdo !== null) return $pdo;

    $dsn = sprintf(
        'mysql:host=%s;dbname=%s;charset=%s',
        DB_HOST, DB_NAME, DB_CHARSET
    );
    $pdo = new PDO($dsn, DB_USER, DB_PASS, [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ]);
    return $pdo;
}
