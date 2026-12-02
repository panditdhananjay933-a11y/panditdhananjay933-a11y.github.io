/**
 * THEME.JS — Dark/Light theme with persistence
 */
function initTheme() {
  const toggleBtns = document.querySelectorAll('.theme-toggle');
  const html = document.documentElement;

  // Respect system preference initially, then stored preference
  const stored = localStorage.getItem('theme');
  const sysDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = stored || (sysDark ? 'dark' : 'light');
  applyTheme(theme);

  toggleBtns.forEach(btn => btn.addEventListener('click', () => {
    const current = html.getAttribute('data-theme') || 'dark';
    applyTheme(current === 'dark' ? 'light' : 'dark');
  }));

  // Also react to system preference changes (when no manual override)
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
    if (!localStorage.getItem('theme')) applyTheme(e.matches ? 'dark' : 'light');
  });
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('theme', theme);
  document.querySelectorAll('.theme-toggle').forEach(btn => {
    btn.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`);
    btn.innerHTML = theme === 'dark'
      ? '<i class="ph ph-sun" aria-hidden="true"></i>'
      : '<i class="ph ph-moon" aria-hidden="true"></i>';
  });
}
