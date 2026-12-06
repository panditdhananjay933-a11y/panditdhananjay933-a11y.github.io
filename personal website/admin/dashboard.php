<?php
session_start();
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/security.php';
require_admin();

$pageTitle = 'Dashboard';
$activeNav = 'dashboard';

// Collect stats
function countTable(string $table, string $where = ''): int {
    try { return (int)\db()->query("SELECT COUNT(*) FROM `$table`" . ($where ? " WHERE $where" : ''))->fetchColumn(); }
    catch (\PDOException $e) { return 0; }
}

$stats = [
    'projects'     => countTable('projects', 'is_published=1'),
    'blog_posts'   => countTable('blog_posts', "status='published'"),
    'certificates' => countTable('certificates', 'is_active=1'),
    'documents'    => countTable('documents', 'is_public=1'),
    'messages'     => countTable('contact_messages', 'is_archived=0'),
    'unread'       => countTable('contact_messages', 'is_read=0 AND is_archived=0'),
    'skills'       => countTable('skills', 'is_active=1'),
    'orbital_cards'=> countTable('orbital_cards', 'is_active=1'),
];

// Recent activity logs
$logs = [];
try { $logs = \db()->query('SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 8')->fetchAll(); }
catch (\PDOException $e) {}

// Recent messages
$messages = [];
try { $messages = \db()->query('SELECT * FROM contact_messages WHERE is_archived=0 ORDER BY created_at DESC LIMIT 5')->fetchAll(); }
catch (\PDOException $e) {}

include __DIR__ . '/includes/header.php';
?>

<!-- Stats grid -->
<div class="stat-cards">
  <div class="stat-card-a">
    <div class="stat-card-icon" style="background:rgba(79,70,229,.15)">💼</div>
    <div class="stat-card-num"><?= $stats['projects'] ?></div>
    <div class="stat-card-label">Published Projects</div>
  </div>
  <div class="stat-card-a">
    <div class="stat-card-icon" style="background:rgba(6,182,212,.12)">📝</div>
    <div class="stat-card-num"><?= $stats['blog_posts'] ?></div>
    <div class="stat-card-label">Published Articles</div>
  </div>
  <div class="stat-card-a">
    <div class="stat-card-icon" style="background:rgba(16,185,129,.12)">🏅</div>
    <div class="stat-card-num"><?= $stats['certificates'] ?></div>
    <div class="stat-card-label">Certificates</div>
  </div>
  <div class="stat-card-a">
    <div class="stat-card-icon" style="background:rgba(245,158,11,.12)">📄</div>
    <div class="stat-card-num"><?= $stats['documents'] ?></div>
    <div class="stat-card-label">Public Documents</div>
  </div>
  <div class="stat-card-a" style="<?= $stats['unread'] > 0 ? 'border-color:rgba(239,68,68,.3)' : '' ?>">
    <div class="stat-card-icon" style="background:rgba(239,68,68,.1)">✉️</div>
    <div class="stat-card-num" style="<?= $stats['unread'] > 0 ? 'color:#ef4444' : '' ?>"><?= $stats['messages'] ?></div>
    <div class="stat-card-label"><?= $stats['unread'] > 0 ? $stats['unread'].' Unread' : 'Messages' ?></div>
  </div>
  <div class="stat-card-a">
    <div class="stat-card-icon" style="background:rgba(167,139,250,.12)">⚡</div>
    <div class="stat-card-num"><?= $stats['skills'] ?></div>
    <div class="stat-card-label">Active Skills</div>
  </div>
  <div class="stat-card-a">
    <div class="stat-card-icon" style="background:rgba(129,140,248,.1)">🌐</div>
    <div class="stat-card-num"><?= $stats['orbital_cards'] ?></div>
    <div class="stat-card-label">Orbital Cards</div>
  </div>
</div>

<!-- Quick Actions -->
<div class="a-card" style="margin-bottom:24px">
  <h3 style="font-size:14px;font-weight:700;margin-bottom:16px;color:var(--admin-muted);text-transform:uppercase;letter-spacing:.06em">Quick Actions</h3>
  <div style="display:flex;flex-wrap:wrap;gap:10px">
    <a href="/admin/profile.php"      class="a-btn a-btn-secondary"><i class="ph ph-user-circle"></i> Edit Profile</a>
    <a href="/admin/projects.php?new=1" class="a-btn a-btn-secondary"><i class="ph ph-plus"></i> Add Project</a>
    <a href="/admin/blog.php?new=1"   class="a-btn a-btn-secondary"><i class="ph ph-article"></i> New Article</a>
    <a href="/admin/certificates.php?new=1" class="a-btn a-btn-secondary"><i class="ph ph-seal-check"></i> Upload Certificate</a>
    <a href="/admin/documents.php?new=1" class="a-btn a-btn-secondary"><i class="ph ph-file-plus"></i> Upload Document</a>
    <a href="/admin/messages.php"     class="a-btn a-btn-secondary" style="<?= $stats['unread'] > 0 ? 'border-color:rgba(239,68,68,.4);color:#ef4444' : '' ?>"><i class="ph ph-envelope"></i> Messages<?= $stats['unread'] > 0 ? " ({$stats['unread']})" : '' ?></a>
    <a href="/index.html" target="_blank" class="a-btn a-btn-primary"><i class="ph ph-arrow-square-out"></i> View Site</a>
  </div>
</div>

<!-- Messages + Activity -->
<div style="display:grid;grid-template-columns:1.2fr 1fr;gap:20px">

  <!-- Recent Messages -->
  <div class="a-card">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px">
      <h3 style="font-size:14px;font-weight:700">Recent Messages</h3>
      <a href="/admin/messages.php" class="a-btn a-btn-secondary a-btn-sm">View All</a>
    </div>
    <?php if ($messages): ?>
    <table class="a-table">
      <thead><tr><th>From</th><th>Subject</th><th>Date</th><th>Status</th></tr></thead>
      <tbody>
      <?php foreach ($messages as $m): ?>
        <tr>
          <td style="font-weight:<?= $m['is_read'] ? '400' : '700' ?>"><?= e($m['name']) ?></td>
          <td style="max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"><?= e($m['subject'] ?: 'No subject') ?></td>
          <td style="white-space:nowrap;color:var(--admin-muted)"><?= date('M j', strtotime($m['created_at'])) ?></td>
          <td><?= $m['is_read'] ? '<span class="a-badge a-badge-blue">Read</span>' : '<span class="a-badge a-badge-red">New</span>' ?></td>
        </tr>
      <?php endforeach ?>
      </tbody>
    </table>
    <?php else: ?>
      <p style="color:var(--admin-muted);font-size:13px;text-align:center;padding:24px 0">No messages yet.</p>
    <?php endif ?>
  </div>

  <!-- Activity Log -->
  <div class="a-card">
    <h3 style="font-size:14px;font-weight:700;margin-bottom:16px">Recent Activity</h3>
    <?php if ($logs): ?>
    <div style="display:flex;flex-direction:column;gap:10px">
      <?php foreach ($logs as $log): ?>
      <div style="display:flex;gap:10px;align-items:flex-start;font-size:12px">
        <span style="color:var(--admin-accent);flex-shrink:0;margin-top:1px">●</span>
        <div>
          <span style="font-weight:600"><?= e(ucfirst($log['action'])) ?></span>
          <?php if ($log['details']): ?> — <span style="color:var(--admin-muted)"><?= e(substr($log['details'],0,60)) ?></span><?php endif ?>
          <br><span style="color:var(--admin-muted)"><?= date('M j, g:i a', strtotime($log['created_at'])) ?></span>
        </div>
      </div>
      <?php endforeach ?>
    </div>
    <?php else: ?>
      <p style="color:var(--admin-muted);font-size:13px;text-align:center;padding:24px 0">No activity yet.</p>
    <?php endif ?>
  </div>
</div>

<?php include __DIR__ . '/includes/footer.php'; ?>
