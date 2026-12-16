const navToggle = document.querySelector('.fusion-nav-toggle, .nav-toggle');
const navLinks = document.querySelector('.fusion-menu, .nav-links');

navToggle?.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', String(open));
  navToggle.classList.toggle('open', open);
});

navLinks?.addEventListener('click', (e) => {
  if (e.target.closest('a')) navLinks.classList.remove('open');
});

function getHeaderScrollOffset() {
  const raw = getComputedStyle(document.documentElement).getPropertyValue('--header-sticky-offset').trim();
  const rem = parseFloat(raw);
  if (Number.isFinite(rem) && rem > 0) return rem * 16;
  const header = document.querySelector('.fusion-header');
  return header ? header.getBoundingClientRect().height + 8 : 120;
}

function scrollToHash(href) {
  const target = document.querySelector(href);
  if (!target) return false;
  const top = target.getBoundingClientRect().top + window.scrollY - getHeaderScrollOffset();
  window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  return true;
}

function highlightNav(href) {
  navLinks?.querySelectorAll('a').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('href') === href);
  });
  document.querySelectorAll('.crew-pill').forEach((a) => {
    a.classList.toggle('is-active', a.getAttribute('href') === href);
  });
}

document.addEventListener('click', (e) => {
  const anchor = e.target.closest('a[href^="#"]');
  if (!anchor) return;

  const href = anchor.getAttribute('href');
  if (!href || href === '#') return;

  if (scrollToHash(href)) {
    e.preventDefault();
    highlightNav(href);
  }
});

const sections = ['home', 'live', 'forum'].map((id) => document.getElementById(id)).filter(Boolean);

if (sections.length && navLinks) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      highlightNav(`#${entry.target.id}`);
    });
  }, { rootMargin: '-30% 0px -55% 0px', threshold: 0 });
  sections.forEach((s) => observer.observe(s));
}

const backTop = document.getElementById('back-to-top');
if (backTop) {
  window.addEventListener('scroll', () => {
    backTop.classList.toggle('visible', window.scrollY > 480);
  }, { passive: true });
  backTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}
