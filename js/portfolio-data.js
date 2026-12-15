/**
 * portfolio-data.js
 * Fetches content from Supabase and updates the portfolio DOM.
 * Runs after the static HTML is already visible — no flash of empty content.
 * Falls back to static HTML if Supabase is unreachable.
 */

(async function () {
  'use strict';

  const SUPABASE_URL = 'https://crjtovwkqttpycnbuxvs.supabase.co';
  const ANON_KEY     = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNyanRvdndrcXR0cHljbmJ1eHZzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcyODQzOTksImV4cCI6MjExMjg2MDM5OX0.cBOvrL7RyTe2ogBRuR2f-IFtpvbexwpPl3-PPTNNbDg';

  // ---- Helpers ------------------------------------------------
  function esc(s) {
    return String(s ?? '')
      .replace(/&/g,'&amp;').replace(/</g,'&lt;')
      .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  async function query(table, params = '') {
    try {
      const r = await fetch(
        `${SUPABASE_URL}/rest/v1/${table}?${params}`,
        { headers: { 'apikey': ANON_KEY, 'Authorization': `Bearer ${ANON_KEY}` } }
      );
      if (!r.ok) return null;
      return await r.json();
    } catch { return null; }
  }

  function setText(id, val) {
    const el = document.getElementById(id);
    if (el && val) el.textContent = val;
  }

  function setHTML(id, val) {
    const el = document.getElementById(id);
    if (el && val != null) el.innerHTML = val;
  }

  function setAttr(id, attr, val) {
    const el = document.getElementById(id);
    if (el && val) el.setAttribute(attr, val);
  }

  function setSrc(id, src) {
    const el = document.getElementById(id);
    if (el && src) {
      el.src = src;
      el.style.display = 'block';
      const initials = document.getElementById('hero-initials');
      if (initials) initials.style.display = 'none';
    }
  }

  // ---- 1. PROFILE ---------------------------------------------
  const profile = await query('profile', 'id=eq.1&select=*');
  if (profile && profile[0]) {
    const p = profile[0];

    // Name
    if (p.full_name) {
      setText('hero-name', p.full_name);
      document.title = `${p.full_name} — Junior Software Developer | Nepal`;
    }

    // Headline
    if (p.headline) {
      const hl = document.querySelector('.hero-title');
      if (hl) {
        const parts = p.headline.split('|');
        hl.innerHTML = parts[0].trim() + (parts[1] ? ` &nbsp;·&nbsp; <strong>${esc(parts[1].trim())}</strong>` : '');
      }
    }

    // Intro
    if (p.intro) {
      const intro = document.querySelector('.hero-intro');
      if (intro) intro.textContent = p.intro;
    }

    // Location
    if (p.location) {
      const loc = document.querySelector('.hero-meta-item:first-child');
      if (loc) {
        const svg = loc.querySelector('svg');
        loc.textContent = '';
        if (svg) loc.appendChild(svg);
        loc.append(p.location);
      }
    }

    // Email — update all email links
    if (p.email) {
      document.querySelectorAll('a[href^="mailto:"]').forEach(a => {
        a.href = `mailto:${p.email}`;
        if (a.textContent.includes('@')) a.textContent = p.email;
      });
      const emailMeta = document.querySelector('.hero-meta-item a[href^="mailto"]');
      if (emailMeta) { emailMeta.href = `mailto:${p.email}`; emailMeta.textContent = p.email; }
    }

    // Phone
    if (p.phone) {
      document.querySelectorAll('a[href^="tel:"]').forEach(a => {
        a.href = `tel:${p.phone.replace(/\s/g,'')}`;
        if (a.textContent.includes('+')) a.textContent = p.phone;
      });
    }

    // LinkedIn
    if (p.linkedin_url) {
      document.querySelectorAll('a[aria-label="LinkedIn profile"], a[href*="linkedin.com"]').forEach(a => {
        a.href = p.linkedin_url;
      });
      // Contact section value
      const liVal = document.querySelector('.contact-item a[href*="linkedin"] + div .contact-value, .contact-item[href*="linkedin"] .contact-value');
      if (liVal) liVal.textContent = p.linkedin_url.split('/in/')[1]?.replace('/','') || p.linkedin_url;
    }

    // GitHub
    if (p.github_url) {
      document.querySelectorAll('a[aria-label="GitHub profile"], a[href*="github.com/pandit"]').forEach(a => {
        a.href = p.github_url;
      });
    }

    // Photo
    if (p.photo_url) {
      setSrc('hero-img', p.photo_url);
    }

    // About section bio
    if (p.intro) {
      const aboutText = document.querySelector('.about-text p:first-child');
      // Don't overwrite about section — it has more detail than the hero intro
    }
  }

  // ---- 2. CV --------------------------------------------------
  const cvDoc = await query('documents', 'type=eq.cv&select=file_url,file_name&limit=1');
  if (cvDoc && cvDoc[0] && cvDoc[0].file_url) {
    const cvUrl = cvDoc[0].file_url;
    // Update all CV download buttons
    document.querySelectorAll('[id$="-cv-btn"], a[download][href*="resume"]').forEach(a => {
      a.href = cvUrl;
      a.style.opacity = '1';
      a.style.pointerEvents = 'auto';
      a.removeAttribute('aria-disabled');
    });
    // CV card in documents section
    const cvCard = document.getElementById('cv-card');
    if (cvCard) {
      cvCard.style.cursor = 'pointer';
      cvCard.classList.remove('disabled');
      cvCard.setAttribute('href', cvUrl);
      cvCard.setAttribute('download', '');
      // Change tag to anchor if it's a div
      if (cvCard.tagName === 'DIV') {
        const a = document.createElement('a');
        a.href = cvUrl;
        a.download = cvDoc[0].file_name || 'resume.pdf';
        a.className = cvCard.className;
        a.id = cvCard.id;
        a.innerHTML = cvCard.innerHTML;
        const desc = a.querySelector('.document-desc');
        if (desc) desc.textContent = 'Latest CV — click to download';
        cvCard.parentNode.replaceChild(a, cvCard);
      }
    }
  }

  // ---- 3. PROJECTS --------------------------------------------
  const projects = await query('projects', 'is_published=eq.true&order=sort_order.asc&select=*');
  if (projects && projects.length > 0) {
    const grid = document.getElementById('projects-grid');
    if (grid) {
      // Clear existing static cards and replace with dynamic ones
      grid.innerHTML = projects.map(p => {
        const techs = (p.technologies || '').split(',').map(t => t.trim()).filter(Boolean);
        const techHTML = techs.map(t => `<span class="tag">${esc(t)}</span>`).join('');

        const badgeClass = p.status === 'research' ? 'badge-amber'
                         : p.status === 'academic'  ? 'badge-blue'
                         : p.status === 'personal'  ? 'badge-slate' : 'badge-slate';
        const statusLabel = p.status ? p.status.charAt(0).toUpperCase() + p.status.slice(1) : 'Project';

        const visual = p.image_url
          ? `<img src="${esc(p.image_url)}" alt="${esc(p.title)}" loading="lazy" style="width:100%;height:100%;object-fit:cover;">`
          : `<div class="proj-abstract proj-abstract-ai" aria-hidden="true">
               <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
                 <circle cx="40" cy="40" r="28" stroke="#0ea5e9" stroke-width="1.5" opacity=".4"/>
                 <circle cx="40" cy="40" r="16" stroke="#38bdf8" stroke-width="1" opacity=".5"/>
                 <circle cx="40" cy="40" r="6" fill="#0ea5e9" opacity=".3"/>
                 <path d="M24 40h32M40 24v32" stroke="#0ea5e9" stroke-width="1.5" opacity=".6"/>
               </svg>
             </div>`;

        const ghLink = p.github_url
          ? `<a href="${esc(p.github_url)}" class="project-link" target="_blank" rel="noopener noreferrer">
               <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/></svg>
               GitHub
             </a>`
          : '';

        const demoLink = p.demo_url
          ? `<a href="${esc(p.demo_url)}" class="project-link" target="_blank" rel="noopener noreferrer">
               <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/></svg>
               Live Demo
             </a>`
          : '';

        return `
          <article class="project-card" aria-label="${esc(p.title)} project">
            <div class="project-visual">${visual}</div>
            <div class="project-body">
              <div class="project-header">
                <h3 class="project-title">${esc(p.title)}</h3>
                <span class="project-status"><span class="badge ${badgeClass}">${esc(statusLabel)}</span></span>
              </div>
              ${p.problem ? `<p class="project-problem">Problem</p><p class="project-desc">${esc(p.problem)}</p>` : ''}
              ${p.description ? `<p class="project-desc">${esc(p.description)}</p>` : ''}
              ${techHTML ? `<div class="project-tech">${techHTML}</div>` : ''}
              ${(ghLink || demoLink) ? `<div class="project-links">${ghLink}${demoLink}</div>` : ''}
            </div>
          </article>`;
      }).join('');
    }
  }

  // ---- 4. SKILLS ----------------------------------------------
  const skills = await query('skills', 'order=category.asc,sort_order.asc&select=name,category');
  if (skills && skills.length > 0) {
    const grid = document.getElementById('skills-grid');
    if (grid) {
      // Group by category
      const groups = {};
      skills.forEach(s => {
        if (!groups[s.category]) groups[s.category] = [];
        groups[s.category].push(s.name);
      });

      grid.innerHTML = Object.entries(groups).map(([cat, items]) => `
        <div class="skill-group">
          <div class="skill-group-title">${esc(cat)}</div>
          <ul class="skill-list">
            ${items.map(n => `<li class="skill-item"><span class="skill-dot" aria-hidden="true"></span>${esc(n)}</li>`).join('')}
          </ul>
        </div>`
      ).join('');
    }
  }

  // ---- 5. EDUCATION -------------------------------------------
  const edu = await query('education', 'order=sort_order.asc&select=*');
  if (edu && edu.length > 0) {
    const timeline = document.getElementById('education-timeline');
    if (timeline) {
      timeline.innerHTML = edu.map(e => `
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
            ${e.location ? `<div class="timeline-location"><svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/></svg>${esc(e.location)}</div>` : ''}
            ${e.period ? `<span class="timeline-period">${esc(e.period)}</span>` : ''}
          </div>
        </div>`
      ).join('');
    }
  }

  // ---- 6. RESEARCH --------------------------------------------
  const research = await query('research', 'order=sort_order.asc&select=*');
  if (research && research.length > 0) {
    const grid = document.getElementById('research-grid');
    if (grid) {
      grid.innerHTML = research.map(r => `
        <article class="research-card">
          <div class="research-top">
            <h3 class="research-title">${esc(r.title)}</h3>
            <span class="research-status"><span class="badge badge-amber">${esc(r.status || 'Unpublished')}</span></span>
          </div>
          <p class="research-authors">${esc(r.authors || '').replace('Pandit Dhananjay','<strong>Pandit Dhananjay</strong>').replace('P. Dhananjay','<strong>P. Dhananjay</strong>').replace('&lt;strong&gt;','<strong>').replace('&lt;/strong&gt;','</strong>')}</p>
          ${r.venue ? `<p class="research-venue">${esc(r.venue)}</p>` : ''}
          ${r.affiliation ? `<p class="research-venue">${esc(r.affiliation)}</p>` : ''}
          ${r.summary ? `<p class="research-summary">${esc(r.summary)}</p>` : ''}
          <div class="research-links">
            ${r.pdf_url ? `<a href="${esc(r.pdf_url)}" class="project-link" target="_blank" rel="noopener">
              <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
              Download PDF</a>` : `<span class="project-link disabled">PDF not yet available</span>`}
            ${r.doi_url ? `<a href="${esc(r.doi_url)}" class="project-link" target="_blank" rel="noopener">DOI Link</a>` : ''}
          </div>
        </article>`
      ).join('');
    }
  }

  // ---- 7. DOCUMENTS -------------------------------------------
  const docs = await query('documents', 'is_public=eq.true&order=created_at.desc&select=*');
  if (docs && docs.length > 0) {
    const grid = document.getElementById('documents-grid');
    if (grid) {
      // Keep CV card (first child) and add dynamic docs
      const cvCard = grid.querySelector('#cv-card');
      const extra = docs.filter(d => d.type !== 'cv').map(d => `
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
      if (extra) grid.insertAdjacentHTML('beforeend', extra);
    }
  }

})();
