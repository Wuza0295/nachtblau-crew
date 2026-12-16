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
  document.querySelectorAll('.reveal').forEach((el, index) => {
    el.style.setProperty('--delay', `${Math.min(index * 0.07, 0.56)}s`);
    revealObserver.observe(el);
  });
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

function initParallax() {
  const aurora = document.querySelector('.aurora');
  const moon = document.querySelector('.moon-glow');
  if (!aurora && !moon) return;

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      if (aurora) aurora.style.transform = `translateY(${y * 0.15}px)`;
      if (moon) moon.style.transform = `translateY(${y * 0.08}px)`;
      ticking = false;
    });
  }, { passive: true });
}

function initPanelMotion() {
  document.querySelectorAll('.fusion-panel').forEach((panel, index) => {
    panel.style.setProperty('--panel-delay', `${(index % 6) * 0.35}s`);
  });
}

function initPlayfulHover() {
  document.querySelectorAll('.crew-pill, .guild-pill, .btn').forEach((el) => {
    el.addEventListener('mouseenter', () => {
      el.style.animationPlayState = 'running';
    });
  });
}

function initReducedMotion() {
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.fusion-panel, .deco-item, .stars, .hero-welcome-full .hero-crew-word').forEach((el) => {
    el.style.animation = 'none';
  });
}

observeReveals();
initScrollSpy();
initParallax();
initPanelMotion();
initPlayfulHover();
initReducedMotion();
