import { apiUrl, getSiteConfig } from './config.js';

let allGames = [];
let allNews = [];
let activeGameFilter = 'all';
let activeNewsCat = 'all';

const PLATFORM_MAP = {
  pc: ['pc', 'windows', 'linux', 'mac'],
  steam: ['steam'], epic: ['epic-games-store', 'epic'], gog: ['gog'],
  ps: ['playstation', 'ps4', 'ps5'], xbox: ['xbox', 'xbox-one', 'xbox-series-xs'],
};

const NEWS_LABELS = { pc: 'PC', console: 'Konsolen', steam: 'Steam', general: 'Gaming' };
const FREE_LIMIT = 24;
const DEALS_LIMIT = 24;

function normType(type) {
  const t = String(type || '').toLowerCase().trim();
  if (t === 'game') return 'game';
  if (t === 'dlc') return 'dlc';
  if (t === 'early access' || t === 'early-access') return 'early-access';
  if (t === 'beta') return 'beta';
  if (t === 'loot') return 'loot';
  return 'other';
}

function isFreeGame(game) {
  return normType(game.type) === 'game';
}

function isDeal(game) {
  return normType(game.type) !== 'game';
}

function esc(str) {
  const d = document.createElement('div');
  d.textContent = str || '';
  return d.innerHTML;
}

function formatDate(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' });
  } catch { return ''; }
}

/* ——— Uhr ——— */
function initClock() {
  const timeEl = document.getElementById('hub-time');
  if (!timeEl) return;

  const tz = getSiteConfig().hub?.weather?.timezone || 'Europe/Berlin';

  function tick() {
    timeEl.textContent = new Date().toLocaleTimeString('de-DE', {
      timeZone: tz, hour: '2-digit', minute: '2-digit',
    });
  }
  tick();
  setInterval(tick, 1000);
}

/* ——— Wetter ——— */
async function loadWeather() {
  const cfg = getSiteConfig().hub?.weather || {};
  const lat = cfg.lat ?? 52.52;
  const lon = cfg.lon ?? 13.41;
  const city = cfg.city || 'Berlin';
  const tz = cfg.timezone || 'Europe/Berlin';

  const el = document.getElementById('hub-weather');
  if (!el) return;

  el.textContent = 'Wetter …';

  try {
    const q = new URLSearchParams({ lat, lon, city, tz });
    const res = await fetch(`${apiUrl('weather')}?${q}`);
    if (!res.ok) throw new Error();
    const w = await res.json();
    el.textContent = `${w.icon} ${w.temperature}°C ${w.city}`;
    el.title = `${w.description} · ${w.wind} km/h · ${w.humidity}%`;
  } catch {
    el.textContent = 'Wetter —';
    el.title = '';
  }
}

/* ——— Spiele ——— */
function matchesPlatform(game, filter) {
  if (filter === 'all') return true;
  const platforms = (game.platforms || '').toLowerCase();
  const keys = PLATFORM_MAP[filter] || [filter];
  return keys.some((k) => platforms.includes(k));
}

function updateGuildStatus() {
  const list = document.getElementById('guild-status-list');
  if (!list) return;
  const freeCount = allGames.filter(isFreeGame).length;
  const dealCount = allGames.filter(isDeal).length;
  const newsCount = allNews.length;
  list.innerHTML = `
    <li>🎁 ${freeCount} Gratis-Spiele</li>
    <li>🔥 ${dealCount} Deals &amp; Angebote</li>
    <li>📜 ${newsCount} Intel-Meldungen</li>
    <li>🦉 Eule auf Wache</li>`;
  updateHeroStatsLive();
}

function skeletonGrid(count = 4) {
  return Array.from({ length: count }, () => '<div class="hub-skeleton hub-skeleton-card" aria-hidden="true"></div>').join('');
}

function skeletonNews(count = 5) {
  return Array.from({ length: count }, () =>
    '<div class="hub-skeleton hub-skeleton-row" aria-hidden="true"><span></span><span></span><span></span></div>'
  ).join('');
}

function updateHeroStatsLive() {
  const banner = document.getElementById('hero-stats-banner');
  if (!banner) return;
  const nums = banner.querySelectorAll('.hero-stat-num');
  const free = allGames.filter(isFreeGame).length;
  const deals = allGames.filter(isDeal).length;
  const news = allNews.length;
  if (nums[0]) nums[0].textContent = free > 0 ? String(free) : '🎁';
  if (nums[1]) nums[1].textContent = news > 0 ? String(news) : '📜';
  if (nums[2]) nums[2].textContent = deals > 0 ? String(deals) : '🛡️';
}

function updatePanelCount(id, count) {
  const el = document.getElementById(id);
  if (el) el.textContent = count > 0 ? String(count) : '0';
}

function renderFreeGames(games) {
  const el = document.getElementById('hub-free-games');
  if (!el) return;
  const free = games.filter(isFreeGame);
  updatePanelCount('hub-free-count', free.length);
  if (!free.length) {
    el.innerHTML = '<p class="hub-empty">Keine kostenlosen Spiele für diesen Filter. Probiere „Alle“ oder einen anderen Store.</p>';
    return;
  }
  el.innerHTML = free.slice(0, FREE_LIMIT).map((g) => gameCard(g)).join('');
}

function renderDeals(games) {
  const el = document.getElementById('hub-deals');
  if (!el) return;
  const deals = games.filter(isDeal);
  updatePanelCount('hub-deals-count', deals.length);
  if (!deals.length) {
    el.innerHTML = '<p class="hub-empty">Keine Angebote für diesen Filter gefunden.</p>';
    return;
  }
  el.innerHTML = deals.slice(0, DEALS_LIMIT).map((g) => gameCard(g)).join('');
}

function gameCard(g) {
  const type = normType(g.type);
  const label = g.type_label || (type === 'game' ? 'Kostenlos' : 'Angebot');
  const cls = type === 'game' ? 'badge-free' : type === 'early-access' ? 'badge-early' : 'badge-deal';
  return `
    <a class="hub-game-item" href="${g.open_giveaway_url || g.gamerpower_url || '#'}" target="_blank" rel="noopener noreferrer" title="${esc(g.title)}">
      <img src="${g.thumbnail || 'assets/logo.svg'}" alt="" loading="lazy" onerror="this.src='assets/logo.svg'">
      <div class="hub-game-info">
        <span class="badge ${cls}">${esc(label)}</span>
        <h4>${esc(g.title)}</h4>
        <p class="hub-game-desc">${esc(g.description || '')}</p>
        <span class="hub-game-platform">${esc(g.platforms || 'Mehrere Plattformen')}</span>
      </div>
    </a>`;
}

function applyGameFilter() {
  const filtered = allGames.filter((g) => matchesPlatform(g, activeGameFilter));
  renderFreeGames(filtered);
  renderDeals(filtered);
  updateGuildStatus();
}

function buildGameFilters(cfg) {
  const bar = document.getElementById('hub-game-filters');
  if (!bar) return;
  const filters = cfg.hub?.filters || cfg.games?.filters || [
    { id: 'all', label: 'Alle' }, { id: 'pc', label: 'PC' }, { id: 'steam', label: 'Steam' },
  ];
  bar.innerHTML = filters.filter((f) => f.enabled !== false).map((f, i) =>
    `<button type="button" class="btn btn-secondary btn-sm hub-filter fusion-filter-btn${i === 0 ? ' active' : ''}" data-filter="${f.id}">${esc(f.label)}</button>`
  ).join('');
  bar.addEventListener('click', (e) => {
    const btn = e.target.closest('.hub-filter');
    if (!btn) return;
    bar.querySelectorAll('.hub-filter').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    activeGameFilter = btn.dataset.filter;
    applyGameFilter();
  });
}

async function fetchWithTimeout(url, ms = 8000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    clearTimeout(timer);
    return res;
  } catch (e) {
    clearTimeout(timer);
    throw e;
  }
}

async function loadGames() {
  const freeEl = document.getElementById('hub-free-games');
  const dealsEl = document.getElementById('hub-deals');
  if (freeEl) freeEl.innerHTML = skeletonGrid(4);
  if (dealsEl) dealsEl.innerHTML = skeletonGrid(3);
  try {
    const res = await fetchWithTimeout(apiUrl('games'));
    if (!res.ok) throw new Error();
    const data = await res.json();
    if (data.error) throw new Error(data.error);
    allGames = (Array.isArray(data) ? data : []).map((g) => {
      const type = normType(g.type);
      return {
        ...g,
        type,
        type_label: type === 'game' ? 'Kostenlos' : (g.type_label || 'Angebot'),
      };
    });
    applyGameFilter();
  } catch {
    const msg = '<p class="hub-empty">Spiele konnten nicht geladen werden. <button type="button" class="hub-retry" onclick="location.reload()">Erneut versuchen</button></p>';
    if (freeEl) freeEl.innerHTML = msg;
    if (dealsEl) dealsEl.innerHTML = '';
    updateGuildStatus();
  }
}

/* ——— News ——— */
function renderNews(items) {
  const el = document.getElementById('hub-news');
  if (!el) return;
  if (!items.length) {
    el.innerHTML = '<p class="hub-empty">Keine Neuigkeiten gefunden.</p>';
    return;
  }
  el.innerHTML = items.slice(0, 12).map((n) => `
    <a class="hub-news-item" href="${n.link}" target="_blank" rel="noopener">
      <span class="hub-news-cat">${esc(NEWS_LABELS[n.category] || n.source)}</span>
      <h4>${esc(n.title)}</h4>
      <span class="hub-news-meta">${esc(n.source)} · ${formatDate(n.published)}</span>
    </a>
  `).join('');
}

function buildNewsTabs(cfg) {
  const bar = document.getElementById('hub-news-tabs');
  if (!bar) return;
  const cats = cfg.hub?.newsCategories || cfg.news?.categories || [
    { id: 'all', label: 'Alle' }, { id: 'pc', label: 'PC' }, { id: 'steam', label: 'Steam' },
  ];
  bar.innerHTML = cats.filter((c) => c.enabled !== false).map((c, i) =>
    `<button type="button" class="btn btn-secondary btn-sm hub-tab${i === 0 ? ' active' : ''}" data-cat="${c.id}">${esc(c.label)}</button>`
  ).join('');
  bar.addEventListener('click', (e) => {
    const btn = e.target.closest('.hub-tab');
    if (!btn) return;
    bar.querySelectorAll('.hub-tab').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    activeNewsCat = btn.dataset.cat;
    const filtered = activeNewsCat === 'all' ? allNews : allNews.filter((n) => n.category === activeNewsCat);
    renderNews(filtered);
  });
}

async function loadNews() {
  const el = document.getElementById('hub-news');
  if (el) el.innerHTML = skeletonNews(5);
  try {
    const res = await fetchWithTimeout(apiUrl('news'));
    if (!res.ok) throw new Error();
    allNews = await res.json();
    renderNews(allNews);
    updateGuildStatus();
  } catch {
    if (el) el.innerHTML = '<p class="hub-empty">News konnten nicht geladen werden.</p>';
    updateGuildStatus();
  }
}

function initHub(cfg) {
  if (cfg.hub?.enabled === false) {
    document.getElementById('live')?.remove();
    return;
  }
  buildGameFilters(cfg);
  buildNewsTabs(cfg);
  initClock();
  loadWeather();
  loadGames();
  loadNews();
  setInterval(loadWeather, 600000);
}

window.addEventListener('siteconfig:ready', (e) => initHub(e.detail));
