import { apiUrl, loadSiteConfig } from './config.js';
import { buildNav, escape } from './shared.js?v=20261216r5';
import { initCountdown } from './countdown.js';

function buildPayPalUrl({ amount, itemName, returnParam, cfg, sym }) {
  const email = sym.paypalEmail || cfg.symbiose?.paypalEmail || 'hello@nachtblau-interactive.com';

  const returnUrl = new URL('symbiose.html', window.location.origin);
  returnUrl.searchParams.set('paid', returnParam);

  const cancelUrl = new URL('symbiose.html', window.location.origin);
  cancelUrl.searchParams.set('cancelled', returnParam);

  const params = new URLSearchParams({
    cmd: '_xclick',
    business: email,
    item_name: itemName,
    amount: amount.toFixed(2),
    currency_code: sym.currency || cfg.symbiose?.currency || 'EUR',
    return: returnUrl.toString(),
    cancel_return: cancelUrl.toString(),
    no_note: '1',
    charset: 'utf-8',
  });

  return `https://www.paypal.com/cgi-bin/webscr?${params.toString()}`;
}

function setBookUnlockState(unlocked) {
  const unlockBar = document.getElementById('symbiose-unlock');
  const reader = document.getElementById('symbiose-reader');
  const badge = document.getElementById('symbiose-access-badge');

  if (unlockBar) unlockBar.classList.toggle('hidden', unlocked);
  if (reader) reader.classList.remove('hidden');
  if (reader && !unlocked) reader.classList.add('hidden');
  if (badge) badge.classList.toggle('hidden', !unlocked);
}

function setArtUnlockState(unlocked) {
  const paywall = document.getElementById('symbiose-art-paywall');
  const badge = document.getElementById('symbiose-art-badge');
  const gallery = document.getElementById('symbiose-art-gallery');

  if (paywall) paywall.classList.toggle('hidden', unlocked);
  if (badge) badge.classList.toggle('hidden', !unlocked);
  if (gallery) gallery.classList.toggle('is-unlocked', unlocked);
}

async function unlockProduct(product) {
  const res = await fetch(apiUrl('symbiose-unlock'), {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ product }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Freischaltung fehlgeschlagen');
  return data;
}

async function tryUnlockFromReturn() {
  const params = new URLSearchParams(window.location.search);
  const paid = params.get('paid');
  const cancelled = params.get('cancelled');

  if (cancelled) {
    const statusId = cancelled === 'illustrations' ? 'symbiose-art-status' : 'symbiose-status';
    const status = document.getElementById(statusId);
    if (status) {
      status.textContent = 'Zahlung abgebrochen. Du kannst es jederzeit erneut versuchen.';
      status.className = 'symbiose-status is-error';
    }
    window.history.replaceState({}, '', 'symbiose.html');
    return;
  }

  if (!paid || paid === '1') {
    if (paid === '1') {
      try {
        const data = await unlockProduct('book');
        const status = document.getElementById('symbiose-status');
        if (status) {
          status.textContent = data.message;
          status.className = 'symbiose-status is-success';
        }
      } catch (err) {
        const status = document.getElementById('symbiose-status');
        if (status) {
          status.textContent = err.message;
          status.className = 'symbiose-status is-error';
        }
      }
      window.history.replaceState({}, '', 'symbiose.html');
    }
    return;
  }

  if (paid === 'book' || paid === 'illustrations') {
    const statusId = paid === 'illustrations' ? 'symbiose-art-status' : 'symbiose-status';
    try {
      const data = await unlockProduct(paid);
      const status = document.getElementById(statusId);
      if (status) {
        status.textContent = data.message;
        status.className = 'symbiose-status is-success';
      }
    } catch (err) {
      const status = document.getElementById(statusId);
      if (status) {
        status.textContent = err.message;
        status.className = 'symbiose-status is-error';
      }
    }
    window.history.replaceState({}, '', 'symbiose.html');
  }
}

function renderChapters(chapters) {
  const el = document.getElementById('symbiose-chapters');
  if (!el || !chapters?.length) return;

  el.innerHTML = chapters.map((ch) => `
    <article class="symbiose-chapter reveal" id="symbiose-ch-${ch.id}">
      <header class="symbiose-chapter-head">
        <h2 class="symbiose-chapter-title">${escape(ch.title)}</h2>
      </header>
      <div class="symbiose-chapter-body game-panel symbiose-prose">${ch.content}</div>
    </article>
  `).join('');

  observeReveals(el.querySelectorAll('.reveal'));
}

function renderIllustrations(illus, unlocked) {
  const el = document.getElementById('symbiose-art-gallery');
  if (!el || !illus?.items?.length) return;

  el.innerHTML = illus.items.map((item) => {
    const src = unlocked
      ? `${apiUrl('symbiose-media')}?id=${encodeURIComponent(item.id)}`
      : 'assets/symbiose-cover-card.jpg';
    const lockedClass = unlocked ? '' : ' is-locked';
    return `
      <figure class="media-shot symbiose-art-card reveal${lockedClass}">
        <div class="media-shot-frame symbiose-art-frame">
          <img src="${src}" alt="${escape(item.title)}" width="${item.width || 1400}" height="${item.height || 933}" loading="lazy" decoding="async">
          ${unlocked ? '' : '<span class="symbiose-art-lock" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M17 9h-1V7a4 4 0 0 0-8 0v2H7a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2zm-3 6.7V17h-2v-1.3a1 1 0 0 1 2 0zM13 9h-2V7a1 1 0 0 1 2 0v2z"/></svg></span>'}
        </div>
        <figcaption>${escape(item.title)}${item.caption ? ` · ${escape(item.caption)}` : ''}</figcaption>
      </figure>`;
  }).join('');

  observeReveals(el.querySelectorAll('.reveal'));
}

function observeReveals(nodes) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 }
  );
  nodes.forEach((node) => observer.observe(node));
}

async function loadContent() {
  const previewEl = document.getElementById('symbiose-preview');
  const res = await fetch(apiUrl('symbiose'), { credentials: 'same-origin' });
  const data = await res.json();

  if (previewEl && data.preview) {
    previewEl.innerHTML = data.preview;
  }

  setBookUnlockState(!!data.unlocked);
  if (data.unlocked && data.chapters) {
    renderChapters(data.chapters);
  }

  const illus = data.illustrations || {};
  setArtUnlockState(!!illus.unlocked);
  renderIllustrations(illus, !!illus.unlocked);
}

function initBookPayForm(cfg) {
  const form = document.getElementById('symbiose-pay-form');
  const input = document.getElementById('symbiose-amount');
  const status = document.getElementById('symbiose-status');
  const sym = cfg.symbiose || {};
  const min = sym.minAmount ?? 2;

  if (!form || !input) return;

  input.min = String(min);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const amount = parseFloat(input.value);

    if (!Number.isFinite(amount) || amount < min) {
      if (status) {
        status.textContent = `Bitte mindestens ${min.toFixed(2).replace('.', ',')} € eingeben.`;
        status.className = 'symbiose-status is-error';
      }
      input.focus();
      return;
    }

    if (status) {
      status.textContent = 'Weiterleitung zu PayPal …';
      status.className = 'symbiose-status';
    }

    window.location.href = buildPayPalUrl({
      amount,
      itemName: `${sym.title || 'Symbiose: Der grüne Abgrund'} Band ${sym.band || 1}`,
      returnParam: 'book',
      cfg,
      sym,
    });
  });

  form.querySelectorAll('[data-amount]').forEach((btn) => {
    btn.addEventListener('click', () => {
      input.value = btn.dataset.amount;
    });
  });
}

function initArtPayForm(cfg, illusMeta) {
  const form = document.getElementById('symbiose-art-pay-form');
  const status = document.getElementById('symbiose-art-status');
  const sym = cfg.symbiose || {};
  const amount = illusMeta?.minAmount ?? 2;

  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (status) {
      status.textContent = 'Weiterleitung zu PayPal …';
      status.className = 'symbiose-status';
    }

    window.location.href = buildPayPalUrl({
      amount,
      itemName: illusMeta?.paypalItem || 'Symbiose Band 1 — Illustrationen',
      returnParam: 'illustrations',
      cfg,
      sym: { ...sym, currency: illusMeta?.currency || sym.currency },
    });
  });
}

function applyConfig(cfg) {
  document.querySelectorAll('[data-cfg]').forEach((el) => {
    const path = el.dataset.cfg;
    const val = path.split('.').reduce((o, k) => o?.[k], cfg);
    if (val != null && val !== '') el.textContent = val;
  });

  const minEl = document.getElementById('symbiose-min-label');
  const min = cfg.symbiose?.minAmount ?? 2;
  if (minEl) minEl.textContent = `${min.toFixed(2).replace('.', ',')} €`;
}

function initReveals() {
  observeReveals(document.querySelectorAll('.reveal'));
}

async function init() {
  const cfg = await loadSiteConfig();
  applyConfig(cfg);
  buildNav(cfg, { ctaHref: 'index.html#lumina', ctaLabel: 'Spielen' });
  initCountdown(cfg);

  const res = await fetch(apiUrl('symbiose'), { credentials: 'same-origin' });
  const data = await res.json().catch(() => ({}));
  const illusMeta = data.illustrations?.meta || { minAmount: 2 };

  initBookPayForm(cfg);
  initArtPayForm(cfg, illusMeta);
  initReveals();

  await tryUnlockFromReturn();
  await loadContent();
}

init();
