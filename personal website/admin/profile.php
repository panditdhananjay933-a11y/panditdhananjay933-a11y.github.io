<?php
session_start();
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/security.php';
require_admin();

$pageTitle = 'Edit Profile';
$activeNav = 'profile';

$profile  = get_profile();
$social   = get_social_links(false);
$success  = $error = '';

// ── Handle form submissions ───────────────────────────────
if ($_SERVER['REQUEST_METHOD'] === 'POST' && csrf_verify()) {

    $action = $_POST['action'] ?? 'profile';

    if ($action === 'profile') {
        $fields = [
            'full_name'        => clean($_POST['full_name']        ?? '', 120),
            'nickname'         => clean($_POST['nickname']          ?? '', 80),
            'title'            => clean($_POST['title']             ?? '', 200),
            'tagline'          => clean($_POST['tagline']           ?? '', 255),
            'about_short'      => clean($_POST['about_short']       ?? '', 2000),
            'biography'        => clean($_POST['biography']         ?? '', 10000),
            'career_objective' => clean($_POST['career_objective']  ?? '', 1000),
            'location'         => clean($_POST['location']          ?? '', 120),
            'email'            => clean($_POST['email']             ?? '', 180),
            'phone'            => clean($_POST['phone']             ?? '', 30),
            'website'          => clean($_POST['website']           ?? '', 255),
            'availability'     => in_array($_POST['availability'] ?? '', ['open','busy','unavailable']) ? $_POST['availability'] : 'open',
            'availability_text'=> clean($_POST['availability_text'] ?? '', 120),
            'current_focus'    => clean($_POST['current_focus']     ?? '', 255),
            'philosophy'       => clean($_POST['philosophy']        ?? '', 500),
        ];

        // Handle profile photo upload
        if (!empty($_FILES['profile_photo']['name'])) {
            global $ALLOWED_IMAGE_TYPES;
            $upload = safe_upload($_FILES['profile_photo'], __DIR__ . '/../uploads/profile', $ALLOWED_IMAGE_TYPES);
            if ($upload['ok']) $fields['profile_photo'] = 'uploads/profile/' . $upload['filename'];
            else { $error = $upload['error']; }
        }

        // Handle cover photo upload
        if (!empty($_FILES['cover_photo']['name'])) {
            $upload = safe_upload($_FILES['cover_photo'], __DIR__ . '/../uploads/covers', $ALLOWED_IMAGE_TYPES ?? ['image/jpeg','image/png','image/webp']);
            if ($upload['ok']) $fields['cover_photo'] = 'uploads/covers/' . $upload['filename'];
            else { $error = $upload['error']; }
        }

        // Handle resume upload
        if (!empty($_FILES['resume_file']['name'])) {
            $upload = safe_upload($_FILES['resume_file'], __DIR__ . '/../uploads/documents', ['application/pdf']);
            if ($upload['ok']) {
                $fields['resume_file']    = 'uploads/documents/' . $upload['filename'];
                $fields['resume_version'] = clean($_POST['resume_version'] ?? '', 20);
                $fields['resume_updated'] = date('Y-m-d H:i:s');
            } else { $error = $upload['error']; }
        }

        if (!$error) {
            try {
                $sets = implode(', ', array_map(fn($k) => "`$k` = ?", array_keys($fields)));
                \db()->prepare("UPDATE profile SET $sets WHERE id = 1")->execute(array_values($fields));
                log_activity($_SESSION['admin_id'], 'profile_update', 'Profile updated', $_SERVER['REMOTE_ADDR'] ?? '');
                $success = 'Profile updated successfully.';
                $profile = get_profile();
            } catch (\PDOException $e) { $error = 'Database error: ' . $e->getMessage(); }
        }
    }

    if ($action === 'social') {
        // Delete all existing and re-insert
        try {
            \db()->exec('DELETE FROM social_links');
            $platforms = $_POST['platform'] ?? [];
            $urls      = $_POST['url']      ?? [];
            $labels    = $_POST['label']    ?? [];
            $actives   = $_POST['active']   ?? [];
            foreach ($platforms as $i => $platform) {
                if (empty($urls[$i])) continue;
                \db()->prepare('INSERT INTO social_links (platform,url,label,is_active,sort_order) VALUES (?,?,?,?,?)')
                      ->execute([
                          clean($platform,50), clean($urls[$i],500),
                          clean($labels[$i] ?? '',80),
                          isset($actives[$i]) ? 1 : 0,
                          $i
                      ]);
            }
            $success = 'Social links updated.';
            $social  = get_social_links(false);
        } catch (\PDOException $e) { $error = 'Error saving social links.'; }
    }
}

include __DIR__ . '/includes/header.php';
?>

<div class="page-header">
  <div><h1>Profile</h1><p>Manage your public profile information.</p></div>
  <a href="/index.html" target="_blank" class="a-btn a-btn-secondary"><i class="ph ph-arrow-square-out"></i> Preview Site</a>
</div>

<?php if ($success): ?><div class="a-alert a-alert-success"><?= e($success) ?></div><?php endif ?>
<?php if ($error):   ?><div class="a-alert a-alert-error"><?= e($error) ?></div><?php endif ?>

<div class="a-tabs">
  <button class="a-tab active" data-target="tab-basic">Basic Info</button>
  <button class="a-tab" data-target="tab-bio">Biography</button>
  <button class="a-tab" data-target="tab-media">Photos &amp; Resume</button>
  <button class="a-tab" data-target="tab-social">Social Links</button>
</div>

<!-- Basic Info -->
<div id="tab-basic">
<form method="POST" enctype="multipart/form-data">
  <?= csrf_field() ?><input type="hidden" name="action" value="profile">
  <div class="a-card" style="margin-bottom:16px">
    <div class="a-field-row">
      <div class="a-field"><label class="a-label">Full Name</label><input class="a-input" name="full_name" value="<?= e($profile['full_name'] ?? '') ?>" required></div>
      <div class="a-field"><label class="a-label">Nickname</label><input class="a-input" name="nickname" value="<?= e($profile['nickname'] ?? '') ?>"></div>
    </div>
    <div class="a-field"><label class="a-label">Professional Title</label><input class="a-input" name="title" value="<?= e($profile['title'] ?? '') ?>" placeholder="Software Developer &amp; Creative Technologist"></div>
    <div class="a-field"><label class="a-label">Tagline / Headline</label><input class="a-input" name="tagline" value="<?= e($profile['tagline'] ?? '') ?>" placeholder="Building Ideas Into Digital Reality."></div>
    <div class="a-field"><label class="a-label">Short About (shown on homepage)</label><textarea class="a-input" name="about_short" rows="4" placeholder="2-3 sentences about you…"><?= e($profile['about_short'] ?? '') ?></textarea></div>
    <div class="a-field"><label class="a-label">Personal Philosophy / Quote</label><input class="a-input" name="philosophy" value="<?= e($profile['philosophy'] ?? '') ?>"></div>
    <div class="a-field-row">
      <div class="a-field"><label class="a-label">Location</label><input class="a-input" name="location" value="<?= e($profile['location'] ?? '') ?>" placeholder="Nepal"></div>
      <div class="a-field"><label class="a-label">Email (public)</label><input class="a-input" type="email" name="email" value="<?= e($profile['email'] ?? '') ?>"></div>
    </div>
    <div class="a-field-row">
      <div class="a-field"><label class="a-label">Phone</label><input class="a-input" name="phone" value="<?= e($profile['phone'] ?? '') ?>"></div>
      <div class="a-field"><label class="a-label">Website</label><input class="a-input" name="website" value="<?= e($profile['website'] ?? '') ?>"></div>
    </div>
    <div class="a-field-row">
      <div class="a-field"><label class="a-label">Availability</label>
        <select class="a-input" name="availability">
          <option value="open"        <?= ($profile['availability']??'open')==='open'       ?'selected':'' ?>>Open to Opportunities</option>
          <option value="busy"        <?= ($profile['availability']??'')==='busy'            ?'selected':'' ?>>Busy / Limited</option>
          <option value="unavailable" <?= ($profile['availability']??'')==='unavailable'     ?'selected':'' ?>>Unavailable</option>
        </select>
      </div>
      <div class="a-field"><label class="a-label">Status Text</label><input class="a-input" name="availability_text" value="<?= e($profile['availability_text'] ?? 'Open to opportunities') ?>"></div>
    </div>
    <div class="a-field"><label class="a-label">Current Focus</label><input class="a-input" name="current_focus" value="<?= e($profile['current_focus'] ?? '') ?>" placeholder="Building full-stack web applications…"></div>
  </div>
  <button type="submit" class="a-btn a-btn-primary"><i class="ph ph-floppy-disk"></i> Save Profile</button>
</form>
</div>

<!-- Biography -->
<div id="tab-bio" style="display:none">
<form method="POST">
  <?= csrf_field() ?><input type="hidden" name="action" value="profile">
  <div class="a-card" style="margin-bottom:16px">
    <div class="a-field"><label class="a-label">Full Biography</label><textarea class="a-input" name="biography" rows="10"><?= e($profile['biography'] ?? '') ?></textarea></div>
    <div class="a-field"><label class="a-label">Career Objective</label><textarea class="a-input" name="career_objective" rows="4"><?= e($profile['career_objective'] ?? '') ?></textarea></div>
  </div>
  <button type="submit" class="a-btn a-btn-primary"><i class="ph ph-floppy-disk"></i> Save Biography</button>
</form>
</div>

<!-- Media -->
<div id="tab-media" style="display:none">
<form method="POST" enctype="multipart/form-data">
  <?= csrf_field() ?><input type="hidden" name="action" value="profile">
  <div class="a-card" style="margin-bottom:16px">
    <h3 style="font-size:13px;font-weight:700;margin-bottom:16px">Profile Photo</h3>
    <div style="display:flex;align-items:center;gap:20px;margin-bottom:16px">
      <?php if (!empty($profile['profile_photo'])): ?>
        <img src="/<?= e($profile['profile_photo']) ?>" class="img-preview" style="width:80px;height:80px;border-radius:50%" alt="Profile">
      <?php else: ?>
        <div style="width:80px;height:80px;border-radius:50%;background:linear-gradient(135deg,#6d28d9,#4f46e5);display:flex;align-items:center;justify-content:center;font-size:1.5rem;color:#fff;font-weight:900">PD</div>
      <?php endif ?>
      <div>
        <input type="file" id="profile_photo" name="profile_photo" accept="image/*" class="a-input" style="width:auto">
        <p style="font-size:11px;color:var(--admin-muted);margin-top:4px">JPG, PNG, WebP — max 8 MB</p>
      </div>
    </div>

    <h3 style="font-size:13px;font-weight:700;margin-bottom:16px;padding-top:16px;border-top:1px solid var(--admin-border)">Cover Photo</h3>
    <div style="margin-bottom:16px">
      <?php if (!empty($profile['cover_photo'])): ?>
        <img src="/<?= e($profile['cover_photo']) ?>" style="width:100%;max-height:160px;object-fit:cover;border-radius:8px;border:1px solid var(--admin-border);margin-bottom:10px" alt="Cover">
      <?php endif ?>
      <input type="file" id="cover_photo" name="cover_photo" accept="image/*" class="a-input" style="width:auto">
    </div>

    <h3 style="font-size:13px;font-weight:700;margin-bottom:16px;padding-top:16px;border-top:1px solid var(--admin-border)">Resume / CV</h3>
    <?php if (!empty($profile['resume_file'])): ?>
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px">
        <span style="font-size:1.5rem">📄</span>
        <div>
          <div style="font-weight:600;font-size:13px">Current: <?= e(basename($profile['resume_file'])) ?></div>
          <div style="font-size:11px;color:var(--admin-muted)">Updated: <?= $profile['resume_updated'] ? date('M j, Y', strtotime($profile['resume_updated'])) : 'Unknown' ?></div>
        </div>
        <a href="/<?= e($profile['resume_file']) ?>" download class="a-btn a-btn-secondary a-btn-sm"><i class="ph ph-download-simple"></i> Download</a>
      </div>
    <?php endif ?>
    <div class="a-field-row">
      <div class="a-field"><label class="a-label">Upload New Resume (PDF)</label><input type="file" name="resume_file" accept=".pdf,application/pdf" class="a-input" style="width:auto"></div>
      <div class="a-field"><label class="a-label">Version Label</label><input class="a-input" name="resume_version" value="<?= e($profile['resume_version'] ?? '') ?>" placeholder="v2.1"></div>
    </div>
  </div>
  <button type="submit" class="a-btn a-btn-primary"><i class="ph ph-floppy-disk"></i> Save Media</button>
</form>
</div>

<!-- Social Links -->
<div id="tab-social" style="display:none">
<form method="POST">
  <?= csrf_field() ?><input type="hidden" name="action" value="social">
  <div class="a-card" style="margin-bottom:16px">
    <div id="social-rows">
    <?php
    $defaultPlatforms = [
      ['platform'=>'github',   'label'=>'GitHub',   'icon'=>'ph ph-github-logo'],
      ['platform'=>'linkedin', 'label'=>'LinkedIn', 'icon'=>'ph ph-linkedin-logo'],
      ['platform'=>'twitter',  'label'=>'Twitter/X','icon'=>'ph ph-x-logo'],
      ['platform'=>'instagram','label'=>'Instagram','icon'=>'ph ph-instagram-logo'],
      ['platform'=>'youtube',  'label'=>'YouTube',  'icon'=>'ph ph-youtube-logo'],
      ['platform'=>'facebook', 'label'=>'Facebook', 'icon'=>'ph ph-facebook-logo'],
      ['platform'=>'email',    'label'=>'Email',    'icon'=>'ph ph-envelope'],
    ];
    // Merge with existing
    $existingMap = [];
    foreach ($social as $s) $existingMap[$s['platform']] = $s;
    $rows = array_map(fn($d) => array_merge($d, $existingMap[$d['platform']] ?? []), $defaultPlatforms);
    foreach ($rows as $i => $row):
    ?>
      <div style="display:grid;grid-template-columns:120px 1fr 80px 40px;gap:10px;align-items:center;margin-bottom:10px">
        <input class="a-input" name="platform[]" value="<?= e($row['platform']) ?>" readonly style="background:rgba(129,140,248,0.05)">
        <input class="a-input" name="url[]" value="<?= e($row['url'] ?? '') ?>" placeholder="https://...">
        <input class="a-input" name="label[]" value="<?= e($row['label'] ?? '') ?>">
        <label class="toggle-switch" title="Active">
          <input type="checkbox" name="active[<?= $i ?>]" <?= !empty($row['is_active']) || empty($row['url']) ? 'checked' : '' ?>>
          <span class="toggle-slider"></span>
        </label>
      </div>
    <?php endforeach ?>
    </div>
  </div>
  <button type="submit" class="a-btn a-btn-primary"><i class="ph ph-floppy-disk"></i> Save Social Links</button>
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
