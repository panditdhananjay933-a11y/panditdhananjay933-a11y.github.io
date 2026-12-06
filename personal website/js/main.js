/**
 * MAIN.JS — Pandit Dhananjay Personal Website
 * Entry point: boots all modules, routes page-specific initialisation.
 */

document.addEventListener('DOMContentLoaded', () => {
  initLoader();
});

function initLoader() {
  const loader = document.getElementById('page-loader');
  if (!loader) { bootSite(); return; }
  setTimeout(() => {
    loader.classList.add('hidden');
    setTimeout(() => { loader.style.display = 'none'; bootSite(); }, 650);
  }, 1800);
}

function bootSite() {
  initScrollProgress();
  initNavigation();
  initTheme();
  initCustomCursor();
  initBackToTop();
  initScrollReveal();
  initAnimations();
  initCommandPalette();
  initAIAssistant();
  updateCopyright();

  const page = document.body.dataset.page;

  if (!page || page === 'home') {
    // Render from static data first (instant), then override with API data
    buildHeroSection();
    buildAboutSection();
    buildSkillsSection();
    buildProjectsSection();
    buildServicesSection();
    buildTimelineSection();
    buildTestimonialsSection();
    buildBlogPreview();
    buildFAQSection();
    initHeroTyping();
    initParticles();
    initMouseLight();
    initCountUp();
    initTestimonialsCarousel();
    initTerminal();
    // API layer runs in api.js (also DOMContentLoaded — fires after this)
  }

  if (page === 'projects')        { initProjectsPage(); }
  if (page === 'blog')            { initBlogPage(); }
  if (page === 'contact')         { initContactPage(); buildHeroSection(); }
  if (page === 'resume')          { if (typeof initResumePage === 'function') initResumePage(); }
  if (page === 'playground')      { initPlayground(); }
  if (page === 'project-details') { initProjectDetails(); }
  if (page === 'blog-details')    { initBlogDetails(); }
  if (page === 'about')           {
    buildHeroSection();
    buildAboutSection();
    if (typeof LEARNING_DATA !== 'undefined') {
      const grid = document.getElementById('learning-grid');
      if (grid) {
        grid.innerHTML = LEARNING_DATA.map(l => `
          <div class="learning-card reveal">
            <div class="learning-header">
              <h3 class="learning-topic">${escapeHTML(l.topic)}</h3>
              <span class="badge badge-primary">${escapeHTML(l.status)}</span>
            </div>
            <span class="learning-category">${escapeHTML(l.category)}</span>
            <p class="learning-reason">${escapeHTML(l.reason)}</p>
            <div class="learning-progress-row">
              <span class="learning-status">${escapeHTML(l.status)}</span>
              <span class="learning-pct">${l.progress}%</span>
            </div>
            <div class="progress-bar"><div class="progress-fill" style="transform:scaleX(${l.progress/100})"></div></div>
            ${l.resource ? `<p style="font-size:var(--text-xs);color:var(--text-muted);margin-top:var(--space-3)">📖 ${escapeHTML(l.resource)}</p>` : ''}
          </div>`).join('');
      }
    }
    initScrollReveal();
    initCountUp();
  }
}

function updateCopyright() {
  document.querySelectorAll('.copyright-year').forEach(el => {
    el.textContent = new Date().getFullYear();
  });
}

/* Contact form: try API first, fall back to mailto */
function initContactPage() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.querySelectorAll('.form-control').forEach(input => {
    input.addEventListener('blur', () => validateField(input));
    input.addEventListener('input', () => {
      const group = input.closest('.form-group');
      if (group?.classList.contains('has-error')) validateField(input);
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const inputs = form.querySelectorAll('.form-control[required]');
    let allValid = true;
    inputs.forEach(inp => { if (!validateField(inp)) allValid = false; });
    if (!allValid) return;

    const btn = form.querySelector('[type="submit"]');
    const orig = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span class="spin" style="display:inline-block">⟳</span> Sending…';

    const data = Object.fromEntries(new FormData(form));

    try {
      const res = await fetch('api/contact.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      const json = await res.json();
      if (json.success) {
        showToast(json.message || 'Message sent!', 'success');
        form.reset();
      } else {
        showToast(json.error || 'Could not send. Opening email client…', 'error');
        _fallbackMailto(data);
      }
    } catch (err) {
      _fallbackMailto(data);
    } finally {
      btn.disabled = false;
      btn.innerHTML = orig;
    }
  });
}

function _fallbackMailto(data) {
  const to  = document.querySelector('[data-site-email]')?.dataset.email || 'contact@panditdhananjay.com.np';
  const sub = encodeURIComponent(data.subject || 'Website inquiry');
  const body= encodeURIComponent(`Name: ${data.name}\nEmail: ${data.email}\nProject: ${data.project||'N/A'}\n\n${data.message}`);
  window.location.href = `mailto:${to}?subject=${sub}&body=${body}`;
  showToast('Opening your email client…', 'info');
}
