<?php
/**
 * SHARED FUNCTIONS
 */
require_once __DIR__ . '/database.php';

// ── Get full public profile ───────────────────────────────────
function get_profile(): array {
    static $p = null;
    if ($p !== null) return $p;
    try {
        $p = db()->query('SELECT * FROM profile WHERE id = 1 LIMIT 1')->fetch();
        $p = $p ?: [];
    } catch (PDOException $e) { $p = []; }
    return $p;
}

// ── Get social links ─────────────────────────────────────────
function get_social_links(bool $activeOnly = true): array {
    try {
        $sql = 'SELECT * FROM social_links' . ($activeOnly ? ' WHERE is_active = 1' : '') . ' ORDER BY sort_order';
        return db()->query($sql)->fetchAll();
    } catch (PDOException $e) { return []; }
}

// ── Get published projects ────────────────────────────────────
function get_projects(bool $featuredOnly = false, int $limit = 50): array {
    try {
        $sql = 'SELECT * FROM projects WHERE is_published = 1';
        if ($featuredOnly) $sql .= ' AND is_featured = 1';
        $sql .= ' ORDER BY sort_order, created_at DESC LIMIT ' . (int)$limit;
        return db()->query($sql)->fetchAll();
    } catch (PDOException $e) { return []; }
}

// ── Get skills by category ────────────────────────────────────
function get_skills(): array {
    try {
        $rows = db()->query('SELECT * FROM skills WHERE is_active = 1 ORDER BY category, sort_order')->fetchAll();
        $grouped = [];
        foreach ($rows as $r) {
            $grouped[$r['category']][] = $r;
        }
        return $grouped;
    } catch (PDOException $e) { return []; }
}

// ── Get orbital cards ─────────────────────────────────────────
function get_orbital_cards(): array {
    try {
        return db()->query(
            'SELECT oc.*, p.full_name AS profile_name
             FROM orbital_cards oc
             LEFT JOIN profile p ON p.id = 1
             WHERE oc.is_active = 1 ORDER BY oc.orbit_number, oc.sort_order'
        )->fetchAll();
    } catch (PDOException $e) { return []; }
}

// ── Get public documents ──────────────────────────────────────
function get_documents(bool $inOrbitOnly = false): array {
    try {
        $sql = 'SELECT * FROM documents WHERE is_public = 1';
        if ($inOrbitOnly) $sql .= ' AND in_orbit = 1';
        $sql .= ' ORDER BY sort_order, created_at DESC';
        return db()->query($sql)->fetchAll();
    } catch (PDOException $e) { return []; }
}

// ── Get public certificates ───────────────────────────────────
function get_certificates(): array {
    try {
        return db()->query(
            'SELECT * FROM certificates WHERE is_public = 1 AND is_active = 1 ORDER BY sort_order, issue_date DESC'
        )->fetchAll();
    } catch (PDOException $e) { return []; }
}

// ── Get experience ────────────────────────────────────────────
function get_experience(): array {
    try {
        return db()->query('SELECT * FROM experience WHERE is_active = 1 ORDER BY sort_order, is_current DESC')->fetchAll();
    } catch (PDOException $e) { return []; }
}

// ── Get education ─────────────────────────────────────────────
function get_education(): array {
    try {
        return db()->query('SELECT * FROM education WHERE is_active = 1 ORDER BY sort_order')->fetchAll();
    } catch (PDOException $e) { return []; }
}

// ── Get blog posts ────────────────────────────────────────────
function get_blog_posts(string $status = 'published', int $limit = 20): array {
    try {
        $stmt = db()->prepare(
            'SELECT id, title, slug, excerpt, thumbnail, category, tags, read_time, published_at, status
             FROM blog_posts WHERE status = ? ORDER BY published_at DESC, created_at DESC LIMIT ?'
        );
        $stmt->execute([$status, $limit]);
        return $stmt->fetchAll();
    } catch (PDOException $e) { return []; }
}

// ── Get testimonials ──────────────────────────────────────────
function get_testimonials(): array {
    try {
        return db()->query('SELECT * FROM testimonials WHERE is_active = 1 ORDER BY sort_order')->fetchAll();
    } catch (PDOException $e) { return []; }
}

// ── Build upload URL from path ────────────────────────────────
function upload_url(string $path): string {
    $base = rtrim(setting('site_url', 'https://panditdhananjay.com.np'), '/');
    return $base . '/' . ltrim($path, '/');
}

// ── Slugify ───────────────────────────────────────────────────
function slugify(string $text): string {
    $text = mb_strtolower($text, 'UTF-8');
    $text = preg_replace('/[^\w\s-]/u', '', $text);
    $text = preg_replace('/[\s_-]+/', '-', $text);
    $text = trim($text, '-');
    return substr($text, 0, 200);
}

// ── Paginate ─────────────────────────────────────────────────
function paginate(int $total, int $perPage, int $current): array {
    $pages = max(1, (int)ceil($total / $perPage));
    return ['total' => $total, 'per_page' => $perPage, 'current' => $current, 'total_pages' => $pages];
}

// ── Relative upload path ─────────────────────────────────────
function upload_path(string $folder, string $filename): string {
    return 'uploads/' . trim($folder, '/') . '/' . $filename;
}
