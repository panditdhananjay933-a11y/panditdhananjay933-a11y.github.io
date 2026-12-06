/**
 * API.JS — Loads live data from PHP backend and populates the page.
 * Falls back gracefully to static data files when PHP is unavailable.
 */

/* ── Boot on DOMContentLoaded ───────────────────────────────── */
document.addEventListener('DOMContentLoaded', async () => {
  // All API calls run in parallel — static data is already rendered
  await Promise.allSettled([
    loadProfileFromAPI(),
    loadProjectsFromAPI(),
    loadSkillsFromAPI(),
    loadExperienceFromAPI(),
    loadBlogFromAPI(),
    loadTestimonialsFromAPI(),
  ]);

  // Start orbital universe after data is ready
  if (document.getElementById('orbital-universe')) {
    initOrbitalUniverse('orbital-universe');
  }
});

/* ── Profile ────────────────────────────────────────────────── */
async function loadProfileFromAPI() {
  try {
    const res = await fetch('api/profile.php');
    if (!res.ok) return;
    const p = await res.json();
    if (p.error) return;

    setText('hero-name',    p.name);
    setText('hero-tagline', p.tagline);
    setText('hero-description', p.about);
    if (p.about) {
      const el = document.getElementById('about-text');
      if (el) el.innerHTML = p.about.split('\n\n').filter(Boolean).map(s => `<p>${escapeHTML(s.trim())}</p>`).join('');
    }
    setText('about-philosophy', p.philosophy);
    setText('about-location',   p.location);
    setText('about-focus',      p.current_focus);
    setText('about-status',     p.availability_text);
    setText('orbital-name',     p.name);
    setText('orbital-title',    p.title);
    setText('orbital-status-text', p.availability_text);
    setText('nav-status-text',  p.availability_text);
    setText('hero-availability-badge', p.availability === 'open' ? 'Available for Work' : p.availability_text);

    // Profile photos
    if (p.profile_photo) {
      setProfilePhoto('hero-profile-container', p.profile_photo, p.name, 'circle');
      setProfilePhoto('about-profile-img',       p.profile_photo, p.name, 'rounded');
    }
    // Orbital avatar
    const avatar = document.getElementById('orbital-avatar');
    if (avatar && p.profile_photo) {
      avatar.innerHTML = `<img src="${p.profile_photo}" alt="${escapeHTML(p.name)}" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`;
    }

    // Resume link
    if (p.resume) {
      document.querySelectorAll('[data-resume], #hero-resume-btn').forEach(el => el.href = p.resume);
    }

    // Social links
    if (Array.isArray(p.social)) {
      p.social.forEach(s => {
        const el = document.getElementById('social-' + s.platform);
        if (!el) return;
        if (s.url) { el.href = s.url; el.style.display = ''; }
        else        el.style.display = 'none';
      });
    }

    // Update structured data for SEO
    updateStructuredData(p);

  } catch (e) { /* use static fallback */ }
}

/* ── Projects ───────────────────────────────────────────────── */
async function loadProjectsFromAPI() {
  try {
    const res = await fetch('api/projects.php');
    if (!res.ok) return;
    const projects = await res.json();
    if (!Array.isArray(projects) || !projects.length) return;

    window.PROJECTS_DATA = projects.map(p => ({
      ...p,
      image:            p.thumbnail,
      shortDescription: p.short_desc,
      featured:         p.is_featured,
      tags:             Array.isArray(p.tags) ? p.tags : [],
      caseStudyUrl:     `project-details.html?id=${p.id}`,
      liveUrl:          p.live_url  || '#',
      githubUrl:        p.github_url || '#',
    }));

    renderFeaturedProjects();
    if (document.getElementById('projects-grid')) {
      renderProjectGrid();
      initProjectFilters();
    }
  } catch (e) {}
}

/* ── Skills ─────────────────────────────────────────────────── */
async function loadSkillsFromAPI() {
  try {
    const res = await fetch('api/skills.php');
    if (!res.ok) return;
    const categories = await res.json();
    if (!Array.isArray(categories) || !categories.length) return;

    window.SKILLS_DATA = {
      categories: categories.map(c => ({
        id:     c.category,
        label:  c.label,
        icon:   'code',
        skills: c.skills.map(s => ({
          name:  s.name,
          level: s.level,
          icon:  s.icon_class || null,
        }))
      })),
      levelDescriptions: {
        learning:    'Currently exploring',
        familiar:    'Building confidence',
        comfortable: 'Can use independently',
        proficient:  'Know it well',
        experienced: 'Deep experience'
      }
    };
    buildSkillsSection();
  } catch (e) {}
}

/* ── Experience & Education ─────────────────────────────────── */
async function loadExperienceFromAPI() {
  try {
    const [expRes, eduRes] = await Promise.allSettled([
      fetch('api/experience.php?type=experience'),
      fetch('api/experience.php?type=education'),
    ]);

    if (expRes.status === 'fulfilled' && expRes.value.ok) {
      const exp = await expRes.value.json();
      if (Array.isArray(exp) && exp.length) {
        window.EXPERIENCE_DATA = exp.map(e => ({
          ...e,
          title:        e.job_title,
          organization: e.organization,
          startDate:    e.start_date,
          endDate:      e.end_date  || 'Present',
          current:      !!e.is_current,
          type:         e.type,
          description:  e.description,
          skills:       e.skills_used ? e.skills_used.split(',').map(s => s.trim()) : [],
          achievements: e.achievements ? e.achievements.split('\n').filter(Boolean) : [],
        }));
        const container = document.getElementById('experience-timeline');
        if (container) container.innerHTML = EXPERIENCE_DATA.map(renderTimelineItem).join('');
        initScrollReveal();
      }
    }

    if (eduRes.status === 'fulfilled' && eduRes.value.ok) {
      const edu = await eduRes.value.json();
      if (Array.isArray(edu) && edu.length) {
        window.EDUCATION_DATA = edu.map(e => ({
          ...e,
          degree:      e.degree,
          field:       e.field,
          institution: e.institution,
          startDate:   e.start_date,
          endDate:     e.end_date || 'Present',
          current:     !!e.is_current,
          description: e.description,
          relevantCourses: e.courses ? e.courses.split(',').map(c => c.trim()) : [],
          achievements: [],
        }));
        const container = document.getElementById('education-timeline');
        if (container) container.innerHTML = EDUCATION_DATA.map(renderEduItem).join('');
        initScrollReveal();
      }
    }
  } catch (e) {}
}

/* ── Blog ───────────────────────────────────────────────────── */
async function loadBlogFromAPI() {
  try {
    const res = await fetch('api/blog.php');
    if (!res.ok) return;
    const posts = await res.json();
    if (!Array.isArray(posts) || !posts.length) return;

    window.BLOG_POSTS_DATA = posts.map(p => ({
      ...p,
      publishedDate: p.published_at ? new Date(p.published_at).toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'}) : 'Draft',
      status:        p.status,
      readTime:      p.read_time || '',
    }));

    // Re-render blog preview and blog page
    if (document.getElementById('blog-preview'))  buildBlogPreview();
    if (document.getElementById('blog-grid'))     initBlogPage();
  } catch (e) {}
}

/* ── Testimonials ───────────────────────────────────────────── */
async function loadTestimonialsFromAPI() {
  try {
    const res = await fetch('api/testimonials.php');
    if (!res.ok) return;
    const items = await res.json();
    if (!Array.isArray(items) || !items.length) return;

    window.TESTIMONIALS_DATA = items.map(t => ({
      ...t,
      isPlaceholder: t.is_placeholder,
    }));

    // Re-render carousel
    buildTestimonialsSection();
    initTestimonialsCarousel();
  } catch (e) {}
}

/* ── Helpers ────────────────────────────────────────────────── */
function setText(id, value, isHtml = false) {
  const el = document.getElementById(id);
  if (!el || !value) return;
  if (isHtml) el.innerHTML = value;
  else el.textContent = value;
}

function setProfilePhoto(containerId, src, name, shape = 'rounded') {
  const c = document.getElementById(containerId);
  if (!c) return;
  const radius = shape === 'circle' ? '50%' : 'var(--radius-xl)';
  c.innerHTML = `<img src="${src}" alt="${escapeHTML(name)}"
    style="width:100%;height:100%;object-fit:cover;border-radius:${radius};display:block"
    onerror="this.style.display='none'">`;
}

function updateStructuredData(p) {
  const el = document.querySelector('script[type="application/ld+json"]');
  if (!el) return;
  try {
    const d = JSON.parse(el.textContent);
    if (p.name)        d.name        = p.name;
    if (p.title)       d.jobTitle    = p.title;
    if (p.about)       d.description = p.about;
    if (p.location)    d.address     = { '@type': 'PostalAddress', 'addressCountry': 'NP', 'addressLocality': p.location };
    const socials = (p.social || []).filter(s => s.url).map(s => s.url);
    if (socials.length) d.sameAs = socials;
    el.textContent = JSON.stringify(d, null, 2);
  } catch (e) {}
}
