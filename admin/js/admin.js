/**
 * Admin Dashboard — Core JS
 * Handles: navigation, section loading, CRUD for all content types
 */

'use strict';

/* ---- Toast ---- */
let toastTimer;
function showToast(msg, type = 'info') {
  const t = document.getElementById('toast');
  if (!t) return;
  clearTimeout(toastTimer);
  t.className = `toast ${type}`;
  t.textContent = msg;
  t.classList.add('show');
  toastTimer = setTimeout(() => t.classList.remove('show'), 4500);
}
window.showToast = showToast;

/* ---- Mobile sidebar ---- */
function initSidebar() {
  const toggle   = document.getElementById('sidebar-toggle');
  const overlay  = document.getElementById('sidebar-overlay');
  const sidebar  = document.querySelector('.admin-sidebar');
  if (!toggle || !sidebar) return;

  toggle.addEventListener('click', () => {
    sidebar.classList.toggle('open');
    if (overlay) overlay.classList.toggle('show');
  });
  if (overlay) overlay.addEventListener('click', () => {
    sidebar.classList.remove('open');
    overlay.classList.remove('show');
  });
}

/* ---- Logout ---- */
function initLogout() {
  const btn = document.getElementById('logout-btn');
  if (!btn) return;
  btn.addEventListener('click', async () => {
    btn.disabled = true;
    btn.textContent = 'Logging out…';
    await Auth.signOut();
  });
}

/* ---- Active sidebar link ---- */
function highlightCurrentPage() {
  const page = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.sidebar-link').forEach(link => {
    if (link.getAttribute('href') === page) link.classList.add('active');
  });
}

/* ---- Supabase Storage helper ---- */
async function uploadFile(bucket, path, file, { onProgress } = {}) {
  const { data, error } = await db().storage.from(bucket).upload(path, file, {
    upsert: true,
    contentType: file.type,
  });
  if (error) throw new Error(error.message);
  return data;
}

function getPublicUrl(bucket, path) {
  const { data } = db().storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}
window.getPublicUrl = getPublicUrl;

/* ---- File validation ---- */
function validateFile(file, { acceptedTypes, maxMB = 10 }) {
  if (acceptedTypes && !acceptedTypes.includes(file.type)) {
    throw new Error(`File type not allowed. Accepted: ${acceptedTypes.join(', ')}`);
  }
  if (file.size > maxMB * 1024 * 1024) {
    throw new Error(`File too large. Maximum: ${maxMB}MB`);
  }
}

/* ---- Section: Profile ---- */
async function loadProfile() {
  const form = document.getElementById('profile-form');
  if (!form) return;

  try {
    const { data, error } = await db()
      .from('profile')
      .select('*')
      .maybeSingle();

    if (error) throw error;
    if (!data) return;

    const fields = ['full_name','headline','intro','location','email','phone','linkedin_url','github_url'];
    fields.forEach(f => {
      const el = form.querySelector(`[name="${f}"]`);
      if (el && data[f] != null) el.value = data[f];
    });

    // Show current photo
    if (data.photo_url) {
      const preview = document.getElementById('current-photo');
      if (preview) { preview.src = data.photo_url; preview.style.display = 'block'; }
    }
  } catch (err) {
    showToast('Could not load profile data: ' + err.message, 'error');
  }
}

async function saveProfile(e) {
  e.preventDefault();
  const form = e.target;
  const btn  = form.querySelector('[type=submit]');
  btn.disabled = true;

  try {
    const payload = {};
    ['full_name','headline','intro','location','email','phone','linkedin_url','github_url'].forEach(f => {
      const el = form.querySelector(`[name="${f}"]`);
      if (el) payload[f] = el.value.trim();
    });
    payload.updated_at = new Date().toISOString();

    // Handle photo upload
    const photoInput = document.getElementById('photo-input');
    if (photoInput?.files.length) {
      const file = photoInput.files[0];
      validateFile(file, { acceptedTypes: ['image/jpeg','image/png','image/webp'], maxMB: 5 });
      await uploadFile('profile', 'profile.jpg', file);
      payload.photo_url = getPublicUrl('profile', 'profile.jpg');
    }

    const { error } = await db().from('profile').upsert({ id: 1, ...payload });
    if (error) throw error;

    showToast('Profile saved successfully.', 'success');
  } catch (err) {
    showToast('Error saving profile: ' + err.message, 'error');
  } finally {
    btn.disabled = false;
  }
}

/* ---- Section: CV ---- */
async function loadCv() {
  try {
    const { data, error } = await db()
      .from('documents')
      .select('*')
      .eq('type', 'cv')
      .maybeSingle();

    if (error) throw error;
    if (!data) return;

    const info = document.getElementById('cv-current-info');
    if (info) {
      info.innerHTML = `<span class="badge badge-green">Uploaded</span> &nbsp;
        <a href="${data.file_url}" target="_blank" rel="noopener">View current CV</a>
        &mdash; Last updated: ${new Date(data.updated_at).toLocaleDateString()}`;
    }
  } catch (err) {
    console.warn('CV load:', err.message);
  }
}

async function uploadCv(file) {
  validateFile(file, { acceptedTypes: ['application/pdf'], maxMB: 15 });
  await uploadFile('documents', 'resume.pdf', file);
  const url = getPublicUrl('documents', 'resume.pdf');

  const { error } = await db().from('documents').upsert({
    id: 1, type: 'cv', name: 'Curriculum Vitae',
    file_url: url, file_name: 'resume.pdf',
    updated_at: new Date().toISOString(),
  });
  if (error) throw error;
  return url;
}

/* ---- Section: Projects ---- */
async function loadProjects() {
  const tbody = document.getElementById('projects-tbody');
  if (!tbody) return;

  tbody.innerHTML = '<tr><td colspan="5" style="padding:1.5rem;text-align:center;color:var(--text-muted)"><span class="spinner-dark"></span> Loading…</td></tr>';

  try {
    const { data, error } = await db()
      .from('projects')
      .select('*')
      .order('sort_order', { ascending: true });
    if (error) throw error;

    if (!data.length) {
      tbody.innerHTML = '<tr><td colspan="5" style="padding:1.5rem;text-align:center;color:var(--text-muted)">No projects yet.</td></tr>';
      return;
    }

    tbody.innerHTML = data.map(p => `
      <tr>
        <td><strong>${escHtml(p.title)}</strong></td>
        <td><span class="badge badge-slate">${escHtml(p.status || 'draft')}</span></td>
        <td>${p.is_published ? '<span class="badge badge-green">Published</span>' : '<span class="badge badge-amber">Draft</span>'}</td>
        <td>${new Date(p.updated_at || p.created_at).toLocaleDateString()}</td>
        <td style="white-space:nowrap;">
          <button class="btn btn-secondary" onclick="editProject('${p.id}')" style="padding:0.3rem 0.6rem;font-size:0.75rem;">Edit</button>
          <button class="btn btn-danger" onclick="deleteProject('${p.id}')" style="padding:0.3rem 0.6rem;font-size:0.75rem;margin-left:0.4rem;">Delete</button>
        </td>
      </tr>
    `).join('');
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="5" style="padding:1.5rem;color:var(--red-500)">Error: ${escHtml(err.message)}</td></tr>`;
  }
}

async function saveProject(e) {
  e.preventDefault();
  const form = e.target;
  const btn  = form.querySelector('[type=submit]');
  btn.disabled = true;

  try {
    const id = form.querySelector('[name=id]')?.value || null;
    const payload = {
      title:        (form.querySelector('[name=title]')?.value || '').trim(),
      status:       form.querySelector('[name=status]')?.value || 'personal',
      problem:      (form.querySelector('[name=problem]')?.value || '').trim(),
      description:  (form.querySelector('[name=description]')?.value || '').trim(),
      technologies: (form.querySelector('[name=technologies]')?.value || '').trim(),
      github_url:   (form.querySelector('[name=github_url]')?.value || '').trim(),
      demo_url:     (form.querySelector('[name=demo_url]')?.value || '').trim(),
      sort_order:   parseInt(form.querySelector('[name=sort_order]')?.value || '99'),
      is_published: form.querySelector('[name=is_published]')?.checked ?? false,
      updated_at:   new Date().toISOString(),
    };

    if (!payload.title) throw new Error('Project title is required.');

    // Screenshot upload
    const imgInput = form.querySelector('[name=screenshot]');
    if (imgInput?.files.length) {
      const file = imgInput.files[0];
      validateFile(file, { acceptedTypes: ['image/jpeg','image/png','image/webp'], maxMB: 5 });
      const filename = `projects/${Date.now()}-${file.name.replace(/[^a-z0-9.]/gi,'_')}`;
      await uploadFile('images', filename, file);
      payload.image_url = getPublicUrl('images', filename);
    }

    if (id) {
      const { error } = await db().from('projects').update(payload).eq('id', id);
      if (error) throw error;
    } else {
      payload.created_at = new Date().toISOString();
      const { error } = await db().from('projects').insert(payload);
      if (error) throw error;
    }

    showToast('Project saved.', 'success');
    loadProjects();
    clearProjectForm();
  } catch (err) {
    showToast('Error: ' + err.message, 'error');
  } finally {
    btn.disabled = false;
  }
}

async function editProject(id) {
  try {
    const { data, error } = await db().from('projects').select('*').eq('id', id).single();
    if (error) throw error;

    const form = document.getElementById('project-form');
    if (!form) return;

    const fields = ['id','title','status','problem','description','technologies','github_url','demo_url','sort_order'];
    fields.forEach(f => {
      const el = form.querySelector(`[name="${f}"]`);
      if (el && data[f] != null) el.value = data[f];
    });
    const pub = form.querySelector('[name=is_published]');
    if (pub) pub.checked = !!data.is_published;

    form.querySelector('[type=submit]').textContent = 'Update Project';
    document.getElementById('project-form-title').textContent = 'Edit Project';
    form.scrollIntoView({ behavior: 'smooth' });
  } catch (err) {
    showToast('Could not load project: ' + err.message, 'error');
  }
}

async function deleteProject(id) {
  if (!confirm('Delete this project? This cannot be undone.')) return;
  try {
    const { error } = await db().from('projects').delete().eq('id', id);
    if (error) throw error;
    showToast('Project deleted.', 'success');
    loadProjects();
  } catch (err) {
    showToast('Error: ' + err.message, 'error');
  }
}

function clearProjectForm() {
  const form = document.getElementById('project-form');
  if (!form) return;
  form.reset();
  const idEl = form.querySelector('[name=id]');
  if (idEl) idEl.value = '';
  const submitBtn = form.querySelector('[type=submit]');
  if (submitBtn) submitBtn.textContent = 'Save Project';
  const title = document.getElementById('project-form-title');
  if (title) title.textContent = 'Add New Project';
}
window.editProject   = editProject;
window.deleteProject = deleteProject;

/* ---- Section: Research ---- */
async function loadResearch() {
  const tbody = document.getElementById('research-tbody');
  if (!tbody) return;

  tbody.innerHTML = '<tr><td colspan="4" style="padding:1.5rem;text-align:center;color:var(--text-muted)"><span class="spinner-dark"></span></td></tr>';

  try {
    const { data, error } = await db()
      .from('research')
      .select('*')
      .order('sort_order', { ascending: true });
    if (error) throw error;

    if (!data.length) {
      tbody.innerHTML = '<tr><td colspan="4" style="padding:1.5rem;text-align:center;color:var(--text-muted)">No research entries yet.</td></tr>';
      return;
    }

    tbody.innerHTML = data.map(r => `
      <tr>
        <td style="max-width:320px;"><strong>${escHtml(r.title)}</strong>
          <div style="font-size:0.75rem;color:var(--text-muted);margin-top:0.2rem;">${escHtml(r.authors || '')}</div>
        </td>
        <td>${escHtml(r.venue || '—')}</td>
        <td><span class="badge badge-amber">${escHtml(r.status || 'unpublished')}</span></td>
        <td style="white-space:nowrap;">
          <button class="btn btn-secondary" onclick="editResearch('${r.id}')" style="padding:0.3rem 0.6rem;font-size:0.75rem;">Edit</button>
          <button class="btn btn-danger" onclick="deleteResearch('${r.id}')" style="padding:0.3rem 0.6rem;font-size:0.75rem;margin-left:0.4rem;">Delete</button>
        </td>
      </tr>
    `).join('');
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="4" style="padding:1.5rem;color:var(--red-500)">Error: ${escHtml(err.message)}</td></tr>`;
  }
}

async function saveResearch(e) {
  e.preventDefault();
  const form = e.target;
  const btn  = form.querySelector('[type=submit]');
  btn.disabled = true;

  try {
    const id = form.querySelector('[name=id]')?.value || null;
    const payload = {
      title:       (form.querySelector('[name=title]')?.value || '').trim(),
      authors:     (form.querySelector('[name=authors]')?.value || '').trim(),
      affiliation: (form.querySelector('[name=affiliation]')?.value || '').trim(),
      venue:       (form.querySelector('[name=venue]')?.value || '').trim(),
      summary:     (form.querySelector('[name=summary]')?.value || '').trim(),
      status:      form.querySelector('[name=status]')?.value || 'unpublished',
      doi_url:     (form.querySelector('[name=doi_url]')?.value || '').trim(),
      sort_order:  parseInt(form.querySelector('[name=sort_order]')?.value || '99'),
      updated_at:  new Date().toISOString(),
    };

    if (!payload.title) throw new Error('Research title is required.');

    // PDF upload
    const pdfInput = form.querySelector('[name=pdf_file]');
    if (pdfInput?.files.length) {
      const file = pdfInput.files[0];
      validateFile(file, { acceptedTypes: ['application/pdf'], maxMB: 20 });
      const filename = `research/${Date.now()}-${file.name.replace(/[^a-z0-9.]/gi,'_')}`;
      await uploadFile('documents', filename, file);
      payload.pdf_url = getPublicUrl('documents', filename);
    }

    if (id) {
      const { error } = await db().from('research').update(payload).eq('id', id);
      if (error) throw error;
    } else {
      payload.created_at = new Date().toISOString();
      const { error } = await db().from('research').insert(payload);
      if (error) throw error;
    }

    showToast('Research entry saved.', 'success');
    loadResearch();
    clearResearchForm();
  } catch (err) {
    showToast('Error: ' + err.message, 'error');
  } finally {
    btn.disabled = false;
  }
}

async function editResearch(id) {
  try {
    const { data, error } = await db().from('research').select('*').eq('id', id).single();
    if (error) throw error;
    const form = document.getElementById('research-form');
    if (!form) return;
    ['id','title','authors','affiliation','venue','summary','status','doi_url','sort_order'].forEach(f => {
      const el = form.querySelector(`[name="${f}"]`);
      if (el && data[f] != null) el.value = data[f];
    });
    form.querySelector('[type=submit]').textContent = 'Update Research';
    form.scrollIntoView({ behavior: 'smooth' });
  } catch (err) {
    showToast('Could not load research: ' + err.message, 'error');
  }
}

async function deleteResearch(id) {
  if (!confirm('Delete this research entry?')) return;
  try {
    const { error } = await db().from('research').delete().eq('id', id);
    if (error) throw error;
    showToast('Research entry deleted.', 'success');
    loadResearch();
  } catch (err) {
    showToast('Error: ' + err.message, 'error');
  }
}

function clearResearchForm() {
  const form = document.getElementById('research-form');
  if (!form) return;
  form.reset();
  const idEl = form.querySelector('[name=id]');
  if (idEl) idEl.value = '';
  const btn = form.querySelector('[type=submit]');
  if (btn) btn.textContent = 'Save Research';
}
window.editResearch   = editResearch;
window.deleteResearch = deleteResearch;

/* ---- Section: Skills ---- */
async function loadSkills() {
  const tbody = document.getElementById('skills-tbody');
  if (!tbody) return;

  try {
    const { data, error } = await db()
      .from('skills')
      .select('*')
      .order('category', { ascending: true })
      .order('sort_order', { ascending: true });
    if (error) throw error;

    if (!data.length) {
      tbody.innerHTML = '<tr><td colspan="4" style="padding:1rem;text-align:center;color:var(--text-muted)">No skills yet.</td></tr>';
      return;
    }

    tbody.innerHTML = data.map(s => `
      <tr>
        <td>${escHtml(s.name)}</td>
        <td>${escHtml(s.category)}</td>
        <td>${s.sort_order ?? '—'}</td>
        <td style="white-space:nowrap;">
          <button class="btn btn-danger" onclick="deleteSkill('${s.id}')" style="padding:0.3rem 0.6rem;font-size:0.75rem;">Remove</button>
        </td>
      </tr>
    `).join('');
  } catch (err) {
    showToast('Error loading skills: ' + err.message, 'error');
  }
}

async function saveSkill(e) {
  e.preventDefault();
  const form = e.target;
  const btn  = form.querySelector('[type=submit]');
  btn.disabled = true;

  try {
    const payload = {
      name:       (form.querySelector('[name=name]')?.value || '').trim(),
      category:   form.querySelector('[name=category]')?.value || 'Other',
      sort_order: parseInt(form.querySelector('[name=sort_order]')?.value || '99'),
      created_at: new Date().toISOString(),
    };
    if (!payload.name) throw new Error('Skill name is required.');
    const { error } = await db().from('skills').insert(payload);
    if (error) throw error;
    showToast('Skill added.', 'success');
    loadSkills();
    form.reset();
  } catch (err) {
    showToast('Error: ' + err.message, 'error');
  } finally {
    btn.disabled = false;
  }
}

async function deleteSkill(id) {
  if (!confirm('Remove this skill?')) return;
  try {
    const { error } = await db().from('skills').delete().eq('id', id);
    if (error) throw error;
    showToast('Skill removed.', 'success');
    loadSkills();
  } catch (err) {
    showToast('Error: ' + err.message, 'error');
  }
}
window.deleteSkill = deleteSkill;

/* ---- Section: Education ---- */
async function loadEducation() {
  const tbody = document.getElementById('education-tbody');
  if (!tbody) return;

  try {
    const { data, error } = await db()
      .from('education')
      .select('*')
      .order('sort_order', { ascending: true });
    if (error) throw error;

    if (!data.length) {
      tbody.innerHTML = '<tr><td colspan="5" style="padding:1rem;text-align:center;color:var(--text-muted)">No entries yet.</td></tr>';
      return;
    }

    tbody.innerHTML = data.map(e => `
      <tr>
        <td><strong>${escHtml(e.degree)}</strong></td>
        <td>${escHtml(e.institution)}</td>
        <td>${escHtml(e.location || '—')}</td>
        <td>${escHtml(e.period || '—')}</td>
        <td style="white-space:nowrap;">
          <button class="btn btn-danger" onclick="deleteEducation('${e.id}')" style="padding:0.3rem 0.6rem;font-size:0.75rem;">Delete</button>
        </td>
      </tr>
    `).join('');
  } catch (err) {
    showToast('Error loading education: ' + err.message, 'error');
  }
}

async function saveEducation(e_) {
  e_.preventDefault();
  const form = e_.target;
  const btn  = form.querySelector('[type=submit]');
  btn.disabled = true;

  try {
    const payload = {
      degree:      (form.querySelector('[name=degree]')?.value || '').trim(),
      institution: (form.querySelector('[name=institution]')?.value || '').trim(),
      location:    (form.querySelector('[name=location]')?.value || '').trim(),
      period:      (form.querySelector('[name=period]')?.value || '').trim(),
      sort_order:  parseInt(form.querySelector('[name=sort_order]')?.value || '99'),
      created_at:  new Date().toISOString(),
    };
    if (!payload.degree) throw new Error('Degree title is required.');
    const { error } = await db().from('education').insert(payload);
    if (error) throw error;
    showToast('Education entry saved.', 'success');
    loadEducation();
    form.reset();
  } catch (err) {
    showToast('Error: ' + err.message, 'error');
  } finally {
    btn.disabled = false;
  }
}

async function deleteEducation(id) {
  if (!confirm('Delete this education entry?')) return;
  try {
    const { error } = await db().from('education').delete().eq('id', id);
    if (error) throw error;
    showToast('Deleted.', 'success');
    loadEducation();
  } catch (err) {
    showToast('Error: ' + err.message, 'error');
  }
}
window.deleteEducation = deleteEducation;

/* ---- Section: Documents ---- */
async function loadDocuments() {
  const tbody = document.getElementById('documents-tbody');
  if (!tbody) return;

  try {
    const { data, error } = await db()
      .from('documents')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;

    if (!data.length) {
      tbody.innerHTML = '<tr><td colspan="4" style="padding:1rem;text-align:center;color:var(--text-muted)">No documents yet.</td></tr>';
      return;
    }

    tbody.innerHTML = data.map(d => `
      <tr>
        <td><strong>${escHtml(d.name)}</strong></td>
        <td><span class="badge badge-slate">${escHtml(d.type || 'document')}</span></td>
        <td>${d.is_public ? '<span class="badge badge-green">Public</span>' : '<span class="badge badge-amber">Private</span>'}</td>
        <td style="white-space:nowrap;">
          <a href="${escHtml(d.file_url)}" target="_blank" class="btn btn-secondary" style="padding:0.3rem 0.6rem;font-size:0.75rem;">View</a>
          <button class="btn btn-danger" onclick="deleteDocument('${d.id}')" style="padding:0.3rem 0.6rem;font-size:0.75rem;margin-left:0.4rem;">Delete</button>
        </td>
      </tr>
    `).join('');
  } catch (err) {
    showToast('Error loading documents: ' + err.message, 'error');
  }
}

async function deleteDocument(id) {
  if (!confirm('Delete this document? This cannot be undone.')) return;
  try {
    const { error } = await db().from('documents').delete().eq('id', id);
    if (error) throw error;
    showToast('Document deleted.', 'success');
    loadDocuments();
  } catch (err) {
    showToast('Error: ' + err.message, 'error');
  }
}
window.deleteDocument = deleteDocument;

/* ---- File drop area ---- */
function initDropArea(dropId, inputId, onFile) {
  const drop  = document.getElementById(dropId);
  const input = document.getElementById(inputId);
  if (!drop || !input) return;

  drop.addEventListener('click', () => input.click());
  drop.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('drag-over'); });
  drop.addEventListener('dragleave', () => drop.classList.remove('drag-over'));
  drop.addEventListener('drop', e => {
    e.preventDefault();
    drop.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];
    if (file) onFile(file);
  });
  input.addEventListener('change', () => {
    if (input.files.length) onFile(input.files[0]);
  });
}

/* ---- Utility ---- */
function escHtml(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
window.escHtml = escHtml;

/* ---- Section load dispatcher ---- */
const loaders = {
  'profile.html':    loadProfile,
  'projects.html':   loadProjects,
  'research.html':   loadResearch,
  'skills.html':     loadSkills,
  'education.html':  loadEducation,
  'documents.html':  loadDocuments,
  'cv.html':         loadCv,
};

/* ---- INIT ---- */
document.addEventListener('DOMContentLoaded', async () => {
  // All dashboard pages (not login) require admin
  const page = window.location.pathname.split('/').pop() || 'index.html';
  if (page !== 'index.html') {
    await Auth.requireAdmin();
  }

  initSidebar();
  initLogout();
  highlightCurrentPage();

  // Wire forms
  const profileForm  = document.getElementById('profile-form');
  const projectForm  = document.getElementById('project-form');
  const researchForm = document.getElementById('research-form');
  const skillForm    = document.getElementById('skill-form');
  const eduForm      = document.getElementById('education-form');

  if (profileForm)  profileForm.addEventListener('submit', saveProfile);
  if (projectForm)  projectForm.addEventListener('submit', saveProject);
  if (researchForm) researchForm.addEventListener('submit', saveResearch);
  if (skillForm)    skillForm.addEventListener('submit', saveSkill);
  if (eduForm)      eduForm.addEventListener('submit', saveEducation);

  // Wire clear buttons
  document.getElementById('clear-project-btn')?.addEventListener('click', clearProjectForm);
  document.getElementById('clear-research-btn')?.addEventListener('click', clearResearchForm);

  // Auto-load section data
  const loader = loaders[page];
  if (loader) loader();

  // Dashboard stats
  if (page === 'dashboard.html') loadDashboardStats();
});

/* ---- Dashboard stats ---- */
async function loadDashboardStats() {
  try {
    const counts = await Promise.all([
      db().from('projects').select('id', { count: 'exact', head: true }),
      db().from('research').select('id', { count: 'exact', head: true }),
      db().from('skills').select('id', { count: 'exact', head: true }),
      db().from('documents').select('id', { count: 'exact', head: true }),
    ]);

    const setCount = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val ?? '—';
    };
    setCount('stat-projects',  counts[0].count);
    setCount('stat-research',  counts[1].count);
    setCount('stat-skills',    counts[2].count);
    setCount('stat-documents', counts[3].count);
  } catch (err) {
    console.warn('Stats error:', err.message);
  }
}
