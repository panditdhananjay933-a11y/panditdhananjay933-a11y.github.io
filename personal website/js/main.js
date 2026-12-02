/**
 * MAIN.JS — Entry point, loads and initialises all modules
 */

document.addEventListener('DOMContentLoaded', () => {
  // Show loader, then boot the site
  initLoader();
});

function initLoader() {
  const loader = document.getElementById('page-loader');
  if (!loader) { bootSite(); return; }

  // Hide after animation (~1.8 s)
  setTimeout(() => {
    loader.classList.add('hidden');
    setTimeout(() => {
      loader.style.display = 'none';
      bootSite();
    }, 650);
  }, 1800);
}

function bootSite() {
  initScrollProgress();
  initNavigation();
  initTheme();
  initCustomCursor();
  initBackToTop();
  initScrollReveal();
  initAnimations();
  initCommandPalette();
  initAIAssistant();
  updateCopyright();

  // Page-specific inits
  const page = document.body.dataset.page;
  if (!page || page === 'home')    initHomePage();
  if (page === 'projects')         initProjectsPage();
  if (page === 'blog')             initBlogPage();
  if (page === 'contact')          { initContactPage(); buildHeroSection(); }
  if (page === 'resume' && typeof initResumePage === 'function') initResumePage();
  if (page === 'playground')       initPlayground();
  if (page === 'project-details')  initProjectDetails();
  if (page === 'blog-details')     initBlogDetails();
  if (page === 'about' && typeof initAboutPage !== 'function') {
    buildHeroSection(); buildAboutSection(); initScrollReveal();
  }
}

function initHomePage() {
  buildHeroSection();
  buildAboutSection();
  buildSkillsSection();
  buildProjectsSection();
  buildServicesSection();
  buildTimelineSection();
  buildTestimonialsSection();
  buildBlogPreview();
  buildFAQSection();
  initHeroTyping();
  initParticles();
  initMouseLight();
  initCountUp();
  initTestimonialsCarousel();
  initTerminal();
}

function updateCopyright() {
  document.querySelectorAll('.copyright-year').forEach(el => {
    el.textContent = new Date().getFullYear();
  });
}
