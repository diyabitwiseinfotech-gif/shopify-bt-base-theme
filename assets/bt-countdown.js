/**
 * Reusable countdown timer custom element (<bt-countdown>).
 * Reads target date from data-end-date (e.g. "2027-12-31 23:59" or ISO 8601).
 */
if (!customElements.get('bt-countdown')) {
  class BtCountdown extends HTMLElement {
    constructor() {
      super();
      this.timer = null;
    }

    connectedCallback() {
      const rawDate = (this.getAttribute('data-end-date') || '').trim();
      if (!rawDate) return;

      const normalized = rawDate.includes('T') ? rawDate : rawDate.replace(' ', 'T');
      this.targetTime = Date.parse(normalized);
      if (Number.isNaN(this.targetTime)) {
        this.targetTime = Date.parse(rawDate);
      }
      if (Number.isNaN(this.targetTime)) return;

      this.daysEl = this.querySelector('[data-bt-days]');
      this.hoursEl = this.querySelector('[data-bt-hours]');
      this.minutesEl = this.querySelector('[data-bt-minutes]');
      this.secondsEl = this.querySelector('[data-bt-seconds]');
      this.gridEl = this.querySelector('[data-bt-countdown-grid]');
      this.expiredEl = this.querySelector('[data-bt-countdown-expired]');

      this.update();
      this.timer = window.setInterval(() => this.update(), 1000);
    }

    disconnectedCallback() {
      if (this.timer) {
        window.clearInterval(this.timer);
        this.timer = null;
      }
    }

    update() {
      const diff = this.targetTime - Date.now();
      if (diff <= 0) {
        if (this.timer) {
          window.clearInterval(this.timer);
          this.timer = null;
        }
        this.setValues(0, 0, 0, 0);
        if (this.expiredEl && this.expiredEl.textContent.trim() !== '') {
          if (this.gridEl) this.gridEl.hidden = true;
          this.expiredEl.hidden = false;
        }
        return;
      }

      const totalSeconds = Math.floor(diff / 1000);
      const days = Math.floor(totalSeconds / 86400);
      const hours = Math.floor((totalSeconds % 86400) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      this.setValues(days, hours, minutes, seconds);
    }

    setValues(days, hours, minutes, seconds) {
      const pad = (n) => String(n).padStart(2, '0');
      if (this.daysEl) this.daysEl.textContent = pad(days);
      if (this.hoursEl) this.hoursEl.textContent = pad(hours);
      if (this.minutesEl) this.minutesEl.textContent = pad(minutes);
      if (this.secondsEl) this.secondsEl.textContent = pad(seconds);
    }
  }

  customElements.define('bt-countdown', BtCountdown);
}
