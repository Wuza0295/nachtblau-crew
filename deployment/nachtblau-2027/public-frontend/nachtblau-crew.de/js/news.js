import { apiUrl, getSiteConfig } from './config.js';

const grid = document.getElementById('news-grid');
let allNews = [];
let activeCategory = 'all';

const CAT_LABELS = {
  pc: 'PC-Gaming',
  console: 'Konsolen',
  steam: 'Steam / Valve',
  general: 'Gaming',
};

function escapeHtml(str) {
  const d = document.createElement('div');
  d.textContent = str || '';
  return d.innerHTML;
}

function formatDate(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
  } catch { return iso; }
}

function renderNews(items) {
  if (!grid) return;
  if (!items.length) {
    grid.innerHTML = `<div class="empty-state"><h3>Keine Neuigkeiten gefunden</h3><p>Für diese Kategorie sind gerade keine Artikel verfügbar.</p></div>`;
    return;
  }
  grid.innerHTML = items.map((n) => `
    <article class="news-card">
      <span class="badge">${escapeHtml(CAT_LABELS[n.category] || n.source)}</span>
      <h3><a href="${n.link}" target="_blank" rel="noopener">${escapeHtml(n.title)}</a></h3>
      <p>${escapeHtml(n.summary || '')}</p>
      <div class="news-footer"><span>${escapeHtml(n.source)}</span><span>${formatDate(n.published)}</span></div>
    </article>
  `).join('');
}

function applyFilter() {
  const filtered = activeCategory === 'all' ? allNews : allNews.filter((n) => n.category === activeCategory);
  renderNews(filtered);
}

function bindTabs() {
  document.getElementById('news-tabs')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.tab-btn');
    if (!btn) return;
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    activeCategory = btn.dataset.category;
    applyFilter();
  });
}

async function loadNews() {
  const cfg = getSiteConfig();
  if (cfg.sections?.news?.enabled === false) return;

  try {
    const res = await fetch(apiUrl('news'));
    if (!res.ok) throw new Error('API-Fehler');
    allNews = await res.json();
    applyFilter();
  } catch {
    if (grid) {
      grid.innerHTML = `<div class="empty-state"><h3>Neuigkeiten konnten nicht geladen werden</h3><p>Bitte später erneut versuchen.</p></div>`;
    }
  }
}

window.addEventListener('siteconfig:ready', () => {
  bindTabs();
  loadNews();
});
