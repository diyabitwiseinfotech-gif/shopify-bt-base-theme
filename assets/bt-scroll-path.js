(() => {
  if (window.__btScrollPathInit) {
    window.__btScrollPathInit();
    return;
  }

  const reducedMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobileMQ = window.matchMedia('(max-width: 749px)');
  const instances = new Set();
  const visible = new Set();
  let rafId = 0;
  let io = null;

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function isStatic(inst) {
    if (reducedMQ.matches) return true;
    if (inst.respectGlobalOff && document.documentElement.dataset.btMotion === 'off') return true;
    if (mobileMQ.matches && (inst.mobileMode === 'static' || inst.mobileMode === 'hide')) return true;
    return false;
  }

  function syncPathGeometry(inst) {
    const useMobile = mobileMQ.matches && inst.mobileMode === 'simplified' && inst.mobileD;
    const targetD = useMobile ? inst.mobileD : inst.desktopD;
    if (targetD && inst.activeD !== targetD) {
      inst.activeD = targetD;
      inst.path.setAttribute('d', targetD);
      if (inst.track) inst.track.setAttribute('d', targetD);
      inst.totalLen = inst.path.getTotalLength() || 1;
      if (inst.drawLine && !inst.isDashed) {
        inst.path.style.strokeDasharray = String(inst.totalLen);
      } else {
        inst.path.style.strokeDasharray = '';
        inst.path.style.strokeDashoffset = '';
      }
    } else if (!inst.totalLen) {
      inst.totalLen = inst.path.getTotalLength() || 1;
    }
  }

  function renderInstance(inst, progress) {
    syncPathGeometry(inst);
    if (mobileMQ.matches && inst.mobileMode === 'hide') return;

    const len = inst.totalLen;
    const t = clamp(progress, 0, 1);
    const dist = len * t;
    const pt = inst.path.getPointAtLength(dist);
    const rect = inst.svg.getBoundingClientRect();
    const w = rect.width || inst.stage.clientWidth || 1200;
    const h = rect.height || inst.stage.clientHeight || 200;
    const sx = w / inst.vbW;
    const sy = h / inst.vbH;
    const px = pt.x * sx;
    const py = pt.y * sy;

    let deg = 0;
    if (inst.followRot) {
      const d1 = clamp(dist - 2, 0, len);
      const d2 = clamp(dist + 2, 0, len);
      const p1 = inst.path.getPointAtLength(d1);
      const p2 = inst.path.getPointAtLength(d2);
      const dx = (p2.x - p1.x) * sx;
      const dy = (p2.y - p1.y) * sy;
      if (dx !== 0 || dy !== 0) {
        deg = (Math.atan2(dy, dx) * 180) / Math.PI + inst.rotOffset;
      }
    }

    if (inst.endMarker) {
      const endPt = inst.path.getPointAtLength(len);
      inst.endMarker.style.transform = `translate3d(${(endPt.x * sx).toFixed(1)}px, ${(endPt.y * sy).toFixed(1)}px, 0) translate(-50%, -50%)`;
      inst.endMarker.classList.add('is-ready');
    }

    if (inst.char) {
      inst.char.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${deg.toFixed(1)}deg)`;
      inst.char.classList.add('is-ready');
    }

    if (inst.drawLine && !inst.isDashed) {
      inst.path.style.strokeDashoffset = String((len * (1 - t)).toFixed(1));
    }
  }

  function computeProgress(inst) {
    if (isStatic(inst)) return 1;
    const vh = window.innerHeight || 800;
    if (inst.fullPage) {
      const maxDocScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      return clamp(window.scrollY / maxDocScroll, 0, 1);
    }
    const rect = inst.el.getBoundingClientRect();
    const startY = vh * (inst.startPct / 100);
    const endY = vh * (inst.endPct / 100);
    const travel = startY - endY + rect.height * 0.45;
    if (travel <= 0) return 1;
    return clamp((startY - rect.top) / travel, 0, 1);
  }

  function tick() {
    rafId = 0;
    for (const inst of visible) {
      renderInstance(inst, computeProgress(inst));
    }
  }

  function schedule() {
    if (!rafId && visible.size > 0) {
      rafId = window.requestAnimationFrame(tick);
    }
  }

  function renderAllStaticOrCurrent() {
    for (const inst of instances) {
      renderInstance(inst, computeProgress(inst));
    }
  }

  function mountOne(el) {
    if (el.__btSpInst) return;
    const path = el.querySelector('[data-bt-sp-path]');
    const svg = el.querySelector('.bt-scroll-path__svg');
    const stage = el.querySelector('.bt-scroll-path__stage');
    if (!path || !svg || !stage || typeof path.getTotalLength !== 'function') return;

    const fullPage = el.dataset.fullPage === 'true';
    if (fullPage) {
      el.closest('.shopify-section')?.classList.add('bt-scroll-path-section--overlay');
      document.getElementById('MainContent')?.classList.add('bt-scroll-path-main');
    }

    const customD = (el.dataset.customPath || '').trim();
    const desktopD = customD || el.dataset.desktopPath || path.getAttribute('d') || '';
    const inst = {
      el,
      svg,
      stage,
      path,
      track: el.querySelector('[data-bt-sp-track]'),
      char: el.querySelector('[data-bt-sp-char]'),
      endMarker: el.querySelector('[data-bt-sp-end]'),
      fullPage,
      desktopD,
      mobileD: el.dataset.mobilePath || desktopD,
      activeD: '',
      totalLen: 0,
      vbW: Number(el.dataset.vbW) || 1200,
      vbH: Number(el.dataset.vbH) || (fullPage ? 3200 : 260),
      startPct: Number(el.dataset.scrollStart) || 85,
      endPct: Number(el.dataset.scrollEnd) || 15,
      followRot: el.dataset.followRot === 'true',
      rotOffset: Number(el.dataset.rotOffset) || 0,
      drawLine: el.dataset.drawLine === 'true',
      isDashed: path.classList.contains('bt-scroll-path__line--dashed'),
      mobileMode: el.dataset.mobileMode || 'simplified',
      respectGlobalOff: el.dataset.respectGlobalOff === 'true',
    };

    el.__btSpInst = inst;
    instances.add(inst);
    if (fullPage) {
      visible.add(inst);
    } else if (io) {
      io.observe(el);
    } else {
      visible.add(inst);
    }
    renderInstance(inst, computeProgress(inst));
  }

  function initAll() {
    if (!io && 'IntersectionObserver' in window) {
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            const inst = e.target.__btSpInst;
            if (!inst || inst.fullPage) continue;
            if (e.isIntersecting) {
              visible.add(inst);
              schedule();
            } else {
              visible.delete(inst);
            }
          }
        },
        { rootMargin: '120px 0px' }
      );
    }
    document.querySelectorAll('[data-bt-scroll-path]').forEach(mountOne);
    renderAllStaticOrCurrent();
  }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', renderAllStaticOrCurrent, { passive: true });

  const onPrefChange = () => renderAllStaticOrCurrent();
  if (typeof reducedMQ.addEventListener === 'function') {
    reducedMQ.addEventListener('change', onPrefChange);
    mobileMQ.addEventListener('change', onPrefChange);
  }

  document.addEventListener('shopify:section:load', initAll);
  document.addEventListener('shopify:section:unload', (e) => {
    const el = e.target.querySelector?.('[data-bt-scroll-path]');
    if (el?.__btSpInst) {
      instances.delete(el.__btSpInst);
      visible.delete(el.__btSpInst);
      if (io) io.unobserve(el);
      delete el.__btSpInst;
    }
  });

  window.__btScrollPathInit = initAll;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll, { once: true });
  } else {
    initAll();
  }
})();
