/**
 * Accessible tabs component (<bt-tabs>) with Swiper resize update and Theme Editor block selection.
 */
if (!customElements.get('bt-tabs')) {
  class BtTabs extends HTMLElement {
    connectedCallback() {
      this.tabs = Array.from(this.querySelectorAll('[role="tab"]'));
      this.panels = Array.from(this.querySelectorAll('[role="tabpanel"]'));
      if (!this.tabs.length || !this.panels.length) return;

      this.onTabClick = (event) => {
        const tab = event.currentTarget;
        this.activateTab(tab, false);
      };

      this.onTabKeyDown = (event) => {
        const currentIndex = this.tabs.indexOf(event.currentTarget);
        if (currentIndex === -1) return;

        let nextIndex = null;
        if (event.key === 'ArrowRight') {
          nextIndex = (currentIndex + 1) % this.tabs.length;
        } else if (event.key === 'ArrowLeft') {
          nextIndex = (currentIndex - 1 + this.tabs.length) % this.tabs.length;
        } else if (event.key === 'Home') {
          nextIndex = 0;
        } else if (event.key === 'End') {
          nextIndex = this.tabs.length - 1;
        }

        if (nextIndex !== null) {
          event.preventDefault();
          this.activateTab(this.tabs[nextIndex], true);
        }
      };

      this.tabs.forEach((tab) => {
        tab.addEventListener('click', this.onTabClick);
        tab.addEventListener('keydown', this.onTabKeyDown);
      });

      if (window.Shopify && window.Shopify.designMode) {
        this.onBlockSelect = (event) => {
          const targetTab = event.target?.closest('[role="tab"]');
          if (targetTab && this.contains(targetTab)) {
            this.activateTab(targetTab, false);
          }
        };
        document.addEventListener('shopify:block:select', this.onBlockSelect);
      }
    }

    disconnectedCallback() {
      this.tabs?.forEach((tab) => {
        tab.removeEventListener('click', this.onTabClick);
        tab.removeEventListener('keydown', this.onTabKeyDown);
      });
      if (this.onBlockSelect) {
        document.removeEventListener('shopify:block:select', this.onBlockSelect);
        this.onBlockSelect = null;
      }
    }

    activateTab(selectedTab, moveFocus) {
      const targetPanelId = selectedTab.getAttribute('aria-controls');

      this.tabs.forEach((tab) => {
        const isSelected = tab === selectedTab;
        tab.setAttribute('aria-selected', isSelected ? 'true' : 'false');
        tab.setAttribute('tabindex', isSelected ? '0' : '-1');
        tab.classList.toggle('is-active', isSelected);
      });

      this.panels.forEach((panel) => {
        const isTarget = panel.id === targetPanelId;
        panel.hidden = !isTarget;
        panel.classList.toggle('is-active', isTarget);

        if (isTarget) {
          panel.querySelectorAll('img[loading="lazy"]').forEach((img) => {
            img.setAttribute('loading', 'eager');
          });
          const swiperWrappers = panel.querySelectorAll('bt-swiper');
          requestAnimationFrame(() => {
            swiperWrappers.forEach((wrapper) => {
              if (!wrapper.swiperInstance && typeof wrapper.bootSwiper === 'function') {
                wrapper.bootSwiper();
              }
              if (wrapper.swiperInstance && typeof wrapper.swiperInstance.update === 'function') {
                wrapper.swiperInstance.update();
              }
            });
          });
        }
      });

      if (moveFocus) {
        selectedTab.focus();
      }
    }
  }

  customElements.define('bt-tabs', BtTabs);
}
