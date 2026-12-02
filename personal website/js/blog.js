/**
 * BLOG.JS
 */
function buildBlogPreview() {
  const container = document.getElementById('blog-preview');
  if (!container || typeof BLOG_POSTS_DATA === 'undefined') return;
  const posts = BLOG_POSTS_DATA.slice(0, 3);
  container.innerHTML = posts.map(renderBlogCard).join('');
}

function initBlogPage() {
  const grid = document.getElementById('blog-grid');
  if (!grid || typeof BLOG_POSTS_DATA === 'undefined') return;
  grid.innerHTML = BLOG_POSTS_DATA.map(renderBlogCard).join('');
  initBlogFilters();
  initBlogSearch();
}

function renderBlogCard(post) {
  return `
    <article class="blog-card reveal">
      <div class="blog-image-wrap">
        ${post.image
          ? `<img data-src="${escapeHTML(post.image)}" alt="${escapeHTML(post.title)}" class="blog-image" loading="lazy">`
          : `<div class="blog-image-placeholder">✍</div>`}
        <span class="blog-category-badge">${escapeHTML(post.category.replace(/-/g,' '))}</span>
      </div>
      <div class="blog-body">
        <div class="blog-meta">
          <span class="blog-date">${escapeHTML(post.publishedDate)}</span>
          <span class="blog-read-time">${escapeHTML(post.readTime)}</span>
          ${post.status === 'draft' ? `<span class="blog-draft-badge">Draft</span>` : ''}
        </div>
        <h3 class="blog-title">
          <a href="blog-details.html?id=${encodeURIComponent(post.id)}" class="underline-draw">${escapeHTML(post.title)}</a>
        </h3>
        <p class="blog-excerpt">${escapeHTML(post.excerpt)}</p>
        <div class="blog-tags">
          ${post.tags.slice(0,3).map(t=>`<span class="tag">${escapeHTML(t)}</span>`).join('')}
        </div>
      </div>
    </article>
  `;
}

function initBlogFilters() {
  const filters = document.querySelectorAll('.blog-filter-btn');
  if (!filters.length) return;
  filters.forEach(btn => {
    btn.addEventListener('click', () => {
      filters.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const cat = btn.dataset.filter;
      document.querySelectorAll('.blog-card').forEach(card => {
        const match = cat === 'all' || card.dataset.category === cat;
        card.classList.toggle('hidden', !match);
      });
    });
  });
}

function initBlogSearch() {
  const input = document.getElementById('blog-search');
  if (!input) return;
  input.addEventListener('input', debounce(() => {
    const q = input.value.toLowerCase();
    document.querySelectorAll('.blog-card').forEach(card => {
      const text = card.textContent.toLowerCase();
      card.classList.toggle('hidden', !text.includes(q));
    });
  }, 250));
}

/* Blog Details Page */
function initBlogDetails() {
  const id = getParam('id');
  if (!id || typeof BLOG_POSTS_DATA === 'undefined') return;
  const post = BLOG_POSTS_DATA.find(p => p.id === id);
  const container = document.getElementById('blog-detail-container');
  if (!container) return;

  if (!post) {
    container.innerHTML = '<p class="text-center mt-8">Article not found. <a href="blog.html" class="text-accent">Back to Blog</a></p>';
    return;
  }

  document.title = `${post.title} — Blog`;
  container.innerHTML = `
    <div class="container container--narrow">
      <div class="reveal" style="margin-bottom:var(--space-4)">
        <a href="blog.html" class="btn btn-ghost btn-sm">← Back to Blog</a>
      </div>
      <article>
        <header class="reveal" style="margin-bottom:var(--space-10)">
          <div class="blog-meta" style="margin-bottom:var(--space-4)">
            <span class="badge badge-primary">${escapeHTML(post.category.replace(/-/g,' '))}</span>
            <span class="blog-date">${escapeHTML(post.publishedDate)}</span>
            <span class="blog-read-time">${escapeHTML(post.readTime)}</span>
            ${post.status==='draft'?'<span class="blog-draft-badge">📝 Draft</span>':''}
          </div>
          <h1 style="font-size:var(--text-5xl);margin-bottom:var(--space-4)">${escapeHTML(post.title)}</h1>
          <p class="hero-description">${escapeHTML(post.excerpt)}</p>
          <div class="blog-tags" style="margin-top:var(--space-4)">${post.tags.map(t=>`<span class="tag">${escapeHTML(t)}</span>`).join('')}</div>
        </header>
        ${post.image ? `<img data-src="${escapeHTML(post.image)}" alt="${escapeHTML(post.title)}" style="width:100%;border-radius:var(--radius-xl);aspect-ratio:16/9;object-fit:cover;margin-bottom:var(--space-10)" loading="lazy">` : ''}
        <div class="reveal card" style="margin-bottom:var(--space-10)">
          ${post.status==='draft'
            ? `<div style="text-align:center;padding:var(--space-8)">
                <p style="font-size:var(--text-2xl);opacity:.3;margin-bottom:var(--space-4)">✍</p>
                <h3 style="margin-bottom:var(--space-3)">Coming Soon</h3>
                <p style="color:var(--text-secondary)">This article is currently being written. Check back soon!</p>
              </div>`
            : `<div style="font-size:var(--text-base);line-height:1.9;color:var(--text-secondary)">${post.content}</div>`}
        </div>
        <div class="reveal" style="display:flex;justify-content:space-between;padding:var(--space-6);background:var(--bg-card);border:1px solid var(--border-subtle);border-radius:var(--radius-xl)">
          <div>
            <p style="font-size:var(--text-xs);color:var(--text-muted);margin-bottom:var(--space-2)">Share this article</p>
            <div style="display:flex;gap:var(--space-3)">
              <button onclick="copyToClipboard(window.location.href,'Link copied!')" class="btn btn-secondary btn-sm"><i class="ph ph-link"></i> Copy Link</button>
            </div>
          </div>
          <a href="blog.html" class="btn btn-ghost btn-sm">More Articles →</a>
        </div>
      </article>
    </div>
  `;
  initLazyImages();
  initScrollReveal();
  initReadingProgress();
}

function initReadingProgress() {
  const bar = document.getElementById('reading-progress');
  if (!bar) return;
  window.addEventListener('scroll', () => {
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = `${(window.scrollY / docH) * 100}%`;
  }, { passive: true });
}
