(() => {
  if (window.__btProductBuildersBound) return;
  window.__btProductBuildersBound = true;

  document.addEventListener('change', (e) => {
    const radio = e.target.closest('[data-bt-sub-builder] input[type="radio"]');
    if (!radio) return;
    const builder = radio.closest('[data-bt-sub-builder]');
    const hidden = builder?.querySelector('[data-bt-sub-input]');
    if (hidden) hidden.value = radio.value;
    builder?.querySelectorAll('[data-bt-sub-option]').forEach((lbl) => {
      lbl.classList.toggle('is-selected', lbl.contains(radio));
    });
  });

  document.addEventListener('click', async (e) => {
    const addBtn = e.target.closest('[data-bt-routine-add]');
    if (!addBtn) return;
    const box = addBtn.closest('[data-bt-routine-builder]');
    const items = [...(box?.querySelectorAll('[data-bt-routine-check]:checked') || [])]
      .map((cb) => ({ id: Number(cb.value), quantity: 1 }))
      .filter((it) => it.id > 0);
    if (items.length === 0) return;

    const orig = addBtn.textContent;
    addBtn.disabled = true;
    addBtn.textContent = 'Adding...';
    try {
      const res = await fetch('/cart/add.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          items,
          sections: ['cart-icon-bubble'],
          sections_url: window.location.pathname,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const drawer = document.querySelector('bt-cart-drawer');
        if (drawer && typeof drawer.renderContents === 'function') {
          await drawer.renderContents(data);
        } else {
          window.location.href = '/cart';
        }
      }
    } catch {
    } finally {
      addBtn.disabled = false;
      addBtn.textContent = orig;
    }
  });
})();
