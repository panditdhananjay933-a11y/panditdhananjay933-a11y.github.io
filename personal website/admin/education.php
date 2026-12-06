<?php
session_start();
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/security.php';
require_admin();
$pageTitle = 'Education'; $activeNav = 'education'; $success = $error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST' && csrf_verify()) {
    $action = $_POST['action'] ?? '';
    if ($action === 'save') {
        $id = (int)($_POST['id'] ?? 0);
        $fields = [
            'institution' => clean($_POST['institution'] ?? '', 200),
            'degree'      => clean($_POST['degree']      ?? '', 150),
            'field'       => clean($_POST['field']       ?? '', 150),
            'start_date'  => clean($_POST['start_date']  ?? '', 20),
            'end_date'    => clean($_POST['end_date']    ?? '', 20),
            'is_current'  => isset($_POST['is_current']) ? 1 : 0,
            'location'    => clean($_POST['location']    ?? '', 120),
            'description' => clean($_POST['description'] ?? '', 2000),
            'gpa'         => clean($_POST['gpa']         ?? '', 20),
            'courses'     => clean($_POST['courses']     ?? '', 1000),
            'achievements'=> clean($_POST['achievements']?? '', 1000),
            'is_active'   => isset($_POST['is_active']) ? 1 : 0,
            'sort_order'  => (int)($_POST['sort_order']  ?? 0),
        ];
        if (!$fields['institution']) { $error = 'Institution required.'; goto render; }
        try {
            if ($id) {
                $sets = implode(',', array_map(fn($k) => "`$k`=?", array_keys($fields)));
                db()->prepare("UPDATE education SET $sets WHERE id=?")->execute([...array_values($fields), $id]);
            } else {
                $cols = implode(',', array_map(fn($k) => "`$k`", array_keys($fields)));
                $phs  = implode(',', array_fill(0, count($fields), '?'));
                db()->prepare("INSERT INTO education ($cols) VALUES ($phs)")->execute(array_values($fields));
            }
            $success = 'Saved.';
        } catch (\PDOException $e) { $error = 'DB error.'; }
    }
    if ($action === 'delete' && !empty($_POST['id'])) {
        try { db()->prepare('DELETE FROM education WHERE id=?')->execute([(int)$_POST['id']]); $success = 'Deleted.'; }
        catch (\PDOException $e) { $error = 'Error.'; }
    }
}
render:
$items = []; try { $items = db()->query('SELECT * FROM education ORDER BY sort_order, is_current DESC')->fetchAll(); } catch (\PDOException $e) {}
$editing = null; if (!empty($_GET['edit'])) try { $editing = db()->query('SELECT * FROM education WHERE id='.(int)$_GET['edit'].' LIMIT 1')->fetch(); } catch (\PDOException $e) {}
$showForm = isset($_GET['new']) || $editing;
include __DIR__ . '/includes/header.php';
?>
<div class="page-header"><div><h1>Education</h1></div><a href="?new=1" class="a-btn a-btn-primary"><i class="ph ph-plus"></i> Add Education</a></div>
<?php if ($success): ?><div class="a-alert a-alert-success"><?= e($success) ?></div><?php endif ?>
<?php if ($error):   ?><div class="a-alert a-alert-error"><?= e($error) ?></div><?php endif ?>
<?php if ($showForm): ?>
<div class="a-card" style="margin-bottom:20px">
  <h2 style="font-size:16px;font-weight:800;margin-bottom:16px"><?= $editing ? 'Edit' : 'Add' ?> Education</h2>
  <form method="POST"><?= csrf_field() ?><input type="hidden" name="action" value="save"><?php if ($editing): ?><input type="hidden" name="id" value="<?= (int)$editing['id'] ?>"><?php endif ?>
    <div class="a-field-row">
      <div class="a-field"><label class="a-label">Institution *</label><input class="a-input" name="institution" value="<?= e($editing['institution']??'') ?>" required></div>
      <div class="a-field"><label class="a-label">Location</label><input class="a-input" name="location" value="<?= e($editing['location']??'') ?>"></div>
    </div>
    <div class="a-field-row">
      <div class="a-field"><label class="a-label">Degree</label><input class="a-input" name="degree" value="<?= e($editing['degree']??'') ?>"></div>
      <div class="a-field"><label class="a-label">Field of Study</label><input class="a-input" name="field" value="<?= e($editing['field']??'') ?>"></div>
    </div>
    <div class="a-field-row">
      <div class="a-field"><label class="a-label">Start</label><input class="a-input" name="start_date" value="<?= e($editing['start_date']??'') ?>" placeholder="2020"></div>
      <div class="a-field"><label class="a-label">End</label><input class="a-input" name="end_date" value="<?= e($editing['end_date']??'') ?>" placeholder="2024"></div>
    </div>
    <div class="a-field"><label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer"><input type="checkbox" name="is_current" <?= !empty($editing['is_current'])?'checked':'' ?>> Currently studying here</label></div>
    <div class="a-field"><label class="a-label">GPA (optional)</label><input class="a-input" name="gpa" value="<?= e($editing['gpa']??'') ?>" placeholder="3.8/4.0"></div>
    <div class="a-field"><label class="a-label">Description</label><textarea class="a-input" name="description" rows="3"><?= e($editing['description']??'') ?></textarea></div>
    <div class="a-field"><label class="a-label">Relevant Courses (comma-separated)</label><textarea class="a-input" name="courses" rows="2"><?= e($editing['courses']??'') ?></textarea></div>
    <div style="display:flex;gap:10px"><button type="submit" class="a-btn a-btn-primary"><i class="ph ph-floppy-disk"></i> Save</button><a href="/admin/education.php" class="a-btn a-btn-secondary">Cancel</a></div>
  </form>
</div>
<?php endif ?>
<div class="a-card">
  <table class="a-table">
    <thead><tr><th>Institution</th><th>Degree</th><th>Period</th><th>Actions</th></tr></thead>
    <tbody>
    <?php foreach ($items as $e): ?>
      <tr>
        <td style="font-weight:600"><?= e($e['institution']) ?><?= $e['is_current']?' <span class="a-badge a-badge-green">Current</span>':'' ?></td>
        <td><?= e($e['degree']) ?><?= $e['field']?' in '.e($e['field']):'' ?></td>
        <td style="font-size:12px;color:var(--admin-muted)"><?= e($e['start_date']) ?> — <?= $e['is_current']?'Present':e($e['end_date']) ?></td>
        <td><a href="?edit=<?= $e['id'] ?>" class="a-btn a-btn-secondary a-btn-sm"><i class="ph ph-pencil"></i></a>
          <form method="POST" style="display:inline" onsubmit="return confirm('Delete?')"><?= csrf_field() ?><input type="hidden" name="action" value="delete"><input type="hidden" name="id" value="<?= $e['id'] ?>"><button type="submit" class="a-btn a-btn-danger a-btn-sm"><i class="ph ph-trash"></i></button></form>
        </td>
      </tr>
    <?php endforeach ?>
    <?php if (!$items): ?><tr><td colspan="4" style="text-align:center;color:var(--admin-muted);padding:32px">No education entries yet.</td></tr><?php endif ?>
    </tbody>
  </table>
</div>
<?php include __DIR__ . '/includes/footer.php'; ?>
