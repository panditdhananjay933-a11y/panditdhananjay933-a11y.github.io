<?php
session_start();
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/security.php';
require_admin();
$pageTitle = 'Gallery'; $activeNav = 'gallery'; $success = $error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST' && csrf_verify()) {
    $action = $_POST['action'] ?? '';
    if ($action === 'upload' && !empty($_FILES['photos']['name'][0])) {
        $count = count($_FILES['photos']['name']);
        $uploaded = 0;
        for ($i = 0; $i < $count; $i++) {
            if ($_FILES['photos']['error'][$i] !== UPLOAD_ERR_OK) continue;
            $file = ['name'=>$_FILES['photos']['name'][$i],'type'=>$_FILES['photos']['type'][$i],'tmp_name'=>$_FILES['photos']['tmp_name'][$i],'error'=>$_FILES['photos']['error'][$i],'size'=>$_FILES['photos']['size'][$i]];
            $up = safe_upload($file, __DIR__ . '/../uploads/gallery', ['image/jpeg','image/png','image/webp']);
            if ($up['ok']) {
                try {
                    db()->prepare('INSERT INTO gallery (title,file_path,category,alt_text) VALUES (?,?,?,?)')->execute([
                        clean($_POST['title']??'', 200),
                        'uploads/gallery/' . $up['filename'],
                        clean($_POST['category']??'general', 80),
                        clean($_POST['alt_text']??'', 255)
                    ]);
                    $uploaded++;
                } catch (\PDOException $e) {}
            }
        }
        if ($uploaded) $success = $uploaded . ' photo(s) uploaded.';
    }
    if ($action === 'delete' && !empty($_POST['id'])) {
        try {
            $row = db()->query('SELECT file_path FROM gallery WHERE id='.(int)$_POST['id'].' LIMIT 1')->fetch();
            if ($row) { @unlink(__DIR__ . '/../' . $row['file_path']); db()->prepare('DELETE FROM gallery WHERE id=?')->execute([(int)$_POST['id']]); }
            $success = 'Deleted.';
        } catch (\PDOException $e) { $error = 'Error.'; }
    }
}
$photos = []; try { $photos = db()->query('SELECT * FROM gallery ORDER BY sort_order, created_at DESC')->fetchAll(); } catch (\PDOException $e) {}
include __DIR__ . '/includes/header.php';
?>
<div class="page-header"><div><h1>Photo Gallery</h1></div></div>
<?php if ($success): ?><div class="a-alert a-alert-success"><?= e($success) ?></div><?php endif ?>
<?php if ($error):   ?><div class="a-alert a-alert-error"><?= e($error) ?></div><?php endif ?>
<div class="a-card" style="margin-bottom:20px">
  <form method="POST" enctype="multipart/form-data">
    <?= csrf_field() ?><input type="hidden" name="action" value="upload">
    <div class="a-field-row">
      <div class="a-field"><label class="a-label">Photos</label><input type="file" name="photos[]" multiple accept="image/*" class="a-input" style="width:auto" required></div>
      <div class="a-field"><label class="a-label">Title</label><input class="a-input" name="title" placeholder="Optional caption"></div>
      <div class="a-field"><label class="a-label">Category</label><input class="a-input" name="category" value="general" placeholder="general, events, work…"></div>
      <div class="a-field"><label class="a-label">Alt Text</label><input class="a-input" name="alt_text" placeholder="Describe the photo"></div>
    </div>
    <button type="submit" class="a-btn a-btn-primary"><i class="ph ph-upload-simple"></i> Upload Photos</button>
  </form>
</div>
<?php if ($photos): ?>
<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:12px">
  <?php foreach ($photos as $p): ?>
  <div class="a-card" style="padding:8px;text-align:center">
    <img src="/<?= e($p['file_path']) ?>" alt="<?= e($p['alt_text']??'') ?>" style="width:100%;aspect-ratio:1;object-fit:cover;border-radius:6px">
    <div style="font-size:10px;color:var(--admin-muted);margin-top:4px"><?= e($p['title']??'') ?></div>
    <form method="POST" style="margin-top:6px" onsubmit="return confirm('Delete?')">
      <?= csrf_field() ?><input type="hidden" name="action" value="delete"><input type="hidden" name="id" value="<?= $p['id'] ?>">
      <button type="submit" class="a-btn a-btn-danger a-btn-sm"><i class="ph ph-trash"></i></button>
    </form>
  </div>
  <?php endforeach ?>
</div>
<?php else: ?><div class="a-card" style="text-align:center;padding:48px"><p style="color:var(--admin-muted)">No photos yet.</p></div><?php endif ?>
<?php include __DIR__ . '/includes/footer.php'; ?>
