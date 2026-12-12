(() => {
  'use strict';

  const ENTRY_COOKIE = 'bt_age_verified';
  const SESSION_KEY = 'bt_preloader_seen';
  const CRAWLER_RE = /bot|crawl|spider|slurp|googlebot|bingbot|yandex|duckduckbot|baiduspider|facebookexternalhit/i;

  function hasCookie(name) {
    return document.cookie.split(';').some((pair) => pair.trim().startsWith(`${name}=1`));
  }

  function setCookie(name, value, days) {
    const maxAge = Math.max(1, parseInt(days, 10) || 30) * 86400;
    document.cookie = `${name}=${value}; max-age=${maxAge}; path=/; SameSite=Lax`;
  }

  function dismissEntry(el) {
    el.classList.add('is-dismissed');
    const delay = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 260;
    setTimeout(() => {
      el.setAttribute('hidden', '');
    }, delay);
  }

  function initEntryScreen() {
    const el = document.querySelector('[data-bt-entry-screen]');
    if (!el || el.dataset.btEntryBound === 'true') return;
    el.dataset.btEntryBound = 'true';

    const mode = el.dataset.entryMode || 'off';
    const isBot = CRAWLER_RE.test(navigator.userAgent || '');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (mode === 'preloader') {
      if (isBot || reduced || sessionStorage.getItem(SESSION_KEY) === '1') {
        el.setAttribute('hidden', '');
        return;
      }
      el.removeAttribute('hidden');
      const ms = Math.min(900, Math.max(300, parseInt(el.dataset.preloaderMs, 10) || 600));
      sessionStorage.setItem(SESSION_KEY, '1');
      setTimeout(() => dismissEntry(el), ms);
      return;
    }

    if (mode === 'age_gate') {
      if (isBot || hasCookie(ENTRY_COOKIE)) {
        el.setAttribute('hidden', '');
        return;
      }

      el.removeAttribute('hidden');
      const confirmBtn = el.querySelector('[data-bt-entry-confirm]');
      const declineBtn = el.querySelector('[data-bt-entry-decline]');
      const noticeEl = el.querySelector('[data-bt-entry-notice]');
      const days = parseInt(el.dataset.cookieDays, 10) || 30;
      const declineMsg = el.dataset.declineMsg || 'You must meet the minimum age to view this store.';

      if (confirmBtn) {
        confirmBtn.focus();
        confirmBtn.addEventListener('click', () => {
          setCookie(ENTRY_COOKIE, '1', days);
          dismissEntry(el);
          const main = document.getElementById('MainContent');
          if (main) main.focus({ preventScroll: true });
        });
      }

      if (declineBtn) {
        declineBtn.addEventListener('click', () => {
          if (noticeEl) noticeEl.textContent = declineMsg;
        });
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initEntryScreen, { once: true });
  } else {
    initEntryScreen();
  }
})();
