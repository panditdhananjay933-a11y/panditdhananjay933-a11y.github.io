<?php
session_start();
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/security.php';
require_admin();
$pageTitle = 'Services'; $activeNav = 'services'; $success = $error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST' && csrf_verify()) {
    $action = $_POST['action'] ?? '';
    if ($action === 'save') {
        $id = (int)($_POST['id'] ?? 0);
        $fields = [
            'title'        => clean($_POST['title']        ?? '', 150),
            'icon'         => clean($_POST['icon']         ?? '🛠', 10),
            'description'  => clean($_POST['description']  ?? '', 1000),
            'deliverables' => clean($_POST['deliverables'] ?? '', 1000),
            'is_active'    => isset($_POST['is_active']) ? 1 : 0,
            'sort_order'   => (int)($_POST['sort_order']   ?? 0),
        ];
        if (!$fields['title']) { $error = 'Title required.'; goto render; }
        try {
            if ($id) {
                $sets = implode(',', array_map(fn($k) => "`$k`=?", array_keys($fields)));
                db()->prepare("UPDATE services SET $sets WHERE id=?")->execute([...array_values($fields), $id]);
            } else {
                $cols = implode(',', array_map(fn($k) => "`$k`", array_keys($fields)));
                $phs  = implode(',', array_fill(0, count($fields), '?'));
                db()->prepare("INSERT INTO services ($cols) VALUES ($phs)")->execute(array_values($fields));
            }
            $success = 'Saved.';
        } catch (\PDOException $e) { $error = 'DB error.'; }
    }
    if ($action === 'delete' && !empty($_POST['id'])) {
        try { db()->prepare('DELETE FROM services WHERE id=?')->execute([(int)$_POST['id']]); $success = 'Deleted.'; }
        catch (\PDOException $e) { $error = 'Error.'; }
    }
}
render:
$items = []; try { $items = db()->query('SELECT * FROM services ORDER BY sort_order')->fetchAll(); } catch (\PDOException $e) {}
$editing = null; if (!empty($_GET['edit'])) try { $editing = db()->query('SELECT * FROM services WHERE id='.(int)$_GET['edit'].' LIMIT 1')->fetch(); } catch (\PDOException $e) {}
$showForm = isset($_GET['new']) || $editing;
include __DIR__ . '/includes/header.php';
?>
<div class="page-header"><div><h1>Services</h1></div><a href="?new=1" class="a-btn a-btn-primary"><i class="ph ph-plus"></i> Add Service</a></div>
<?php if ($success): ?><div class="a-alert a-alert-success"><?= e($success) ?></div><?php endif ?>
<?php if ($error):   ?><div class="a-alert a-alert-error"><?= e($error) ?></div><?php endif ?>
<?php if ($showForm): ?>
<div class="a-card" style="margin-bottom:20px">
  <form method="POST"><?= csrf_field() ?><input type="hidden" name="action" value="save"><?php if ($editing): ?><input type="hidden" name="id" value="<?= (int)$editing['id'] ?>"><?php endif ?>
    <div class="a-field-row">
      <div class="a-field"><label class="a-label">Title *</label><input class="a-input" name="title" value="<?= e($editing['title']??'') ?>" required></div>
      <div class="a-field"><label class="a-label">Icon (emoji)</label><input class="a-input" name="icon" value="<?= e($editing['icon']??'🛠') ?>" maxlength="4"></div>
    </div>
    <div class="a-field"><label class="a-label">Description</label><textarea class="a-input" name="description" rows="3"><?= e($editing['description']??'') ?></textarea></div>
    <div class="a-field"><label class="a-label">Deliverables (one per line)</label><textarea class="a-input" name="deliverables" rows="4"><?= e($editing['deliverables']??'') ?></textarea></div>
    <div class="a-field-row">
      <div class="a-field"><label class="a-label">Sort Order</label><input class="a-input" type="number" name="sort_order" value="<?= (int)($editing['sort_order']??0) ?>"></div>
      <div class="a-field" style="display:flex;align-items:center;gap:10px;padding-top:28px"><label class="toggle-switch"><input type="checkbox" name="is_active" <?= !isset($editing)||!empty($editing['is_active'])?'checked':'' ?>><span class="toggle-slider"></span></label><span style="font-size:13px">Active</span></div>
    </div>
    <div style="display:flex;gap:10px"><button type="submit" class="a-btn a-btn-primary"><i class="ph ph-floppy-disk"></i> Save</button><a href="/admin/services.php" class="a-btn a-btn-secondary">Cancel</a></div>
  </form>
</div>
<?php endif ?>
<div class="a-card">
  <table class="a-table">
    <thead><tr><th>Service</th><th>Active</th><th>Order</th><th>Actions</th></tr></thead>
    <tbody>
    <?php foreach ($items as $s): ?>
      <tr>
        <td style="font-weight:600"><?= e($s['icon']) ?> <?= e($s['title']) ?></td>
        <td><?= $s['is_active']?'<span class="a-badge a-badge-green">Yes</span>':'<span class="a-badge a-badge-red">No</span>' ?></td>
        <td><?= (int)$s['sort_order'] ?></td>
        <td><a href="?edit=<?= $s['id'] ?>" class="a-btn a-btn-secondary a-btn-sm"><i class="ph ph-pencil"></i></a>
          <form method="POST" style="display:inline" onsubmit="return confirm('Delete?')"><?= csrf_field() ?><input type="hidden" name="action" value="delete"><input type="hidden" name="id" value="<?= $s['id'] ?>"><button type="submit" class="a-btn a-btn-danger a-btn-sm"><i class="ph ph-trash"></i></button></form>
        </td>
      </tr>
    <?php endforeach ?>
    <?php if (!$items): ?><tr><td colspan="4" style="text-align:center;color:var(--admin-muted);padding:32px">No services yet.</td></tr><?php endif ?>
    </tbody>
  </table>
</div>
<?php include __DIR__ . '/includes/footer.php'; ?>
