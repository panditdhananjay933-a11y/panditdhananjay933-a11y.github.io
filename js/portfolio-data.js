/**
 * portfolio-data.js
 * Fetches all content from Supabase and updates the portfolio DOM.
 * Runs on every page load — changes saved in admin appear immediately.
 * Falls back gracefully to static HTML if Supabase is unreachable.
 */
(async function () {
  'use strict';

  const URL_ = 'https://crjtovwkqttpycnbuxvs.supabase.co';
  const KEY_ = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNyanRvdndrcXR0cHljbmJ1eHZzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcyODQzOTksImV4cCI6MjExMjg2MDM5OX0.cBOvrL7RyTe2ogBRuR2f-IFtpvbexwpPl3-PPTNNbDg';
  const H_   = { 'apikey': KEY_, 'Authorization': `Bearer ${KEY_}` };

  /* ---- tiny helpers ---- */
  function esc(s) {
    return String(s ?? '')
      .replace(/&/g,'&amp;').replace(/</g,'&lt;')
      .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }
  async function q(table, params='') {
    try {
      const r = await fetch(`${URL_}/rest/v1/${table}?${params}`, { headers: H_ });
      return r.ok ? await r.json() : null;
    } catch { return null; }
  }

  /* ==============================================================
     1. PROFILE
     ============================================================== */
  const prof = await q('profile', 'id=eq.1&select=*');
  if (prof && prof[0]) {
    const p = prof[0];

    if (p.full_name) {
      const h1 = document.getElementById('hero-name');
      if (h1) h1.textContent = p.full_name;
      document.title = p.full_name + ' — Junior Software Developer | Nepal';
    }

    if (p.headline) {
      const hl = document.querySelector('.hero-title');
      if (hl) {
        const parts = p.headline.split('|');
        hl.innerHTML = esc(parts[0].trim()) +
          (parts[1] ? ` &nbsp;·&nbsp; <strong>${esc(parts[1].trim())}</strong>` : '');
      }
    }

    if (p.intro) {
      const el = document.querySelector('.hero-intro');
      if (el) el.textContent = p.intro;
    }

    if (p.email) {
      document.querySelectorAll('a[href^="mailto:"]').forEach(a => {
        a.href = 'mailto:' + p.email;
        if (a.textContent.includes('@')) a.textContent = p.email;
      });
      const cv1 = document.querySelector('.contact-item[href^="mailto"] .contact-value');
      if (cv1) cv1.textContent = p.email;
    }

    if (p.phone) {
      document.querySelectorAll('a[href^="tel:"]').forEach(a => {
        a.href = 'tel:' + p.phone.replace(/\s/g,'');
        if (a.textContent.includes('+')) a.textContent = p.phone;
      });
    }

    if (p.linkedin_url) {
      document.querySelectorAll('a[aria-label="LinkedIn profile"]').forEach(a => {
        a.href = p.linkedin_url;
      });
      const lv = document.querySelector('.contact-item[href*="linkedin"] .contact-value');
      if (lv) lv.textContent = p.linkedin_url.replace('https://linkedin.com/in/','').replace(/\/$/,'');
    }

    if (p.github_url) {
      document.querySelectorAll('a[aria-label="GitHub profile"]').forEach(a => {
        a.href = p.github_url;
      });
      const gv = document.querySelector('.contact-item[href*="github"] .contact-value');
      if (gv) gv.textContent = p.github_url.replace('https://github.com/','');
    }

    if (p.photo_url) {
      const img = document.getElementById('hero-img');
      const ini = document.getElementById('hero-initials');
      if (img) {
        img.src = p.photo_url;
        img.style.display = 'block';
        if (ini) ini.style.display = 'none';
      }
    }
  }

  /* ==============================================================
     2. CV  — buttons always visible; href updated when CV exists
     ============================================================== */
  const cvBtns = ['nav-cv-btn','mobile-cv-btn','hero-cv-btn']
    .map(id => document.getElementById(id)).filter(Boolean);

  // Always show buttons — remove any disabling from main.js
  cvBtns.forEach(el => {
    el.style.opacity = '';
    el.style.pointerEvents = '';
    el.removeAttribute('aria-disabled');
  });

  const cvRows = await q('documents', 'type=eq.cv&select=file_url,file_name&limit=1');
  if (cvRows && cvRows[0] && cvRows[0].file_url) {
    const cvUrl  = cvRows[0].file_url;
    const cvName = cvRows[0].file_name || 'resume.pdf';

    // Update all Download CV buttons
    cvBtns.forEach(el => {
      el.href = cvUrl;
      el.setAttribute('download', cvName);
    });

    // Update cv-card in Documents section — replace div with anchor
    const cvCard = document.getElementById('cv-card');
    if (cvCard) {
      const a = document.createElement('a');
      a.href      = cvUrl;
      a.download  = cvName;
      a.className = cvCard.className.replace(' disabled','');
      a.id        = 'cv-card';
      a.style.cursor = 'pointer';
      a.innerHTML = cvCard.innerHTML;
      const desc  = a.querySelector('.document-desc');
      if (desc) desc.textContent = 'Latest CV — click to download PDF';
      cvCard.parentNode.replaceChild(a, cvCard);
    }
  } else {
    // No CV uploaded yet — dim the cv-card only (not the buttons)
    const cvCard = document.getElementById('cv-card');
    if (cvCard) {
      cvCard.classList.add('disabled');
      const desc = cvCard.querySelector('.document-desc');
      if (desc) desc.textContent = 'CV not yet uploaded — check back soon';
    }
  }

  /* ==============================================================
     3. PROJECTS
     ============================================================== */
  const projects = await q('projects', 'is_published=eq.true&order=sort_order.asc&select=*');
  const pgrid = document.getElementById('projects-grid');
  if (pgrid && projects && projects.length > 0) {
    pgrid.innerHTML = projects.map(p => {
      const techs = (p.technologies || '').split(',').map(t=>t.trim()).filter(Boolean);
      const techHTML = techs.map(t=>`<span class="tag">${esc(t)}</span>`).join('');
      const badge = p.status==='research'?'badge-amber':p.status==='academic'?'badge-blue':'badge-slate';
      const statusLabel = p.status ? p.status.charAt(0).toUpperCase()+p.status.slice(1) : 'Project';
      const visual = p.image_url
        ? `<img src="${esc(p.image_url)}" alt="${esc(p.title)}" loading="lazy" style="width:100%;height:100%;object-fit:cover;">`
        : `<div class="proj-abstract proj-abstract-ai" aria-hidden="true">
             <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
               <circle cx="40" cy="40" r="28" stroke="#0ea5e9" stroke-width="1.5" opacity=".35"/>
               <circle cx="40" cy="40" r="6" fill="#0ea5e9" opacity=".25"/>
               <path d="M22 40h36M40 22v36" stroke="#0ea5e9" stroke-width="1.5" opacity=".5"/>
             </svg></div>`;
      const ghLink = p.github_url
        ? `<a href="${esc(p.github_url)}" class="project-link" target="_blank" rel="noopener">
             <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/></svg>GitHub</a>` : '';
      const demoLink = p.demo_url
        ? `<a href="${esc(p.demo_url)}" class="project-link" target="_blank" rel="noopener">Live Demo</a>` : '';
      return `
        <article class="project-card" aria-label="${esc(p.title)} project">
          <div class="project-visual">${visual}</div>
          <div class="project-body">
            <div class="project-header">
              <h3 class="project-title">${esc(p.title)}</h3>
              <span class="project-status"><span class="badge ${badge}">${esc(statusLabel)}</span></span>
            </div>
            ${p.problem?`<p class="project-problem">Problem</p><p class="project-desc">${esc(p.problem)}</p>`:''}
            ${p.description?`<p class="project-desc">${esc(p.description)}</p>`:''}
            ${techHTML?`<div class="project-tech">${techHTML}</div>`:''}
            ${(ghLink||demoLink)?`<div class="project-links">${ghLink}${demoLink}</div>`:''}
          </div>
        </article>`;
    }).join('');
  }

  /* ==============================================================
     4. SKILLS
     ============================================================== */
  const skills = await q('skills', 'order=category.asc,sort_order.asc&select=name,category');
  const sgrid  = document.getElementById('skills-grid');
  if (sgrid && skills && skills.length > 0) {
    const groups = {};
    skills.forEach(s => { (groups[s.category] = groups[s.category]||[]).push(s.name); });
    sgrid.innerHTML = Object.entries(groups).map(([cat,items])=>`
      <div class="skill-group">
        <div class="skill-group-title">${esc(cat)}</div>
        <ul class="skill-list">
          ${items.map(n=>`<li class="skill-item"><span class="skill-dot" aria-hidden="true"></span>${esc(n)}</li>`).join('')}
        </ul>
      </div>`).join('');
  }

  /* ==============================================================
     5. EDUCATION
     ============================================================== */
  const edu = await q('education', 'order=sort_order.asc&select=*');
  const etl = document.getElementById('education-timeline');
  if (etl && edu && edu.length > 0) {
    etl.innerHTML = edu.map(e=>`
      <div class="timeline-item">
        <div class="timeline-dot" aria-hidden="true">
          <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 14l9-5-9-5-9 5 9 5z"/>
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0112 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"/>
          </svg>
        </div>
        <div class="timeline-content">
          <div class="timeline-degree">${esc(e.degree)}</div>
          <div class="timeline-school">${esc(e.institution)}</div>
          ${e.location?`<div class="timeline-location">${esc(e.location)}</div>`:''}
          ${e.period?`<span class="timeline-period">${esc(e.period)}</span>`:''}
        </div>
      </div>`).join('');
  }

  /* ==============================================================
     6. RESEARCH
     ============================================================== */
  const research = await q('research', 'order=sort_order.asc&select=*');
  const rgrid    = document.getElementById('research-grid');
  if (rgrid && research && research.length > 0) {
    rgrid.innerHTML = research.map(r=>{
      // Bold the author's name without double-escaping
      const authorsRaw = r.authors || '';
      const authorsHL  = authorsRaw
        .replace('Pandit Dhananjay', '<strong>Pandit Dhananjay</strong>')
        .replace('P. Dhananjay',     '<strong>P. Dhananjay</strong>');
      // Badge colour: green for presented/published, blue for accepted, amber otherwise
      const rBadge = /presented|published/i.test(r.status||'') ? 'badge-green'
                   : /accepted/i.test(r.status||'') ? 'badge-blue' : 'badge-amber';
      return `
        <article class="research-card">
          <div class="research-top">
            <h3 class="research-title">${esc(r.title)}</h3>
            <span class="research-status"><span class="badge ${rBadge}">${esc(r.status||'Unpublished')}</span></span>
          </div>
          <p class="research-authors">${authorsHL}</p>
          ${r.venue      ?`<p class="research-venue">${esc(r.venue)}</p>`:''}
          ${r.affiliation?`<p class="research-venue">${esc(r.affiliation)}</p>`:''}
          ${r.summary    ?`<p class="research-summary">${esc(r.summary)}</p>`:''}
          <div class="research-links">
            ${r.pdf_url
              ?`<a href="${esc(r.pdf_url)}" class="project-link" target="_blank" rel="noopener">Download PDF</a>`
              :`<span class="project-link disabled">PDF not yet available</span>`}
            ${r.doi_url?`<a href="${esc(r.doi_url)}" class="project-link" target="_blank" rel="noopener">DOI</a>`:''}
          </div>
        </article>`;
    }).join('');
  }

  /* ==============================================================
     7. DOCUMENTS (non-CV public files)
     ============================================================== */
  const docs  = await q('documents', 'is_public=eq.true&type=neq.cv&order=created_at.desc&select=*');
  const dgrid = document.getElementById('documents-grid');
  if (dgrid && docs && docs.length > 0) {
    const extra = docs.map(d=>`
      <a href="${esc(d.file_url)}" class="document-card" target="_blank" rel="noopener" download>
        <div class="document-icon">
          <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
          </svg>
        </div>
        <div class="document-name">${esc(d.name)}</div>
        <div class="document-desc">${esc(d.type)}</div>
        <div class="document-action">↓ Download</div>
      </a>`).join('');
    dgrid.insertAdjacentHTML('beforeend', extra);
  }

})();
