<?php
session_start();
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/security.php';
require_admin();

$pageTitle = 'Projects';
$activeNav = 'projects';
$success = $error = '';

// ── Handle actions ────────────────────────────────────────
if ($_SERVER['REQUEST_METHOD'] === 'POST' && csrf_verify()) {
    $action = $_POST['action'] ?? '';

    if ($action === 'save') {
        $id    = (int)($_POST['id'] ?? 0);
        $title = clean($_POST['title'] ?? '', 200);
        if (!$title) { $error = 'Title is required.'; goto render; }

        $slug  = slugify($title . ($id ? '-' . $id : '-' . time()));
        $fields = [
            'title'       => $title,
            'subtitle'    => clean($_POST['subtitle']    ?? '', 255),
            'slug'        => $slug,
            'short_desc'  => clean($_POST['short_desc']  ?? '', 500),
            'description' => clean($_POST['description'] ?? '', 10000),
            'problem'     => clean($_POST['problem']     ?? '', 2000),
            'solution'    => clean($_POST['solution']    ?? '', 2000),
            'challenges'  => clean($_POST['challenges']  ?? '', 2000),
            'lessons'     => clean($_POST['lessons']     ?? '', 2000),
            'future'      => clean($_POST['future']      ?? '', 2000),
            'category'    => clean($_POST['category']    ?? 'web', 80),
            'tech_stack'  => clean($_POST['tech_stack']  ?? '', 500),
            'tags'        => clean($_POST['tags']        ?? '', 300),
            'github_url'  => clean($_POST['github_url']  ?? '', 500),
            'live_url'    => clean($_POST['live_url']    ?? '', 500),
            'role'        => clean($_POST['role']        ?? '', 120),
            'team'        => clean($_POST['team']        ?? '', 120),
            'duration'    => clean($_POST['duration']    ?? '', 80),
            'year'        => clean($_POST['year']        ?? '', 10),
            'status'      => in_array($_POST['status']??'', ['completed','in-progress','planning','archived']) ? $_POST['status'] : 'completed',
            'is_featured' => isset($_POST['is_featured']) ? 1 : 0,
            'is_published'=> isset($_POST['is_published']) ? 1 : 0,
            'in_orbit'    => isset($_POST['in_orbit']) ? 1 : 0,
        ];

        // Thumbnail upload
        if (!empty($_FILES['thumbnail']['name'])) {
            $up = safe_upload($_FILES['thumbnail'], __DIR__ . '/../uploads/projects', ['image/jpeg','image/png','image/webp']);
            if ($up['ok']) $fields['thumbnail'] = 'uploads/projects/' . $up['filename'];
            else { $error = $up['error']; goto render; }
        }

        try {
            if ($id) {
                unset($fields['slug']); // Don't change slug on edit
                $sets = implode(', ', array_map(fn($k) => "`$k`=?", array_keys($fields)));
                \db()->prepare("UPDATE projects SET $sets WHERE id=?")->execute([...array_values($fields), $id]);
                $success = 'Project updated.';
            } else {
                $cols = implode(',', array_map(fn($k) => "`$k`", array_keys($fields)));
                $phs  = implode(',', array_fill(0, count($fields), '?'));
                \db()->prepare("INSERT INTO projects ($cols) VALUES ($phs)")->execute(array_values($fields));
                $success = 'Project created.';
            }
            log_activity($_SESSION['admin_id'], 'project_save', $title);
        } catch (\PDOException $e) { $error = 'DB error: ' . $e->getMessage(); }
    }

    if ($action === 'delete' && !empty($_POST['id'])) {
        try {
            \db()->prepare('DELETE FROM projects WHERE id=?')->execute([(int)$_POST['id']]);
            $success = 'Project deleted.';
        } catch (\PDOException $e) { $error = 'Could not delete.'; }
    }

    if ($action === 'toggle_publish' && !empty($_POST['id'])) {
        try {
            $cur = (int)\db()->prepare('SELECT is_published FROM projects WHERE id=?')->execute([(int)$_POST['id']]) && \db()->query('SELECT is_published FROM projects WHERE id='.(int)$_POST['id'])->fetchColumn();
            \db()->prepare('UPDATE projects SET is_published=? WHERE id=?')->execute([$cur ? 0 : 1, (int)$_POST['id']]);
            $success = 'Project status toggled.';
        } catch (\PDOException $e) { $error = 'Error.'; }
    }
}

render:
// Load all projects
$projects = [];
try { $projects = \db()->query('SELECT * FROM projects ORDER BY sort_order, created_at DESC')->fetchAll(); }
catch (\PDOException $e) {}

// If new/edit mode
$editing = null;
if (!empty($_GET['edit'])) {
    try { $editing = \db()->prepare('SELECT * FROM projects WHERE id=?')->execute([(int)$_GET['edit']]) ? \db()->query('SELECT * FROM projects WHERE id='.(int)$_GET['edit'].' LIMIT 1')->fetch() : null; }
    catch (\PDOException $e) {}
}
$showForm = isset($_GET['new']) || $editing;

include __DIR__ . '/includes/header.php';
?>

<div class="page-header">
  <div><h1>Projects</h1><p>Manage your portfolio projects.</p></div>
  <a href="?new=1" class="a-btn a-btn-primary"><i class="ph ph-plus"></i> New Project</a>
</div>

<?php if ($success): ?><div class="a-alert a-alert-success"><?= e($success) ?></div><?php endif ?>
<?php if ($error):   ?><div class="a-alert a-alert-error"><?= e($error) ?></div><?php endif ?>

<?php if ($showForm): ?>
<div class="a-card" style="margin-bottom:24px">
  <h2 style="font-size:16px;font-weight:800;margin-bottom:20px"><?= $editing ? 'Edit Project' : 'New Project' ?></h2>
  <form method="POST" enctype="multipart/form-data">
    <?= csrf_field() ?>
    <input type="hidden" name="action" value="save">
    <?php if ($editing): ?><input type="hidden" name="id" value="<?= (int)$editing['id'] ?>"><?php endif ?>

    <div class="a-field-row">
      <div class="a-field"><label class="a-label">Title *</label><input class="a-input" name="title" value="<?= e($editing['title'] ?? '') ?>" required></div>
      <div class="a-field"><label class="a-label">Subtitle</label><input class="a-input" name="subtitle" value="<?= e($editing['subtitle'] ?? '') ?>"></div>
    </div>
    <div class="a-field"><label class="a-label">Short Description (shown in cards)</label><textarea class="a-input" name="short_desc" rows="2"><?= e($editing['short_desc'] ?? '') ?></textarea></div>
    <div class="a-field"><label class="a-label">Full Description</label><textarea class="a-input" name="description" rows="5"><?= e($editing['description'] ?? '') ?></textarea></div>

    <div class="a-field-row">
      <div class="a-field"><label class="a-label">Category</label>
        <select class="a-input" name="category">
          <?php foreach (['web','software','ai-ml','ui-ux','experiment','other'] as $cat): ?>
            <option value="<?= $cat ?>" <?= ($editing['category'] ?? 'web') === $cat ? 'selected' : '' ?>><?= ucwords(str_replace('-',' ',$cat)) ?></option>
          <?php endforeach ?>
        </select>
      </div>
      <div class="a-field"><label class="a-label">Status</label>
        <select class="a-input" name="status">
          <?php foreach (['completed','in-progress','planning','archived'] as $s): ?>
            <option value="<?= $s ?>" <?= ($editing['status'] ?? 'completed') === $s ? 'selected' : '' ?>><?= ucwords(str_replace('-',' ',$s)) ?></option>
          <?php endforeach ?>
        </select>
      </div>
    </div>

    <div class="a-field-row">
      <div class="a-field"><label class="a-label">Tech Stack (comma-separated)</label><input class="a-input" name="tech_stack" value="<?= e($editing['tech_stack'] ?? '') ?>" placeholder="JavaScript, Node.js, MongoDB"></div>
      <div class="a-field"><label class="a-label">Tags</label><input class="a-input" name="tags" value="<?= e($editing['tags'] ?? '') ?>"></div>
    </div>
    <div class="a-field-row">
      <div class="a-field"><label class="a-label">GitHub URL</label><input class="a-input" name="github_url" value="<?= e($editing['github_url'] ?? '') ?>"></div>
      <div class="a-field"><label class="a-label">Live Demo URL</label><input class="a-input" name="live_url" value="<?= e($editing['live_url'] ?? '') ?>"></div>
    </div>
    <div class="a-field-row">
      <div class="a-field"><label class="a-label">Role</label><input class="a-input" name="role" value="<?= e($editing['role'] ?? '') ?>"></div>
      <div class="a-field"><label class="a-label">Year</label><input class="a-input" name="year" value="<?= e($editing['year'] ?? date('Y')) ?>"></div>
    </div>

    <div class="a-field"><label class="a-label">Thumbnail Image</label>
      <input type="file" name="thumbnail" accept="image/*" class="a-input" style="width:auto">
      <?php if (!empty($editing['thumbnail'])): ?>
        <img src="/<?= e($editing['thumbnail']) ?>" class="img-preview" style="margin-top:8px">
      <?php endif ?>
    </div>

    <div style="display:flex;gap:24px;flex-wrap:wrap;margin:16px 0">
      <label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer">
        <input type="checkbox" name="is_published" <?= !empty($editing['is_published']) ? 'checked' : '' ?>> Published (visible to public)
      </label>
      <label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer">
        <input type="checkbox" name="is_featured" <?= !empty($editing['is_featured']) ? 'checked' : '' ?>> Featured on homepage
      </label>
      <label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer">
        <input type="checkbox" name="in_orbit" <?= !empty($editing['in_orbit']) ? 'checked' : '' ?>> Show in Orbital Universe
      </label>
    </div>

    <div style="display:flex;gap:10px">
      <button type="submit" class="a-btn a-btn-primary"><i class="ph ph-floppy-disk"></i> Save Project</button>
      <a href="/admin/projects.php" class="a-btn a-btn-secondary">Cancel</a>
    </div>
  </form>
</div>
<?php endif ?>

<!-- Projects table -->
<div class="a-card">
  <table class="a-table">
    <thead><tr><th>Title</th><th>Category</th><th>Status</th><th>Published</th><th>Featured</th><th>Actions</th></tr></thead>
    <tbody>
    <?php foreach ($projects as $p): ?>
      <tr>
        <td style="font-weight:600"><?= e($p['title']) ?></td>
        <td><span class="a-badge a-badge-blue"><?= e($p['category']) ?></span></td>
        <td><span class="a-badge <?= $p['status']==='completed'?'a-badge-green':($p['status']==='in-progress'?'a-badge-yellow':'a-badge-blue') ?>"><?= e($p['status']) ?></span></td>
        <td><?= $p['is_published'] ? '<span class="a-badge a-badge-green">Yes</span>' : '<span class="a-badge a-badge-red">No</span>' ?></td>
        <td><?= $p['is_featured'] ? '⭐' : '—' ?></td>
        <td>
          <a href="?edit=<?= $p['id'] ?>" class="a-btn a-btn-secondary a-btn-sm"><i class="ph ph-pencil"></i></a>
          <form method="POST" style="display:inline" onsubmit="return confirm('Delete this project?')">
            <?= csrf_field() ?><input type="hidden" name="action" value="delete"><input type="hidden" name="id" value="<?= $p['id'] ?>">
            <button type="submit" class="a-btn a-btn-danger a-btn-sm"><i class="ph ph-trash"></i></button>
          </form>
        </td>
      </tr>
    <?php endforeach ?>
    <?php if (!$projects): ?><tr><td colspan="6" style="text-align:center;color:var(--admin-muted);padding:32px">No projects yet. <a href="?new=1" style="color:var(--admin-accent)">Create one</a></td></tr><?php endif ?>
    </tbody>
  </table>
</div>

<?php include __DIR__ . '/includes/footer.php'; ?>
