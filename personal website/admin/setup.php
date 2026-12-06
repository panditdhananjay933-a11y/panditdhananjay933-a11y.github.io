<?php
/**
 * ADMIN SETUP — Run once to create the first administrator.
 * DELETE or RENAME this file after setup is complete.
 */
session_start();
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/security.php';

$error = $success = '';

// Block if admin already exists
if (admin_exists()) {
    header('Location: /admin/login.php');
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = clean($_POST['username'] ?? '', 80);
    $email    = clean($_POST['email']    ?? '', 180);
    $password = $_POST['password']       ?? '';
    $confirm  = $_POST['confirm']        ?? '';

    if ($password !== $confirm) {
        $error = 'Passwords do not match.';
    } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $error = 'Invalid email address.';
    } else {
        $result = create_first_admin($username, $email, $password);
        if ($result['ok']) {
            $success = 'Administrator created. You can now log in. <strong>Delete this setup.php file now.</strong>';
        } else {
            $error = $result['error'];
        }
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Admin Setup — Pandit Dhananjay</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:'Inter',sans-serif;background:#05070f;color:#f0f4ff;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:1.5rem}
.card{background:#0a0d1a;border:1px solid rgba(129,140,248,.2);border-radius:16px;padding:2.5rem;width:100%;max-width:420px}
h1{font-size:1.5rem;margin-bottom:.5rem;background:linear-gradient(135deg,#818cf8,#06b6d4);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}
p.sub{color:#94a3c4;font-size:.85rem;margin-bottom:1.5rem}
.field{margin-bottom:1.2rem}
label{display:block;font-size:.8rem;font-weight:600;margin-bottom:.4rem;color:#94a3c4;text-transform:uppercase;letter-spacing:.06em}
input{width:100%;padding:.7rem 1rem;background:#0f1428;border:1px solid rgba(129,140,248,.2);border-radius:8px;color:#f0f4ff;font-size:.9rem;outline:none}
input:focus{border-color:#818cf8;box-shadow:0 0 0 3px rgba(129,140,248,.12)}
button{width:100%;padding:.8rem;background:linear-gradient(135deg,#6d28d9,#4f46e5);border:none;border-radius:8px;color:#fff;font-size:1rem;font-weight:700;cursor:pointer;margin-top:.5rem}
.error{color:#ef4444;background:rgba(239,68,68,.1);border:1px solid rgba(239,68,68,.2);border-radius:8px;padding:.7rem 1rem;font-size:.85rem;margin-bottom:1rem}
.success{color:#10b981;background:rgba(16,185,129,.1);border:1px solid rgba(16,185,129,.2);border-radius:8px;padding:.7rem 1rem;font-size:.85rem;margin-bottom:1rem}
.warn{color:#f59e0b;background:rgba(245,158,11,.08);border:1px solid rgba(245,158,11,.2);border-radius:8px;padding:.7rem 1rem;font-size:.82rem;margin-top:1rem}
</style>
</head>
<body>
<div class="card">
  <h1>Admin Setup</h1>
  <p class="sub">Create the first administrator account. Delete this file after setup.</p>
  <?php if ($error):   ?><div class="error"><?= e($error) ?></div><?php endif ?>
  <?php if ($success): ?><div class="success"><?= $success ?> <a href="login.php" style="color:#818cf8">Login now →</a></div><?php endif ?>
  <?php if (!$success): ?>
  <form method="POST">
    <div class="field"><label>Username</label><input type="text" name="username" required autocomplete="off"></div>
    <div class="field"><label>Email</label><input type="email" name="email" required autocomplete="email"></div>
    <div class="field"><label>Password (min 8 characters)</label><input type="password" name="password" required minlength="8"></div>
    <div class="field"><label>Confirm Password</label><input type="password" name="confirm" required></div>
    <button type="submit">Create Admin Account</button>
  </form>
  <div class="warn">⚠ Delete or rename <code>setup.php</code> immediately after creating your account.</div>
  <?php endif ?>
</div>
</body>
</html>
