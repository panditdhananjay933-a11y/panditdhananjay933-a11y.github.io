<?php
/**
 * ADMIN SHARED HEADER / SIDEBAR
 */
if (!defined('IN_ADMIN')) define('IN_ADMIN', true);
// database.php & security.php are already loaded via auth.php on every admin page
$adminUser = $_SESSION['admin_username'] ?? 'Admin';
$pageTitle = $pageTitle ?? 'Dashboard';
$activeNav = $activeNav ?? 'dashboard';

// Count unread messages for badge
$unreadCount = 0;
try {
    $unreadCount = (int)\db()->query('SELECT COUNT(*) FROM contact_messages WHERE is_read=0 AND is_archived=0')->fetchColumn();
} catch (Exception $e) {}
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<title><?= e($pageTitle) ?> — Admin | Pandit Dhananjay</title>
<meta name="robots" content="noindex,nofollow">
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800;900&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<script src="https://unpkg.com/@phosphor-icons/web@2.1.1/src/index.js" defer></script>
<link rel="stylesheet" href="/css/style.css">
<link rel="stylesheet" href="/admin/css/admin.css">
<?= csrf_meta() ?>
</head>
<body>
<div class="admin-wrapper">

<!-- ── Sidebar ───────────────────────────────────────── -->
<aside class="admin-sidebar" id="admin-sidebar">
  <div class="sidebar-brand">
    <div class="sidebar-logo">PD</div>
    <div>
      <div class="sidebar-brand-name">Pandit Dhananjay</div>
      <div class="sidebar-brand-sub">Admin Dashboard</div>
    </div>
  </div>

  <nav class="sidebar-nav">
    <div class="nav-section-label">Main</div>
    <a href="/admin/dashboard.php" class="sidebar-link <?= $activeNav==='dashboard'?'active':'' ?>"><i class="ph ph-squares-four"></i> Dashboard</a>
    <a href="/admin/profile.php"   class="sidebar-link <?= $activeNav==='profile'  ?'active':'' ?>"><i class="ph ph-user-circle"></i> Profile</a>
    <a href="/admin/media.php"     class="sidebar-link <?= $activeNav==='media'    ?'active':'' ?>"><i class="ph ph-images"></i> Media Library</a>

    <div class="nav-section-label" style="margin-top:8px">Content</div>
    <a href="/admin/projects.php"     class="sidebar-link <?= $activeNav==='projects'    ?'active':'' ?>"><i class="ph ph-folder-open"></i> Projects</a>
    <a href="/admin/skills.php"       class="sidebar-link <?= $activeNav==='skills'      ?'active':'' ?>"><i class="ph ph-lightning"></i> Skills</a>
    <a href="/admin/services.php"     class="sidebar-link <?= $activeNav==='services'    ?'active':'' ?>"><i class="ph ph-briefcase"></i> Services</a>
    <a href="/admin/experience.php"   class="sidebar-link <?= $activeNav==='experience'  ?'active':'' ?>"><i class="ph ph-clock-clockwise"></i> Experience</a>
    <a href="/admin/education.php"    class="sidebar-link <?= $activeNav==='education'   ?'active':'' ?>"><i class="ph ph-graduation-cap"></i> Education</a>
    <a href="/admin/certificates.php" class="sidebar-link <?= $activeNav==='certificates'?'active':'' ?>"><i class="ph ph-seal-check"></i> Certificates</a>
    <a href="/admin/documents.php"    class="sidebar-link <?= $activeNav==='documents'   ?'active':'' ?>"><i class="ph ph-files"></i> Documents</a>
    <a href="/admin/orbital.php"      class="sidebar-link <?= $activeNav==='orbital'     ?'active':'' ?>"><i class="ph ph-planet"></i> Orbital Cards</a>

    <div class="nav-section-label" style="margin-top:8px">Publishing</div>
    <a href="/admin/blog.php"         class="sidebar-link <?= $activeNav==='blog'        ?'active':'' ?>"><i class="ph ph-article"></i> Blog</a>
    <a href="/admin/testimonials.php" class="sidebar-link <?= $activeNav==='testimonials'?'active':'' ?>"><i class="ph ph-chat-centered-dots"></i> Testimonials</a>
    <a href="/admin/gallery.php"      class="sidebar-link <?= $activeNav==='gallery'     ?'active':'' ?>"><i class="ph ph-camera"></i> Gallery</a>

    <div class="nav-section-label" style="margin-top:8px">Communication</div>
    <a href="/admin/messages.php" class="sidebar-link <?= $activeNav==='messages'?'active':'' ?>">
      <i class="ph ph-envelope"></i> Messages
      <?php if ($unreadCount > 0): ?><span class="sidebar-badge"><?= $unreadCount ?></span><?php endif ?>
    </a>

    <div class="nav-section-label" style="margin-top:8px">Configuration</div>
    <a href="/admin/appearance.php" class="sidebar-link <?= $activeNav==='appearance'?'active':'' ?>"><i class="ph ph-paint-brush"></i> Appearance</a>
    <a href="/admin/seo.php"        class="sidebar-link <?= $activeNav==='seo'       ?'active':'' ?>"><i class="ph ph-magnifying-glass"></i> SEO</a>
    <a href="/admin/settings.php"   class="sidebar-link <?= $activeNav==='settings'  ?'active':'' ?>"><i class="ph ph-gear"></i> Settings</a>
  </nav>

  <div class="sidebar-footer">
    <a href="/index.html" target="_blank" class="sidebar-link"><i class="ph ph-arrow-square-out"></i> View Website</a>
    <a href="/admin/logout.php" class="sidebar-link" style="color:var(--admin-red)"><i class="ph ph-sign-out"></i> Logout</a>
  </div>
</aside>

<!-- ── Main ──────────────────────────────────────────── -->
<div class="admin-main">
  <header class="admin-topbar">
    <div style="display:flex;align-items:center;gap:12px">
      <button class="topbar-btn" id="sidebar-toggle" aria-label="Toggle sidebar" onclick="document.getElementById('admin-sidebar').classList.toggle('open')">
        <i class="ph ph-list"></i>
      </button>
      <h1 class="topbar-title"><?= e($pageTitle) ?></h1>
    </div>
    <div class="topbar-right">
      <a href="/admin/messages.php" class="topbar-btn" title="Messages" style="position:relative">
        <i class="ph ph-envelope"></i>
        <?php if ($unreadCount > 0): ?><span style="position:absolute;top:4px;right:4px;width:8px;height:8px;background:var(--admin-red);border-radius:50%"></span><?php endif ?>
      </a>
      <div class="topbar-user">
        <div class="user-avatar"><?= strtoupper(substr($adminUser,0,1)) ?></div>
        <span><?= e($adminUser) ?></span>
      </div>
    </div>
  </header>
  <div class="admin-content">
