/**
 * Collection page enhancements: Grid/List view toggle, columns switcher, and AJAX Load More.
 */
(() => {
  const VIEW_KEY = 'bt_collection_view';
  const COLS_KEY = 'bt_collection_cols';

  function applySavedLayout() {
    const grid = document.getElementById('product-grid');
    if (!grid || !grid.classList.contains('bt-collection-grid')) return;

    let savedView = '';
    try {
      savedView = window.localStorage.getItem(VIEW_KEY) || '';
    } catch {
      savedView = '';
    }

    const defaultView = grid.getAttribute('data-default-view') || 'grid';
    const view = savedView === 'list' || savedView === 'grid' ? savedView : defaultView;
    grid.classList.toggle('bt-collection-grid--list', view === 'list');

    document.querySelectorAll('[data-bt-view-btn]').forEach((btn) => {
      const isMatch = btn.getAttribute('data-bt-view-btn') === view;
      btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
      btn.classList.toggle('is-active', isMatch);
    });

    let savedCols = '';
    try {
      savedCols = window.localStorage.getItem(COLS_KEY) || '';
    } catch {
      savedCols = '';
    }
    if (savedCols && ['2', '3', '4', '5'].includes(savedCols)) {
      grid.style.setProperty('--bt-cols-desktop', savedCols);
      document.querySelectorAll('[data-bt-cols-btn]').forEach((btn) => {
        const isMatch = btn.getAttribute('data-bt-cols-btn') === savedCols;
        btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
        btn.classList.toggle('is-active', isMatch);
      });
    }
  }

  document.addEventListener('click', async (event) => {
    const viewBtn = event.target.closest('[data-bt-view-btn]');
    if (viewBtn) {
      const view = viewBtn.getAttribute('data-bt-view-btn');
      try {
        window.localStorage.setItem(VIEW_KEY, view);
      } catch {
        // Ignore storage errors
      }
      applySavedLayout();
      return;
    }

    const colsBtn = event.target.closest('[data-bt-cols-btn]');
    if (colsBtn) {
      const cols = colsBtn.getAttribute('data-bt-cols-btn');
      try {
        window.localStorage.setItem(COLS_KEY, cols);
        window.localStorage.setItem(VIEW_KEY, 'grid');
      } catch {
        // Ignore storage errors
      }
      applySavedLayout();
      return;
    }

    const loadMoreBtn = event.target.closest('[data-bt-load-more]');
    if (loadMoreBtn) {
      const nextUrl = loadMoreBtn.getAttribute('data-next-url');
      const sectionId = loadMoreBtn.getAttribute('data-section-id');
      if (!nextUrl || !sectionId || loadMoreBtn.disabled) return;

      loadMoreBtn.disabled = true;
      const originalText = loadMoreBtn.textContent;
      loadMoreBtn.textContent = 'Loading...';

      try {
        const separator = nextUrl.includes('?') ? '&' : '?';
        const res = await fetch(`${nextUrl}${separator}section_id=${encodeURIComponent(sectionId)}`);
        if (!res.ok) throw new Error('Failed to load more products');
        const html = await res.text();
        const doc = new DOMParser().parseFromString(html, 'text/html');

        const currentGrid = document.getElementById('product-grid');
        const newItems = doc.querySelectorAll('#product-grid > li');
        if (currentGrid && newItems.length) {
          newItems.forEach((item) => {
            item.classList.add('scroll-trigger--cancel');
            currentGrid.appendChild(item);
          });
        }

        const currentWrap = document.getElementById('bt-load-more-wrap');
        const nextWrap = doc.getElementById('bt-load-more-wrap');
        if (currentWrap && nextWrap) {
          currentWrap.innerHTML = nextWrap.innerHTML;
        } else if (currentWrap) {
          currentWrap.remove();
        }

        document.dispatchEvent(new CustomEvent('bt:collection:updated'));
      } catch (err) {
        console.error(err);
        loadMoreBtn.disabled = false;
        loadMoreBtn.textContent = originalText;
      }
    }
  });

  document.addEventListener('DOMContentLoaded', applySavedLayout);
  document.addEventListener('shopify:section:load', applySavedLayout);
  document.addEventListener('bt:collection:updated', applySavedLayout);
})();
