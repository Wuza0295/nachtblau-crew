import { projects } from './project-catalog.js?v=20261217launcher';
import { loadSiteConfig } from './config.js';
import { buildNav, escape } from './shared.js?v=20261216r5';
import { initCountdown } from './countdown.js';
import { initRatings } from './ratings.js';

function get(obj, path) {
  return path.split('.').reduce((o, k) => o?.[k], obj);
}

function setText(el, value) {
  if (value != null && value !== '') el.textContent = value;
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

function buildGameVideo(gameKey, cfg, ids) {
  const videoCfg = cfg[gameKey]?.video;
  const wrap = document.getElementById(ids.wrap);
  const container = document.getElementById(ids.container);
  const caption = document.getElementById(ids.caption);
  if (!wrap || !container || !videoCfg?.enabled) {
    if (wrap) wrap.style.display = 'none';
    return;
  }

  if (caption && videoCfg.title) caption.textContent = videoCfg.title;

  if (videoCfg.youtubeId) {
    container.innerHTML = `
      <iframe
        class="lumina-video-embed"
        src="https://www.youtube-nocookie.com/embed/${escapeAttr(videoCfg.youtubeId)}?rel=0"
        title="${escapeAttr(videoCfg.title || 'Gameplay')}"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowfullscreen
        loading="lazy">
      </iframe>`;
    return;
  }

  if (videoCfg.type === 'embed' && videoCfg.src) {
    const iframe = document.getElementById(ids.iframe);
    if (iframe) {
      iframe.title = videoCfg.title || cfg[gameKey]?.title || 'Spiel';
      iframe.setAttribute('allow', 'fullscreen; pointer-lock; gamepad');
    }
  }
}

function buildGame(gameKey, cfg, ids) {
  const game = cfg[gameKey];
  if (!game) return;

  const statusEl = document.getElementById(ids.status);
  if (statusEl && game.status) statusEl.textContent = gameKey === 'lumina' ? 'Alpha v0.5 · Browser' : game.status;

  buildGameVideo(gameKey, cfg, ids.video);

  const features = document.getElementById(ids.features);
  if (features && game.features) {
    features.innerHTML = game.features.map((f, i) => `
      <article class="game-feature">
        <span class="game-feature-num">0${i + 1}</span>
        <strong>${escape(f.title)}</strong>
        <p>${escape(f.text)}</p>
      </article>
    `).join('');
  }

  const platformsBar = document.getElementById(ids.platformsBar);
  if (platformsBar && game.platforms) {
    const list = platformsBar.querySelector('[class*="platforms-bar-list"]') || platformsBar;
    if (list.id !== platformsBar.id || list.classList.contains('platforms-bar-list')) {
      list.innerHTML = buildPlatformBadges(game.platforms, 'platform-badge-lg');
    }
  }

  const platformsBarList = document.getElementById(ids.platformsBarList);
  if (platformsBarList && game.platforms) {
    platformsBarList.innerHTML = buildPlatformBadges(game.platforms, 'platform-badge-lg');
  }

  const platforms = document.getElementById(ids.platforms);
  if (platforms && game.platforms) {
    platforms.innerHTML = buildPlatformBadges(game.platforms);
  }

  const gallery = document.getElementById(ids.gallery);
  if (gallery && game.screenshots?.length) {
    gallery.innerHTML = game.screenshots.map((s) => `
      <figure class="media-shot">
        <div class="media-shot-frame">
          <img src="${escapeAttr(s.src)}" alt="${escapeAttr(s.caption)}" loading="lazy" width="320" height="180">
        </div>
        <figcaption>${escape(s.caption)}</figcaption>
      </figure>
    `).join('');
  }

  const listItems = game.planets || game.missions;
  const listEl = document.getElementById(ids.list);
  if (listEl && listItems) {
    listEl.innerHTML = listItems.map((p) => `
      <div class="planet-card">
        <span class="planet-card-dot" aria-hidden="true"></span>
        <div>
          <strong>${escape(p.name)}</strong>
          <span>${escape(p.desc)}</span>
        </div>
      </div>
    `).join('');
  }

  const demo = document.getElementById(ids.demo);
  if (demo && game.demoUrl) demo.href = game.demoUrl;
}

const PLATFORM_ICONS = {
  Browser: '⌁',
  Linux: '◎',
  Windows: '⊞',
  'itch.io': '◉',
};

function buildPlatformBadges(platforms, extraClass = '') {
  return platforms.map((p) => `
    <span class="platform-badge${extraClass ? ` ${extraClass}` : ''}">
      <span class="platform-badge-icon" aria-hidden="true">${PLATFORM_ICONS[p] || '◇'}</span>
      ${escape(p)}
    </span>
  `).join('');
}

function buildHeroStats(cfg) {
  const el = document.getElementById('hero-stats');
  const stats = cfg.hero?.stats;
  if (!el || !stats) return;
  el.innerHTML = stats.map((s) => `
    <li>
      <span class="hero-fact-val">${escape(s.value)}</span>
      <span class="hero-fact-lbl">${escape(s.label)}</span>
    </li>
  `).join('');
}

function escapeAttr(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

const LUMINA_IDS = {
  status: 'hero-status-pill',
  features: 'lumina-features',
  platformsBar: 'lumina-platforms-bar',
  platformsBarList: 'lumina-platforms-bar',
  platforms: 'lumina-platforms',
  gallery: 'media-gallery',
  list: 'lumina-planets',
  demo: 'lumina-demo',
  video: {
    wrap: 'lumina-video-wrap',
    container: 'lumina-video-container',
    caption: 'video-caption',
    iframe: 'lumina-embed',
  },
};

const NIGHTSCOPE_IDS = {
  status: 'nightscope-status-pill',
  features: 'nightscope-features',
  platformsBar: 'nightscope-platforms-bar',
  platformsBarList: 'nightscope-platforms-bar-list',
  platforms: 'nightscope-platforms',
  gallery: null,
  list: 'nightscope-missions',
  demo: 'nightscope-demo',
  video: {
    wrap: 'nightscope-video-wrap',
    container: 'nightscope-video-container',
    caption: 'nightscope-video-caption',
    iframe: 'nightscope-embed',
  },
};

function buildLumina(cfg) {
  buildGame('lumina', cfg, LUMINA_IDS);
}

function buildNightscope(cfg) {
  buildGame('nightscope', cfg, NIGHTSCOPE_IDS);
}

function buildVision(cfg) {
  const grid = document.getElementById('vision-pillars');
  const pillars = cfg.vision?.pillars;
  if (!grid || !pillars) return;

  grid.innerHTML = `<h3>Philosophie</h3><div class="info-list">${pillars.map((p) => `
    <article class="studio-item">
      <strong>${escape(p.title)}</strong>
      <p>${escape(p.text)}</p>
    </article>
  `).join('')}</div>`;
}

function buildProjects() {
  const grid = document.getElementById('project-grid');
  if (!grid) return;
  grid.innerHTML = projects.filter(p => p.status === 'aktiv').map(p => `
    <article class="pipeline-item is-active">
      <div class="pipeline-item-head"><span class="pipeline-status is-live">Aktiv</span><span class="pipeline-tag">${escape(p.category)}</span></div>
      <strong><a href="/projekte/${escape(p.slug)}">${escape(p.name)}</a></strong>
      <p>${escape(p.development)}</p>
    </article>
  `).join('');
}

function buildDevlog(cfg) {
  const timeline = document.getElementById('devlog-timeline');
  const entries = cfg.updates?.entries;
  if (!timeline || !entries) return;

  timeline.innerHTML = entries.map((e, i) => `
    <article class="patch-note">
      <header class="patch-note-head">
        <span class="patch-tag">PATCH ${String(entries.length - i).padStart(2, '0')}</span>
        <time>${escape(e.date)}</time>
      </header>
      <h3 class="patch-note-title">${escape(e.title)}</h3>
      <p class="patch-note-body">${escape(e.text)}</p>
    </article>
  `).join('');
}

function buildContact(cfg) {
  const social = document.getElementById('contact-social');
  const email = document.getElementById('contact-email');
  if (email && cfg.contact?.email) {
    email.href = `mailto:${cfg.contact.email}`;
    email.textContent = cfg.contact.email;
  }
  if (social && cfg.contact?.social) {
    social.innerHTML = cfg.contact.social
      .filter((s) => s.enabled)
      .map((s) => `<a href="${escape(s.url)}" class="social-link" target="_blank" rel="noopener">${escape(s.label)}</a>`)
      .join('');
  }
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
    if (meta && !cfg.site.description.includes('Lumina & NightScope')) meta.content = cfg.site.description;
  }

  applyTheme(cfg.theme);
  buildNav(cfg);
  initCountdown(cfg);
  buildHeroStats(cfg);
  buildLumina(cfg);
  buildNightscope(cfg);
  buildVision(cfg);
  buildProjects(cfg);
  buildDevlog(cfg);
  buildContact(cfg);
  applyMaintenance(cfg);
  await initRatings();

  window.dispatchEvent(new CustomEvent('siteconfig:ready', { detail: cfg }));
}

init();
