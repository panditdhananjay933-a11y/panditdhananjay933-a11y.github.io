/**
 * main.js — Pandit Dhananjay Portfolio
 * Vanilla JS. No dependencies. No build step.
 */
(function () {
  'use strict';

  /* ── Scroll progress ─────────────────────────────────────── */
  const bar = document.getElementById('progress');
  function updateBar() {
    if (!bar) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
  }

  /* ── Navbar shadow on scroll ──────────────────────────────── */
  const nav = document.getElementById('nav');
  function updateNav() {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 20);
  }

  /* ── Active nav link ─────────────────────────────────────── */
  const sections = [...document.querySelectorAll('section[id]')];
  const navAs    = [...document.querySelectorAll('.nav-links a')];
  function updateActive() {
    let cur = '';
    sections.forEach(s => { if (window.scrollY >= s.offsetTop - 90) cur = s.id; });
    navAs.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + cur));
  }

  /* ── Smooth scroll ───────────────────────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id  = a.getAttribute('href').slice(1);
      const el  = document.getElementById(id);
      if (!el) return;
      e.preventDefault();
      window.scrollTo({ top: el.offsetTop - 64, behavior: 'smooth' });
    });
  });

  /* ── Hamburger / mobile menu ──────────────────────────────── */
  const burger = document.getElementById('hamburger');
  const mob    = document.getElementById('mobile-nav');
  if (burger && mob) {
    burger.addEventListener('click', () => {
      const open = burger.classList.toggle('open');
      burger.setAttribute('aria-expanded', open);
      mob.classList.toggle('open', open);
    });
    mob.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        burger.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
        mob.classList.remove('open');
      });
    });
    document.addEventListener('click', e => {
      if (!nav.contains(e.target) && !mob.contains(e.target)) {
        burger.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
        mob.classList.remove('open');
      }
    });
  }

  /* ── Scroll reveal (IntersectionObserver) ─────────────────── */
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -32px 0px' });

  document.querySelectorAll('.reveal, .stagger').forEach(el => io.observe(el));

  /* ── Back to top ─────────────────────────────────────────── */
  const topBtn = document.getElementById('back-top');
  if (topBtn) topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ── Copyright year ──────────────────────────────────────── */
  const yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();

  /* ── Hide research PDF buttons if files don't exist ─────── */
  ['r1-btn', 'r2-btn'].forEach((id, i) => {
    const btn = document.getElementById(id);
    if (!btn) return;
    fetch(`assets/documents/research-paper-${i + 1}.pdf`, { method: 'HEAD' })
      .then(r => { if (!r.ok) btn.style.display = 'none'; })
      .catch(() => btn.style.display = 'none');
  });

  /* ── Contact form ────────────────────────────────────────── */
  const form = document.getElementById('contact-form');
  if (form) {

    function validate(input) {
      const grp = input.closest('.form-group');
      const err = grp?.querySelector('.form-error');
      let msg = '';
      if (input.required && !input.value.trim())
        msg = 'Required.';
      else if (input.type === 'email' && input.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value))
        msg = 'Enter a valid email.';
      else if (input.minLength > 0 && input.value.trim().length < input.minLength)
        msg = `Minimum ${input.minLength} characters.`;
      grp?.classList.toggle('has-error', !!msg);
      if (err) err.textContent = msg;
      return !msg;
    }

    form.querySelectorAll('.form-ctrl').forEach(inp => {
      inp.addEventListener('blur', () => validate(inp));
      inp.addEventListener('input', () => {
        if (inp.closest('.form-group')?.classList.contains('has-error')) validate(inp);
      });
    });

    form.addEventListener('submit', e => {
      e.preventDefault();
      if (form.querySelector('[name="_hp"]')?.value) return; // honeypot

      const fields = [...form.querySelectorAll('.form-ctrl[required]')];
      if (!fields.every(validate)) return;

      const data = Object.fromEntries(new FormData(form));
      const btn  = form.querySelector('[type="submit"]');
      const orig = btn.textContent;
      btn.disabled = true;
      btn.textContent = 'Sending…';

      /* Formspree integration: add data-formspree="YOUR_ID" to <form> to enable */
      const fpId = form.dataset.formspree;
      if (fpId) {
        fetch(`https://formspree.io/f/${fpId}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(data)
        })
        .then(r => r.json())
        .then(j => {
          if (j.ok) { toast('Message sent! I\'ll reply within 48 hours.', 's'); form.reset(); }
          else { toast('Could not send — opening your email client.', 'e'); mailto(data); }
        })
        .catch(() => { mailto(data); })
        .finally(() => { btn.disabled = false; btn.textContent = orig; });
      } else {
        mailto(data);
        btn.disabled = false;
        btn.textContent = orig;
      }
    });

    function mailto(d) {
      const sub  = encodeURIComponent(d.subject || 'Portfolio inquiry');
      const body = encodeURIComponent(`Name: ${d.name}\nEmail: ${d.email}\n\n${d.message}`);
      window.location.href = `mailto:panditdhananjay933@gmail.com?subject=${sub}&body=${body}`;
      toast('Opening your email client…', 'i');
    }
  }

  /* ── Toast ───────────────────────────────────────────────── */
  function toast(msg, type) {
    const c = document.getElementById('toasts');
    if (!c) return;
    const t = document.createElement('div');
    t.className = `toast toast-${type}`;
    t.textContent = msg;
    c.appendChild(t);
    setTimeout(() => t.remove(), 4500);
  }

  /* ── Throttled scroll handler ────────────────────────────── */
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
