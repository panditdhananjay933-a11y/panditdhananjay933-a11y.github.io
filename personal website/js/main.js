/**
 * main.js — Pandit Dhananjay Portfolio
 * Vanilla JS. Zero dependencies. No build step required.
 */
(function () {
  'use strict';

  /* ── Scroll progress bar ─────────────────────────── */
  const bar = document.getElementById('bar');
  function updateBar() {
    if (!bar) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
  }

  /* ── Navbar scroll shadow ────────────────────────── */
  const nav = document.getElementById('nav');
  function updateNav() {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 20);
  }

  /* ── Active nav link ─────────────────────────────── */
  const sections = [...document.querySelectorAll('section[id]')];
  const navAs    = [...document.querySelectorAll('.nav-links a')];
  function updateActive() {
    let cur = '';
    sections.forEach(s => { if (window.scrollY >= s.offsetTop - 90) cur = s.id; });
    navAs.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + cur));
  }

  /* ── Smooth scroll ───────────────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href').slice(1);
      const el = document.getElementById(id);
      if (!el) return;
      e.preventDefault();
      window.scrollTo({ top: el.offsetTop - 68, behavior: 'smooth' });
    });
  });

  /* ── Hamburger / mobile menu ─────────────────────── */
  const hbg = document.getElementById('hbg');
  const mob = document.getElementById('mob');
  if (hbg && mob) {
    hbg.addEventListener('click', () => {
      const open = hbg.classList.toggle('open');
      hbg.setAttribute('aria-expanded', open);
      mob.classList.toggle('open', open);
    });
    mob.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        hbg.classList.remove('open');
        hbg.setAttribute('aria-expanded', 'false');
        mob.classList.remove('open');
      });
    });
    document.addEventListener('click', e => {
      if (nav && !nav.contains(e.target) && !mob.contains(e.target)) {
        hbg.classList.remove('open');
        hbg.setAttribute('aria-expanded', 'false');
        mob.classList.remove('open');
      }
    });
  }

  /* ── Scroll reveal ───────────────────────────────── */
  // Add .hidden to animatable elements, then remove on intersection
  const revealEls = document.querySelectorAll('.up, .left, .right');
  revealEls.forEach(el => el.classList.add('hidden'));

  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.remove('hidden');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -28px 0px' });

  revealEls.forEach(el => io.observe(el));

  /* ── Back to top ─────────────────────────────────── */
  const topBtn = document.getElementById('back-top');
  if (topBtn) topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ── Copyright year ──────────────────────────────── */
  const yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();

  /* ── Hide document/research PDF buttons if file missing ── */
  const pdfButtons = [
    { id: 'rp1',     path: 'assets/documents/research-paper-1.pdf' },
    { id: 'rp2',     path: 'assets/documents/research-paper-2.pdf' },
    { id: 'd-rp1',   path: 'assets/documents/research-paper-1.pdf' },
    { id: 'd-rp1-dl',path: 'assets/documents/research-paper-1.pdf' },
    { id: 'd-rp2',   path: 'assets/documents/research-paper-2.pdf' },
    { id: 'd-rp2-dl',path: 'assets/documents/research-paper-2.pdf' },
    { id: 'cv-dl',   path: 'assets/documents/resume.pdf' },
  ];
  pdfButtons.forEach(({ id, path }) => {
    const btn = document.getElementById(id);
    if (!btn) return;
    fetch(path, { method: 'HEAD' })
      .then(r => { if (!r.ok) btn.style.display = 'none'; })
      .catch(() => btn.style.display = 'none');
  });

  /* ── Contact form ────────────────────────────────── */
  const form = document.getElementById('cf');
  if (form) {

    function validate(input) {
      const fg  = input.closest('.fg');
      const err = fg && fg.querySelector('.ferr');
      let msg   = '';
      if (input.required && !input.value.trim())
        msg = 'This field is required.';
      else if (input.type === 'email' && input.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value))
        msg = 'Enter a valid email address.';
      else if (input.minLength > 0 && input.value.trim().length < input.minLength)
        msg = `Minimum ${input.minLength} characters required.`;
      if (fg)  fg.classList.toggle('err', !!msg);
      if (err) err.textContent = msg;
      return !msg;
    }

    form.querySelectorAll('.fc').forEach(inp => {
      inp.addEventListener('blur', () => validate(inp));
      inp.addEventListener('input', () => {
        if (inp.closest('.fg')?.classList.contains('err')) validate(inp);
      });
    });

    form.addEventListener('submit', e => {
      e.preventDefault();
      if (form.querySelector('[name="_hp"]')?.value) return; // honeypot

      const fields = [...form.querySelectorAll('.fc[required]')];
      if (!fields.every(validate)) return;

      const data = Object.fromEntries(new FormData(form));
      const btn  = form.querySelector('[type="submit"]');
      const orig = btn.innerHTML;
      btn.disabled   = true;
      btn.textContent = 'Sending…';

      /* Formspree integration:
         Add data-formspree="YOUR_ID" to the <form> element in index.html
         to enable real email delivery without a backend. */
      const fpId = form.dataset.formspree;
      if (fpId) {
        fetch(`https://formspree.io/f/${fpId}`, {
          method:  'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body:    JSON.stringify(data)
        })
        .then(r => r.json())
        .then(j => {
          if (j.ok) { toast('Message sent! I\'ll reply within 48 hours.', 's'); form.reset(); }
          else { toast('Could not send — opening your email client.', 'e'); openMailto(data); }
        })
        .catch(() => openMailto(data))
        .finally(() => { btn.disabled = false; btn.innerHTML = orig; });
      } else {
        openMailto(data);
        btn.disabled = false;
        btn.innerHTML = orig;
      }
    });

    function openMailto(d) {
      const sub  = encodeURIComponent(d.subject || 'Portfolio inquiry');
      const body = encodeURIComponent(`Name: ${d.name}\nEmail: ${d.email}\n\n${d.message}`);
      window.location.href = `mailto:panditdhananjay933@gmail.com?subject=${sub}&body=${body}`;
      toast('Opening your email client…', 'i');
    }
  }

  /* ── Toast ───────────────────────────────────────── */
  function toast(msg, type) {
    const c = document.getElementById('toasts');
    if (!c) return;
    const t = document.createElement('div');
    t.className  = `toast t${type}`;
    t.textContent = msg;
    c.appendChild(t);
    setTimeout(() => t.remove(), 4500);
  }

  /* ── Throttled scroll handler ────────────────────── */
  let raf = false;
  window.addEventListener('scroll', () => {
    if (!raf) {
      requestAnimationFrame(() => {
        updateBar();
        updateNav();
        updateActive();
        raf = false;
      });
      raf = true;
    }
  }, { passive: true });

  updateNav();
  updateActive();

}());
