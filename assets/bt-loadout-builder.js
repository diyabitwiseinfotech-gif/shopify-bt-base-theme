(() => {
  const routes = window.routes || { cart_add_url: '/cart/add', cart_url: '/cart' };

  function formatUsd(cents) {
    const dollars = (Number(cents || 0) / 100).toFixed(2);
    return `$${dollars}`;
  }

  function initLoadoutBuilder(root) {
    if (root.dataset.btLbInit === 'true') return;
    root.dataset.btLbInit = 'true';

    const items = [...root.querySelectorAll('[data-bt-lb-item]')];
    const listEl = root.querySelector('[data-bt-lb-list]');
    const xpBarEl = root.querySelector('[data-bt-lb-xp-bar]');
    const xpHintEl = root.querySelector('[data-bt-lb-xp-hint]');
    const tierEl = root.querySelector('[data-bt-lb-tier]');
    const savingsEl = root.querySelector('[data-bt-lb-savings]');
    const totalEl = root.querySelector('[data-bt-lb-total]');
    const ctaBtn = root.querySelector('[data-bt-lb-cta]');
    const statusMsgEl = root.querySelector('[data-bt-lb-msg]');

    const tierNames = (root.dataset.tierNames || 'Recruit,Squad,Pro,Apex').split(',').map((s) => s.trim() || 'Tier');
    const ctaPrefix = root.dataset.ctaPrefix || 'Add Full Loadout';
    const checkOn = root.dataset.checkOn || 'Equipped';
    const checkOff = root.dataset.checkOff || 'Equip';

    function getEquipped() {
      return items.filter((el) => el.classList.contains('is-equipped'));
    }

    function updateDock() {
      const equipped = getEquipped();
      const count = equipped.length;
      let subtotalCents = 0;

      if (listEl) {
        if (count === 0) {
          listEl.innerHTML = '<li class="bt-lb__list-row"><span>Select gear slots to build your loadout</span></li>';
        } else {
          listEl.innerHTML = equipped
            .map((el) => {
              const priceCents = Number(el.dataset.priceCents || 0);
              subtotalCents += priceCents;
              return `
                <li class="bt-lb__list-row">
                  <div>
                    <span class="bt-lb__list-slot">${el.dataset.slotName || 'Gear'}</span>
                    <strong>${el.dataset.itemTitle || 'Pro Gear'}</strong>
                  </div>
                  <span>${el.dataset.priceFormatted || formatUsd(priceCents)}</span>
                </li>
              `;
            })
            .join('');
        }
      }

      let discountPct = 0;
      let tierLabel = `${tierNames[0] || 'Starter'} (0%)`;
      let hint = `Select 2+ items to unlock 5% ${tierNames[1] || 'Bundle'} savings.`;
      if (count >= 4) {
        discountPct = 15;
        tierLabel = `${tierNames[3] || 'Complete'} (15% Bonus)`;
        hint = `Full 4/4 bundle unlocked! Maximum savings active.`;
      } else if (count === 3) {
        discountPct = 10;
        tierLabel = `${tierNames[2] || 'Studio'} (10% Bonus)`;
        hint = `Select 1 more item to unlock 15% savings.`;
      } else if (count === 2) {
        discountPct = 5;
        tierLabel = `${tierNames[1] || 'Pair'} (5% Bonus)`;
        hint = `Select 1 more item for 10% bundle bonus.`;
      }

      const discountCents = Math.round((subtotalCents * discountPct) / 100);
      const finalCents = Math.max(0, subtotalCents - discountCents);

      if (xpBarEl) xpBarEl.style.width = `${Math.min(100, (count / 4) * 100)}%`;
      if (xpHintEl) xpHintEl.textContent = hint;
      if (tierEl) tierEl.textContent = tierLabel;
      if (savingsEl) savingsEl.textContent = `-${formatUsd(discountCents)} (${discountPct}%)`;
      if (totalEl) totalEl.textContent = formatUsd(finalCents);

      if (ctaBtn) {
        const variantIds = equipped.map((el) => Number(el.dataset.variantId || 0)).filter((id) => id > 0);
        ctaBtn.disabled = count === 0;
        ctaBtn.textContent = variantIds.length > 0 ? `${ctaPrefix} (${variantIds.length})` : `Preview Bundle (${count}/4)`;
      }
    }

    root.addEventListener('click', (e) => {
      const itemBtn = e.target.closest('[data-bt-lb-item]');
      if (!itemBtn) return;

      const slot = itemBtn.dataset.slotName;
      const wasEquipped = itemBtn.classList.contains('is-equipped');

      // One active item per slot
      items.forEach((other) => {
        if (other.dataset.slotName === slot && other !== itemBtn) {
          other.classList.remove('is-equipped');
          other.setAttribute('aria-pressed', 'false');
          const badge = other.querySelector('[data-bt-lb-check]');
          if (badge) badge.textContent = checkOff;
        }
      });

      const nextState = !wasEquipped;
      itemBtn.classList.toggle('is-equipped', nextState);
      itemBtn.setAttribute('aria-pressed', String(nextState));
      const badge = itemBtn.querySelector('[data-bt-lb-check]');
      if (badge) badge.textContent = nextState ? checkOn : checkOff;

      updateDock();
    });

    if (ctaBtn) {
      ctaBtn.addEventListener('click', async () => {
        const equipped = getEquipped();
        const variantIds = equipped.map((el) => Number(el.dataset.variantId || 0)).filter((id) => id > 0);
        if (!variantIds.length) {
          if (statusMsgEl) statusMsgEl.textContent = 'Assign Shopify products in Theme Editor to enable live cart add.';
          return;
        }
        const original = ctaBtn.textContent;
        ctaBtn.disabled = true;
        ctaBtn.textContent = 'Deploying Loadout...';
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
            drawer.showError(data.description || 'Could not add loadout items.');
          }
        } catch {
          if (statusMsgEl) statusMsgEl.textContent = 'Network error while adding loadout.';
        } finally {
          ctaBtn.disabled = false;
          ctaBtn.textContent = original;
        }
      });
    }

    updateDock();
  }

  function boot() {
    document.querySelectorAll('[data-bt-loadout-builder]').forEach(initLoadoutBuilder);
  }

  document.addEventListener('DOMContentLoaded', boot);
  document.addEventListener('shopify:section:load', boot);
})();
