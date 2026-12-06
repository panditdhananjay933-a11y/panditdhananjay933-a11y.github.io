<?php
session_start();
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/security.php';
require_admin();

$pageTitle = 'Settings';
$activeNav = 'settings';
$success = $error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST' && csrf_verify()) {
    $action = $_POST['action'] ?? 'site';

    if ($action === 'site') {
        $keys = ['site_title','site_description','site_url','footer_text','maintenance_mode','google_analytics','orbital_speed','orbital_direction'];
        try {
            foreach ($keys as $k) {
                $v = clean($_POST[$k] ?? '', 1000);
                \db()->prepare('INSERT INTO site_settings (setting_key,setting_value) VALUES (?,?) ON DUPLICATE KEY UPDATE setting_value=?')->execute([$k,$v,$v]);
            }
            $success = 'Settings saved.';
            log_activity($_SESSION['admin_id'], 'settings_update', 'Site settings updated');
        } catch (\PDOException $e) { $error = 'DB error.'; }
    }

    if ($action === 'password') {
        $current = $_POST['current_password'] ?? '';
        $new     = $_POST['new_password']     ?? '';
        $confirm = $_POST['confirm_password'] ?? '';
        if ($new !== $confirm) { $error = 'New passwords do not match.'; }
        elseif (strlen($new) < 8) { $error = 'Password must be at least 8 characters.'; }
        else {
            try {
                $admin = \db()->query('SELECT password_hash FROM admins WHERE id=' . (int)$_SESSION['admin_id'])->fetch();
                if (!$admin || !password_verify($current, $admin['password_hash'])) {
                    $error = 'Current password is incorrect.';
                } else {
                    $hash = password_hash($new, PASSWORD_BCRYPT, ['cost'=>12]);
                    \db()->prepare('UPDATE admins SET password_hash=? WHERE id=?')->execute([$hash, (int)$_SESSION['admin_id']]);
                    $success = 'Password changed successfully.';
                    log_activity($_SESSION['admin_id'], 'password_change', 'Password changed');
                }
            } catch (\PDOException $e) { $error = 'Error.'; }
        }
    }
}

// Load current settings
$settings = [];
try { foreach (\db()->query('SELECT setting_key,setting_value FROM site_settings')->fetchAll() as $r) $settings[$r['setting_key']] = $r['setting_value']; } catch (\PDOException $e) {}

include __DIR__ . '/includes/header.php';
?>

<div class="page-header"><div><h1>Settings</h1><p>Configure your website and admin account.</p></div></div>

<?php if ($success): ?><div class="a-alert a-alert-success"><?= e($success) ?></div><?php endif ?>
<?php if ($error):   ?><div class="a-alert a-alert-error"><?= e($error) ?></div><?php endif ?>

<div class="a-tabs">
  <button class="a-tab active" data-target="tab-site">Site Settings</button>
  <button class="a-tab" data-target="tab-orbital">Orbital Settings</button>
  <button class="a-tab" data-target="tab-security">Security</button>
</div>

<!-- Site Settings -->
<div id="tab-site">
<form method="POST">
  <?= csrf_field() ?><input type="hidden" name="action" value="site">
  <div class="a-card" style="margin-bottom:16px">
    <div class="a-field"><label class="a-label">Site Title</label><input class="a-input" name="site_title" value="<?= e($settings['site_title'] ?? '') ?>"></div>
    <div class="a-field"><label class="a-label">Site Description</label><textarea class="a-input" name="site_description" rows="3"><?= e($settings['site_description'] ?? '') ?></textarea></div>
    <div class="a-field"><label class="a-label">Site URL (canonical)</label><input class="a-input" name="site_url" value="<?= e($settings['site_url'] ?? 'https://panditdhananjay.com.np') ?>"></div>
    <div class="a-field"><label class="a-label">Footer Text</label><input class="a-input" name="footer_text" value="<?= e($settings['footer_text'] ?? '') ?>"></div>
    <div class="a-field"><label class="a-label">Google Analytics ID (UA- or G-)</label><input class="a-input" name="google_analytics" value="<?= e($settings['google_analytics'] ?? '') ?>" placeholder="G-XXXXXXXXXX"></div>
    <div class="a-field">
      <label style="display:flex;align-items:center;gap:10px;font-size:13px;cursor:pointer">
        <label class="toggle-switch"><input type="checkbox" name="maintenance_mode" value="1" <?= !empty($settings['maintenance_mode']) ? 'checked' : '' ?>><span class="toggle-slider"></span></label>
        Maintenance Mode (site shows offline message to public)
      </label>
    </div>
  </div>
  <button type="submit" class="a-btn a-btn-primary"><i class="ph ph-floppy-disk"></i> Save Settings</button>
</form>
</div>

<!-- Orbital Settings -->
<div id="tab-orbital" style="display:none">
<form method="POST">
  <?= csrf_field() ?><input type="hidden" name="action" value="site">
  <div class="a-card" style="margin-bottom:16px">
    <div class="a-field-row">
      <div class="a-field"><label class="a-label">Orbital Speed (0.1 – 2.0)</label><input class="a-input" type="number" name="orbital_speed" step="0.05" min="0.1" max="2" value="<?= e($settings['orbital_speed'] ?? '0.3') ?>"></div>
      <div class="a-field"><label class="a-label">Orbital Direction</label>
        <select class="a-input" name="orbital_direction">
          <option value="1"  <?= ($settings['orbital_direction']??'1')==='1'  ?'selected':'' ?>>Clockwise</option>
          <option value="-1" <?= ($settings['orbital_direction']??'')=== '-1' ?'selected':'' ?>>Counter-clockwise</option>
        </select>
      </div>
    </div>
    <p style="font-size:12px;color:var(--admin-muted)">Changes take effect immediately when visitors load or refresh the page. Use the Orbital Cards section to manage which content appears in the 3D universe.</p>
  </div>
  <button type="submit" class="a-btn a-btn-primary"><i class="ph ph-floppy-disk"></i> Save Orbital Settings</button>
</form>
</div>

<!-- Security / Password -->
<div id="tab-security" style="display:none">
<form method="POST">
  <?= csrf_field() ?><input type="hidden" name="action" value="password">
  <div class="a-card" style="margin-bottom:16px">
    <h3 style="font-size:14px;font-weight:700;margin-bottom:16px">Change Password</h3>
    <div class="a-field"><label class="a-label">Current Password</label><input class="a-input" type="password" name="current_password" required autocomplete="current-password"></div>
    <div class="a-field"><label class="a-label">New Password (min 8 characters)</label><input class="a-input" type="password" name="new_password" required minlength="8" autocomplete="new-password"></div>
    <div class="a-field"><label class="a-label">Confirm New Password</label><input class="a-input" type="password" name="confirm_password" required autocomplete="new-password"></div>
  </div>
  <button type="submit" class="a-btn a-btn-primary"><i class="ph ph-key"></i> Change Password</button>
</form>
</div>

<script>
document.querySelectorAll('.a-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.a-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('[id^="tab-"]').forEach(c => c.style.display = 'none');
    tab.classList.add('active');
    document.getElementById(tab.dataset.target).style.display = '';
  });
});
</script>

<?php include __DIR__ . '/includes/footer.php'; ?>
