/**
 * ORBITAL.JS — 3D Holographic Portfolio Universe
 * Pure CSS 3D transforms + Canvas particles + vanilla JS
 */

class OrbitalUniverse {
  constructor(containerId, options = {}) {
    this.container = document.getElementById(containerId);
    if (!this.container) return;

    this.opts = Object.assign({
      speed:         0.4,
      direction:     1,
      paused:        false,
      reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    }, options);

    this.orbits   = [];
    this.angle    = 0;
    this.raf      = null;
    this.canvas   = null;
    this.ctx      = null;
    this.particles= [];
    this.modal    = null;

    this._buildScene();
    this._buildParticles();
    this._bindEvents();
    this._scaleScene();
    window.addEventListener('resize', () => this._scaleScene(), { passive: true });

    if (!this.opts.reducedMotion) {
      this._animate();
    } else {
      this._renderStatic();
    }
  }

  /* ── Build scene ─────────────────────────────────── */
  _buildScene() {
    this.container.innerHTML = '';
    this.container.classList.add('orbital-universe');

    // Particle canvas
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'orbital-canvas';
    this.container.appendChild(this.canvas);

    // Scene — 3D stage
    this.scene = document.createElement('div');
    this.scene.className = 'orbital-scene';
    this.scene.style.cssText = `
      position:relative; width:900px; height:600px;
      transform-style:preserve-3d;
      transition:transform 0.25s ease;
    `;
    this.container.appendChild(this.scene);

    // Three orbital rings with different radii, tilts, speeds
    const ringDefs = [
      { radius: 320, tiltX:  12, tiltY:  0, speed: 1.0 },
      { radius: 200, tiltX: -18, tiltY: 10, speed: 0.7 },
      { radius: 420, tiltX:   6, tiltY: -6, speed: 0.45 },
    ];
    ringDefs.forEach((def, i) => {
      const ring = document.createElement('div');
      ring.className = `orbital-ring orbital-ring--${i + 1}`;
      ring.style.cssText = `
        position:absolute;
        top:50%; left:50%;
        width:${def.radius * 2}px; height:${def.radius * 2}px;
        margin-top:-${def.radius}px; margin-left:-${def.radius}px;
        transform-style:preserve-3d;
        transform:rotateX(${def.tiltX}deg) rotateY(${def.tiltY}deg);
      `;

      const glow = document.createElement('div');
      glow.className = 'orbital-ring-glow';
      glow.style.cssText = 'position:absolute;inset:-2px;border-radius:50%;border:1px solid rgba(129,140,248,0.2);box-shadow:0 0 20px rgba(129,140,248,0.06),inset 0 0 20px rgba(129,140,248,0.03);';
      ring.appendChild(glow);

      // Direction arrow
      const arrow = document.createElement('div');
      arrow.className = `orbital-arrow orbital-arrow--${i + 1}`;
      ring.appendChild(arrow);

      this.scene.appendChild(ring);
      this.orbits.push({ ...def, el: ring, cards: [], currentAngle: i * 50 });
    });

    // Central identity
    this.center = document.createElement('div');
    this.center.className = 'orbital-center';
    this.center.innerHTML = `
      <div class="orbital-center-ring"></div>
      <div class="orbital-center-ring orbital-center-ring--2"></div>
      <div class="orbital-identity">
        <div class="orbital-avatar" id="orbital-avatar">PD</div>
        <h2 class="orbital-name" id="orbital-name">Pandit Dhananjay</h2>
        <p class="orbital-title-text" id="orbital-title">Software Developer &amp; Creative Technologist</p>
        <div class="orbital-status">
          <span class="status-dot status-dot--available"></span>
          <span id="orbital-status-text">Open to opportunities</span>
        </div>
      </div>
    `;
    this.scene.appendChild(this.center);

    // Controls bar
    this.controls = document.createElement('div');
    this.controls.className = 'orbital-controls';
    this.controls.innerHTML = `
      <button class="orb-btn" id="orb-prev" title="Previous (←)"><i class="ph ph-arrow-left"></i></button>
      <button class="orb-btn orb-btn--play" id="orb-play" title="Pause (Space)"><i class="ph ph-pause"></i></button>
      <button class="orb-btn" id="orb-next" title="Next (→)"><i class="ph ph-arrow-right"></i></button>
      <button class="orb-btn" id="orb-reset" title="Reset"><i class="ph ph-arrows-clockwise"></i></button>
    `;
    this.container.appendChild(this.controls);

    // Modal
    this.modal = document.createElement('div');
    this.modal.className = 'orbital-modal';
    this.modal.innerHTML = `
      <div class="orbital-modal-content">
        <button class="orbital-modal-close" id="orb-modal-close"><i class="ph ph-x"></i></button>
        <div id="orb-modal-body"></div>
      </div>
    `;
    this.container.appendChild(this.modal);
  }

  /* ── Scale scene to container width ─────────────── */
  _scaleScene() {
    if (!this.scene || !this.container) return;
    const w = this.container.offsetWidth || 900;
    let scale = 1;
    if (w < 480)  scale = 0.38;
    else if (w < 700) scale = 0.55;
    else if (w < 950) scale = 0.72;
    const scaledH = Math.round(600 * scale + 100);
    this.scene.style.transform = `scale(${scale})`;
    this.scene.style.transformOrigin = 'top center';
    this.container.style.minHeight = `${scaledH}px`;
  }

  /* ── Load cards ──────────────────────────────────── */
  loadCards(items) {
    // Clear any existing cards from DOM
    this.orbits.forEach(o => {
      o.cards.forEach(c => c.el.remove());
      o.cards = [];
    });

    items.forEach(item => {
      const orbitIdx = Math.min(Math.max((item.orbit || 1) - 1, 0), this.orbits.length - 1);
      const orbit    = this.orbits[orbitIdx];
      const card     = this._createCard(item);
      orbit.el.appendChild(card);
      orbit.cards.push({ el: card, item, startAngle: 0 });
    });

    // Space cards evenly around each orbit
    this.orbits.forEach(orbit => {
      const n = orbit.cards.length;
      orbit.cards.forEach((c, i) => {
        c.startAngle = (360 / Math.max(n, 1)) * i;
      });
    });

    // Render one frame immediately so cards are visible
    this._updateCardPositions();
  }

  /* ── Create card element ─────────────────────────── */
  _createCard(item) {
    const card = document.createElement('div');
    card.className = `orbital-card orbital-card--${item.type || 'custom'} orbital-card--${item.size || 'md'}`;
    card.dataset.id = item.id;

    const imgSrc = item.image || this._placeholderSvg(item.title, item.type);

    card.innerHTML = `
      <div class="orbital-card-glow"></div>
      <div class="orbital-card-inner">
        <div class="orbital-card-img-wrap">
          <img src="${imgSrc}" alt="${this._esc(item.title)}" class="orbital-card-img" loading="lazy"
            onerror="this.src='${this._placeholderSvg(item.title, item.type)}'">
          <span class="orbital-card-type-badge">${this._typeIcon(item.type)}</span>
        </div>
        <div class="orbital-card-body">
          <div class="orbital-card-title">${this._esc(item.title || '')}</div>
          <div class="orbital-card-subtitle">${this._esc(item.subtitle || '')}</div>
        </div>
      </div>
    `;
    card.addEventListener('click', () => this._openCard(item));
    return card;
  }

  _typeIcon(type) {
    return { project:'💼', certificate:'🏅', resume:'📄', profile:'👤', document:'📁', skill:'⚡', custom:'✨' }[type] || '✨';
  }

  _placeholderSvg(title, type) {
    const bg = { project:'#4f46e5', certificate:'#059669', resume:'#7c3aed', profile:'#0891b2', document:'#d97706', skill:'#dc2626' }[type] || '#4f46e5';
    const letter = (title || 'P')[0].toUpperCase();
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='200' height='140'><rect width='200' height='140' fill='${bg}' opacity='.15'/><text x='100' y='85' text-anchor='middle' font-size='52' fill='${bg}' font-weight='900' font-family='sans-serif'>${letter}</text></svg>`;
    return 'data:image/svg+xml;base64,' + btoa(svg);
  }

  _esc(str) {
    return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  /* ── Animation loop ──────────────────────────────── */
  _animate() {
    const step = () => {
      if (!this.opts.paused) {
        this._updateCardPositions();
        this._drawParticles();
      }
      this.raf = requestAnimationFrame(step);
    };
    this.raf = requestAnimationFrame(step);
  }

  /* ── Position cards using 3D trig ───────────────── */
  _updateCardPositions() {
    this.orbits.forEach(orbit => {
      orbit.currentAngle += this.opts.speed * orbit.speed * this.opts.direction * 0.015;

      orbit.cards.forEach(c => {
        const rad = (c.startAngle + orbit.currentAngle) * Math.PI / 180;
        const rx  = orbit.radius * 0.5;    // horizontal radius
        const rz  = orbit.radius * 0.22;   // depth radius

        const x = Math.cos(rad) * rx;
        const z = Math.sin(rad) * rz;

        // depth 0=back → 1=front
        const depth   = (z + rz) / (rz * 2);
        const scale   = +(0.48 + depth * 0.65).toFixed(3);
        const opacity = +(0.25 + depth * 0.75).toFixed(2);
        const zi      = Math.round(depth * 100);

        c.el.style.transform = `translate3d(${x.toFixed(1)}px,0px,${z.toFixed(1)}px) scale(${scale})`;
        c.el.style.opacity   = opacity;
        c.el.style.zIndex    = zi;
      });
    });
  }

  _renderStatic() {
    // Reduced-motion: lay cards out in a flat grid
    this.orbits.forEach(orbit => {
      orbit.cards.forEach((c, i) => {
        c.el.style.position = 'relative';
        c.el.style.display  = 'inline-block';
        c.el.style.opacity  = '1';
        c.el.style.transform = 'none';
      });
    });
  }

  /* ── Particle canvas ─────────────────────────────── */
  _buildParticles() {
    const resize = () => {
      this.canvas.width  = this.container.offsetWidth  || 900;
      this.canvas.height = this.container.offsetHeight || 600;
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });
    this.ctx = this.canvas.getContext('2d');

    const count  = window.innerWidth < 600 ? 40 : window.innerWidth < 1000 ? 90 : 160;
    const cols   = ['rgba(129,140,248,', 'rgba(6,182,212,', 'rgba(167,139,250,', 'rgba(255,255,255,'];

    for (let i = 0; i < count; i++) {
      this.particles.push({
        x:  Math.random() * this.canvas.width,
        y:  Math.random() * this.canvas.height,
        r:  Math.random() * 1.6 + 0.3,
        vx: (Math.random() - 0.5) * 0.2,
        vy: (Math.random() - 0.5) * 0.2,
        a:  Math.random() * 0.5 + 0.1,
        da: (Math.random() - 0.5) * 0.004,
        c:  cols[Math.floor(Math.random() * cols.length)],
      });
    }
  }

  _drawParticles() {
    if (!this.ctx) return;
    const { width: W, height: H } = this.canvas;
    this.ctx.clearRect(0, 0, W, H);

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.a += p.da;
      if (p.a <= 0.05 || p.a >= 0.65) p.da *= -1;
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = W; else if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H; else if (p.y > H) p.y = 0;

      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      this.ctx.fillStyle = p.c + p.a.toFixed(2) + ')';
      this.ctx.fill();
    }

    // Subtle connections
    for (let i = 0; i < this.particles.length; i += 4) {
      for (let j = i + 1; j < Math.min(i + 10, this.particles.length); j++) {
        const dx = this.particles[i].x - this.particles[j].x;
        const dy = this.particles[i].y - this.particles[j].y;
        const d  = Math.sqrt(dx * dx + dy * dy);
        if (d < 70) {
          this.ctx.beginPath();
          this.ctx.moveTo(this.particles[i].x, this.particles[i].y);
          this.ctx.lineTo(this.particles[j].x, this.particles[j].y);
          this.ctx.strokeStyle = `rgba(129,140,248,${((70-d)/70*0.07).toFixed(3)})`;
          this.ctx.lineWidth = 0.5;
          this.ctx.stroke();
        }
      }
    }
  }

  /* ── Card modal ──────────────────────────────────── */
  _openCard(item) {
    const body = document.getElementById('orb-modal-body');
    if (!body) return;

    let actions = '';
    if (item.download) actions += `<a href="${item.download}" download class="btn btn-primary btn-sm"><i class="ph ph-download-simple"></i> Download</a>`;
    if (item.link && item.link !== '#') actions += `<a href="${item.link}" class="btn btn-secondary btn-sm"><i class="ph ph-arrow-square-out"></i> View</a>`;
    if (item.verify) actions += `<a href="${item.verify}" target="_blank" rel="noopener" class="btn btn-ghost btn-sm"><i class="ph ph-seal-check"></i> Verify</a>`;

    body.innerHTML = `
      <div class="orb-modal-header">
        <span class="orb-modal-type-badge">${this._typeIcon(item.type)} ${item.type || ''}</span>
        <h3 class="orb-modal-title">${this._esc(item.title || '')}</h3>
        <p class="orb-modal-subtitle">${this._esc(item.subtitle || '')}</p>
      </div>
      ${item.image ? `<img src="${item.image}" alt="${this._esc(item.title)}" class="orb-modal-img">` : ''}
      ${item.description ? `<p class="orb-modal-desc">${this._esc(item.description)}</p>` : ''}
      ${actions ? `<div class="orb-modal-actions">${actions}</div>` : ''}
    `;

    this.modal.classList.add('active');
    this._wasPaused = this.opts.paused;
    this.opts.paused = true;
    const closeBtn = document.getElementById('orb-play');
    if (closeBtn) closeBtn.innerHTML = '<i class="ph ph-play"></i>';
  }

  _closeModal() {
    if (!this.modal) return;
    this.modal.classList.remove('active');
    if (!this._wasPaused) {
      this.opts.paused = false;
      const btn = document.getElementById('orb-play');
      if (btn) btn.innerHTML = '<i class="ph ph-pause"></i>';
    }
  }

  /* ── Event bindings ──────────────────────────────── */
  _bindEvents() {
    const orb = () => document.getElementById('orb-play');

    document.getElementById('orb-play')?.addEventListener('click', () => {
      this.opts.paused = !this.opts.paused;
      orb().innerHTML = this.opts.paused ? '<i class="ph ph-play"></i>' : '<i class="ph ph-pause"></i>';
    });

    document.getElementById('orb-prev')?.addEventListener('click', () => {
      this.orbits.forEach(o => o.currentAngle -= 25);
    });

    document.getElementById('orb-next')?.addEventListener('click', () => {
      this.orbits.forEach(o => o.currentAngle += 25);
    });

    document.getElementById('orb-reset')?.addEventListener('click', () => {
      this.orbits.forEach(o => { o.currentAngle = 0; });
    });

    document.getElementById('orb-modal-close')?.addEventListener('click', () => this._closeModal());
    this.modal?.addEventListener('click', e => { if (e.target === this.modal) this._closeModal(); });

    document.addEventListener('keydown', e => {
      if (!this.container) return;
      if (e.key === 'Escape')     this._closeModal();
      if (e.key === 'ArrowLeft')  this.orbits.forEach(o => o.currentAngle -= 15);
      if (e.key === 'ArrowRight') this.orbits.forEach(o => o.currentAngle += 15);
      if (e.key === ' ')          { e.preventDefault(); this.opts.paused = !this.opts.paused; }
    });

    // Mouse parallax
    if (!this.opts.reducedMotion) {
      this.container.addEventListener('mousemove', e => {
        const r  = this.container.getBoundingClientRect();
        const mx = ((e.clientX - r.left) / r.width  - 0.5) * 8;
        const my = ((e.clientY - r.top)  / r.height - 0.5) * 8;
        this.scene.style.transform = `scale(${this._currentScale()}) rotateX(${(-my * 0.4).toFixed(2)}deg) rotateY(${(mx * 0.4).toFixed(2)}deg)`;
      }, { passive: true });
      this.container.addEventListener('mouseleave', () => {
        this.scene.style.transform = `scale(${this._currentScale()})`;
      });
    }

    // Pause when tab hidden
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { this._hiddenPaused = this.opts.paused; this.opts.paused = true; }
      else                 { this.opts.paused = this._hiddenPaused || false; }
    });
  }

  _currentScale() {
    const w = this.container.offsetWidth || 900;
    if (w < 480)  return 0.38;
    if (w < 700)  return 0.55;
    if (w < 950)  return 0.72;
    return 1;
  }

  /* ── Update from admin settings ─────────────────── */
  updateSettings(s) {
    if (s.speed     !== undefined) this.opts.speed     = s.speed;
    if (s.direction !== undefined) this.opts.direction = s.direction;
    if (s.paused    !== undefined) this.opts.paused    = s.paused;
  }

  updateProfile(p) {
    const avatar = document.getElementById('orbital-avatar');
    const name   = document.getElementById('orbital-name');
    const title  = document.getElementById('orbital-title');
    const status = document.getElementById('orbital-status-text');
    if (avatar && p.profile_photo) {
      avatar.innerHTML = `<img src="${p.profile_photo}" alt="${this._esc(p.name||'')}" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`;
    }
    if (name   && p.name)              name.textContent   = p.name;
    if (title  && p.title)             title.textContent  = p.title;
    if (status && p.availability_text) status.textContent = p.availability_text;
  }

  destroy() {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.container.innerHTML = '';
  }
}

/* ── Bootstrap ───────────────────────────────────────────────── */
async function initOrbitalUniverse(containerId = 'orbital-universe') {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = `
    <div class="orbital-loading">
      <div style="font-size:2rem;animation:spin 1s linear infinite;display:inline-block;color:var(--accent-primary)">⟳</div>
      <p style="color:var(--text-muted);margin-top:1rem;font-size:.85rem">Loading portfolio universe…</p>
    </div>`;

  let data = { cards: [], settings: { speed: 0.4, direction: 1, paused: false } };

  try {
    const res = await fetch('api/documents.php?orbit=1');
    if (res.ok) data = await res.json();
  } catch (e) {
    // No PHP — use static fallback
    data.cards = _staticOrbitalCards();
  }

  container.innerHTML = '';

  const universe = new OrbitalUniverse(containerId, {
    speed:     data.settings?.speed     ?? 0.4,
    direction: data.settings?.direction ?? 1,
    paused:    data.settings?.paused    ?? false,
  });

  const cards = (data.cards && data.cards.length) ? data.cards : _staticOrbitalCards();
  universe.loadCards(cards);

  // Update center with live profile
  try {
    const pr = await fetch('api/profile.php');
    if (pr.ok) universe.updateProfile(await pr.json());
  } catch (e) {
    // Use static SITE_CONFIG
    if (typeof SITE_CONFIG !== 'undefined') {
      universe.updateProfile({
        name:              SITE_CONFIG.name,
        title:             SITE_CONFIG.title,
        profile_photo:     SITE_CONFIG.profileImage,
        availability_text: SITE_CONFIG.availability?.statusText,
      });
    }
  }

  window._orbitalUniverse = universe;
  return universe;
}

function _staticOrbitalCards() {
  const cfg = typeof SITE_CONFIG !== 'undefined' ? SITE_CONFIG : {};
  return [
    { id:'p0', type:'profile',     title: cfg.name||'Pandit Dhananjay', subtitle:'Software Developer',         image: cfg.profileImage||null, link:'about.html',    orbit:1, size:'lg' },
    { id:'p1', type:'project',     title:'Project One',                  subtitle:'Web Development',            image:null, link:'projects.html', orbit:1, size:'md' },
    { id:'p2', type:'project',     title:'Project Two',                  subtitle:'UI/UX Design',               image:null, link:'projects.html', orbit:1, size:'md' },
    { id:'p3', type:'project',     title:'Project Three',                subtitle:'Full-Stack Application',     image:null, link:'projects.html', orbit:1, size:'md' },
    { id:'s1', type:'skill',       title:'JavaScript',                   subtitle:'Proficient',                 image:null, link:'#skills',       orbit:2, size:'sm' },
    { id:'s2', type:'skill',       title:'Python',                       subtitle:'Comfortable',                image:null, link:'#skills',       orbit:2, size:'sm' },
    { id:'s3', type:'skill',       title:'HTML5 & CSS3',                 subtitle:'Experienced',                image:null, link:'#skills',       orbit:2, size:'sm' },
    { id:'s4', type:'skill',       title:'React',                        subtitle:'Comfortable',                image:null, link:'#skills',       orbit:2, size:'sm' },
    { id:'s5', type:'skill',       title:'Node.js',                      subtitle:'Comfortable',                image:null, link:'#skills',       orbit:2, size:'sm' },
    { id:'d1', type:'document',    title:'Resume / CV',                  subtitle:'Download PDF',               image:null, download:'assets/documents/resume.pdf', orbit:3, size:'md' },
    { id:'d2', type:'certificate', title:'Certificate',                  subtitle:'Issuing Organization',       image:null, link:'resume.html',   orbit:3, size:'sm' },
    { id:'d3', type:'document',    title:'Portfolio',                    subtitle:'View all projects',          image:null, link:'projects.html', orbit:3, size:'sm' },
  ];
}
