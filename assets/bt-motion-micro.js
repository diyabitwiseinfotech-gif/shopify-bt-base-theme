(() => {
  'use strict';

  const root = document.documentElement;
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const desktopQuery = window.matchMedia('(min-width: 990px)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const magSelector = '.bt-btn, .bt-hero__btn, .bt-promo__btn, .bt-compare-fab';
  let bound = false;

  function initMicroInteractions() {
    if (bound || reducedMotionQuery.matches || (root.dataset.btMotion || 'off') === 'off') return;
    bound = true;

    document.addEventListener(
      'pointermove',
      (e) => {
        if (reducedMotionQuery.matches || !finePointer.matches) return;

        if (root.dataset.btMagnetic === 'true') {
          const btn = e.target.closest(magSelector);
          if (btn && !btn.closest('.bt-calm-transactional')) {
            const rect = btn.getBoundingClientRect();
            const dx = ((e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)) * 5;
            const dy = ((e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)) * 4;
            btn.style.setProperty('--bt-mag-x', `${Math.max(-6, Math.min(6, dx)).toFixed(2)}px`);
            btn.style.setProperty('--bt-mag-y', `${Math.max(-5, Math.min(5, dy)).toFixed(2)}px`);
          }
        }

        if (root.dataset.btTilt === 'true' && desktopQuery.matches) {
          const card = e.target.closest('.bt-card');
          if (card && !card.closest('.bt-calm-transactional')) {
            const rect = card.getBoundingClientRect();
            const px = (e.clientX - rect.left) / rect.width - 0.5;
            const py = (e.clientY - rect.top) / rect.height - 0.5;
            card.classList.add('is-tilting');
            card.style.setProperty('--bt-tilt-rx', `${(-py * 7).toFixed(2)}deg`);
            card.style.setProperty('--bt-tilt-ry', `${(px * 7).toFixed(2)}deg`);
          }
        }
      },
      { passive: true }
    );

    document.addEventListener(
      'pointerout',
      (e) => {
        const btn = e.target.closest && e.target.closest(magSelector);
        if (btn && !btn.contains(e.relatedTarget)) {
          btn.style.removeProperty('--bt-mag-x');
          btn.style.removeProperty('--bt-mag-y');
        }
        const card = e.target.closest && e.target.closest('.bt-card');
        if (card && !card.contains(e.relatedTarget)) {
          card.classList.remove('is-tilting');
          card.style.removeProperty('--bt-tilt-rx');
          card.style.removeProperty('--bt-tilt-ry');
        }
      },
      { passive: true }
    );

    document.addEventListener('submit', (e) => {
      if (reducedMotionQuery.matches || root.dataset.btFlyCart !== 'true') return;
      const form = e.target.closest('form[data-bt-atc-form], product-form form, form[action*="/cart/add"]');
      const cartIcon = document.getElementById('cart-icon-bubble');
      if (!form || !cartIcon) return;

      const card = form.closest('.bt-card');
      const section = form.closest('section, .product');
      const srcImg =
        (card && card.querySelector('.bt-card__img:not(.bt-card__img--hover)')) ||
        (section && section.querySelector('.product__media img, .product-media-container img')) ||
        null;
      const originEl = srcImg || form.querySelector('[type="submit"]') || form;
      const fromRect = originEl.getBoundingClientRect();
      const toRect = cartIcon.getBoundingClientRect();
      if (!fromRect.width || !toRect.width) return;

      const clone = document.createElement(srcImg && srcImg.src ? 'img' : 'span');
      if (srcImg && srcImg.src) {
        clone.src = srcImg.currentSrc || srcImg.src;
        clone.alt = '';
      }
      clone.className = 'bt-fly-cart-clone';
      clone.setAttribute('aria-hidden', 'true');
      const startX = fromRect.left + fromRect.width / 2 - 28;
      const startY = fromRect.top + fromRect.height / 2 - 28;
      clone.style.left = `${startX}px`;
      clone.style.top = `${startY}px`;
      document.body.appendChild(clone);

      const dx = toRect.left + toRect.width / 2 - 28 - startX;
      const dy = toRect.top + toRect.height / 2 - 28 - startY;
      const anim = clone.animate(
        [
          { transform: 'translate3d(0, 0, 0) scale(1)', opacity: 1 },
          { transform: `translate3d(${dx * 0.6}px, ${Math.min(dy * 0.5, dy - 40)}px, 0) scale(0.72)`, opacity: 0.9 },
          { transform: `translate3d(${dx}px, ${dy}px, 0) scale(0.28)`, opacity: 0.15 },
        ],
        { duration: 540, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
      );

      const finish = () => {
        clone.remove();
        cartIcon.classList.remove('bt-cart-pop');
        void cartIcon.offsetWidth;
        cartIcon.classList.add('bt-cart-pop');
      };
      anim.onfinish = finish;
      setTimeout(() => clone.remove(), 700);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMicroInteractions, { once: true });
  } else {
    initMicroInteractions();
  }
})();
