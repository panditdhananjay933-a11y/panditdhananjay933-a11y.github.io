<?php
session_start();
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/security.php';
require_admin();
$pageTitle = 'Appearance'; $activeNav = 'appearance'; $success = $error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST' && csrf_verify()) {
    $keys = ['theme','primary_color','secondary_color','accent_color','bg_color','show_orbital','show_terminal','show_testimonials','show_blog_preview'];
    try {
        foreach ($keys as $k) {
            $v = clean($_POST[$k] ?? '', 50);
            db()->prepare('INSERT INTO site_settings (setting_key,setting_value) VALUES (?,?) ON DUPLICATE KEY UPDATE setting_value=?')->execute([$k,$v,$v]);
        }
        $success = 'Appearance settings saved. Refresh the site to see changes.';
        log_activity($_SESSION['admin_id'], 'appearance_update', 'Appearance updated');
    } catch (\PDOException $e) { $error = 'DB error.'; }
}

$s = [];
try { foreach (db()->query('SELECT setting_key,setting_value FROM site_settings')->fetchAll() as $r) $s[$r['setting_key']] = $r['setting_value']; } catch (\PDOException $e) {}
include __DIR__ . '/includes/header.php';
?>
<div class="page-header"><div><h1>Appearance</h1><p>Customize colors and section visibility.</p></div></div>
<?php if ($success): ?><div class="a-alert a-alert-success"><?= e($success) ?></div><?php endif ?>

<form method="POST">
  <?= csrf_field() ?>
  <div class="a-card" style="margin-bottom:16px">
    <h3 style="font-size:14px;font-weight:700;margin-bottom:16px">Color Scheme</h3>
    <div class="a-field-row">
      <div class="a-field"><label class="a-label">Theme</label>
        <select class="a-input" name="theme">
          <option value="dark"  <?= ($s['theme']??'dark')==='dark' ?'selected':'' ?>>Dark (default)</option>
          <option value="light" <?= ($s['theme']??'')==='light' ?'selected':'' ?>>Light</option>
        </select>
      </div>
      <div class="a-field">
        <label class="a-label">Primary Accent Color</label>
        <div style="display:flex;align-items:center;gap:10px">
          <input type="color" name="primary_color" value="<?= e($s['primary_color'] ?? '#6d28d9') ?>" style="width:48px;height:36px;border:1px solid var(--admin-border);border-radius:6px;cursor:pointer;background:none;padding:2px">
          <input class="a-input" value="<?= e($s['primary_color'] ?? '#6d28d9') ?>" style="flex:1" oninput="this.previousElementSibling.value=this.value">
        </div>
      </div>
    </div>
    <p style="font-size:12px;color:var(--admin-muted)">Note: To apply custom colors sitewide, update the CSS variables in <code>css/style.css</code> using the values above.</p>
  </div>

  <div class="a-card" style="margin-bottom:16px">
    <h3 style="font-size:14px;font-weight:700;margin-bottom:16px">Section Visibility</h3>
    <div style="display:flex;flex-direction:column;gap:14px">
      <?php
      $sections = [
        'show_orbital'       => 'Show 3D Orbital Universe',
        'show_terminal'      => 'Show Interactive Terminal',
        'show_testimonials'  => 'Show Testimonials Section',
        'show_blog_preview'  => 'Show Blog Preview on Homepage',
      ];
      foreach ($sections as $key => $label):
        $checked = !isset($s[$key]) || $s[$key] !== '0';
      ?>
      <label style="display:flex;align-items:center;gap:12px;font-size:13px;cursor:pointer">
        <label class="toggle-switch">
          <input type="checkbox" name="<?= $key ?>" value="1" <?= $checked?'checked':'' ?>>
          <span class="toggle-slider"></span>
        </label>
        <?= e($label) ?>
      </label>
      <?php endforeach ?>
    </div>
  </div>

  <button type="submit" class="a-btn a-btn-primary"><i class="ph ph-floppy-disk"></i> Save Appearance</button>
</form>
<?php include __DIR__ . '/includes/footer.php'; ?>
