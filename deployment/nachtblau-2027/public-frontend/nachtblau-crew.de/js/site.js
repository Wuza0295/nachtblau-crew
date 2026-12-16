import { loadSiteConfig } from './config.js';

function get(obj, path) {
  return path.split('.').reduce((o, k) => o?.[k], obj);
}

function setText(el, value) {
  if (value != null && value !== '') el.textContent = value;
}

function escape(str) {
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}

function applyTheme(theme) {
  if (!theme) return;
  const root = document.documentElement;
  if (theme.accent) root.style.setProperty('--accent', theme.accent);
  if (theme.accentGlow) root.style.setProperty('--accent-glow', theme.accentGlow);
  const isLight = root.getAttribute('data-theme') === 'light';
  if (!isLight) {
    if (theme.bgDeep) root.style.setProperty('--bg-deep', theme.bgDeep);
    if (theme.bgMain) root.style.setProperty('--bg-main', theme.bgMain);
    if (theme.bgCard) root.style.setProperty('--bg-card', theme.bgCard);
  }
}

window.addEventListener('colormode:change', () => {
  const root = document.documentElement;
  if (root.getAttribute('data-theme') === 'light') {
    root.style.removeProperty('--bg-deep');
    root.style.removeProperty('--bg-main');
    root.style.removeProperty('--bg-card');
  }
  const cfg = window.__siteConfig;
  if (cfg?.theme) applyTheme(cfg.theme);
});

function buildNav(cfg) {
  const nav = document.getElementById('nav-links');
  const footer = document.getElementById('footer-links');
  if (!nav) return;

  const items = (cfg.navigation || []).filter((n) => n.enabled);
  nav.innerHTML = items.map((n) =>
    `<li><a href="#${n.id}" class="fusion-menu-link"><span class="fusion-menu-icon">${NAV_ICONS[n.id] || '◆'}</span>${escape(n.label)}</a></li>`
  ).join('');

  if (footer) {
    let links = items.filter((n) => n.id !== 'home').map((n) =>
      `<a href="#${n.id}" class="footer-link">${escape(n.label)}</a>`
    ).join('');
    if (cfg.footer?.showAdminLink) {
      links += `<a href="admin/" class="footer-link">Admin</a>`;
    }
    footer.innerHTML = links;
  }

  const footerTag = document.querySelector('[data-cfg="footer.tagline"]');
  if (footerTag && cfg.footer?.tagline) setText(footerTag, cfg.footer.tagline);
}

const NAV_ICONS = { home: '🏠', live: '⚔️', forum: '💬' };

function buildHeroStats(cfg) {
  if (!cfg.hero?.stats?.length) return;
  const html = cfg.hero.stats.map((s) => `
    <div class="hero-stat glass-stat guild-shield">
      <span class="hero-stat-num">${escape(s.value)}</span>
      <span class="hero-stat-label">${escape(s.label)}</span>
    </div>
  `).join('');
  const side = document.getElementById('hero-stats-side');
  const banner = document.getElementById('hero-stats-banner');
  if (side) side.innerHTML = html;
  if (banner) banner.innerHTML = html;
}

function buildFilterBar(containerId, items, btnClass, dataAttr) {
  const el = document.getElementById(containerId);
  if (!el || !items?.length) return;
  el.innerHTML = items.filter((f) => f.enabled !== false).map((f, i) =>
    `<button type="button" class="${btnClass}${i === 0 ? ' active' : ''}" ${dataAttr}="${f.id}">${escape(f.label)}</button>`
  ).join('');
}

function buildForumCategories(cfg) {
  const el = document.getElementById('forum-categories');
  const select = document.getElementById('modal-category-select');
  const cats = (cfg.forum?.categories || []).filter((c) => c.id !== 'all');
  if (el) {
    const all = [{ id: 'all', label: 'Alle' }, ...(cfg.forum?.categories || []).filter((c) => c.id !== 'all')];
    el.innerHTML = all.map((c, i) =>
      `<button type="button" class="cat-btn${i === 0 ? ' active' : ''}" data-cat="${c.id}">${escape(c.label)}</button>`
    ).join('');
  }
  if (select) {
    select.innerHTML = cats.map((c) =>
      `<option value="${c.id}">${escape(c.label)}</option>`
    ).join('');
  }
}

function hideSection(sectionId) {
  const el = document.getElementById(sectionId);
  if (el) el.remove();
}

function applyMaintenance(cfg) {
  const m = cfg.maintenance;
  if (!m?.enabled) return;
  const overlay = document.getElementById('maintenance-overlay');
  const main = document.getElementById('main-content');
  if (overlay) {
    overlay.classList.remove('hidden');
    setText(document.getElementById('maint-title'), m.title);
    setText(document.getElementById('maint-msg'), m.message);
  }
  if (main) main.style.display = 'none';
}

async function init() {
  const cfg = await loadSiteConfig();
  window.__siteConfig = cfg;

  document.querySelectorAll('[data-cfg]').forEach((el) => {
    const val = get(cfg, el.dataset.cfg);
    if (val != null) {
      if (el.tagName === 'A' && el.classList.contains('btn')) {
        el.textContent = val;
      } else if (el.tagName === 'BUTTON') {
        el.textContent = val;
      } else {
        setText(el, val);
      }
    }
  });

  if (cfg.site?.title) document.title = cfg.site.title;
  if (cfg.site?.description) {
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.content = cfg.site.description;
  }

  applyTheme(cfg.theme);
  buildNav(cfg);
  buildHeroStats(cfg);
  buildForumCategories(cfg);

  if (cfg.hub?.enabled === false) hideSection('live');
  if (cfg.sections?.forum?.enabled === false) hideSection('forum');

  applyMaintenance(cfg);

  window.dispatchEvent(new CustomEvent('siteconfig:ready', { detail: cfg }));
}

init();
