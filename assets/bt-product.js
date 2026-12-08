/**
 * Product page enhancements:
 * - Mobile sticky Add-to-Cart bar (<bt-sticky-atc>)
 * - Size chart modal (<bt-size-chart-modal>)
 * - Pre-order button label preservation across variant changes
 */
(() => {
  if (!customElements.get('bt-sticky-atc')) {
    class BtStickyAtc extends HTMLElement {
      connectedCallback() {
        this.sectionId = this.getAttribute('data-section-id');
        this.submitBtn = this.querySelector('[data-bt-sticky-submit]');
        this.priceEl = this.querySelector('[data-bt-sticky-price]');
        this.productSection = this.sectionId
          ? document.getElementById(`MainProduct-${this.sectionId}`)
          : document.querySelector('product-info');
        this.mainSubmitBtn = this.productSection?.querySelector('.product-form__submit');

        if (this.submitBtn) {
          this.submitBtn.addEventListener('click', () => {
            if (!this.mainSubmitBtn) return;
            if (this.mainSubmitBtn.disabled) {
              const picker = this.productSection?.querySelector('variant-selects');
              (picker || this.mainSubmitBtn).scrollIntoView({ behavior: 'smooth', block: 'center' });
              return;
            }
            this.mainSubmitBtn.click();
          });
        }

        if (this.mainSubmitBtn && 'IntersectionObserver' in window) {
          this.observer = new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              const shouldShow = !entry.isIntersecting && entry.boundingClientRect.top < 0;
              this.hidden = !shouldShow;
              this.classList.toggle('is-visible', shouldShow);
              document.body.classList.toggle('bt-has-sticky-atc', shouldShow);
            },
            { threshold: 0 }
          );
          this.observer.observe(this.mainSubmitBtn);
        }

        this.syncFromMain();

        const priceTarget = this.sectionId
          ? document.getElementById(`price-${this.sectionId}`)
          : null;
        if (priceTarget && 'MutationObserver' in window) {
          this.priceObserver = new MutationObserver(() => this.syncFromMain());
          this.priceObserver.observe(priceTarget, { childList: true, subtree: true });
        }

        if (this.mainSubmitBtn && 'MutationObserver' in window) {
          this.btnObserver = new MutationObserver(() => this.syncFromMain());
          this.btnObserver.observe(this.mainSubmitBtn, {
            attributes: true,
            attributeFilter: ['disabled'],
            childList: true,
            subtree: true,
          });
        }
      }

      disconnectedCallback() {
        this.observer?.disconnect();
        this.priceObserver?.disconnect();
        this.btnObserver?.disconnect();
        document.body.classList.remove('bt-has-sticky-atc');
      }

      syncFromMain() {
        if (this.priceEl && this.sectionId) {
          const sourcePrice = document.querySelector(`#price-${this.sectionId} .price__container`);
          if (sourcePrice) {
            this.priceEl.innerHTML = sourcePrice.innerHTML;
          }
        }

        if (this.submitBtn && this.mainSubmitBtn) {
          const isDisabled = this.mainSubmitBtn.hasAttribute('disabled');
          this.submitBtn.disabled = isDisabled;
          const preorderLabel = this.mainSubmitBtn.getAttribute('data-bt-preorder-label');
          const mainTextEl = this.mainSubmitBtn.querySelector('span');
          if (!isDisabled && preorderLabel) {
            this.submitBtn.textContent = preorderLabel;
          } else if (mainTextEl) {
            this.submitBtn.textContent = mainTextEl.textContent.trim();
          }
        }
      }
    }

    customElements.define('bt-sticky-atc', BtStickyAtc);
  }

  if (!customElements.get('bt-size-chart-modal')) {
    class BtSizeChartModal extends HTMLElement {
      connectedCallback() {
        this.dialog = this.querySelector('[role="dialog"]');
        this.activeElement = null;
        this.modalId = this.id;

        this.querySelectorAll('[data-bt-size-chart-close]').forEach((el) => {
          el.addEventListener('click', () => this.close());
        });

        this.onDocumentClick = (event) => {
          const trigger = event.target.closest('[data-bt-size-chart-open]');
          if (!trigger) return;
          const targetId = trigger.getAttribute('data-bt-size-chart-open');
          if (targetId && targetId === this.modalId) {
            event.preventDefault();
            this.open(trigger);
          }
        };
        document.addEventListener('click', this.onDocumentClick);

        this.onKeyDown = (event) => {
          if (event.key === 'Escape' && !this.hidden) {
            this.close();
          }
        };
        document.addEventListener('keydown', this.onKeyDown);
      }

      disconnectedCallback() {
        document.removeEventListener('click', this.onDocumentClick);
        document.removeEventListener('keydown', this.onKeyDown);
      }

      open(triggerEl) {
        this.activeElement = triggerEl || document.activeElement;
        this.hidden = false;
        document.body.classList.add('bt-drawer-open');
        requestAnimationFrame(() => {
          this.dialog?.focus();
        });
      }

      close() {
        this.hidden = true;
        document.body.classList.remove('bt-drawer-open');
        if (this.activeElement && typeof this.activeElement.focus === 'function') {
          this.activeElement.focus();
        }
      }
    }

    customElements.define('bt-size-chart-modal', BtSizeChartModal);
  }

  // Keep pre-order button label intact after Dawn's variantChange updates the submit button
  document.addEventListener('DOMContentLoaded', () => {
    if (typeof subscribe === 'function' && window.PUB_SUB_EVENTS?.variantChange) {
      subscribe(window.PUB_SUB_EVENTS.variantChange, ({ data }) => {
        const sectionId = data?.sectionId;
        if (!sectionId) return;
        const submitBtn = document.getElementById(`ProductSubmitButton-${sectionId}`);
        if (!submitBtn) return;
        const preorderLabel = submitBtn.getAttribute('data-bt-preorder-label');
        if (preorderLabel && !submitBtn.disabled) {
          const span = submitBtn.querySelector('span');
          if (span) span.textContent = preorderLabel;
        }
      });
    }
  });
})();
