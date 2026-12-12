(() => {
  const routes = window.routes || { cart_add_url: '/cart/add', cart_url: '/cart' };

  function initBrewCalc(root) {
    if (root.dataset.btBcInit === 'true') return;
    root.dataset.btBcInit = 'true';

    let methods = [];
    try {
      methods = JSON.parse(root.querySelector('[data-bt-bc-data]')?.textContent || '[]');
    } catch {
      methods = [];
    }
    if (!methods.length) return;

    const methodBtns = [...root.querySelectorAll('[data-bt-bc-method]')];
    const cupBtns = [...root.querySelectorAll('[data-bt-bc-cups]')];
    const strengthBtns = [...root.querySelectorAll('[data-bt-bc-strength]')];

    const doseEl = root.querySelector('[data-bt-bc-dose]');
    const waterEl = root.querySelector('[data-bt-bc-water]');
    const grindEl = root.querySelector('[data-bt-bc-grind]');
    const timeEl = root.querySelector('[data-bt-bc-time]');
    const polyEl = root.querySelector('[data-bt-bc-poly]');

    const bagImgEl = root.querySelector('[data-bt-bc-bag-img]');
    const bagTitleEl = root.querySelector('[data-bt-bc-bag-title]');
    const bagNoteEl = root.querySelector('[data-bt-bc-bag-note]');
    const bagCtaBtn = root.querySelector('[data-bt-bc-bag-atc]');
    const bagLinkEl = root.querySelector('[data-bt-bc-bag-link]');

    let activeIdx = 0;
    let cups = 2;
    let strengthMult = 1; // 0.88 Light, 1 Balanced, 1.15 Bold

    function radarPolygonPoints(b, a, s, r) {
      const cx = 100;
      const cy = 100;
      const scale = (val) => (Math.max(15, Math.min(100, Number(val || 60))) / 100) * 72;
      const pTop = `${cx},${(cy - scale(b)).toFixed(1)}`;
      const pRight = `${(cx + scale(a)).toFixed(1)},${cy}`;
      const pBottom = `${cx},${(cy + scale(s)).toFixed(1)}`;
      const pLeft = `${(cx - scale(r)).toFixed(1)},${cy}`;
      return `${pTop} ${pRight} ${pBottom} ${pLeft}`;
    }

    function update() {
      const m = methods[activeIdx] || methods[0];
      const baseWater = Number(m.waterPerCup || 220);
      const ratio = Number(m.ratio || 16);
      const waterMl = Math.round(baseWater * cups);
      const doseG = Math.round((waterMl / ratio) * strengthMult);

      if (doseEl) doseEl.textContent = `${doseG}g`;
      if (waterEl) waterEl.textContent = `${waterMl} ml · ${m.temp || '93°C'}`;
      if (grindEl) grindEl.textContent = m.grind || 'Medium';
      if (timeEl) timeEl.textContent = m.brewTime || '3:00';

      if (polyEl) {
        const boost = strengthMult > 1 ? 10 : strengthMult < 1 ? -8 : 0;
        polyEl.setAttribute(
          'points',
          radarPolygonPoints(Number(m.body || 70) + boost, m.acidity || 65, m.sweetness || 75, Number(m.intensity || 65) + boost)
        );
      }

      if (bagTitleEl) bagTitleEl.textContent = m.productTitle || 'House Roast Blend';
      if (bagNoteEl) bagNoteEl.textContent = `${m.tastingNotes || 'Balanced chocolate & citrus'} · ${m.productPrice || ''}`;

      if (bagImgEl) {
        bagImgEl.innerHTML = m.productImage
          ? `<img src="${m.productImage}" alt="${(m.productTitle || '').replace(/"/g, '&quot;')}" loading="lazy" width="160" height="200">`
          : '<svg viewBox="0 0 80 100" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true" focusable="false"><path d="M18 22h44l-4 62H22L18 22Z"/><path d="M26 22l4-8h20l4 8"/><circle cx="40" cy="54" r="9"/></svg>';
      }

      if (bagCtaBtn && bagLinkEl) {
        const varId = Number(m.variantId || 0);
        if (varId > 0) {
          bagCtaBtn.hidden = false;
          bagCtaBtn.dataset.variantId = String(varId);
          bagCtaBtn.textContent = `Add Roast (${m.productPrice || ''})`.trim();
          bagLinkEl.hidden = true;
        } else {
          bagCtaBtn.hidden = true;
          bagLinkEl.hidden = false;
          bagLinkEl.href = m.productUrl || '/collections/all';
        }
      }
    }

    function setGroupActive(btns, clicked) {
      btns.forEach((b) => {
        const active = b === clicked;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
    }

    methodBtns.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        activeIdx = idx;
        setGroupActive(methodBtns, btn);
        update();
      });
    });

    cupBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        cups = Number(btn.dataset.btBcCups || 2);
        setGroupActive(cupBtns, btn);
        update();
      });
    });

    strengthBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        strengthMult = Number(btn.dataset.btBcStrength || 1);
        setGroupActive(strengthBtns, btn);
        update();
      });
    });

    if (bagCtaBtn) {
      bagCtaBtn.addEventListener('click', async () => {
        const varId = Number(bagCtaBtn.dataset.variantId || 0);
        if (!varId) return;
        const original = bagCtaBtn.textContent;
        bagCtaBtn.disabled = true;
        bagCtaBtn.textContent = 'Adding...';
        try {
          const res = await fetch(`${routes.cart_add_url}.js`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({
              id: varId,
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
            drawer.open(bagCtaBtn);
            drawer.showError(data.description || 'Could not add coffee bag.');
          }
        } catch {
          // Ignore silent network failure
        } finally {
          bagCtaBtn.disabled = false;
          bagCtaBtn.textContent = original;
        }
      });
    }

    update();
  }

  function boot() {
    document.querySelectorAll('[data-bt-brew-calc]').forEach(initBrewCalc);
  }

  document.addEventListener('DOMContentLoaded', boot);
  document.addEventListener('shopify:section:load', boot);
})();
