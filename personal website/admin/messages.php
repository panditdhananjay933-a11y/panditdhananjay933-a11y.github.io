<?php
session_start();
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/security.php';
require_admin();

$pageTitle = 'Messages';
$activeNav = 'messages';
$success = $error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST' && csrf_verify()) {
    $action = $_POST['action'] ?? '';
    $id     = (int)($_POST['id'] ?? 0);
    try {
        if ($action === 'read')    \db()->prepare('UPDATE contact_messages SET is_read=1 WHERE id=?')->execute([$id]);
        if ($action === 'archive') \db()->prepare('UPDATE contact_messages SET is_archived=1 WHERE id=?')->execute([$id]);
        if ($action === 'delete')  \db()->prepare('DELETE FROM contact_messages WHERE id=?')->execute([$id]);
        if ($action === 'mark_all_read') \db()->exec('UPDATE contact_messages SET is_read=1 WHERE is_archived=0');
        $success = 'Done.';
    } catch (\PDOException $e) { $error = 'Error.'; }
}

$filter = $_GET['filter'] ?? 'all';
$sql    = 'SELECT * FROM contact_messages WHERE ';
$sql   .= $filter === 'unread'   ? 'is_read=0 AND is_archived=0' :
          ($filter === 'archived' ? 'is_archived=1' : 'is_archived=0');
$sql   .= ' ORDER BY created_at DESC';
$messages = [];
try { $messages = \db()->query($sql)->fetchAll(); } catch (\PDOException $e) {}

// View single message
$viewing = null;
if (!empty($_GET['view'])) {
    try {
        $viewing = \db()->prepare('SELECT * FROM contact_messages WHERE id=?') && \db()->query('SELECT * FROM contact_messages WHERE id='.(int)$_GET['view'].' LIMIT 1')->fetch();
        if ($viewing) \db()->prepare('UPDATE contact_messages SET is_read=1 WHERE id=?')->execute([(int)$_GET['view']]);
    } catch (\PDOException $e) {}
}

include __DIR__ . '/includes/header.php';
?>

<div class="page-header">
  <div><h1>Messages</h1><p>Contact form submissions.</p></div>
  <div style="display:flex;gap:8px">
    <form method="POST" style="display:inline"><?= csrf_field() ?><input type="hidden" name="action" value="mark_all_read"><button type="submit" class="a-btn a-btn-secondary a-btn-sm">Mark All Read</button></form>
  </div>
</div>

<?php if ($success): ?><div class="a-alert a-alert-success"><?= e($success) ?></div><?php endif ?>

<!-- Filter tabs -->
<div class="a-tabs" style="margin-bottom:16px">
  <a class="a-tab <?= $filter==='all'?'active':'' ?>" href="?filter=all">All</a>
  <a class="a-tab <?= $filter==='unread'?'active':'' ?>" href="?filter=unread">Unread</a>
  <a class="a-tab <?= $filter==='archived'?'active':'' ?>" href="?filter=archived">Archived</a>
</div>

<?php if ($viewing): ?>
<div class="a-card" style="margin-bottom:20px">
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
    <h3 style="font-size:16px;font-weight:700"><?= e($viewing['subject'] ?: 'No subject') ?></h3>
    <a href="?" class="a-btn a-btn-secondary a-btn-sm">← Back to list</a>
  </div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:16px">
    <div><div style="font-size:11px;color:var(--admin-muted);margin-bottom:2px">From</div><div style="font-weight:600"><?= e($viewing['name']) ?></div></div>
    <div><div style="font-size:11px;color:var(--admin-muted);margin-bottom:2px">Email</div><a href="mailto:<?= e($viewing['email']) ?>" style="color:var(--admin-accent)"><?= e($viewing['email']) ?></a></div>
    <div><div style="font-size:11px;color:var(--admin-muted);margin-bottom:2px">Date</div><div><?= date('F j, Y g:i a', strtotime($viewing['created_at'])) ?></div></div>
    <div><div style="font-size:11px;color:var(--admin-muted);margin-bottom:2px">Project Type</div><div><?= e($viewing['project'] ?: '—') ?></div></div>
  </div>
  <div style="background:rgba(129,140,248,0.04);border:1px solid var(--admin-border);border-radius:8px;padding:16px;font-size:13px;line-height:1.8;white-space:pre-wrap"><?= e($viewing['message']) ?></div>
  <div style="margin-top:16px;display:flex;gap:8px">
    <a href="mailto:<?= e($viewing['email']) ?>?subject=Re: <?= e(urlencode($viewing['subject'] ?: '')) ?>" class="a-btn a-btn-primary"><i class="ph ph-envelope"></i> Reply via Email</a>
    <form method="POST" style="display:inline"><?= csrf_field() ?><input type="hidden" name="action" value="archive"><input type="hidden" name="id" value="<?= (int)$viewing['id'] ?>"><button type="submit" class="a-btn a-btn-secondary">Archive</button></form>
    <form method="POST" style="display:inline" onsubmit="return confirm('Delete this message?')"><?= csrf_field() ?><input type="hidden" name="action" value="delete"><input type="hidden" name="id" value="<?= (int)$viewing['id'] ?>"><button type="submit" class="a-btn a-btn-danger">Delete</button></form>
  </div>
</div>
<?php endif ?>

<div class="a-card">
  <table class="a-table">
    <thead><tr><th>From</th><th>Subject</th><th>Project</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead>
    <tbody>
    <?php foreach ($messages as $m): ?>
      <tr style="<?= !$m['is_read'] ? 'font-weight:700' : '' ?>">
        <td><?= e($m['name']) ?><br><span style="font-size:11px;color:var(--admin-muted);font-weight:400"><?= e($m['email']) ?></span></td>
        <td style="max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"><?= e($m['subject'] ?: 'No subject') ?></td>
        <td><?= e($m['project'] ?: '—') ?></td>
        <td style="white-space:nowrap;color:var(--admin-muted);font-weight:400;font-size:12px"><?= date('M j, Y', strtotime($m['created_at'])) ?></td>
        <td><?= $m['is_read'] ? '<span class="a-badge a-badge-blue">Read</span>' : '<span class="a-badge a-badge-red">New</span>' ?></td>
        <td style="white-space:nowrap">
          <a href="?view=<?= $m['id'] ?>" class="a-btn a-btn-secondary a-btn-sm"><i class="ph ph-eye"></i></a>
          <form method="POST" style="display:inline"><?= csrf_field() ?><input type="hidden" name="action" value="archive"><input type="hidden" name="id" value="<?= $m['id'] ?>"><button type="submit" class="a-btn a-btn-secondary a-btn-sm" title="Archive"><i class="ph ph-archive"></i></button></form>
          <form method="POST" style="display:inline" onsubmit="return confirm('Delete?')"><?= csrf_field() ?><input type="hidden" name="action" value="delete"><input type="hidden" name="id" value="<?= $m['id'] ?>"><button type="submit" class="a-btn a-btn-danger a-btn-sm"><i class="ph ph-trash"></i></button></form>
        </td>
      </tr>
    <?php endforeach ?>
    <?php if (!$messages): ?><tr><td colspan="6" style="text-align:center;color:var(--admin-muted);padding:32px">No messages.</td></tr><?php endif ?>
    </tbody>
  </table>
</div>

<?php include __DIR__ . '/includes/footer.php'; ?>
