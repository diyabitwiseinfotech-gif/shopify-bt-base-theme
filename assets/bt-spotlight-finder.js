(() => {
  const routes = window.routes || { cart_add_url: '/cart/add', cart_url: '/cart' };

  function initSpotlightFinder(root) {
    if (root.dataset.btSfInit === 'true') return;
    root.dataset.btSfInit = 'true';

    let items = [];
    try {
      items = JSON.parse(root.querySelector('[data-bt-sf-data]')?.textContent || '[]');
    } catch {
      items = [];
    }
    if (!items.length) return;

    const catBtns = [...root.querySelectorAll('[data-bt-sf-cat]')];
    const budgetBtns = [...root.querySelectorAll('[data-bt-sf-budget]')];
    const railBtns = [...root.querySelectorAll('[data-bt-sf-item]')];
    const emptyEl = root.querySelector('[data-bt-sf-empty]');

    const mediaEl = root.querySelector('[data-bt-sf-media]');
    const badgeEl = root.querySelector('[data-bt-sf-badge]');
    const ratingEl = root.querySelector('[data-bt-sf-rating]');
    const titleEl = root.querySelector('[data-bt-sf-title]');
    const priceEl = root.querySelector('[data-bt-sf-price]');
    const descEl = root.querySelector('[data-bt-sf-desc]');
    const bulletsEl = root.querySelector('[data-bt-sf-bullets]');
    const atcBtn = root.querySelector('[data-bt-sf-atc]');
    const linkEl = root.querySelector('[data-bt-sf-link]');

    let activeCat = 'all';
    let maxBudgetCents = 0; // 0 = any
    let selectedIndex = 0;

    function renderStage(idx) {
      const item = items[idx] || items[0];
      if (!item) return;
      selectedIndex = idx;

      railBtns.forEach((b) => {
        const isSel = Number(b.dataset.btSfItem) === idx;
        b.classList.toggle('is-selected', isSel);
        b.setAttribute('aria-pressed', String(isSel));
      });

      if (mediaEl) {
        mediaEl.innerHTML = item.image
          ? `<img src="${item.image}" alt="${(item.title || '').replace(/"/g, '&quot;')}" loading="lazy" width="520" height="650">`
          : '<svg viewBox="0 0 160 200" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true" focusable="false"><rect x="28" y="34" width="104" height="132" rx="14"/><circle cx="80" cy="100" r="24"/><path d="M52 150h56"/></svg>';
      }
      if (badgeEl) badgeEl.textContent = item.badge || item.category || 'Spotlight';
      if (ratingEl) ratingEl.textContent = item.rating || '4.9 ★';
      if (titleEl) titleEl.textContent = item.title || '';
      if (priceEl) priceEl.textContent = item.priceFormatted || '';
      if (descEl) descEl.textContent = item.description || '';

      if (bulletsEl) {
        const list = (item.highlights || []).filter(Boolean);
        bulletsEl.innerHTML = list.map((txt) => `<li>${txt}</li>`).join('');
      }

      if (linkEl) {
        linkEl.href = item.url || '/collections/all';
      }

      if (atcBtn) {
        const vid = Number(item.variantId || 0);
        atcBtn.hidden = vid <= 0;
        atcBtn.dataset.variantId = String(vid);
      }
    }

    function applyFilters() {
      let firstVisible = -1;
      let anyVisible = false;

      railBtns.forEach((btn) => {
        const idx = Number(btn.dataset.btSfItem);
        const item = items[idx];
        const catOk = activeCat === 'all' || (item.category || '').toLowerCase() === activeCat.toLowerCase();
        const budgetOk = maxBudgetCents === 0 || Number(item.priceCents || 0) <= maxBudgetCents;
        const show = catOk && budgetOk;
        btn.hidden = !show;
        if (show) {
          anyVisible = true;
          if (firstVisible === -1) firstVisible = idx;
        }
      });

      if (emptyEl) emptyEl.hidden = anyVisible;

      if (anyVisible) {
        const currentHidden = railBtns[selectedIndex]?.hidden;
        renderStage(currentHidden ? firstVisible : selectedIndex);
      }
    }

    catBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCat = btn.dataset.btSfCat || 'all';
        catBtns.forEach((b) => {
          const act = b === btn;
          b.classList.toggle('is-active', act);
          b.setAttribute('aria-pressed', String(act));
        });
        applyFilters();
      });
    });

    budgetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        maxBudgetCents = Number(btn.dataset.btSfBudget || 0);
        budgetBtns.forEach((b) => {
          const act = b === btn;
          b.classList.toggle('is-active', act);
          b.setAttribute('aria-pressed', String(act));
        });
        applyFilters();
      });
    });

    railBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        renderStage(Number(btn.dataset.btSfItem || 0));
      });
    });

    if (atcBtn) {
      atcBtn.addEventListener('click', async () => {
        const vid = Number(atcBtn.dataset.variantId || 0);
        if (!vid) return;
        const original = atcBtn.textContent;
        atcBtn.disabled = true;
        atcBtn.textContent = 'Adding...';
        try {
          const res = await fetch(`${routes.cart_add_url}.js`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({
              id: vid,
              quantity: 1,
              sections: 'cart-icon-bubble',
              sections_url: window.location.pathname,
            }),
          });
          const data = await res.json();
          const drawer = document.querySelector('bt-cart-drawer');
          if (res.ok && !data.status && drawer) {
            await drawer.renderContents(data);
          } else if (drawer) {
            drawer.open(atcBtn);
            drawer.showError(data.description || 'Could not add spotlight item.');
          }
        } catch {
          // Ignore silent network failure
        } finally {
          atcBtn.disabled = false;
          atcBtn.textContent = original;
        }
      });
    }

    renderStage(0);
  }

  function boot() {
    document.querySelectorAll('[data-bt-spotlight-finder]').forEach(initSpotlightFinder);
  }

  document.addEventListener('DOMContentLoaded', boot);
  document.addEventListener('shopify:section:load', boot);
})();
