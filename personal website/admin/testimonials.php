<?php
session_start();
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/security.php';
require_admin();
$pageTitle = 'Testimonials'; $activeNav = 'testimonials'; $success = $error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST' && csrf_verify()) {
    $action = $_POST['action'] ?? '';
    if ($action === 'save') {
        $id = (int)($_POST['id'] ?? 0);
        $fields = [
            'name'           => clean($_POST['name']     ?? '', 120),
            'role'           => clean($_POST['role']     ?? '', 150),
            'company'        => clean($_POST['company']  ?? '', 150),
            'initials'       => clean($_POST['initials'] ?? '', 5),
            'feedback'       => clean($_POST['feedback'] ?? '', 2000),
            'project'        => clean($_POST['project']  ?? '', 150),
            'is_placeholder' => isset($_POST['is_placeholder']) ? 1 : 0,
            'is_active'      => isset($_POST['is_active']) ? 1 : 0,
            'sort_order'     => (int)($_POST['sort_order'] ?? 0),
        ];
        if (!$fields['name'] || !$fields['feedback']) { $error = 'Name and feedback required.'; goto render; }
        if (!empty($_FILES['photo']['name'])) {
            $up = safe_upload($_FILES['photo'], __DIR__ . '/../uploads/profile', ['image/jpeg','image/png','image/webp']);
            if ($up['ok']) $fields['photo'] = 'uploads/profile/' . $up['filename'];
            else { $error = $up['error']; goto render; }
        }
        try {
            if ($id) {
                $sets = implode(',', array_map(fn($k) => "`$k`=?", array_keys($fields)));
                db()->prepare("UPDATE testimonials SET $sets WHERE id=?")->execute([...array_values($fields), $id]);
            } else {
                $cols = implode(',', array_map(fn($k) => "`$k`", array_keys($fields)));
                $phs  = implode(',', array_fill(0, count($fields), '?'));
                db()->prepare("INSERT INTO testimonials ($cols) VALUES ($phs)")->execute(array_values($fields));
            }
            $success = 'Testimonial saved.';
        } catch (\PDOException $e) { $error = 'DB error.'; }
    }
    if ($action === 'delete' && !empty($_POST['id'])) {
        try { db()->prepare('DELETE FROM testimonials WHERE id=?')->execute([(int)$_POST['id']]); $success = 'Deleted.'; }
        catch (\PDOException $e) { $error = 'Error.'; }
    }
}
render:
$items = []; try { $items = db()->query('SELECT * FROM testimonials ORDER BY sort_order')->fetchAll(); } catch (\PDOException $e) {}
$editing = null; if (!empty($_GET['edit'])) try { $editing = db()->query('SELECT * FROM testimonials WHERE id='.(int)$_GET['edit'].' LIMIT 1')->fetch(); } catch (\PDOException $e) {}
$showForm = isset($_GET['new']) || $editing;
include __DIR__ . '/includes/header.php';
?>
<div class="page-header"><div><h1>Testimonials</h1><p>Add real feedback from collaborators and clients.</p></div><a href="?new=1" class="a-btn a-btn-primary"><i class="ph ph-plus"></i> Add Testimonial</a></div>
<div class="a-alert a-alert-info">Replace placeholder testimonials with real feedback. Set "Is Placeholder" to unchecked once you have genuine testimonials.</div>
<?php if ($success): ?><div class="a-alert a-alert-success"><?= e($success) ?></div><?php endif ?>
<?php if ($error):   ?><div class="a-alert a-alert-error"><?= e($error) ?></div><?php endif ?>
<?php if ($showForm): ?>
<div class="a-card" style="margin-bottom:20px">
  <h2 style="font-size:16px;font-weight:800;margin-bottom:16px"><?= $editing ? 'Edit' : 'Add' ?> Testimonial</h2>
  <form method="POST" enctype="multipart/form-data">
    <?= csrf_field() ?><input type="hidden" name="action" value="save">
    <?php if ($editing): ?><input type="hidden" name="id" value="<?= (int)$editing['id'] ?>"><?php endif ?>
    <div class="a-field-row">
      <div class="a-field"><label class="a-label">Name *</label><input class="a-input" name="name" value="<?= e($editing['name']??'') ?>" required></div>
      <div class="a-field"><label class="a-label">Role</label><input class="a-input" name="role" value="<?= e($editing['role']??'') ?>"></div>
    </div>
    <div class="a-field-row">
      <div class="a-field"><label class="a-label">Company</label><input class="a-input" name="company" value="<?= e($editing['company']??'') ?>"></div>
      <div class="a-field"><label class="a-label">Initials (shown if no photo)</label><input class="a-input" name="initials" value="<?= e($editing['initials']??'') ?>" maxlength="3" placeholder="AB"></div>
    </div>
    <div class="a-field"><label class="a-label">Feedback *</label><textarea class="a-input" name="feedback" rows="4" required><?= e($editing['feedback']??'') ?></textarea></div>
    <div class="a-field"><label class="a-label">Related Project</label><input class="a-input" name="project" value="<?= e($editing['project']??'') ?>"></div>
    <div class="a-field"><label class="a-label">Photo (optional)</label><input type="file" name="photo" accept="image/*" class="a-input" style="width:auto"><?php if (!empty($editing['photo'])): ?><img src="/<?= e($editing['photo']) ?>" style="width:40px;height:40px;border-radius:50%;object-fit:cover;margin-top:6px"><?php endif ?></div>
    <div style="display:flex;gap:24px;margin:16px 0">
      <label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer"><input type="checkbox" name="is_placeholder" <?= !empty($editing['is_placeholder'])?'checked':'' ?>> Is Placeholder (sample content)</label>
      <label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer"><input type="checkbox" name="is_active" <?= !isset($editing)||!empty($editing['is_active'])?'checked':'' ?>> Active</label>
    </div>
    <div style="display:flex;gap:10px"><button type="submit" class="a-btn a-btn-primary"><i class="ph ph-floppy-disk"></i> Save</button><a href="/admin/testimonials.php" class="a-btn a-btn-secondary">Cancel</a></div>
  </form>
</div>
<?php endif ?>
<div class="a-card">
  <table class="a-table">
    <thead><tr><th>Person</th><th>Feedback Preview</th><th>Placeholder</th><th>Active</th><th>Actions</th></tr></thead>
    <tbody>
    <?php foreach ($items as $t): ?>
      <tr>
        <td style="font-weight:600"><?= e($t['name']) ?><br><span style="font-size:11px;color:var(--admin-muted);font-weight:400"><?= e($t['role']) ?><?= $t['company']?', '.e($t['company']):'' ?></span></td>
        <td style="max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--admin-muted);font-size:12px">"<?= e(substr($t['feedback'],0,80)) ?>…"</td>
        <td><?= $t['is_placeholder']?'<span class="a-badge a-badge-yellow">Sample</span>':'<span class="a-badge a-badge-green">Real</span>' ?></td>
        <td><?= $t['is_active']?'<span class="a-badge a-badge-green">Yes</span>':'<span class="a-badge a-badge-red">No</span>' ?></td>
        <td><a href="?edit=<?= $t['id'] ?>" class="a-btn a-btn-secondary a-btn-sm"><i class="ph ph-pencil"></i></a>
          <form method="POST" style="display:inline" onsubmit="return confirm('Delete?')"><?= csrf_field() ?><input type="hidden" name="action" value="delete"><input type="hidden" name="id" value="<?= $t['id'] ?>"><button type="submit" class="a-btn a-btn-danger a-btn-sm"><i class="ph ph-trash"></i></button></form>
        </td>
      </tr>
    <?php endforeach ?>
    <?php if (!$items): ?><tr><td colspan="5" style="text-align:center;color:var(--admin-muted);padding:32px">No testimonials yet.</td></tr><?php endif ?>
    </tbody>
  </table>
</div>
<?php include __DIR__ . '/includes/footer.php'; ?>
