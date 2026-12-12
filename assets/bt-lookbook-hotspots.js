(() => {
  if (window.__btLookbookBound) return;
  window.__btLookbookBound = true;

  document.addEventListener('click', (e) => {
    const dot = e.target.closest('[data-bt-lookbook-dot]');
    if (!dot) return;
    const root = dot.closest('[data-bt-lookbook-root]');
    const id = dot.getAttribute('data-bt-lookbook-dot');
    if (!root || !id) return;

    root.querySelectorAll('[data-bt-lookbook-dot]').forEach((btn) => {
      const active = btn === dot;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    root.querySelectorAll('[data-bt-lookbook-item]').forEach((item) => {
      item.classList.toggle('is-active', item.getAttribute('data-bt-lookbook-item') === id);
    });
  });
})();
