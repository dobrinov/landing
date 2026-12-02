// <landing-tour src="./my.tour.js"></landing-tour>
// The module's default export receives the element and returns a tour (started or not).

class LandingTourElement extends HTMLElement {
  async connectedCallback() {
    if (this.tour) return;
    const src = this.getAttribute('src');
    if (!src) return;
    const load = (this.loading = {});
    const mod = await import(new URL(src, document.baseURI).href);
    // removed, or removed and added again, while the module loaded: that later connect wins
    if (this.loading !== load || !this.isConnected || this.tour) return;
    this.loading = null;
    const make = mod.default;
    if (typeof make !== 'function') throw new Error('Landing: ' + src + ' must export a default function (el) => tour(el, …)');
    this.tour = make(this);
    if (this.tour && !this.tour.started) this.tour.start();
  }

  disconnectedCallback() {
    this.loading = null;
    if (this.tour) { this.tour.destroy(); this.tour = null; }
  }
}

if (typeof customElements !== 'undefined' && !customElements.get('landing-tour')) {
  customElements.define('landing-tour', LandingTourElement);
}

export { LandingTourElement };
