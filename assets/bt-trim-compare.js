(() => {
  function initTrimCompare(root) {
    if (root.dataset.btTcInit === 'true') return;
    root.dataset.btTcInit = 'true';

    const diffBtn = root.querySelector('[data-bt-tc-diff-toggle]');
    if (!diffBtn) return;

    diffBtn.addEventListener('click', () => {
      const onlyDiff = diffBtn.getAttribute('aria-pressed') !== 'true';
      diffBtn.setAttribute('aria-pressed', String(onlyDiff));

      const cards = [...root.querySelectorAll('[data-bt-tc-card]')];
      if (cards.length < 2) return;

      const rowKeys = [...new Set(cards.flatMap((c) => [...c.querySelectorAll('[data-bt-spec-key]')].map((r) => r.dataset.btSpecKey)))];
      rowKeys.forEach((key) => {
        const rows = cards.map((c) => c.querySelector(`[data-bt-spec-key="${key}"]`)).filter(Boolean);
        const vals = rows.map((r) => r.querySelector('dd')?.textContent.trim().toLowerCase() || '');
        const allSame = new Set(vals).size <= 1;
        rows.forEach((r) => {
          r.hidden = onlyDiff && allSame;
        });
      });
    });
  }

  function boot() {
    document.querySelectorAll('[data-bt-trim-compare]').forEach(initTrimCompare);
  }

  document.addEventListener('DOMContentLoaded', boot);
  document.addEventListener('shopify:section:load', boot);
})();
