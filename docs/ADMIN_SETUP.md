# Admin Dashboard Setup Guide

**Portfolio: Pandit Dhananjay — panditdhananjay.com.np**

This guide walks you through every step needed to make the admin dashboard fully functional. The public portfolio is hosted on GitHub Pages. Supabase provides authentication, the database, and file storage.

---

## Prerequisites

- A Supabase account (free tier works): [supabase.com](https://supabase.com)
- Access to your GitHub repository
- Your portfolio code on the `feature/professional-portfolio-rebuild` branch

---

## Step 1 — Create a Supabase Project

1. Sign in to [app.supabase.com](https://app.supabase.com).
2. Click **New Project**.
3. Choose your organisation and fill in:
   - **Name:** `panditdhananjay-portfolio` (or any name you prefer)
   - **Database Password:** generate a strong password and save it securely
   - **Region:** choose the region closest to Nepal (Singapore is usually best)
4. Click **Create new project** and wait for provisioning (about 60 seconds).

---

## Step 2 — Configure Authentication

1. In your Supabase project, go to **Authentication → Settings**.
2. Under **Site URL**, enter: `https://panditdhananjay.com.np`
3. Under **Redirect URLs**, add:
   ```
   https://panditdhananjay.com.np/admin/dashboard.html
   https://panditdhananjay.com.np/admin/index.html
   http://localhost:5500/personal website/admin/dashboard.html
   http://127.0.0.1:5500/personal website/admin/dashboard.html
   ```
   The localhost entries are for local development testing.
4. Under **Email Auth**, make sure **Enable Email Signup** is turned ON.
5. Save settings.

---

## Step 3 — Run the Database Migration

1. Go to **SQL Editor** in your Supabase project.
2. Click **New Query**.
3. Open the file `supabase/migrations/001_initial_schema.sql` from this repository.
4. Paste the entire contents into the SQL editor.
5. Click **Run** (or press Ctrl+Enter).
6. Verify the output shows no errors.

This creates the following tables:
- `admin_allowlist` — secure admin access control
- `profile` — your name, headline, bio, photo URL, and contact details
- `projects` — portfolio projects
- `research` — research manuscripts
- `skills` — technical skills
- `education` — academic background
- `documents` — CV, certificates, PDFs

It also seeds the database with your existing verified information.

---

## Step 4 — Verify Row Level Security (RLS)

1. Go to **Database → Tables** in Supabase.
2. Click on each table and check that **Row Level Security** shows **Enabled**.
3. Click **Policies** for each table and confirm the policies match:
   - `profile`: public SELECT, admin-only INSERT/UPDATE/DELETE
   - `projects`: public SELECT for published only, admin-only all
   - `research`: public SELECT, admin-only all
   - `skills`: public SELECT, admin-only all
   - `education`: public SELECT, admin-only all
   - `documents`: public SELECT for public ones, admin-only all
   - `admin_allowlist`: admin-only SELECT, no frontend INSERT

If any table shows RLS as **Disabled**, click the toggle to enable it.

---

## Step 5 — Create Storage Buckets

1. Go to **Storage** in your Supabase project.
2. Click **New bucket** three times to create:

   | Bucket name | Public |
   |-------------|--------|
   | `profile`   | ✅ Yes |
   | `documents` | ✅ Yes |
   | `images`    | ✅ Yes |

3. For each bucket, go to **Policies** and add these policies:

   **Allow public read (all three buckets):**
   - Policy name: `Public read`
   - Operation: `SELECT`
   - Target roles: `anon`, `authenticated`
   - Policy definition: `true`

   **Allow admin upload (all three buckets):**
   - Policy name: `Admin upload`
   - Operation: `INSERT`
   - Target roles: `authenticated`
   - Policy definition:
     ```sql
     auth.uid() IN (
       SELECT user_id FROM public.admin_allowlist WHERE is_active = true
     )
     ```

   **Allow admin update (all three buckets):**
   - Policy name: `Admin update`
   - Operation: `UPDATE`
   - Target roles: `authenticated`
   - Policy definition: same as above

   **Allow admin delete (all three buckets):**
   - Policy name: `Admin delete`
   - Operation: `DELETE`
   - Target roles: `authenticated`
   - Policy definition: same as above

---

## Step 6 — Register Your Admin Account

1. Go to **Authentication → Users** in Supabase.
2. Click **Invite user** (or **Add user** depending on your Supabase version).
3. Enter your email: `panditdhananjay933@gmail.com`
4. Set a strong password.
5. After the user is created, copy the **User UID** (the UUID shown next to the user).

6. Go to **SQL Editor** and run this query, replacing `YOUR_USER_UUID` with the UUID you copied:

   ```sql
   INSERT INTO admin_allowlist (user_id, email, is_active)
   VALUES (
     'YOUR_USER_UUID',
     'panditdhananjay933@gmail.com',
     true
   );
   ```

   This is the security gate. Only users in `admin_allowlist` can access the admin dashboard. The frontend cannot add entries to this table — it must be done through the Supabase SQL editor or dashboard.

---

## Step 7 — Configure the Frontend Credentials

1. In your local repository, navigate to: `personal website/admin/js/`
2. Copy `config.example.js` to `config.js`:
   ```
   cp config.example.js config.js
   ```
   On Windows (PowerShell):
   ```powershell
   Copy-Item config.example.js config.js
   ```
3. Open `config.js` and fill in your values:
   ```javascript
   window.SUPABASE_CONFIG = {
     url:     'https://YOUR_PROJECT_REF.supabase.co',
     anonKey: 'YOUR_ANON_KEY_HERE',
   };
   ```
   Find these in: **Supabase Dashboard → Project Settings → API**.
   - Use the **Project URL** for `url`.
   - Use the **anon (public) key** for `anonKey`.
   - **Never use the service-role key here.**

4. Confirm `config.js` is listed in `.gitignore` (it already is). Never commit it.

---

## Step 8 — Test Locally

1. Open the `personal website/` folder with a local server. The simplest option:
   - In VS Code, install the **Live Server** extension.
   - Right-click `personal website/index.html` → **Open with Live Server**.
   - Or use Python: `python -m http.server 5500` from the `personal website/` directory.

2. Navigate to `http://localhost:5500/admin/`
3. Sign in with the email and password you registered in Step 6.
4. You should land on the dashboard. If you see an "access denied" error, verify the `admin_allowlist` row was inserted correctly.

---

## Step 9 — Deploy to GitHub Pages

The site deploys automatically when you push to `main`. The workflow file is at `.github/workflows/deploy.yml`.

**To deploy the new portfolio:**

1. Review the changes on the `feature/professional-portfolio-rebuild` branch locally.
2. When satisfied, merge into `main`:
   ```bash
   git checkout main
   git merge feature/professional-portfolio-rebuild
   git push origin main
   ```
3. GitHub Actions will build and deploy automatically (usually under 2 minutes).
4. Check the **Actions** tab on GitHub to monitor the deployment.

**Important:** The deploy workflow strips `admin/js/config.js` from the build artifact. You must configure the credentials through the browser by placing `config.js` in the deployed site, or by serving it via a trusted path. For GitHub Pages, the simplest approach is to upload `config.js` to the `personal website/admin/js/` directory **without committing it to git**, or to handle this through the admin setup after the first deploy using the instructions below.

**Recommended approach for GitHub Pages:**
- After merging and deploying, your admin page will show a setup notice.
- Create `config.js` with your credentials.
- In GitHub (or via git), add this file without committing sensitive values to source control — use the GitHub web interface to upload it directly to the branch if needed, or use a repository secret.
- A cleaner production approach: use a GitHub Actions secret to inject the config at build time (see the optional advanced section at the bottom of this guide).

---

## Step 10 — Upload Your Profile Photo

1. Sign in to `https://panditdhananjay.com.np/admin/`
2. Go to **Profile**.
3. Click the photo drop area or drag your photo onto it.
4. Accepted formats: JPEG, PNG, WebP. Maximum 5 MB.
5. Click **Save Profile**.
6. The photo uploads to the `profile` Supabase bucket and your portfolio hero section updates.

If you want the photo to also work as a local fallback (for when Supabase is not configured), place `profile.jpg` in `personal website/assets/profile/`.

---

## Step 11 — Upload or Replace Your CV

1. Sign in to the admin dashboard.
2. Go to **CV / Resume**.
3. Drag your CV PDF onto the upload area or click to select it.
4. Click **Upload CV**.
5. The file uploads to the `documents` Supabase bucket as `resume.pdf`.
6. All Download CV buttons on the public site automatically point to the latest uploaded version.

The local fallback path is `personal website/assets/documents/resume.pdf`. If this file exists locally, it works without Supabase.

---

## Step 12 — Add Projects and Research PDFs

**Projects:**
1. Go to **Projects** in the admin sidebar.
2. Fill in the form at the bottom: title, category, problem statement, description, technologies.
3. Add a verified GitHub URL and demo URL only if they actually exist.
4. Upload a screenshot if one is available.
5. Set **Sort Order** to control display order (1 = first).
6. Check **Published** to make it visible on the public site.
7. Click **Save Project**.

**Research:**
1. Go to **Research** in the admin sidebar.
2. Fill in the title, authors, affiliation, and summary.
3. Upload the PDF if you have it.
4. Set the status accurately — only mark as "Published" if the paper is verifiably published.
5. Add a DOI only if one actually exists.

---

## Troubleshooting

### Sign-in fails with "Your account does not have administrator access"
The user exists in Supabase Auth but is not in `admin_allowlist`. Run the INSERT query from Step 6 again, verifying the user UUID.

### Sign-in fails with "Invalid login credentials"
The email or password is wrong. Reset the password via **Supabase → Authentication → Users → Edit user**.

### "SUPABASE_CONFIG not found" error in the browser console
`admin/js/config.js` is missing or not being served. Confirm the file exists in `personal website/admin/js/config.js` and that your local server is serving the full `personal website/` directory.

### Uploads fail with "new row violates row-level security"
The user is authenticated but not in `admin_allowlist`, or storage RLS policies are not set correctly. Re-check Step 4 and Step 5.

### Profile photo shows initials instead of photo
Either the photo has not been uploaded yet, or `assets/profile/profile.jpg` does not exist locally. Upload via the admin Profile page.

### CV button is greyed out
The file `assets/documents/resume.pdf` does not exist locally and no Supabase CV URL has been set. Upload via the admin CV page.

### GitHub Actions deployment fails at "Verifying artifact"
One of the required files (index.html, robots.txt, sitemap.xml, 404.html) is missing from `personal website/`. Check that all files are committed to the branch.

### CNAME file missing after deploy
Check that `CNAME` exists at the repository root (not inside `personal website/`). The deploy workflow copies it to `_site/CNAME`. If it is missing, your custom domain will stop working.

---

## Optional — Inject Supabase Config via GitHub Actions Secret

This avoids storing `config.js` in the repository while still deploying it correctly.

1. In your GitHub repository, go to **Settings → Secrets and variables → Actions**.
2. Add two secrets:
   - `SUPABASE_URL` — your project URL
   - `SUPABASE_ANON_KEY` — your anon key

3. In `.github/workflows/deploy.yml`, add this step after the rsync copy:

   ```yaml
   - name: Inject Supabase config
     run: |
       cat > _site/admin/js/config.js << EOF
       window.SUPABASE_CONFIG = {
         url:     '${{ secrets.SUPABASE_URL }}',
         anonKey: '${{ secrets.SUPABASE_ANON_KEY }}',
       };
       EOF
   ```

This creates `config.js` at build time from secrets, so credentials never appear in the repository but the admin dashboard works after deployment.

---

## Branch Strategy

| Branch | Purpose |
|--------|---------|
| `main` | Live production site — do not push directly |
| `feature/professional-portfolio-rebuild` | New portfolio (this implementation) |
| `backup/portfolio-before-rebuild` | Safety snapshot of the previous state |

**To go live:** merge `feature/professional-portfolio-rebuild` into `main` after your review and Supabase setup are complete. GitHub Actions deploys automatically on push to `main`.

**To revert:** the `backup/portfolio-before-rebuild` branch preserves the previous state. Reset `main` to that branch if needed.
