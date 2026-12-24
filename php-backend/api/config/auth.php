<?php
/**
 * Core auth helpers shared by every endpoint.
 * Include this file at the top of every index.php:
 *   require_once $_SERVER['DOCUMENT_ROOT'] . '/api/config/auth.php';
 */

require_once __DIR__ . '/db.php';

// ─── Session ──────────────────────────────────────────────────────────────────

function boot(): void {
    if (session_status() === PHP_SESSION_ACTIVE) return;

    $secure = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
           || ($_SERVER['SERVER_PORT'] ?? 80) == 443;

    session_set_cookie_params([
        'lifetime' => 86400,   // 24 h
        'path'     => '/',
        'secure'   => $secure,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_name('ap_session');
    session_start();
}

function get_session_user(): ?array {
    boot();
    return $_SESSION['user'] ?? null;
}

/** Require an authenticated session; optionally restrict to given roles. */
function require_auth(string ...$roles): array {
    $user = get_session_user();
    if (!$user) {
        json_error('Unauthorized', 401);
    }
    if (!empty($roles) && !in_array($user['role'], $roles, true)) {
        json_error('Forbidden', 403);
    }
    return $user;
}

/** Require admin + a valid PIN unlock in this session (within 30 min). */
function require_pin_unlock(): void {
    boot();
    $at = $_SESSION['pin_unlocked_at'] ?? 0;
    if ((time() - (int)$at) > 1800) {
        json_error('PIN_REQUIRED', 403);
    }
}

// ─── Response helpers ─────────────────────────────────────────────────────────

function json_response(mixed $data, int $status = 200): never {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function json_error(string $message, int $status = 400): never {
    json_response(['error' => $message], $status);
}

function get_json_body(): array {
    $raw = file_get_contents('php://input');
    if (!$raw) return [];
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

function method_not_allowed(): never {
    json_error('Method not allowed', 405);
}

// ─── UUID v4 ──────────────────────────────────────────────────────────────────

function new_id(): string {
    $b = random_bytes(16);
    $b[6] = chr(ord($b[6]) & 0x0f | 0x40);
    $b[8] = chr(ord($b[8]) & 0x3f | 0x80);
    return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($b), 4));
}

// ─── Multi-center helper (manager) ───────────────────────────────────────────

function manager_center_ids(PDO $db, string $manager_id): array {
    $s1 = $db->prepare('SELECT id FROM computer_centers WHERE manager_id = ?');
    $s1->execute([$manager_id]);
    $ids = $s1->fetchAll(PDO::FETCH_COLUMN);

    $s2 = $db->prepare('SELECT center_id FROM users WHERE id = ?');
    $s2->execute([$manager_id]);
    $cid = $s2->fetchColumn();
    if ($cid) $ids[] = $cid;

    return array_values(array_unique(array_filter($ids)));
}

// ─── Activity log ─────────────────────────────────────────────────────────────

function activity_log(
    PDO $db, string $actor_id, string $role,
    string $action, string $entity_type = '', string $details = ''
): void {
    $db->prepare(
        'INSERT INTO activity_logs (id,actor_id,role,action,entity_type,details,created_at)
         VALUES (?,?,?,?,?,?,NOW())'
    )->execute([new_id(), $actor_id, $role, $action, $entity_type, $details]);
}

// ─── Dashboard path ───────────────────────────────────────────────────────────

function dashboard_path(string $role): string {
    return match ($role) {
        'ADMIN'       => '/admin',
        'MANAGER'     => '/manager',
        'ACCOUNTANT'  => '/accountant',
        'CENTER'      => '/center',
        'COORDINATOR' => '/coordinator',
        default       => '/',
    };
}

// ─── Application number ───────────────────────────────────────────────────────

function next_application_no(PDO $db): string {
    $count = (int)$db->query('SELECT COUNT(*) FROM student_admissions')->fetchColumn();
    return 'AP' . date('Y') . str_pad($count + 1, 4, '0', STR_PAD_LEFT);
}

// ─── Brute-force helpers (session-scoped, per admin user) ────────────────────

define('PIN_MAX_ATTEMPTS', 5);
define('PIN_LOCKOUT_SECS', 15 * 60);

function check_pin_rate_limit(): void {
    boot();
    $locked = (int)($_SESSION['pin_locked_until'] ?? 0);
    if ($locked > time()) {
        $mins = (int)ceil(($locked - time()) / 60);
        json_error("Too many failed attempts. Try again in {$mins} minute(s).", 429);
    }
}

function record_pin_failure(): int {
    boot();
    $_SESSION['pin_attempts'] = (int)($_SESSION['pin_attempts'] ?? 0) + 1;
    if ($_SESSION['pin_attempts'] >= PIN_MAX_ATTEMPTS) {
        $_SESSION['pin_locked_until'] = time() + PIN_LOCKOUT_SECS;
    }
    return max(0, PIN_MAX_ATTEMPTS - $_SESSION['pin_attempts']);
}

function clear_pin_attempts(): void {
    boot();
    unset($_SESSION['pin_attempts'], $_SESSION['pin_locked_until']);
}

// ─── Bool cast (MySQL returns '0'/'1') ────────────────────────────────────────

function row_bools(array $row, array $fields): array {
    foreach ($fields as $f) {
        if (array_key_exists($f, $row)) $row[$f] = (bool)(int)$row[$f];
    }
    return $row;
}
