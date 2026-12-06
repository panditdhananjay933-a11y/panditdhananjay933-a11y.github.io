<?php
/**
 * PUBLIC API — Profile
 * GET /api/profile.php
 */
header('Access-Control-Allow-Origin: *');
header('Cache-Control: public, max-age=300');

require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/security.php';

$profile = get_profile();
$social  = get_social_links();

// Strip sensitive fields
unset($profile['id']);

$out = [
    'name'          => $profile['full_name']       ?? 'Pandit Dhananjay',
    'nickname'      => $profile['nickname']         ?? '',
    'title'         => $profile['title']            ?? '',
    'tagline'       => $profile['tagline']          ?? '',
    'about'         => $profile['about_short']      ?? '',
    'location'      => $profile['location']         ?? '',
    'email'         => $profile['email']            ?? '',
    'website'       => $profile['website']          ?? '',
    'profile_photo' => $profile['profile_photo'] ? upload_url($profile['profile_photo']) : null,
    'cover_photo'   => $profile['cover_photo']   ? upload_url($profile['cover_photo'])   : null,
    'resume'        => $profile['resume_file']   ? upload_url($profile['resume_file'])   : null,
    'availability'  => $profile['availability']     ?? 'open',
    'availability_text' => $profile['availability_text'] ?? 'Open to opportunities',
    'current_focus' => $profile['current_focus']    ?? '',
    'philosophy'    => $profile['philosophy']       ?? '',
    'social'        => array_map(fn($s) => ['platform'=>$s['platform'],'url'=>$s['url'],'label'=>$s['label'],'icon'=>$s['icon_class']], $social),
];

json_response($out);
