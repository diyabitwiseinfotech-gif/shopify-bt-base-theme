(() => {
  'use strict';

  const hoverMedia = window.matchMedia('(hover: hover) and (pointer: fine)');
  const desktopMedia = window.matchMedia('(min-width: 990px)');
  const FOCUSABLE = 'a[href], button:not([disabled]), select:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

  function hydrateImages(scope) {
    if (!scope) return;
    scope.querySelectorAll('img[data-bt-lazy-src]').forEach((img) => {
      const src = img.getAttribute('data-bt-lazy-src');
      const srcset = img.getAttribute('data-bt-lazy-srcset');
      if (src) {
        img.src = src;
        img.removeAttribute('data-bt-lazy-src');
      }
      if (srcset) {
        img.srcset = srcset;
        img.removeAttribute('data-bt-lazy-srcset');
      }
      img.classList.add('is-loaded');
    });
  }

  function swapPreview(container, sourceEl) {
    if (!container || !sourceEl) return;
    const img = container.querySelector('[data-bt-preview-img]');
    if (!img) return;
    const nextSrc = sourceEl.getAttribute('data-bt-preview-src') || container.getAttribute('data-bt-default-preview') || '';
    const nextAlt = sourceEl.getAttribute('data-bt-preview-alt') || sourceEl.textContent.trim();
    const titleEl = container.querySelector('[data-bt-preview-title]');
    if (titleEl && nextAlt) titleEl.textContent = nextAlt;

    const wrap = img.closest('[data-bt-preview-wrap]');
    if (nextSrc) {
      if (img.src !== nextSrc) img.src = nextSrc;
      img.alt = nextAlt || '';
      img.hidden = false;
      if (wrap) wrap.classList.remove('is-empty');
    } else {
      img.hidden = true;
      if (wrap) wrap.classList.add('is-empty');
    }
  }

  function getFocusable(root) {
    return Array.from(root.querySelectorAll(FOCUSABLE)).filter((el) => {
      return el.offsetParent !== null || el === document.activeElement;
    });
  }

  function setPageInert(locked) {
    document.body.classList.toggle('bt-menu-modal-open', locked);
    const main = document.getElementById('MainContent');
    const footer = document.querySelector('footer');
    [main, footer].forEach((node) => {
      if (!node) return;
      if (locked) node.setAttribute('aria-hidden', 'true');
      else node.removeAttribute('aria-hidden');
    });
  }

  function initMenuRoot(root) {
    if (!root || root.dataset.btMenuInit === '1') return;
    root.dataset.btMenuInit = '1';

    let activeModal = null;
    let modalReturnTrigger = null;

    const getItems = () => Array.from(root.querySelectorAll('[data-bt-menu-item]'));

    function closeItem(item, returnFocus = false) {
      if (!item) return;
      const trigger = item.querySelector('[data-bt-menu-trigger]');
      const panel = item.querySelector('[data-bt-menu-panel]');
      if (item._hoverOpenTimer) {
        clearTimeout(item._hoverOpenTimer);
        item._hoverOpenTimer = null;
      }
      if (item._hoverCloseTimer) {
        clearTimeout(item._hoverCloseTimer);
        item._hoverCloseTimer = null;
      }
      item.classList.remove('is-open');
      if (trigger) trigger.setAttribute('aria-expanded', 'false');
      if (panel) panel.hidden = true;
      if (activeModal === panel) {
        activeModal = null;
        setPageInert(false);
      }
      if (returnFocus && trigger) trigger.focus();
    }

    function openItem(item) {
      if (!item) return;
      getItems().forEach((other) => {
        if (other !== item) closeItem(other, false);
      });
      const trigger = item.querySelector('[data-bt-menu-trigger]');
      const panel = item.querySelector('[data-bt-menu-panel]');
      if (!trigger || !panel) return;
      panel.hidden = false;
      item.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');
      hydrateImages(panel);
      if (panel.dataset.btMenuModal === 'true') {
        activeModal = panel;
        modalReturnTrigger = trigger;
        setPageInert(true);
        const closeBtn = panel.querySelector('[data-bt-menu-close]') || getFocusable(panel)[0];
        if (closeBtn) requestAnimationFrame(() => closeBtn.focus());
      }
    }

    function closeAllOverlays(returnFocus = false) {
      getItems().forEach((item) => closeItem(item, false));
      root.querySelectorAll('[data-bt-menu-overlay].is-open').forEach((overlay) => {
        overlay.classList.remove('is-open');
        overlay.hidden = true;
        const opener = root.querySelector(`[aria-controls="${overlay.id}"]`);
        if (opener) opener.setAttribute('aria-expanded', 'false');
        if (activeModal === overlay) {
          activeModal = null;
          setPageInert(false);
        }
        if (returnFocus && (modalReturnTrigger || opener)) {
          (modalReturnTrigger || opener).focus();
        }
      });
      modalReturnTrigger = null;
    }

    function openOverlay(overlay, opener) {
      if (!overlay) return;
      closeAllOverlays(false);
      overlay.hidden = false;
      overlay.classList.add('is-open');
      if (opener) opener.setAttribute('aria-expanded', 'true');
      hydrateImages(overlay);
      activeModal = overlay;
      modalReturnTrigger = opener || null;
      setPageInert(true);
      const firstTarget = overlay.querySelector('[data-bt-menu-close]') || getFocusable(overlay)[0];
      if (firstTarget) requestAnimationFrame(() => firstTarget.focus());
    }

    root.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-bt-menu-trigger]');
      if (trigger && root.contains(trigger)) {
        const overlayId = trigger.getAttribute('aria-controls');
        const overlay = overlayId ? document.getElementById(overlayId) : null;
        if (overlay && overlay.hasAttribute('data-bt-menu-overlay')) {
          e.preventDefault();
          if (overlay.classList.contains('is-open')) closeAllOverlays(true);
          else openOverlay(overlay, trigger);
          return;
        }
        const item = trigger.closest('[data-bt-menu-item]');
        if (item) {
          e.preventDefault();
          const isOpen = item.classList.contains('is-open');
          if (isOpen) closeItem(item, false);
          else openItem(item);
          return;
        }
      }

      if (e.target.closest('[data-bt-menu-close], [data-bt-menu-backdrop]')) {
        closeAllOverlays(true);
        return;
      }

      const tab = e.target.closest('[data-bt-menu-tab]');
      if (tab && root.contains(tab)) {
        const group = tab.closest('[data-bt-menu-tabs]') || tab.closest('[data-bt-menu-panel], [data-bt-menu-overlay]') || root;
        const targetId = tab.getAttribute('aria-controls');
        group.querySelectorAll('[data-bt-menu-tab]').forEach((btn) => {
          const on = btn === tab;
          btn.setAttribute('aria-selected', on ? 'true' : 'false');
          btn.tabIndex = on ? 0 : -1;
          btn.classList.toggle('is-active', on);
        });
        group.querySelectorAll('[data-bt-menu-tabpanel]').forEach((tp) => {
          const on = tp.id === targetId;
          tp.hidden = !on;
          tp.classList.toggle('is-active', on);
          if (on) hydrateImages(tp);
        });
        return;
      }

      const acc = e.target.closest('[data-bt-acc-trigger]');
      if (acc && root.contains(acc)) {
        const panelId = acc.getAttribute('aria-controls');
        const accPanel = panelId ? document.getElementById(panelId) : acc.nextElementSibling;
        if (accPanel) {
          const next = acc.getAttribute('aria-expanded') !== 'true';
          acc.setAttribute('aria-expanded', next ? 'true' : 'false');
          accPanel.hidden = !next;
          acc.classList.toggle('is-open', next);
          if (next) hydrateImages(accPanel);
        }
      }
    });

    getItems().forEach((item) => {
      item.addEventListener('pointerenter', (e) => {
        if (!hoverMedia.matches || e.pointerType === 'touch') return;
        if (item._hoverCloseTimer) {
          clearTimeout(item._hoverCloseTimer);
          item._hoverCloseTimer = null;
        }
        if (item.classList.contains('is-open')) return;
        item._hoverOpenTimer = setTimeout(() => openItem(item), 120);
      });

      item.addEventListener('pointerleave', (e) => {
        if (!hoverMedia.matches || e.pointerType === 'touch') return;
        if (item._hoverOpenTimer) {
          clearTimeout(item._hoverOpenTimer);
          item._hoverOpenTimer = null;
        }
        item._hoverCloseTimer = setTimeout(() => closeItem(item, false), 220);
      });

      item.addEventListener('focusout', (e) => {
        if (!desktopMedia.matches) return;
        const next = e.relatedTarget;
        if (next && item.contains(next)) return;
        requestAnimationFrame(() => {
          if (!item.contains(document.activeElement) && activeModal === null) {
            closeItem(item, false);
          }
        });
      });
    });

    const handlePreview = (e) => {
      const link = e.target.closest('[data-bt-preview-src]');
      if (!link || !root.contains(link)) return;
      const scope = link.closest('[data-bt-menu-panel], [data-bt-menu-overlay]');
      if (scope) swapPreview(scope, link);
    };
    root.addEventListener('pointerenter', handlePreview, true);
    root.addEventListener('focusin', handlePreview);

    root.addEventListener('keydown', (e) => {
      const tab = e.target.closest('[data-bt-menu-tab]');
      if (tab && (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === 'Home' || e.key === 'End')) {
        const group = tab.closest('[data-bt-menu-tabs]') || root;
        const tabs = Array.from(group.querySelectorAll('[data-bt-menu-tab]'));
        const idx = tabs.indexOf(tab);
        if (idx !== -1 && tabs.length > 1) {
          e.preventDefault();
          let nextIdx = idx;
          if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
          else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
          else if (e.key === 'Home') nextIdx = 0;
          else if (e.key === 'End') nextIdx = tabs.length - 1;
          tabs[nextIdx].click();
          tabs[nextIdx].focus();
        }
        return;
      }

      if (e.key === 'Escape') {
        if (activeModal) {
          e.preventDefault();
          closeAllOverlays(true);
          return;
        }
        const openItemEl = getItems().find((it) => it.classList.contains('is-open'));
        if (openItemEl) {
          e.preventDefault();
          closeItem(openItemEl, true);
        }
        return;
      }

      if (e.key === 'Tab' && activeModal) {
        const focusables = getFocusable(activeModal);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    document.addEventListener('pointerdown', (e) => {
      if (!root.contains(e.target) && !activeModal) {
        getItems().forEach((item) => closeItem(item, false));
      }
    });

    const onBreakpointChange = () => closeAllOverlays(false);
    if (typeof desktopMedia.addEventListener === 'function') {
      desktopMedia.addEventListener('change', onBreakpointChange);
    } else {
      window.addEventListener('resize', onBreakpointChange);
    }
  }

  function boot() {
    document.querySelectorAll('[data-bt-menu-root]').forEach(initMenuRoot);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
  document.addEventListener('shopify:section:load', boot);
})();
