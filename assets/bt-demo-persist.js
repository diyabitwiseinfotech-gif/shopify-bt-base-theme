(() => {
  'use strict';

  const cfg = window.__btDemoConfig;
  if (!cfg || !cfg.activeKey || !cfg.profiles) return;

  const active = cfg.activeKey;
  const p = cfg.profiles[active];
  if (!p) return;

  const loadedCss = new Set();

  function ensureCss(key) {
    const href = cfg.cssMap && cfg.cssMap[key];
    if (!href || loadedCss.has(href)) return;
    loadedCss.add(href);
    const clean = href.split('?')[0];
    if (document.querySelector(`link[href*="${clean.split('/').pop()}"]`)) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    document.head.appendChild(link);
  }

  function replacePrefixedClass(el, prefix, nextSuffix) {
    if (!el || !nextSuffix) return;
    const toRemove = [];
    el.classList.forEach((cls) => {
      if (cls.startsWith(prefix)) toRemove.push(cls);
    });
    toRemove.forEach((cls) => el.classList.remove(cls));
    el.classList.add(`${prefix}${nextSuffix}`);
  }

  function syncCatalogLinks() {
    if (!p.catalogUrl) return;
    const normPath = window.location.pathname.replace(/\/+$/, '') || '/';
    const catPath = new URL(p.catalogUrl, window.location.origin).pathname.replace(/\/+$/, '') || '/';
    document
      .querySelectorAll('[data-bt-catalog-link], a#HeaderMenu-catalog, a#HeaderDrawer-catalog')
      .forEach((link) => {
        link.setAttribute('href', p.catalogUrl);
        const isCurrent = normPath === catPath;
        if (isCurrent) {
          link.setAttribute('aria-current', 'page');
        } else {
          link.removeAttribute('aria-current');
        }
        const labelSpan = link.querySelector('span');
        if (labelSpan) labelSpan.classList.toggle('header__active-menu-item', isCurrent);
        if (link.classList.contains('menu-drawer__menu-item')) {
          link.classList.toggle('menu-drawer__menu-item--active', isCurrent);
        }
      });
  }

  function applyStructuralSync() {
    ensureCss(p.headerLayout);
    ensureCss(p.menuStyle);
    ensureCss(p.cardStyle);
    ensureCss(p.cartStyle);

    const hdr = document.querySelector('header.bt-header');
    if (hdr) {
      replacePrefixedClass(hdr, 'bt-header--', p.headerLayout);
      if (p.menuStyle) hdr.setAttribute('data-bt-menu-style', p.menuStyle);
    }

    const ftr = document.querySelector('footer.bt-footer');
    if (ftr) {
      replacePrefixedClass(ftr, 'bt-footer--layout-', p.footerLayout);
      replacePrefixedClass(ftr, 'bt-footer--tone-', p.footerTone);
      ftr.classList.remove('color-scheme-2', 'color-scheme-4');
      ftr.classList.add(p.footerTone === 'dark' ? 'color-scheme-4' : 'color-scheme-2');
    }

    document.querySelectorAll('.bt-card').forEach((card) => {
      replacePrefixedClass(card, 'bt-card--', p.cardStyle);
    });

    const col = document.querySelector('collection-component[class*="bt-collection-layout--"]');
    if (col) {
      ensureCss(p.collectionLayout);
      replacePrefixedClass(col, 'bt-collection-layout--', p.collectionLayout);
      const callout = col.querySelector('.bt-collection-editorial-callout');
      if (callout && active !== 'beauty') {
        callout.style.display = 'none';
      }
    }

    const prod = document.querySelector('.product[class*="bt-product-layout--"]');
    if (prod) {
      ensureCss(p.productLayout);
      replacePrefixedClass(prod, 'bt-product-layout--', p.productLayout);
      const routine = prod.querySelector('[data-bt-routine-builder]');
      if (routine && active !== 'beauty') {
        routine.style.display = 'none';
      }
      const relHeading = document.querySelector('.related-products__heading');
      if (relHeading && active !== 'beauty' && /routine/i.test(relHeading.textContent)) {
        relHeading.textContent = 'You May Also Like';
      }
    }

    const drawer = document.querySelector('bt-cart-drawer');
    if (drawer) {
      replacePrefixedClass(drawer, 'bt-drawer--', p.cartStyle);
      const titleEl = drawer.querySelector('#BtCartDrawerTitle');
      const countEl = drawer.querySelector('[data-bt-drawer-count]');
      if (titleEl && countEl) {
        const prefix = p.cartStyle === 'loadout-xp-drawer' ? 'Active Loadout (' : 'Shopping Cart (';
        if (titleEl.firstChild && titleEl.firstChild.nodeType === 3) {
          titleEl.firstChild.textContent = prefix;
        }
      }
    }

    const cartPage = document.querySelector('cart-items[class*="bt-cart-page--"]');
    if (cartPage) {
      replacePrefixedClass(cartPage, 'bt-cart-page--', p.cartStyle);
    }

    // Sync Catalog link to active niche collection (and clear false active underline)
    syncCatalogLinks();

    // Sync contextual Shop mega/drawer submenu when on non-home-* inner pages
    const tplWrap = document.getElementById('bt-demo-shop-templates');
    if (tplWrap) {
      const megaTpl = tplWrap.querySelector(`template[data-bt-shop-mega="${active}"]`);
      if (megaTpl) {
        const shopSummary = [...document.querySelectorAll('.header__inline-menu summary')].find(
          (el) => el.textContent.replace(/\s+/g, ' ').trim().toLowerCase() === 'shop'
        );
        const shopList = shopSummary && shopSummary.closest('details')?.querySelector('ul.mega-menu__list, ul.header__submenu');
        if (shopList) {
          shopList.innerHTML = megaTpl.innerHTML;
        }
      }
      const drawerTpl = tplWrap.querySelector(`template[data-bt-shop-drawer="${active}"]`);
      if (drawerTpl) {
        const drawerList = document.querySelector('#link-shop ul.menu-drawer__menu');
        if (drawerList) {
          drawerList.innerHTML = drawerTpl.innerHTML;
        }
      }
    }
  }

  function init() {
    syncCatalogLinks();
    if (cfg.isHomeIndex && active === cfg.rootKey) return;
    applyStructuralSync();

    const gridHost = document.getElementById('ProductGridContainer');
    if (gridHost) {
      const mo = new MutationObserver(() => applyStructuralSync());
      mo.observe(gridHost, { childList: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
