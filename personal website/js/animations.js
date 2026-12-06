/**
 * ANIMATIONS.JS — Scroll reveal, particles, cursor, mouse light, count-up
 */

/* ── Scroll Reveal ──────────────────────────────────────────── */
function initScrollReveal() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    document.querySelectorAll('.reveal,.reveal-left,.reveal-right,.reveal-scale,.stagger-children')
      .forEach(el => el.classList.add('visible'));
    return;
  }

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal,.reveal-left,.reveal-right,.reveal-scale,.stagger-children')
    .forEach(el => obs.observe(el));
}

/* ── Custom Cursor ──────────────────────────────────────────── */
function initCustomCursor() {
  const dot  = document.getElementById('cursor-dot');
  const ring = document.getElementById('cursor-ring');
  if (!dot || !ring) return;
  if (window.matchMedia('(hover: none)').matches) return;

  let mx = 0, my = 0, rx = 0, ry = 0;
  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });

  dot.style.display = 'block';
  ring.style.display = 'block';
  document.documentElement.style.cursor = 'none';

  function loop() {
    rx += (mx - rx) * 0.15;
    ry += (my - ry) * 0.15;
    dot.style.transform  = `translate(${mx}px,${my}px) translate(-50%,-50%)`;
    ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
    requestAnimationFrame(loop);
  }
  loop();

  // Hover states
  document.addEventListener('mouseover', e => {
    if (e.target.closest('a,button,[role="button"]')) {
      document.body.classList.add('cursor-hover');
    }
  });
  document.addEventListener('mouseout', e => {
    if (e.target.closest('a,button,[role="button"]')) {
      document.body.classList.remove('cursor-hover');
    }
  });
}

/* ── Mouse Light ────────────────────────────────────────────── */
function initMouseLight() {
  const hero = document.getElementById('hero');
  if (!hero) return;
  if (window.matchMedia('(hover: none)').matches) return;

  let raf;
  hero.addEventListener('mousemove', e => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const rect = hero.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      hero.style.setProperty('--mouse-x', `${x}px`);
      hero.style.setProperty('--mouse-y', `${y}px`);
    });
  });
}

/* ── Particles ──────────────────────────────────────────────── */
function initParticles() {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const ctx = canvas.getContext('2d');
  let w, h, particles = [];

  function resize() {
    w = canvas.width  = canvas.offsetWidth;
    h = canvas.height = canvas.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  const COUNT = window.innerWidth < 768 ? 30 : 60;
  for (let i = 0; i < COUNT; i++) {
    particles.push({
      x: Math.random() * w, y: Math.random() * h,
      r: Math.random() * 1.5 + 0.5,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      a: Math.random() * 0.5 + 0.1
    });
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(129,140,248,${p.a})`;
      ctx.fill();
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = w; if (p.x > w) p.x = 0;
      if (p.y < 0) p.y = h; if (p.y > h) p.y = 0;
    });
    requestAnimationFrame(draw);
  }
  draw();
}

/* ── Count-up Numbers ───────────────────────────────────────── */
function initCountUp() {
  const els = document.querySelectorAll('[data-count]');
  if (!els.length) return;

  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.count, 10);
      const suffix = el.dataset.suffix || '';
      let start = 0;
      const duration = 1500;
      const startTime = performance.now();
      function step(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(start + (target - start) * ease) + suffix;
        if (progress < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
      obs.unobserve(el);
    });
  }, { threshold: 0.5 });

  els.forEach(el => obs.observe(el));
}

/* ── Hero Typing Effect ─────────────────────────────────────── */
function initHeroTyping() {
  const el = document.getElementById('hero-typed');
  if (!el) return;

  const strings = [
    'Software Developer',
    'Creative Technologist',
    'Problem Solver',
    'Frontend Engineer',
    'Lifelong Learner',
  ];
  let si = 0, ci = 0, deleting = false;

  function type() {
    const str = strings[si];
    if (!deleting) {
      el.textContent = str.slice(0, ci + 1);
      ci++;
      if (ci === str.length) { deleting = true; setTimeout(type, 1800); return; }
    } else {
      el.textContent = str.slice(0, ci - 1);
      ci--;
      if (ci === 0) { deleting = false; si = (si + 1) % strings.length; }
    }
    setTimeout(type, deleting ? 60 : 90);
  }
  type();
}

/* ── General animations ─────────────────────────────────────── */
function initAnimations() {
  // Spotlight on card hover
  document.querySelectorAll('.spotlight-container').forEach(container => {
    const spot = container.querySelector('.spotlight');
    if (!spot) return;
    container.addEventListener('mousemove', e => {
      const r = container.getBoundingClientRect();
      spot.style.left = (e.clientX - r.left) + 'px';
      spot.style.top  = (e.clientY - r.top) + 'px';
    });
  });

  // Progress bars animate on visibility
  const progObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.querySelectorAll('.progress-fill').forEach(fill => {
          fill.classList.add('animated');
        });
        progObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });
  document.querySelectorAll('.progress-bar').forEach(el => progObs.observe(el));
}
