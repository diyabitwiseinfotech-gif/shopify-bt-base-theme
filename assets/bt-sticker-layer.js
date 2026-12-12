(() => {
  'use strict';

  const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let peekObserver = null;

  function revealAll(scope = document) {
    document.documentElement.classList.remove('bt-sticker-ready');
    scope.querySelectorAll('[data-bt-sticker-peek]').forEach((el) => {
      el.classList.add('is-peeked');
    });
  }

  function initPeekStickers(scope = document) {
    const items = scope.querySelectorAll('[data-bt-sticker-peek]');
    if (!items.length) return;

    if (reducedQuery.matches || !('IntersectionObserver' in window)) {
      revealAll(scope);
      return;
    }

    document.documentElement.classList.add('bt-sticker-ready');

    if (!peekObserver) {
      peekObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-peeked');
              peekObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.05, rootMargin: '0px 0px -4% 0px' }
      );
    }

    const vh = window.innerHeight || 800;
    items.forEach((el) => {
      if (el.classList.contains('is-peeked')) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.95 && rect.bottom > 0) {
        requestAnimationFrame(() => el.classList.add('is-peeked'));
      } else {
        peekObserver.observe(el);
      }
    });
  }

  if (typeof reducedQuery.addEventListener === 'function') {
    reducedQuery.addEventListener('change', (event) => {
      if (event.matches) {
        revealAll(document);
        if (peekObserver) {
          peekObserver.disconnect();
          peekObserver = null;
        }
      } else {
        initPeekStickers(document);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initPeekStickers(document), { once: true });
  } else {
    initPeekStickers(document);
  }

  document.addEventListener('shopify:section:load', (event) => {
    if (event.target) initPeekStickers(event.target);
  });
})();
