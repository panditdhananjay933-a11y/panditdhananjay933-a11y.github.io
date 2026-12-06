/**
 * ADMIN.JS — shared admin dashboard JS
 */

// ── Toast ──────────────────────────────────────────────────
function adminToast(msg, type = 'success') {
  const container = document.getElementById('admin-toast');
  if (!container) return;
  const icons = { success: '✓', error: '✕', info: 'ℹ' };
  const colors = { success:'rgba(16,185,129,0.15)', error:'rgba(239,68,68,0.15)', info:'rgba(129,140,248,0.12)' };
  const borders= { success:'rgba(16,185,129,0.3)',  error:'rgba(239,68,68,0.3)',  info:'rgba(129,140,248,0.25)' };
  const toast = document.createElement('div');
  toast.style.cssText = `display:flex;align-items:center;gap:10px;padding:10px 18px;background:${colors[type]};border:1px solid ${borders[type]};border-radius:999px;backdrop-filter:blur(20px);font-size:13px;font-weight:600;color:#f0f4ff;pointer-events:all;animation:toast-in .25s ease both`;
  toast.innerHTML = `<span>${icons[type]||'ℹ'}</span><span>${msg}</span>`;
  container.appendChild(toast);
  setTimeout(() => { toast.style.animation = 'toast-out .25s ease both'; setTimeout(() => toast.remove(), 300); }, 3000);
}

// ── CSRF fetch wrapper ────────────────────────────────────
async function adminFetch(url, options = {}) {
  const meta = document.querySelector('meta[name="csrf-token"]');
  const headers = { 'X-CSRF-Token': meta ? meta.content : '', ...(options.headers || {}) };
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = headers['Content-Type'] || 'application/json';
  }
  try {
    const res = await fetch(url, { ...options, headers });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(err.error || 'Request failed');
    }
    return await res.json();
  } catch (e) {
    adminToast(e.message, 'error');
    throw e;
  }
}

// ── Confirm dialog ────────────────────────────────────────
function adminConfirm(message) { return confirm(message); }

// ── Image upload preview ──────────────────────────────────
function initImagePreview(inputId, previewId) {
  const input   = document.getElementById(inputId);
  const preview = document.getElementById(previewId);
  if (!input || !preview) return;
  input.addEventListener('change', () => {
    const file = input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => {
      preview.src = e.target.result;
      preview.style.display = 'block';
    };
    reader.readAsDataURL(file);
  });
}

// ── Drag & drop upload area ───────────────────────────────
function initUploadArea(areaId, inputId) {
  const area  = document.getElementById(areaId);
  const input = document.getElementById(inputId);
  if (!area || !input) return;
  area.addEventListener('click', () => input.click());
  ['dragover','dragleave','drop'].forEach(event => {
    area.addEventListener(event, e => { e.preventDefault(); });
  });
  area.addEventListener('dragover', () => area.classList.add('drag-over'));
  area.addEventListener('dragleave',() => area.classList.remove('drag-over'));
  area.addEventListener('drop', e => {
    area.classList.remove('drag-over');
    if (e.dataTransfer.files.length) {
      const dt = new DataTransfer();
      dt.items.add(e.dataTransfer.files[0]);
      input.files = dt.files;
      input.dispatchEvent(new Event('change'));
    }
  });
}

// ── Sortable rows (simple drag) ───────────────────────────
function initSortable(tableBodyId, onSort) {
  const tbody = document.getElementById(tableBodyId);
  if (!tbody) return;
  let dragged = null;
  tbody.querySelectorAll('tr').forEach(row => {
    row.draggable = true;
    row.addEventListener('dragstart', () => { dragged = row; row.style.opacity = '0.4'; });
    row.addEventListener('dragend',   () => { dragged = null; row.style.opacity = '1'; });
    row.addEventListener('dragover',  e => { e.preventDefault(); row.style.background = 'rgba(129,140,248,0.06)'; });
    row.addEventListener('dragleave', () => row.style.background = '');
    row.addEventListener('drop',      e => {
      e.preventDefault(); row.style.background = '';
      if (dragged && dragged !== row) tbody.insertBefore(dragged, row);
      if (onSort) onSort([...tbody.querySelectorAll('tr[data-id]')].map(r => r.dataset.id));
    });
  });
}

// ── Tab switching ─────────────────────────────────────────
function initTabs(tabsSelector, contentsSelector) {
  const tabs     = document.querySelectorAll(tabsSelector);
  const contents = document.querySelectorAll(contentsSelector);
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      contents.forEach(c => c.style.display = 'none');
      tab.classList.add('active');
      const target = document.getElementById(tab.dataset.target);
      if (target) target.style.display = '';
    });
  });
}

// ── Inject toast animations ───────────────────────────────
const style = document.createElement('style');
style.textContent = `
@keyframes toast-in  { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
@keyframes toast-out { from{opacity:1;transform:translateY(0)} to{opacity:0;transform:translateY(16px)} }
`;
document.head.appendChild(style);
