const VISITOR_KEY = 'nb-rating-visitor';
const API = 'api/ratings.php';

function getVisitorId() {
  let id = localStorage.getItem(VISITOR_KEY);
  if (!id) {
    id = (crypto.randomUUID && crypto.randomUUID()) || `v${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(VISITOR_KEY, id);
  }
  return id;
}

function starSvg(filled) {
  return `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 22 12 18.77 5.82 22 7 14.14l-5-4.87 6.91-1.01z" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.5"/></svg>`;
}

function renderStars(average, max = 5) {
  const rounded = Math.round(average * 2) / 2;
  let html = '';
  for (let i = 1; i <= max; i++) {
    const filled = i <= Math.floor(rounded) || (i === Math.ceil(rounded) && rounded % 1 !== 0);
    html += `<span class="game-rating-star${filled ? ' is-filled' : ''}">${starSvg(filled)}</span>`;
  }
  return html;
}

function formatCount(count) {
  if (count === 0) return 'Noch keine Bewertungen';
  if (count === 1) return '1 Bewertung';
  return `${count} Bewertungen`;
}

function formatAverage(avg, count) {
  if (!count) return '—';
  return avg.toFixed(1).replace('.0', '');
}

async function fetchAllRatings() {
  const visitorId = getVisitorId();
  const res = await fetch(`${API}?visitorId=${encodeURIComponent(visitorId)}`);
  if (!res.ok) throw new Error('Ratings laden fehlgeschlagen');
  return res.json();
}

async function submitRating(game, rating) {
  const res = await fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ game, rating, visitorId: getVisitorId() }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Bewertung fehlgeschlagen');
  return data;
}

function applySummary(el, data, { interactive = true } = {}) {
  const avgEl = el.querySelector('.game-rating-avg');
  const starsEl = el.querySelector('.game-rating-stars-display');
  const countEl = el.querySelector('.game-rating-count');
  const inputStars = el.querySelectorAll('.game-rating-input .game-rating-star-btn');
  const msgEl = el.querySelector('.game-rating-msg');

  if (avgEl) avgEl.textContent = formatAverage(data.average, data.count);
  if (starsEl) starsEl.innerHTML = renderStars(data.average || 0);
  if (countEl) {
    countEl.textContent = el.classList.contains('game-rating-mini')
      ? (data.count ? String(data.count) : '0')
      : formatCount(data.count);
  }

  if (interactive && inputStars.length) {
    inputStars.forEach((btn) => {
      const val = Number(btn.dataset.value);
      btn.classList.toggle('is-active', data.userRating != null && val <= data.userRating);
      btn.setAttribute('aria-pressed', String(data.userRating === val));
    });
    if (msgEl) {
      msgEl.textContent = data.userRating
        ? `Deine Bewertung: ${data.userRating} Stern${data.userRating === 1 ? '' : 'e'}`
        : 'Tippe auf einen Stern — eine Bewertung pro Spiel.';
      msgEl.classList.remove('is-error', 'is-success');
      if (data.userRating) msgEl.classList.add('is-success');
    }
  }
}

function buildInteractiveWidget(game) {
  const stars = [1, 2, 3, 4, 5].map((n) => `
    <button type="button" class="game-rating-star-btn" data-value="${n}" aria-label="${n} von 5 Sternen" aria-pressed="false">
      ${starSvg(false)}
    </button>
  `).join('');

  return `
    <div class="game-rating-summary">
      <span class="game-rating-avg" aria-hidden="true">—</span>
      <div class="game-rating-stars-display" aria-hidden="true"></div>
      <span class="game-rating-count">Noch keine Bewertungen</span>
    </div>
    <div class="game-rating-input">
      <span class="game-rating-label">Alpha bewerten</span>
      <div class="game-rating-stars-input" role="group" aria-label="Sternebewertung">${stars}</div>
      <p class="game-rating-msg"></p>
    </div>
  `;
}

function buildMiniWidget() {
  return `
    <span class="game-rating-avg">—</span>
    <span class="game-rating-stars-display" aria-hidden="true"></span>
    <span class="game-rating-count">0</span>
  `;
}

function initInteractiveWidget(root, dataByGame) {
  const game = root.dataset.game;
  if (!game) return;

  root.innerHTML = buildInteractiveWidget(game);
  const data = dataByGame[game];
  if (data) applySummary(root, data);

  root.querySelectorAll('.game-rating-star-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const rating = Number(btn.dataset.value);
      const msgEl = root.querySelector('.game-rating-msg');
      btn.disabled = true;
      try {
        const result = await submitRating(game, rating);
        dataByGame[game] = { ...result, userRating: rating };
        applySummary(root, dataByGame[game]);
        document.querySelectorAll(`.game-rating-mini[data-game="${game}"]`).forEach((mini) => {
          applySummary(mini, dataByGame[game], { interactive: false });
        });
        if (msgEl) {
          msgEl.textContent = 'Danke für dein Feedback!';
          msgEl.classList.add('is-success');
        }
      } catch (err) {
        if (msgEl) {
          msgEl.textContent = err.message;
          msgEl.classList.add('is-error');
        }
      } finally {
        btn.disabled = false;
      }
    });
  });
}

function initMiniWidget(root, dataByGame) {
  const game = root.dataset.game;
  if (!game) return;
  root.innerHTML = buildMiniWidget();
  const data = dataByGame[game];
  if (data) applySummary(root, data, { interactive: false });
}

export async function initRatings() {
  const widgets = [...document.querySelectorAll('.game-rating')];
  const minis = [...document.querySelectorAll('.game-rating-mini')];
  if (!widgets.length && !minis.length) return;

  const targets = [...widgets, ...minis];
  const run = async () => {
    try {
      const dataByGame = await fetchAllRatings();
      widgets.forEach((root) => initInteractiveWidget(root, dataByGame));
      minis.forEach((root) => initMiniWidget(root, dataByGame));
    } catch {
      widgets.forEach((root) => {
        root.innerHTML = '<p class="game-rating-msg is-error">Bewertungen gerade nicht verfügbar.</p>';
      });
    }
  };

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries, obs) => {
      if (entries.some((e) => e.isIntersecting)) {
        obs.disconnect();
        run();
      }
    }, { rootMargin: '200px' });
    targets.forEach((el) => io.observe(el));
    return;
  }

  if ('requestIdleCallback' in window) {
    requestIdleCallback(() => run(), { timeout: 2500 });
  } else {
    setTimeout(run, 200);
  }
}
