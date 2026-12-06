<?php
/**
 * SECURITY HELPERS
 */

// ── CSRF ──────────────────────────────────────────────────────
function csrf_token(): string {
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

function csrf_verify(): bool {
    $token = $_POST['csrf_token'] ?? ($_SERVER['HTTP_X_CSRF_TOKEN'] ?? '');
    if (empty($token) || empty($_SESSION['csrf_token'])) return false;
    return hash_equals($_SESSION['csrf_token'], $token);
}

function csrf_field(): string {
    return '<input type="hidden" name="csrf_token" value="' . htmlspecialchars(csrf_token()) . '">';
}

function csrf_meta(): string {
    return '<meta name="csrf-token" content="' . htmlspecialchars(csrf_token()) . '">';
}

// ── Input sanitization ────────────────────────────────────────
function clean(string $input, int $maxLen = 500): string {
    $input = trim($input);
    $input = mb_substr($input, 0, $maxLen);
    return $input;
}

function e(string $str): string {
    return htmlspecialchars($str, ENT_QUOTES | ENT_HTML5, 'UTF-8');
}

// ── Rate limiting (file-based, works without Redis) ──────────
function rate_limit(string $key, int $maxAttempts = 5, int $windowSeconds = 300): bool {
    $dir  = sys_get_temp_dir() . '/pd_ratelimit';
    if (!is_dir($dir)) @mkdir($dir, 0700, true);
    $file = $dir . '/' . md5($key) . '.json';
    $now  = time();

    $data = ['count' => 0, 'window_start' => $now];
    if (file_exists($file)) {
        $raw  = @file_get_contents($file);
        $data = $raw ? json_decode($raw, true) : $data;
    }

    if ($now - $data['window_start'] > $windowSeconds) {
        $data = ['count' => 0, 'window_start' => $now];
    }

    $data['count']++;
    @file_put_contents($file, json_encode($data), LOCK_EX);

    return $data['count'] <= $maxAttempts;
}

// ── Secure file upload ────────────────────────────────────────
define('UPLOAD_MAX_BYTES', 8 * 1024 * 1024); // 8 MB

$ALLOWED_IMAGE_TYPES = ['image/jpeg','image/jpg','image/png','image/webp','image/gif'];
$ALLOWED_DOC_TYPES   = ['application/pdf'];
$ALLOWED_ALL_TYPES   = array_merge($ALLOWED_IMAGE_TYPES, $ALLOWED_DOC_TYPES);

function safe_upload(array $file, string $destDir, array $allowedMimes, int $maxBytes = UPLOAD_MAX_BYTES): array {
    if ($file['error'] !== UPLOAD_ERR_OK) {
        return ['ok' => false, 'error' => 'Upload error code: ' . $file['error']];
    }
    if ($file['size'] > $maxBytes) {
        return ['ok' => false, 'error' => 'File too large (max ' . round($maxBytes/1024/1024) . ' MB).'];
    }

    // MIME verification using finfo
    $finfo    = new finfo(FILEINFO_MIME_TYPE);
    $realMime = $finfo->file($file['tmp_name']);
    if (!in_array($realMime, $allowedMimes, true)) {
        return ['ok' => false, 'error' => 'File type not allowed: ' . $realMime];
    }

    // Build safe filename
    $ext      = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
    $filename = bin2hex(random_bytes(12)) . '.' . $ext;
    $destPath = rtrim($destDir, '/') . '/' . $filename;

    if (!is_dir($destDir)) @mkdir($destDir, 0755, true);
    if (!move_uploaded_file($file['tmp_name'], $destPath)) {
        return ['ok' => false, 'error' => 'Failed to save file.'];
    }

    return ['ok' => true, 'filename' => $filename, 'path' => $destPath, 'mime' => $realMime];
}

// ── XSS-safe HTML output ─────────────────────────────────────
function safe_html(string $html): string {
    // Very basic — for a full implementation use HTMLPurifier
    $allowed = '<p><br><strong><em><ul><ol><li><h1><h2><h3><h4><a><code><pre><blockquote>';
    return strip_tags($html, $allowed);
}

// ── JSON response helper ──────────────────────────────────────
function json_response(array $data, int $code = 200): void {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}
