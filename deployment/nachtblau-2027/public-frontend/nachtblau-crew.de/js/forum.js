import { getCurrentUser, getDisplayName, isLoggedIn, promptLogin, onAuthChange } from './auth.js';

const STORAGE_KEY = 'nachtblau-forum-v2';
const OFFICIAL_IDS = ['welcome', 'interactive-status'];

const threadList = document.getElementById('thread-list');
const threadDetail = document.getElementById('thread-detail');
const newThreadBtn = document.getElementById('new-thread-btn');
const modal = document.getElementById('new-thread-modal');
const form = document.getElementById('new-thread-form');
const cancelBtn = document.getElementById('cancel-thread');

let threads = [];
let activeCat = 'all';
let activeThreadId = null;
let catLabels = {};
let forumEnabled = true;

const OFFICIAL_THREADS = [
  {
    id: 'welcome',
    official: true,
    pinned: true,
    title: 'Willkommen in der NachtBlau-Gilde! 🛡️',
    category: 'general',
    author: 'Gildenmeister',
    createdAt: '2026-01-15T12:00:00.000Z',
    posts: [{
      id: 'p-welcome',
      author: 'Gildenmeister',
      content: 'Herzlich willkommen, Crew-Mitglied! Pinnt eure Quests, Loot-Funde und Tipps an die Tafel. Erstellt euer Profil über „Registrieren“ — dann könnt ihr direkt mitdiskutieren. Die Eule wacht — die Gilde spielt zusammen. 🦉',
      createdAt: '2026-01-15T12:00:00.000Z',
    }],
  },
  {
    id: 'interactive-status',
    official: true,
    pinned: true,
    title: 'Status: NachtBlau Interactive & Lumina 🌙',
    category: 'general',
    author: 'NachtBlau Team',
    createdAt: '2026-03-01T10:00:00.000Z',
    posts: [{
      id: 'p-interactive',
      author: 'NachtBlau Team',
      content: 'Hier auf der Crew-Seite geht es um die Gaming-Gilde: Gratis-Loot, Gilden-Intel, Deals und die Crew-Tafel.\n\nNachtBlau Interactive (Lumina: Infinite Frontier) ist ein separates, unabhängiges Projekt — Updates dazu werden hier nur verlinkt, wenn es Neuigkeiten gibt.\n\nDie Eule wacht — die Gilde spielt zusammen. 🦉⚔️',
      createdAt: '2026-03-01T10:00:00.000Z',
    }],
  },
];

function loadThreads() {
  const officials = OFFICIAL_THREADS.map((t) => ({ ...t }));
  let userThreads = [];

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      userThreads = JSON.parse(raw).filter((t) => !OFFICIAL_IDS.includes(t.id) && !t.official);
      return mergeAndSave(officials, userThreads);
    }
  } catch { /* ignore */ }

  try {
    const oldRaw = localStorage.getItem('nachtblau-forum');
    if (oldRaw) {
      const old = JSON.parse(oldRaw);
      const removed = ['welcome', 'steam-sale', 'free-games', 'interactive-status'];
      userThreads = old.filter((t) => !removed.includes(t.id) && !t.official);
      return mergeAndSave(officials, userThreads);
    }
  } catch { /* ignore */ }

  return mergeAndSave(officials, userThreads);
}

function mergeAndSave(officials, userThreads) {
  const merged = [...officials, ...userThreads];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
  return merged;
}

function saveThreads() {
  const userThreads = threads.filter((t) => !OFFICIAL_IDS.includes(t.id) && !t.official);
  const officials = threads.filter((t) => OFFICIAL_IDS.includes(t.id) || t.official);
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...officials, ...userThreads]));
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function escapeHtml(str) {
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}

function formatDate(iso) {
  return new Date(iso).toLocaleString('de-DE', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

function formatContent(text) {
  return escapeHtml(text).replace(/\n/g, '<br>');
}

function getFiltered() {
  const list = activeCat === 'all' ? threads : threads.filter((t) => t.category === activeCat);
  return [...list].sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (b.pinned && !a.pinned) return 1;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });
}

function renderList() {
  if (!forumEnabled || !threadList) return;
  activeThreadId = null;
  threadDetail?.classList.add('hidden');
  threadList.classList.remove('hidden');
  const filtered = getFiltered();

  if (!filtered.length) {
    threadList.innerHTML = '<div class="empty-state" style="margin:1rem"><h3>Keine Themen</h3><p>Erstelle das erste Thema in dieser Kategorie!</p></div>';
    return;
  }

  threadList.innerHTML = filtered.map((t) => `
    <div class="thread-item${t.pinned ? ' thread-pinned' : ''}" data-id="${t.id}">
      <div>
        <h4>${t.pinned ? '<span class="thread-pin">📌</span> ' : ''}${escapeHtml(t.title)}</h4>
        <div class="thread-item-meta">
          <span class="badge">${escapeHtml(catLabels[t.category] || t.category)}</span>
          ${t.official ? '<span class="badge badge-official">Offiziell</span>' : ''}
          · ${escapeHtml(t.author)} · ${formatDate(t.createdAt)}
        </div>
      </div>
      <div class="thread-replies">${t.posts.length} ${t.posts.length === 1 ? 'Beitrag' : 'Beiträge'}</div>
    </div>
  `).join('');

  threadList.querySelectorAll('.thread-item').forEach((el) => {
    el.addEventListener('click', () => showThread(el.dataset.id));
  });
}

function replyFormHtml() {
  if (!isLoggedIn()) {
    return `<div class="forum-login-hint">
      <p>Melde dich an, um zu antworten.</p>
      <button type="button" class="btn btn-primary btn-sm" id="forum-prompt-login">Anmelden</button>
    </div>`;
  }
  return `<form class="reply-form" id="reply-form">
    <p class="reply-as">Antworten als <strong>${escapeHtml(getDisplayName())}</strong></p>
    <label>Deine Antwort<textarea name="content" required rows="3" placeholder="Schreib etwas …"></textarea></label>
    <button type="submit" class="btn btn-primary">Antworten</button>
  </form>`;
}

function showThread(id) {
  const thread = threads.find((t) => t.id === id);
  if (!thread || !threadDetail) return;
  activeThreadId = id;
  threadList.classList.add('hidden');
  threadDetail.classList.remove('hidden');

  threadDetail.innerHTML = `
    <button class="back-btn" id="back-to-list">← Zurück zur Übersicht</button>
    <div class="thread-detail-header">
      <span class="badge">${escapeHtml(catLabels[thread.category] || thread.category)}</span>
      ${thread.official ? '<span class="badge badge-official">Offiziell</span>' : ''}
      <h3>${escapeHtml(thread.title)}</h3>
      <div class="thread-item-meta">von ${escapeHtml(thread.author)} · ${formatDate(thread.createdAt)}</div>
    </div>
    <div class="posts">${thread.posts.map((p) => `
      <div class="post">
        <div class="post-header"><span class="post-author">${escapeHtml(p.author)}</span><span class="post-date">${formatDate(p.createdAt)}</span></div>
        <div class="post-body">${formatContent(p.content)}</div>
      </div>`).join('')}
    </div>
    ${replyFormHtml()}`;

  document.getElementById('back-to-list')?.addEventListener('click', renderList);
  document.getElementById('forum-prompt-login')?.addEventListener('click', () => promptLogin());
  document.getElementById('reply-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    thread.posts.push({
      id: uid(),
      author: getDisplayName(),
      content: fd.get('content').trim(),
      createdAt: new Date().toISOString(),
    });
    saveThreads();
    showThread(id);
  });
}

function bindCategories() {
  document.getElementById('forum-categories')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.cat-btn');
    if (!btn) return;
    document.querySelectorAll('.cat-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    activeCat = btn.dataset.cat;
    renderList();
  });
}

function openNewThreadModal() {
  if (!isLoggedIn()) {
    promptLogin('Melde dich an, um eine Quest zu pinnen.');
    return;
  }
  modal?.showModal();
}

function initForum(cfg) {
  forumEnabled = cfg.sections?.forum?.enabled !== false;
  if (!forumEnabled) return;

  (cfg.forum?.categories || []).forEach((c) => { catLabels[c.id] = c.label; });
  threads = loadThreads();
  bindCategories();
  renderList();

  newThreadBtn?.addEventListener('click', openNewThreadModal);
  cancelBtn?.addEventListener('click', () => modal?.close());
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!isLoggedIn()) {
      promptLogin();
      return;
    }
    const fd = new FormData(form);
    const name = getDisplayName();
    const thread = {
      id: uid(),
      title: fd.get('title').trim(),
      category: fd.get('category'),
      author: name,
      createdAt: new Date().toISOString(),
      posts: [{
        id: uid(),
        author: name,
        content: fd.get('content').trim(),
        createdAt: new Date().toISOString(),
      }],
    };
    threads.unshift(thread);
    saveThreads();
    form.reset();
    modal?.close();
    activeCat = 'all';
    document.querySelectorAll('.cat-btn').forEach((b) => b.classList.toggle('active', b.dataset.cat === 'all'));
    showThread(thread.id);
  });

  onAuthChange(() => {
    if (activeThreadId) showThread(activeThreadId);
  });
}

window.addEventListener('siteconfig:ready', (e) => initForum(e.detail));
