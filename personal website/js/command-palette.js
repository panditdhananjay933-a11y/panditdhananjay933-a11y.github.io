/**
 * COMMAND PALETTE — Ctrl/Cmd+K
 */
function initCommandPalette() {
  const palette = document.getElementById('command-palette');
  const input   = document.getElementById('command-input');
  if (!palette || !input) return;

  const commands = [
    { icon:'🏠', label:'Go to Home',         action: () => navigate('index.html'),          shortcut:'H' },
    { icon:'👤', label:'About Me',            action: () => navigate('about.html'),           shortcut:'' },
    { icon:'💼', label:'View Projects',        action: () => navigate('projects.html'),        shortcut:'' },
    { icon:'📝', label:'Open Blog',           action: () => navigate('blog.html'),            shortcut:'' },
    { icon:'🎮', label:'Playground',          action: () => navigate('playground.html'),      shortcut:'' },
    { icon:'📄', label:'Resume',              action: () => navigate('resume.html'),          shortcut:'' },
    { icon:'✉️', label:'Contact Me',          action: () => navigate('contact.html'),         shortcut:'C' },
    { icon:'⬇️', label:'Download Resume',     action: downloadResume,                         shortcut:'' },
    { icon:'🌙', label:'Toggle Dark/Light',   action: () => { const t=document.documentElement.getAttribute('data-theme')||'dark'; applyTheme(t==='dark'?'light':'dark'); }, shortcut:'T' },
    { icon:'🔗', label:'Copy Page URL',       action: () => copyToClipboard(window.location.href,'Link copied!'), shortcut:'' },
  ];

  function navigate(url) { window.location.href = url; }
  function downloadResume() {
    const a = document.createElement('a');
    a.href = typeof SITE_CONFIG !== 'undefined' ? SITE_CONFIG.resume : 'assets/documents/resume.pdf';
    a.download = 'resume.pdf';
    a.click();
  }

  let focused = 0;

  function open() {
    palette.classList.add('active');
    input.value = '';
    renderResults(commands);
    input.focus();
    document.body.style.overflow = 'hidden';
    trapFocus(palette);
  }
  function close() {
    palette.classList.remove('active');
    document.body.style.overflow = '';
  }

  function renderResults(list) {
    const container = document.getElementById('command-results');
    if (!container) return;
    focused = 0;
    container.innerHTML = list.length
      ? list.map((cmd, i) => `
          <div class="command-item ${i===0?'focused':''}" data-idx="${i}" tabindex="0" role="option" aria-selected="${i===0}">
            <div class="command-item-icon">${cmd.icon}</div>
            <span class="command-item-label">${escapeHTML(cmd.label)}</span>
            ${cmd.shortcut ? `<span class="command-item-shortcut">${escapeHTML(cmd.shortcut)}</span>` : ''}
          </div>
        `).join('')
      : '<div style="padding:var(--space-5);text-align:center;color:var(--text-muted);font-size:var(--text-sm)">No results</div>';

    container.querySelectorAll('.command-item').forEach(item => {
      item.addEventListener('click', () => { list[+item.dataset.idx].action(); close(); });
    });
  }

  function moveFocus(dir) {
    const items = document.querySelectorAll('.command-item');
    if (!items.length) return;
    items[focused]?.classList.remove('focused');
    items[focused]?.setAttribute('aria-selected','false');
    focused = (focused + dir + items.length) % items.length;
    items[focused]?.classList.add('focused');
    items[focused]?.setAttribute('aria-selected','true');
    items[focused]?.scrollIntoView({ block:'nearest' });
  }

  // Keyboard shortcut
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); palette.classList.contains('active') ? close() : open(); return; }
    if (!palette.classList.contains('active')) return;
    if (e.key === 'Escape')     close();
    if (e.key === 'ArrowDown')  { e.preventDefault(); moveFocus(1); }
    if (e.key === 'ArrowUp')    { e.preventDefault(); moveFocus(-1); }
    if (e.key === 'Enter') {
      const focused_el = document.querySelector('.command-item.focused');
      if (focused_el) { focused_el.click(); }
    }
  });

  // Search
  input.addEventListener('input', () => {
    const q = input.value.toLowerCase();
    const filtered = commands.filter(c => c.label.toLowerCase().includes(q));
    renderResults(filtered);
  });

  // Click backdrop to close
  palette.addEventListener('click', e => { if (e.target === palette) close(); });

  // Open button (if present)
  document.querySelectorAll('[data-open-palette]').forEach(btn => btn.addEventListener('click', open));
}

/* ── AI-style FAQ Assistant ─────────────────────────────────── */
function initAIAssistant() {
  const toggle   = document.getElementById('ai-toggle');
  const panel    = document.getElementById('ai-panel');
  const closeBtn = document.getElementById('ai-close');
  const form     = document.getElementById('ai-form');
  const input    = document.getElementById('ai-input');
  const messages = document.getElementById('ai-messages');
  if (!toggle || !panel) return;

  const C = typeof SITE_CONFIG !== 'undefined' ? SITE_CONFIG : {};

  const responses = {
    'skills':    () => typeof SKILLS_DATA !== 'undefined' ? `I work with: ${SKILLS_DATA.categories.flatMap(c=>c.skills.map(s=>s.name)).join(', ')}.` : 'Check the Skills section for details.',
    'projects':  () => typeof PROJECTS_DATA !== 'undefined' ? `My highlighted projects include: ${PROJECTS_DATA.filter(p=>p.featured).map(p=>p.title).join(', ')}.` : 'Visit the Projects page!',
    'contact':   () => `You can reach me at ${C.email||'[email]'} or via the contact form.`,
    'available': () => C.availability?.statusText || 'Please check my Availability section.',
    'services':  () => 'I offer web development, UI/UX design, frontend engineering, and technical consultation.',
    'hire':      () => `I'm ${C.availability?.freelance ? 'open to freelance work' : 'not currently taking freelance projects'}. Reach out via the Contact page!`,
    'technologies': () => 'My core technologies include JavaScript, Python, Node.js, React, HTML5, CSS3, and more.',
    'location':  () => `I'm based in ${C.location || '[location]'} and open to remote work.`,
    'help':      () => 'Try asking: "What skills do you have?", "What projects have you built?", "Are you available?", or "How can I contact you?"',
  };

  const keywords = {
    'skills|technology|languages|stack|tools': responses.skills,
    'projects|built|work|portfolio|made':      responses.projects,
    'contact|email|reach|message':             responses.contact,
    'available|hire|freelance|open':           responses.hire,
    'services|offer|help with':                responses.services,
    'location|based|where|remote':             responses.location,
    'help|what can|commands':                  responses.help,
  };

  function getResponse(msg) {
    const lower = msg.toLowerCase();
    for (const [pattern, fn] of Object.entries(keywords)) {
      if (new RegExp(pattern).test(lower)) return fn();
    }
    return `I didn't quite catch that. Type "help" to see what I can answer, or visit the Contact page!`;
  }

  function addMessage(text, type) {
    const div = document.createElement('div');
    div.className = `ai-message ai-message--${type}`;
    div.textContent = text;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
  }

  toggle.addEventListener('click', () => {
    panel.classList.toggle('active');
    toggle.setAttribute('aria-expanded', panel.classList.contains('active'));
  });
  closeBtn?.addEventListener('click', () => { panel.classList.remove('active'); toggle.setAttribute('aria-expanded','false'); });

  form?.addEventListener('submit', e => {
    e.preventDefault();
    const msg = input.value.trim();
    if (!msg) return;
    addMessage(msg, 'user');
    input.value = '';
    setTimeout(() => addMessage(getResponse(msg), 'bot'), 400);
  });

  // Suggestion chips
  document.querySelectorAll('.ai-suggestion').forEach(btn => {
    btn.addEventListener('click', () => {
      const q = btn.textContent;
      addMessage(q, 'user');
      setTimeout(() => addMessage(getResponse(q), 'bot'), 400);
    });
  });

  // Welcome message
  setTimeout(() => addMessage(`Hi! I can answer questions about ${C.name||'this developer'}. Type "help" to get started.`, 'bot'), 300);
}
