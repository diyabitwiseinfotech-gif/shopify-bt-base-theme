(() => {
  'use strict';

  const root = document.documentElement;
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const STAGGER_SELECTOR =
    '.bt-card, .bt-benefit-card, .bt-testimonial-card, .bt-banner-card, .bt-blog-card, .bt-cat-card, .bt-top-sellers__item, .bt-carousel__slide, .bt-sf__stage, .bt-sf__item, .bt-tc__card, .bt-lb__item, .bt-lb__dock, .bt-drag-gallery__slide, [data-bt-reveal-item]';

  let observer = null;

  function revealAllImmediately() {
    root.classList.remove('bt-motion-ready');
    document.querySelectorAll('[data-bt-reveal], [data-bt-split-text]').forEach((el) => {
      el.classList.add('is-revealed');
    });
  }

  function prepareStaggerChildren(container) {
    const items = container.querySelectorAll(STAGGER_SELECTOR);
    const maxIndex = 12;
    items.forEach((item, index) => {
      item.style.setProperty('--bt-stagger-index', String(Math.min(index, maxIndex)));
    });
  }

  function revealElement(el) {
    if (el.dataset.btReveal === 'stagger') {
      prepareStaggerChildren(el);
    }
    el.classList.add('is-revealed');
    if (observer) {
      observer.unobserve(el);
    }
  }

  function initReveals(scope = document) {
    const level = root.dataset.btMotion || 'off';
    const targets = Array.from(scope.querySelectorAll('[data-bt-reveal], [data-bt-split-text]'));
    if (!targets.length) return;

    if (level === 'off' || reducedMotionQuery.matches || !('IntersectionObserver' in window)) {
      revealAllImmediately();
      return;
    }

    const viewportH = window.innerHeight || 800;
    const measured = targets
      .filter((el) => !el.classList.contains('is-revealed'))
      .map((el) => ({ el, rect: el.getBoundingClientRect() }));

    if (!observer) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              revealElement(entry.target);
            }
          });
        },
        {
          threshold: 0.01,
          rootMargin: '120px 0px 120px 0px',
        }
      );
    }

    measured.forEach(({ el, rect }) => {
      const delay = el.dataset.btDelay;
      if (delay) {
        el.style.setProperty('--bt-reveal-delay', `${parseInt(delay, 10) || 0}ms`);
      }

      if (el.dataset.btReveal === 'stagger') {
        prepareStaggerChildren(el);
      }

      if (rect.top < viewportH && rect.bottom > 0) {
        revealElement(el);
      } else {
        observer.observe(el);
      }
    });
  }

  function init(scope = document) {
    if (reducedMotionQuery.matches || (root.dataset.btMotion || 'off') === 'off') {
      revealAllImmediately();
      return;
    }
    root.classList.add('bt-motion-ready');
    initReveals(scope);
  }

  if (typeof reducedMotionQuery.addEventListener === 'function') {
    reducedMotionQuery.addEventListener('change', (event) => {
      if (event.matches) {
        revealAllImmediately();
        if (observer) {
          observer.disconnect();
          observer = null;
        }
      } else {
        init(document);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => init(document), { once: true });
  } else {
    init(document);
  }

  document.addEventListener('shopify:section:load', (event) => {
    if (event.target) init(event.target);
  });
})();
