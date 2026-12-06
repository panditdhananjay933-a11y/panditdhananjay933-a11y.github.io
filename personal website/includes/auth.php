<?php
/**
 * AUTHENTICATION HELPERS
 * Sessions must be started before including this file.
 */
require_once __DIR__ . '/database.php';
require_once __DIR__ . '/security.php';

define('SESSION_LIFETIME', 3600 * 8); // 8 hours
define('LOGIN_LOCKOUT_ATTEMPTS', 5);
define('LOGIN_LOCKOUT_MINUTES', 15);

// ── Start session securely ────────────────────────────────────
function start_secure_session(): void {
    if (session_status() === PHP_SESSION_NONE) {
        session_set_cookie_params([
            'lifetime' => 0,
            'path'     => '/',
            'domain'   => '',
            'secure'   => isset($_SERVER['HTTPS']),
            'httponly' => true,
            'samesite' => 'Strict',
        ]);
        session_start();
    }
}

// ── Check if admin is logged in ───────────────────────────────
function is_admin_logged_in(): bool {
    start_secure_session();
    if (empty($_SESSION['admin_id']) || empty($_SESSION['admin_logged_in'])) return false;
    if (!empty($_SESSION['last_activity']) && (time() - $_SESSION['last_activity']) > SESSION_LIFETIME) {
        session_unset(); session_destroy(); return false;
    }
    $_SESSION['last_activity'] = time();
    return true;
}

// ── Require admin login (redirect if not) ────────────────────
function require_admin(): void {
    if (!is_admin_logged_in()) {
        header('Location: /admin/login.php?expired=1');
        exit;
    }
}

// ── Attempt login ─────────────────────────────────────────────
function attempt_login(string $usernameOrEmail, string $password, string $ip): array {
    // Rate limit by IP
    if (!rate_limit('login_' . $ip, LOGIN_LOCKOUT_ATTEMPTS, LOGIN_LOCKOUT_MINUTES * 60)) {
        return ['ok' => false, 'error' => 'Too many login attempts. Try again in ' . LOGIN_LOCKOUT_MINUTES . ' minutes.'];
    }

    try {
        $stmt = db()->prepare(
            'SELECT id, username, password_hash, login_attempts, locked_until
             FROM admins WHERE username = ? OR email = ? LIMIT 1'
        );
        $stmt->execute([$usernameOrEmail, $usernameOrEmail]);
        $admin = $stmt->fetch();
    } catch (PDOException $e) {
        error_log('Login DB error: ' . $e->getMessage());
        return ['ok' => false, 'error' => 'An error occurred. Please try again.'];
    }

    if (!$admin) {
        // Constant-time compare to prevent user enumeration
        password_verify('dummy', '$2y$12$dummyhashtopreventtimingoracle');
        return ['ok' => false, 'error' => 'Invalid credentials.'];
    }

    // Check lockout
    if (!empty($admin['locked_until']) && strtotime($admin['locked_until']) > time()) {
        return ['ok' => false, 'error' => 'Account temporarily locked. Try again later.'];
    }

    if (!password_verify($password, $admin['password_hash'])) {
        $newAttempts = (int)$admin['login_attempts'] + 1;
        $lockUntil   = null;
        if ($newAttempts >= LOGIN_LOCKOUT_ATTEMPTS) {
            $lockUntil = date('Y-m-d H:i:s', time() + LOGIN_LOCKOUT_MINUTES * 60);
        }
        db()->prepare('UPDATE admins SET login_attempts = ?, locked_until = ? WHERE id = ?')
             ->execute([$newAttempts, $lockUntil, $admin['id']]);
        return ['ok' => false, 'error' => 'Invalid credentials.'];
    }

    // Success
    db()->prepare('UPDATE admins SET login_attempts = 0, locked_until = NULL, last_login = NOW() WHERE id = ?')
         ->execute([$admin['id']]);

    start_secure_session();
    session_regenerate_id(true);
    $_SESSION['admin_id']      = $admin['id'];
    $_SESSION['admin_username']= $admin['username'];
    $_SESSION['admin_logged_in']= true;
    $_SESSION['last_activity'] = time();
    // Regenerate CSRF after login
    unset($_SESSION['csrf_token']);

    log_activity($admin['id'], 'login', 'Admin logged in', $ip);

    return ['ok' => true];
}

// ── Logout ────────────────────────────────────────────────────
function logout_admin(): void {
    start_secure_session();
    if (!empty($_SESSION['admin_id'])) {
        log_activity($_SESSION['admin_id'], 'logout', 'Admin logged out', $_SERVER['REMOTE_ADDR'] ?? '');
    }
    session_unset();
    session_destroy();
    setcookie(session_name(), '', time() - 3600, '/');
}

// ── Activity log ─────────────────────────────────────────────
function log_activity(int $adminId, string $action, string $details = '', string $ip = ''): void {
    try {
        db()->prepare('INSERT INTO activity_logs (admin_id, action, details, ip_address) VALUES (?,?,?,?)')
             ->execute([$adminId, $action, $details, $ip]);
    } catch (PDOException $e) {
        error_log('Activity log error: ' . $e->getMessage());
    }
}

// ── Setup: create first admin ─────────────────────────────────
function create_first_admin(string $username, string $email, string $password): array {
    try {
        $count = db()->query('SELECT COUNT(*) FROM admins')->fetchColumn();
        if ($count > 0) return ['ok' => false, 'error' => 'Admin already exists.'];
        if (strlen($password) < 8) return ['ok' => false, 'error' => 'Password must be at least 8 characters.'];
        $hash = password_hash($password, PASSWORD_BCRYPT, ['cost' => 12]);
        db()->prepare('INSERT INTO admins (username, email, password_hash) VALUES (?,?,?)')
             ->execute([$username, $email, $hash]);
        return ['ok' => true];
    } catch (PDOException $e) {
        return ['ok' => false, 'error' => 'Database error: ' . $e->getMessage()];
    }
}

// ── Admin exists check ────────────────────────────────────────
function admin_exists(): bool {
    try {
        return (int)db()->query('SELECT COUNT(*) FROM admins')->fetchColumn() > 0;
    } catch (PDOException $e) {
        return false;
    }
}
