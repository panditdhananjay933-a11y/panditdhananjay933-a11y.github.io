# Pandit Dhananjay — Personal Website

**Live URL:** https://panditdhananjay.com.np  
**Admin:** https://panditdhananjay.com.np/admin/

A complete, premium personal website with:
- 3D Holographic Orbital Portfolio Universe
- Full PHP/MySQL Admin Dashboard
- Google SEO optimisation
- Complete content management (no code editing needed)

---

## Quick Start (Local Static Preview)

Open `index.html` directly in a browser. The site works without PHP using static data files.

---

## Full Deployment (with Admin Dashboard)

### Requirements
- PHP 8.0+ with PDO, GD, finfo extensions
- MySQL 5.7+ or MariaDB 10.4+
- Apache (with mod_rewrite) or Nginx
- HTTPS (required for secure admin sessions)

### Step 1 — Upload Files
Upload all files to your hosting `public_html/` folder via FTP or cPanel File Manager.

### Step 2 — Create Database
In cPanel → MySQL Databases (or phpMyAdmin):
```sql
CREATE DATABASE panditdhananjay CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'pduser'@'localhost' IDENTIFIED BY 'YourStrongPassword';
GRANT ALL PRIVILEGES ON panditdhananjay.* TO 'pduser'@'localhost';
FLUSH PRIVILEGES;
```
Then import: `database/schema.sql`

### Step 3 — Configure Database
Edit `includes/database.php` or set environment variables on your server:
```php
define('DB_HOST', 'localhost');
define('DB_NAME', 'panditdhananjay');
define('DB_USER', 'pduser');
define('DB_PASS', 'YourStrongPassword');
```

### Step 4 — Set Upload Folder Permissions
```bash
chmod 755 uploads/
chmod 755 uploads/profile/ uploads/projects/ uploads/blog/
chmod 755 uploads/certificates/ uploads/documents/ uploads/covers/ uploads/gallery/
```

### Step 5 — Create Admin Account
Visit: `https://panditdhananjay.com.np/admin/setup.php`  
Create your username, email, and password.  
**Delete `admin/setup.php` immediately after.**

### Step 6 — Login to Admin
Visit: `https://panditdhananjay.com.np/admin/`  
Login with the credentials you just created.

### Step 7 — Fill Your Profile
1. Admin → **Profile** → Edit your name, bio, photo, resume
2. Admin → **Skills** → Add your technologies
3. Admin → **Projects** → Add your projects (tick "Published" and "In Orbit")
4. Admin → **Experience** → Add your work history
5. Admin → **Education** → Add your degrees
6. Admin → **Certificates** → Upload your certificates
7. Admin → **Documents** → Upload your resume PDF
8. Admin → **Social Links** → Add your GitHub, LinkedIn, etc.

---

## Google Search Console Setup

1. Go to https://search.google.com/search-console
2. Click **Add Property** → URL prefix: `https://panditdhananjay.com.np`
3. Choose **DNS verification** (recommended for .com.np):
   - Add a TXT record to your domain DNS:  
     `google-site-verification=XXXXX`
4. Or use **HTML tag** method → paste the code into Admin → SEO → Google Verification
5. After verification → **Sitemaps** → Submit: `https://panditdhananjay.com.np/sitemap.xml`
6. Use **URL Inspection** to request indexing of your homepage and about page

> Note: Google controls crawling, indexing, and ranking. Technical setup is necessary but does not guarantee immediate appearance in results.

---

## Managing Content (No Code Required)

| Task | Admin Section |
|---|---|
| Change profile photo | Profile → Photos & Resume |
| Update biography | Profile → Biography |
| Add a project | Projects → New Project |
| Upload resume | Profile → Photos & Resume |
| Upload a certificate | Certificates → Add Certificate |
| Upload any document | Documents → Upload Document |
| Write a blog post | Blog → New Article |
| Add a skill | Skills → Add Skill |
| Read contact messages | Messages |
| Change orbital speed | Settings → Orbital Settings |
| Add orbital card | Orbital Cards → Add Card |
| Update SEO | SEO Settings |
| Change colors/theme | Appearance |

---

## Customising Social Links

Admin → Profile → Social Links tab.  
Enter your real URLs for GitHub, LinkedIn, Twitter/X, Instagram, etc.

---

## Adding Resume

Admin → Profile → Photos & Resume tab → Upload PDF → Save.  
The public "Download Resume" button automatically points to the new file.

---

## Contact Form

The form submits to `api/contact.php` (PHP backend).  
Messages appear in Admin → Messages.

If PHP is unavailable, it falls back to opening the visitor's email client.

**To use Formspree instead:** Edit `js/main.js` → `_fallbackMailto()` → replace with:
```js
fetch('https://formspree.io/f/YOUR_ID', { method:'POST', body:JSON.stringify(data), headers:{'Content-Type':'application/json','Accept':'application/json'} })
```

---

## 3D Orbital Universe

The orbital universe on the homepage shows:
- Cards from Admin → Orbital Cards
- Published projects with "Show in Orbital Universe" ticked
- Public documents with "Show in Orbital Universe" ticked  
- Public certificates with "In Orbit" ticked

Control speed and direction: Admin → Settings → Orbital Settings.

**Controls for visitors:**
- Arrow keys: rotate orbits
- Space: pause/resume
- Click any card: open detail view

---

## File Structure

```
/
├── index.html              Homepage
├── about.html              About page
├── projects.html           Projects archive
├── project-details.html    Project case study
├── blog.html               Blog list
├── blog-details.html       Article reader
├── resume.html             Resume page
├── contact.html            Contact page
├── playground.html         Interactive tools
├── 404.html                Error page
├── sitemap.xml             Auto-generated sitemap
├── robots.txt              Search engine rules
├── .htaccess               Security + redirects
│
├── css/                    Styles
├── js/                     Frontend JavaScript
│   └── orbital.js          3D universe engine
├── data/                   Static fallback data
│
├── admin/                  Admin dashboard (PHP)
│   ├── login.php
│   ├── dashboard.php
│   ├── profile.php
│   ├── projects.php
│   ├── skills.php
│   ├── experience.php
│   ├── education.php
│   ├── certificates.php
│   ├── documents.php
│   ├── orbital.php
│   ├── blog.php
│   ├── messages.php
│   ├── media.php
│   ├── testimonials.php
│   ├── gallery.php
│   ├── services.php
│   ├── appearance.php
│   ├── seo.php
│   └── settings.php
│
├── api/                    Public PHP APIs
│   ├── profile.php
│   ├── projects.php
│   ├── skills.php
│   ├── documents.php
│   └── contact.php
│
├── includes/               Shared PHP
│   ├── database.php
│   ├── auth.php
│   ├── security.php
│   └── functions.php
│
├── uploads/                User-uploaded files
│   ├── profile/
│   ├── projects/
│   ├── blog/
│   ├── certificates/
│   ├── documents/
│   ├── covers/
│   └── gallery/
│
├── database/
│   └── schema.sql          Full database schema
│
└── assets/                 Static assets
    ├── profile/            Default profile placeholder
    ├── documents/          Resume PDF location
    └── images/             OG image, etc.
```

---

## Security Notes

- Delete `admin/setup.php` after first setup
- Use a strong admin password (12+ characters)
- Keep PHP and MySQL updated on your hosting
- The `.htaccess` blocks direct access to `includes/`, `database/`, and private documents
- Admin sessions expire after 8 hours of inactivity
- Login is rate-limited to 5 attempts per 15 minutes per IP

---

© Pandit Dhananjay — https://panditdhananjay.com.np
