<?php
/**
 * PUBLIC API — Projects
 * GET /api/projects.php             → all published
 * GET /api/projects.php?featured=1  → featured only
 * GET /api/projects.php?slug=xxx    → single project
 */
header('Access-Control-Allow-Origin: *');
header('Cache-Control: public, max-age=120');

require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/security.php';

// Single project by slug
if (!empty($_GET['slug'])) {
    $slug = clean($_GET['slug'], 220);
    try {
        $stmt = db()->prepare('SELECT * FROM projects WHERE slug = ? AND is_published = 1 LIMIT 1');
        $stmt->execute([$slug]);
        $p = $stmt->fetch();
        if (!$p) json_response(['error' => 'Not found'], 404);

        // Get images
        $imgs = db()->prepare('SELECT file_path, alt_text FROM project_images WHERE project_id = ? ORDER BY sort_order');
        $imgs->execute([$p['id']]);
        $p['images'] = array_map(fn($i) => upload_url($i['file_path']), $imgs->fetchAll());
        $p['tech_stack'] = $p['tech_stack'] ? array_map('trim', explode(',', $p['tech_stack'])) : [];
        $p['tags']       = $p['tags']       ? array_map('trim', explode(',', $p['tags']))       : [];
        if ($p['thumbnail']) $p['thumbnail'] = upload_url($p['thumbnail']);

        json_response($p);
    } catch (PDOException $e) { json_response(['error' => 'Error'], 500); }
}

$featured = !empty($_GET['featured']);
$projects = get_projects($featured);

$out = array_map(function($p) {
    return [
        'id'          => $p['id'],
        'title'       => $p['title'],
        'subtitle'    => $p['subtitle'],
        'slug'        => $p['slug'],
        'short_desc'  => $p['short_desc'],
        'thumbnail'   => $p['thumbnail'] ? upload_url($p['thumbnail']) : null,
        'category'    => $p['category'],
        'tech_stack'  => $p['tech_stack'] ? array_map('trim', explode(',', $p['tech_stack'])) : [],
        'tags'        => $p['tags']       ? array_map('trim', explode(',', $p['tags']))       : [],
        'github_url'  => $p['github_url'],
        'live_url'    => $p['live_url'],
        'status'      => $p['status'],
        'is_featured' => (bool)$p['is_featured'],
        'year'        => $p['year'],
        'in_orbit'    => (bool)$p['in_orbit'],
    ];
}, $projects);

json_response($out);
