import { apiUrl, getSiteConfig } from './config.js';

const grid = document.getElementById('games-grid');
let allGames = [];
let activeFilter = 'all';

const PLATFORM_MAP = {
  pc: ['pc', 'windows', 'linux', 'mac'],
  steam: ['steam'],
  epic: ['epic-games-store', 'epic'],
  gog: ['gog'],
  ps: ['playstation', 'ps4', 'ps5'],
  xbox: ['xbox', 'xbox-one', 'xbox-series-xs'],
};

function escapeHtml(str) {
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}

function normType(type) {
  const t = String(type || '').toLowerCase().trim();
  if (t === 'game') return 'game';
  if (t === 'dlc') return 'dlc';
  if (t === 'early access' || t === 'early-access') return 'early-access';
  return 'other';
}

function getTypeBadge(g) {
  const type = normType(g.type);
  const label = g.type_label || (type === 'game' ? 'Kostenlos' : 'Angebot');
  const cls = type === 'game' ? 'badge-free' : type === 'early-access' ? 'badge-early' : 'badge-deal';
  return `<span class="badge ${cls}">${escapeHtml(label)}</span>`;
}

function renderGames(games) {
  if (!grid) return;
  if (!games.length) {
    grid.innerHTML = `<div class="empty-state"><h3>Keine Angebote gefunden</h3><p>Für diesen Filter sind gerade keine kostenlosen Spiele verfügbar.</p></div>`;
    return;
  }
  grid.innerHTML = games.map((g) => `
    <article class="game-card">
      <img src="${g.thumbnail || 'assets/logo.svg'}" alt="${escapeHtml(g.title)}" loading="lazy" onerror="this.src='assets/logo.svg'">
      <div class="game-card-body">
        <div class="game-meta">${getTypeBadge(g)}<span class="badge">${escapeHtml(g.platforms || 'Mehrere Plattformen')}</span></div>
        <h3>${escapeHtml(g.title)}</h3>
        <p>${escapeHtml(g.description || '')}</p>
        <a href="${g.open_giveaway_url || g.gamerpower_url || '#'}" target="_blank" rel="noopener">Zum Angebot →</a>
      </div>
    </article>
  `).join('');
}

function applyFilter() {
  const filtered = allGames.filter((g) => {
    if (activeFilter === 'all') return true;
    const platforms = (g.platforms || '').toLowerCase();
    const keys = PLATFORM_MAP[activeFilter] || [activeFilter];
    return keys.some((k) => platforms.includes(k));
  });
  renderGames(filtered);
}

function bindFilters() {
  document.getElementById('games-filters')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    activeFilter = btn.dataset.filter;
    applyFilter();
  });
}

async function loadGames() {
  const cfg = getSiteConfig();
  if (cfg.sections?.games?.enabled === false) return;

  try {
    const res = await fetch(apiUrl('games'));
    if (!res.ok) throw new Error('API-Fehler');
    const data = await res.json();
    if (data.error) throw new Error(data.error);
    allGames = (Array.isArray(data) ? data : []).map((g) => ({
      ...g,
      type: normType(g.type),
    }));
    applyFilter();
  } catch {
    if (grid) {
      grid.innerHTML = `<div class="empty-state"><h3>Spiele konnten nicht geladen werden</h3><p>Bitte später erneut versuchen oder den Administrator kontaktieren.</p></div>`;
    }
  }
}

window.addEventListener('siteconfig:ready', () => {
  bindFilters();
  loadGames();
});
