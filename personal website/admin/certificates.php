<?php
session_start();
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/security.php';
require_admin();

$pageTitle = 'Certificates';
$activeNav = 'certificates';
$success = $error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST' && csrf_verify()) {
    $action = $_POST['action'] ?? '';
    if ($action === 'save') {
        $id = (int)($_POST['id'] ?? 0);
        $fields = [
            'title'          => clean($_POST['title']          ?? '', 200),
            'issuer'         => clean($_POST['issuer']         ?? '', 200),
            'issue_date'     => clean($_POST['issue_date']     ?? '', 20),
            'expiry_date'    => clean($_POST['expiry_date']    ?? '', 20),
            'credential_id'  => clean($_POST['credential_id']  ?? '', 100),
            'credential_url' => clean($_POST['credential_url'] ?? '', 500),
            'category'       => clean($_POST['category']       ?? 'other', 80),
            'description'    => clean($_POST['description']    ?? '', 1000),
            'is_public'      => isset($_POST['is_public'])  ? 1 : 0,
            'in_orbit'       => isset($_POST['in_orbit'])   ? 1 : 0,
            'is_active'      => isset($_POST['is_active'])  ? 1 : 0,
        ];
        if (!$fields['title']) { $error = 'Title required.'; goto render; }
        if (!empty($_FILES['image_path']['name'])) {
            $up = safe_upload($_FILES['image_path'], __DIR__ . '/../uploads/certificates', ['image/jpeg','image/png','image/webp']);
            if ($up['ok']) $fields['image_path'] = 'uploads/certificates/' . $up['filename'];
            else { $error = $up['error']; goto render; }
        }
        try {
            if ($id) {
                $sets = implode(',', array_map(fn($k) => "`$k`=?", array_keys($fields)));
                \db()->prepare("UPDATE certificates SET $sets WHERE id=?")->execute([...array_values($fields), $id]);
            } else {
                $cols = implode(',', array_map(fn($k) => "`$k`", array_keys($fields)));
                $phs  = implode(',', array_fill(0, count($fields), '?'));
                \db()->prepare("INSERT INTO certificates ($cols) VALUES ($phs)")->execute(array_values($fields));
            }
            $success = 'Certificate saved.';
        } catch (\PDOException $e) { $error = 'DB error.'; }
    }
    if ($action === 'delete' && !empty($_POST['id'])) {
        try { \db()->prepare('DELETE FROM certificates WHERE id=?')->execute([(int)$_POST['id']]); $success = 'Deleted.'; }
        catch (\PDOException $e) { $error = 'Error.'; }
    }
}

render:
$certs   = [];
try { $certs = \db()->query('SELECT * FROM certificates ORDER BY sort_order, issue_date DESC')->fetchAll(); } catch (\PDOException $e) {}
$editing = null;
if (!empty($_GET['edit'])) try { $editing = \db()->query('SELECT * FROM certificates WHERE id='.(int)$_GET['edit'].' LIMIT 1')->fetch(); } catch (\PDOException $e) {}
$showForm = isset($_GET['new']) || $editing;

include __DIR__ . '/includes/header.php';
?>

<div class="page-header">
  <div><h1>Certificates</h1><p>Manage your certifications and achievements.</p></div>
  <a href="?new=1" class="a-btn a-btn-primary"><i class="ph ph-plus"></i> Add Certificate</a>
</div>

<?php if ($success): ?><div class="a-alert a-alert-success"><?= e($success) ?></div><?php endif ?>
<?php if ($error):   ?><div class="a-alert a-alert-error"><?= e($error) ?></div><?php endif ?>

<?php if ($showForm): ?>
<div class="a-card" style="margin-bottom:20px">
  <h2 style="font-size:16px;font-weight:800;margin-bottom:16px"><?= $editing ? 'Edit Certificate' : 'Add Certificate' ?></h2>
  <form method="POST" enctype="multipart/form-data">
    <?= csrf_field() ?><input type="hidden" name="action" value="save">
    <?php if ($editing): ?><input type="hidden" name="id" value="<?= (int)$editing['id'] ?>"><?php endif ?>
    <div class="a-field-row">
      <div class="a-field"><label class="a-label">Title *</label><input class="a-input" name="title" value="<?= e($editing['title'] ?? '') ?>" required></div>
      <div class="a-field"><label class="a-label">Issuing Organization *</label><input class="a-input" name="issuer" value="<?= e($editing['issuer'] ?? '') ?>" required></div>
    </div>
    <div class="a-field-row">
      <div class="a-field"><label class="a-label">Issue Date</label><input class="a-input" name="issue_date" value="<?= e($editing['issue_date'] ?? '') ?>" placeholder="January 2024"></div>
      <div class="a-field"><label class="a-label">Expiry Date (if any)</label><input class="a-input" name="expiry_date" value="<?= e($editing['expiry_date'] ?? '') ?>"></div>
    </div>
    <div class="a-field-row">
      <div class="a-field"><label class="a-label">Credential ID</label><input class="a-input" name="credential_id" value="<?= e($editing['credential_id'] ?? '') ?>"></div>
      <div class="a-field"><label class="a-label">Verification URL</label><input class="a-input" name="credential_url" value="<?= e($editing['credential_url'] ?? '') ?>"></div>
    </div>
    <div class="a-field"><label class="a-label">Description</label><textarea class="a-input" name="description" rows="3"><?= e($editing['description'] ?? '') ?></textarea></div>
    <div class="a-field"><label class="a-label">Certificate Image</label>
      <input type="file" name="image_path" accept="image/*,.pdf" class="a-input" style="width:auto">
      <?php if (!empty($editing['image_path'])): ?><img src="/<?= e($editing['image_path']) ?>" class="img-preview" style="margin-top:8px"><?php endif ?>
    </div>
    <div style="display:flex;gap:24px;margin:16px 0">
      <label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer"><input type="checkbox" name="is_public" <?= !isset($editing)||!empty($editing['is_public'])?'checked':'' ?>> Public</label>
      <label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer"><input type="checkbox" name="in_orbit"  <?= !isset($editing)||!empty($editing['in_orbit'])?'checked':'' ?>> In Orbital Universe</label>
      <label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer"><input type="checkbox" name="is_active" <?= !isset($editing)||!empty($editing['is_active'])?'checked':'' ?>> Active</label>
    </div>
    <div style="display:flex;gap:10px"><button type="submit" class="a-btn a-btn-primary"><i class="ph ph-floppy-disk"></i> Save</button><a href="/admin/certificates.php" class="a-btn a-btn-secondary">Cancel</a></div>
  </form>
</div>
<?php endif ?>

<div class="a-card">
  <table class="a-table">
    <thead><tr><th>Certificate</th><th>Issuer</th><th>Date</th><th>Public</th><th>Orbit</th><th>Actions</th></tr></thead>
    <tbody>
    <?php foreach ($certs as $c): ?>
      <tr>
        <td style="font-weight:600">
          <?php if ($c['image_path']): ?><img src="/<?= e($c['image_path']) ?>" style="width:36px;height:36px;object-fit:cover;border-radius:4px;vertical-align:middle;margin-right:8px"><?php endif ?>
          <?= e($c['title']) ?>
        </td>
        <td><?= e($c['issuer']) ?></td>
        <td style="color:var(--admin-muted);font-size:12px"><?= e($c['issue_date']) ?></td>
        <td><?= $c['is_public'] ? '<span class="a-badge a-badge-green">Yes</span>' : '<span class="a-badge a-badge-red">No</span>' ?></td>
        <td><?= $c['in_orbit'] ? '🌐' : '—' ?></td>
        <td><a href="?edit=<?= $c['id'] ?>" class="a-btn a-btn-secondary a-btn-sm"><i class="ph ph-pencil"></i></a>
          <form method="POST" style="display:inline" onsubmit="return confirm('Delete?')"><?= csrf_field() ?><input type="hidden" name="action" value="delete"><input type="hidden" name="id" value="<?= $c['id'] ?>"><button type="submit" class="a-btn a-btn-danger a-btn-sm"><i class="ph ph-trash"></i></button></form>
        </td>
      </tr>
    <?php endforeach ?>
    <?php if (!$certs): ?><tr><td colspan="6" style="text-align:center;color:var(--admin-muted);padding:32px">No certificates yet.</td></tr><?php endif ?>
    </tbody>
  </table>
</div>

<?php include __DIR__ . '/includes/footer.php'; ?>
