/**
 * Reusable Swiper wrapper custom element (<bt-swiper>).
 * Expects a JSON config in data-swiper-config and Swiper bundle loaded.
 */
if (!customElements.get('bt-swiper')) {
  class BtSwiper extends HTMLElement {
    constructor() {
      super();
      this.swiperInstance = null;
    }

    connectedCallback() {
      if (typeof window.Swiper === 'function') {
        this.initSwiper();
      } else {
        window.addEventListener('DOMContentLoaded', () => this.initSwiper(), { once: true });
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

    disconnectedCallback() {
      if (this.onBlockSelect) {
        document.removeEventListener('shopify:block:select', this.onBlockSelect);
        this.onBlockSelect = null;
      }
      if (this.swiperInstance && typeof this.swiperInstance.destroy === 'function') {
        this.swiperInstance.destroy(true, true);
        this.swiperInstance = null;
      }
    }
  }

  customElements.define('bt-swiper', BtSwiper);
}
