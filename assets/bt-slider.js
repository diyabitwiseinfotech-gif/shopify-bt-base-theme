/**
 * Reusable Swiper wrapper custom element (<bt-swiper>).
 * Supports singleton lazy-loading of Swiper CSS/JS for below-the-fold carousels.
 */
(() => {
  function loadSwiperAssets(cssUrl, jsUrl) {
    if (typeof window.Swiper === 'function') {
      return Promise.resolve();
    }
    if (window.__btSwiperLoadPromise) {
      return window.__btSwiperLoadPromise;
    }

    window.__btSwiperLoadPromise = new Promise((resolve, reject) => {
      if (cssUrl && !document.querySelector('link[data-bt-swiper-css]')) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = cssUrl;
        link.setAttribute('data-bt-swiper-css', 'true');
        document.head.appendChild(link);
      }

      const existingScript = document.querySelector('script[data-bt-swiper-js]');
      if (existingScript) {
        if (typeof window.Swiper === 'function') {
          resolve();
          return;
        }
        existingScript.addEventListener('load', () => resolve(), { once: true });
        existingScript.addEventListener('error', reject, { once: true });
        return;
      }

      if (!jsUrl) {
        if (typeof window.Swiper === 'function') {
          resolve();
        } else {
          window.addEventListener('DOMContentLoaded', () => resolve(), { once: true });
        }
        return;
      }

      const script = document.createElement('script');
      script.src = jsUrl;
      script.defer = true;
      script.setAttribute('data-bt-swiper-js', 'true');
      script.addEventListener('load', () => resolve(), { once: true });
      script.addEventListener('error', (err) => reject(err), { once: true });
      document.head.appendChild(script);
    });

    return window.__btSwiperLoadPromise;
  }

  if (!customElements.get('bt-swiper')) {
    class BtSwiper extends HTMLElement {
      constructor() {
        super();
        this.swiperInstance = null;
        this.observer = null;
      }

      connectedCallback() {
        const isLazy = this.getAttribute('data-lazy') === 'true';

        if (!isLazy || typeof window.Swiper === 'function' || !('IntersectionObserver' in window)) {
          this.bootSwiper();
          return;
        }

        if (document.readyState === 'loading') {
          window.addEventListener(
            'DOMContentLoaded',
            () => {
              if (typeof window.Swiper === 'function') {
                this.observer?.disconnect();
                this.observer = null;
                this.bootSwiper();
              }
            },
            { once: true }
          );
        }

        this.observer = new IntersectionObserver(
          (entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
              this.observer?.disconnect();
              this.observer = null;
              this.bootSwiper();
            }
          },
          { rootMargin: '800px 0px' }
        );
        this.observer.observe(this);
      }

      disconnectedCallback() {
        this.observer?.disconnect();
        this.observer = null;
        if (this.onBlockSelect) {
          document.removeEventListener('shopify:block:select', this.onBlockSelect);
          this.onBlockSelect = null;
        }
        if (this.swiperInstance && typeof this.swiperInstance.destroy === 'function') {
          this.swiperInstance.destroy(true, true);
          this.swiperInstance = null;
        }
      }

      async bootSwiper() {
        const cssUrl = this.getAttribute('data-swiper-css');
        const jsUrl = this.getAttribute('data-swiper-js');

        try {
          if (typeof window.Swiper !== 'function') {
            if (cssUrl || jsUrl) {
              await loadSwiperAssets(cssUrl, jsUrl);
            } else if (document.readyState === 'loading') {
              await new Promise((resolve) =>
                window.addEventListener('DOMContentLoaded', resolve, { once: true })
              );
            }
          }
          this.initSwiper();
        } catch (err) {
          console.error('BtSwiper: failed to load Swiper assets', err);
        }
      }

      initSwiper() {
        if (this.swiperInstance || typeof window.Swiper !== 'function') return;

        const container = this.querySelector('.swiper');
        if (!container) return;

        let userConfig = {};
        const rawConfig = this.getAttribute('data-swiper-config');
        if (rawConfig) {
          try {
            userConfig = JSON.parse(rawConfig);
          } catch (err) {
            console.error('BtSwiper: invalid config JSON', err);
          }
        }

        const slides = container.querySelectorAll('.swiper-slide');
        const hasMultipleSlides = slides.length > 1;

        const config = {
          ...userConfig,
          loop: Boolean(userConfig.loop && hasMultipleSlides),
          watchOverflow: true,
          a11y: {
            enabled: true,
            prevSlideMessage: 'Previous slide',
            nextSlideMessage: 'Next slide',
          },
        };

        if (config.effect === 'fade') {
          config.fadeEffect = { crossFade: true };
        }

        if (!hasMultipleSlides) {
          config.autoplay = false;
        }

        const prevEl = this.querySelector('[data-bt-swiper-prev]');
        const nextEl = this.querySelector('[data-bt-swiper-next]');
        if (prevEl && nextEl && hasMultipleSlides) {
          config.navigation = { prevEl, nextEl };
        }

        const paginationEl = this.querySelector('[data-bt-swiper-pagination]');
        if (paginationEl && hasMultipleSlides) {
          config.pagination = {
            el: paginationEl,
            clickable: true,
          };
        }

        this.swiperInstance = new window.Swiper(container, config);

        if (window.Shopify && window.Shopify.designMode) {
          this.onBlockSelect = (event) => {
            const slide = event.target?.closest('.swiper-slide');
            if (!slide || !this.contains(slide) || !this.swiperInstance) return;
            const idx = Number(slide.getAttribute('data-bt-slide-index'));
            if (Number.isNaN(idx)) return;
            if (this.swiperInstance.params.loop) {
              this.swiperInstance.slideToLoop(idx);
            } else {
              this.swiperInstance.slideTo(idx);
            }
          };
          document.addEventListener('shopify:block:select', this.onBlockSelect);
        }
      }
    }

    customElements.define('bt-swiper', BtSwiper);
  }
})();
