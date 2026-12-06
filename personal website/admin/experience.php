<?php
session_start();
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/security.php';
require_admin();

$pageTitle = 'Experience';
$activeNav = 'experience';
$success = $error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST' && csrf_verify()) {
    $action = $_POST['action'] ?? '';
    if ($action === 'save') {
        $id = (int)($_POST['id'] ?? 0);
        $fields = [
            'job_title'    => clean($_POST['job_title']    ?? '', 150),
            'organization' => clean($_POST['organization'] ?? '', 200),
            'type'         => in_array($_POST['type']??'',['work','internship','freelance','volunteer'])?$_POST['type']:'work',
            'start_date'   => clean($_POST['start_date']   ?? '', 20),
            'end_date'     => clean($_POST['end_date']     ?? '', 20),
            'is_current'   => isset($_POST['is_current']) ? 1 : 0,
            'location'     => clean($_POST['location']     ?? '', 120),
            'description'  => clean($_POST['description']  ?? '', 2000),
            'achievements' => clean($_POST['achievements'] ?? '', 2000),
            'skills_used'  => clean($_POST['skills_used']  ?? '', 500),
            'is_active'    => isset($_POST['is_active']) ? 1 : 0,
            'sort_order'   => (int)($_POST['sort_order']   ?? 0),
        ];
        if (!$fields['job_title']) { $error = 'Job title required.'; goto render; }
        try {
            if ($id) {
                $sets = implode(',', array_map(fn($k) => "`$k`=?", array_keys($fields)));
                db()->prepare("UPDATE experience SET $sets WHERE id=?")->execute([...array_values($fields), $id]);
            } else {
                $cols = implode(',', array_map(fn($k) => "`$k`", array_keys($fields)));
                $phs  = implode(',', array_fill(0, count($fields), '?'));
                db()->prepare("INSERT INTO experience ($cols) VALUES ($phs)")->execute(array_values($fields));
            }
            $success = 'Saved.';
        } catch (\PDOException $e) { $error = 'DB error.'; }
    }
    if ($action === 'delete' && !empty($_POST['id'])) {
        try { db()->prepare('DELETE FROM experience WHERE id=?')->execute([(int)$_POST['id']]); $success = 'Deleted.'; }
        catch (\PDOException $e) { $error = 'Error.'; }
    }
}

render:
$items   = [];
try { $items = db()->query('SELECT * FROM experience ORDER BY sort_order, is_current DESC, start_date DESC')->fetchAll(); } catch (\PDOException $e) {}
$editing = null;
if (!empty($_GET['edit'])) try { $editing = db()->query('SELECT * FROM experience WHERE id='.(int)$_GET['edit'].' LIMIT 1')->fetch(); } catch (\PDOException $e) {}
$showForm = isset($_GET['new']) || $editing;

include __DIR__ . '/includes/header.php';
?>
<div class="page-header"><div><h1>Experience</h1><p>Work history, internships, and freelance projects.</p></div><a href="?new=1" class="a-btn a-btn-primary"><i class="ph ph-plus"></i> Add Experience</a></div>
<?php if ($success): ?><div class="a-alert a-alert-success"><?= e($success) ?></div><?php endif ?>
<?php if ($error):   ?><div class="a-alert a-alert-error"><?= e($error) ?></div><?php endif ?>

<?php if ($showForm): ?>
<div class="a-card" style="margin-bottom:20px">
  <h2 style="font-size:16px;font-weight:800;margin-bottom:16px"><?= $editing ? 'Edit' : 'Add' ?> Experience</h2>
  <form method="POST">
    <?= csrf_field() ?><input type="hidden" name="action" value="save">
    <?php if ($editing): ?><input type="hidden" name="id" value="<?= (int)$editing['id'] ?>"><?php endif ?>
    <div class="a-field-row">
      <div class="a-field"><label class="a-label">Job Title *</label><input class="a-input" name="job_title" value="<?= e($editing['job_title'] ?? '') ?>" required></div>
      <div class="a-field"><label class="a-label">Organization *</label><input class="a-input" name="organization" value="<?= e($editing['organization'] ?? '') ?>" required></div>
    </div>
    <div class="a-field-row">
      <div class="a-field"><label class="a-label">Type</label>
        <select class="a-input" name="type">
          <?php foreach (['work','internship','freelance','volunteer'] as $t): ?>
            <option value="<?= $t ?>" <?= ($editing['type']??'work')===$t?'selected':'' ?>><?= ucfirst($t) ?></option>
          <?php endforeach ?>
        </select>
      </div>
      <div class="a-field"><label class="a-label">Location</label><input class="a-input" name="location" value="<?= e($editing['location'] ?? '') ?>" placeholder="City, Country or Remote"></div>
    </div>
    <div class="a-field-row">
      <div class="a-field"><label class="a-label">Start Date</label><input class="a-input" name="start_date" value="<?= e($editing['start_date'] ?? '') ?>" placeholder="January 2023"></div>
      <div class="a-field"><label class="a-label">End Date</label><input class="a-input" name="end_date" value="<?= e($editing['end_date'] ?? '') ?>" placeholder="December 2023 or leave blank if current"></div>
    </div>
    <div class="a-field"><label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer"><input type="checkbox" name="is_current" <?= !empty($editing['is_current'])?'checked':'' ?>> Currently working here</label></div>
    <div class="a-field"><label class="a-label">Description / Responsibilities</label><textarea class="a-input" name="description" rows="4"><?= e($editing['description'] ?? '') ?></textarea></div>
    <div class="a-field"><label class="a-label">Key Achievements (one per line)</label><textarea class="a-input" name="achievements" rows="3"><?= e($editing['achievements'] ?? '') ?></textarea></div>
    <div class="a-field"><label class="a-label">Skills Used (comma-separated)</label><input class="a-input" name="skills_used" value="<?= e($editing['skills_used'] ?? '') ?>"></div>
    <div class="a-field-row">
      <div class="a-field"><label class="a-label">Sort Order</label><input class="a-input" type="number" name="sort_order" value="<?= (int)($editing['sort_order']??0) ?>"></div>
      <div class="a-field" style="display:flex;align-items:center;gap:10px;padding-top:28px"><label class="toggle-switch"><input type="checkbox" name="is_active" <?= !isset($editing)||!empty($editing['is_active'])?'checked':'' ?>><span class="toggle-slider"></span></label><span style="font-size:13px">Active</span></div>
    </div>
    <div style="display:flex;gap:10px"><button type="submit" class="a-btn a-btn-primary"><i class="ph ph-floppy-disk"></i> Save</button><a href="/admin/experience.php" class="a-btn a-btn-secondary">Cancel</a></div>
  </form>
</div>
<?php endif ?>

<div class="a-card">
  <table class="a-table">
    <thead><tr><th>Role</th><th>Organization</th><th>Type</th><th>Period</th><th>Active</th><th>Actions</th></tr></thead>
    <tbody>
    <?php foreach ($items as $e): ?>
      <tr>
        <td style="font-weight:600"><?= e($e['job_title']) ?><?= $e['is_current']?' <span class="a-badge a-badge-green">Current</span>':'' ?></td>
        <td><?= e($e['organization']) ?></td>
        <td><span class="a-badge a-badge-blue"><?= e($e['type']) ?></span></td>
        <td style="font-size:12px;color:var(--admin-muted)"><?= e($e['start_date']) ?> — <?= $e['is_current']?'Present':e($e['end_date']) ?></td>
        <td><?= $e['is_active']?'<span class="a-badge a-badge-green">Yes</span>':'<span class="a-badge a-badge-red">No</span>' ?></td>
        <td><a href="?edit=<?= $e['id'] ?>" class="a-btn a-btn-secondary a-btn-sm"><i class="ph ph-pencil"></i></a>
          <form method="POST" style="display:inline" onsubmit="return confirm('Delete?')"><?= csrf_field() ?><input type="hidden" name="action" value="delete"><input type="hidden" name="id" value="<?= $e['id'] ?>"><button type="submit" class="a-btn a-btn-danger a-btn-sm"><i class="ph ph-trash"></i></button></form>
        </td>
      </tr>
    <?php endforeach ?>
    <?php if (!$items): ?><tr><td colspan="6" style="text-align:center;color:var(--admin-muted);padding:32px">No experience entries yet.</td></tr><?php endif ?>
    </tbody>
  </table>
</div>
<?php include __DIR__ . '/includes/footer.php'; ?>
