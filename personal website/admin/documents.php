<?php
session_start();
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/security.php';
require_admin();

$pageTitle = 'Documents';
$activeNav = 'documents';
$success = $error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST' && csrf_verify()) {
    $action = $_POST['action'] ?? '';

    if ($action === 'save') {
        $id    = (int)($_POST['id'] ?? 0);
        $title = clean($_POST['title'] ?? '', 200);
        if (!$title) { $error = 'Title is required.'; goto render; }

        $fields = [
            'title'       => $title,
            'description' => clean($_POST['description'] ?? '', 1000),
            'category'    => clean($_POST['category']    ?? 'other', 50),
            'is_public'   => isset($_POST['is_public']) ? 1 : 0,
            'in_orbit'    => isset($_POST['in_orbit'])  ? 1 : 0,
        ];

        // Document file upload
        if (!empty($_FILES['doc_file']['name'])) {
            $up = safe_upload($_FILES['doc_file'], __DIR__ . '/../uploads/documents', ['application/pdf','image/jpeg','image/png']);
            if ($up['ok']) {
                $fields['file_path'] = 'uploads/documents/' . $up['filename'];
                $fields['file_size'] = $_FILES['doc_file']['size'];
            } else { $error = $up['error']; goto render; }
        } elseif (!$id) {
            $error = 'Please upload a file.'; goto render;
        }

        // Thumbnail
        if (!empty($_FILES['thumbnail']['name'])) {
            $up = safe_upload($_FILES['thumbnail'], __DIR__ . '/../uploads/documents', ['image/jpeg','image/png','image/webp']);
            if ($up['ok']) $fields['thumbnail'] = 'uploads/documents/' . $up['filename'];
        }

        try {
            if ($id) {
                $sets = implode(',', array_map(fn($k) => "`$k`=?", array_keys($fields)));
                \db()->prepare("UPDATE documents SET $sets WHERE id=?")->execute([...array_values($fields), $id]);
                $success = 'Document updated.';
            } else {
                $cols = implode(',', array_map(fn($k) => "`$k`", array_keys($fields)));
                $phs  = implode(',', array_fill(0, count($fields), '?'));
                \db()->prepare("INSERT INTO documents ($cols) VALUES ($phs)")->execute(array_values($fields));
                $success = 'Document uploaded.';
            }
            log_activity($_SESSION['admin_id'], 'document_save', $title);
        } catch (\PDOException $e) { $error = 'DB error.'; }
    }

    if ($action === 'delete' && !empty($_POST['id'])) {
        try {
            \db()->prepare('DELETE FROM documents WHERE id=?')->execute([(int)$_POST['id']]);
            $success = 'Deleted.';
        } catch (\PDOException $e) { $error = 'Could not delete.'; }
    }
}

render:
$docs    = [];
try { $docs = \db()->query('SELECT * FROM documents ORDER BY sort_order, created_at DESC')->fetchAll(); } catch (\PDOException $e) {}
$editing = null;
if (!empty($_GET['edit'])) try { $editing = \db()->query('SELECT * FROM documents WHERE id='.(int)$_GET['edit'].' LIMIT 1')->fetch(); } catch (\PDOException $e) {}
$showForm = isset($_GET['new']) || $editing;

include __DIR__ . '/includes/header.php';
?>

<div class="page-header">
  <div><h1>Documents</h1><p>Upload and manage your resume, certificates, reports, and portfolio documents.</p></div>
  <a href="?new=1" class="a-btn a-btn-primary"><i class="ph ph-file-plus"></i> Upload Document</a>
</div>

<?php if ($success): ?><div class="a-alert a-alert-success"><?= e($success) ?></div><?php endif ?>
<?php if ($error):   ?><div class="a-alert a-alert-error"><?= e($error) ?></div><?php endif ?>

<?php if ($showForm): ?>
<div class="a-card" style="margin-bottom:24px">
  <h2 style="font-size:16px;font-weight:800;margin-bottom:20px"><?= $editing ? 'Edit Document' : 'Upload New Document' ?></h2>
  <form method="POST" enctype="multipart/form-data">
    <?= csrf_field() ?><input type="hidden" name="action" value="save">
    <?php if ($editing): ?><input type="hidden" name="id" value="<?= (int)$editing['id'] ?>"><?php endif ?>

    <div class="a-field-row">
      <div class="a-field"><label class="a-label">Title *</label><input class="a-input" name="title" value="<?= e($editing['title'] ?? '') ?>" required></div>
      <div class="a-field"><label class="a-label">Category</label>
        <select class="a-input" name="category">
          <?php foreach (['resume','cv','certificate','project-report','research','portfolio','academic','other'] as $cat): ?>
            <option value="<?= $cat ?>" <?= ($editing['category'] ?? 'other') === $cat ? 'selected' : '' ?>><?= ucwords(str_replace('-',' ',$cat)) ?></option>
          <?php endforeach ?>
        </select>
      </div>
    </div>
    <div class="a-field"><label class="a-label">Description</label><textarea class="a-input" name="description" rows="3"><?= e($editing['description'] ?? '') ?></textarea></div>

    <div class="a-field"><label class="a-label">Document File (PDF or Image)</label>
      <input type="file" name="doc_file" accept=".pdf,.jpg,.png,application/pdf,image/*" class="a-input" style="width:auto">
      <?php if (!empty($editing['file_path'])): ?>
        <div style="margin-top:8px;font-size:12px;color:var(--admin-muted)">Current: <?= e(basename($editing['file_path'])) ?> <a href="/<?= e($editing['file_path']) ?>" target="_blank" style="color:var(--admin-accent)">View</a></div>
      <?php endif ?>
    </div>
    <div class="a-field"><label class="a-label">Thumbnail Image (optional)</label>
      <input type="file" name="thumbnail" accept="image/*" class="a-input" style="width:auto">
      <?php if (!empty($editing['thumbnail'])): ?><img src="/<?= e($editing['thumbnail']) ?>" class="img-preview" style="margin-top:8px"><?php endif ?>
    </div>

    <div style="display:flex;gap:24px;margin:16px 0">
      <label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer"><input type="checkbox" name="is_public" <?= !isset($editing) || !empty($editing['is_public']) ? 'checked' : '' ?>> Publicly visible</label>
      <label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer"><input type="checkbox" name="in_orbit" <?= !isset($editing) || !empty($editing['in_orbit']) ? 'checked' : '' ?>> Show in Orbital Universe</label>
    </div>

    <div style="display:flex;gap:10px">
      <button type="submit" class="a-btn a-btn-primary"><i class="ph ph-floppy-disk"></i> Save Document</button>
      <a href="/admin/documents.php" class="a-btn a-btn-secondary">Cancel</a>
    </div>
  </form>
</div>
<?php endif ?>

<div class="a-card">
  <table class="a-table">
    <thead><tr><th>Title</th><th>Category</th><th>Public</th><th>In Orbit</th><th>Uploaded</th><th>Actions</th></tr></thead>
    <tbody>
    <?php foreach ($docs as $d): ?>
      <tr>
        <td style="font-weight:600">
          <?= e($d['title']) ?>
          <br><span style="font-size:11px;color:var(--admin-muted)"><?= e(basename($d['file_path'])) ?></span>
        </td>
        <td><span class="a-badge a-badge-blue"><?= e($d['category']) ?></span></td>
        <td><?= $d['is_public'] ? '<span class="a-badge a-badge-green">Yes</span>' : '<span class="a-badge a-badge-red">No</span>' ?></td>
        <td><?= $d['in_orbit']  ? '🌐' : '—' ?></td>
        <td style="font-size:12px;color:var(--admin-muted)"><?= date('M j, Y', strtotime($d['created_at'])) ?></td>
        <td style="white-space:nowrap">
          <a href="/<?= e($d['file_path']) ?>" target="_blank" class="a-btn a-btn-secondary a-btn-sm"><i class="ph ph-eye"></i></a>
          <a href="?edit=<?= $d['id'] ?>" class="a-btn a-btn-secondary a-btn-sm"><i class="ph ph-pencil"></i></a>
          <form method="POST" style="display:inline" onsubmit="return confirm('Delete this document?')">
            <?= csrf_field() ?><input type="hidden" name="action" value="delete"><input type="hidden" name="id" value="<?= $d['id'] ?>">
            <button type="submit" class="a-btn a-btn-danger a-btn-sm"><i class="ph ph-trash"></i></button>
          </form>
        </td>
      </tr>
    <?php endforeach ?>
    <?php if (!$docs): ?><tr><td colspan="6" style="text-align:center;color:var(--admin-muted);padding:32px">No documents yet. <a href="?new=1" style="color:var(--admin-accent)">Upload one</a></td></tr><?php endif ?>
    </tbody>
  </table>
</div>

<?php include __DIR__ . '/includes/footer.php'; ?>
