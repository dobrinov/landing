import { h, svg, icon, fitScaledIn } from './ui.js';
import { record, play, applyProps, Cancelled } from './script.js';
import { renderPage } from './page.js';
import { clamp, keyToIndex, createWheelGate, swipeDirection, uniqueIds, indexFromHash, pickTheme } from './nav.js';

const CHEVRON_L = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M10 3.5L5.5 8l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CHEVRON_R = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M6 3.5L10.5 8 6 12.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CARET = '<svg viewBox="0 0 10 10" width="10" height="10" aria-hidden="true"><path d="M2 3.5L5 6.5 8 3.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const SUN = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><circle cx="8" cy="8" r="3" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
const MOON = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M13.5 9.5A5.5 5.5 0 0 1 6.5 2.5a5.5 5.5 0 1 0 7 7z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>';
const MOUSE = '<svg viewBox="0 0 16 24" width="16" height="24" aria-hidden="true"><rect x="1" y="1" width="14" height="22" rx="7" fill="none" stroke="currentColor" stroke-width="1.4"/><path class="lt-wheel" d="M8 6v4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
const PLAY = '<svg class="lt-play" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M5 3.2v9.6L12.6 8z" fill="currentColor"/></svg>';
const PAUSE = '<svg class="lt-pause" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><rect x="4" y="3.5" width="2.6" height="9" rx="1" fill="currentColor"/><rect x="9.4" y="3.5" width="2.6" height="9" rx="1" fill="currentColor"/></svg>';
const EXTERNAL = '<svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true"><path d="M5 3h6v6M11 3L4 10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CURSOR = '<svg viewBox="0 0 22 22" width="22" height="22" aria-hidden="true"><path d="M3 2l15 7.5-6.4 1.6L8.6 17.5z"/></svg>';
export const LANDING_MARK = '<svg viewBox="0 0 64 64" width="18" height="18" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#10141d"/><circle cx="17" cy="18.5" r="5.5" fill="#4a6cff"/><circle cx="26.5" cy="30" r="5.5" fill="#2a9ba3"/><rect x="31" y="38.5" width="21" height="8.5" rx="4.25" fill="#45c75b"/></svg>';

const CHIP_COLORS = ['#4a6cff', '#2a9ba3', '#45c75b', '#d97706', '#a855f7', '#e11d48', '#0ea5e9', '#71717a'];

let cssInjected = false;
function injectCss() {
  if (cssInjected || typeof document === 'undefined') return;
  cssInjected = true;
  if (document.querySelector('link[data-landing-css], style[data-landing-css]')) return;
  const href = new URL('./landing.css', import.meta.url).href;
  // already linked by the page, without the marker
  if ([...document.querySelectorAll('link[rel~="stylesheet"]')].some((l) => l.href === href)) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = href;
  link.dataset.landingCss = '';
  // before the page's own stylesheets, so a page's rules win over Landing's at equal specificity
  document.head.insertBefore(link, document.head.querySelector('link[rel~="stylesheet"], style'));
}

export function tour(target, options) {
  return new Tour(target, options);
}

// steps that only change the screen, with nothing to watch
const SETUP_OPS = new Set(['set', 'show', 'hide', 'call']);

// What a note points at. An element with a visible box (a background, a border, a shadow: a button,
// a bar, a card) is aimed at as a whole. A bare row of text, such as a terminal line, is as wide as its
// parent but only the words show, so the note aims at the words instead of the row's empty middle.
function contentRect(el) {
  const box = el.getBoundingClientRect();
  if (typeof document.createRange !== 'function' || !el.firstChild) return box;
  const cs = getComputedStyle(el);
  const painted = (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent') || cs.backgroundImage !== 'none'
    || cs.boxShadow !== 'none' || ['Top', 'Right', 'Bottom', 'Left'].some((k) => parseFloat(cs['border' + k + 'Width']) > 0);
  if (painted || box.height > 48) return box; // only a single line of text
  const range = document.createRange();
  range.selectNodeContents(el);
  const c = range.getBoundingClientRect();
  if (!c.width || c.width >= box.width * .6) return box;
  const left = Math.max(box.left, c.left), right = Math.min(box.right, c.right);
  return right - left < 4 ? box : { left, top: box.top, width: right - left, height: box.height };
}

export class Tour {
  constructor(target, options = {}) {
    this.target = typeof target === 'string' ? document.querySelector(target) : target;
    if (!this.target) throw new Error('Landing: no element for ' + target);
    this.o = options;
    this.features = [];
    this.i = -1;
    this.applied = new Set();
    this.token = { cancelled: false };
    this.started = false;
  }

  // def: { id, name, title, body, focus, zoom, color, action: { label, done, run, repeat } }
  // `zoom` (a selector or a list) brings that part of the screen up to fill the stage, so each slide shows only what it is about.
  // `title` and `body` are read out to screen readers; what people see are the steps, and the
  // coachmarks the steps put up with s.note(): none, one or several, each when it makes sense.
  // build: (s) => s.move(...).click(...).note('#thing', 'What just happened')
  slide(def, build) {
    this.features.push({ ...def, kind: 'feature', ops: record(build), actionOps: def.action ? record(def.action.run) : [] });
    return this;
  }

  get slides() {
    if (this._slides) return this._slides;
    const intro = this.o.intro || {};
    const install = this.o.install;
    const end = this.o.end || {};
    const list = [
      { kind: 'intro', id: intro.id || 'intro', name: intro.name || 'Intro' },
      ...this.features,
      install ? { kind: 'install', id: install.id || 'install', name: install.name || 'Install', aliases: install.aliases } : null,
      { kind: 'end', id: end.id, name: end.name || (install ? 'At a glance' : 'Get started'), aliases: end.aliases },
    ].filter(Boolean);
    const ids = uniqueIds(list);
    list.forEach((s, k) => { s.id = ids[k]; });
    this._slides = list;
    return list;
  }

  // The slide the CTA leads to: Install when there is one, otherwise the end.
  get convertIndex() {
    const k = this.slides.findIndex((s) => s.kind === 'install');
    return k >= 0 ? k : this.slides.length - 1;
  }

  // A slide from a URL hash: its id, or one of its aliases (old ids, so old links still land).
  indexFromHash(hash) {
    const k = indexFromHash(hash, this.slides.map((s) => s.id));
    if (k >= 0) return k;
    const id = String(hash || '').replace(/^#/, '');
    return id ? this.slides.findIndex((s) => (s.aliases || []).includes(id)) : -1;
  }

  // The plain, scrolling version of this tour: on the same URL with ?page (option `page`, or false for none).
  get pageParam() { return this.o.page === false ? null : (this.o.page && this.o.page.param) || 'page'; }
  pageHref() {
    const u = new URL(location.href);
    u.hash = '';
    u.searchParams.set(this.pageParam, '');
    return u.pathname + u.search.replace(/=$|=(?=&)/g, '');
  }

  start() {
    if (this.started) return this;
    this.started = true;
    injectCss();
    this.reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.mount();
    this.bind();
    if (this.pageParam && typeof location !== 'undefined' && new URLSearchParams(location.search).has(this.pageParam)) {
      renderPage(this);
      return this;
    }
    const fromHash = this.o.history === false ? -1 : this.indexFromHash(location.hash);
    this.go(fromHash >= 0 ? fromHash : (this.o.startAt ?? 0), { history: 'replace' });
    return this;
  }

  // ——— DOM ———

  mount() {
    const o = this.o, p = o.product || {};
    const slides = this.slides;
    const feats = slides.filter((s) => s.kind === 'feature');
    this.themes = o.themes && o.themes.length ? o.themes : ['light'];
    this.storageKey = o.storageKey || 'landing-theme';
    let stored = null;
    try { stored = localStorage.getItem(this.storageKey); } catch (e) { /* private mode */ }
    const prefersDark = typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = o.theme || pickTheme({ themes: this.themes, stored, prefersDark });

    const logo = p.logo ? (p.logo.trim().startsWith('<') ? svg(p.logo) : h('img', { src: p.logo, alt: '', width: 26, height: 26 })) : null;
    if (logo) logo.classList.add('lt-logo');

    this.label = h('span', { class: 'lt-label-text' });
    this.labelBtn = h('button', { type: 'button', class: 'lt-label', 'aria-haspopup': 'menu', 'aria-expanded': 'false', title: 'All slides' }, this.label, svg(CARET));
    this.menu = h('div', { class: 'lt-menu lt-scrollable', role: 'menu', hidden: true },
      slides.map((s, k) => h('button', { type: 'button', role: 'menuitem', class: 'lt-menu-item', on: { click: () => { this.closeMenu(); this.go(k); } } },
        h('span', { class: 'lt-menu-no' }, String(k + 1).padStart(2, '0')),
        h('span', { class: 'lt-menu-name' }, s.name),
        h('span', { class: 'lt-menu-seen' }, 'seen'))));
    this.menuItems = [...this.menu.children];

    this.dots = slides.map((s, k) => h('button', {
      type: 'button', class: 'lt-dot', 'aria-label': (k + 1) + ': ' + s.name,
      on: { click: () => this.go(k) },
    }, h('i'), h('span', { class: 'lt-tip' }, s.name)));

    this.themeBtn = this.themes.length > 1
      ? h('button', { type: 'button', class: 'lt-icon-btn lt-theme', on: { click: () => this.toggleTheme() } })
      : null;

    // autoplay: moves on by itself once a slide has shown everything; any interaction turns it off
    this.autoplay = o.autoplay !== false; // on unless turned off
    this.autoBtn = h('button', {
      type: 'button', class: 'lt-autoplay', 'data-lt-keep-auto': '',
      on: { click: () => this.setAutoplay(!this.autoplay) },
    }, svg(PLAY), svg(PAUSE), this.autoTip = h('span', { class: 'lt-tip' }));

    const cta = o.cta || {};
    this.ctaBtn = h('button', { type: 'button', class: 'lt-cta', on: { click: () => this.go(this.convertIndex) } },
      cta.icon === false ? null : icon(cta.icon || 'download'), cta.label || 'Get started');

    const header = h('header', { class: 'lt-nav' },
      h('div', { class: 'lt-brand' },
        h('button', { type: 'button', class: 'lt-home', 'aria-label': (p.name || 'Product') + ', back to the start', on: { click: () => this.go(0) } },
          logo, h('span', { class: 'lt-name' }, p.name || '')),
        h('div', { class: 'lt-label-wrap' }, this.labelBtn, this.menu)),
      h('div', { class: 'lt-nav-mid' }, h('nav', { class: 'lt-dots', 'aria-label': 'Slides' }, this.dots), this.autoBtn),
      h('div', { class: 'lt-actions' }, this.themeBtn, this.ctaBtn));

    // stage
    this.screenHost = h('div', { class: 'lt-screen-host' });
    const intro = o.intro || {};
    this.intro = h('div', { class: 'lt-intro lt-scrollable' },
      intro.badge ? h('span', { class: 'lt-intro-badge' }, intro.badge) : null,
      h('h1', { class: 'lt-intro-title', tabindex: '-1' }, intro.title || p.name || ''),
      intro.body ? h('p', { class: 'lt-intro-body' }, intro.body) : null,
      intro.chips && feats.length ? h('div', { class: 'lt-chips' }, feats.map((f, k) => h('button', {
        type: 'button', class: 'lt-chip', on: { click: () => this.go(slides.indexOf(f)) },
      }, h('i', { style: { background: f.color || CHIP_COLORS[k % CHIP_COLORS.length] } }), f.name))) : null,
      h('div', { class: 'lt-intro-actions' },
        this.introBtn = h('button', { type: 'button', class: 'lt-btn lt-btn-primary', 'data-lt-keep-auto': '', on: { click: () => this.next() } }, intro.primary || 'Show me around'),
        intro.secondary === false ? null : h('button', { type: 'button', class: 'lt-btn', on: { click: () => this.go(this.convertIndex) } }, intro.secondary || cta.label || 'Get started')),
      h('span', { class: 'lt-scroll-hint' }, svg(MOUSE), h('span', { class: 'lt-hint-fine' }, 'or scroll, or use the arrow keys'), h('span', { class: 'lt-hint-touch' }, 'or swipe')));

    // the slide's title and body, for screen readers: on screen the steps and their coachmarks do the explaining
    this.cardTitle = h('h2', { class: 'lt-card-title' });
    this.cardBody = h('p', { class: 'lt-card-body' });
    this.card = h('section', { class: 'lt-card lt-sr', 'aria-live': 'polite', tabindex: '-1' }, this.cardTitle, this.cardBody);
    // the one thing a slide can offer to try
    this.cardAction = h('button', { type: 'button', class: 'lt-slide-action', on: { click: () => this.runAction() } });
    // coachmarks that steps put up with s.note()
    this.notesEl = h('div', { class: 'lt-notes' });
    this.notes = [];

    this.installEl = this.o.install ? this.buildEnd(this.o.install, { kind: 'install' }) : null;
    this.endEl = this.buildEnd(this.o.end || {}, { kind: 'end', light: !!this.o.install });
    this.toastEl = h('div', { class: 'lt-toast', role: 'status' });
    // keys the ghost presses or types, shown large like a screencast's key display
    this.keysEl = h('div', { class: 'lt-keys', 'aria-hidden': 'true' });
    this.cursorEl = h('div', { class: 'lt-cursor', 'aria-hidden': 'true' }, svg(CURSOR));
    // when a slide has shown everything: “Next: <slide>”, beside the next arrow
    this.nextHint = h('button', { type: 'button', class: 'lt-next-hint', inert: true, on: { click: () => this.next() } },
      h('span', { class: 'lt-next-hint-text' }), h('span', { class: 'lt-hint-touch' }, ' · or swipe'));
    this.prevBtn = h('button', { type: 'button', class: 'lt-arrow lt-arrow-prev', 'aria-label': 'Previous slide', on: { click: () => this.prev() } }, svg(CHEVRON_L));
    this.nextBtn = h('button', { type: 'button', class: 'lt-arrow lt-arrow-next', 'aria-label': 'Next slide', on: { click: () => this.next() } }, svg(CHEVRON_R));

    this.progress = h('div', { class: 'lt-progress', 'aria-hidden': 'true' }, h('i'));
    this.stage = h('main', { class: 'lt-stage' },
      this.progress, this.screenHost, this.intro, this.notesEl, this.cardAction, this.card, this.installEl, this.endEl, this.toastEl, this.keysEl, this.cursorEl, this.nextHint, this.prevBtn, this.nextBtn);

    this.root = h('div', {
      class: ['lt-root', o.fill === 'container' ? 'lt-fill-container' : null],
      role: 'region', 'aria-roledescription': 'product tour', 'aria-label': (p.name || 'Product') + ' tour',
      tabindex: '-1',
    }, header, this.stage);
    this.target.replaceChildren(this.root);
    this.setTheme(theme, { store: false });
  }

  // The Install slide and the last slide. Install is the dark box with the actions and first steps;
  // the last slide, after it, is light: the facts, the links, the page version and Replay.
  // Without an Install slide the last slide is the dark box and holds everything.
  buildEnd(e, { kind, light = false }) {
    const actions = (e.actions || []).map((a, k) => {
      const tag = a.href ? 'a' : 'button';
      const props = { class: ['lt-end-action', (a.primary ?? k === 0) ? 'is-primary' : null] };
      if (a.href) { props.href = a.href; if (a.newTab) { props.target = '_blank'; props.rel = 'noopener'; } } else { props.type = 'button'; }
      if (a.onClick) props.on = { click: a.onClick };
      return h(tag, props, a.icon === false ? null : icon(a.icon || 'download'), a.label, a.note ? h('span', { class: 'lt-end-note' }, a.note) : null);
    });
    const steps = (e.steps || []).map((s, k) => h('div', { class: 'lt-end-step' },
      h('span', { class: 'lt-end-step-no' }, String(k + 1).padStart(2, '0')),
      h('span', { class: 'lt-end-step-title' }, s.title),
      s.body ? h('span', { class: 'lt-end-step-body' }, s.body) : null));
    const live = e.live ? h('a', { class: 'lt-end-live', href: e.live.href, target: '_blank', rel: 'noopener' }, e.live.label || 'Try the live app', svg(EXTERNAL)) : null;
    const last = kind === 'end';
    const badge = !last || this.o.badge === false ? null : h(this.o.badgeHref ? 'a' : 'span', { class: 'lt-made-with', href: this.o.badgeHref || null }, svg(LANDING_MARK), 'Tour made with Landing');
    const page = last && this.pageParam && !this.pageMode ? h('a', { class: 'lt-btn lt-btn-sm lt-end-page', href: this.pageHref() }, 'Read it as one page') : null;
    const replayCls = ['lt-btn lt-btn-sm', light ? null : 'lt-btn-ghost-dark'];
    // on the page version the tour is a link away; in the tour it starts over
    const replay = !last ? null : this.pageMode
      ? h('a', { class: replayCls, href: location.pathname }, 'Take the tour')
      : h('button', { type: 'button', class: replayCls, on: { click: () => this.go(0) } }, 'Replay the tour');
    const el = h('section', { class: ['lt-end lt-scrollable', 'lt-' + kind, light ? 'is-light' : null], 'aria-label': e.name || (kind === 'install' ? 'Install' : 'Get started') },
      h('div', { class: 'lt-end-inner' },
        e.eyebrow ? h('span', { class: 'lt-end-eyebrow' }, e.eyebrow) : null,
        h('h2', { class: 'lt-end-title', tabindex: '-1' }, e.title || ''),
        e.body ? h('p', { class: 'lt-end-body' }, e.body) : null,
        actions.length || live ? h('div', { class: 'lt-end-actions' }, actions, live) : null,
        e.facts && e.facts.length ? h('dl', { class: 'lt-end-facts' }, e.facts.map((f) => h('div', { class: 'lt-end-fact' },
          h('dt', null, f.value), h('dd', null, f.label)))) : null,
        steps.length ? h('div', { class: 'lt-end-steps' }, steps) : null,
        last || e.footnote ? h('div', { class: 'lt-end-foot' },
          h('span', { class: 'lt-end-foot-text' }, e.footnote || ''),
          last ? (e.links || []).map((l) => h('a', { href: l.href, class: 'lt-end-link' }, l.label)) : null,
          page,
          replay) : null,
        badge));
    el.hidden = true;
    return el;
  }

  // ——— Events ———

  bind() {
    const gate = createWheelGate();
    this.onKey = (e) => {
      if (!this.menu.hidden) {
        if (e.key === 'Escape') { e.preventDefault(); this.closeMenu({ focus: true }); return; }
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          const k = this.menuItems.indexOf(document.activeElement);
          const len = this.menuItems.length;
          this.menuItems[k < 0 ? 0 : (k + (e.key === 'ArrowDown' ? 1 : -1) + len) % len].focus();
          return;
        }
        if (e.key === 'Tab') { this.closeMenu(); return; }
      }
      if (!this.isActive()) return;
      const n = keyToIndex(e, this.i, this.slides.length);
      if (n == null) return;
      // keys that scroll go to a scrollable box that still has room
      const dir = { ArrowDown: 1, PageDown: 1, ' ': e.shiftKey ? -1 : 1, ArrowUp: -1, PageUp: -1 }[e.key];
      if (dir && this.canScroll(document.activeElement, dir)) return;
      e.preventDefault();
      this.closeMenu();
      this.go(n);
    };
    this.onWheel = (e) => {
      if (e.ctrlKey) return; // pinch-zoom on a trackpad
      if (this.canScroll(e.target, e.deltaY)) return;
      const d = gate(e.deltaY);
      if (d) this.go(this.i + d);
    };
    this.onTouchStart = (e) => {
      // one finger, and not on something the visitor drags inside the screen (a compare handle)
      if (e.touches.length !== 1 || (e.target instanceof Element && e.target.closest('[data-lt-drag]'))) { this.touch = null; return; }
      // read scroll room now: by touchend the browser has already scrolled
      this.touch = [e.touches[0].clientX, e.touches[0].clientY, this.canScroll(e.target, -1), this.canScroll(e.target, 1)];
    };
    this.onTouchEnd = (e) => {
      if (!this.touch) return;
      const [x0, y0, roomUp, roomDown] = this.touch;
      this.touch = null;
      const t = e.changedTouches[0];
      const dx = t.clientX - x0, dy = t.clientY - y0;
      // a vertical swipe inside something that scrolls is a scroll, not a slide change
      if (Math.abs(dy) > Math.abs(dx) && (dy < 0 ? roomDown : roomUp)) return;
      const d = swipeDirection(dx, dy);
      if (d) this.go(this.i + d);
    };
    // a visitor who does anything takes over from autoplay; the autoplay button and "Show me around" do not count
    this.onInteract = (e) => {
      if (!this.autoplay) return;
      if (e.type === 'keydown' && (!this.isActive() || ['Shift', 'Control', 'Alt', 'Meta'].includes(e.key))) return;
      if (e.target instanceof Element && e.target.closest('[data-lt-keep-auto]')) return;
      // on the intro, moving on (the next arrow, a forward key, a scroll or a swipe) starts the tour, like "Show me around"
      if (this.slides[this.i].kind === 'intro') {
        if (e.type === 'wheel' || e.type === 'touchstart') return;
        if (e.type === 'keydown' && (['ArrowRight', 'ArrowDown', 'PageDown', 'Enter'].includes(e.key) || (e.key === ' ' && !e.shiftKey))) return;
        if (e.target instanceof Element && e.target.closest('.lt-arrow-next')) return;
      }
      this.setAutoplay(false);
    };
    this.onDocClick = (e) => {
      if (!this.menu.hidden && !this.menu.contains(e.target) && !this.labelBtn.contains(e.target)) this.closeMenu();
    };
    this.onPop = () => {
      let n = this.indexFromHash(location.hash);
      if (n < 0 && !location.hash.replace('#', '')) n = this.o.startAt ?? 0;
      if (n >= 0 && n !== this.i) this.go(n, { history: false });
    };
    this.labelBtn.addEventListener('click', () => (this.menu.hidden ? this.openMenu() : this.closeMenu()));
    for (const t of ['pointerdown', 'wheel', 'touchstart']) this.root.addEventListener(t, this.onInteract, { capture: true, passive: true });
    window.addEventListener('keydown', this.onInteract, { capture: true });
    this.syncAutoplay();
    if (this.o.keyboard !== false) window.addEventListener('keydown', this.onKey);
    this.root.addEventListener('wheel', this.onWheel, { passive: true });
    this.stage.addEventListener('touchstart', this.onTouchStart, { passive: true });
    this.stage.addEventListener('touchend', this.onTouchEnd, { passive: true });
    document.addEventListener('click', this.onDocClick);
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObs = new ResizeObserver(() => {
        const s = this.slides[this.i];
        if (this.screen && s) { this.screen.style.transform = this.zoomed = this.zoomFor(s); }
        this.placeNotes();
      });
      this.resizeObs.observe(this.stage);
    }
    if (this.o.history !== false) window.addEventListener('popstate', this.onPop);
  }

  // Keys belong to this tour when focus is inside it, or nowhere in particular and the tour is on screen.
  isActive() {
    if (!this.root.isConnected) return false;
    const a = document.activeElement;
    if (a && a !== document.body && a !== document.documentElement) return this.root.contains(a);
    const r = this.root.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight;
  }

  canScroll(el, delta) {
    for (let n = el; n && n !== this.root; n = n.parentElement) {
      if (!n.classList || !n.classList.contains('lt-scrollable')) continue;
      if (n.scrollHeight <= n.clientHeight + 1) return false;
      return delta > 0 ? n.scrollTop + n.clientHeight < n.scrollHeight - 1 : n.scrollTop > 0;
    }
    return false;
  }

  openMenu() {
    this.menu.hidden = false;
    this.labelBtn.setAttribute('aria-expanded', 'true');
    (this.menuItems[this.i] || this.menuItems[0]).focus();
  }

  closeMenu({ focus = false } = {}) {
    if (this.menu.hidden) return;
    this.menu.hidden = true;
    this.labelBtn.setAttribute('aria-expanded', 'false');
    if (focus) this.labelBtn.focus();
  }

  // ——— Navigation ———

  next() { this.go(this.i + 1); }
  prev() { this.go(this.i - 1); }

  // history: true pushes an entry, 'replace' replaces the current one, false leaves it alone
  go(target, { history = true } = {}) {
    const slides = this.slides;
    let n = typeof target === 'string' ? slides.findIndex((s) => s.id === target) : target;
    if (n < 0 && typeof target === 'string') return;
    n = clamp(n, slides.length);
    if (n === this.i) return;
    const from = this.i;
    this.i = n;
    this.seen = this.seen || new Set();
    this.seen.add(n);
    this.token.cancelled = true;
    const token = (this.token = { cancelled: false });
    this.finished = -1;
    this.hideNextHint();
    const hadFocus = this.root.contains(document.activeElement);
    this.render();
    if (hadFocus) this.keepFocus();
    if (history && this.o.history !== false && typeof location !== 'undefined') {
      const url = '#' + slides[n].id;
      if (history === 'replace' || this.o.history === 'replace' || from < 0) window.history.replaceState(null, '', url);
      else window.history.pushState(null, '', url);
    }
    this.root.dispatchEvent(new CustomEvent('landing:slide', { detail: { index: n, id: slides[n].id, kind: slides[n].kind }, bubbles: true }));
    if (typeof this.o.onSlide === 'function') this.o.onSlide({ index: n, id: slides[n].id, kind: slides[n].kind });
    this.staging = this.stageSlide(n, token).catch((err) => { if (!(err instanceof Cancelled)) console.error(err); });
  }

  // The focused control may have just been hidden (Show me around, the last Next, a menu item): move focus to the new slide.
  keepFocus() {
    const a = document.activeElement;
    if (a && a !== document.body && this.root.contains(a) && a.getClientRects().length && !a.closest('[hidden]')) return;
    const kind = this.slides[this.i].kind;
    const el = kind === 'intro' ? this.intro.querySelector('h1') : kind === 'end' ? this.endEl.querySelector('h2') : kind === 'install' ? this.installEl.querySelector('h2') : this.card;
    if (el) el.focus({ preventScroll: true });
  }

  ctx() {
    return {
      screen: this.screen, stage: this.stage, tour: this,
      cursor: {
        moveTo: (x, y, follow) => {
          this.cursorEl.classList.add('is-shown');
          this.cursorEl.classList.toggle('is-following', !!follow);
          this.cursorEl.style.transform = `translate(${x}px, ${y}px)`;
        },
        press: () => this.cursorEl.classList.add('is-down'),
        release: () => this.cursorEl.classList.remove('is-down'),
      },
      toast: (text, ms) => this.toast(text, ms),
      note: (sel, o) => this.note(sel, o),
      zoom: (sel, o) => {
        const t = this.zoomTo(sel, { zoomPad: o.pad, zoomMax: o.max });
        const changed = t !== this.zoomed;
        this.screen.style.transform = this.zoomed = t;
        return changed;
      },
      unnote: () => this.clearNotes(),
      typingKeys: !!this.o.typingKeys,
      mac: this.o.platform ? this.o.platform === 'mac' : typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || ''),
      keys: {
        combo: (caps, label) => {
          clearTimeout(this.keysTimer);
          this.keysEl.replaceChildren(...caps.map((c, k) => h('kbd', { class: c.length > 1 ? 'is-wide' : null, style: { '--k': k } }, c)),
            label ? h('span', { class: 'lt-keys-label' }, label) : '');
          this.keysEl.classList.remove('is-typing');
          this.keysEl.classList.add('is-shown');
        },
        typing: (text) => {
          clearTimeout(this.keysTimer);
          const shown = text.length > 40 ? '…' + text.slice(-39) : text;
          this.keysEl.replaceChildren(h('span', { class: 'lt-keys-text' }, shown));
          this.keysEl.classList.add('is-shown', 'is-typing');
        },
        hide: (ms = 0) => {
          clearTimeout(this.keysTimer);
          this.keysTimer = setTimeout(() => this.keysEl.classList.remove('is-shown'), ms);
        },
      },
    };
  }

  // Builds a fresh screen, replays earlier slides instantly, then plays this one.
  async stageSlide(n, token) {
    const slides = this.slides;
    const s = slides[n];
    this.cursorEl.classList.remove('is-shown', 'is-down');
    this.hideToast();
    clearTimeout(this.keysTimer);
    this.keysEl.classList.remove('is-shown');
    this.clearNotes();
    const from = this.zoomed || 'none'; // where the last slide left the zoom
    const make = this.o.screen;
    const screen = typeof make === 'function' ? make() : make ? make.cloneNode(true) : h('div');
    screen.classList.add('lt-screen', 'lt-instant');
    this.screenHost.replaceChildren(screen);
    this.screen = screen;
    const ctx = this.ctx();
    for (let k = 0; k < n; k++) {
      const f = slides[k];
      if (f.kind !== 'feature') continue;
      await play(f.ops, ctx, { instant: true, token });
      if (this.applied.has(f.id) && !f.action.repeat) await play(f.actionOps, ctx, { instant: true, token });
    }
    // the slide's opening set-up (set, show, hide, call before anything moves) is applied with the replay,
    // so the screen never shows the last slide's state first
    let ops = s.kind === 'feature' ? s.ops : [];
    const setup = ops.findIndex((o) => !SETUP_OPS.has(o.op));
    const lead = setup < 0 ? ops.length : setup;
    if (lead) {
      await play(ops.slice(0, lead), ctx, { instant: true, replay: false, token });
      ops = ops.slice(lead);
    }
    if (s.kind === 'feature') this.spotlight(s);
    // the screen is rebuilt for every slide: whatever it already shows must not play its entry animation again
    if (screen.getAnimations) for (const a of screen.getAnimations({ subtree: true })) if (a.effect && a.effect.getTiming().iterations !== Infinity) a.finish();
    // zoom: start where the last slide was, then move to this slide's part of the screen
    const to = this.zoomFor(s);
    screen.style.transform = from;
    void screen.offsetWidth; // commit the instant state before transitions come back
    screen.classList.remove('lt-instant');
    screen.style.transform = to;
    this.zoomed = to;
    if (s.kind === 'intro') { this.finished = n; this.scheduleAuto(); }
    if (s.kind !== 'feature') return;
    if (from !== to && !this.reduced) {
      await new Promise((r) => setTimeout(r, 450)); // let the zoom land before anything moves
      if (token.cancelled) return;
    }
    // an action clicked while this slide still plays runs itself once the slide is done
    const appliedBefore = this.applied.has(s.id) && !s.action.repeat;
    if (this.reduced) {
      await play(ops, ctx, { instant: true, replay: false, token });
    } else {
      const delay = s.delay ?? 380; // a beat before the first step; a slide can set its own
      if (delay) await new Promise((r) => setTimeout(r, delay));
      if (token.cancelled) return;
      await play(ops, ctx, { token });
    }
    if (appliedBefore) await play(s.actionOps, ctx, { instant: true, token });
    // everything is shown: point the way on
    if (!token.cancelled) {
      await new Promise((r) => setTimeout(r, this.reduced ? 0 : 700));
      if (!token.cancelled) { this.finished = n; this.showNextHint(n); this.scheduleAuto(); }
    }
  }

  // A coachmark: a note with an arrow, next to what it explains, on the side with room
  // (or o.place when it fits). It is placed once and stays put; it goes when the slide ends or on s.unnote().
  note(sel, o = {}) {
    // a note about the tour's own controls is skipped where that control is not shown (the dots and arrows on phones)
    const own = sel && !(this.screen && this.screen.querySelector(sel)) ? this.root.querySelector(sel) : null;
    if (own && !own.getClientRects().length) return false;
    const el = h('div', { class: 'lt-note', role: 'note' },
      h('i', { class: 'lt-note-arrow', 'aria-hidden': 'true' }),
      o.title ? h('strong', { class: 'lt-note-title' }, o.title) : null,
      o.body ? h('span', { class: 'lt-note-body' }, o.body) : null);
    const n = { el, sel, place: o.place };
    // ring: true also rings what the note points at, until the note goes
    if (o.ring) {
      const target = this.screen && (this.screen.querySelector(sel) || this.root.querySelector(sel));
      if (target) { target.classList.add('lt-ringed'); n.ringed = target; }
    }
    this.notes.push(n);
    this.notesEl.append(el);
    this.placeNote(n);
  }

  clearNotes() {
    for (const n of this.notes) if (n.ringed) n.ringed.classList.remove('lt-ringed');
    this.notes = [];
    this.notesEl.replaceChildren();
  }

  placeNotes() { for (const n of this.notes) this.placeNote(n); }

  placeNote({ el, sel, place }) {
    const narrow = typeof matchMedia === 'function' && matchMedia('(max-width: 760px)').matches;
    const anchor = sel && this.screen ? this.screen.querySelector(sel) || this.root.querySelector(sel) : null;
    const a = !narrow && anchor && anchor.getClientRects().length ? contentRect(anchor) : null;
    el.classList.toggle('is-docked', !a); // phones, or nothing to point at: it docks to the bottom
    if (!a) { delete el.dataset.side; return; }
    const st = this.stage.getBoundingClientRect();
    const r = { l: a.left - st.left, t: a.top - st.top, w: a.width, h: a.height };
    const W = st.width, H = st.height, cw = el.offsetWidth, ch = el.offsetHeight, m = 16, gap = 14;
    const fits = {
      right: W - (r.l + r.w) - gap - m >= cw,
      left: r.l - gap - m >= cw,
      bottom: H - (r.t + r.h) - gap - m >= ch,
      top: r.t - gap - m >= ch,
    };
    const order = ['bottom', 'right', 'left', 'top'];
    if (place && fits[place]) order.unshift(place);
    const side = order.find((k) => fits[k]) || 'inside';
    const cx = (v) => Math.max(m, Math.min(W - cw - m, v));
    const cy = (v) => Math.max(m, Math.min(H - ch - m, v));
    let x, y;
    if (side === 'right') { x = r.l + r.w + gap; y = cy(r.t + r.h / 2 - ch / 2); }
    else if (side === 'left') { x = r.l - gap - cw; y = cy(r.t + r.h / 2 - ch / 2); }
    else if (side === 'bottom') { x = cx(r.l + r.w / 2 - cw / 2); y = r.t + r.h + gap; }
    else if (side === 'top') { x = cx(r.l + r.w / 2 - cw / 2); y = r.t - gap - ch; }
    else { x = cx(r.l + 24); y = cy(r.t + r.h - ch - 24); } // the anchor fills the stage: sit inside it
    el.dataset.side = side;
    el.style.setProperty('--cx', Math.round(x) + 'px');
    el.style.setProperty('--cy', Math.round(y) + 'px');
    el.style.setProperty('--ax', Math.round(Math.max(18, Math.min(cw - 18, r.l + r.w / 2 - x))) + 'px');
    el.style.setProperty('--ay', Math.round(Math.max(18, Math.min(ch - 18, r.t + r.h / 2 - y))) + 'px');
  }

  showNextHint(n) {
    const next = this.slides[n + 1];
    if (!next || this.slides[n].kind !== 'feature') return;
    this.nextHint.firstChild.textContent = 'Next: ' + next.name;
    this.nextHint.classList.add('is-shown');
    this.nextHint.inert = false;
    this.nextBtn.classList.add('is-calling');
  }

  hideNextHint() {
    this.nextHint.classList.remove('is-shown', 'is-auto');
    this.nextHint.inert = true; // invisible while hidden: keep it out of the tab order too
    this.introBtn?.classList.remove('is-auto');
    this.nextBtn.classList.remove('is-calling');
    clearTimeout(this.autoTimer);
  }

  // ——— Autoplay ———

  setAutoplay(on) {
    this.autoplay = !!on;
    this.syncAutoplay();
    if (!this.autoplay) {
      clearTimeout(this.autoTimer);
      this.nextHint.classList.remove('is-auto');
      this.introBtn?.classList.remove('is-auto');
      return;
    }
    // turned on from the intro: start the tour; on a slide that has finished: move on after the pause
    if (this.slides[this.i].kind === 'intro') this.next();
    else this.scheduleAuto();
  }

  syncAutoplay() {
    const on = this.autoplay;
    this.autoBtn.classList.toggle('is-on', on);
    this.autoBtn.setAttribute('aria-pressed', String(on));
    this.autoTip.textContent = on ? 'Autoplay is on · click to stop' : 'Autoplay';
    this.autoBtn.setAttribute('aria-label', on ? 'Stop autoplay' : 'Autoplay');
    this.root.classList.toggle('lt-is-autoplay', on);
  }

  // once the slide has shown everything, wait a moment for the notes to be read, then go on
  scheduleAuto() {
    clearTimeout(this.autoTimer);
    const n = this.i;
    const kind = this.slides[n].kind;
    if (!this.autoplay || this.finished !== n || (kind !== 'feature' && kind !== 'intro') || n + 1 >= this.slides.length) return;
    // on the intro the countdown runs under "Show me around", and a little longer, for the headline
    const ms = (this.o.autoplayDelay ?? 2600) + (kind === 'intro' ? 1400 : 0);
    const bar = kind === 'intro' ? this.introBtn : this.nextHint;
    bar.style.setProperty('--lt-auto-ms', ms + 'ms');
    bar.classList.remove('is-auto');
    void bar.offsetWidth; // restart the countdown bar
    bar.classList.add('is-auto');
    this.autoTimer = setTimeout(() => { if (this.autoplay && this.i === n) this.go(n + 1); }, ms);
  }

  // The transform that brings slide s's `zoom` region up to fill the stage, or 'none'.
  zoomFor(s) {
    return s && s.kind === 'feature' ? this.zoomTo(s.zoom, s) : 'none';
  }

  // The transform that brings the elements matching sels up to fill the stage. o: { zoomPad, zoomMax }
  zoomTo(sel, o = {}) {
    const sels = [].concat(sel || []);
    if (!sels.length || !this.screen) return 'none';
    const prev = this.screen.style.transform, prevT = this.screen.style.transition;
    // measure the screen as laid out; without the transition, or the rects would be the animated ones
    this.screen.style.transition = 'none';
    this.screen.style.transform = 'none';
    fitScaledIn(this.screen); // scaled parts fit themselves a frame later; measure them fitted
    const st = this.screen.getBoundingClientRect();
    let l = Infinity, t = Infinity, rr = -Infinity, b = -Infinity;
    for (const sel of sels) for (const el of this.screen.querySelectorAll(sel)) {
      if (!el.getClientRects().length) continue;
      const q = el.getBoundingClientRect();
      l = Math.min(l, q.left - st.left); t = Math.min(t, q.top - st.top);
      rr = Math.max(rr, q.right - st.left); b = Math.max(b, q.bottom - st.top);
    }
    this.screen.style.transform = prev;
    void this.screen.offsetWidth; // put the old transform back before the transition returns, so it animates from there
    this.screen.style.transition = prevT;
    if (!(rr > l && b > t)) return 'none';
    const W = st.width, H = st.height, pad = o.zoomPad ?? 40;
    const k = Math.max(1, Math.min(W / (rr - l + pad * 2), H / (b - t + pad * 2), o.zoomMax ?? 1.8));
    if (k < 1.05) return 'none';
    const clamp = (v, min) => Math.max(min, Math.min(0, v));
    const x = clamp(W / 2 - k * (l + rr) / 2, W - W * k);
    const y = clamp(H / 2 - k * (t + b) / 2, H - H * k);
    return `translate(${Math.round(x)}px, ${Math.round(y)}px) scale(${k.toFixed(3)})`;
  }

  spotlight(s) {
    const sels = [].concat(s.focus || []);
    this.screen.classList.toggle('lt-spot', sels.length > 0);
    for (const sel of sels) for (const el of this.screen.querySelectorAll(sel)) el.classList.add('lt-lit');
  }

  async runAction() {
    const s = this.slides[this.i];
    if (!s || !s.action) return;
    if (s.action.repeat) {
      // an action that changes nothing on the screen, like switching the theme: run it every time
      await play(s.actionOps, this.ctx(), { instant: this.reduced, replay: false, token: this.token }).catch((err) => { if (!(err instanceof Cancelled)) throw err; });
      return;
    }
    if (this.applied.has(s.id)) {
      // undo: rebuild this slide without the action
      this.applied.delete(s.id);
      this.token.cancelled = true;
      const token = (this.token = { cancelled: false });
      this.renderCard();
      this.staging = this.stageSlide(this.i, token).catch((err) => { if (!(err instanceof Cancelled)) throw err; });
      await this.staging;
      return;
    }
    this.applied.add(s.id);
    this.renderCard();
    const token = this.token;
    await this.staging; // let the slide's own steps finish first
    if (token.cancelled || token !== this.token || !this.applied.has(s.id)) return;
    await play(s.actionOps, this.ctx(), { instant: this.reduced, replay: false, token }).catch((err) => { if (!(err instanceof Cancelled)) throw err; });
  }

  // ——— Rendering the chrome ———

  render() {
    const slides = this.slides;
    const s = slides[this.i];
    this.root.dataset.kind = s.kind;
    // the dark box: Install, or the last slide when there is no Install slide
    this.root.toggleAttribute('data-dark', s.kind === 'install' || (s.kind === 'end' && !this.o.install));
    this.label.textContent = String(this.i + 1).padStart(2, '0') + ' · ' + s.name.toUpperCase();
    this.dots.forEach((d, k) => {
      d.classList.toggle('is-current', k === this.i);
      d.classList.toggle('is-seen', k !== this.i && this.seen.has(k));
      if (k === this.i) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current');
    });
    this.menuItems.forEach((m, k) => {
      m.classList.toggle('is-current', k === this.i);
      m.classList.toggle('is-seen', this.seen.has(k) && k !== this.i);
      if (k === this.i) m.setAttribute('aria-current', 'step'); else m.removeAttribute('aria-current');
    });
    this.progress.firstChild.style.width = (slides.length > 1 ? (this.i / (slides.length - 1)) * 100 : 100) + '%';
    this.prevBtn.hidden = this.i === 0;
    this.nextBtn.hidden = this.i === slides.length - 1;
    this.intro.hidden = s.kind !== 'intro';
    this.endEl.hidden = s.kind !== 'end';
    if (this.installEl) this.installEl.hidden = s.kind !== 'install';
    this.card.hidden = s.kind !== 'feature';
    this.cardAction.hidden = !(s.kind === 'feature' && s.action);
    if (s.kind !== 'feature') this.clearNotes();
    this.screenHost.inert = s.kind !== 'feature';
    if (s.kind === 'feature') this.renderCard();
    if (s.kind === 'end') this.endEl.scrollTop = 0;
    if (s.kind === 'install') this.installEl.scrollTop = 0;
  }

  renderCard() {
    const s = this.slides[this.i];
    this.cardTitle.textContent = s.title || s.name;
    this.cardBody.textContent = s.body || '';
    this.cardBody.hidden = !s.body;
    const applied = this.applied.has(s.id);
    this.cardAction.hidden = !s.action;
    if (s.action) {
      this.cardAction.textContent = applied ? (s.action.done || 'Done. Undo') : s.action.label;
      this.cardAction.classList.toggle('is-done', applied);
      this.cardAction.setAttribute('aria-pressed', applied ? 'true' : 'false');
    }
  }

  toast(text, ms = 2200) {
    this.toastEl.textContent = text;
    this.toastEl.classList.add('is-shown');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.hideToast(), ms);
  }

  hideToast() {
    clearTimeout(this.toastTimer);
    this.toastEl.classList.remove('is-shown');
  }

  // ——— Themes ———

  setTheme(name, { store = true } = {}) {
    if (!this.themes.includes(name)) name = this.themes[0];
    this.theme = name;
    this.root.dataset.theme = name;
    if (this.themeBtn) {
      const other = this.themes[(this.themes.indexOf(name) + 1) % this.themes.length];
      this.themeBtn.replaceChildren(svg(/dark|night|dim/.test(name) ? SUN : MOON));
      this.themeBtn.setAttribute('aria-label', 'Switch to ' + other + ' theme');
      this.themeBtn.title = 'Switch to ' + other + ' theme';
    }
    if (store) { try { localStorage.setItem(this.storageKey, name); } catch (e) { /* ignore */ } }
    this.root.dispatchEvent(new CustomEvent('landing:theme', { detail: { theme: name }, bubbles: true }));
  }

  toggleTheme() {
    const k = this.themes.indexOf(this.theme);
    this.setTheme(this.themes[(k + 1) % this.themes.length]);
  }

  destroy() {
    this.token.cancelled = true;
    this.hideNextHint();
    window.removeEventListener('keydown', this.onKey);
    window.removeEventListener('keydown', this.onInteract, { capture: true });
    clearTimeout(this.autoTimer);
    clearTimeout(this.keysTimer);
    window.removeEventListener('popstate', this.onPop);
    document.removeEventListener('click', this.onDocClick);
    if (this.resizeObs) this.resizeObs.disconnect();
    this.zoomed = null;
    this.hideToast();
    this.root.remove();
    this.i = -1;
    this.seen = null;
    this.applied.clear();
    this.staging = null;
    this.started = false;
  }
}

export { applyProps };
