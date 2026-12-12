(() => {
  if (window.__btCardVariantsBound) return;
  window.__btCardVariantsBound = true;

  document.addEventListener('click', async (event) => {
    const swatchBtn = event.target.closest('[data-bt-swatch-btn]');
    if (swatchBtn) {
      const card = swatchBtn.closest('.bt-card');
      const img = card?.querySelector('.bt-card__img:not(.bt-card__img--hover)');
      const src = swatchBtn.getAttribute('data-bt-swatch-img');
      if (img && src) {
        img.src = src;
        img.removeAttribute('srcset');
      }
      card?.querySelectorAll('[data-bt-swatch-btn]').forEach((b) => {
        b.classList.toggle('is-active', b === swatchBtn);
        b.setAttribute('aria-pressed', String(b === swatchBtn));
      });
      return;
    }

    const qtyBtn = event.target.closest('[data-bt-card-qty-delta]');
    if (qtyBtn) {
      const form = qtyBtn.closest('form');
      const input = form?.querySelector('input[name="quantity"]');
      if (input) {
        const delta = Number(qtyBtn.getAttribute('data-bt-card-qty-delta')) || 0;
        input.value = String(Math.max(1, (Number(input.value) || 1) + delta));
      }
      return;
    }

    const sizeBtn = event.target.closest('[data-bt-quick-size-id]');
    if (sizeBtn) {
      const variantId = sizeBtn.getAttribute('data-bt-quick-size-id');
      if (!variantId || sizeBtn.disabled) return;
      sizeBtn.disabled = true;
      try {
        const res = await fetch('/cart/add.js', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            id: Number(variantId),
            quantity: 1,
            sections: ['cart-icon-bubble'],
            sections_url: window.location.pathname,
          }),
        });
        if (res.ok) {
          const added = await res.json();
          const drawer = document.querySelector('bt-cart-drawer');
          if (drawer && typeof drawer.renderContents === 'function') {
            await drawer.renderContents(added);
          } else {
            window.location.href = '/cart';
          }
        }
      } catch {
      } finally {
        sizeBtn.disabled = false;
      }
    }
  });
})();
