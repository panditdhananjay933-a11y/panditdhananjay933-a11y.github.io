# Personal Website

A complete, premium personal website built with HTML5, CSS3, and vanilla JavaScript.

## Quick Start

1. Open `index.html` in a browser — no build step required.
2. Edit `data/config.js` to add your personal information.
3. Edit the other `data/*.js` files to add your projects, skills, and experience.
4. Replace placeholder images in `assets/`.

---

## Customisation Guide

### Step 1 — Personal Info (`data/config.js`)
Edit `SITE_CONFIG` at the top of this file:
```js
const SITE_CONFIG = {
  name:    "Your Full Name",
  initials:"YN",
  title:   "Your Professional Title",
  tagline: "Your Personal Tagline",
  location:"City, Country",
  email:   "you@email.com",
  // ... social links, etc.
};
```
Every page reads from this single file — change it once, it updates everywhere.

### Step 2 — Skills (`data/skills.js`)
Edit `SKILLS_DATA.categories` to reflect your actual skills.
Levels: `"learning"` | `"familiar"` | `"comfortable"` | `"proficient"` | `"experienced"`

### Step 3 — Projects (`data/projects.js`)
Edit `PROJECTS_DATA`. Each project object includes title, description, images, links, and case-study content.
To add a project, copy an existing entry and edit the fields.

### Step 4 — Experience & Education (`data/experience.js`)
Edit `EXPERIENCE_DATA`, `EDUCATION_DATA`, `CERTIFICATIONS_DATA`, and `LEARNING_DATA`.
Only include real, accurate information.

### Step 5 — Blog Posts (`data/blog-posts.js`)
Edit `BLOG_POSTS_DATA`. Set `status: "published"` when you've written the full article.

### Step 6 — Testimonials (`data/testimonials.js`)
Replace the placeholder entries with real feedback from people you've worked with.
Set `isPlaceholder: false` once replaced.

---

## Adding Images

| Asset | Path | Recommended Size |
|---|---|---|
| Profile photo | `assets/profile/profile.jpg` | 400×500px |
| Project images | `assets/projects/project-01.jpg` | 1200×800px |
| Blog thumbnails | `assets/blog/post-01.jpg` | 1200×630px |
| Resume PDF | `assets/documents/resume.pdf` | — |
| OG image | `assets/images/og-image.jpg` | 1200×630px |

Replace the `src` paths in `data/projects.js` and `data/blog-posts.js` to match your files.
Images use lazy loading — `data-src` attributes are automatically loaded via `IntersectionObserver`.

---

## Changing Colors

All design tokens live in `css/style.css` under `:root {}`.

| Variable | Purpose |
|---|---|
| `--accent-primary` | Main accent (violet/indigo) |
| `--accent-secondary` | Secondary accent (cyan) |
| `--bg-primary` | Page background |
| `--gradient-text` | Gradient used on headings |
| `--gradient-aurora` | Aurora glow effect |

The light theme overrides are in `[data-theme="light"] {}` in the same file.

---

## Connecting a Contact Form Backend

The form currently opens the email client as a fallback. To use a real backend:

### Option A — Formspree (easiest)
1. Sign up at [formspree.io](https://formspree.io)
2. Create a form and get your endpoint ID
3. In `js/contact.js`, replace the `setTimeout` block with:
```js
fetch('https://formspree.io/f/YOUR_FORM_ID', {
  method: 'POST',
  body: new FormData(form),
  headers: { 'Accept': 'application/json' }
})
.then(r => r.ok ? success() : failure())
.catch(failure);
```

### Option B — EmailJS
1. Sign up at [emailjs.com](https://emailjs.com)
2. Follow their JS SDK integration docs
3. Call `emailjs.sendForm(...)` inside the submit handler in `js/contact.js`

### Option C — Custom Backend
Replace the form handler in `js/contact.js` with a `fetch` POST to your API endpoint.

---

## Changing Social Links

In `data/config.js`, edit `SITE_CONFIG.social`:
```js
social: {
  github:   "https://github.com/yourusername",
  linkedin: "https://linkedin.com/in/yourusername",
  twitter:  "https://twitter.com/yourusername",
  // leave empty strings "" to hide a platform
}
```

---

## Deployment

### GitHub Pages
1. Push all files to a GitHub repository.
2. Go to Settings → Pages → Deploy from branch → `main` → `/(root)`.
3. Your site will be live at `https://yourusername.github.io/repo-name`.

### Netlify
1. Drag-and-drop the project folder to [app.netlify.com/drop](https://app.netlify.com/drop).
2. Done — instant deployment with a free subdomain.

### Vercel
1. Install Vercel CLI: `npm i -g vercel`
2. Run `vercel` in the project directory and follow prompts.

### Custom Domain
After deploying, point your domain's DNS to your hosting provider following their documentation.

---

## SEO Checklist Before Launch

- [ ] Update `<title>` and `<meta name="description">` in every HTML file
- [ ] Update Open Graph `og:image` with your real OG image (1200×630px)
- [ ] Update `og:url` and `twitter:site` with your real domain and handle
- [ ] Replace favicon SVG with your actual favicon
- [ ] Add a `sitemap.xml` (use [xml-sitemaps.com](https://xml-sitemaps.com) to generate)
- [ ] Add a `robots.txt` at the root (allow all crawlers unless you need otherwise)
- [ ] Verify all pages load without console errors
- [ ] Test on mobile before sharing

---

## File Structure

```
personal-website/
├── index.html          Homepage
├── about.html          Detailed About page
├── projects.html       Project archive
├── project-details.html Case study template
├── blog.html           Blog article list
├── blog-details.html   Article reader
├── resume.html         Resume / CV page
├── contact.html        Full contact page
├── playground.html     Interactive tools
├── 404.html            404 error page
│
├── css/
│   ├── style.css        Design system + all component styles
│   ├── animations.css   Motion & effect styles
│   ├── components.css   Reusable component styles
│   └── responsive.css   Media queries
│
├── js/
│   ├── main.js          Entry point, page routing
│   ├── navigation.js    Nav scroll, mobile menu
│   ├── theme.js         Dark/light toggle
│   ├── animations.js    Scroll reveal, cursor, particles
│   ├── home-builder.js  Renders all homepage sections from data
│   ├── projects.js      Project grid, filters, case studies
│   ├── blog.js          Blog cards, search, article view
│   ├── contact.js       Form validation and submission
│   ├── playground.js    Interactive tools
│   ├── command-palette.js Cmd+K palette + AI assistant
│   └── utilities.js    Toast, debounce, clipboard, etc.
│
├── data/
│   ├── config.js        ← EDIT THIS FIRST (all personal info)
│   ├── skills.js        Skills data
│   ├── projects.js      Projects data
│   ├── experience.js    Work, education, certifications, learning
│   ├── testimonials.js  Testimonials
│   └── blog-posts.js    Blog content
│
└── assets/
    ├── profile/         Your profile photo
    ├── projects/        Project screenshots
    ├── blog/            Blog thumbnails
    ├── images/          General images + OG image
    ├── documents/       Resume PDF
    └── certificates/    Certificate images
```

---

## Features

| Feature | Status |
|---|---|
| Dark / light theme with persistence | ✅ |
| Custom cursor (desktop) | ✅ |
| Scroll progress bar | ✅ |
| Smooth scroll reveal animations | ✅ |
| Typing effect hero title | ✅ |
| Floating particle background | ✅ |
| Mouse ambient light on hero | ✅ |
| Command palette (Ctrl/Cmd+K) | ✅ |
| Interactive terminal | ✅ |
| AI-style FAQ assistant widget | ✅ |
| Project filtering | ✅ |
| Project case study pages | ✅ |
| Blog with search + filtering | ✅ |
| Blog article reader | ✅ |
| Contact form with validation | ✅ |
| Testimonials carousel | ✅ |
| Count-up number animation | ✅ |
| Gradient CSS generator | ✅ |
| Color palette generator | ✅ |
| Box shadow generator | ✅ |
| Typing speed test | ✅ |
| Digital clock | ✅ |
| Random quote generator | ✅ |
| Resume page with download | ✅ |
| Skills tabs + filtering | ✅ |
| Timeline (experience/education) | ✅ |
| FAQ accordion | ✅ |
| Back to top button | ✅ |
| Mobile responsive navigation | ✅ |
| Keyboard navigation + accessibility | ✅ |
| Reduced-motion support | ✅ |
| Dynamic copyright year | ✅ |
| 404 page | ✅ |
| SEO meta tags | ✅ |

---

Made with ☕ and dedication.
