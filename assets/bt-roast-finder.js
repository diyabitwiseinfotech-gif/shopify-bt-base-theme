(() => {
  if (window.__btRoastFinderBound) return;
  window.__btRoastFinderBound = true;

  function activateTab(root, tab) {
    const tabs = [...root.querySelectorAll('[data-bt-rf-tab]')];
    const panels = [...root.querySelectorAll('[data-bt-rf-panel]')];
    const targetId = tab.getAttribute('aria-controls');

    tabs.forEach((btn) => {
      const active = btn === tab;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
      btn.tabIndex = active ? 0 : -1;
    });

    panels.forEach((panel) => {
      const match = panel.id === targetId;
      panel.hidden = !match;
      panel.classList.toggle('is-active', match);
    });

    const ratioEl = root.querySelector('[data-bt-rf-ratio]');
    const noteTextEl = root.querySelector('[data-bt-rf-note-text]');
    const noteWrap = root.querySelector('[data-bt-rf-note]');
    const ratio = tab.getAttribute('data-bt-rf-ratio-val') || '';
    const note = tab.getAttribute('data-bt-rf-note-val') || '';

    if (ratioEl) {
      ratioEl.textContent = ratio;
      ratioEl.hidden = !ratio;
    }
    if (noteTextEl) {
      noteTextEl.textContent = note;
    }
    if (noteWrap) {
      noteWrap.hidden = !ratio && !note;
    }
  }

  document.addEventListener('click', (e) => {
    const tab = e.target.closest('[data-bt-rf-tab]');
    if (!tab) return;
    const root = tab.closest('[data-bt-roast-finder]');
    if (root) activateTab(root, tab);
  });

  document.addEventListener('keydown', (e) => {
    const tab = e.target.closest('[data-bt-rf-tab]');
    if (!tab || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
    const root = tab.closest('[data-bt-roast-finder]');
    if (!root) return;
    const tabs = [...root.querySelectorAll('[data-bt-rf-tab]')];
    const idx = tabs.indexOf(tab);
    if (idx === -1) return;
    const nextIdx = e.key === 'ArrowRight' ? (idx + 1) % tabs.length : (idx - 1 + tabs.length) % tabs.length;
    e.preventDefault();
    tabs[nextIdx].focus();
    activateTab(root, tabs[nextIdx]);
  });
})();
