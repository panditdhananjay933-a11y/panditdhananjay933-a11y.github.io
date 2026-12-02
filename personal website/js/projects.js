/**
 * PROJECTS.JS — Build, filter, and render projects
 */

function buildProjectsSection() {
  renderFeaturedProjects();
  renderProjectGrid();
  initProjectFilters();
}

function renderFeaturedProjects() {
  const container = document.getElementById('featured-projects');
  if (!container || typeof PROJECTS_DATA === 'undefined') return;
  const featured = PROJECTS_DATA.filter(p => p.featured).slice(0, 3);

  container.innerHTML = featured.map((p, i) => `
    <article class="featured-project reveal">
      <div class="featured-project-image">
        ${p.image
          ? `<img data-src="${escapeHTML(p.image)}" alt="${escapeHTML(p.title)}" class="project-image" loading="lazy">`
          : `<div class="project-image-placeholder">◈</div>`}
      </div>
      <div class="featured-project-content">
        <span class="featured-label">★ Featured Project</span>
        <p class="project-category">${escapeHTML(p.category.toUpperCase())}</p>
        <h3 class="featured-project-title">${escapeHTML(p.title)}</h3>
        <p class="featured-project-desc">${escapeHTML(p.shortDescription)}</p>
        <div class="project-tags">
          ${p.tags.slice(0,5).map(t => `<span class="tag">${escapeHTML(t)}</span>`).join('')}
        </div>
        <div class="project-links mt-6">
          ${p.liveUrl && p.liveUrl !== '#' ? `<a href="${p.liveUrl}" target="_blank" rel="noopener" class="btn btn-primary btn-sm"><i class="ph ph-arrow-square-out"></i> Live Demo</a>` : ''}
          ${p.githubUrl ? `<a href="${p.githubUrl}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm"><i class="ph ph-github-logo"></i> Code</a>` : ''}
          ${p.caseStudyUrl ? `<a href="${p.caseStudyUrl}" class="btn btn-ghost btn-sm">Case Study →</a>` : ''}
        </div>
      </div>
    </article>
  `).join('');

  initLazyImages();
}

function renderProjectGrid() {
  const grid = document.getElementById('projects-grid');
  if (!grid || typeof PROJECTS_DATA === 'undefined') return;

  grid.innerHTML = PROJECTS_DATA.map((p, i) => `
    <article class="project-card reveal" data-category="${p.category}" data-status="${p.status}">
      <div class="project-image-wrap">
        ${p.image
          ? `<img data-src="${escapeHTML(p.image)}" alt="${escapeHTML(p.title)}" class="project-image" loading="lazy">`
          : `<div class="project-image-placeholder">◈</div>`}
        <div class="project-overlay">
          ${p.liveUrl && p.liveUrl !== '#' ? `<a href="${p.liveUrl}" target="_blank" rel="noopener" class="btn btn-primary btn-sm" title="Live Demo"><i class="ph ph-arrow-square-out"></i> Demo</a>` : ''}
          ${p.githubUrl ? `<a href="${p.githubUrl}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm" title="Source Code"><i class="ph ph-github-logo"></i> Code</a>` : ''}
        </div>
        <span class="project-num">${String(i + 1).padStart(2, '0')}</span>
        <span class="project-status-badge">
          <span class="badge ${statusBadgeClass(p.status)}">${escapeHTML(p.status)}</span>
        </span>
      </div>
      <div class="project-body">
        <div class="project-meta">
          <span class="project-category">${escapeHTML(p.category)}</span>
          <span class="project-year">${escapeHTML(p.year)}</span>
        </div>
        <h3 class="project-title">
          ${p.caseStudyUrl
            ? `<a href="${p.caseStudyUrl}" class="underline-draw">${escapeHTML(p.title)}</a>`
            : escapeHTML(p.title)}
        </h3>
        <p class="project-description">${escapeHTML(p.shortDescription)}</p>
        <div class="project-tags">
          ${p.tags.slice(0,4).map(t=>`<span class="tag">${escapeHTML(t)}</span>`).join('')}
        </div>
        <div class="project-links">
          ${p.liveUrl && p.liveUrl !== '#' ? `<a href="${p.liveUrl}" target="_blank" rel="noopener" class="btn btn-primary btn-sm"><i class="ph ph-arrow-square-out"></i> Demo</a>` : ''}
          ${p.githubUrl ? `<a href="${p.githubUrl}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm"><i class="ph ph-github-logo"></i> Code</a>` : ''}
          ${p.caseStudyUrl ? `<a href="${p.caseStudyUrl}" class="btn btn-ghost btn-sm">Details →</a>` : ''}
        </div>
      </div>
    </article>
  `).join('');

  initLazyImages();
}

function initProjectFilters() {
  const filters = document.querySelectorAll('.filter-btn');
  if (!filters.length) return;

  filters.forEach(btn => {
    btn.addEventListener('click', () => {
      filters.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const cat = btn.dataset.filter;
      document.querySelectorAll('.project-card').forEach(card => {
        const match = cat === 'all' || card.dataset.category === cat;
        card.classList.toggle('hidden', !match);
        // Re-trigger reveal
        if (match) card.classList.remove('visible');
        setTimeout(() => { if (match) card.classList.add('visible'); }, 10);
      });
    });
  });
}

function statusBadgeClass(status) {
  const map = {
    'completed':   'badge-green',
    'in-progress': 'badge-cyan',
    'planning':    'badge-orange',
    'archived':    'badge badge-primary',
  };
  return map[status] || 'badge-primary';
}

/* ── Project Details Page ───────────────────────────────────── */
function initProjectDetails() {
  const id = getParam('id');
  if (!id || typeof PROJECTS_DATA === 'undefined') return;
  const project = PROJECTS_DATA.find(p => p.id === id);
  if (!project) {
    document.getElementById('project-detail-container').innerHTML =
      '<p class="text-center mt-8">Project not found. <a href="projects.html" class="text-accent">Back to projects</a></p>';
    return;
  }
  renderProjectDetail(project);
}

function renderProjectDetail(p) {
  const c = document.getElementById('project-detail-container');
  if (!c) return;
  document.title = `${p.title} — Case Study`;

  c.innerHTML = `
    <div class="container container--narrow">
      <div class="reveal" style="margin-bottom:var(--space-4)">
        <a href="projects.html" class="btn btn-ghost btn-sm">← Back to Projects</a>
      </div>
      <article>
        <header class="reveal" style="margin-bottom:var(--space-10)">
          <span class="section-label">${escapeHTML(p.category)}</span>
          <h1 style="font-size:var(--text-5xl);margin-bottom:var(--space-4)">${escapeHTML(p.title)}</h1>
          <p class="hero-description">${escapeHTML(p.description)}</p>
          <div class="project-links mt-6">
            ${p.liveUrl && p.liveUrl!=='#' ? `<a href="${p.liveUrl}" target="_blank" rel="noopener" class="btn btn-primary"><i class="ph ph-arrow-square-out"></i> Live Demo</a>` : ''}
            ${p.githubUrl ? `<a href="${p.githubUrl}" target="_blank" rel="noopener" class="btn btn-secondary"><i class="ph ph-github-logo"></i> Source Code</a>` : ''}
          </div>
        </header>

        <div class="project-meta-grid reveal" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:var(--space-4);margin-bottom:var(--space-10)">
          ${metaCard('Role', p.role)}
          ${metaCard('Duration', p.duration)}
          ${metaCard('Year', p.year)}
          ${metaCard('Team', p.team)}
          ${metaCard('Status', p.status)}
        </div>

        ${p.images && p.images.length ? `
          <div class="reveal" style="margin-bottom:var(--space-10)">
            <img data-src="${escapeHTML(p.image)}" alt="${escapeHTML(p.title)}" style="width:100%;border-radius:var(--radius-xl);aspect-ratio:16/9;object-fit:cover" loading="lazy">
          </div>` : ''}

        <div class="reveal" style="display:grid;grid-template-columns:1fr 1fr;gap:var(--space-8);margin-bottom:var(--space-10)">
          ${detailCard('The Problem', p.problem)}
          ${detailCard('The Solution', p.solution)}
        </div>

        <div class="reveal card" style="margin-bottom:var(--space-8)">
          <h3 style="font-size:var(--text-xl);margin-bottom:var(--space-4)">Development Process</h3>
          <p style="color:var(--text-secondary);line-height:1.9">${escapeHTML(p.process)}</p>
        </div>

        <div class="reveal card" style="margin-bottom:var(--space-8)">
          <h3 style="font-size:var(--text-xl);margin-bottom:var(--space-4)">Key Features</h3>
          <ul style="display:flex;flex-direction:column;gap:var(--space-3)">
            ${p.keyFeatures.map(f=>`
              <li style="display:flex;align-items:flex-start;gap:var(--space-3);font-size:var(--text-sm);color:var(--text-secondary)">
                <span style="color:var(--accent-primary);margin-top:2px">→</span>${escapeHTML(f)}
              </li>`).join('')}
          </ul>
        </div>

        <div class="reveal card" style="margin-bottom:var(--space-8)">
          <h3 style="font-size:var(--text-xl);margin-bottom:var(--space-4)">Tech Stack</h3>
          <div class="project-tags">${p.techStack.map(t=>`<span class="tag">${escapeHTML(t)}</span>`).join('')}</div>
        </div>

        <div class="reveal" style="display:grid;grid-template-columns:1fr 1fr;gap:var(--space-8);margin-bottom:var(--space-10)">
          ${detailCard('Challenges', p.challenges)}
          ${detailCard('Lessons Learned', p.lessonsLearned)}
        </div>

        <div class="reveal card" style="margin-bottom:var(--space-10)">
          <h3 style="font-size:var(--text-xl);margin-bottom:var(--space-3)">Future Improvements</h3>
          <p style="color:var(--text-secondary);line-height:1.9">${escapeHTML(p.futureImprovements)}</p>
        </div>

        <div class="reveal" style="text-align:center;padding:var(--space-8);background:var(--bg-card);border:1px solid var(--border-subtle);border-radius:var(--radius-xl)">
          <p style="color:var(--text-secondary);margin-bottom:var(--space-5)">Interested in discussing this project?</p>
          <a href="contact.html" class="btn btn-primary btn-lg">Get in Touch</a>
        </div>
      </article>
    </div>
  `;
  initLazyImages();
  initScrollReveal();
}

function metaCard(label, value) {
  return `<div class="card" style="text-align:center">
    <div style="font-size:var(--text-xs);color:var(--text-muted);font-weight:600;text-transform:uppercase;letter-spacing:.08em;margin-bottom:var(--space-1)">${escapeHTML(label)}</div>
    <div style="font-size:var(--text-sm);font-weight:700">${escapeHTML(String(value))}</div>
  </div>`;
}
function detailCard(title, body) {
  return `<div class="card">
    <h3 style="font-size:var(--text-lg);margin-bottom:var(--space-3)">${escapeHTML(title)}</h3>
    <p style="font-size:var(--text-sm);color:var(--text-secondary);line-height:1.9">${escapeHTML(body)}</p>
  </div>`;
}

/* Called by main.js for projects.html */
function initProjectsPage() {
  renderProjectGrid();
  initProjectFilters();
}
