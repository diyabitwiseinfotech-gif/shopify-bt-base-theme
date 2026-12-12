(() => {
  const STORAGE_KEY = 'bt_garage_vehicle';

  function syncVehicleUI(val) {
    document.querySelectorAll('[data-bt-vehicle-select]').forEach((sel) => {
      if (val && [...sel.options].some((o) => o.value === val)) sel.value = val;
    });
    const label = val
      ? document.querySelector(`[data-bt-vehicle-select] option[value="${CSS.escape(val)}"]`)?.textContent?.trim() || val
      : '';
    window.dispatchEvent(new CustomEvent('bt:vehicle:changed', { detail: { handle: val || '', label } }));
    document.querySelectorAll('[data-bt-fitment-badge]').forEach((badge) => {
      const textEl = badge.querySelector('[data-bt-fitment-text]');
      const prodTags = (badge.dataset.productTags || '').toLowerCase().split(',').map((s) => s.trim());
      if (!val) {
        badge.setAttribute('data-state', 'empty');
        if (textEl) textEl.textContent = badge.dataset.emptyLabel || 'Select your vehicle in the header bar to verify fitment';
      } else if (prodTags.includes(val.toLowerCase()) || prodTags.includes('universal')) {
        badge.setAttribute('data-state', 'match');
        if (textEl) textEl.textContent = `Verified Fit: ${label || val}`;
      } else {
        badge.setAttribute('data-state', 'check');
        if (textEl) textEl.textContent = `Check Fitment for ${label || val} (see spec sheet below)`;
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    let saved = '';
    try { saved = localStorage.getItem(STORAGE_KEY) || ''; } catch {}
    syncVehicleUI(saved);
  });

  document.addEventListener('change', (e) => {
    const sel = e.target.closest('[data-bt-vehicle-select]');
    if (!sel) return;
    const val = sel.value || '';
    try {
      if (val) localStorage.setItem(STORAGE_KEY, val);
      else localStorage.removeItem(STORAGE_KEY);
    } catch {}
    syncVehicleUI(val);
  });

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-bt-vehicle-go]');
    if (!btn) return;
    const wrap = btn.closest('[data-bt-header-vehicle]');
    const sel = wrap?.querySelector('[data-bt-vehicle-select]');
    const handle = sel?.value;
    if (handle) {
      window.location.href = `/collections/${encodeURIComponent(handle)}`;
    }
  });
})();
