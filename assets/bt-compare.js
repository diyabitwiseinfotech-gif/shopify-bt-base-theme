/**
 * LocalStorage Product Compare (max 4 products) + Modal Table (<bt-compare-modal>).
 */
(() => {
  const STORAGE_KEY = 'bt_compare_handles';
  const MAX_COMPARE = 4;

  function getHandles() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.filter((h) => typeof h === 'string' && h.length > 0).slice(0, MAX_COMPARE)
        : [];
    } catch (err) {
      console.error('BtCompare: failed to read localStorage', err);
      return [];
    }
  }

  function saveHandles(handles) {
    const unique = Array.from(new Set(handles)).slice(0, MAX_COMPARE);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(unique));
    } catch (err) {
      console.error('BtCompare: failed to save localStorage', err);
    }
    document.dispatchEvent(new CustomEvent('bt:compare:updated', { detail: { handles: unique } }));
    return unique;
  }

  function formatWithDelimiters(number, precision = 2, thousands = ',', decimal = '.') {
    if (Number.isNaN(number) || number == null) return '0';
    const fixed = (number / 100).toFixed(precision);
    const parts = fixed.split('.');
    const dollars = parts[0].replace(/(\d)(?=(\d{3})+(?!\d))/g, `$1${thousands}`);
    const cents = parts[1] ? `${decimal}${parts[1]}` : '';
    return `${dollars}${cents}`;
  }

  function formatMoney(cents, rawFormat) {
    const numCents = typeof cents === 'string' ? Number(cents.replace('.', '')) : Number(cents);
    const format = (rawFormat || '${{amount}}').replace(/<[^>]+>/g, '');
    const match = format.match(/\{\{\s*(\w+)\s*\}\}/);
    if (!match) return formatWithDelimiters(numCents, 2);

    let val = '';
    switch (match[1]) {
      case 'amount_no_decimals':
        val = formatWithDelimiters(numCents, 0, ',', '.');
        break;
      case 'amount_with_comma_separator':
        val = formatWithDelimiters(numCents, 2, '.', ',');
        break;
      case 'amount_no_decimals_with_comma_separator':
        val = formatWithDelimiters(numCents, 0, '.', ',');
        break;
      case 'amount_with_apostrophe_separator':
        val = formatWithDelimiters(numCents, 2, "'", '.');
        break;
      default:
        val = formatWithDelimiters(numCents, 2, ',', '.');
    }
    return format.replace(match[0], val);
  }

  function syncButtons(handles) {
    const set = new Set(handles);
    document.querySelectorAll('[data-bt-compare-btn]').forEach((btn) => {
      const handle = btn.getAttribute('data-product-handle');
      if (!handle) return;
      const active = set.has(handle);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.classList.toggle('is-active', active);
      const title = btn.getAttribute('data-product-title') || 'product';
      btn.setAttribute(
        'aria-label',
        active ? `Remove ${title} from compare` : `Compare ${title}`
      );
      btn.setAttribute('title', active ? 'In compare list' : 'Compare');
      const label = btn.querySelector('[data-bt-compare-label]');
      if (label) {
        label.textContent = active ? 'Comparing' : 'Compare';
      }
    });

    const fab = document.querySelector('[data-bt-compare-fab]');
    const fabCount = document.querySelector('[data-bt-compare-fab-count]');
    if (fab && fabCount) {
      fabCount.textContent = String(handles.length);
      fab.hidden = handles.length === 0;
    }
  }

  if (!customElements.get('bt-compare-modal')) {
    class BtCompareModal extends HTMLElement {
      connectedCallback() {
        this.dialog = this.querySelector('[role="dialog"]');
        this.countEl = this.querySelector('[data-bt-compare-count]');
        this.noticeEl = this.querySelector('[data-bt-compare-notice]');
        this.loadingEl = this.querySelector('[data-bt-compare-loading]');
        this.emptyEl = this.querySelector('[data-bt-compare-empty]');
        this.tableWrap = this.querySelector('[data-bt-compare-table-wrap]');
        this.clearBtn = this.querySelector('[data-bt-compare-clear]');
        this.moneyFormat = this.getAttribute('data-money-format') || '${{amount}}';
        this.activeElement = null;

        this.querySelectorAll('[data-bt-compare-close]').forEach((el) => {
          el.addEventListener('click', () => this.close());
        });

        if (this.clearBtn) {
          this.clearBtn.addEventListener('click', () => {
            this.clearNotice();
            const next = saveHandles([]);
            syncButtons(next);
            this.renderTable([]);
          });
        }

        this.addEventListener('click', (event) => {
          const removeBtn = event.target.closest('[data-bt-compare-remove]');
          if (!removeBtn) return;
          const handle = removeBtn.getAttribute('data-bt-compare-remove');
          if (!handle) return;
          this.clearNotice();
          const next = saveHandles(getHandles().filter((h) => h !== handle));
          syncButtons(next);
          this.loadAndRender(next);
        });

        this.onKeyDown = (event) => {
          if (event.key === 'Escape' && !this.hidden) {
            this.close();
          }
        };
        document.addEventListener('keydown', this.onKeyDown);

        const fab = document.querySelector('[data-bt-compare-fab]');
        if (fab) {
          fab.addEventListener('click', () => this.open(fab));
        }

        syncButtons(getHandles());
      }

      disconnectedCallback() {
        document.removeEventListener('keydown', this.onKeyDown);
      }

      showNotice(message) {
        if (!this.noticeEl) return;
        this.noticeEl.textContent = message;
        this.noticeEl.hidden = false;
      }

      clearNotice() {
        if (!this.noticeEl) return;
        this.noticeEl.textContent = '';
        this.noticeEl.hidden = true;
      }

      open(triggerEl, noticeMessage = '') {
        if (triggerEl) this.activeElement = triggerEl;
        if (noticeMessage) {
          this.showNotice(noticeMessage);
        } else {
          this.clearNotice();
        }
        this.hidden = false;
        document.body.classList.add('bt-drawer-open');
        requestAnimationFrame(() => {
          this.classList.add('is-open');
          this.dialog?.focus();
        });
        this.loadAndRender(getHandles());
      }

      close() {
        this.classList.remove('is-open');
        document.body.classList.remove('bt-drawer-open');
        this.hidden = true;
        if (this.activeElement && typeof this.activeElement.focus === 'function') {
          this.activeElement.focus();
        }
      }

      async loadAndRender(handles) {
        if (this.countEl) this.countEl.textContent = String(handles.length);
        if (this.clearBtn) this.clearBtn.hidden = handles.length === 0;

        if (!handles.length) {
          if (this.loadingEl) this.loadingEl.hidden = true;
          if (this.tableWrap) {
            this.tableWrap.innerHTML = '';
            this.tableWrap.hidden = true;
          }
          if (this.emptyEl) this.emptyEl.hidden = false;
          return;
        }

        if (this.emptyEl) this.emptyEl.hidden = true;
        if (this.loadingEl) this.loadingEl.hidden = false;

        const results = await Promise.all(
          handles.map(async (handle) => {
            try {
              const res = await fetch(`/products/${encodeURIComponent(handle)}.js`);
              if (!res.ok) return null;
              return await res.json();
            } catch {
              return null;
            }
          })
        );

        const products = results.filter(Boolean);
        const validHandles = products.map((p) => p.handle);
        if (validHandles.length !== handles.length) {
          saveHandles(validHandles);
          syncButtons(validHandles);
        }

        if (this.loadingEl) this.loadingEl.hidden = true;
        if (this.countEl) this.countEl.textContent = String(products.length);
        if (this.clearBtn) this.clearBtn.hidden = products.length === 0;

        this.renderTable(products);
      }

      renderTable(products) {
        if (!this.tableWrap) return;
        this.tableWrap.innerHTML = '';

        if (!products.length) {
          this.tableWrap.hidden = true;
          if (this.emptyEl) this.emptyEl.hidden = false;
          return;
        }

        if (this.emptyEl) this.emptyEl.hidden = true;
        this.tableWrap.hidden = false;

        const table = document.createElement('table');
        table.className = 'bt-compare-table';

        const tbody = document.createElement('tbody');

        const addRow = (labelText, buildCellFn) => {
          const tr = document.createElement('tr');
          const th = document.createElement('th');
          th.scope = 'row';
          th.className = 'bt-compare-table__label';
          th.textContent = labelText;
          tr.appendChild(th);

          products.forEach((product) => {
            const td = document.createElement('td');
            td.className = 'bt-compare-table__cell';
            buildCellFn(td, product);
            tr.appendChild(td);
          });
          tbody.appendChild(tr);
        };

        // Row 1: Image + Remove
        addRow('Product', (td, product) => {
          const head = document.createElement('div');
          head.className = 'bt-compare-table__product-head';

          const removeBtn = document.createElement('button');
          removeBtn.type = 'button';
          removeBtn.className = 'bt-compare-table__remove';
          removeBtn.setAttribute('data-bt-compare-remove', product.handle);
          removeBtn.setAttribute('aria-label', `Remove ${product.title} from compare`);
          removeBtn.textContent = '× Remove';
          head.appendChild(removeBtn);

          const mediaLink = document.createElement('a');
          mediaLink.href = product.url;
          mediaLink.className = 'bt-compare-table__media';
          if (product.featured_image) {
            const img = document.createElement('img');
            img.src = product.featured_image;
            img.alt = product.title;
            img.width = 160;
            img.height = 200;
            img.loading = 'lazy';
            img.className = 'bt-compare-table__img';
            mediaLink.appendChild(img);
          }
          head.appendChild(mediaLink);
          td.appendChild(head);
        });

        // Row 2: Title
        addRow('Title', (td, product) => {
          const link = document.createElement('a');
          link.href = product.url;
          link.className = 'bt-compare-table__title';
          link.textContent = product.title;
          td.appendChild(link);
        });

        // Row 3: Price
        addRow('Price', (td, product) => {
          const variant = product.variants?.find((v) => v.available) || product.variants?.[0];
          const price = variant ? variant.price : product.price;
          const comparePrice = variant ? variant.compare_at_price : product.compare_at_price;
          const onSale = Boolean(product.available && comparePrice && comparePrice > price);

          const wrap = document.createElement('div');
          wrap.className = 'bt-card__price';
          const priceSpan = document.createElement('span');
          priceSpan.className = onSale ? 'bt-price bt-price--sale' : 'bt-price';
          priceSpan.textContent = formatMoney(price, this.moneyFormat);
          wrap.appendChild(priceSpan);

          if (onSale) {
            const compareEl = document.createElement('s');
            compareEl.className = 'bt-price bt-price--compare';
            compareEl.textContent = formatMoney(comparePrice, this.moneyFormat);
            wrap.appendChild(compareEl);
          }
          td.appendChild(wrap);
        });

        // Row 4: Availability
        addRow('Availability', (td, product) => {
          const badge = document.createElement('span');
          badge.className = product.available
            ? 'bt-compare-status bt-compare-status--in'
            : 'bt-compare-status bt-compare-status--out';
          badge.textContent = product.available ? 'In stock' : 'Sold out';
          td.appendChild(badge);
        });

        // Row 5: Vendor
        addRow('Vendor', (td, product) => {
          td.textContent = product.vendor || '—';
        });

        // Row 6: Type
        addRow('Type', (td, product) => {
          td.textContent = product.type || '—';
        });

        // Row 7: Add to cart
        addRow('Action', (td, product) => {
          const variant = product.variants?.find((v) => v.available) || product.variants?.[0];
          if (product.available && variant) {
            if (product.variants.length === 1) {
              const form = document.createElement('form');
              form.action = '/cart/add';
              form.method = 'post';
              form.setAttribute('data-bt-atc-form', '');

              const input = document.createElement('input');
              input.type = 'hidden';
              input.name = 'id';
              input.value = String(variant.id);
              form.appendChild(input);

              const btn = document.createElement('button');
              btn.type = 'submit';
              btn.className = 'bt-btn bt-btn--small bt-compare-table__atc';
              btn.textContent = 'Add to cart';
              form.appendChild(btn);

              td.appendChild(form);
            } else {
              const opts = document.createElement('a');
              opts.href = product.url;
              opts.className = 'bt-btn bt-btn--small bt-compare-table__atc';
              opts.textContent = 'Select options';
              td.appendChild(opts);
            }
          } else {
            const soldOut = document.createElement('span');
            soldOut.className = 'bt-btn bt-btn--small bt-btn--disabled bt-compare-table__atc';
            soldOut.setAttribute('aria-disabled', 'true');
            soldOut.textContent = 'Sold out';
            td.appendChild(soldOut);
          }
        });

        table.appendChild(tbody);
        this.tableWrap.appendChild(table);
      }
    }

    customElements.define('bt-compare-modal', BtCompareModal);
  }

  document.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-bt-compare-btn]');
    if (!btn) return;
    event.preventDefault();

    const handle = btn.getAttribute('data-product-handle');
    if (!handle) return;

    const modal = document.querySelector('bt-compare-modal');
    const handles = getHandles();
    const exists = handles.includes(handle);

    if (!exists && handles.length >= MAX_COMPARE) {
      syncButtons(handles);
      modal?.open(btn, 'You can compare up to 4 products at a time. Remove one below to add another.');
      return;
    }

    const next = exists ? handles.filter((h) => h !== handle) : [...handles, handle];
    const saved = saveHandles(next);
    syncButtons(saved);
    modal?.open(btn);
  });

  document.addEventListener('DOMContentLoaded', () => {
    syncButtons(getHandles());
  });

  document.addEventListener('shopify:section:load', () => {
    syncButtons(getHandles());
  });

  document.addEventListener('bt:collection:updated', () => {
    syncButtons(getHandles());
  });

  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY) {
      syncButtons(getHandles());
    }
  });
})();
