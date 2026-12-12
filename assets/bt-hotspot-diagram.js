(() => {
  if (window.__btHotspotDiagramBound) return;
  window.__btHotspotDiagramBound = true;

  document.addEventListener('click', (e) => {
    const pin = e.target.closest('[data-bt-hotspot-pin]');
    if (!pin) return;
    const root = pin.closest('[data-bt-hotspot-root]');
    const targetId = pin.getAttribute('data-bt-hotspot-pin');
    if (!root || !targetId) return;

    root.querySelectorAll('[data-bt-hotspot-pin]').forEach((btn) => {
      const active = btn === pin;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-expanded', String(active));
    });
    root.querySelectorAll('[data-bt-hotspot-card]').forEach((card) => {
      card.hidden = card.getAttribute('data-bt-hotspot-card') !== targetId;
    });
  });
})();
