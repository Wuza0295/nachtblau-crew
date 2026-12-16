const STORAGE_KEY = 'nb-theme';

export function getColorMode() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === 'light' || stored === 'dark') return stored;
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

export function applyColorMode(mode) {
  const root = document.documentElement;
  root.setAttribute('data-theme', mode);

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = mode === 'light' ? '#f4f8ff' : '#030a16';

  const isLight = mode === 'light';
  document.querySelectorAll('#theme-toggle, #theme-fab').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(isLight));
    btn.setAttribute('aria-label', isLight ? 'Dunkelmodus aktivieren' : 'Hellmodus aktivieren');
    btn.dataset.mode = mode;
  });

  window.dispatchEvent(new CustomEvent('colormode:change', { detail: mode }));
}

export function toggleColorMode() {
  const next = getColorMode() === 'light' ? 'dark' : 'light';
  localStorage.setItem(STORAGE_KEY, next);
  applyColorMode(next);
  return next;
}

function initThemeToggle() {
  applyColorMode(getColorMode());

  document.getElementById('theme-toggle')?.addEventListener('click', toggleColorMode);
  document.getElementById('theme-fab')?.addEventListener('click', toggleColorMode);

  window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', (e) => {
    if (!localStorage.getItem(STORAGE_KEY)) {
      applyColorMode(e.matches ? 'light' : 'dark');
    }
  });
}

initThemeToggle();
