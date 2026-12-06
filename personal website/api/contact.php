<?php
/**
 * PUBLIC API — Contact form submission
 * POST /api/contact.php
 */
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-CSRF-Token');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

require_once __DIR__ . '/../includes/database.php';
require_once __DIR__ . '/../includes/security.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['error' => 'Method not allowed'], 405);
}

$ip = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
if (!rate_limit('contact_' . $ip, 5, 600)) {
    json_response(['error' => 'Too many submissions. Please wait before trying again.'], 429);
}

$data = json_decode(file_get_contents('php://input'), true) ?: $_POST;

$name    = clean($data['name']    ?? '', 120);
$email   = clean($data['email']   ?? '', 180);
$subject = clean($data['subject'] ?? '', 255);
$project = clean($data['project'] ?? '', 100);
$budget  = clean($data['budget']  ?? '', 50);
$message = clean($data['message'] ?? '', 5000);

$errors = [];
if (strlen($name) < 2)                          $errors[] = 'Name is required.';
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) $errors[] = 'Valid email is required.';
if (strlen($message) < 10)                      $errors[] = 'Message must be at least 10 characters.';

if ($errors) json_response(['error' => implode(' ', $errors)], 422);

try {
    db()->prepare(
        'INSERT INTO contact_messages (name,email,subject,project,budget,message,ip_address)
         VALUES (?,?,?,?,?,?,?)'
    )->execute([$name, $email, $subject, $project, $budget, $message, $ip]);
    json_response(['success' => true, 'message' => 'Message received! I\'ll get back to you within 24-48 hours.']);
} catch (PDOException $e) {
    error_log('Contact insert error: ' . $e->getMessage());
    json_response(['error' => 'Could not save message. Please try emailing directly.'], 500);
}
