<?php
session_start();
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/security.php';
require_admin();

$pageTitle = 'Skills';
$activeNav = 'skills';
$success = $error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST' && csrf_verify()) {
    $action = $_POST['action'] ?? '';

    if ($action === 'save') {
        $id = (int)($_POST['id'] ?? 0);
        $fields = [
            'name'       => clean($_POST['name']     ?? '', 100),
            'category'   => clean($_POST['category'] ?? 'general', 80),
            'level'      => in_array($_POST['level']??'',['learning','familiar','comfortable','proficient','experienced']) ? $_POST['level'] : 'comfortable',
            'icon_class' => clean($_POST['icon_class'] ?? '', 100),
            'is_active'  => isset($_POST['is_active']) ? 1 : 0,
            'sort_order' => (int)($_POST['sort_order'] ?? 0),
        ];
        if (!$fields['name']) { $error = 'Name required.'; goto render; }
        try {
            if ($id) {
                $sets = implode(',', array_map(fn($k) => "`$k`=?", array_keys($fields)));
                \db()->prepare("UPDATE skills SET $sets WHERE id=?")->execute([...array_values($fields), $id]);
            } else {
                $cols = implode(',', array_map(fn($k) => "`$k`", array_keys($fields)));
                $phs  = implode(',', array_fill(0, count($fields), '?'));
                \db()->prepare("INSERT INTO skills ($cols) VALUES ($phs)")->execute(array_values($fields));
            }
            $success = 'Skill saved.';
        } catch (\PDOException $e) { $error = 'DB error.'; }
    }
    if ($action === 'delete' && !empty($_POST['id'])) {
        try { \db()->prepare('DELETE FROM skills WHERE id=?')->execute([(int)$_POST['id']]); $success = 'Deleted.'; }
        catch (\PDOException $e) { $error = 'Could not delete.'; }
    }
}

render:
$skills  = [];
try { $skills = \db()->query('SELECT * FROM skills ORDER BY category, sort_order, name')->fetchAll(); } catch (\PDOException $e) {}
$editing = null;
if (!empty($_GET['edit'])) try { $editing = \db()->query('SELECT * FROM skills WHERE id='.(int)$_GET['edit'].' LIMIT 1')->fetch(); } catch (\PDOException $e) {}
$showForm = isset($_GET['new']) || $editing;

include __DIR__ . '/includes/header.php';
?>

<div class="page-header">
  <div><h1>Skills</h1><p>Manage your skills and technology stack.</p></div>
  <a href="?new=1" class="a-btn a-btn-primary"><i class="ph ph-plus"></i> Add Skill</a>
</div>

<?php if ($success): ?><div class="a-alert a-alert-success"><?= e($success) ?></div><?php endif ?>
<?php if ($error):   ?><div class="a-alert a-alert-error"><?= e($error) ?></div><?php endif ?>

<?php if ($showForm): ?>
<div class="a-card" style="margin-bottom:20px">
  <h2 style="font-size:16px;font-weight:800;margin-bottom:16px"><?= $editing ? 'Edit Skill' : 'Add Skill' ?></h2>
  <form method="POST">
    <?= csrf_field() ?><input type="hidden" name="action" value="save">
    <?php if ($editing): ?><input type="hidden" name="id" value="<?= (int)$editing['id'] ?>"><?php endif ?>
    <div class="a-field-row">
      <div class="a-field"><label class="a-label">Name *</label><input class="a-input" name="name" value="<?= e($editing['name'] ?? '') ?>" required></div>
      <div class="a-field"><label class="a-label">Category</label><input class="a-input" name="category" value="<?= e($editing['category'] ?? 'frontend') ?>" placeholder="frontend, backend, tools…"></div>
    </div>
    <div class="a-field-row">
      <div class="a-field"><label class="a-label">Level</label>
        <select class="a-input" name="level">
          <?php foreach (['learning','familiar','comfortable','proficient','experienced'] as $l): ?>
            <option value="<?= $l ?>" <?= ($editing['level']??'comfortable')===$l?'selected':'' ?>><?= ucfirst($l) ?></option>
          <?php endforeach ?>
        </select>
      </div>
      <div class="a-field"><label class="a-label">Icon Class (Devicons/Phosphor)</label><input class="a-input" name="icon_class" value="<?= e($editing['icon_class'] ?? '') ?>" placeholder="devicon-javascript-plain colored"></div>
    </div>
    <div class="a-field-row">
      <div class="a-field"><label class="a-label">Sort Order</label><input class="a-input" type="number" name="sort_order" value="<?= (int)($editing['sort_order'] ?? 0) ?>"></div>
      <div class="a-field" style="display:flex;align-items:center;gap:10px;padding-top:28px">
        <label class="toggle-switch"><input type="checkbox" name="is_active" <?= !isset($editing)||!empty($editing['is_active'])?'checked':'' ?>><span class="toggle-slider"></span></label>
        <span style="font-size:13px">Active</span>
      </div>
    </div>
    <div style="display:flex;gap:10px"><button type="submit" class="a-btn a-btn-primary"><i class="ph ph-floppy-disk"></i> Save</button><a href="/admin/skills.php" class="a-btn a-btn-secondary">Cancel</a></div>
  </form>
</div>
<?php endif ?>

<div class="a-card">
  <table class="a-table">
    <thead><tr><th>Name</th><th>Category</th><th>Level</th><th>Active</th><th>Actions</th></tr></thead>
    <tbody>
    <?php foreach ($skills as $s): ?>
      <tr>
        <td style="font-weight:600"><?php if ($s['icon_class']): ?><i class="<?= e($s['icon_class']) ?>" style="margin-right:6px"></i><?php endif ?><?= e($s['name']) ?></td>
        <td><span class="a-badge a-badge-blue"><?= e($s['category']) ?></span></td>
        <td><span class="a-badge a-badge-blue"><?= e($s['level']) ?></span></td>
        <td><?= $s['is_active'] ? '<span class="a-badge a-badge-green">Yes</span>' : '<span class="a-badge a-badge-red">No</span>' ?></td>
        <td><a href="?edit=<?= $s['id'] ?>" class="a-btn a-btn-secondary a-btn-sm"><i class="ph ph-pencil"></i></a>
          <form method="POST" style="display:inline" onsubmit="return confirm('Delete?')"><?= csrf_field() ?><input type="hidden" name="action" value="delete"><input type="hidden" name="id" value="<?= $s['id'] ?>"><button type="submit" class="a-btn a-btn-danger a-btn-sm"><i class="ph ph-trash"></i></button></form>
        </td>
      </tr>
    <?php endforeach ?>
    <?php if (!$skills): ?><tr><td colspan="5" style="text-align:center;color:var(--admin-muted);padding:32px">No skills yet.</td></tr><?php endif ?>
    </tbody>
  </table>
</div>

<?php include __DIR__ . '/includes/footer.php'; ?>
