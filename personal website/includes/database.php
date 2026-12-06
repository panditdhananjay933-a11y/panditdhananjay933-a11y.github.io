<?php
/**
 * DATABASE CONNECTION
 * Edit the constants below to match your hosting MySQL credentials.
 * NEVER commit real credentials to a public repository.
 */

define('DB_HOST',    getenv('DB_HOST')    ?: 'localhost');
define('DB_NAME',    getenv('DB_NAME')    ?: 'panditdhananjay');
define('DB_USER',    getenv('DB_USER')    ?: 'root');
define('DB_PASS',    getenv('DB_PASS')    ?: '');
define('DB_CHARSET', 'utf8mb4');

// ── Singleton PDO connection ──────────────────────────────────
function db(): PDO {
    static $pdo = null;
    if ($pdo !== null) return $pdo;

    $dsn = sprintf(
        'mysql:host=%s;dbname=%s;charset=%s',
        DB_HOST, DB_NAME, DB_CHARSET
    );
    try {
        $pdo = new PDO($dsn, DB_USER, DB_PASS, [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ]);
    } catch (PDOException $e) {
        // Log the error — never expose credentials or SQL details publicly
        error_log('DB connection error: ' . $e->getMessage());
        // Return JSON error for API calls, HTML error for pages
        if (isset($_SERVER['HTTP_ACCEPT']) && strpos($_SERVER['HTTP_ACCEPT'], 'application/json') !== false) {
            http_response_code(503);
            header('Content-Type: application/json');
            echo json_encode(['error' => 'Service temporarily unavailable.']);
        } else {
            http_response_code(503);
            echo '<!DOCTYPE html><html><body style="font-family:sans-serif;padding:40px;background:#0a0d1a;color:#94a3c4"><h1>Service temporarily unavailable</h1><p>The database is not reachable. Please try again shortly.</p></body></html>';
        }
        exit;
    }
    return $pdo;
}

// ── Helper: fetch site setting ────────────────────────────────
function setting(string $key, string $default = ''): string {
    static $cache = [];
    if (isset($cache[$key])) return $cache[$key];
    try {
        $stmt = db()->prepare('SELECT setting_value FROM site_settings WHERE setting_key = ? LIMIT 1');
        $stmt->execute([$key]);
        $val = $stmt->fetchColumn();
        $cache[$key] = $val !== false ? $val : $default;
    } catch (PDOException $e) {
        $cache[$key] = $default;
    }
    return $cache[$key];
}
