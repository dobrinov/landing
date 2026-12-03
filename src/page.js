// The plain version of a tour: one page that scrolls, for visitors who would rather read.
// It is built from the same definition: the intro becomes the hero, each slide a section with its
// title and its text over its screen, then Install and the last slide. A section shows its screen
// as the slide leaves it; Play runs the slide right there (cursor, keys, notes), Stop puts the
// screen back, Replay runs it again. Nothing plays by itself. A tour shows it on its own URL with ?page.
import { h, svg, icon, fitScaledIn } from './ui.js';
import { play, Cancelled, SETUP_OPS } from './script.js';
import { pickTheme } from './nav.js';
import { placeNote, keyDisplay, noteEl, CURSOR } from './overlay.js';

const PLAY = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M5 3.2v9.6L12.6 8z" fill="currentColor"/></svg>';
const STOP = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><rect x="4" y="4" width="8" height="8" rx="1.5" fill="currentColor"/></svg>';
const REPLAY = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3.5 8a4.5 4.5 0 1 0 1.4-3.3M3.5 2.5v2.6h2.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const BIG_PLAY = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function renderPage(t) {
  const o = t.o, p = o.product || {}, intro = o.intro || {}, cta = o.cta || {};
  t.pageMode = true;
  t.themes = o.themes && o.themes.length ? o.themes : ['light'];
  t.storageKey = o.storageKey || 'landing-theme';
  let stored = null;
  try { stored = localStorage.getItem(t.storageKey); } catch (e) { /* private mode */ }
  const prefersDark = typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches;
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  const slides = t.slides;
  const feats = slides.filter((s) => s.kind === 'feature');
  const convert = slides[t.convertIndex];
  const tourHref = location.pathname;

  const logo = p.logo ? (p.logo.trim().startsWith('<') ? svg(p.logo) : h('img', { src: p.logo, alt: '', width: 26, height: 26 })) : null;
  if (logo) logo.classList.add('lt-logo');
  // the tour's own setTheme drives this button, so a slide's steps that switch the theme work here too
  t.themeBtn = t.themes.length > 1 ? h('button', { type: 'button', class: 'lt-icon-btn lt-theme', on: { click: () => t.toggleTheme() } }) : null;

  const players = [];
  const hero = h('section', { class: 'lt-page-hero', id: slides[0].id },
    intro.badge ? h('span', { class: 'lt-intro-badge' }, intro.badge) : null,
    h('h1', { class: 'lt-intro-title' }, intro.title || p.name || ''),
    intro.body ? h('p', { class: 'lt-intro-body' }, intro.body) : null,
    h('div', { class: 'lt-intro-actions' },
      h('a', { class: 'lt-btn lt-btn-primary', href: '#' + convert.id }, intro.secondary || cta.label || 'Get started'),
      h('a', { class: 'lt-btn', href: tourHref }, 'Take the tour instead')),
    demo(0, null, (p.name || 'The product') + ' at a glance'));

  const sections = feats.map((f, k) => h('section', { class: 'lt-page-feature', id: f.id },
    h('div', { class: 'lt-page-text' },
      h('span', { class: 'lt-page-no' }, String(k + 1).padStart(2, '0') + ' · ' + f.name),
      h('h2', { class: 'lt-page-title' }, f.title || f.name),
      f.body ? h('p', { class: 'lt-page-body' }, f.body) : null),
    demo(slides.indexOf(f), f, f.title || f.name)));

  const install = o.install ? t.buildEnd(o.install, { kind: 'install' }) : null;
  const end = t.buildEnd(o.end || {}, { kind: 'end', light: !!o.install });
  for (const el of [install, end]) if (el) { el.hidden = false; el.classList.remove('lt-scrollable'); }
  if (install) install.id = convert.id;
  else end.id = convert.id;
  if (o.install) end.id = slides[slides.length - 1].id;

  const header = h('header', { class: 'lt-page-nav' },
    h('a', { class: 'lt-page-brand', href: tourHref }, logo, h('span', { class: 'lt-name' }, p.name || '')),
    h('div', { class: 'lt-actions' },
      h('a', { class: 'lt-btn lt-btn-sm', href: tourHref }, svg(PLAY), 'Take the tour'),
      t.themeBtn,
      h('a', { class: 'lt-cta', href: '#' + convert.id }, cta.icon === false ? null : icon(cta.icon || 'download'), cta.label || 'Get started')));

  const root = h('div', { class: 'lt-root lt-page', 'aria-label': p.name || 'Product' },
    header, h('main', { class: 'lt-page-main' }, hero, sections, install, end));
  t.root = root;
  t.target.replaceChildren(root);
  document.documentElement.classList.add('lt-page-doc');
  t.setTheme(o.theme || pickTheme({ themes: t.themes, stored, prefersDark }), { store: false });

  for (const pl of players) await pl.still();
  // a link to a section lands there now that everything is laid out
  const target = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (target) target.scrollIntoView();

  // A section's screen, and for a slide the controls that play it in place.
  // upTo: the slide whose end the still shows; f: that slide (null for the hero, which only shows the screen)
  function demo(upTo, f, label) {
    const host = h('div', { class: 'lt-screen-host' });
    const notesEl = h('div', { class: 'lt-notes' });
    const keysEl = h('div', { class: 'lt-keys', 'aria-hidden': 'true' });
    const keys = keyDisplay(keysEl);
    const toastEl = h('div', { class: 'lt-toast', role: 'status' });
    const cursorEl = h('div', { class: 'lt-cursor', 'aria-hidden': 'true' }, svg(CURSOR));
    const frame = h('div', { class: 'lt-page-shot', role: 'group', 'aria-label': label }, host, notesEl, toastEl, keysEl, cursorEl);
    let screen = null, token = { cancelled: false }, toastTimer, state = 'idle';

    const btn = f ? h('button', { type: 'button', class: 'lt-btn lt-btn-sm lt-page-play', on: { click: () => (state === 'playing' ? stop() : run()) } }) : null;
    const big = f ? h('button', { type: 'button', class: 'lt-page-big', 'aria-label': 'Play: ' + label, on: { click: () => run() } }, svg(BIG_PLAY)) : null;
    if (big) frame.append(big);
    const setState = (s) => {
      state = s;
      frame.dataset.state = s;
      if (!btn) return;
      const [ico, text] = { idle: [PLAY, 'Play'], playing: [STOP, 'Stop'], done: [REPLAY, 'Replay'] }[s];
      btn.replaceChildren(svg(ico), text);
      btn.setAttribute('aria-label', text + ': ' + label);
    };

    const clearOverlays = () => {
      notesEl.replaceChildren();
      keys.reset();
      clearTimeout(toastTimer);
      toastEl.classList.remove('is-shown');
      cursorEl.classList.remove('is-shown', 'is-down');
    };
    const ctx = () => ({
      screen, stage: frame, tour: t,
      cursor: {
        moveTo: (x, y, follow) => {
          cursorEl.classList.add('is-shown');
          cursorEl.classList.toggle('is-following', !!follow);
          cursorEl.style.transform = `translate(${x}px, ${y}px)`;
        },
        press: () => cursorEl.classList.add('is-down'),
        release: () => cursorEl.classList.remove('is-down'),
      },
      toast: (text, ms = 2200) => {
        toastEl.textContent = text;
        toastEl.classList.add('is-shown');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove('is-shown'), ms);
      },
      // a note about the tour's own controls (the dots, the arrows) has nothing to point at here:
      // it docks to the bottom of the screen, so its words and its pause still come through
      note: (sel, no) => {
        const anchor = screen.querySelector(sel);
        const el = noteEl(no);
        notesEl.append(el);
        const narrow = typeof matchMedia === 'function' && matchMedia('(max-width: 760px)').matches;
        placeNote(frame, el, narrow || !anchor || !anchor.getClientRects().length ? null : anchor, no.place);
      },
      unnote: () => notesEl.replaceChildren(),
      keys, typingKeys: !!o.typingKeys,
      mac: o.platform ? o.platform === 'mac' : typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || ''),
    });

    // a fresh screen with the slides before this one applied; whole: this one too
    async function build(whole, tok) {
      const make = o.screen;
      screen = typeof make === 'function' ? make() : make ? make.cloneNode(true) : h('div');
      screen.classList.add('lt-screen', 'lt-instant');
      host.replaceChildren(screen);
      fitScaledIn(screen);
      const c = ctx();
      for (let k = 1; k < upTo; k++) {
        if (slides[k].kind === 'feature') await play(slides[k].ops, c, { instant: true, replay: true, token: tok });
      }
      if (!f) return [];
      let ops = f.ops;
      if (whole) { await play(ops, c, { instant: true, replay: true, token: tok }); return []; }
      const lead = ops.findIndex((op) => !SETUP_OPS.has(op.op));
      const n = lead < 0 ? ops.length : lead;
      if (n) await play(ops.slice(0, n), c, { instant: true, replay: false, token: tok });
      return ops.slice(n);
    }

    async function still() {
      clearOverlays();
      try { await build(true, token); } catch (err) { if (!(err instanceof Cancelled)) console.error(err); }
      // something made to be dragged (a compare handle) stays in reach; the rest is a picture
      host.inert = ![...screen.querySelectorAll('[data-lt-drag]')].some((el) => el.getClientRects().length);
      if (big) big.hidden = !host.inert; // it would sit on the handle
    }

    async function run() {
      for (const pl of players) if (pl.stop !== stop) pl.stop({ quiet: true });
      token.cancelled = true;
      const tok = (token = { cancelled: false });
      setState('playing');
      clearOverlays();
      try {
        const ops = await build(false, tok);
        host.inert = false;
        for (const sel of [].concat(f.focus || [])) for (const el of screen.querySelectorAll(sel)) el.classList.add('lt-lit');
        screen.classList.toggle('lt-spot', [].concat(f.focus || []).length > 0);
        void screen.offsetWidth; // commit the instant state before transitions come back
        screen.classList.remove('lt-instant');
        if (!reduced) { await sleep(f.delay ?? 380); if (tok.cancelled) return; }
        await play(ops, ctx(), { instant: reduced, replay: false, token: tok });
        if (tok.cancelled) return;
        await sleep(700);
        if (tok.cancelled) return;
        cursorEl.classList.remove('is-shown');
        setState('done');
      } catch (err) {
        if (!(err instanceof Cancelled)) { console.error(err); setState('idle'); }
      }
    }

    // stops a slide that is playing and shows its still again
    async function stop({ quiet = false } = {}) {
      if (state !== 'playing') return;
      token.cancelled = true;
      token = { cancelled: false };
      setState('idle');
      // a slide's steps may have changed the whole page, like the theme; their own clean-up listens for this
      root.dispatchEvent(new CustomEvent('landing:slide', { detail: { index: -1, id: null, kind: 'page' }, bubbles: true }));
      await still();
      if (!quiet) btn.focus({ preventScroll: true });
    }

    if (f) {
      players.push({ still, stop });
      setState('idle');
    } else {
      players.push({ still, stop: () => {} });
    }
    return h('div', { class: 'lt-page-demo' }, frame, btn ? h('div', { class: 'lt-page-controls' }, btn, h('span', { class: 'lt-page-hint' }, 'Plays this part of the tour here')) : null);
  }
}
