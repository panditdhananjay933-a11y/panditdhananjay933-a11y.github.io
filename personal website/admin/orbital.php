<?php
session_start();
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/security.php';
require_admin();

$pageTitle = 'Orbital Cards';
$activeNav = 'orbital';
$success = $error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST' && csrf_verify()) {
    $action = $_POST['action'] ?? '';
    if ($action === 'save') {
        $id = (int)($_POST['id'] ?? 0);
        $fields = [
            'title'        => clean($_POST['title']       ?? '', 200),
            'subtitle'     => clean($_POST['subtitle']    ?? '', 255),
            'description'  => clean($_POST['description'] ?? '', 1000),
            'card_type'    => in_array($_POST['card_type']??'',['project','certificate','resume','profile','skill','document','custom']) ? $_POST['card_type'] : 'custom',
            'orbit_number' => min(3, max(1, (int)($_POST['orbit_number'] ?? 1))),
            'card_size'    => in_array($_POST['card_size']??'',['sm','md','lg']) ? $_POST['card_size'] : 'md',
            'link_url'     => clean($_POST['link_url']    ?? '', 500),
            'action_label' => clean($_POST['action_label']?? '', 80),
            'is_active'    => isset($_POST['is_active']) ? 1 : 0,
            'sort_order'   => (int)($_POST['sort_order']  ?? 0),
        ];
        if (!$fields['title']) { $error = 'Title required.'; goto render; }
        if (!empty($_FILES['image_path']['name'])) {
            $up = safe_upload($_FILES['image_path'], __DIR__ . '/../uploads/projects', ['image/jpeg','image/png','image/webp']);
            if ($up['ok']) $fields['image_path'] = 'uploads/projects/' . $up['filename'];
            else { $error = $up['error']; goto render; }
        }
        try {
            if ($id) {
                $sets = implode(',', array_map(fn($k) => "`$k`=?", array_keys($fields)));
                \db()->prepare("UPDATE orbital_cards SET $sets WHERE id=?")->execute([...array_values($fields), $id]);
            } else {
                $cols = implode(',', array_map(fn($k) => "`$k`", array_keys($fields)));
                $phs  = implode(',', array_fill(0, count($fields), '?'));
                \db()->prepare("INSERT INTO orbital_cards ($cols) VALUES ($phs)")->execute(array_values($fields));
            }
            $success = 'Card saved.';
        } catch (\PDOException $e) { $error = 'DB error.'; }
    }
    if ($action === 'delete' && !empty($_POST['id'])) {
        try { \db()->prepare('DELETE FROM orbital_cards WHERE id=?')->execute([(int)$_POST['id']]); $success = 'Deleted.'; }
        catch (\PDOException $e) { $error = 'Error.'; }
    }
}

render:
$cards   = [];
try { $cards = \db()->query('SELECT * FROM orbital_cards ORDER BY orbit_number, sort_order')->fetchAll(); } catch (\PDOException $e) {}
$editing = null;
if (!empty($_GET['edit'])) try { $editing = \db()->query('SELECT * FROM orbital_cards WHERE id='.(int)$_GET['edit'].' LIMIT 1')->fetch(); } catch (\PDOException $e) {}
$showForm = isset($_GET['new']) || $editing;

include __DIR__ . '/includes/header.php';
?>

<div class="page-header">
  <div><h1>Orbital Cards</h1><p>Manage what appears in the 3D portfolio universe on the homepage.</p></div>
  <a href="?new=1" class="a-btn a-btn-primary"><i class="ph ph-plus"></i> Add Card</a>
</div>

<div class="a-alert a-alert-info">Cards are automatically pulled from published projects, public documents, and certificates with "In Orbit" enabled. Use this page to add custom cards or override settings. <a href="/admin/settings.php" style="color:var(--admin-accent)">Change orbital speed →</a></div>

<?php if ($success): ?><div class="a-alert a-alert-success"><?= e($success) ?></div><?php endif ?>
<?php if ($error):   ?><div class="a-alert a-alert-error"><?= e($error) ?></div><?php endif ?>

<?php if ($showForm): ?>
<div class="a-card" style="margin-bottom:20px">
  <h2 style="font-size:16px;font-weight:800;margin-bottom:16px"><?= $editing ? 'Edit Card' : 'Add Orbital Card' ?></h2>
  <form method="POST" enctype="multipart/form-data">
    <?= csrf_field() ?><input type="hidden" name="action" value="save">
    <?php if ($editing): ?><input type="hidden" name="id" value="<?= (int)$editing['id'] ?>"><?php endif ?>
    <div class="a-field-row">
      <div class="a-field"><label class="a-label">Title *</label><input class="a-input" name="title" value="<?= e($editing['title'] ?? '') ?>" required></div>
      <div class="a-field"><label class="a-label">Subtitle</label><input class="a-input" name="subtitle" value="<?= e($editing['subtitle'] ?? '') ?>"></div>
    </div>
    <div class="a-field"><label class="a-label">Description</label><textarea class="a-input" name="description" rows="2"><?= e($editing['description'] ?? '') ?></textarea></div>
    <div class="a-field-row">
      <div class="a-field"><label class="a-label">Card Type</label>
        <select class="a-input" name="card_type">
          <?php foreach (['project','certificate','resume','profile','skill','document','custom'] as $t): ?>
            <option value="<?= $t ?>" <?= ($editing['card_type']??'custom')===$t?'selected':'' ?>><?= ucfirst($t) ?></option>
          <?php endforeach ?>
        </select>
      </div>
      <div class="a-field"><label class="a-label">Orbit Ring (1=main, 2=identity, 3=documents)</label>
        <select class="a-input" name="orbit_number">
          <option value="1" <?= ($editing['orbit_number']??1)==1?'selected':'' ?>>Orbit 1 — Main Portfolio</option>
          <option value="2" <?= ($editing['orbit_number']??1)==2?'selected':'' ?>>Orbit 2 — Professional Identity</option>
          <option value="3" <?= ($editing['orbit_number']??1)==3?'selected':'' ?>>Orbit 3 — Documents</option>
        </select>
      </div>
    </div>
    <div class="a-field-row">
      <div class="a-field"><label class="a-label">Card Size</label>
        <select class="a-input" name="card_size">
          <option value="sm" <?= ($editing['card_size']??'md')==='sm'?'selected':'' ?>>Small</option>
          <option value="md" <?= ($editing['card_size']??'md')==='md'?'selected':'' ?>>Medium</option>
          <option value="lg" <?= ($editing['card_size']??'md')==='lg'?'selected':'' ?>>Large</option>
        </select>
      </div>
      <div class="a-field"><label class="a-label">Sort Order</label><input class="a-input" type="number" name="sort_order" value="<?= (int)($editing['sort_order'] ?? 0) ?>"></div>
    </div>
    <div class="a-field-row">
      <div class="a-field"><label class="a-label">Link URL</label><input class="a-input" name="link_url" value="<?= e($editing['link_url'] ?? '') ?>" placeholder="projects.html or https://..."></div>
      <div class="a-field"><label class="a-label">Action Button Label</label><input class="a-input" name="action_label" value="<?= e($editing['action_label'] ?? '') ?>" placeholder="View Project"></div>
    </div>
    <div class="a-field"><label class="a-label">Card Image</label>
      <input type="file" name="image_path" accept="image/*" class="a-input" style="width:auto">
      <?php if (!empty($editing['image_path'])): ?><img src="/<?= e($editing['image_path']) ?>" class="img-preview" style="margin-top:8px"><?php endif ?>
    </div>
    <div style="margin:16px 0"><label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer"><input type="checkbox" name="is_active" <?= !isset($editing)||!empty($editing['is_active'])?'checked':'' ?>> Active (show in orbital universe)</label></div>
    <div style="display:flex;gap:10px"><button type="submit" class="a-btn a-btn-primary"><i class="ph ph-floppy-disk"></i> Save Card</button><a href="/admin/orbital.php" class="a-btn a-btn-secondary">Cancel</a></div>
  </form>
</div>
<?php endif ?>

<div class="a-card">
  <table class="a-table">
    <thead><tr><th>Card</th><th>Type</th><th>Orbit</th><th>Size</th><th>Active</th><th>Actions</th></tr></thead>
    <tbody>
    <?php foreach ($cards as $c): ?>
      <tr>
        <td style="font-weight:600">
          <?php if ($c['image_path']): ?><img src="/<?= e($c['image_path']) ?>" style="width:32px;height:32px;object-fit:cover;border-radius:4px;vertical-align:middle;margin-right:8px"><?php endif ?>
          <?= e($c['title']) ?><br><span style="font-size:11px;color:var(--admin-muted);font-weight:400"><?= e($c['subtitle']) ?></span>
        </td>
        <td><span class="a-badge a-badge-blue"><?= e($c['card_type']) ?></span></td>
        <td><?= e($c['orbit_number']) ?></td>
        <td><?= e($c['card_size']) ?></td>
        <td><?= $c['is_active'] ? '<span class="a-badge a-badge-green">Yes</span>' : '<span class="a-badge a-badge-red">No</span>' ?></td>
        <td><a href="?edit=<?= $c['id'] ?>" class="a-btn a-btn-secondary a-btn-sm"><i class="ph ph-pencil"></i></a>
          <form method="POST" style="display:inline" onsubmit="return confirm('Delete?')"><?= csrf_field() ?><input type="hidden" name="action" value="delete"><input type="hidden" name="id" value="<?= $c['id'] ?>"><button type="submit" class="a-btn a-btn-danger a-btn-sm"><i class="ph ph-trash"></i></button></form>
        </td>
      </tr>
    <?php endforeach ?>
    <?php if (!$cards): ?><tr><td colspan="6" style="text-align:center;color:var(--admin-muted);padding:32px">No custom cards. Auto-cards come from projects/documents/certificates with "In Orbit" enabled.</td></tr><?php endif ?>
    </tbody>
  </table>
</div>

<?php include __DIR__ . '/includes/footer.php'; ?>
