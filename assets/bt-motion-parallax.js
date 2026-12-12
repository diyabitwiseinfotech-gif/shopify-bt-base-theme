(() => {
  'use strict';

  const root = document.documentElement;
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const desktopQuery = window.matchMedia('(min-width: 990px)');
  const visibleParallax = new Set();
  let parallaxObserver = null;
  let parallaxRaf = 0;
  let parallaxBound = false;

  function canParallax() {
    if (reducedMotionQuery.matches || (root.dataset.btMotion || 'off') === 'off') return false;
    return desktopQuery.matches || root.dataset.btParallaxMobile === 'true';
  }

  function updateParallaxFrames() {
    parallaxRaf = 0;
    if (!canParallax()) {
      visibleParallax.forEach((el) => el.style.removeProperty('--bt-parallax-y'));
      return;
    }
    const vh = window.innerHeight || 800;
    visibleParallax.forEach((el) => {
      const rect = el.getBoundingClientRect();
      const depth = parseFloat(el.dataset.btParallax) || 24;
      const centerRatio = (rect.top + rect.height / 2 - vh / 2) / (vh / 2 + rect.height / 2);
      const clamped = Math.max(-1, Math.min(1, centerRatio));
      el.style.setProperty('--bt-parallax-y', `${(clamped * -depth).toFixed(2)}px`);
    });
  }

  function scheduleParallax() {
    if (!parallaxRaf && visibleParallax.size > 0) {
      parallaxRaf = requestAnimationFrame(updateParallaxFrames);
    }
  }

  function initParallax(scope = document) {
    if (!canParallax()) {
      visibleParallax.forEach((el) => el.style.removeProperty('--bt-parallax-y'));
      return;
    }
    const items = scope.querySelectorAll('[data-bt-parallax]');
    if (!items.length || !('IntersectionObserver' in window)) return;

    if (!parallaxObserver) {
      parallaxObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              visibleParallax.add(entry.target);
            } else {
              visibleParallax.delete(entry.target);
            }
          });
          scheduleParallax();
        },
        { rootMargin: '80px 0px' }
      );
    }

    items.forEach((el) => parallaxObserver.observe(el));

    if (!parallaxBound) {
      parallaxBound = true;
      window.addEventListener('scroll', scheduleParallax, { passive: true });
      window.addEventListener('resize', scheduleParallax, { passive: true });
    }
    scheduleParallax();
  }

  if (typeof reducedMotionQuery.addEventListener === 'function') {
    reducedMotionQuery.addEventListener('change', (event) => {
      if (event.matches) {
        visibleParallax.forEach((el) => el.style.removeProperty('--bt-parallax-y'));
      } else {
        initParallax(document);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initParallax(document), { once: true });
  } else {
    initParallax(document);
  }

  document.addEventListener('shopify:section:load', (event) => {
    if (event.target) initParallax(event.target);
  });
})();
