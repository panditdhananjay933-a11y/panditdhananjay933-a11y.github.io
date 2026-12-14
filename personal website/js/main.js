/**
 * Pandit Dhananjay — Portfolio
 * main.js: navigation, scroll reveal, CV availability, contact form
 */

'use strict';

/* ----------------------------------------------------------------
   SCROLL PROGRESS BAR
---------------------------------------------------------------- */
const scrollBar = document.getElementById('scroll-bar');

function updateScrollBar() {
  if (!scrollBar) return;
  const docH = document.documentElement.scrollHeight - window.innerHeight;
  if (docH <= 0) return;
  const pct = (window.scrollY / docH) * 100;
  scrollBar.style.width = pct + '%';
}

/* ----------------------------------------------------------------
   NAVBAR — scroll state
---------------------------------------------------------------- */
const navbar = document.getElementById('navbar');

function updateNavbar() {
  if (!navbar) return;
  if (window.scrollY > 20) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
}

/* ----------------------------------------------------------------
   ACTIVE NAV LINK — intersection-based
---------------------------------------------------------------- */
function initActiveLinks() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  if (!sections.length || !navLinks.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(l => l.classList.remove('active'));
        const active = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
        if (active) active.classList.add('active');
      }
    });
  }, { threshold: 0.3, rootMargin: '-64px 0px -40% 0px' });

  sections.forEach(s => io.observe(s));
}

/* ----------------------------------------------------------------
   MOBILE NAV TOGGLE
---------------------------------------------------------------- */
const navToggle  = document.getElementById('nav-toggle');
const mobileNav  = document.getElementById('mobile-nav');

function openMobileNav() {
  if (!navToggle || !mobileNav) return;
  navToggle.classList.add('open');
  navToggle.setAttribute('aria-expanded', 'true');
  mobileNav.classList.add('open');
  mobileNav.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeMobileNav() {
  if (!navToggle || !mobileNav) return;
  navToggle.classList.remove('open');
  navToggle.setAttribute('aria-expanded', 'false');
  mobileNav.classList.remove('open');
  mobileNav.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}
window.closeMobileNav = closeMobileNav;

if (navToggle) {
  navToggle.addEventListener('click', () => {
    const isOpen = navToggle.classList.contains('open');
    isOpen ? closeMobileNav() : openMobileNav();
  });
}

// Close on ESC
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeMobileNav();
});

/* ----------------------------------------------------------------
   BACK TO TOP
---------------------------------------------------------------- */
const backTop = document.getElementById('back-top');

function updateBackTop() {
  if (!backTop) return;
  if (window.scrollY > 400) {
    backTop.classList.add('show');
  } else {
    backTop.classList.remove('show');
  }
}

if (backTop) {
  backTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ----------------------------------------------------------------
   SCROLL REVEAL (progressive — only when JS is active)
---------------------------------------------------------------- */
function initReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;

  if (!window.IntersectionObserver) {
    // Fallback: show everything
    els.forEach(el => el.classList.add('visible'));
    return;
  }

  // Add hidden style (progressive: element was visible before this ran)
  els.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'none';
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  els.forEach(el => io.observe(el));
}

/* ----------------------------------------------------------------
   CV AVAILABILITY CHECK
   HEAD request — hide buttons if file returns 404
---------------------------------------------------------------- */
function checkCvAvailability() {
  const cvUrl = 'assets/documents/resume.pdf';
  const cvButtons = [
    document.getElementById('nav-cv-btn'),
    document.getElementById('mobile-cv-btn'),
    document.getElementById('hero-cv-btn'),
    document.querySelector('#cv-card'),
  ].filter(Boolean);

  if (!cvButtons.length) return;

  fetch(cvUrl, { method: 'HEAD', cache: 'no-cache' })
    .then(res => {
      if (!res.ok) {
        // CV not uploaded yet — disable download buttons
        cvButtons.forEach(btn => {
          btn.setAttribute('aria-disabled', 'true');
          btn.style.opacity = '0.45';
          btn.style.pointerEvents = 'none';
          if (btn.id === 'cv-card') {
            const desc = btn.querySelector('.document-desc');
            if (desc) desc.textContent = 'CV not yet uploaded — check back soon';
          }
        });
      }
    })
    .catch(() => {
      // Network error or cross-origin — do nothing, leave buttons active
    });
}

/* ----------------------------------------------------------------
   FOOTER YEAR
---------------------------------------------------------------- */
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ----------------------------------------------------------------
   TOAST NOTIFICATION
---------------------------------------------------------------- */
let toastTimer;

function showToast(msg, type = 'info') {
  const toast = document.getElementById('toast');
  if (!toast) return;

  clearTimeout(toastTimer);
  toast.className = `toast ${type}`;
  toast.textContent = msg;
  toast.classList.add('show');

  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 4500);
}
window.showToast = showToast;

/* ----------------------------------------------------------------
   CONTACT FORM
---------------------------------------------------------------- */
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  // Don't intercept if Formspree ID is configured
  const action = form.getAttribute('action') || '';
  if (action.includes('YOUR_FORM_ID')) {
    // Formspree not configured — intercept and show mailto fallback
    form.addEventListener('submit', e => {
      e.preventDefault();

      const name    = form.querySelector('#cf-name')?.value.trim() || '';
      const email   = form.querySelector('#cf-email')?.value.trim() || '';
      const message = form.querySelector('#cf-message')?.value.trim() || '';

      if (!name || !email || !message) {
        showToast('Please fill in all required fields.', 'error');
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        showToast('Please enter a valid email address.', 'error');
        return;
      }

      // Mailto fallback
      const subject = encodeURIComponent('Portfolio enquiry — ' + name);
      const body    = encodeURIComponent(
        `Name: ${name}\nEmail: ${email}\n\n${message}`
      );
      window.location.href = `mailto:panditdhananjay933@gmail.com?subject=${subject}&body=${body}`;
      showToast('Opening your email client…', 'info');
    });
    return;
  }

  // Formspree AJAX submission
  form.addEventListener('submit', async e => {
    e.preventDefault();

    const name    = form.querySelector('#cf-name')?.value.trim() || '';
    const email   = form.querySelector('#cf-email')?.value.trim() || '';
    const message = form.querySelector('#cf-message')?.value.trim() || '';
    const honeypot = form.querySelector('[name="_gotcha"]')?.value || '';

    if (honeypot) return; // Spam

    if (!name || !email || !message) {
      showToast('Please fill in all required fields.', 'error');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }

    const submit = document.getElementById('cf-submit');
    if (submit) {
      submit.disabled = true;
      submit.innerHTML = '<span class="spinner"></span> Sending…';
    }

    try {
      const res = await fetch(form.action, {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: new FormData(form),
      });

      if (res.ok) {
        showToast('Message sent! I will get back to you soon.', 'success');
        form.reset();
      } else {
        showToast('Message could not be sent. Please email me directly.', 'error');
      }
    } catch {
      showToast('Network error. Please email me directly.', 'error');
    } finally {
      if (submit) {
        submit.disabled = false;
        submit.innerHTML = `
          <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/>
          </svg>
          Send Message`;
      }
    }
  });
}

/* ----------------------------------------------------------------
   SCROLL EVENT — unified handler
---------------------------------------------------------------- */
let ticking = false;

function onScroll() {
  if (!ticking) {
    requestAnimationFrame(() => {
      updateScrollBar();
      updateNavbar();
      updateBackTop();
      ticking = false;
    });
    ticking = true;
  }
}

window.addEventListener('scroll', onScroll, { passive: true });

/* ----------------------------------------------------------------
   INIT
---------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  initReveal();
  initActiveLinks();
  initContactForm();
  checkCvAvailability();

  // Initial state
  updateNavbar();
  updateBackTop();
  updateScrollBar();
});
