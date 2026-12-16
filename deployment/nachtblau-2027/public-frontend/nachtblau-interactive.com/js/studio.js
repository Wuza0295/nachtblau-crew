const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);

function observeReveals() {
  document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));
}

function initScrollSpy() {
  const sections = [...document.querySelectorAll('main section[id]')];
  const links = [...document.querySelectorAll('.nav-links a')];

  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        links.forEach((a) => {
          a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
        });
      });
    },
    { threshold: 0.35, rootMargin: '-80px 0px -50% 0px' }
  );

  sections.forEach((s) => spy.observe(s));
}

function initGameEmbed({
  loadBtnId,
  posterId,
  innerId,
  iframeId,
  fullscreenBtnId,
  wrapId,
  embedSrc,
}) {
  const loadBtn = document.getElementById(loadBtnId);
  const poster = document.getElementById(posterId);
  const inner = document.getElementById(innerId);
  const iframe = document.getElementById(iframeId);
  const fullscreenBtn = document.getElementById(fullscreenBtnId);

  function showEmbed() {
    if (!inner || !iframe) return;
    poster?.classList.add('hidden');
    inner.classList.remove('hidden');
    if (!iframe.src) iframe.src = embedSrc;
    fullscreenBtn?.classList.remove('hidden');
  }

  loadBtn?.addEventListener('click', showEmbed);

  fullscreenBtn?.addEventListener('click', () => {
    const wrap = document.getElementById(wrapId);
    if (!wrap) return;
    wrap.classList.toggle('is-expanded');
    fullscreenBtn.textContent = wrap.classList.contains('is-expanded')
      ? 'Verkleinern'
      : 'Vergrößern';
  });
}

observeReveals();
initScrollSpy();
initGameEmbed({
  loadBtnId: 'lumina-load-btn',
  posterId: 'lumina-poster',
  innerId: 'lumina-video-container',
  iframeId: 'lumina-embed',
  fullscreenBtnId: 'lumina-fullscreen-btn',
  wrapId: 'lumina-video-wrap',
  embedSrc: 'lumina/?embed=1',
});
initGameEmbed({
  loadBtnId: 'nightscope-load-btn',
  posterId: 'nightscope-poster',
  innerId: 'nightscope-video-container',
  iframeId: 'nightscope-embed',
  fullscreenBtnId: 'nightscope-fullscreen-btn',
  wrapId: 'nightscope-video-wrap',
  embedSrc: 'nightscope/',
});

window.addEventListener('siteconfig:ready', () => {
  document.querySelectorAll('.log-row').forEach((el) => revealObserver.observe(el));
});
