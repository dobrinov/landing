// The plain version of a tour: one page that scrolls, for visitors who would rather read.
// It is built from the same definition: the intro becomes the hero, each slide a section with its
// title, its text and a still of the screen as that slide leaves it, then Install and the last slide.
// Nothing plays and nothing moves. A tour shows it on its own URL with ?page (see Tour#pageHref).
import { h, svg, icon, fitScaledIn } from './ui.js';
import { play } from './script.js';
import { pickTheme } from './nav.js';

const SUN = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><circle cx="8" cy="8" r="3" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
const MOON = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M13.5 9.5A5.5 5.5 0 0 1 6.5 2.5a5.5 5.5 0 1 0 7 7z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>';
const PLAY = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M5 3.2v9.6L12.6 8z" fill="currentColor"/></svg>';

const noop = () => {};

export async function renderPage(t) {
  const o = t.o, p = o.product || {}, intro = o.intro || {}, cta = o.cta || {};
  t.pageMode = true;
  const themes = o.themes && o.themes.length ? o.themes : ['light'];
  let stored = null;
  try { stored = localStorage.getItem(o.storageKey || 'landing-theme'); } catch (e) { /* private mode */ }
  const prefersDark = typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches;
  let theme = o.theme || pickTheme({ themes, stored, prefersDark });

  const slides = t.slides;
  const feats = slides.filter((s) => s.kind === 'feature');
  const convert = slides[t.convertIndex];
  const tourHref = location.pathname;

  const logo = p.logo ? (p.logo.trim().startsWith('<') ? svg(p.logo) : h('img', { src: p.logo, alt: '', width: 26, height: 26 })) : null;
  if (logo) logo.classList.add('lt-logo');
  const themeBtn = themes.length > 1 ? h('button', { type: 'button', class: 'lt-icon-btn lt-theme', on: { click: () => setTheme(themes[(themes.indexOf(theme) + 1) % themes.length]) } }) : null;

  // the stills: each section gets the screen as its slide leaves it
  const shots = [];
  const shot = (upTo, label) => {
    const frame = h('div', { class: 'lt-page-shot', role: 'img', 'aria-label': label });
    shots.push({ frame, upTo });
    return frame;
  };

  const header = h('header', { class: 'lt-page-nav' },
    h('a', { class: 'lt-page-brand', href: tourHref }, logo, h('span', { class: 'lt-name' }, p.name || '')),
    h('div', { class: 'lt-actions' },
      h('a', { class: 'lt-btn lt-btn-sm', href: tourHref }, svg(PLAY), 'Take the tour'),
      themeBtn,
      h('a', { class: 'lt-cta', href: '#' + convert.id }, cta.icon === false ? null : icon(cta.icon || 'download'), cta.label || 'Get started')));

  const hero = h('section', { class: 'lt-page-hero', id: slides[0].id },
    intro.badge ? h('span', { class: 'lt-intro-badge' }, intro.badge) : null,
    h('h1', { class: 'lt-intro-title' }, intro.title || p.name || ''),
    intro.body ? h('p', { class: 'lt-intro-body' }, intro.body) : null,
    h('div', { class: 'lt-intro-actions' },
      h('a', { class: 'lt-btn lt-btn-primary', href: '#' + convert.id }, intro.secondary || cta.label || 'Get started'),
      h('a', { class: 'lt-btn', href: tourHref }, 'Take the tour instead')),
    shot(0, (p.name || 'The product') + ' at a glance'));

  const sections = feats.map((f, k) => h('section', { class: 'lt-page-feature', id: f.id },
    h('div', { class: 'lt-page-text' },
      h('span', { class: 'lt-page-no' }, String(k + 1).padStart(2, '0') + ' · ' + f.name),
      h('h2', { class: 'lt-page-title' }, f.title || f.name),
      f.body ? h('p', { class: 'lt-page-body' }, f.body) : null),
    shot(slides.indexOf(f), f.title || f.name)));

  const install = o.install ? t.buildEnd(o.install, { kind: 'install' }) : null;
  const end = t.buildEnd(o.end || {}, { kind: 'end', light: !!o.install });
  for (const el of [install, end]) if (el) { el.hidden = false; el.classList.remove('lt-scrollable'); }
  if (install) install.id = convert.id;
  else end.id = convert.id;
  if (o.install) end.id = slides[slides.length - 1].id;

  const root = h('div', { class: 'lt-root lt-page', 'aria-label': p.name || 'Product' },
    header, h('main', { class: 'lt-page-main' }, hero, sections, install, end));
  t.root = root;
  t.target.replaceChildren(root);
  document.documentElement.classList.add('lt-page-doc');
  setTheme(theme, false);

  function setTheme(name, store = true) {
    theme = name;
    root.dataset.theme = name;
    if (themeBtn) themeBtn.replaceChildren(svg(/dark|night|dim/.test(name) ? SUN : MOON));
    if (store) { try { localStorage.setItem(o.storageKey || 'landing-theme', name); } catch (e) { /* ignore */ } }
    root.dispatchEvent(new CustomEvent('landing:theme', { detail: { theme: name }, bubbles: true }));
  }

  // build every still: a fresh screen, with every slide up to this one applied instantly
  for (const { frame, upTo } of shots) {
    const make = o.screen;
    const screen = typeof make === 'function' ? make() : make ? make.cloneNode(true) : h('div');
    screen.classList.add('lt-screen', 'lt-instant');
    frame.replaceChildren(screen);
    fitScaledIn(screen);
    const ctx = {
      screen, stage: frame, tour: t,
      cursor: { moveTo: noop, press: noop, release: noop },
      toast: noop, typingKeys: false, mac: true,
    };
    for (let k = 1; k <= upTo; k++) {
      const s = slides[k];
      if (s.kind !== 'feature') continue;
      try { await play(s.ops, ctx, { instant: true, replay: true }); } catch (err) { console.error(err); }
    }
    // a still is a picture: out of reach, unless it holds something made to be dragged (a compare handle)
    frame.inert = ![...screen.querySelectorAll('[data-lt-drag]')].some((el) => el.getClientRects().length);
  }
  // a link to a section lands there now that everything is laid out
  const target = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (target) target.scrollIntoView();
}
