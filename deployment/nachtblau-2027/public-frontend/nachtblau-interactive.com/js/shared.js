export function escape(str) {
  const d = document.createElement('div');
  d.textContent = str || '';
  return d.innerHTML;
}

export function logoBrandHtml() {
  return '<span class="logo-brand"><span class="logo-nacht">Nacht</span><span class="logo-blau">Blau</span></span>';
}

export function logoLockupHtml(link = '#home', options = {}) {
  const { showPublisher = true, markSize = 38 } = options;
  const publisher = showPublisher
    ? ' <span class="logo-publisher">Studio &amp; Publisher</span>'
    : '';
  return `<a href="${escape(link)}" class="logo" aria-label="NachtBlau Interactive">
    <img src="assets/logo-mark.svg" alt="" class="logo-mark" width="${markSize}" height="${markSize}">
    <span class="logo-lockup">
      ${logoBrandHtml()}
      <span class="logo-role">Interactive${publisher}</span>
    </span>
  </a>`;
}

export function buildNav(cfg, options = {}) {
  const nav = document.getElementById('nav-links');
  const footer = document.getElementById('footer-links');
  const { ctaHref = '#play', ctaLabel } = options;
  const cta = ctaLabel || cfg.hero?.navCta || 'Alpha';

  if (nav) {
    const items = (cfg.navigation || []).filter((n) => n.enabled && n.id !== 'nightscope');
    nav.innerHTML = items.map((n) => {
      const href = n.href || `#${n.id}`;
      return `<li><a href="${escape(href)}">${escape(n.label)}</a></li>`;
    }).join('') + `<li><a href="/projekte/">Projekte</a></li><li><a href="${escape(ctaHref)}" class="btn btn-play btn-sm nav-cta">${escape(cta)}</a></li>`;
  }

  if (footer) {
    let links = (cfg.navigation || []).filter((n) => n.enabled && n.id !== 'home' && n.id !== 'nightscope').map((n) => {
      const href = n.href || `index.html#${n.id}`;
      return `<a href="${escape(href)}">${escape(n.label)}</a>`;
    }).join('');
    links += `<a href="/projekte/">Projekte</a>`;
    links += `<a href="impressum.html">Impressum</a>`;
    if (cfg.footer?.showAdminLink) links += `<a href="admin/">Admin</a>`;
    footer.innerHTML = links;
  }
}

export function releaseBarHtml(ctaHref = '#lumina') {
  return `<aside class="release-bar" id="release-bar" aria-label="Lumina Release Countdown">
    <div class="container release-bar-inner">
      <div class="release-bar-meta">
        <span class="release-bar-title">Lumina: Infinite Frontier</span>
        <span class="release-bar-date">Release · 01. Januar 2027</span>
      </div>
      <div class="countdown" id="countdown" role="timer" aria-live="polite">
        <div class="countdown-seg"><span class="countdown-val" data-unit="days">000</span><span class="countdown-lbl">Tage</span></div>
        <div class="countdown-seg"><span class="countdown-val" data-unit="hours">00</span><span class="countdown-lbl">Std</span></div>
        <div class="countdown-seg"><span class="countdown-val" data-unit="minutes">00</span><span class="countdown-lbl">Min</span></div>
        <div class="countdown-seg"><span class="countdown-val" data-unit="seconds">00</span><span class="countdown-lbl">Sek</span></div>
      </div>
      <p class="release-bar-released hidden">Release ist live</p>
      <a href="${escape(ctaHref)}" class="release-bar-link">Vorschau</a>
    </div>
  </aside>`;
}
