# Admin Dashboard — Setup & Access Guide

> **Important:** The admin dashboard is a PHP/MySQL application.  
> GitHub Pages **cannot run PHP**. The admin panel only works on a real PHP hosting server
> (cPanel shared hosting, VPS, etc.). It does **not** run on GitHub Pages.

---

## Why the Admin Panel Doesn't Work on GitHub Pages

GitHub Pages serves only static files (HTML, CSS, JS, images).  
Every `.php` file in `admin/`, `api/`, `includes/`, and `database/` is excluded from the
GitHub Pages deployment by the workflow at `.github/workflows/deploy.yml`.

To use the admin panel, host the **entire `personal website/` folder** on a PHP hosting server.

---

## Hosting Options That Support PHP

| Provider | Type | Notes |
|---|---|---|
| Hostinger | Shared cPanel | Cheap, supports PHP 8+, MySQL |
| Namecheap | Shared cPanel | Good free SSL, PHP support |
| InfinityFree | Free | PHP + MySQL, ad-supported |
| Railway / Render | PaaS | PHP Docker containers |
| Any VPS (DigitalOcean, Vultr) | VPS | Full control, needs setup |

---

## How to Open the Admin Panel (PHP Hosting)

### Step 1 — Upload Files

Upload the entire **`personal website/`** folder contents to your hosting's `public_html/` directory using:
- cPanel → File Manager, or
- FTP client (FileZilla, Cyberduck)

Your file structure on the server should look like:
```
public_html/
├── index.html
├── about.html
├── projects.html
├── contact.html
├── resume.html
├── blog.html
├── playground.html
├── 404.html
├── sitemap.xml
├── robots.txt
├── css/
├── js/
├── data/
├── assets/
├── admin/          ← PHP admin dashboard lives here
├── api/
├── includes/
├── database/
└── uploads/        ← create this folder (see Step 4)
```

### Step 2 — Create the MySQL Database

In cPanel → **MySQL Databases** (or phpMyAdmin):

```sql
CREATE DATABASE panditdhananjay CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'pduser'@'localhost' IDENTIFIED BY 'YourStrongPassword123!';
GRANT ALL PRIVILEGES ON panditdhananjay.* TO 'pduser'@'localhost';
FLUSH PRIVILEGES;
```

Then import the schema:
- cPanel → phpMyAdmin → select the database → Import tab → upload `database/schema.sql`

### Step 3 — Set Database Credentials

Edit `includes/database.php`:

```php
define('DB_HOST', 'localhost');
define('DB_NAME', 'panditdhananjay');
define('DB_USER', 'pduser');
define('DB_PASS', 'YourStrongPassword123!');
```

Or set them as environment variables on your server (more secure).

> **Never commit real database passwords to GitHub.** The file uses `getenv()` as a fallback
> so you can keep passwords in server environment variables.

### Step 4 — Create Upload Folders

Via cPanel File Manager or SSH, create these folders inside `public_html/`:

```
uploads/
uploads/profile/
uploads/projects/
uploads/blog/
uploads/certificates/
uploads/documents/
uploads/covers/
uploads/gallery/
```

Set folder permissions to `755`:
```bash
chmod 755 uploads/
chmod 755 uploads/profile/ uploads/projects/ uploads/blog/
chmod 755 uploads/certificates/ uploads/documents/ uploads/covers/ uploads/gallery/
```

### Step 5 — Create Your Admin Account

Visit this URL in your browser (only works **once**, then delete this file):
```
https://yourdomain.com/admin/setup.php
```

Fill in:
- Username
- Email
- Password (use 12+ characters with letters, numbers, symbols)

**Delete `admin/setup.php` immediately after creating your account.**

```bash
# via SSH
rm public_html/admin/setup.php

# or via cPanel File Manager → right-click setup.php → Delete
```

### Step 6 — Log In to Admin

```
https://yourdomain.com/admin/
```

Enter the username and password you just created.

---

## Admin Panel Pages

| URL | What it manages |
|---|---|
| `/admin/` | Login page |
| `/admin/dashboard.php` | Overview and stats |
| `/admin/profile.php` | Your name, bio, photo, resume, social links |
| `/admin/projects.php` | Add/edit/delete portfolio projects |
| `/admin/skills.php` | Add/edit skills and proficiency levels |
| `/admin/experience.php` | Work experience timeline |
| `/admin/education.php` | Education timeline |
| `/admin/certificates.php` | Upload and manage certificates |
| `/admin/documents.php` | Upload documents (resume PDF, etc.) |
| `/admin/blog.php` | Write and publish blog articles |
| `/admin/messages.php` | Read messages from the contact form |
| `/admin/orbital.php` | Configure the 3D orbital universe cards |
| `/admin/testimonials.php` | Add testimonials |
| `/admin/gallery.php` | Manage gallery images |
| `/admin/services.php` | Edit offered services |
| `/admin/seo.php` | SEO titles, descriptions, Google verification tag |
| `/admin/appearance.php` | Theme colours, fonts |
| `/admin/settings.php` | Orbital speed, general site settings |

---

## While You're on GitHub Pages Only (No PHP Server)

You can still update all content by editing the static data files in `personal website/data/`:

| File | What it controls |
|---|---|
| `data/config.js` | Your name, bio, email, social links, availability |
| `data/projects.js` | All projects displayed on the site |
| `data/skills.js` | Skills grid and proficiency levels |
| `data/experience.js` | Work experience, education, certifications |
| `data/testimonials.js` | Testimonials carousel |
| `data/blog-posts.js` | Blog post list |

After editing any of these files, commit and push to `main`:
```bash
git add .
git commit -m "Update content"
git push origin main
```
The GitHub Actions workflow will automatically rebuild and deploy the site.

---

## Contact Form on GitHub Pages

The PHP backend (`api/contact.php`) is excluded from GitHub Pages deployment.

The contact form automatically falls back to opening the visitor's email client.

To add a real working form submission without PHP, use a free service:

**Option A — Formspree (easiest):**
1. Go to https://formspree.io and create a free account
2. Create a form → copy your form ID (looks like `xrgpkzqb`)
3. Edit `personal website/js/main.js` → find `_fallbackMailto` → replace with:

```js
async function _fallbackMailto(data) {
  try {
    const res = await fetch('https://formspree.io/f/YOUR_FORM_ID', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(data)
    });
    const json = await res.json();
    if (json.ok) {
      showToast('Message sent successfully!', 'success');
    } else {
      showToast('Could not send message. Please email directly.', 'error');
    }
  } catch (err) {
    showToast('Could not send message. Please email directly.', 'error');
  }
}
```

**Option B — EmailJS:**
1. Go to https://emailjs.com (free tier: 200 emails/month)
2. Create a service + email template
3. Add their SDK and call `emailjs.send()` from the form submit handler

---

## Security Checklist

- [ ] Delete `admin/setup.php` after first use
- [ ] Use a strong admin password (12+ characters)
- [ ] Keep PHP and MySQL up to date on your hosting
- [ ] Use HTTPS (required — most cPanel hosts provide free Let's Encrypt SSL)
- [ ] Never push real database credentials to this GitHub repository
- [ ] Set `uploads/` folder to `755`, not `777`
- [ ] Admin sessions expire after 8 hours of inactivity
- [ ] Login is rate-limited (5 attempts per 15 minutes per IP)

---

## Two-Site Architecture Summary

```
GitHub (panditdhananjay933-a11y.github.io repo)
│
├── personal website/     ← SOURCE: edit content here
│   ├── index.html        (actual homepage)
│   ├── about.html
│   ├── data/config.js    (edit to update your info)
│   ├── admin/            (PHP — excluded from Pages build)
│   ├── api/              (PHP — excluded from Pages build)
│   └── ...
│
├── index.html            ← root homepage (kept in sync)
├── CNAME                 ← panditdhananjay.com.np
│
└── .github/workflows/deploy.yml
        │
        ▼ (on every push to main)
     Copies personal website/* → artifact root
     Removes admin/ api/ includes/ database/
     Deploys to → https://panditdhananjay.com.np/
```

```
PHP Hosting (optional, for admin panel)
│
└── public_html/
    ├── index.html
    ├── admin/            ← works here
    ├── api/              ← works here
    ├── includes/
    ├── database/
    └── uploads/
```

---

*Last updated: 2025 — panditdhananjay.com.np*
