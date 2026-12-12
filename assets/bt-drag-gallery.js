(() => {
  'use strict';

  const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  function sanitizeClone(node) {
    node.setAttribute('aria-hidden', 'true');
    node.setAttribute('inert', '');
    node.dataset.btDragClone = 'true';
    node.removeAttribute('data-bt-drag-slide');
    node.querySelectorAll('a, button, input, select, textarea, [tabindex]').forEach((el) => {
      el.setAttribute('tabindex', '-1');
      el.setAttribute('aria-hidden', 'true');
    });
    return node;
  }

  function initGallery(root) {
    if (!root || root.dataset.btDgBound === 'true') return;
    root.dataset.btDgBound = 'true';

    const viewport = root.querySelector('[data-bt-drag-viewport]');
    const track = root.querySelector('[data-bt-drag-track]');
    const prevBtn = root.querySelector('[data-bt-drag-prev]');
    const nextBtn = root.querySelector('[data-bt-drag-next]');
    const statusEl = root.querySelector('[data-bt-drag-status]');
    if (!viewport || !track) return;

    const originals = Array.from(track.querySelectorAll('[data-bt-drag-slide]'));
    const count = originals.length;
    if (count < 2) return;

    // Build leading and trailing infinite loop clones (non-focusable & aria-hidden)
    const leadingFrag = document.createDocumentFragment();
    const trailingFrag = document.createDocumentFragment();
    originals.forEach((slide) => {
      leadingFrag.appendChild(sanitizeClone(slide.cloneNode(true)));
      trailingFrag.appendChild(sanitizeClone(slide.cloneNode(true)));
    });
    track.insertBefore(leadingFrag, track.firstChild);
    track.appendChild(trailingFrag);

    let index = count; // Starts at first real slide
    let step = 0;
    let isDragging = false;
    let startX = 0;
    let currentX = 0;
    let baseTranslate = 0;
    let moved = false;

    function computeStep() {
      const firstReal = originals[0];
      const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap || '20') || 20;
      const width = firstReal.getBoundingClientRect().width;
      step = width > 0 ? width + gap : 0;
    }

    function updateStatus() {
      if (!statusEl) return;
      const logical = ((index % count) + count) % count;
      statusEl.textContent = `${logical + 1} / ${count}`;
    }

    function applyTransform(px, animate) {
      const duration = animate && !reducedQuery.matches ? '360ms' : '0ms';
      track.style.transition = `transform ${duration} cubic-bezier(0.22, 1, 0.36, 1)`;
      track.style.transform = `translate3d(${px}px, 0, 0)`;
    }

    function snapIfClone() {
      if (index >= count * 2) {
        index -= count;
        computeStep();
        applyTransform(-index * step, false);
      } else if (index < count) {
        index += count;
        computeStep();
        applyTransform(-index * step, false);
      }
      updateStatus();
    }

    function goTo(nextIndex, animate = true) {
      computeStep();
      if (!step) return;
      index = nextIndex;
      applyTransform(-index * step, animate);
      updateStatus();
      if (!animate || reducedQuery.matches) {
        snapIfClone();
      }
    }

    track.addEventListener('transitionend', (e) => {
      if (e.target === track && e.propertyName === 'transform') {
        snapIfClone();
      }
    });

    if (prevBtn) prevBtn.addEventListener('click', () => goTo(index - 1, true));
    if (nextBtn) nextBtn.addEventListener('click', () => goTo(index + 1, true));

    viewport.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goTo(index + 1, true);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goTo(index - 1, true);
      }
    });

    viewport.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      computeStep();
      if (!step) return;
      isDragging = true;
      moved = false;
      startX = e.clientX;
      currentX = startX;
      baseTranslate = -index * step;
      viewport.classList.add('is-dragging');
      applyTransform(baseTranslate, false);
      if (viewport.setPointerCapture) {
        try {
          viewport.setPointerCapture(e.pointerId);
        } catch (_err) {
          // Ignore unsupported pointer capture edge case
        }
      }
    });

    viewport.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - startX;
      currentX = e.clientX;
      if (Math.abs(dx) > 5) moved = true;
      applyTransform(baseTranslate + dx, false);
    });

    function endDrag(e) {
      if (!isDragging) return;
      isDragging = false;
      viewport.classList.remove('is-dragging');
      const dx = currentX - startX;
      const threshold = Math.max(40, step * 0.2);
      if (Math.abs(dx) >= threshold && step > 0) {
        const deltaSlides = Math.max(1, Math.round(Math.abs(dx) / step));
        goTo(dx < 0 ? index + deltaSlides : index - deltaSlides, true);
      } else {
        goTo(index, true);
      }
      if (e && viewport.releasePointerCapture) {
        try {
          viewport.releasePointerCapture(e.pointerId);
        } catch (_err) {
          // Ignore
        }
      }
    }

    viewport.addEventListener('pointerup', endDrag);
    viewport.addEventListener('pointercancel', endDrag);

    viewport.addEventListener(
      'click',
      (e) => {
        if (moved) {
          e.preventDefault();
          e.stopPropagation();
          moved = false;
        }
      },
      true
    );

    const onResize = () => {
      computeStep();
      applyTransform(-index * step, false);
    };

    if ('ResizeObserver' in window) {
      new ResizeObserver(onResize).observe(viewport);
    } else {
      window.addEventListener('resize', onResize);
    }

    requestAnimationFrame(() => {
      computeStep();
      applyTransform(-index * step, false);
      updateStatus();
    });
  }

  function initAll(scope = document) {
    scope.querySelectorAll('[data-bt-drag-gallery]').forEach(initGallery);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initAll(document), { once: true });
  } else {
    initAll(document);
  }

  document.addEventListener('shopify:section:load', (event) => {
    if (event.target) initAll(event.target);
  });
})();
