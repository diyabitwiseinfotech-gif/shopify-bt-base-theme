/**
 * Mini cart drawer (<bt-cart-drawer>), Added-to-cart popup (<bt-atc-popup>),
 * and product card AJAX Add-to-Cart integration using Shopify Cart AJAX & Section Rendering APIs.
 */
(() => {
  const routes = window.routes || {
    cart_add_url: '/cart/add',
    cart_change_url: '/cart/change',
    cart_url: '/cart',
  };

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

    let formattedValue = '';
    switch (match[1]) {
      case 'amount':
        formattedValue = formatWithDelimiters(numCents, 2, ',', '.');
        break;
      case 'amount_no_decimals':
        formattedValue = formatWithDelimiters(numCents, 0, ',', '.');
        break;
      case 'amount_with_comma_separator':
        formattedValue = formatWithDelimiters(numCents, 2, '.', ',');
        break;
      case 'amount_no_decimals_with_comma_separator':
        formattedValue = formatWithDelimiters(numCents, 0, '.', ',');
        break;
      case 'amount_with_apostrophe_separator':
        formattedValue = formatWithDelimiters(numCents, 2, "'", '.');
        break;
      default:
        formattedValue = formatWithDelimiters(numCents, 2, ',', '.');
    }

    return format.replace(match[0], formattedValue);
  }

  function updateHeaderCartSection(sectionsHtml) {
    const bubble = document.getElementById('cart-icon-bubble');
    if (!bubble || !sectionsHtml || !sectionsHtml['cart-icon-bubble']) return false;

    const parsed = new DOMParser().parseFromString(sectionsHtml['cart-icon-bubble'], 'text/html');
    const source = parsed.querySelector('.shopify-section') || parsed.body;
    if (!source) return false;

    bubble.innerHTML = source.innerHTML;
    return true;
  }

  function updateHeaderCartCountFallback(count) {
    const bubble = document.getElementById('cart-icon-bubble');
    if (!bubble) return;
    const countWrap = bubble.querySelector('[data-bt-cart-count]');
    if (!countWrap) return;
    const spans = countWrap.querySelectorAll('span');
    if (spans[0]) spans[0].textContent = count < 100 ? String(count) : '99+';
    if (spans[1]) spans[1].textContent = `${count} items`;
  }

  if (!customElements.get('bt-atc-popup')) {
    class BtAtcPopup extends HTMLElement {
      connectedCallback() {
        this.dialog = this.querySelector('[role="dialog"]');
        this.imgEl = this.querySelector('[data-bt-atc-img]');
        this.titleEl = this.querySelector('[data-bt-atc-title]');
        this.variantEl = this.querySelector('[data-bt-atc-variant]');
        this.priceEl = this.querySelector('[data-bt-atc-price]');
        this.qtyEl = this.querySelector('[data-bt-atc-qty]');
        this.activeElement = null;

        this.querySelectorAll('[data-bt-atc-close]').forEach((el) => {
          el.addEventListener('click', () => this.close());
        });

        const openDrawerBtn = this.querySelector('[data-bt-open-drawer]');
        if (openDrawerBtn) {
          openDrawerBtn.addEventListener('click', () => {
            this.close();
            const drawer = document.querySelector('bt-cart-drawer');
            drawer?.open(openDrawerBtn);
          });
        }

        this.onKeyDown = (event) => {
          if (event.key === 'Escape' && !this.hidden) {
            this.close();
          }
        };
        document.addEventListener('keydown', this.onKeyDown);
      }

      disconnectedCallback() {
        document.removeEventListener('keydown', this.onKeyDown);
      }

      show(itemData, moneyFormat, triggerEl) {
        this.activeElement = triggerEl || document.activeElement;

        if (this.imgEl) {
          const imgSrc =
            itemData.featured_image?.url ||
            itemData.image ||
            'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==';
          this.imgEl.src = imgSrc;
          this.imgEl.alt = itemData.product_title || itemData.title || '';
        }

        if (this.titleEl) {
          this.titleEl.textContent = itemData.product_title || itemData.title || 'Product';
          this.titleEl.href = itemData.url || routes.cart_url || '/cart';
        }

        if (this.variantEl) {
          const variantTitle = itemData.variant_title || '';
          if (variantTitle && variantTitle !== 'Default Title') {
            this.variantEl.textContent = variantTitle;
            this.variantEl.hidden = false;
          } else {
            this.variantEl.textContent = '';
            this.variantEl.hidden = true;
          }
        }

        if (this.priceEl) {
          const unitPrice = itemData.final_price ?? itemData.price ?? 0;
          this.priceEl.textContent = formatMoney(unitPrice, moneyFormat);
        }

        if (this.qtyEl) {
          const qty = itemData.quantity || 1;
          this.qtyEl.textContent = `Qty: ${qty}`;
        }

        this.hidden = false;
        requestAnimationFrame(() => {
          this.classList.add('is-open');
          this.dialog?.focus();
        });
      }

      close() {
        this.classList.remove('is-open');
        this.hidden = true;
        if (this.activeElement && typeof this.activeElement.focus === 'function') {
          this.activeElement.focus();
        }
      }
    }

    customElements.define('bt-atc-popup', BtAtcPopup);
  }

  if (!customElements.get('bt-cart-drawer')) {
    class BtCartDrawer extends HTMLElement {
      connectedCallback() {
        this.panel = this.querySelector('[role="dialog"]');
        this.itemsContainer = this.querySelector('[data-bt-cart-items]');
        this.footerEl = this.querySelector('[data-bt-cart-footer]');
        this.subtotalEl = this.querySelector('[data-bt-cart-subtotal]');
        this.countEl = this.querySelector('[data-bt-drawer-count]');
        this.errorEl = this.querySelector('[data-bt-cart-error]');
        this.shippingWrap = this.querySelector('[data-bt-shipping-wrap]');
        this.shippingText = this.querySelector('[data-bt-shipping-text]');
        this.shippingFill = this.querySelector('[data-bt-shipping-fill]');
        this.shippingBar = this.querySelector('[data-bt-shipping-progressbar]');

        this.moneyFormat = this.getAttribute('data-money-format') || '${{amount}}';
        this.activeElement = null;
        this.isBusy = false;

        this.querySelectorAll('[data-bt-cart-close]').forEach((el) => {
          el.addEventListener('click', () => this.close());
        });

        this.addEventListener('click', (event) => {
          const btn = event.target.closest('[data-bt-qty-change]');
          if (!btn || this.isBusy) return;
          const key = btn.getAttribute('data-key');
          const qty = Number(btn.getAttribute('data-qty'));
          if (key && !Number.isNaN(qty)) {
            this.changeItemQuantity(key, Math.max(0, qty));
          }
        });

        this.addEventListener('change', (event) => {
          const input = event.target.closest('[data-bt-qty-input]');
          if (!input || this.isBusy) return;
          const key = input.getAttribute('data-key');
          const qty = Math.max(0, parseInt(input.value, 10) || 0);
          if (key) {
            this.changeItemQuantity(key, qty);
          }
        });

        this.onKeyDown = (event) => {
          if (event.key === 'Escape' && !this.hidden) {
            this.close();
          }
        };
        document.addEventListener('keydown', this.onKeyDown);

        this.bindHeaderCartIcon();
      }

      disconnectedCallback() {
        document.removeEventListener('keydown', this.onKeyDown);
      }

      bindHeaderCartIcon() {
        const header = document.querySelector('#shopify-section-sections--header, header') || document;
        header.addEventListener('click', (event) => {
          const cartLink = event.target.closest('#cart-icon-bubble');
          if (!cartLink) return;
          event.preventDefault();
          this.open(cartLink);
        });

        header.addEventListener('keydown', (event) => {
          const cartLink = event.target.closest('#cart-icon-bubble');
          if (!cartLink || event.code !== 'Space') return;
          event.preventDefault();
          this.open(cartLink);
        });
      }

      getSectionsToRender() {
        return [
          {
            id: 'cart-icon-bubble',
            section: 'cart-icon-bubble',
            selector: '.shopify-section',
          },
        ];
      }

      setActiveElement(element) {
        this.activeElement = element;
      }

      async renderContents(parsedState) {
        if (parsedState?.sections) {
          updateHeaderCartSection(parsedState.sections);
        }

        const cart = await this.refreshCart();
        if (cart && !parsedState?.sections?.['cart-icon-bubble']) {
          updateHeaderCartCountFallback(cart.item_count);
        }

        const showPopup = this.getAttribute('data-show-atc-popup') === 'true';
        const popup = document.querySelector('bt-atc-popup');
        const itemData = parsedState?.items?.[0] || parsedState;

        if (showPopup && popup && itemData && itemData.title) {
          popup.show(itemData, this.moneyFormat, this.activeElement);
        } else {
          this.open(this.activeElement);
        }
      }

      open(triggerEl) {
        if (triggerEl) this.activeElement = triggerEl;
        this.clearError();
        this.hidden = false;
        document.body.classList.add('bt-drawer-open');
        requestAnimationFrame(() => {
          this.classList.add('is-open');
          this.panel?.focus();
        });
        this.refreshCart();
      }

      close() {
        this.classList.remove('is-open');
        document.body.classList.remove('bt-drawer-open');
        this.hidden = true;
        if (this.activeElement && typeof this.activeElement.focus === 'function') {
          this.activeElement.focus();
        }
      }

      showError(message) {
        if (!this.errorEl) return;
        this.errorEl.textContent = message || 'Could not update cart. Please try again.';
        this.errorEl.hidden = false;
      }

      clearError() {
        if (!this.errorEl) return;
        this.errorEl.textContent = '';
        this.errorEl.hidden = true;
      }

      async refreshCart() {
        try {
          const response = await fetch('/cart.js', { headers: { Accept: 'application/json' } });
          if (!response.ok) throw new Error('Failed to load cart');
          const cart = await response.json();
          this.renderCart(cart);
          return cart;
        } catch (err) {
          console.error(err);
          this.showError(err.message);
          return null;
        }
      }

      async changeItemQuantity(key, quantity) {
        this.isBusy = true;
        this.classList.add('is-loading');
        this.clearError();

        try {
          const response = await fetch(`${routes.cart_change_url}.js`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            body: JSON.stringify({
              id: key,
              quantity,
              sections: ['cart-icon-bubble'],
              sections_url: window.location.pathname,
            }),
          });

          const data = await response.json();
          if (!response.ok || data.status) {
            this.showError(data.description || data.message || 'Unable to update quantity.');
            await this.refreshCart();
            return;
          }

          if (data.sections) {
            updateHeaderCartSection(data.sections);
          } else {
            updateHeaderCartCountFallback(data.item_count);
          }

          this.renderCart(data);
        } catch (err) {
          console.error(err);
          this.showError('Network error while updating cart.');
        } finally {
          this.isBusy = false;
          this.classList.remove('is-loading');
        }
      }

      updateShippingBar(totalPriceCents) {
        if (!this.shippingWrap || this.getAttribute('data-free-shipping-enabled') !== 'true') return;
        const baseThreshold = Number(this.getAttribute('data-free-shipping-threshold') || 0);
        if (!baseThreshold || baseThreshold <= 0) return;

        const currencyRate = Number(window.Shopify?.currency?.rate || 1);
        const thresholdCents = Math.round(baseThreshold * currencyRate * 100);
        const remaining = Math.max(0, thresholdCents - totalPriceCents);
        const pct = Math.min(100, Math.round((totalPriceCents / thresholdCents) * 100));

        if (this.shippingText) {
          if (remaining === 0) {
            this.shippingText.textContent =
              this.getAttribute('data-free-shipping-unlocked') || 'You have unlocked free shipping!';
          } else {
            const template =
              this.getAttribute('data-free-shipping-text') || 'Spend [amount] more for free shipping';
            this.shippingText.textContent = template.replace('[amount]', formatMoney(remaining, this.moneyFormat));
          }
        }

        if (this.shippingFill) {
          this.shippingFill.style.width = `${pct}%`;
        }
        if (this.shippingBar) {
          this.shippingBar.setAttribute('aria-valuenow', String(pct));
        }
      }

      renderCart(cart) {
        if (!cart) return;

        if (this.countEl) {
          this.countEl.textContent = String(cart.item_count);
        }
        if (this.subtotalEl) {
          this.subtotalEl.textContent = formatMoney(cart.total_price, this.moneyFormat);
        }
        if (this.footerEl) {
          this.footerEl.hidden = cart.item_count === 0;
        }

        this.updateShippingBar(cart.total_price);

        if (!this.itemsContainer) return;
        this.itemsContainer.innerHTML = '';

        if (!cart.items || cart.items.length === 0) {
          const emptyDiv = document.createElement('div');
          emptyDiv.className = 'bt-drawer__empty';

          const msg = document.createElement('p');
          msg.textContent = 'Your cart is currently empty.';
          emptyDiv.appendChild(msg);

          const continueLink = document.createElement('a');
          continueLink.href = '/collections/all';
          continueLink.className = 'bt-btn bt-btn--small';
          continueLink.textContent = 'Continue shopping';
          emptyDiv.appendChild(continueLink);

          this.itemsContainer.appendChild(emptyDiv);
          return;
        }

        const list = document.createElement('ul');
        list.className = 'bt-cart-items list-unstyled';
        list.setAttribute('role', 'list');

        cart.items.forEach((item) => {
          list.appendChild(this.buildLineItem(item));
        });

        this.itemsContainer.appendChild(list);
      }

      buildLineItem(item) {
        const li = document.createElement('li');
        li.className = 'bt-cart-item';
        li.setAttribute('data-key', item.key);

        const mediaLink = document.createElement('a');
        mediaLink.href = item.url;
        mediaLink.className = 'bt-cart-item__media';

        if (item.featured_image?.url || item.image) {
          const img = document.createElement('img');
          img.src = item.featured_image?.url || item.image;
          img.alt = item.product_title || item.title || '';
          img.width = 80;
          img.height = 96;
          img.loading = 'lazy';
          img.className = 'bt-cart-item__img';
          mediaLink.appendChild(img);
        }
        li.appendChild(mediaLink);

        const details = document.createElement('div');
        details.className = 'bt-cart-item__details';

        const titleLink = document.createElement('a');
        titleLink.href = item.url;
        titleLink.className = 'bt-cart-item__title';
        titleLink.textContent = item.product_title || item.title;
        details.appendChild(titleLink);

        if (item.variant_title && item.variant_title !== 'Default Title') {
          const variantP = document.createElement('p');
          variantP.className = 'bt-cart-item__variant';
          variantP.textContent = item.variant_title;
          details.appendChild(variantP);
        }

        if (item.properties && item.properties.Delivery) {
          const propSpan = document.createElement('span');
          propSpan.className = 'bt-cart-roast-prop';
          propSpan.textContent = item.properties.Delivery;
          details.appendChild(propSpan);
        }

        const priceP = document.createElement('p');
        priceP.className = 'bt-cart-item__price';
        priceP.textContent = formatMoney(item.final_line_price, this.moneyFormat);
        details.appendChild(priceP);

        const controls = document.createElement('div');
        controls.className = 'bt-cart-item__controls';

        const qtyWrap = document.createElement('div');
        qtyWrap.className = 'bt-qty';

        const decBtn = document.createElement('button');
        decBtn.type = 'button';
        decBtn.className = 'bt-qty__btn';
        decBtn.setAttribute('data-bt-qty-change', '');
        decBtn.setAttribute('data-key', item.key);
        decBtn.setAttribute('data-qty', String(Math.max(0, item.quantity - 1)));
        decBtn.setAttribute('aria-label', `Decrease quantity of ${item.product_title || item.title}`);
        decBtn.textContent = '−';

        const qtyInput = document.createElement('input');
        qtyInput.type = 'number';
        qtyInput.className = 'bt-qty__input';
        qtyInput.value = String(item.quantity);
        qtyInput.min = '0';
        qtyInput.setAttribute('data-bt-qty-input', '');
        qtyInput.setAttribute('data-key', item.key);
        qtyInput.setAttribute('aria-label', `Quantity for ${item.product_title || item.title}`);

        const incBtn = document.createElement('button');
        incBtn.type = 'button';
        incBtn.className = 'bt-qty__btn';
        incBtn.setAttribute('data-bt-qty-change', '');
        incBtn.setAttribute('data-key', item.key);
        incBtn.setAttribute('data-qty', String(item.quantity + 1));
        incBtn.setAttribute('aria-label', `Increase quantity of ${item.product_title || item.title}`);
        incBtn.textContent = '+';

        qtyWrap.appendChild(decBtn);
        qtyWrap.appendChild(qtyInput);
        qtyWrap.appendChild(incBtn);
        controls.appendChild(qtyWrap);

        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'bt-cart-item__remove';
        removeBtn.setAttribute('data-bt-qty-change', '');
        removeBtn.setAttribute('data-key', item.key);
        removeBtn.setAttribute('data-qty', '0');
        removeBtn.setAttribute('aria-label', `Remove ${item.product_title || item.title}`);
        removeBtn.textContent = 'Remove';
        controls.appendChild(removeBtn);

        details.appendChild(controls);
        li.appendChild(details);

        return li;
      }
    }

    customElements.define('bt-cart-drawer', BtCartDrawer);
  }

  // Intercept product card AJAX Add to Cart forms
  document.addEventListener('submit', async (event) => {
    const form = event.target.closest('form[data-bt-atc-form]');
    if (!form) return;

    event.preventDefault();
    const submitBtn = form.querySelector('[type="submit"]');
    const originalText = submitBtn ? submitBtn.textContent : '';

    if (submitBtn) {
      submitBtn.setAttribute('aria-disabled', 'true');
      submitBtn.textContent = 'Adding...';
    }

    const drawer = document.querySelector('bt-cart-drawer');
    if (drawer) drawer.setActiveElement(submitBtn || document.activeElement);

    try {
      const formData = new FormData(form);
      formData.append('sections', 'cart-icon-bubble');
      formData.append('sections_url', window.location.pathname);

      const response = await fetch(`${routes.cart_add_url}.js`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: formData,
      });

      const data = await response.json();
      if (!response.ok || data.status) {
        if (drawer) {
          drawer.open(submitBtn);
          drawer.showError(data.description || data.message || 'Unable to add item to cart.');
        }
        return;
      }

      if (drawer) {
        await drawer.renderContents(data);
      } else {
        window.location.href = routes.cart_url || '/cart';
      }
    } catch (err) {
      console.error(err);
      if (drawer) {
        drawer.open(submitBtn);
        drawer.showError('Network error while adding item to cart.');
      }
    } finally {
      if (submitBtn) {
        submitBtn.removeAttribute('aria-disabled');
        submitBtn.textContent = originalText;
      }
    }
  });
  // Sample picker persistence (max 2 samples)
  document.addEventListener('change', async (e) => {
    const chk = e.target.closest('[data-bt-sample-check]');
    if (!chk) return;
    const wrap = chk.closest('[data-bt-cart-samples]');
    const checked = [...(wrap?.querySelectorAll('[data-bt-sample-check]:checked') || [])];
    if (checked.length > 2) {
      chk.checked = false;
      return;
    }
    try {
      await fetch('/cart/update.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ attributes: { Samples: checked.map((c) => c.value).join(', ') } }),
      });
    } catch {}
  });

  // Roastery sample / filter pack cart attribute toggle
  document.addEventListener('change', async (e) => {
    const chk = e.target.closest('[data-bt-roast-sample-toggle]');
    if (!chk) return;
    try {
      await fetch('/cart/update.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          attributes: { 'Roastery Sample': chk.checked ? chk.value : '' },
        }),
      });
    } catch {}
  });

  // Gift wrap note toggle (Beauty sample-picker drawer)
  document.addEventListener('change', async (e) => {
    const chk = e.target.closest('[data-bt-gift-toggle]');
    if (!chk) return;
    try {
      await fetch('/cart/update.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          attributes: { 'Gift Wrapping': chk.checked ? chk.value : '' },
        }),
      });
    } catch {}
  });

  // Bonus loot / cable pack toggle (Games loadout drawer)
  document.addEventListener('change', async (e) => {
    const chk = e.target.closest('[data-bt-loadout-loot-toggle]');
    if (!chk) return;
    try {
      await fetch('/cart/update.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          attributes: { 'Bonus Loot': chk.checked ? chk.value : '' },
        }),
      });
    } catch {}
  });
})();
