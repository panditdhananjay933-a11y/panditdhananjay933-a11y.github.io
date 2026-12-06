<?php
/**
 * PUBLIC API — Skills
 */
header('Access-Control-Allow-Origin: *');
header('Cache-Control: public, max-age=300');
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/security.php';

$grouped = get_skills();
$out = [];
foreach ($grouped as $cat => $skills) {
    $out[] = [
        'category' => $cat,
        'label'    => ucwords(str_replace(['-','_'], ' ', $cat)),
        'skills'   => array_map(fn($s) => [
            'name'       => $s['name'],
            'level'      => $s['level'],
            'icon_class' => $s['icon_class'],
            'icon_url'   => $s['icon_url'] ? upload_url($s['icon_url']) : null,
        ], $skills),
    ];
}
json_response($out);
