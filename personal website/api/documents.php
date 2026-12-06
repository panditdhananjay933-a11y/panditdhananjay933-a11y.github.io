<?php
/**
 * PUBLIC API — Documents & Orbital Cards
 * GET /api/documents.php          → public documents
 * GET /api/documents.php?orbit=1  → orbital data (cards + docs + certs)
 */
header('Access-Control-Allow-Origin: *');
header('Cache-Control: public, max-age=120');
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/security.php';

if (!empty($_GET['orbit'])) {
    // Collect everything meant for the orbital display
    $cards   = get_orbital_cards();
    $docs    = get_documents(true);
    $certs   = array_filter(get_certificates(), fn($c) => $c['in_orbit']);
    $profile = get_profile();

    $items = [];

    // Custom orbital cards from admin
    foreach ($cards as $c) {
        $items[] = [
            'id'          => 'oc-' . $c['id'],
            'type'        => $c['card_type'],
            'title'       => $c['title'],
            'subtitle'    => $c['subtitle'],
            'description' => $c['description'],
            'image'       => $c['image_path'] ? upload_url($c['image_path']) : null,
            'link'        => $c['link_url'],
            'action'      => $c['action_label'],
            'orbit'       => (int)$c['orbit_number'],
            'size'        => $c['card_size'],
        ];
    }

    // Document cards
    foreach ($docs as $d) {
        $items[] = [
            'id'       => 'doc-' . $d['id'],
            'type'     => 'document',
            'title'    => $d['title'],
            'subtitle' => ucfirst($d['category']),
            'description'=> $d['description'],
            'image'    => $d['thumbnail'] ? upload_url($d['thumbnail']) : null,
            'download' => upload_url($d['file_path']),
            'orbit'    => 3,
            'size'     => 'md',
        ];
    }

    // Certificate cards
    foreach ($certs as $c) {
        $items[] = [
            'id'       => 'cert-' . $c['id'],
            'type'     => 'certificate',
            'title'    => $c['title'],
            'subtitle' => $c['issuer'],
            'description'=> $c['description'],
            'image'    => $c['image_path'] ? upload_url($c['image_path']) : null,
            'verify'   => $c['credential_url'],
            'orbit'    => 2,
            'size'     => 'sm',
        ];
    }

    // Always add a profile card
    $items[] = [
        'id'       => 'profile-main',
        'type'     => 'profile',
        'title'    => $profile['full_name'] ?? 'Pandit Dhananjay',
        'subtitle' => $profile['title'] ?? '',
        'description'=> $profile['availability_text'] ?? '',
        'image'    => $profile['profile_photo'] ? upload_url($profile['profile_photo']) : null,
        'link'     => 'about.html',
        'orbit'    => 1,
        'size'     => 'lg',
    ];

    // Settings
    $settings = [
        'speed'    => (float)setting('orbital_speed', '0.3'),
        'direction'=> (int)setting('orbital_direction', '1'),
        'paused'   => (bool)(int)setting('orbital_paused', '0'),
    ];

    json_response(['cards' => $items, 'settings' => $settings]);
}

// Plain documents list
$docs = get_documents();
$out  = array_map(fn($d) => [
    'id'          => $d['id'],
    'title'       => $d['title'],
    'description' => $d['description'],
    'category'    => $d['category'],
    'download'    => upload_url($d['file_path']),
    'thumbnail'   => $d['thumbnail'] ? upload_url($d['thumbnail']) : null,
    'created_at'  => $d['created_at'],
], $docs);
json_response($out);
