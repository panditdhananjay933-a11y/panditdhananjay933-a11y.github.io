e<?php
session_start();
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/security.php';
require_admin();
$pageTitle = 'SEO'; $activeNav = 'seo'; $success = $error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST' && csrf_verify()) {
    $keys = ['seo_site_title','seo_site_description','seo_keywords','seo_og_image','seo_twitter_handle','seo_google_site_verification','seo_canonical_url'];
    try {
        foreach ($keys as $k) {
            $v = clean($_POST[$k] ?? '', 500);
            db()->prepare('INSERT INTO site_settings (setting_key,setting_value) VALUES (?,?) ON DUPLICATE KEY UPDATE setting_value=?')->execute([$k,$v,$v]);
        }
        // Regenerate sitemap
        generateSitemap();
        $success = 'SEO settings saved. Sitemap regenerated.';
        log_activity($_SESSION['admin_id'], 'seo_update', 'SEO settings updated');
    } catch (\PDOException $e) { $error = 'DB error.'; }
}

function generateSitemap() {
    $url   = setting('site_url', 'https://panditdhananjay.com.np');
    $pages = [
        ['loc'=>'/',               'pri'=>'1.0', 'freq'=>'weekly'],
        ['loc'=>'/about.html',     'pri'=>'0.9', 'freq'=>'monthly'],
        ['loc'=>'/projects.html',  'pri'=>'0.9', 'freq'=>'weekly'],
        ['loc'=>'/resume.html',    'pri'=>'0.8', 'freq'=>'monthly'],
        ['loc'=>'/blog.html',      'pri'=>'0.7', 'freq'=>'weekly'],
        ['loc'=>'/contact.html',   'pri'=>'0.7', 'freq'=>'yearly'],
        ['loc'=>'/playground.html','pri'=>'0.5', 'freq'=>'monthly'],
    ];
    // Add published blog posts
    try {
        $posts = db()->query('SELECT slug FROM blog_posts WHERE status=\'published\'')->fetchAll();
        foreach ($posts as $p) {
            $pages[] = ['loc'=>'/blog-details.html?id='.urlencode($p['slug']),'pri'=>'0.6','freq'=>'monthly'];
        }
        $projects = db()->query('SELECT slug FROM projects WHERE is_published=1')->fetchAll();
        foreach ($projects as $p) {
            $pages[] = ['loc'=>'/project-details.html?id='.urlencode($p['slug']),'pri'=>'0.7','freq'=>'monthly'];
        }
    } catch (\PDOException $e) {}

    $xml = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n";
    $xml .= "<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n";
    foreach ($pages as $page) {
        $xml .= "  <url>\n    <loc>".rtrim($url,'/').$page['loc']."</loc>\n    <changefreq>".$page['freq']."</changefreq>\n    <priority>".$page['pri']."</priority>\n  </url>\n";
    }
    $xml .= "</urlset>";
    @file_put_contents(__DIR__ . '/../sitemap.xml', $xml);
}

$s = [];
try { foreach (db()->query('SELECT setting_key,setting_value FROM site_settings')->fetchAll() as $r) $s[$r['setting_key']] = $r['setting_value']; } catch (\PDOException $e) {}
include __DIR__ . '/includes/header.php';
?>
<div class="page-header"><div><h1>SEO Settings</h1><p>Optimize for Google Search and social sharing.</p></div></div>
<?php if ($success): ?><div class="a-alert a-alert-success"><?= e($success) ?></div><?php endif ?>
<?php if ($error):   ?><div class="a-alert a-alert-error"><?= e($error) ?></div><?php endif ?>

<div class="a-alert a-alert-info" style="margin-bottom:20px">
  <strong>Google Search Console Setup:</strong>
  1. Go to <a href="https://search.google.com/search-console" target="_blank" style="color:var(--admin-accent)">search.google.com/search-console</a> →
  2. Add property → URL prefix: <code>https://panditdhananjay.com.np</code> →
  3. Verify via DNS TXT record or HTML tag →
  4. Submit sitemap: <code><?= e(setting('site_url','https://panditdhananjay.com.np')) ?>/sitemap.xml</code>
</div>

<form method="POST">
  <?= csrf_field() ?>
  <div class="a-card" style="margin-bottom:16px">
    <h3 style="font-size:14px;font-weight:700;margin-bottom:16px">Page Identity</h3>
    <div class="a-field"><label class="a-label">Homepage SEO Title</label><input class="a-input" name="seo_site_title" value="<?= e($s['seo_site_title'] ?? 'Pandit Dhananjay — Software Developer & Creative Technologist') ?>"><p style="font-size:11px;color:var(--admin-muted);margin-top:4px">Keep under 60 characters.</p></div>
    <div class="a-field"><label class="a-label">Homepage Meta Description</label><textarea class="a-input" name="seo_site_description" rows="3"><?= e($s['seo_site_description'] ?? 'Personal portfolio of Pandit Dhananjay — software developer and creative technologist from Nepal.') ?></textarea><p style="font-size:11px;color:var(--admin-muted);margin-top:4px">Keep under 160 characters.</p></div>
    <div class="a-field"><label class="a-label">Keywords</label><input class="a-input" name="seo_keywords" value="<?= e($s['seo_keywords'] ?? 'Pandit Dhananjay, software developer Nepal, web developer portfolio') ?>"></div>
    <div class="a-field"><label class="a-label">Canonical URL</label><input class="a-input" name="seo_canonical_url" value="<?= e($s['seo_canonical_url'] ?? 'https://panditdhananjay.com.np') ?>"></div>
  </div>
  <div class="a-card" style="margin-bottom:16px">
    <h3 style="font-size:14px;font-weight:700;margin-bottom:16px">Social Sharing</h3>
    <div class="a-field"><label class="a-label">OG / Social Sharing Image URL</label><input class="a-input" name="seo_og_image" value="<?= e($s['seo_og_image'] ?? '') ?>" placeholder="https://panditdhananjay.com.np/assets/images/og-image.jpg"></div>
    <div class="a-field"><label class="a-label">Twitter Handle</label><input class="a-input" name="seo_twitter_handle" value="<?= e($s['seo_twitter_handle'] ?? '') ?>" placeholder="@yourusername"></div>
  </div>
  <div class="a-card" style="margin-bottom:16px">
    <h3 style="font-size:14px;font-weight:700;margin-bottom:16px">Google Verification</h3>
    <div class="a-field"><label class="a-label">Google Site Verification Code</label><input class="a-input" name="seo_google_site_verification" value="<?= e($s['seo_google_site_verification'] ?? '') ?>" placeholder="verification-code-from-google"></div>
    <p style="font-size:12px;color:var(--admin-muted)">Get this from Google Search Console → Verify → HTML tag method. Paste only the content attribute value.</p>
  </div>
  <div class="a-card" style="margin-bottom:16px">
    <h3 style="font-size:14px;font-weight:700;margin-bottom:16px">Sitemap</h3>
    <p style="font-size:13px;color:var(--admin-muted);margin-bottom:12px">Your sitemap is at: <a href="/sitemap.xml" target="_blank" style="color:var(--admin-accent)"><?= e(setting('site_url','https://panditdhananjay.com.np')) ?>/sitemap.xml</a></p>
    <p style="font-size:12px;color:var(--admin-muted)">Saving these settings will regenerate sitemap.xml automatically, including all published projects and blog posts.</p>
  </div>
  <button type="submit" class="a-btn a-btn-primary"><i class="ph ph-floppy-disk"></i> Save SEO Settings &amp; Regenerate Sitemap</button>
</form>
<?php include __DIR__ . '/includes/footer.php'; ?>
