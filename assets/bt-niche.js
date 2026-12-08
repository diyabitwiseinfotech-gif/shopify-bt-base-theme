/**
 * Niche interactive components:
 * - <bt-before-after>: Before/After comparison slider (pointer drag + keyboard range)
 * - <bt-vehicle-finder>: Cascading Make -> Model -> Year lookup redirecting to collections
 */
if (!customElements.get('bt-before-after')) {
  class BtBeforeAfter extends HTMLElement {
    connectedCallback() {
      this.stage = this.querySelector('[data-bt-ba-stage]');
      this.range = this.querySelector('[data-bt-ba-range]');
      if (!this.stage || !this.range) return;

      this.setPosition(this.range.value || 50);

      this.range.addEventListener('input', () => {
        this.setPosition(this.range.value);
      });

      this.dragging = false;
      this.onPointerMove = (event) => {
        if (!this.dragging) return;
        this.updateFromClientX(event.clientX);
      };
      this.onPointerUp = () => {
        this.dragging = false;
      };

      this.stage.addEventListener('pointerdown', (event) => {
        if (event.target === this.range) return;
        this.dragging = true;
        if (this.stage.setPointerCapture) {
          try {
            this.stage.setPointerCapture(event.pointerId);
          } catch (e) {}
        }
        this.updateFromClientX(event.clientX);
      });

      this.stage.addEventListener('pointermove', this.onPointerMove);
      this.stage.addEventListener('pointerup', this.onPointerUp);
      this.stage.addEventListener('pointercancel', this.onPointerUp);
    }

    updateFromClientX(clientX) {
      const rect = this.stage.getBoundingClientRect();
      if (!rect.width) return;
      const pct = Math.min(100, Math.max(0, Math.round(((clientX - rect.left) / rect.width) * 100)));
      this.range.value = String(pct);
      this.setPosition(pct);
    }

    setPosition(value) {
      const num = Math.min(100, Math.max(0, Number(value) || 50));
      this.style.setProperty('--bt-ba-pos', `${num}%`);
    }
  }

  customElements.define('bt-before-after', BtBeforeAfter);
}

if (!customElements.get('bt-vehicle-finder')) {
  class BtVehicleFinder extends HTMLElement {
    connectedCallback() {
      const dataEl = this.querySelector('[data-bt-vehicle-rules]');
      this.form = this.querySelector('[data-bt-vf-form]');
      this.makeSelect = this.querySelector('[data-bt-vf-make]');
      this.modelSelect = this.querySelector('[data-bt-vf-model]');
      this.yearSelect = this.querySelector('[data-bt-vf-year]');
      this.statusEl = this.querySelector('[data-bt-vf-status]');
      if (!dataEl || !this.form || !this.makeSelect || !this.modelSelect || !this.yearSelect) return;

      try {
        this.rules = JSON.parse(dataEl.textContent || '[]');
      } catch (e) {
        this.rules = [];
      }

      this.fallbackUrl = this.getAttribute('data-fallback-url') || '/collections/all';
      this.populateMakes();

      this.makeSelect.addEventListener('change', () => {
        this.populateModels();
        this.populateYears();
        this.clearStatus();
      });

      this.modelSelect.addEventListener('change', () => {
        this.populateYears();
        this.clearStatus();
      });

      this.yearSelect.addEventListener('change', () => {
        this.clearStatus();
      });

      this.form.addEventListener('submit', (event) => {
        event.preventDefault();
        const url = this.resolveTargetUrl();
        if (url) {
          window.location.assign(url);
        } else if (this.statusEl) {
          this.statusEl.textContent = this.getAttribute('data-empty-message') || 'Please select a vehicle option.';
          this.statusEl.hidden = false;
        }
      });
    }

    clearStatus() {
      if (this.statusEl) {
        this.statusEl.hidden = true;
      }
    }

    uniqueValues(list) {
      return [...new Set(list.filter(Boolean))].sort((a, b) => a.localeCompare(b));
    }

    resetSelect(selectEl, placeholder, disabled) {
      selectEl.innerHTML = '';
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = placeholder;
      selectEl.appendChild(opt);
      selectEl.disabled = Boolean(disabled);
    }

    populateMakes() {
      const makes = this.uniqueValues(this.rules.map((r) => r.make));
      this.resetSelect(this.makeSelect, this.makeSelect.dataset.placeholder || 'Select make', makes.length === 0);
      makes.forEach((make) => {
        const opt = document.createElement('option');
        opt.value = make;
        opt.textContent = make;
        this.makeSelect.appendChild(opt);
      });
      this.populateModels();
      this.populateYears();
    }

    populateModels() {
      const make = this.makeSelect.value;
      const models = make
        ? this.uniqueValues(this.rules.filter((r) => r.make === make).map((r) => r.model))
        : [];
      this.resetSelect(this.modelSelect, this.modelSelect.dataset.placeholder || 'Select model', !make || models.length === 0);
      models.forEach((model) => {
        const opt = document.createElement('option');
        opt.value = model;
        opt.textContent = model;
        this.modelSelect.appendChild(opt);
      });
    }

    populateYears() {
      const make = this.makeSelect.value;
      const model = this.modelSelect.value;
      const years = make
        ? this.uniqueValues(
            this.rules
              .filter((r) => r.make === make && (!model || r.model === model))
              .map((r) => r.year)
          )
        : [];
      this.resetSelect(this.yearSelect, this.yearSelect.dataset.placeholder || 'Select year', !make || years.length === 0);
      years.forEach((year) => {
        const opt = document.createElement('option');
        opt.value = year;
        opt.textContent = year;
        this.yearSelect.appendChild(opt);
      });
    }

    resolveTargetUrl() {
      const make = this.makeSelect.value;
      const model = this.modelSelect.value;
      const year = this.yearSelect.value;

      if (!make) {
        return this.fallbackUrl || '';
      }

      const exact = this.rules.find(
        (r) => r.make === make && (!model || r.model === model) && (!year || r.year === year) && r.url
      );
      if (exact) return exact.url;

      const byModel = this.rules.find((r) => r.make === make && (!model || r.model === model) && r.url);
      if (byModel) return byModel.url;

      const byMake = this.rules.find((r) => r.make === make && r.url);
      if (byMake) return byMake.url;

      return this.fallbackUrl || '';
    }
  }

  customElements.define('bt-vehicle-finder', BtVehicleFinder);
}
