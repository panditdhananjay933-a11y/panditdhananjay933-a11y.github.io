/**
 * HOME-BUILDER.JS
 * Dynamically renders all major home page sections from data files.
 */

/* ── Hero ───────────────────────────────────────────────────── */
function buildHeroSection() {
  if (typeof SITE_CONFIG === 'undefined') return;
  const C = SITE_CONFIG;

  // Name
  document.querySelectorAll('[data-hero-name]').forEach(el => el.textContent = C.name);
  document.querySelectorAll('[data-hero-title]').forEach(el => el.textContent = C.title);
  document.querySelectorAll('[data-hero-tagline]').forEach(el => el.textContent = C.tagline);
  document.querySelectorAll('[data-hero-location]').forEach(el => el.textContent = C.location);
  document.querySelectorAll('[data-hero-email]').forEach(el => { el.textContent = C.email; el.href = `mailto:${C.email}`; });
  document.querySelectorAll('[data-site-email]').forEach(el => el.dataset.email = C.email);

  // Nav logo
  document.querySelectorAll('[data-nav-initials]').forEach(el => el.textContent = C.initials);
  document.querySelectorAll('[data-nav-name]').forEach(el => el.textContent = C.name);

  // Social links
  if (C.social) {
    Object.entries(C.social).forEach(([key, url]) => {
      document.querySelectorAll(`[data-social="${key}"]`).forEach(el => {
        if (url) { el.href = url; el.style.display = ''; }
        else     { el.style.display = 'none'; }
      });
    });
  }

  // Resume button
  if (C.resume) {
    document.querySelectorAll('[data-resume]').forEach(el => { el.href = C.resume; });
  }

  // Profile image
  const profileImgs = document.querySelectorAll('[data-profile-img]');
  profileImgs.forEach(container => {
    if (C.profileImage) {
      const img = container.querySelector('img') || document.createElement('img');
      img.src = C.profileImage;
      img.alt = C.profileImageAlt;
      img.className = 'hero-profile-img';
      img.onerror = () => showInitialsPlaceholder(container, C.initials);
      if (!container.querySelector('img')) container.appendChild(img);
    } else {
      showInitialsPlaceholder(container, C.initials);
    }
  });

  // Availability status
  const avail = C.availability;
  document.querySelectorAll('[data-status-text]').forEach(el => el.textContent = avail.statusText);
  document.querySelectorAll('[data-status-dot]').forEach(el => {
    el.className = `status-dot status-dot--${avail.status}`;
  });

  // Footer credit
  document.querySelectorAll('[data-footer-name]').forEach(el => el.textContent = C.name);
}

function showInitialsPlaceholder(container, initials) {
  container.innerHTML = `<div class="hero-profile-placeholder">${escapeHTML(initials)}</div>`;
}

/* ── About ──────────────────────────────────────────────────── */
function buildAboutSection() {
  if (typeof SITE_CONFIG === 'undefined') return;
  const C = SITE_CONFIG;

  document.querySelectorAll('[data-about-text]').forEach(el => {
    el.innerHTML = C.about.split('\n\n').map(p => `<p>${escapeHTML(p.trim())}</p>`).join('');
  });
  document.querySelectorAll('[data-philosophy]').forEach(el => el.textContent = C.philosophy);

  if (typeof LEARNING_DATA !== 'undefined') {
    document.querySelectorAll('[data-current-learning]').forEach(el => {
      el.textContent = LEARNING_DATA.map(l => l.topic).join(', ');
    });
  }
}

/* ── Skills ─────────────────────────────────────────────────── */
function buildSkillsSection() {
  const container = document.getElementById('skills-container');
  if (!container || typeof SKILLS_DATA === 'undefined') return;

  // Build tabs
  const tabsEl = document.getElementById('skills-tabs');
  if (tabsEl) {
    tabsEl.innerHTML = `<button class="skill-tab active" data-cat="all">All</button>` +
      SKILLS_DATA.categories.map(cat =>
        `<button class="skill-tab" data-cat="${cat.id}">${escapeHTML(cat.label)}</button>`
      ).join('');

    tabsEl.querySelectorAll('.skill-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        tabsEl.querySelectorAll('.skill-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        filterSkills(tab.dataset.cat);
      });
    });
  }

  // Build skill cards
  container.innerHTML = SKILLS_DATA.categories.map(cat =>
    cat.skills.map(skill => `
      <div class="skill-card reveal" data-category="${cat.id}" title="${SKILLS_DATA.levelDescriptions[skill.level] || ''}">
        <div class="skill-icon">
          ${skill.icon ? `<i class="${escapeHTML(skill.icon)}"></i>` : '💡'}
        </div>
        <span class="skill-name">${escapeHTML(skill.name)}</span>
        <span class="skill-level level-${skill.level}">${escapeHTML(skill.level)}</span>
      </div>
    `).join('')
  ).join('');
}

function filterSkills(cat) {
  document.querySelectorAll('.skill-card').forEach(card => {
    card.classList.toggle('hidden', cat !== 'all' && card.dataset.category !== cat);
  });
}

/* ── Services ───────────────────────────────────────────────── */
function buildServicesSection() {
  const container = document.getElementById('services-container');
  if (!container) return;

  const services = [
    { icon: '🌐', title: 'Website Development', desc: 'Full-featured websites built with clean, semantic code — optimised for performance, accessibility, and mobile.', deliverables: ['Responsive design', 'SEO-ready markup', 'Cross-browser tested', 'Performance optimised'] },
    { icon: '🎨', title: 'UI/UX Design', desc: 'User-centred interface design that balances visual impact with usability. From wireframes to polished, pixel-perfect designs.', deliverables: ['Wireframes & prototypes', 'Design system', 'Figma files', 'Style guide'] },
    { icon: '⚡', title: 'Frontend Development', desc: 'Turning designs into fast, interactive, and maintainable front-end implementations with modern CSS and JavaScript.', deliverables: ['Semantic HTML', 'CSS animations', 'Interactive JS', 'Component library'] },
    { icon: '📱', title: 'Responsive Design', desc: 'Ensuring every website looks and works beautifully on every device — from wide desktop monitors to small mobile screens.', deliverables: ['Mobile-first approach', 'Fluid layouts', 'Touch interactions', 'All screen sizes'] },
    { icon: '🛠', title: 'Web App Development', desc: 'Building complete web applications with both frontend and backend — data-driven, secure, and scalable.', deliverables: ['Full-stack build', 'REST API integration', 'Database design', 'Authentication'] },
    { icon: '💡', title: 'Technical Consultation', desc: 'Advice on technology choices, architecture decisions, code quality, performance, and development strategy.', deliverables: ['Tech stack advice', 'Code review', 'Architecture plan', 'Best practices'] },
  ];

  container.innerHTML = services.map(s => `
    <div class="service-card reveal">
      <div class="service-icon">${s.icon}</div>
      <h3 class="service-title">${escapeHTML(s.title)}</h3>
      <p class="service-description">${escapeHTML(s.desc)}</p>
      <div class="service-deliverables">
        ${s.deliverables.map(d => `<span class="service-deliverable">${escapeHTML(d)}</span>`).join('')}
      </div>
    </div>
  `).join('');
}

/* ── Timeline (Experience + Education) ─────────────────────── */
function buildTimelineSection() {
  const expContainer = document.getElementById('experience-timeline');
  const eduContainer = document.getElementById('education-timeline');

  if (expContainer && typeof EXPERIENCE_DATA !== 'undefined') {
    expContainer.innerHTML = EXPERIENCE_DATA.map(e => renderTimelineItem(e)).join('');
  }
  if (eduContainer && typeof EDUCATION_DATA !== 'undefined') {
    eduContainer.innerHTML = EDUCATION_DATA.map(e => renderEduItem(e)).join('');
  }
}

function renderTimelineItem(e) {
  const typeColors = { work:'badge-green', internship:'badge-cyan', freelance:'badge-primary', volunteer:'badge-orange' };
  return `
    <div class="timeline-item reveal">
      <div class="timeline-dot ${e.current ? 'timeline-dot--active' : ''}"></div>
      <div class="timeline-card">
        <div class="timeline-header">
          <div>
            <div class="timeline-title">${escapeHTML(e.title)}</div>
            <div class="timeline-org">${escapeHTML(e.organization)}</div>
          </div>
          <div class="timeline-meta">
            <span class="timeline-date">${escapeHTML(e.startDate)} — ${escapeHTML(e.endDate)}</span>
            <span class="badge ${typeColors[e.type]||'badge-primary'} timeline-type">${escapeHTML(e.type)}</span>
          </div>
        </div>
        <p class="timeline-desc">${escapeHTML(e.description)}</p>
        ${e.achievements && e.achievements.length ? `
          <ul style="display:flex;flex-direction:column;gap:var(--space-2);margin-bottom:var(--space-4)">
            ${e.achievements.map(a => `<li style="font-size:var(--text-sm);color:var(--text-secondary);display:flex;gap:var(--space-2)"><span style="color:var(--accent-primary)">→</span>${escapeHTML(a)}</li>`).join('')}
          </ul>` : ''}
        <div class="timeline-skills">
          ${e.skills.map(s => `<span class="tag">${escapeHTML(s)}</span>`).join('')}
        </div>
      </div>
    </div>
  `;
}

function renderEduItem(e) {
  return `
    <div class="timeline-item reveal">
      <div class="timeline-dot ${e.current ? 'timeline-dot--active' : ''}"></div>
      <div class="timeline-card">
        <div class="timeline-header">
          <div>
            <div class="timeline-title">${escapeHTML(e.degree)} in ${escapeHTML(e.field)}</div>
            <div class="timeline-org">${escapeHTML(e.institution)}</div>
          </div>
          <span class="timeline-date">${escapeHTML(e.startDate)} — ${escapeHTML(e.endDate)}</span>
        </div>
        ${e.description ? `<p class="timeline-desc">${escapeHTML(e.description)}</p>` : ''}
        ${e.relevantCourses && e.relevantCourses.length ? `
          <div style="margin-bottom:var(--space-3)">
            <span style="font-size:var(--text-xs);color:var(--text-muted);font-weight:600;display:block;margin-bottom:var(--space-2)">Relevant Coursework</span>
            <div class="timeline-skills">${e.relevantCourses.map(c=>`<span class="tag">${escapeHTML(c)}</span>`).join('')}</div>
          </div>` : ''}
      </div>
    </div>
  `;
}

/* ── Testimonials ───────────────────────────────────────────── */
function buildTestimonialsSection() {
  const track = document.getElementById('testimonials-track');
  if (!track || typeof TESTIMONIALS_DATA === 'undefined') return;

  track.innerHTML = TESTIMONIALS_DATA.map(t => `
    <div class="testimonial-slide">
      <div class="testimonial-card">
        <div class="testimonial-quote-mark">"</div>
        ${t.isPlaceholder ? `<div class="badge badge-orange" style="margin-bottom:var(--space-4)">⚠ Sample — replace with real testimonials</div>` : ''}
        <p class="testimonial-text">"${escapeHTML(t.feedback)}"</p>
        <div class="testimonial-author">
          <div class="testimonial-avatar">${escapeHTML(t.initials)}</div>
          <div>
            <div class="testimonial-name">${escapeHTML(t.name)}</div>
            <div class="testimonial-role">${escapeHTML(t.role)}${t.company ? `, ${escapeHTML(t.company)}` : ''}</div>
          </div>
        </div>
      </div>
    </div>
  `).join('');

  // Build dots
  const dotsEl = document.getElementById('carousel-dots');
  if (dotsEl) {
    dotsEl.innerHTML = TESTIMONIALS_DATA.map((_, i) =>
      `<button class="carousel-dot ${i===0?'active':''}" data-idx="${i}" aria-label="Go to testimonial ${i+1}"></button>`
    ).join('');
  }
}

function initTestimonialsCarousel() {
  const track  = document.getElementById('testimonials-track');
  const prevBtn = document.getElementById('carousel-prev');
  const nextBtn = document.getElementById('carousel-next');
  const dotsEl  = document.getElementById('carousel-dots');
  if (!track) return;

  let current = 0;
  const total = track.children.length;
  if (total === 0) return;

  function goTo(idx) {
    current = (idx + total) % total;
    track.style.transform = `translateX(-${current * 100}%)`;
    dotsEl && dotsEl.querySelectorAll('.carousel-dot').forEach((d, i) => d.classList.toggle('active', i === current));
  }

  prevBtn && prevBtn.addEventListener('click', () => goTo(current - 1));
  nextBtn && nextBtn.addEventListener('click', () => goTo(current + 1));
  dotsEl && dotsEl.addEventListener('click', e => {
    if (e.target.classList.contains('carousel-dot')) goTo(Number(e.target.dataset.idx));
  });

  // Keyboard support
  track.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') goTo(current - 1);
    if (e.key === 'ArrowRight') goTo(current + 1);
  });

  // Auto-advance
  let auto = setInterval(() => goTo(current + 1), 5000);
  track.closest('.testimonials-carousel')?.addEventListener('mouseenter', () => clearInterval(auto));
  track.closest('.testimonials-carousel')?.addEventListener('mouseleave', () => { auto = setInterval(() => goTo(current + 1), 5000); });
}

/* ── FAQ ────────────────────────────────────────────────────── */
function buildFAQSection() {
  const container = document.getElementById('faq-container');
  if (!container) return;

  const faqs = [
    { q: 'Who are you and what do you do?', a: 'I\'m a software developer and creative technologist. I build websites, web applications, and digital products — with a focus on clean code, good design, and meaningful user experiences.' },
    { q: 'What technologies do you work with?', a: 'My core stack includes JavaScript, HTML5, CSS3, Python, Node.js, and React. I\'m comfortable across the full stack and always learning new tools when a project calls for them.' },
    { q: 'Are you available for freelance projects?', a: `${typeof SITE_CONFIG !== 'undefined' && SITE_CONFIG.availability.freelance ? 'Yes — I\'m currently open to freelance work.' : 'Please check my availability status or contact me directly to discuss your project.'} Reach out via the contact form or email and I\'ll respond within 48 hours.` },
    { q: 'What type of projects are you most interested in?', a: 'I enjoy projects with real problems to solve — whether that\'s a full web application, an interactive product page, a redesign that needs breathing room, or an AI-powered tool. I\'m drawn to work where thoughtful design and solid engineering matter.' },
    { q: 'How do you approach a new project?', a: 'I start by understanding the problem — not just the deliverables. I ask questions, understand the users, and then plan the architecture before writing a single line of code. Building the right thing is more important than building the thing right.' },
    { q: 'Do you work with designers or other developers?', a: 'Yes. I enjoy collaborative work. I can work from Figma designs, pair with other developers, or take full ownership of a project end-to-end. I\'m comfortable communicating technical decisions to non-technical stakeholders.' },
    { q: 'How can I contact you?', a: 'The best way is through the contact form on this site. You can also email me directly or connect on LinkedIn or GitHub. I typically respond within 1–2 business days.' },
    { q: 'Do you share your work publicly or write about what you learn?', a: 'I maintain this website as my central hub — including a blog where I share lessons from projects, programming insights, and things I\'m currently exploring. My code lives on GitHub.' },
  ];

  container.innerHTML = faqs.map((item, i) => `
    <div class="faq-item reveal" role="listitem">
      <button class="faq-question" aria-expanded="false" aria-controls="faq-answer-${i}">
        ${escapeHTML(item.q)}
        <span class="faq-icon" aria-hidden="true">+</span>
      </button>
      <div class="faq-answer" id="faq-answer-${i}" role="region">${escapeHTML(item.a)}</div>
    </div>
  `).join('');

  // Accordion behaviour
  container.addEventListener('click', e => {
    const btn = e.target.closest('.faq-question');
    if (!btn) return;
    const item = btn.closest('.faq-item');
    const isOpen = item.classList.contains('open');
    // Close all
    container.querySelectorAll('.faq-item').forEach(el => { el.classList.remove('open'); el.querySelector('.faq-question').setAttribute('aria-expanded','false'); });
    // Open clicked if was closed
    if (!isOpen) { item.classList.add('open'); btn.setAttribute('aria-expanded','true'); }
  });

  container.setAttribute('role', 'list');
}

/* ── Terminal ───────────────────────────────────────────────── */
function initTerminal() {
  const input   = document.getElementById('terminal-input');
  const output  = document.getElementById('terminal-output');
  const form    = document.getElementById('terminal-form');
  if (!input || !output) return;

  const C = typeof SITE_CONFIG !== 'undefined' ? SITE_CONFIG : {};

  const commands = {
    help: () => `Available commands:\n  about     — About me\n  skills    — My skills\n  projects  — My projects\n  contact   — How to reach me\n  resume    — Resume info\n  status    — Availability status\n  clear     — Clear terminal\n  whoami    — My name\n  social    — Social links`,
    about: () => `${C.name || 'Pandit Dhananjay'} — ${C.title || 'Developer'}\n${C.location || 'Location'}\n\n${(C.about || 'Edit SITE_CONFIG.about to add your story.').split('\n\n')[0]}`,
    skills: () => typeof SKILLS_DATA !== 'undefined'
      ? SKILLS_DATA.categories.map(c => `${c.label}:\n  ${c.skills.map(s=>s.name).join(', ')}`).join('\n')
      : 'Skills data not loaded.',
    projects: () => typeof PROJECTS_DATA !== 'undefined'
      ? PROJECTS_DATA.map(p => `[${p.status}] ${p.title} — ${p.shortDescription}`).join('\n')
      : 'Projects data not loaded.',
    contact: () => `Email:    ${C.email || 'contact@panditdhananjay.com.np'}\nGitHub:   ${C.social?.github || '#'}\nLinkedIn: ${C.social?.linkedin || '#'}`,
    resume:  () => `Download resume: ${C.resume || 'assets/documents/resume.pdf'}\nOr visit: resume.html`,
    status:  () => `Status: ${C.availability?.statusText || 'Check availability'}\nCurrently: ${C.availability?.currentFocus || 'N/A'}\nOpen to: ${(C.availability?.openTo||[]).join(', ')}`,
    whoami:  () => C.name || 'Pandit Dhananjay',
    social:  () => Object.entries(C.social || {}).filter(([,v])=>v).map(([k,v])=>`${k}: ${v}`).join('\n'),
    clear: () => null,
  };

  let history = [], histIdx = -1;

  function addLine(type, text) {
    text.split('\n').forEach(line => {
      const div = document.createElement('div');
      div.className = `terminal-line${type ? ' terminal-'+type : ''}`;
      div.textContent = line;
      output.appendChild(div);
    });
    output.scrollTop = output.scrollHeight;
  }

  function run(cmd) {
    cmd = cmd.trim().toLowerCase();
    if (!cmd) return;
    history.unshift(cmd); histIdx = -1;
    addLine('', '');
    addLine('', `\u276F ${cmd}`);

    if (cmd === 'clear') { output.innerHTML = ''; return; }
    const fn = commands[cmd];
    if (fn) addLine('output', fn());
    else    addLine('output accent', `Command not found: "${cmd}". Type "help" for available commands.`);
  }

  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      run(input.value);
      input.value = '';
    });
  }

  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp')   { histIdx = Math.min(histIdx+1, history.length-1); input.value = history[histIdx]||''; }
    if (e.key === 'ArrowDown') { histIdx = Math.max(histIdx-1, -1); input.value = histIdx>=0 ? history[histIdx] : ''; }
  });

  // Welcome message
  addLine('output cyan', `Welcome to Pandit Dhananjay's Interactive Terminal`);
  addLine('output', 'Type "help" to see available commands.\n');
}
