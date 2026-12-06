<?php
/**
 * PUBLIC API — Experience, Education, Certificates, Learning
 * GET /api/experience.php?type=experience|education|certificates|learning
 */
header('Access-Control-Allow-Origin: *');
header('Cache-Control: public, max-age=300');
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/security.php';

$type = clean($_GET['type'] ?? 'experience', 20);

switch ($type) {
    case 'education':
        json_response(get_education());
        break;
    case 'certificates':
        $certs = get_certificates();
        json_response(array_map(fn($c) => [
            'id'             => $c['id'],
            'title'          => $c['title'],
            'issuer'         => $c['issuer'],
            'issue_date'     => $c['issue_date'],
            'credential_url' => $c['credential_url'],
            'image'          => $c['image_path'] ? upload_url($c['image_path']) : null,
            'description'    => $c['description'],
        ], $certs));
        break;
    default:
        $exp = get_experience();
        json_response($exp);
}
