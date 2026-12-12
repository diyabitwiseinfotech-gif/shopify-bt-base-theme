(() => {
  'use strict';

  const root = document.documentElement;
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  function prepareSplitHeading(el) {
    if (el.dataset.btSplitPrepared === 'true') return;
    el.dataset.btSplitPrepared = 'true';

    const visual = el.querySelector('.bt-split-visual');
    if (!visual) return;

    const text = visual.textContent || '';
    const mode = el.dataset.btSplitText === 'letters' ? 'letters' : 'words';
    el.style.setProperty('--bt-split-step', mode === 'letters' ? '18ms' : '38ms');

    const frag = document.createDocumentFragment();
    const words = text.split(/(\s+)/);
    let unitIdx = 0;

    words.forEach((part) => {
      if (/^\s+$/.test(part)) {
        frag.appendChild(document.createTextNode(part));
        return;
      }
      if (!part) return;

      const wordWrap = document.createElement('span');
      wordWrap.className = 'bt-split-word';

      if (mode === 'letters') {
        for (const ch of Array.from(part)) {
          const unit = document.createElement('span');
          unit.className = 'bt-split-unit';
          unit.style.setProperty('--bt-split-idx', String(Math.min(unitIdx++, 36)));
          unit.textContent = ch;
          wordWrap.appendChild(unit);
        }
      } else {
        const unit = document.createElement('span');
        unit.className = 'bt-split-unit';
        unit.style.setProperty('--bt-split-idx', String(Math.min(unitIdx++, 18)));
        unit.textContent = part;
        wordWrap.appendChild(unit);
      }

      frag.appendChild(wordWrap);
    });

    visual.textContent = '';
    visual.appendChild(frag);
    el.classList.add('bt-split-initialized');
  }

  function initSplitHeadings(scope = document) {
    if (reducedMotionQuery.matches || (root.dataset.btMotion || 'off') === 'off') return;
    scope.querySelectorAll('[data-bt-split-text]').forEach(prepareSplitHeading);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initSplitHeadings(document), { once: true });
  } else {
    initSplitHeadings(document);
  }

  document.addEventListener('shopify:section:load', (event) => {
    if (event.target) initSplitHeadings(event.target);
  });
})();
