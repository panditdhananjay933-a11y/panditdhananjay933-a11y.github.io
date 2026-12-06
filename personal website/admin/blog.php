<?php
session_start();
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/security.php';
require_admin();

$pageTitle = 'Blog';
$activeNav = 'blog';
$success = $error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST' && csrf_verify()) {
    $action = $_POST['action'] ?? '';
    if ($action === 'save') {
        $id    = (int)($_POST['id'] ?? 0);
        $title = clean($_POST['title'] ?? '', 255);
        if (!$title) { $error = 'Title required.'; goto render; }
        $fields = [
            'title'           => $title,
            'slug'            => slugify($title . ($id ? '-' . $id : '-' . time())),
            'excerpt'         => clean($_POST['excerpt']         ?? '', 600),
            'content'         => clean($_POST['content']         ?? '', 100000),
            'category'        => clean($_POST['category']        ?? 'general', 80),
            'tags'            => clean($_POST['tags']            ?? '', 300),
            'read_time'       => clean($_POST['read_time']       ?? '', 20),
            'seo_title'       => clean($_POST['seo_title']       ?? '', 255),
            'seo_description' => clean($_POST['seo_description'] ?? '', 400),
            'status'          => ($_POST['status'] ?? '') === 'published' ? 'published' : 'draft',
        ];
        if ($fields['status'] === 'published' && $id) {
            // Keep existing published_at if already set
        } elseif ($fields['status'] === 'published') {
            $fields['published_at'] = date('Y-m-d H:i:s');
        }
        if (!empty($_FILES['thumbnail']['name'])) {
            $up = safe_upload($_FILES['thumbnail'], __DIR__ . '/../uploads/blog', ['image/jpeg','image/png','image/webp']);
            if ($up['ok']) $fields['thumbnail'] = 'uploads/blog/' . $up['filename'];
            else { $error = $up['error']; goto render; }
        }
        try {
            if ($id) {
                unset($fields['slug']);
                $sets = implode(',', array_map(fn($k) => "`$k`=?", array_keys($fields)));
                \db()->prepare("UPDATE blog_posts SET $sets WHERE id=?")->execute([...array_values($fields), $id]);
            } else {
                $cols = implode(',', array_map(fn($k) => "`$k`", array_keys($fields)));
                $phs  = implode(',', array_fill(0, count($fields), '?'));
                \db()->prepare("INSERT INTO blog_posts ($cols) VALUES ($phs)")->execute(array_values($fields));
            }
            $success = 'Article saved.';
            log_activity($_SESSION['admin_id'], 'blog_save', $title);
        } catch (\PDOException $e) { $error = 'DB error.'; }
    }
    if ($action === 'delete' && !empty($_POST['id'])) {
        try { \db()->prepare('DELETE FROM blog_posts WHERE id=?')->execute([(int)$_POST['id']]); $success = 'Deleted.'; }
        catch (\PDOException $e) { $error = 'Error.'; }
    }
}

render:
$posts   = [];
try { $posts = \db()->query('SELECT * FROM blog_posts ORDER BY created_at DESC')->fetchAll(); } catch (\PDOException $e) {}
$editing = null;
if (!empty($_GET['edit'])) try { $editing = \db()->query('SELECT * FROM blog_posts WHERE id='.(int)$_GET['edit'].' LIMIT 1')->fetch(); } catch (\PDOException $e) {}
$showForm = isset($_GET['new']) || $editing;

include __DIR__ . '/includes/header.php';
?>

<div class="page-header">
  <div><h1>Blog</h1><p>Write and publish articles.</p></div>
  <a href="?new=1" class="a-btn a-btn-primary"><i class="ph ph-plus"></i> New Article</a>
</div>

<?php if ($success): ?><div class="a-alert a-alert-success"><?= e($success) ?></div><?php endif ?>
<?php if ($error):   ?><div class="a-alert a-alert-error"><?= e($error) ?></div><?php endif ?>

<?php if ($showForm): ?>
<div class="a-card" style="margin-bottom:20px">
  <h2 style="font-size:16px;font-weight:800;margin-bottom:16px"><?= $editing ? 'Edit Article' : 'Write New Article' ?></h2>
  <form method="POST" enctype="multipart/form-data">
    <?= csrf_field() ?><input type="hidden" name="action" value="save">
    <?php if ($editing): ?><input type="hidden" name="id" value="<?= (int)$editing['id'] ?>"><?php endif ?>

    <div class="a-field"><label class="a-label">Title *</label><input class="a-input" name="title" value="<?= e($editing['title'] ?? '') ?>" required style="font-size:18px;font-weight:700"></div>
    <div class="a-field"><label class="a-label">Excerpt / Summary</label><textarea class="a-input" name="excerpt" rows="2"><?= e($editing['excerpt'] ?? '') ?></textarea></div>
    <div class="a-field"><label class="a-label">Full Content</label><textarea class="a-input" name="content" rows="16" placeholder="Write your article here. Use plain text or HTML."><?= e($editing['content'] ?? '') ?></textarea></div>

    <div class="a-field-row">
      <div class="a-field"><label class="a-label">Category</label><input class="a-input" name="category" value="<?= e($editing['category'] ?? 'web-development') ?>" placeholder="web-development"></div>
      <div class="a-field"><label class="a-label">Tags (comma-separated)</label><input class="a-input" name="tags" value="<?= e($editing['tags'] ?? '') ?>"></div>
    </div>
    <div class="a-field-row">
      <div class="a-field"><label class="a-label">Read Time</label><input class="a-input" name="read_time" value="<?= e($editing['read_time'] ?? '') ?>" placeholder="5 min read"></div>
      <div class="a-field"><label class="a-label">Status</label>
        <select class="a-input" name="status">
          <option value="draft"     <?= ($editing['status']??'draft')==='draft'     ?'selected':'' ?>>Draft</option>
          <option value="published" <?= ($editing['status']??'')==='published' ?'selected':'' ?>>Published</option>
        </select>
      </div>
    </div>
    <div class="a-field"><label class="a-label">Featured Thumbnail</label>
      <input type="file" name="thumbnail" accept="image/*" class="a-input" style="width:auto">
      <?php if (!empty($editing['thumbnail'])): ?><img src="/<?= e($editing['thumbnail']) ?>" class="img-preview" style="margin-top:8px"><?php endif ?>
    </div>
    <div class="a-field-row" style="margin-top:16px">
      <div class="a-field"><label class="a-label">SEO Title</label><input class="a-input" name="seo_title" value="<?= e($editing['seo_title'] ?? '') ?>"></div>
      <div class="a-field"><label class="a-label">SEO Description</label><input class="a-input" name="seo_description" value="<?= e($editing['seo_description'] ?? '') ?>"></div>
    </div>
    <div style="display:flex;gap:10px"><button type="submit" class="a-btn a-btn-primary"><i class="ph ph-floppy-disk"></i> Save Article</button><a href="/admin/blog.php" class="a-btn a-btn-secondary">Cancel</a></div>
  </form>
</div>
<?php endif ?>

<div class="a-card">
  <table class="a-table">
    <thead><tr><th>Title</th><th>Category</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
    <tbody>
    <?php foreach ($posts as $p): ?>
      <tr>
        <td style="font-weight:600">
          <?php if ($p['thumbnail']): ?><img src="/<?= e($p['thumbnail']) ?>" style="width:36px;height:36px;object-fit:cover;border-radius:4px;vertical-align:middle;margin-right:8px"><?php endif ?>
          <?= e($p['title']) ?>
        </td>
        <td><?= e($p['category']) ?></td>
        <td><?= $p['status']==='published' ? '<span class="a-badge a-badge-green">Published</span>' : '<span class="a-badge a-badge-yellow">Draft</span>' ?></td>
        <td style="font-size:12px;color:var(--admin-muted)"><?= $p['published_at'] ? date('M j, Y', strtotime($p['published_at'])) : '—' ?></td>
        <td><a href="?edit=<?= $p['id'] ?>" class="a-btn a-btn-secondary a-btn-sm"><i class="ph ph-pencil"></i></a>
          <form method="POST" style="display:inline" onsubmit="return confirm('Delete?')"><?= csrf_field() ?><input type="hidden" name="action" value="delete"><input type="hidden" name="id" value="<?= $p['id'] ?>"><button type="submit" class="a-btn a-btn-danger a-btn-sm"><i class="ph ph-trash"></i></button></form>
        </td>
      </tr>
    <?php endforeach ?>
    <?php if (!$posts): ?><tr><td colspan="5" style="text-align:center;color:var(--admin-muted);padding:32px">No articles yet.</td></tr><?php endif ?>
    </tbody>
  </table>
</div>

<?php include __DIR__ . '/includes/footer.php'; ?>
