<?php
session_start();
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/security.php';

// Redirect if already logged in
if (is_admin_logged_in()) { header('Location: dashboard.php'); exit; }

// Redirect to setup if no admin exists
if (!admin_exists()) { header('Location: setup.php'); exit; }

$error   = '';
$expired = !empty($_GET['expired']);

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!csrf_verify()) { $error = 'Security token mismatch. Please try again.'; }
    else {
        $username = clean($_POST['username'] ?? '', 180);
        $password = $_POST['password'] ?? '';
        $result   = attempt_login($username, $password, $_SERVER['REMOTE_ADDR'] ?? '');
        if ($result['ok']) { header('Location: dashboard.php'); exit; }
        $error = $result['error'];
    }
}
?>
<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Admin Login — Pandit Dhananjay</title>
<meta name="robots" content="noindex, nofollow">
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800;900&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../css/style.css">
<link rel="stylesheet" href="css/admin.css">
</head>
<body style="min-height:100vh;display:flex;align-items:center;justify-content:center;padding:1.5rem;background:var(--bg-primary)">
<div class="aurora-bg" aria-hidden="true" style="position:fixed;inset:0;z-index:0"><div class="aurora-blob aurora-blob--1"></div><div class="aurora-blob aurora-blob--2"></div></div>

<div class="card card--glass" style="width:100%;max-width:400px;position:relative;z-index:1;padding:2.5rem">
  <div style="text-align:center;margin-bottom:2rem">
    <div class="nav-logo-mark" style="width:56px;height:56px;border-radius:14px;font-size:1.3rem;margin:0 auto var(--space-4)">PD</div>
    <h1 style="font-size:var(--text-2xl);margin-bottom:.5rem">Admin Login</h1>
    <p style="color:var(--text-muted);font-size:var(--text-sm)">Pandit Dhananjay Dashboard</p>
  </div>

  <?php if ($expired): ?>
    <div class="badge badge-orange" style="display:block;text-align:center;margin-bottom:1.2rem;padding:.6rem 1rem">Session expired. Please log in again.</div>
  <?php endif ?>
  <?php if ($error): ?>
    <div style="background:rgba(239,68,68,.1);border:1px solid rgba(239,68,68,.2);border-radius:var(--radius-md);padding:.7rem 1rem;font-size:var(--text-sm);color:#ef4444;margin-bottom:1.2rem"><?= e($error) ?></div>
  <?php endif ?>

  <form method="POST" novalidate>
    <?= csrf_field() ?>
    <div class="form-group" style="margin-bottom:1.2rem">
      <label class="form-label" for="username">Username or Email</label>
      <input class="form-control" id="username" name="username" type="text" autocomplete="username" required autofocus>
    </div>
    <div class="form-group" style="margin-bottom:1.5rem;position:relative">
      <label class="form-label" for="password">Password</label>
      <input class="form-control" id="password" name="password" type="password" autocomplete="current-password" required>
      <button type="button" onclick="togglePwd()" style="position:absolute;right:.8rem;bottom:.7rem;background:none;border:none;color:var(--text-muted);cursor:pointer;font-size:.9rem" aria-label="Show/hide password">👁</button>
    </div>
    <button type="submit" class="btn btn-primary w-full" style="font-size:1rem;padding:.85rem">Login to Dashboard</button>
  </form>

  <p style="text-align:center;font-size:var(--text-xs);color:var(--text-muted);margin-top:1.5rem">
    <a href="../index.html" style="color:var(--accent-primary)">← Back to Website</a>
  </p>
</div>

<script>
function togglePwd() {
  const p = document.getElementById('password');
  p.type = p.type === 'password' ? 'text' : 'password';
}
</script>
</body>
</html>
