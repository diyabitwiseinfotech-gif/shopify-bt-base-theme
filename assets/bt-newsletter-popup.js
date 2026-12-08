/**
 * Newsletter popup (<bt-newsletter-popup>) with delay timer and localStorage/cookie expiry.
 */
if (!customElements.get('bt-newsletter-popup')) {
  class BtNewsletterPopup extends HTMLElement {
    connectedCallback() {
      this.STORAGE_KEY = 'bt_newsletter_dismissed_until';
      this.SESSION_KEY = 'bt_newsletter_closed_session';
      this.COOKIE_NAME = 'bt_newsletter_dismissed';

      this.dialog = this.querySelector('[role="dialog"]');
      this.dismissCheckbox = this.querySelector('[data-bt-nl-dismiss]');
      this.delayMs = Math.max(0, Number(this.getAttribute('data-delay') || 5)) * 1000;
      this.expireDays = Math.max(1, Number(this.getAttribute('data-expire-days') || 14));
      this.isPosted = this.getAttribute('data-posted') === 'true';
      this.hasErrors = this.getAttribute('data-has-errors') === 'true';
      this.timer = null;
      this.activeElement = null;

      this.querySelectorAll('[data-bt-nl-close]').forEach((el) => {
        el.addEventListener('click', () => this.close());
      });

      this.onKeyDown = (event) => {
        if (event.key === 'Escape' && !this.hidden) {
          this.close();
        }
      };
      document.addEventListener('keydown', this.onKeyDown);

      if (this.isPosted) {
        this.persistDismissal();
        this.open();
        return;
      }

      if (this.hasErrors) {
        this.open();
        return;
      }

      if (!this.isSuppressed()) {
        this.timer = window.setTimeout(() => this.open(), this.delayMs);
      }
    }

    disconnectedCallback() {
      if (this.timer) {
        window.clearTimeout(this.timer);
        this.timer = null;
      }
      document.removeEventListener('keydown', this.onKeyDown);
    }

    isSuppressed() {
      try {
        if (window.sessionStorage.getItem(this.SESSION_KEY) === '1') {
          return true;
        }
        const until = Number(window.localStorage.getItem(this.STORAGE_KEY) || 0);
        if (until > Date.now()) {
          return true;
        }
      } catch {
        // Fallback to cookie check below
      }
      return document.cookie.split('; ').some((row) => row.startsWith(`${this.COOKIE_NAME}=1`));
    }

    persistDismissal() {
      const expiresMs = this.expireDays * 86400 * 1000;
      const until = Date.now() + expiresMs;
      try {
        window.localStorage.setItem(this.STORAGE_KEY, String(until));
      } catch {
        // Ignore storage quota errors
      }
      const expiresDate = new Date(until).toUTCString();
      document.cookie = `${this.COOKIE_NAME}=1; expires=${expiresDate}; path=/; SameSite=Lax`;
    }

    open() {
      this.activeElement = document.activeElement;
      this.hidden = false;
      document.body.classList.add('bt-drawer-open');
      requestAnimationFrame(() => {
        this.dialog?.focus();
      });
    }

    close() {
      if (this.dismissCheckbox?.checked) {
        this.persistDismissal();
      } else {
        try {
          window.sessionStorage.setItem(this.SESSION_KEY, '1');
        } catch {
          // Ignore sessionStorage errors
        }
      }

      this.hidden = true;
      document.body.classList.remove('bt-drawer-open');
      if (this.activeElement && typeof this.activeElement.focus === 'function') {
        this.activeElement.focus();
      }
    }
  }

  customElements.define('bt-newsletter-popup', BtNewsletterPopup);
}
