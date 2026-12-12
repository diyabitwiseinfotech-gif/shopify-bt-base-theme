(() => {
  const routes = window.routes || { cart_add_url: '/cart/add', cart_url: '/cart' };

  function formatUsd(cents) {
    return `$${(Number(cents || 0) / 100).toFixed(2)}`;
  }

  function initOutfitMixer(root) {
    if (root.dataset.btOmInit === 'true') return;
    root.dataset.btOmInit = 'true';

    const slots = [...root.querySelectorAll('[data-bt-om-slot]')];
    const listEl = root.querySelector('[data-bt-om-list]');
    const totalEl = root.querySelector('[data-bt-om-total]');
    const ctaBtn = root.querySelector('[data-bt-om-cta]');
    const noteEl = root.querySelector('[data-bt-om-note]');

    function getActivePieces() {
      return slots.map((slot) => slot.querySelector('.bt-om__piece.is-active')).filter(Boolean);
    }

    function refreshSummary() {
      const pieces = getActivePieces();
      let totalCents = 0;

      if (listEl) {
        listEl.innerHTML = pieces
          .map((piece) => {
            const cents = Number(piece.dataset.priceCents || 0);
            totalCents += cents;
            const activeSize = piece.querySelector('.bt-om__size-btn.is-active')?.textContent.trim() || 'M';
            return `
              <li class="bt-om__look-row">
                <span><strong>${piece.dataset.slotLabel}</strong>: ${piece.dataset.title} (${activeSize})</span>
                <span>${piece.dataset.priceFormatted || formatUsd(cents)}</span>
              </li>
            `;
          })
          .join('');
      }

      if (totalEl) totalEl.textContent = formatUsd(totalCents);

      if (ctaBtn) {
        const variantIds = pieces
          .map((p) => {
            const activeSizeBtn = p.querySelector('.bt-om__size-btn.is-active');
            return Number(activeSizeBtn?.dataset.variantId || p.dataset.defaultVariantId || 0);
          })
          .filter((id) => id > 0);
        ctaBtn.textContent = variantIds.length > 0 ? `Shop Complete Look (${variantIds.length})` : 'Shop Complete Look';
      }
    }

    slots.forEach((slot) => {
      const pieces = [...slot.querySelectorAll('[data-bt-om-piece]')];
      let idx = Math.max(
        0,
        pieces.findIndex((p) => p.classList.contains('is-active'))
      );

      const cycle = (delta) => {
        if (pieces.length < 2) return;
        pieces[idx].classList.remove('is-active');
        idx = (idx + delta + pieces.length) % pieces.length;
        pieces[idx].classList.add('is-active');
        refreshSummary();
      };

      slot.querySelector('[data-bt-om-prev]')?.addEventListener('click', () => cycle(-1));
      slot.querySelector('[data-bt-om-next]')?.addEventListener('click', () => cycle(1));
    });

    root.addEventListener('click', (e) => {
      const sizeBtn = e.target.closest('.bt-om__size-btn');
      if (!sizeBtn) return;
      const group = sizeBtn.closest('.bt-om__sizes');
      group?.querySelectorAll('.bt-om__size-btn').forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-pressed', 'false');
      });
      sizeBtn.classList.add('is-active');
      sizeBtn.setAttribute('aria-pressed', 'true');
      refreshSummary();
    });

    if (ctaBtn) {
      ctaBtn.addEventListener('click', async () => {
        const pieces = getActivePieces();
        const variantIds = pieces
          .map((p) => {
            const activeSizeBtn = p.querySelector('.bt-om__size-btn.is-active');
            return Number(activeSizeBtn?.dataset.variantId || p.dataset.defaultVariantId || 0);
          })
          .filter((id) => id > 0);

        if (!variantIds.length) {
          if (noteEl) noteEl.textContent = 'Link Shopify products in Theme Editor to add the full outfit directly.';
          return;
        }

        const original = ctaBtn.textContent;
        ctaBtn.disabled = true;
        ctaBtn.textContent = 'Adding Outfit...';
        try {
          const res = await fetch(`${routes.cart_add_url}.js`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({
              items: variantIds.map((id) => ({ id, quantity: 1 })),
              sections: 'cart-icon-bubble',
              sections_url: window.location.pathname,
            }),
          });
          const data = await res.json();
          const drawer = document.querySelector('bt-cart-drawer');
          if (res.ok && !data.status && drawer) {
            await drawer.renderContents(data);
          } else if (drawer) {
            drawer.open(ctaBtn);
            drawer.showError(data.description || 'Could not add look items.');
          }
        } catch {
          if (noteEl) noteEl.textContent = 'Network error while adding look.';
        } finally {
          ctaBtn.disabled = false;
          ctaBtn.textContent = original;
        }
      });
    }

    refreshSummary();
  }

  function boot() {
    document.querySelectorAll('[data-bt-outfit-mixer]').forEach(initOutfitMixer);
  }

  document.addEventListener('DOMContentLoaded', boot);
  document.addEventListener('shopify:section:load', boot);
})();
