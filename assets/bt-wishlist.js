/**
 * LocalStorage Wishlist (<bt-wishlist-page> + global heart/badge sync).
 */
(() => {
  const STORAGE_KEY = 'bt_wishlist_handles';

  function getHandles() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((h) => typeof h === 'string' && h.length > 0) : [];
    } catch (err) {
      console.error('BtWishlist: failed to read localStorage', err);
      return [];
    }
  }

  function saveHandles(handles) {
    try {
      const unique = Array.from(new Set(handles));
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(unique));
      document.dispatchEvent(new CustomEvent('bt:wishlist:updated', { detail: { handles: unique } }));
      return unique;
    } catch (err) {
      console.error('BtWishlist: failed to save localStorage', err);
      return handles;
    }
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

  function syncUI(handles) {
    const set = new Set(handles);

    document.querySelectorAll('[data-bt-wishlist-count]').forEach((badge) => {
      const spans = badge.querySelectorAll('span');
      const count = handles.length;
      if (spans[0]) spans[0].textContent = count < 100 ? String(count) : '99+';
      if (spans[1]) spans[1].textContent = `${count} items in wishlist`;
    });

    document.querySelectorAll('[data-bt-wishlist-btn]').forEach((btn) => {
      const handle = btn.getAttribute('data-product-handle');
      if (!handle) return;
      const active = set.has(handle);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.classList.toggle('is-active', active);

      const title = btn.getAttribute('data-product-title') || 'product';
      btn.setAttribute(
        'aria-label',
        active ? `Remove ${title} from wishlist` : `Add ${title} to wishlist`
      );
      btn.setAttribute('title', active ? 'Remove from wishlist' : 'Add to wishlist');

      const labelEl = btn.querySelector('[data-bt-wishlist-label]');
      if (labelEl) {
        labelEl.textContent = active ? 'Saved in wishlist' : 'Add to wishlist';
      }
    });
  }

  function toggleHandle(handle) {
    if (!handle) return;
    const handles = getHandles();
    const index = handles.indexOf(handle);
    if (index > -1) {
      handles.splice(index, 1);
    } else {
      handles.unshift(handle);
    }
    const next = saveHandles(handles);
    syncUI(next);
  }

  document.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-bt-wishlist-btn]');
    if (!btn) return;
    event.preventDefault();
    toggleHandle(btn.getAttribute('data-product-handle'));
  });

  document.addEventListener('DOMContentLoaded', () => {
    syncUI(getHandles());
  });

  document.addEventListener('shopify:section:load', () => {
    syncUI(getHandles());
  });

  document.addEventListener('bt:collection:updated', () => {
    syncUI(getHandles());
  });

  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY) {
      syncUI(getHandles());
    }
  });

  if (!customElements.get('bt-wishlist-page')) {
    class BtWishlistPage extends HTMLElement {
      connectedCallback() {
        this.gridEl = this.querySelector('[data-bt-wishlist-grid]');
        this.emptyEl = this.querySelector('[data-bt-wishlist-empty]');
        this.loadingEl = this.querySelector('[data-bt-wishlist-loading]');
        this.clearBtn = this.querySelector('[data-bt-wishlist-clear]');
        this.countTextEl = this.querySelector('[data-bt-wishlist-page-count]');
        this.moneyFormat = this.getAttribute('data-money-format') || '${{amount}}';
        this.cardStyle = this.getAttribute('data-card-style') || 'standard';

        if (this.clearBtn) {
          this.clearBtn.addEventListener('click', () => {
            const next = saveHandles([]);
            syncUI(next);
          });
        }

        this.onUpdated = (event) => {
          const handles = event.detail?.handles ?? getHandles();
          this.render(handles);
        };
        document.addEventListener('bt:wishlist:updated', this.onUpdated);

        this.render(getHandles());
      }

      disconnectedCallback() {
        document.removeEventListener('bt:wishlist:updated', this.onUpdated);
      }

      async render(handles) {
        if (this.countTextEl) {
          this.countTextEl.textContent = `${handles.length} ${handles.length === 1 ? 'item' : 'items'}`;
        }
        if (this.clearBtn) {
          this.clearBtn.hidden = handles.length === 0;
        }

        if (!handles.length) {
          if (this.loadingEl) this.loadingEl.hidden = true;
          if (this.gridEl) {
            this.gridEl.innerHTML = '';
            this.gridEl.hidden = true;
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
        }

        if (this.loadingEl) this.loadingEl.hidden = true;

        if (!products.length) {
          if (this.gridEl) {
            this.gridEl.innerHTML = '';
            this.gridEl.hidden = true;
          }
          if (this.emptyEl) this.emptyEl.hidden = false;
          return;
        }

        if (this.gridEl) {
          this.gridEl.innerHTML = '';
          products.forEach((product) => {
            this.gridEl.appendChild(this.buildCard(product));
          });
          this.gridEl.hidden = false;
        }

        syncUI(validHandles);
      }

      buildCard(product) {
        const article = document.createElement('article');
        article.className = `bt-card bt-card--${this.cardStyle}`;
        article.setAttribute('data-product-handle', product.handle);

        const media = document.createElement('div');
        media.className = 'bt-card__media';

        const link = document.createElement('a');
        link.href = product.url;
        link.className = 'bt-card__link';
        link.setAttribute('aria-label', product.title);

        if (product.featured_image) {
          const img = document.createElement('img');
          img.src = product.featured_image;
          img.alt = product.title;
          img.loading = 'lazy';
          img.width = 600;
          img.height = 750;
          img.className = 'bt-card__img';
          link.appendChild(img);
        }

        if (Array.isArray(product.images) && product.images[1]) {
          const hoverImg = document.createElement('img');
          hoverImg.src = product.images[1];
          hoverImg.alt = '';
          hoverImg.loading = 'lazy';
          hoverImg.width = 600;
          hoverImg.height = 750;
          hoverImg.className = 'bt-card__img bt-card__img--hover';
          link.appendChild(hoverImg);
        }
        media.appendChild(link);

        const variant = product.variants?.find((v) => v.available) || product.variants?.[0];
        const price = variant ? variant.price : product.price;
        const comparePrice = variant ? variant.compare_at_price : product.compare_at_price;
        const onSale = Boolean(product.available && comparePrice && comparePrice > price);

        if (!product.available || onSale) {
          const badges = document.createElement('div');
          badges.className = 'bt-card__badges';
          const badge = document.createElement('span');
          if (!product.available) {
            badge.className = 'bt-badge bt-badge--soldout';
            badge.textContent = 'Sold out';
          } else {
            const discount = Math.round(((comparePrice - price) * 100) / comparePrice);
            badge.className = 'bt-badge bt-badge--sale';
            badge.textContent = `-${discount}%`;
          }
          badges.appendChild(badge);
          media.appendChild(badges);
        }

        const tools = document.createElement('div');
        tools.className = 'bt-card__tools';
        tools.setAttribute('role', 'group');
        tools.setAttribute('aria-label', 'Product actions');

        const wishBtn = document.createElement('button');
        wishBtn.type = 'button';
        wishBtn.className = 'bt-card__tool-btn is-active';
        wishBtn.setAttribute('data-bt-wishlist-btn', '');
        wishBtn.setAttribute('data-product-handle', product.handle);
        wishBtn.setAttribute('data-product-title', product.title);
        wishBtn.setAttribute('aria-pressed', 'true');
        wishBtn.setAttribute('aria-label', `Remove ${product.title} from wishlist`);
        wishBtn.innerHTML =
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true" focusable="false"><path d="M12 21s-6.7-4.35-9.33-8.17C.65 9.88 1.65 5.5 5.42 4.3A5.2 5.2 0 0 1 12 6.5a5.2 5.2 0 0 1 6.58-2.2c3.77 1.2 4.77 5.58 2.75 8.53C18.7 16.65 12 21 12 21Z"/></svg>';
        tools.appendChild(wishBtn);

        const cmpBtn = document.createElement('button');
        cmpBtn.type = 'button';
        cmpBtn.className = 'bt-card__tool-btn';
        cmpBtn.setAttribute('data-bt-compare-btn', '');
        cmpBtn.setAttribute('data-product-handle', product.handle);
        cmpBtn.setAttribute('aria-pressed', 'false');
        cmpBtn.setAttribute('aria-label', `Compare ${product.title}`);
        cmpBtn.innerHTML =
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true" focusable="false"><path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/></svg>';
        tools.appendChild(cmpBtn);

        media.appendChild(tools);

        const actions = document.createElement('div');
        actions.className = 'bt-card__actions';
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
            btn.className = 'bt-btn bt-btn--small bt-card__atc';
            btn.textContent = 'Add to cart';
            form.appendChild(btn);

            actions.appendChild(form);
          } else {
            const optsLink = document.createElement('a');
            optsLink.href = product.url;
            optsLink.className = 'bt-btn bt-btn--small bt-card__atc';
            optsLink.textContent = 'Select options';
            actions.appendChild(optsLink);
          }
        } else {
          const soldOutSpan = document.createElement('span');
          soldOutSpan.className = 'bt-btn bt-btn--small bt-btn--disabled';
          soldOutSpan.setAttribute('aria-disabled', 'true');
          soldOutSpan.textContent = 'Sold out';
          actions.appendChild(soldOutSpan);
        }
        media.appendChild(actions);
        article.appendChild(media);

        const info = document.createElement('div');
        info.className = 'bt-card__info';

        if (product.type) {
          const typeP = document.createElement('p');
          typeP.className = 'bt-card__type';
          typeP.textContent = product.type;
          info.appendChild(typeP);
        }

        const titleHeading = document.createElement('h2');
        titleHeading.className = 'bt-card__title';
        const titleA = document.createElement('a');
        titleA.href = product.url;
        titleA.textContent = product.title;
        titleHeading.appendChild(titleA);
        info.appendChild(titleHeading);

        const priceDiv = document.createElement('div');
        priceDiv.className = 'bt-card__price';
        const priceSpan = document.createElement('span');
        priceSpan.className = onSale ? 'bt-price bt-price--sale' : 'bt-price';
        priceSpan.textContent = formatMoney(price, this.moneyFormat);
        priceDiv.appendChild(priceSpan);

        if (onSale) {
          const compareS = document.createElement('s');
          compareS.className = 'bt-price bt-price--compare';
          compareS.textContent = formatMoney(comparePrice, this.moneyFormat);
          priceDiv.appendChild(compareS);
        }
        info.appendChild(priceDiv);
        article.appendChild(info);

        return article;
      }
    }

    customElements.define('bt-wishlist-page', BtWishlistPage);
  }
})();
