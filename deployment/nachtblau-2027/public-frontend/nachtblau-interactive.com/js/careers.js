import { apiUrl, loadSiteConfig } from './config.js';
import { buildNav, escape } from './shared.js?v=20261216r5';
import { initCountdown } from './countdown.js';

function applyConfig(cfg) {
  document.querySelectorAll('[data-cfg]').forEach((el) => {
    const path = el.dataset.cfg;
    const val = path.split('.').reduce((o, k) => o?.[k], cfg);
    if (val != null && val !== '') el.textContent = val;
  });
}

function selectPosition(title, cards, select) {
  if (!title || !select) return;
  select.value = title;
  cards.forEach((card) => {
    card.classList.toggle('is-selected', card.dataset.position === title);
  });
}

function buildPositions(cfg) {
  const list = document.getElementById('positions-list');
  const select = document.getElementById('position-select');
  const positions = cfg.careers?.positions || [];
  if (!list || !select) return;

  list.innerHTML = positions.map((p) => `
    <button type="button" class="role-card" data-position="${escape(p.title)}">
      <strong>${escape(p.title)}</strong>
      <p>${escape(p.description)}</p>
    </button>
  `).join('');

  const options = positions.map((p) =>
    `<option value="${escape(p.title)}">${escape(p.title)}</option>`
  ).join('');
  select.innerHTML = '<option value="">Bitte wählen …</option>' + options;

  const cards = [...list.querySelectorAll('.role-card')];
  cards.forEach((card) => {
    card.addEventListener('click', () => {
      selectPosition(card.dataset.position, cards, select);
      document.getElementById('bewerbung')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  select.addEventListener('change', () => {
    selectPosition(select.value, cards, select);
  });

  const params = new URLSearchParams(window.location.search);
  const preset = params.get('rolle') || params.get('position');
  if (preset) selectPosition(preset, cards, select);
}

async function handleSubmit(e) {
  e.preventDefault();
  const form = e.target;
  const status = document.getElementById('form-status');
  const btn = document.getElementById('apply-submit');

  const fd = new FormData(form);
  const payload = {
    name: fd.get('name')?.toString().trim(),
    email: fd.get('email')?.toString().trim(),
    position: fd.get('position')?.toString().trim(),
    portfolio: fd.get('portfolio')?.toString().trim(),
    availability: fd.get('availability')?.toString().trim(),
    message: fd.get('message')?.toString().trim(),
    privacy: fd.get('privacy') === '1',
    website: fd.get('website')?.toString().trim(),
  };

  if (!payload.name || !payload.email || !payload.position || !payload.message || !payload.privacy) {
    status.textContent = 'Bitte fülle alle Pflichtfelder aus.';
    status.className = 'form-feedback is-error';
    return;
  }

  btn.disabled = true;
  status.textContent = 'Wird gesendet …';
  status.className = 'form-feedback is-loading';

  try {
    const res = await fetch(apiUrl('apply'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(data.error || 'Senden fehlgeschlagen');
    }

    status.textContent = data.message || 'Bewerbung erfolgreich gesendet. Wir melden uns bei dir.';
    status.className = 'form-feedback is-success';
    form.reset();
    document.querySelectorAll('.role-card').forEach((c) => c.classList.remove('is-selected'));
  } catch (err) {
    status.textContent = err.message || 'Ein Fehler ist aufgetreten.';
    status.className = 'form-feedback is-error';
  } finally {
    btn.disabled = false;
  }
}

function initReveals() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );
  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
}

async function init() {
  const cfg = await loadSiteConfig();
  applyConfig(cfg);
  buildNav(cfg, { ctaHref: 'index.html#play' });
  initCountdown(cfg);
  buildPositions(cfg);
  initReveals();
  document.getElementById('apply-form')?.addEventListener('submit', handleSubmit);
}

init();
