(() => {
  const routes = window.routes || { cart_add_url: '/cart/add', cart_url: '/cart' };

  function initSkinQuiz(root) {
    if (root.dataset.btSqInit === 'true') return;
    root.dataset.btSqInit = 'true';

    const dataNode = root.querySelector('[data-bt-sq-matches]');
    let matches = [];
    try {
      matches = JSON.parse(dataNode ? dataNode.textContent : '[]');
    } catch {
      matches = [];
    }

    const steps = [...root.querySelectorAll('[data-bt-sq-step]')];
    const resultEl = root.querySelector('[data-bt-sq-result]');
    const barEl = root.querySelector('[data-bt-sq-progress]');
    const stepLabel = root.querySelector('[data-bt-sq-step-label]');
    const backBtn = root.querySelector('[data-bt-sq-back]');
    const retakeBtn = root.querySelector('[data-bt-sq-retake]');
    const addBundleBtn = root.querySelector('[data-bt-sq-add-bundle]');

    let currentStep = 0;
    const answers = {};
    let activeMatch = matches[0] || null;

    function updateProgress() {
      const total = steps.length || 3;
      const pct = resultEl && !resultEl.hidden ? 100 : ((currentStep + 1) / total) * 100;
      if (barEl) barEl.style.width = `${pct}%`;
      if (stepLabel) {
        stepLabel.textContent = resultEl && !resultEl.hidden ? 'Your Match Ready' : `Step ${currentStep + 1} of ${total}`;
      }
      if (backBtn) {
        backBtn.hidden = currentStep === 0 && (!resultEl || resultEl.hidden);
      }
    }

    function showStep(index) {
      currentStep = Math.max(0, Math.min(steps.length - 1, index));
      steps.forEach((step, idx) => {
        step.hidden = idx !== currentStep;
      });
      if (resultEl) resultEl.hidden = true;
      updateProgress();
    }

    function scoreMatch(item) {
      let score = 0;
      if (answers.goal && item.goal === answers.goal) score += 3;
      if (answers.skin && item.skin === answers.skin) score += 2;
      if (answers.finish && item.finish === answers.finish) score += 2;
      return score;
    }

    function renderProductCard(prod, role) {
      if (!prod) return '';
      const imgMarkup = prod.image
        ? `<img src="${prod.image}" alt="${prod.title.replace(/"/g, '&quot;')}" loading="lazy" width="320" height="400">`
        : `<svg viewBox="0 0 120 140" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true" focusable="false"><rect x="38" y="34" width="44" height="76" rx="10"/><rect x="48" y="20" width="24" height="14" rx="3"/><circle cx="60" cy="70" r="10"/></svg>`;
      return `
        <div class="bt-sq__prod-card">
          <div class="bt-sq__prod-media">${imgMarkup}</div>
          <span class="bt-sq__prod-role">${role}</span>
          <a class="bt-sq__prod-title" href="${prod.url || '#'}">${prod.title}</a>
          <div class="bt-sq__prod-price">${prod.price || ''}</div>
        </div>
      `;
    }

    function showResult() {
      let best = matches[0] || null;
      let bestScore = -1;
      for (const item of matches) {
        const sc = scoreMatch(item);
        if (sc > bestScore) {
          bestScore = sc;
          best = item;
        }
      }
      activeMatch = best;
      steps.forEach((s) => {
        s.hidden = true;
      });
      if (!resultEl || !best) return;

      const setText = (sel, text) => {
        const el = resultEl.querySelector(sel);
        if (el) el.textContent = text;
      };
      setText('[data-bt-sq-badge]', best.badge || 'Tailored Match');
      setText('[data-bt-sq-score]', `${Math.min(99, 86 + bestScore * 2)}% skin compatibility`);
      setText('[data-bt-sq-title]', best.title || 'Custom Daily Routine');
      setText('[data-bt-sq-desc]', best.description || '');

      const tagsEl = resultEl.querySelector('[data-bt-sq-tags]');
      if (tagsEl) {
        const tags = [answers.goal, answers.skin, answers.finish, ...(best.notes || [])].filter(Boolean);
        tagsEl.innerHTML = tags.map((t) => `<span class="bt-sq__tag">${t}</span>`).join('');
      }

      const gridEl = resultEl.querySelector('[data-bt-sq-products]');
      if (gridEl) {
        const cards = [
          renderProductCard(best.primary, 'Step 1 · Core Match'),
          renderProductCard(best.secondary, 'Step 2 · Booster'),
        ]
          .filter(Boolean)
          .join('');
        gridEl.innerHTML = cards;
      }

      const collectionLink = resultEl.querySelector('[data-bt-sq-explore]');
      if (collectionLink) {
        collectionLink.href = best.collectionUrl || '/collections/all';
        collectionLink.textContent = best.ctaLabel || 'Explore Routine';
      }

      if (addBundleBtn) {
        const variantIds = [best.primary?.variantId, best.secondary?.variantId].filter(Boolean);
        addBundleBtn.hidden = variantIds.length === 0;
        addBundleBtn.dataset.variantIds = variantIds.join(',');
      }

      resultEl.hidden = false;
      updateProgress();
    }

    root.addEventListener('click', (e) => {
      const opt = e.target.closest('[data-bt-sq-choice]');
      if (opt) {
        const key = opt.dataset.btSqKey;
        const val = opt.dataset.btSqChoice;
        if (key) answers[key] = val;
        const wrap = opt.closest('[data-bt-sq-step]');
        wrap?.querySelectorAll('[data-bt-sq-choice]').forEach((b) => b.classList.remove('is-selected'));
        opt.classList.add('is-selected');
        if (currentStep + 1 < steps.length) {
          showStep(currentStep + 1);
        } else {
          showResult();
        }
      }
    });

    if (backBtn) {
      backBtn.addEventListener('click', () => {
        if (resultEl && !resultEl.hidden) {
          showStep(steps.length - 1);
        } else if (currentStep > 0) {
          showStep(currentStep - 1);
        }
      });
    }

    if (retakeBtn) {
      retakeBtn.addEventListener('click', () => showStep(0));
    }

    if (addBundleBtn) {
      addBundleBtn.addEventListener('click', async () => {
        const ids = (addBundleBtn.dataset.variantIds || '')
          .split(',')
          .map((n) => Number(n.trim()))
          .filter((n) => n > 0);
        if (!ids.length) return;
        const original = addBundleBtn.textContent;
        addBundleBtn.setAttribute('aria-disabled', 'true');
        addBundleBtn.textContent = 'Adding...';
        try {
          const res = await fetch(`${routes.cart_add_url}.js`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({
              items: ids.map((id) => ({ id, quantity: 1 })),
              sections: 'cart-icon-bubble',
              sections_url: window.location.pathname,
            }),
          });
          const data = await res.json();
          const drawer = document.querySelector('bt-cart-drawer');
          if (res.ok && !data.status && drawer) {
            await drawer.renderContents(data);
          } else if (drawer) {
            drawer.open(addBundleBtn);
            drawer.showError(data.description || 'Could not add matched routine.');
          }
        } catch {
          // Silent fallback
        } finally {
          addBundleBtn.removeAttribute('aria-disabled');
          addBundleBtn.textContent = original;
        }
      });
    }

    showStep(0);
  }

  function boot() {
    document.querySelectorAll('[data-bt-skin-quiz]').forEach(initSkinQuiz);
  }

  document.addEventListener('DOMContentLoaded', boot);
  document.addEventListener('shopify:section:load', boot);
})();
