<?php
session_start();
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/security.php';
require_admin();

$pageTitle = 'Media Library';
$activeNav = 'media';
$success = $error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST' && csrf_verify()) {
    $action = $_POST['action'] ?? '';

    if ($action === 'upload' && !empty($_FILES['files']['name'][0])) {
        $folder  = clean($_POST['folder'] ?? 'general', 40);
        $allowed = ['image/jpeg','image/png','image/webp','image/gif','application/pdf'];
        $destDir = __DIR__ . '/../uploads/' . $folder;
        $uploaded = 0;

        // Handle multiple files
        $count = count($_FILES['files']['name']);
        for ($i = 0; $i < $count; $i++) {
            if ($_FILES['files']['error'][$i] !== UPLOAD_ERR_OK) continue;
            $file = [
                'name'     => $_FILES['files']['name'][$i],
                'type'     => $_FILES['files']['type'][$i],
                'tmp_name' => $_FILES['files']['tmp_name'][$i],
                'error'    => $_FILES['files']['error'][$i],
                'size'     => $_FILES['files']['size'][$i],
            ];
            $up = safe_upload($file, $destDir, $allowed);
            if ($up['ok']) {
                try {
                    db()->prepare(
                        'INSERT INTO media (filename, original_name, file_path, file_type, file_size, folder, alt_text)
                         VALUES (?,?,?,?,?,?,?)'
                    )->execute([
                        $up['filename'],
                        $file['name'],
                        'uploads/' . $folder . '/' . $up['filename'],
                        $up['mime'],
                        $file['size'],
                        $folder,
                        clean($_POST['alt_text'] ?? '', 255)
                    ]);
                    $uploaded++;
                } catch (\PDOException $e) {}
            } else {
                $error .= $up['error'] . ' ';
            }
        }
        if ($uploaded) $success = $uploaded . ' file(s) uploaded successfully.';
    }

    if ($action === 'delete' && !empty($_POST['id'])) {
        try {
            $media = db()->prepare('SELECT * FROM media WHERE id=?');
            $media->execute([(int)$_POST['id']]);
            $row = $media->fetch();
            if ($row) {
                $fullPath = __DIR__ . '/../' . $row['file_path'];
                if (file_exists($fullPath)) @unlink($fullPath);
                db()->prepare('DELETE FROM media WHERE id=?')->execute([(int)$_POST['id']]);
                $success = 'File deleted.';
            }
        } catch (\PDOException $e) { $error = 'Could not delete.'; }
    }

    if ($action === 'update_alt' && !empty($_POST['id'])) {
        try {
            db()->prepare('UPDATE media SET alt_text=? WHERE id=?')
                ->execute([clean($_POST['alt_text'] ?? '', 255), (int)$_POST['id']]);
            $success = 'Alt text updated.';
        } catch (\PDOException $e) {}
    }
}

$folder_filter = clean($_GET['folder'] ?? 'all', 40);
$folders = ['all','profile','projects','blog','certificates','documents','covers','gallery','general'];

try {
    $sql = 'SELECT * FROM media';
    if ($folder_filter !== 'all') {
        $stmt = db()->prepare('SELECT * FROM media WHERE folder=? ORDER BY uploaded_at DESC');
        $stmt->execute([$folder_filter]);
        $media = $stmt->fetchAll();
    } else {
        $media = db()->query('SELECT * FROM media ORDER BY uploaded_at DESC')->fetchAll();
    }
} catch (\PDOException $e) { $media = []; }

include __DIR__ . '/includes/header.php';
?>

<div class="page-header">
  <div><h1>Media Library</h1><p>Upload and manage all images and documents.</p></div>
</div>

<?php if ($success): ?><div class="a-alert a-alert-success"><?= e($success) ?></div><?php endif ?>
<?php if ($error):   ?><div class="a-alert a-alert-error"><?= e($error) ?></div><?php endif ?>

<!-- Upload area -->
<div class="a-card" style="margin-bottom:20px">
  <h3 style="font-size:14px;font-weight:700;margin-bottom:16px">Upload Files</h3>
  <form method="POST" enctype="multipart/form-data">
    <?= csrf_field() ?><input type="hidden" name="action" value="upload">
    <div class="a-field-row">
      <div class="a-field">
        <label class="a-label">Files (images or PDF)</label>
        <input type="file" name="files[]" multiple accept="image/*,.pdf,application/pdf" class="a-input" style="width:auto" required>
      </div>
      <div class="a-field">
        <label class="a-label">Folder</label>
        <select class="a-input" name="folder">
          <?php foreach (['profile','projects','blog','certificates','documents','covers','gallery','general'] as $f): ?>
            <option value="<?= $f ?>"><?= ucfirst($f) ?></option>
          <?php endforeach ?>
        </select>
      </div>
      <div class="a-field">
        <label class="a-label">Alt Text</label>
        <input class="a-input" name="alt_text" placeholder="Describe the image…">
      </div>
    </div>
    <button type="submit" class="a-btn a-btn-primary"><i class="ph ph-upload-simple"></i> Upload</button>
  </form>
</div>

<!-- Folder filter -->
<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:16px">
  <?php foreach ($folders as $f): ?>
    <a href="?folder=<?= $f ?>" class="a-btn a-btn-sm <?= $folder_filter===$f?'a-btn-primary':'a-btn-secondary' ?>"><?= ucfirst($f) ?></a>
  <?php endforeach ?>
</div>

<!-- Media grid -->
<?php if ($media): ?>
<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:12px">
  <?php foreach ($media as $m): ?>
  <div class="a-card" style="padding:8px;text-align:center">
    <?php if (strpos($m['file_type'] ?? '', 'image') !== false): ?>
      <img src="/<?= e($m['file_path']) ?>" alt="<?= e($m['alt_text'] ?? '') ?>"
           style="width:100%;aspect-ratio:1;object-fit:cover;border-radius:6px;cursor:pointer"
           onclick="this.requestFullscreen()">
    <?php else: ?>
      <div style="width:100%;aspect-ratio:1;background:rgba(129,140,248,0.08);border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:2rem">📄</div>
    <?php endif ?>
    <div style="font-size:10px;color:var(--admin-muted);margin-top:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="<?= e($m['original_name'] ?? $m['filename']) ?>"><?= e($m['original_name'] ?? $m['filename']) ?></div>
    <div style="display:flex;gap:4px;margin-top:6px;justify-content:center">
      <button onclick="navigator.clipboard.writeText('/<?= e($m['file_path']) ?>').then(()=>adminToast('Path copied!'))"
              class="a-btn a-btn-secondary a-btn-sm" title="Copy path"><i class="ph ph-copy"></i></button>
      <form method="POST" style="display:inline" onsubmit="return confirm('Delete this file?')">
        <?= csrf_field() ?><input type="hidden" name="action" value="delete"><input type="hidden" name="id" value="<?= $m['id'] ?>">
        <button type="submit" class="a-btn a-btn-danger a-btn-sm"><i class="ph ph-trash"></i></button>
      </form>
    </div>
  </div>
  <?php endforeach ?>
</div>
<?php else: ?>
<div class="a-card" style="text-align:center;padding:48px"><p style="color:var(--admin-muted)">No files yet. Upload something above.</p></div>
<?php endif ?>

<?php include __DIR__ . '/includes/footer.php'; ?>
