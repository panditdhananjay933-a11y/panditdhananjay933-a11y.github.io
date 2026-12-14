/**
 * main.js — Pandit Dhananjay Portfolio
 * Self-contained: no dependencies, no build step.
 */
(function () {
  'use strict';

  /* ── Scroll progress bar ─────────────────────────────────── */
  const scrollBar = document.getElementById('scroll-bar');
  function updateScrollBar() {
    if (!scrollBar) return;
    const pct = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
    scrollBar.style.width = Math.min(pct, 100) + '%';
  }

  /* ── Navbar scroll class ─────────────────────────────────── */
  const navbar = document.getElementById('navbar');
  function updateNavbar() {
    if (!navbar) return;
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  }

  /* ── Active nav link on scroll ───────────────────────────── */
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  function updateActiveLink() {
    let current = '';
    sections.forEach(s => {
      if (window.scrollY >= s.offsetTop - 100) current = s.id;
    });
    navLinks.forEach(l => {
      const href = l.getAttribute('href');
      l.classList.toggle('active', href === '#' + current || href === '#hero' && current === 'hero');
    });
  }

  /* ── Hamburger menu ──────────────────────────────────────── */
  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      const open = hamburger.classList.toggle('open');
      hamburger.setAttribute('aria-expanded', open);
      mobileMenu.classList.toggle('open', open);
    });
    mobileMenu.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
        mobileMenu.classList.remove('open');
      });
    });
    document.addEventListener('click', e => {
      if (!navbar.contains(e.target) && !mobileMenu.contains(e.target)) {
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
        mobileMenu.classList.remove('open');
      }
    });
  }

  /* ── Smooth scroll for anchor links ─────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href').slice(1);
      const target = document.getElementById(id);
      if (target) {
        e.preventDefault();
        const top = target.getBoundingClientRect().top + window.scrollY - 70;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  /* ── Back to top ─────────────────────────────────────────── */
  const backTop = document.getElementById('back-top');
  if (backTop) {
    backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* ── Scroll reveal ───────────────────────────────────────── */
  const revealEls = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); revealObserver.unobserve(e.target); }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
  revealEls.forEach(el => revealObserver.observe(el));

  /* ── Copyright year ──────────────────────────────────────── */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ── Hide research PDF buttons if files missing ─────────── */
  function hideMissingPdf(id, path) {
    const btn = document.getElementById(id);
    if (!btn) return;
    fetch(path, { method: 'HEAD' }).catch(() => { btn.style.display = 'none'; });
  }
  hideMissingPdf('research-pdf-1', 'assets/documents/research-paper-1.pdf');
  hideMissingPdf('research-pdf-2', 'assets/documents/research-paper-2.pdf');

  /* ── Contact form ────────────────────────────────────────── */
  const form = document.getElementById('contact-form');
  if (form) {
    function validateField(input) {
      const group = input.closest('.form-group');
      const err   = group?.querySelector('.form-error');
      let msg = '';
      if (input.required && !input.value.trim())  msg = 'This field is required.';
      else if (input.type === 'email' && input.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) msg = 'Enter a valid email address.';
      else if (input.minLength > 0 && input.value.trim().length < input.minLength) msg = `At least ${input.minLength} characters required.`;
      if (group) group.classList.toggle('has-error', !!msg);
      if (err)   err.textContent = msg;
      return !msg;
    }

    form.querySelectorAll('.form-control').forEach(inp => {
      inp.addEventListener('blur', () => validateField(inp));
      inp.addEventListener('input', () => {
        if (inp.closest('.form-group')?.classList.contains('has-error')) validateField(inp);
      });
    });

    form.addEventListener('submit', e => {
      e.preventDefault();
      // Honeypot check
      if (form.querySelector('[name="_hp"]')?.value) return;

      const inputs = form.querySelectorAll('.form-control[required]');
      let valid = true;
      inputs.forEach(i => { if (!validateField(i)) valid = false; });
      if (!valid) return;

      const data = Object.fromEntries(new FormData(form));
      const btn  = form.querySelector('[type="submit"]');
      const orig = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '⟳ Sending…';

      // Try Formspree first if configured, else fallback to mailto
      const formspreeId = form.dataset.formspree;
      if (formspreeId) {
        fetch(`https://formspree.io/f/${formspreeId}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(data)
        })
        .then(r => r.json())
        .then(j => {
          if (j.ok) { showToast('Message sent! I\'ll reply within 48 hours.', 'success'); form.reset(); }
          else { showToast('Could not send. Opening email client…', 'error'); _mailto(data); }
        })
        .catch(() => { _mailto(data); })
        .finally(() => { btn.disabled = false; btn.innerHTML = orig; });
      } else {
        _mailto(data);
        btn.disabled = false;
        btn.innerHTML = orig;
      }
    });

    function _mailto(d) {
      const sub  = encodeURIComponent(d.subject || 'Portfolio inquiry');
      const body = encodeURIComponent(`Name: ${d.name}\nEmail: ${d.email}\n\n${d.message}`);
      window.location.href = `mailto:panditdhananjay933@gmail.com?subject=${sub}&body=${body}`;
      showToast('Opening your email client…', 'info');
    }
  }

  /* ── Toast ───────────────────────────────────────────────── */
  function showToast(msg, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = msg;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 4500);
  }

  /* ── Scroll event (throttled) ────────────────────────────── */
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        updateScrollBar();
        updateNavbar();
        updateActiveLink();
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  // Initial call
  updateNavbar();
  updateActiveLink();

})();
