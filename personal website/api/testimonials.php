<?php
/**
 * PUBLIC API — Testimonials
 */
header('Access-Control-Allow-Origin: *');
header('Cache-Control: public, max-age=300');
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/security.php';

$testimonials = get_testimonials();
$out = array_map(fn($t) => [
    'id'             => $t['id'],
    'name'           => $t['name'],
    'role'           => $t['role'],
    'company'        => $t['company'],
    'initials'       => $t['initials'] ?: strtoupper(substr($t['name'],0,1)),
    'photo'          => $t['photo'] ? upload_url($t['photo']) : null,
    'feedback'       => $t['feedback'],
    'project'        => $t['project'],
    'is_placeholder' => (bool)$t['is_placeholder'],
], $testimonials);

json_response($out);
