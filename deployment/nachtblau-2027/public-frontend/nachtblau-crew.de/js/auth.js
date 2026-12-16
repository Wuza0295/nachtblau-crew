import { apiUrl } from './config.js';

let currentUser = null;
const listeners = new Set();

const PLATFORM_LABELS = {
  pc: 'PC', steam: 'Steam', epic: 'Epic', gog: 'GOG', ps: 'PlayStation', xbox: 'Xbox', switch: 'Switch',
};

export function getCurrentUser() {
  return currentUser;
}

export function getDisplayName() {
  return currentUser?.display_name || currentUser?.username || '';
}

export function isLoggedIn() {
  return !!currentUser;
}

export function onAuthChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function notify() {
  listeners.forEach((fn) => fn(currentUser));
  window.dispatchEvent(new CustomEvent('crewauth:change', { detail: currentUser }));
}

function esc(str) {
  const d = document.createElement('div');
  d.textContent = str || '';
  return d.innerHTML;
}

async function apiUser(body) {
  const res = await fetch(apiUrl('user'), {
    method: body ? 'POST' : 'GET',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Anfrage fehlgeschlagen');
  return data;
}

export async function refreshSession() {
  try {
    const data = await apiUser();
    currentUser = data.logged_in ? data.user : null;
  } catch {
    currentUser = null;
  }
  notify();
  return currentUser;
}

function renderNavUser() {
  const el = document.getElementById('nav-user');
  if (!el) return;

  if (currentUser) {
    el.innerHTML = `
      <div class="nav-user-menu">
        <button type="button" class="nav-user-btn" id="nav-user-btn" aria-haspopup="true" aria-expanded="false">
          <span class="nav-user-avatar">${esc(currentUser.avatar_emoji)}</span>
          <span class="nav-user-name">${esc(currentUser.display_name)}</span>
        </button>
        <div class="nav-user-dropdown hidden" id="nav-user-dropdown">
          <button type="button" class="nav-user-item" data-action="profile">🛡️ Mein Profil</button>
          <button type="button" class="nav-user-item" data-action="forum">💬 Crew-Tafel</button>
          <button type="button" class="nav-user-item nav-user-logout" data-action="logout">Abmelden</button>
        </div>
      </div>`;

    const btn = document.getElementById('nav-user-btn');
    const dropdown = document.getElementById('nav-user-dropdown');
    btn?.addEventListener('click', () => {
      const open = dropdown.classList.toggle('hidden');
      btn.setAttribute('aria-expanded', String(!open));
    });
    dropdown?.querySelectorAll('[data-action]').forEach((item) => {
      item.addEventListener('click', () => {
        dropdown.classList.add('hidden');
        btn?.setAttribute('aria-expanded', 'false');
        const action = item.dataset.action;
        if (action === 'profile') openProfileModal();
        if (action === 'forum') document.querySelector('#forum')?.scrollIntoView({ behavior: 'smooth' });
        if (action === 'logout') logout();
      });
    });
  } else {
    el.innerHTML = `<button type="button" class="header-auth-btn" id="auth-open-login">Crew-Zugang</button>`;
    document.getElementById('auth-open-login')?.addEventListener('click', () => openAuthModal('login'));
  }
}

function memberWidgetHtml(loggedIn) {
  if (loggedIn) {
    return `
      <p class="guild-sidebar-title">🛡️ Gilden-Mitglied</p>
      <div class="member-card member-card-logged">
        <span class="member-avatar">${esc(currentUser.avatar_emoji)}</span>
        <div>
          <p class="member-name">${esc(currentUser.display_name)}</p>
          <p class="member-meta">@${esc(currentUser.username)} · ${esc(PLATFORM_LABELS[currentUser.favorite_platform] || 'PC')}</p>
          ${currentUser.bio ? `<p class="member-bio">${esc(currentUser.bio)}</p>` : ''}
        </div>
      </div>
      <button type="button" class="btn btn-secondary btn-full btn-sm member-edit-profile">Gilden-Profil</button>`;
  }
  return `
    <p class="guild-sidebar-title">👥 Gilde beitreten</p>
    <p class="member-hint">Tritt der Gilde bei — Profil erstellen, an der Crew-Tafel mitreden und deinen Rang zeigen.</p>
    <button type="button" class="btn btn-primary btn-full btn-sm member-register">Der Gilde beitreten</button>
    <button type="button" class="btn btn-ghost btn-full btn-sm member-login">Anmelden</button>`;
}

function bindMemberWidget(root) {
  if (!root) return;
  root.querySelector('.member-edit-profile')?.addEventListener('click', openProfileModal);
  root.querySelector('.member-register')?.addEventListener('click', () => openAuthModal('register'));
  root.querySelector('.member-login')?.addEventListener('click', () => openAuthModal('login'));
}

function renderMemberWidget() {
  const html = memberWidgetHtml(!!currentUser);
  const el = document.getElementById('member-widget');
  if (!el) return;
  el.innerHTML = html;
  bindMemberWidget(el);
}

function renderAll() {
  renderNavUser();
  renderMemberWidget();
}

function setAuthTab(tab) {
  const loginForm = document.getElementById('auth-login-form');
  const registerForm = document.getElementById('auth-register-form');
  document.querySelectorAll('.auth-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });
  loginForm?.classList.toggle('hidden', tab !== 'login');
  registerForm?.classList.toggle('hidden', tab !== 'register');
}

function openAuthModal(tab = 'login') {
  const modal = document.getElementById('auth-modal');
  if (!modal) return;
  setAuthTab(tab);
  document.getElementById('auth-error')?.classList.add('hidden');
  modal.showModal();
}

function openProfileModal() {
  if (!currentUser) {
    openAuthModal('login');
    return;
  }
  const modal = document.getElementById('profile-modal');
  if (!modal) return;
  const form = document.getElementById('profile-form');
  if (form) {
    form.display_name.value = currentUser.display_name || '';
    form.bio.value = currentUser.bio || '';
    form.avatar_emoji.value = currentUser.avatar_emoji || '🦉';
    form.favorite_platform.value = currentUser.favorite_platform || 'pc';
  }
  document.getElementById('profile-error')?.classList.add('hidden');
  modal.showModal();
}

export function promptLogin(message) {
  const err = document.getElementById('auth-error');
  if (err && message) {
    err.textContent = message;
    err.classList.remove('hidden');
  }
  openAuthModal('login');
}

export async function logout() {
  try {
    await apiUser({ action: 'logout' });
  } catch { /* ignore */ }
  currentUser = null;
  notify();
  renderAll();
}

function bindAuthModals() {
  document.querySelectorAll('.auth-tab').forEach((btn) => {
    btn.addEventListener('click', () => setAuthTab(btn.dataset.tab));
  });

  document.getElementById('auth-login-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = document.getElementById('auth-error');
    err?.classList.add('hidden');
    const fd = new FormData(e.target);
    try {
      const data = await apiUser({
        action: 'login',
        username: fd.get('username'),
        password: fd.get('password'),
      });
      currentUser = data.user;
      notify();
      renderAll();
      document.getElementById('auth-modal')?.close();
      e.target.reset();
    } catch (ex) {
      if (err) {
        err.textContent = ex.message;
        err.classList.remove('hidden');
      }
    }
  });

  document.getElementById('auth-register-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = document.getElementById('auth-error');
    err?.classList.add('hidden');
    const fd = new FormData(e.target);
    if (fd.get('password') !== fd.get('password_confirm')) {
      if (err) {
        err.textContent = 'Passwörter stimmen nicht überein.';
        err.classList.remove('hidden');
      }
      return;
    }
    try {
      const data = await apiUser({
        action: 'register',
        username: fd.get('username'),
        password: fd.get('password'),
        display_name: fd.get('display_name'),
      });
      currentUser = data.user;
      notify();
      renderAll();
      document.getElementById('auth-modal')?.close();
      e.target.reset();
    } catch (ex) {
      if (err) {
        err.textContent = ex.message;
        err.classList.remove('hidden');
      }
    }
  });

  document.getElementById('profile-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = document.getElementById('profile-error');
    err?.classList.add('hidden');
    const fd = new FormData(e.target);
    try {
      const data = await apiUser({
        action: 'update_profile',
        display_name: fd.get('display_name'),
        bio: fd.get('bio'),
        avatar_emoji: fd.get('avatar_emoji'),
        favorite_platform: fd.get('favorite_platform'),
      });
      currentUser = data.user;
      notify();
      renderAll();
      document.getElementById('profile-modal')?.close();
    } catch (ex) {
      if (err) {
        err.textContent = ex.message;
        err.classList.remove('hidden');
      }
    }
  });

  document.addEventListener('click', (e) => {
    const dropdown = document.getElementById('nav-user-dropdown');
    const btn = document.getElementById('nav-user-btn');
    if (dropdown && btn && !e.target.closest('.nav-user-menu')) {
      dropdown.classList.add('hidden');
      btn.setAttribute('aria-expanded', 'false');
    }
  });
}

export async function initAuth() {
  bindAuthModals();
  await refreshSession();
  renderAll();
}

initAuth();
