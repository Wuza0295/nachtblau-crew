import { loadSiteConfig } from './config.js';

function pad(n, digits = 2) {
  return String(n).padStart(digits, '0');
}

function resolveLink(link) {
  if (!link || !link.startsWith('#')) return link || '#lumina';
  const onHome = !location.pathname || location.pathname.endsWith('/') ||
    location.pathname.endsWith('index.html');
  return onHome ? link : `index.html${link}`;
}

function getRemaining(target) {
  const end = new Date(target).getTime();
  const diff = Math.max(0, end - Date.now());
  return {
    done: diff === 0,
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff % 86400000) / 3600000),
    minutes: Math.floor((diff % 3600000) / 60000),
    seconds: Math.floor((diff % 60000) / 1000),
  };
}

let countdownTimer = null;

export function initCountdown(cfg) {
  if (countdownTimer) {
    clearInterval(countdownTimer);
    countdownTimer = null;
  }

  const cd = cfg?.countdown;
  const bar = document.getElementById('release-bar');
  if (!bar) return null;

  if (!cd?.enabled) {
    bar.classList.add('hidden');
    return null;
  }

  bar.classList.remove('hidden');

  const title = bar.querySelector('.release-bar-title');
  const dateLabel = bar.querySelector('.release-bar-date');
  const kicker = bar.querySelector('.release-bar-kicker') || bar.querySelector('.release-bar-badge');
  const cta = bar.querySelector('.release-bar-link') || bar.querySelector('.release-bar-cta');
  const countdownEl = document.getElementById('countdown');
  const releasedEl = bar.querySelector('.release-bar-released');

  if (title && cd.title) title.textContent = cd.title;
  if (kicker && cd.badge) kicker.textContent = cd.badge;
  if (dateLabel && cd.dateLabel) dateLabel.textContent = cd.dateLabel;
  if (cta) {
    cta.href = resolveLink(cd.link);
    if (cd.linkText) cta.textContent = cd.linkText;
  }

  const units = {
    days: countdownEl?.querySelector('[data-unit="days"]'),
    hours: countdownEl?.querySelector('[data-unit="hours"]'),
    minutes: countdownEl?.querySelector('[data-unit="minutes"]'),
    seconds: countdownEl?.querySelector('[data-unit="seconds"]'),
  };

  function tick() {
    const r = getRemaining(cd.target);
    if (r.done) {
      countdownEl?.classList.add('hidden');
      if (releasedEl) {
        releasedEl.classList.remove('hidden');
        releasedEl.textContent = cd.releasedText || 'Release ist live';
      }
      return true;
    }
    if (units.days) units.days.textContent = pad(r.days, 3);
    if (units.hours) units.hours.textContent = pad(r.hours);
    if (units.minutes) units.minutes.textContent = pad(r.minutes);
    if (units.seconds) units.seconds.textContent = pad(r.seconds);
    return false;
  }

  if (tick()) return null;

  countdownTimer = setInterval(() => {
    if (tick()) {
      clearInterval(countdownTimer);
      countdownTimer = null;
    }
  }, 1000);

  return () => {
    if (countdownTimer) clearInterval(countdownTimer);
    countdownTimer = null;
  };
}

if (document.body.classList.contains('legal-page')) {
  loadSiteConfig().then(initCountdown);
}
