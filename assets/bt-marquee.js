(() => {
  'use strict';

  function bindMarquee(rootEl) {
    if (!rootEl || rootEl.dataset.btMarqueeBound === 'true') return;
    rootEl.dataset.btMarqueeBound = 'true';

    const btn = rootEl.querySelector('[data-bt-marquee-toggle]');
    const labelEl = rootEl.querySelector('[data-bt-marquee-label]');
    if (!btn) return;

    const pauseLabel = btn.dataset.pauseText || 'Pause';
    const playLabel = btn.dataset.playText || 'Play';

    btn.addEventListener('click', () => {
      const isPaused = rootEl.classList.toggle('is-paused');
      btn.setAttribute('aria-pressed', String(isPaused));
      btn.setAttribute('aria-label', isPaused ? 'Play scrolling marquee' : 'Pause scrolling marquee');
      if (labelEl) {
        labelEl.textContent = isPaused ? playLabel : pauseLabel;
      }
    });
  }

  function initAll(scope = document) {
    scope.querySelectorAll('[data-bt-marquee]').forEach(bindMarquee);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initAll(document), { once: true });
  } else {
    initAll(document);
  }

  document.addEventListener('shopify:section:load', (event) => {
    if (event.target) initAll(event.target);
  });
})();
