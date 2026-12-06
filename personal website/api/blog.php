<?php
/**
 * PUBLIC API — Blog posts
 * GET /api/blog.php           → all published posts
 * GET /api/blog.php?slug=xxx  → single post
 */
header('Access-Control-Allow-Origin: *');
header('Cache-Control: public, max-age=120');
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/security.php';

if (!empty($_GET['slug'])) {
    $slug = clean($_GET['slug'], 280);
    try {
        $stmt = db()->prepare('SELECT * FROM blog_posts WHERE slug=? AND status=\'published\' LIMIT 1');
        $stmt->execute([$slug]);
        $post = $stmt->fetch();
        if (!$post) json_response(['error' => 'Not found'], 404);
        if ($post['thumbnail']) $post['thumbnail'] = upload_url($post['thumbnail']);
        $post['tags'] = $post['tags'] ? array_map('trim', explode(',', $post['tags'])) : [];
        json_response($post);
    } catch (\PDOException $e) { json_response(['error' => 'Error'], 500); }
}

$posts = get_blog_posts('published', 20);
$out = array_map(fn($p) => [
    'id'           => $p['id'],
    'title'        => $p['title'],
    'slug'         => $p['slug'],
    'excerpt'      => $p['excerpt'],
    'thumbnail'    => $p['thumbnail'] ? upload_url($p['thumbnail']) : null,
    'category'     => $p['category'],
    'tags'         => $p['tags'] ? array_map('trim', explode(',', $p['tags'])) : [],
    'read_time'    => $p['read_time'],
    'published_at' => $p['published_at'],
    'status'       => $p['status'],
], $posts);

json_response($out);
