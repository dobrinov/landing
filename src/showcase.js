// Showcase: a landing page that scrolls, built from one definition object.
// No slides. The hero shows the agent (or the tool) at work beside the result, a feature explorer
// shows what you type, what appears on screen and what was done, and every section is one click
// from Install. Screens are drawn from a small kit of fake UI parts (see SCREENS below).
//
//   import { showcase } from './showcase.js';
//   showcase('#page', { name, icon, accent, hero, how, features, contrast, install, facts, more });

const NS = 'http://www.w3.org/2000/svg';
const ACCENTS = { blue: '#3550e6', teal: '#1d7f86', green: '#2f8a3e', ink: '#10141d' };

function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k === 'style' && typeof v === 'object') for (const [p, x] of Object.entries(v)) { if (p.startsWith('--')) el.style.setProperty(p, x); else el.style[p] = x; }
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat(Infinity)) {
    if (kid == null || kid === false) continue;
    el.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  }
  return el;
}

const ICONS = {
  copy: '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><rect x="5" y="5" width="8.5" height="8.5" rx="1.8" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10.5 3.2V3A1.5 1.5 0 0 0 9 1.5H3A1.5 1.5 0 0 0 1.5 3v6A1.5 1.5 0 0 0 3 10.5h.3" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
  check: '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  back: '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M13 8H3M7 4L3 8l4 4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  arrow: '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  down: '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M8 3v10M4 9l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  github: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M8 .2a8 8 0 0 0-2.5 15.6c.4 0 .5-.2.5-.4v-1.5c-2.2.5-2.7-1-2.7-1-.4-.9-.9-1.2-.9-1.2-.7-.5.1-.5.1-.5.8.1 1.2.8 1.2.8.7 1.3 1.9.9 2.3.7.1-.5.3-.9.5-1.1-1.8-.2-3.6-.9-3.6-4 0-.9.3-1.6.8-2.1-.1-.2-.4-1 .1-2.1 0 0 .7-.2 2.2.8a7.6 7.6 0 0 1 4 0c1.5-1 2.2-.8 2.2-.8.4 1.1.2 1.9.1 2.1.5.6.8 1.3.8 2.1 0 3.1-1.9 3.8-3.6 4 .3.3.6.8.6 1.5v2.2c0 .2.1.5.6.4A8 8 0 0 0 8 .2z"/></svg>',
  pause: '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><rect x="3.5" y="3" width="3" height="10" rx="1" fill="currentColor"/><rect x="9.5" y="3" width="3" height="10" rx="1" fill="currentColor"/></svg>',
  play: '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M4.5 2.8v10.4L13 8z" fill="currentColor"/></svg>',
};
const ic = (name) => h('span', { class: 'sc-ic', html: ICONS[name] });

// ---------- the screen kit ----------
// Every screen is { kind, ... }. Items carry --i so they appear one after another.
const stagger = (el, i) => { el.style.setProperty('--i', i); return el; };
const tone = (t) => (t ? ' is-' + t : '');

const SCREENS = {
  // Rows of label + value. tone: new | gone | warn | on | accent | muted | agent
  list(s) {
    return h('div', { class: 'sc-s-list' }, (s.rows || []).map((r, i) => stagger(
      h('div', { class: 'sc-s-row' + tone(r.tone) },
        h('b', null, r.label), r.value != null ? h('span', null, r.value) : null, r.meta ? h('em', null, r.meta) : null), i)));
  },
  // A terminal or agent log. kind of line: cmd | ok | out | warn | agent | dim
  terminal(s) {
    return h('div', { class: 'sc-s-term' },
      s.title ? h('div', { class: 'sc-s-term-bar' }, h('i'), h('i'), h('i'), h('span', null, s.title)) : null,
      h('div', { class: 'sc-s-term-body' }, (s.lines || []).map((l, i) => {
        const line = typeof l === 'string' ? { text: l, kind: 'out' } : l;
        const mark = { cmd: '$', ok: '✓', warn: '!', agent: '●', prompt: '>' }[line.kind] || '';
        return stagger(h('div', { class: 'sc-s-line is-' + (line.kind || 'out') }, mark ? h('span', { class: 'sc-s-mark' }, mark) : null, h('span', null, line.text)), i);
      })));
  },
  // A Gantt chart. cols = number of columns; bars: { from, to (column units), tone, label, diamond }
  gantt(s) {
    const cols = s.cols || 12;
    return h('div', { class: 'sc-s-gantt' },
      s.scale ? h('div', { class: 'sc-s-g-scale' }, h('span'), h('div', { style: { gridTemplateColumns: `repeat(${s.scale.length}, 1fr)` } }, s.scale.map((x) => h('span', null, x)))) : null,
      (s.rows || []).map((r, i) => stagger(h('div', { class: 'sc-s-g-row' + tone(r.tone) },
        h('span', { class: 'sc-s-g-label' }, r.label),
        h('div', { class: 'sc-s-g-track', style: { '--cols': cols } },
          s.freeze ? h('span', { class: 'sc-s-g-freeze', style: { left: pct(s.freeze[0], cols), width: pct(s.freeze[1] - s.freeze[0], cols), ...(s.freezeTone ? { '--band': ({ accent: 'var(--sc-accent)', muted: 'var(--sc-text-3)', warn: 'var(--sc-warn)', new: 'var(--sc-new)' })[s.freezeTone] || s.freezeTone } : {}) } }) : null,
          (r.bars || []).map((b) => b.diamond
            ? h('span', { class: 'sc-s-g-diamond' + tone(b.tone), style: { left: pct(b.from, cols) }, title: b.label || '' })
            : h('span', { class: 'sc-s-g-bar' + tone(b.tone), style: { left: pct(b.from, cols), width: pct(b.to - b.from, cols) } }, b.label || '')))), i)));
  },
  // Columns of cards.
  kanban(s) {
    let n = 0;
    return h('div', { class: 'sc-s-kanban', style: { gridTemplateColumns: `repeat(${(s.columns || []).length}, minmax(0, 1fr))` } },
      (s.columns || []).map((c) => h('div', { class: 'sc-s-k-col' }, h('b', null, c.title, h('em', null, String((c.cards || []).length))),
        (c.cards || []).map((card) => { const o = typeof card === 'string' ? { text: card } : card; return stagger(h('div', { class: 'sc-s-k-card' + tone(o.tone) }, o.text), n++); }))));
  },
  // ER-diagram tables. tone on a table: new | gone | focus | muted; on a column: new | gone | warn
  tables(s) {
    return h('div', { class: 'sc-s-tables' }, (s.tables || []).map((t, i) => stagger(h('div', { class: 'sc-s-table' + tone(t.tone) },
      h('b', null, (t.tone === 'new' ? '+ ' : t.tone === 'gone' ? '− ' : '') + t.name),
      (t.cols || []).map((c) => { const o = typeof c === 'string' ? { name: c } : c; return h('div', { class: 'sc-s-col' + tone(o.tone) }, h('span', null, o.name), o.type ? h('em', null, o.type) : null); })), i)));
  },
  // A conversation. from: you | agent | other (name shown)
  chat(s) {
    return h('div', { class: 'sc-s-chat' }, (s.messages || []).map((m, i) => stagger(h('div', { class: 'sc-s-msg is-' + (m.from === 'you' ? 'you' : 'agent') },
      m.name ? h('b', null, m.name) : null, h('span', null, m.text)), i)));
  },
  // Big numbers.
  stats(s) {
    return h('div', { class: 'sc-s-stats' }, (s.items || []).map((x, i) => stagger(h('div', { class: 'sc-s-stat' + tone(x.tone) },
      h('b', null, x.value), h('span', null, x.label)), i)));
  },
  // A document: lines of { h } heading, { p } paragraph, { li } item, { code }, { tag, text } labelled line
  doc(s) {
    return h('div', { class: 'sc-s-doc' }, s.title ? h('div', { class: 'sc-s-doc-name' }, s.title) : null,
      (s.lines || []).map((l, i) => stagger(
        l.h ? h('b', { class: 'sc-s-doc-h' }, l.h)
          : l.code ? h('code', { class: 'sc-s-doc-code' }, l.code)
            : l.tag ? h('div', { class: 'sc-s-doc-tag' + tone(l.tone) }, h('span', null, l.tag), h('span', null, l.text))
              : l.li ? h('div', { class: 'sc-s-doc-li' + tone(l.tone) }, l.li)
                : h('p', null, l.p), i)));
  },
  // A grid of cells, e.g. seats or a heatmap. cells: array of tones ('' | on | muted | blocked | accent)
  grid(s) {
    return h('div', { class: 'sc-s-gridwrap' },
      s.title ? h('div', { class: 'sc-s-grid-title' }, h('b', null, s.title), s.meta ? h('span', null, s.meta) : null) : null,
      h('div', { class: 'sc-s-grid', style: { gridTemplateColumns: `repeat(${s.cols || 6}, minmax(0, 1fr))` } },
        (s.cells || []).map((c, i) => stagger(h('span', { class: 'sc-s-cell' + tone(c) }), Math.floor(i / (s.cols || 6))))),
      s.footer ? h('div', { class: 'sc-s-grid-foot' }, h('span', null, s.footer[0]), h('b', null, s.footer[1])) : null);
  },
  // An app window: { title or url, sidebar: [items or { text, tone }], body: screen }
  window(s) {
    return h('div', { class: 'sc-s-window' + (s.dark ? ' is-dark' : '') },
      h('div', { class: 'sc-s-win-bar' }, h('i'), h('i'), h('i'), s.url ? h('span', { class: 'sc-s-url' }, s.url) : h('span', null, s.title || '')),
      h('div', { class: 'sc-s-win-main' },
        s.sidebar ? h('div', { class: 'sc-s-side' }, s.sidebar.map((x, i) => { const o = typeof x === 'string' ? { text: x } : x; return stagger(h('div', { class: 'sc-s-side-item' + tone(o.tone) }, o.text), i); })) : null,
        h('div', { class: 'sc-s-win-body' }, s.body ? screen(s.body) : null)));
  },
  // Two screens next to each other.
  split(s) {
    return h('div', { class: 'sc-s-split' }, (s.panes || []).map((p) => h('div', { class: 'sc-s-pane' }, p.label ? h('span', { class: 'sc-s-pane-label' }, p.label) : null, screen(p))));
  },
};
const pct = (n, of) => (100 * n / of) + '%';

export function screen(s) {
  if (!s) return null;
  const draw = SCREENS[s.kind];
  if (!draw) throw new Error('showcase: unknown screen kind "' + s.kind + '"');
  const el = draw(s);
  el.classList.add('sc-screen');
  if (s.caption) return h('figure', { class: 'sc-fig' }, el, h('figcaption', null, s.caption));
  return el;
}

// ---------- copy to clipboard ----------
function copyButton(text, label) {
  const b = h('button', { type: 'button', class: 'sc-copy', 'aria-label': 'Copy ' + (label || 'command') }, ic('copy'), h('span', null, 'Copy'));
  b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(text); } catch (e) {
      const ta = h('textarea', { style: { position: 'fixed', opacity: '0' } }, text); document.body.append(ta); ta.select();
      try { document.execCommand('copy'); } catch (e2) { /* nothing more to try */ } ta.remove();
    }
    b.classList.add('is-done'); b.lastChild.textContent = 'Copied'; b.firstChild.innerHTML = ICONS.check;
    clearTimeout(b._t); b._t = setTimeout(() => { b.classList.remove('is-done'); b.lastChild.textContent = 'Copy'; b.firstChild.innerHTML = ICONS.copy; }, 1800);
  });
  return b;
}

const cmdBox = (cmd, dark) => h('div', { class: 'sc-cmd' + (dark ? ' is-dark' : '') }, h('code', null, cmd), copyButton(cmd));

function button(a, cls) {
  if (!a) return null;
  const ext = /^https?:/.test(a.href || '');
  return h('a', { class: 'sc-btn ' + (cls || ''), href: a.href || '#install', ...(ext ? { rel: 'noopener' } : {}) },
    a.icon === 'github' ? ic('github') : null, a.label, a.icon === 'down' ? ic('down') : a.icon === 'arrow' ? ic('arrow') : null);
}

// ---------- sections ----------
const THEME_ICONS = {
  auto: '<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><rect x="2" y="3" width="12" height="8" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M6 13.5h4M8 11v2.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
  light: '<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><circle cx="8" cy="8" r="3" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
  dark: '<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M13.5 9.5A5.5 5.5 0 0 1 6.5 2.5a5.5 5.5 0 1 0 7 7z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>',
};
// Auto, Light, Dark. Stored under the site's own key, so the choice follows the visitor across the site.
function themeSwitch(key) {
  const root = document.documentElement;
  let cur = 'auto';
  try { const t = localStorage.getItem(key); if (t === 'light' || t === 'dark') cur = t; } catch (e) { /* private mode */ }
  const wrap = h('div', { class: 'sc-theme', role: 'group', 'aria-label': 'Theme' });
  const bs = ['auto', 'light', 'dark'].map((t) => {
    const b = h('button', { type: 'button', 'aria-label': t === 'auto' ? 'Match the system' : t === 'light' ? 'Light' : 'Dark', title: t[0].toUpperCase() + t.slice(1), html: THEME_ICONS[t] });
    b.addEventListener('click', () => set(t));
    wrap.append(b); return b;
  });
  function set(t) {
    cur = t;
    if (t === 'auto') delete root.dataset.theme; else root.dataset.theme = t;
    try { if (t === 'auto') localStorage.removeItem(key); else localStorage.setItem(key, t); } catch (e) { /* private mode */ }
    bs.forEach((b, i) => b.setAttribute('aria-pressed', String(['auto', 'light', 'dark'][i] === t)));
  }
  set(cur);
  return wrap;
}

function topbar(d, ids) {
  const site = d.site;
  if (site) {
    return h('header', { class: 'sc-top is-site' }, h('div', { class: 'sc-wrap sc-top-in' },
      h('a', { class: 'sc-brand', href: site.href || '/' }, site.avatar ? h('img', { class: 'is-avatar', src: site.avatar, alt: '', width: 32, height: 32 }) : null, h('span', { class: 'sc-hide-sm' }, site.name)),
      site.links ? h('nav', { class: 'sc-seg', 'aria-label': 'Site' }, site.links.map((l) => h('a', { href: l.href, ...(l.current ? { 'aria-current': 'page' } : {}) }, l.label))) : null,
      h('div', { class: 'sc-top-cta' }, site.themeKey !== false ? themeSwitch(site.themeKey || 'me-theme') : null)));
  }
  const links = [['how', 'How it works'], ['features', 'Features'], ['install', 'Install']].filter(([id]) => ids.includes(id));
  return h('header', { class: 'sc-top' }, h('div', { class: 'sc-wrap sc-top-in' },
    h('a', { class: 'sc-brand', href: '#top' }, d.icon ? h('img', { src: d.icon, alt: '', width: 30, height: 30 }) : null, h('span', null, d.name)),
    h('nav', { class: 'sc-nav', 'aria-label': 'Sections' }, links.map(([id, label]) => h('a', { href: '#' + id }, label))),
    h('div', { class: 'sc-top-cta' },
      d.repo ? h('a', { class: 'sc-btn is-ghost sc-hide-sm', href: d.repo, rel: 'noopener', 'aria-label': d.name + ' on GitHub' }, ic('github'), 'GitHub') : null,
      h('a', { class: 'sc-btn is-primary', href: '#install' }, (d.install && d.install.cta) || 'Install'))));
}

function problem(d) {
  const x = d.problem;
  return h('section', { class: 'sc-problem-sec' }, h('div', { class: 'sc-wrap' }, h('div', { class: 'sc-problem' },
    h('div', null, h('h3', null, x.problemLabel || 'The problem'), h('p', null, x.problem)),
    h('div', null, h('h3', null, x.solutionLabel || 'What it does'), h('p', null, x.solution)))));
}

// “Updated 3 Dec 2026”. d.updated is a date ('2026-12-03'), or true to ask GitHub for the date of the
// last commit to d.repo (a github.com link, which may name a folder: …/tree/main/me). It stays hidden
// until there is a date, so a failed request shows nothing.
const DAY = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
function updated(d) {
  if (!d.updated) return null;
  const el = h('time', { class: 'sc-updated', hidden: true });
  const paint = (iso) => {
    const t = new Date(iso);
    if (isNaN(t)) return;
    el.dateTime = t.toISOString().slice(0, 10);
    el.textContent = 'Updated ' + DAY.format(t);
    el.hidden = false;
  };
  if (typeof d.updated === 'string') { paint(d.updated); return el; }
  const m = /github\.com\/([^/]+)\/([^/#?]+)(?:\/tree\/([^/]+)\/([^#?]+))?/.exec(d.repo || '');
  if (!m || typeof fetch !== 'function') return null;
  const url = `https://api.github.com/repos/${m[1]}/${m[2]}/commits?per_page=1` + (m[3] ? `&sha=${m[3]}&path=${m[4]}` : '');
  const key = 'sc-updated:' + url;
  let cached = null;
  try { cached = sessionStorage.getItem(key); } catch (e) { /* private mode */ }
  if (cached) { paint(cached); return el; }
  fetch(url, { headers: { Accept: 'application/vnd.github+json' } })
    .then((r) => (r.ok ? r.json() : null))
    .then((list) => {
      const iso = list && list[0] && list[0].commit && list[0].commit.committer && list[0].commit.committer.date;
      if (!iso) return;
      paint(iso);
      try { sessionStorage.setItem(key, iso); } catch (e) { /* private mode */ }
    })
    .catch(() => { /* offline or rate-limited: no stamp */ });
  return el;
}

// On a site page, the way back to the list of tools: d.back, or the “More tools” list's link.
function backLink(d) {
  const b = d.back || (d.site && d.more && d.more.href ? { label: d.more.all || 'All tools', href: d.more.back || d.more.href } : null);
  return b ? h('a', { class: 'sc-back', href: b.href }, ic('back'), b.label) : null;
}
function hero(d) {
  const x = d.hero;
  const run = x.run;
  const term = run ? h('div', { class: 'sc-run', 'aria-label': 'Example run' },
    h('div', { class: 'sc-run-bar' }, h('i'), h('i'), h('i'), h('span', null, run.title || '')),
    h('div', { class: 'sc-run-body' },
      h('div', { class: 'sc-run-prompt' }, h('span', { class: 'sc-run-mark' }, run.mark || '>'), h('span', { class: 'sc-run-typed', 'data-text': run.prompt }, run.prompt), h('span', { class: 'sc-caret', 'aria-hidden': 'true' })),
      (run.steps || []).map((s) => h('div', { class: 'sc-run-step' }, h('span', { class: 'sc-run-ok' }, '✓'), h('span', null, s))),
      run.done ? h('div', { class: 'sc-run-step is-done' }, h('span', { class: 'sc-run-ok' }, '●'), h('span', null, run.done)) : null)) : null;
  return h('section', { id: 'top', class: 'sc-hero' }, h('div', { class: 'sc-wrap sc-hero-in' },
    h('div', { class: 'sc-hero-copy' },
      backLink(d),
      d.site ? h('div', { class: 'sc-ident' }, d.icon ? h('img', { src: d.icon, alt: '', width: 48, height: 48 }) : null, h('div', null, h('b', null, d.name), x.eyebrow ? h('span', null, x.eyebrow) : null, updated(d)))
        : x.eyebrow ? h('span', { class: 'sc-eyebrow' }, x.eyebrow) : null,
      h('h1', null, x.title),
      x.lede ? h('p', { class: 'sc-lede' }, x.lede) : null,
      h('div', { class: 'sc-row' }, button({ label: 'Install', href: '#install', ...(x.primary || {}) }, 'is-primary is-lg'), button(x.secondary || { label: 'See what it does', href: '#features', icon: 'down' }, d.site ? 'is-ghost is-lg' : 'is-text is-lg'),
        d.site && d.repo ? button({ label: 'GitHub', href: d.repo, icon: 'github' }, 'is-ghost is-lg') : null),
      x.command ? cmdBox(x.command) : null,
      x.facts ? h('ul', { class: 'sc-hero-facts' }, x.facts.map((f) => h('li', null, f))) : null,
      d.site ? null : updated(d)),
    h('div', { class: 'sc-hero-art' + (x.screen && term ? ' has-both' : '') }, term, x.screen ? h('div', { class: 'sc-hero-screen' }, screen(x.screen)) : null)));
}

function how(d) {
  const x = d.how;
  return h('section', { id: 'how', class: 'sc-band is-white' }, h('div', { class: 'sc-wrap sc-stack' },
    h('h2', null, x.title || 'How it works'),
    x.lede ? h('p', { class: 'sc-sub' }, x.lede) : null,
    h('ol', { class: 'sc-how' }, x.steps.map((s, i) => h('li', { class: 'sc-how-step' },
      h('span', { class: 'sc-num' }, String(i + 1).padStart(2, '0')),
      h('b', null, s.title),
      s.cmd ? h('code', { class: 'sc-how-cmd' }, s.cmd) : null,
      s.body ? h('p', null, s.body) : null)))));
}

function features(d, reduced) {
  const x = d.features, items = x.items;
  const agent = x.agent || d.name;
  const tabs = h('div', { class: 'sc-ftabs', role: 'tablist', 'aria-label': 'Features', 'aria-orientation': 'vertical' });
  const panel = h('div', { class: 'sc-fpanel', role: 'tabpanel', id: 'sc-fpanel', tabindex: '0' });
  const auto = h('button', { type: 'button', class: 'sc-auto' });
  let cur = -1, timer = null, playing = !reduced && x.autoplay !== false, visible = false;
  const DWELL = x.dwell || 7000;

  const btns = items.map((f, i) => {
    const b = h('button', { type: 'button', role: 'tab', class: 'sc-ftab', id: 'sc-ftab-' + i, 'aria-controls': 'sc-fpanel', 'aria-selected': 'false', tabindex: '-1' },
      h('span', { class: 'sc-ftab-n' }, String(i + 1).padStart(2, '0')),
      h('span', { class: 'sc-ftab-t' }, h('b', null, f.title), h('span', { class: 'sc-ftab-body' }, f.body)),
      h('span', { class: 'sc-ftab-bar', 'aria-hidden': 'true' }));
    b.addEventListener('click', () => { stop(); show(i, true); });
    b.addEventListener('keydown', (e) => {
      const k = e.key, n = items.length;
      const to = k === 'ArrowDown' || k === 'ArrowRight' ? (i + 1) % n : k === 'ArrowUp' || k === 'ArrowLeft' ? (i - 1 + n) % n : k === 'Home' ? 0 : k === 'End' ? n - 1 : -1;
      if (to < 0) return;
      e.preventDefault(); stop(); show(to, true); btns[to].focus();
    });
    tabs.append(b);
    return b;
  });

  function show(i, byUser) {
    if (i === cur && !byUser) return;
    cur = i;
    const f = items[i];
    btns.forEach((b, j) => { b.setAttribute('aria-selected', String(j === i)); b.tabIndex = j === i ? 0 : -1; b.classList.toggle('is-on', j === i); });
    panel.setAttribute('aria-labelledby', 'sc-ftab-' + i);
    panel.replaceChildren(
      f.ask ? h('div', { class: 'sc-say is-you' }, h('span', { class: 'sc-who' }, f.askWho || 'You'), h('span', { class: 'sc-said' + (f.askMono === false ? '' : ' is-mono') }, f.ask)) : null,
      h('div', { class: 'sc-fscreen' }, screen(f.screen)),
      f.did ? h('div', { class: 'sc-say is-agent' }, h('span', { class: 'sc-who is-accent' }, f.didWho || agent), h('span', { class: 'sc-said' }, f.did)) : null);
    panel.classList.remove('is-in'); void panel.offsetWidth; panel.classList.add('is-in');
    // On a phone the panel sits under the chosen feature.
    const phone = matchMedia('(max-width: 860px)').matches;
    if (phone) btns[i].after(panel); else if (panel.parentNode !== stage) stage.append(panel);
    // A panel inside the list is no longer a tab list for screen readers: it reads as buttons.
    if (phone) { tabs.removeAttribute('role'); btns.forEach((b) => { b.removeAttribute('role'); b.removeAttribute('aria-selected'); b.setAttribute('aria-expanded', String(b === btns[i])); b.tabIndex = 0; }); }
    else { tabs.setAttribute('role', 'tablist'); btns.forEach((b) => { b.setAttribute('role', 'tab'); b.removeAttribute('aria-expanded'); }); }
    auto.hidden = phone || reduced || x.autoplay === false;
    if (playing) arm();
  }
  function arm() {
    clearTimeout(timer);
    btns.forEach((b) => b.classList.remove('is-timing'));
    if (!playing || !visible || matchMedia('(max-width: 860px)').matches) return;
    const b = btns[cur]; void b.offsetWidth; b.style.setProperty('--dwell', DWELL + 'ms'); b.classList.add('is-timing');
    timer = setTimeout(() => show((cur + 1) % items.length), DWELL);
  }
  function stop() { playing = false; clearTimeout(timer); btns.forEach((b) => b.classList.remove('is-timing')); paintAuto(); }
  function paintAuto() {
    auto.replaceChildren(ic(playing ? 'pause' : 'play'), playing ? 'Pause' : 'Play through');
    auto.setAttribute('aria-label', playing ? 'Pause the feature tour' : 'Play through the features');
  }
  auto.addEventListener('click', () => { if (playing) stop(); else { playing = true; paintAuto(); show((cur + 1) % items.length); } });
  paintAuto();

  const stage = h('div', { class: 'sc-fstage' }, panel);
  const sec = h('section', { id: 'features', class: 'sc-feat' }, h('div', { class: 'sc-wrap sc-stack' },
    h('div', { class: 'sc-head-row' }, h('div', { class: 'sc-stack is-tight' }, h('h2', null, x.title || 'What it does'), x.lede ? h('p', { class: 'sc-sub' }, x.lede) : null), auto),
    h('div', { class: 'sc-explorer' }, tabs, stage)));
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) arm(); else { clearTimeout(timer); btns.forEach((b) => b.classList.remove('is-timing')); } }, { threshold: 0.35 }).observe(sec);
  }
  let lastPhone = null;
  addEventListener('resize', () => { const p = matchMedia('(max-width: 860px)').matches; if (p !== lastPhone) { lastPhone = p; const c = cur; cur = -1; show(c); } });
  show(0);
  lastPhone = matchMedia('(max-width: 860px)').matches;
  return sec;
}

function contrast(d) {
  const x = d.contrast;
  return h('section', { class: 'sc-contrast-sec' }, h('div', { class: 'sc-wrap sc-stack' },
    x.title ? h('h2', null, x.title) : null,
    h('div', { class: 'sc-contrast' },
      h('div', { class: 'sc-c-side' }, h('span', { class: 'sc-eyebrow' }, x.without.label), h('p', null, x.without.text)),
      h('div', { class: 'sc-c-side is-with' }, h('span', { class: 'sc-eyebrow' }, x.with.label), h('p', null, x.with.text)))));
}

function install(d) {
  const x = d.install;
  return h('section', { id: 'install', class: 'sc-install' }, h('div', { class: 'sc-wrap sc-install-in' },
    h('div', { class: 'sc-stack' },
      h('h2', null, x.title),
      x.body ? h('p', { class: 'sc-sub' }, x.body) : null,
      x.links ? h('div', { class: 'sc-row' }, x.links.map((l, i) => button(l, i === 0 ? 'is-light' : 'is-outline'))) : null,
      x.note ? h('p', { class: 'sc-note' }, x.note) : null),
    h('div', { class: 'sc-stack' },
      x.platforms ? platformTabs(x.platforms) : steps(x.steps))));
}
function steps(list) {
  return h('ol', { class: 'sc-steps' }, list.map((s, i) => h('li', { class: 'sc-step' },
    h('span', { class: 'sc-step-h' }, h('span', { class: 'sc-num' }, String(i + 1)), s.title),
    s.cmd ? cmdBox(s.cmd, true) : null,
    s.body ? h('p', null, s.body) : null,
    s.link ? button(s.link, 'is-light is-sm') : null)));
}
// { label, steps } per platform, shown as tabs; the visitor's platform is picked first.
function platformTabs(platforms) {
  const ua = (navigator.userAgent || '').toLowerCase();
  const guess = /windows/.test(ua) ? 'windows' : /mac os|macintosh/.test(ua) ? 'mac' : /linux|x11/.test(ua) ? 'linux' : '';
  let on = Math.max(0, platforms.findIndex((p) => (p.match || p.label.toLowerCase()).includes(guess) && guess));
  const list = h('div', { class: 'sc-ptabs', role: 'tablist', 'aria-label': 'Platform' });
  const body = h('div', { role: 'tabpanel', id: 'sc-ppanel' });
  const bs = platforms.map((p, i) => {
    const b = h('button', { type: 'button', role: 'tab', class: 'sc-ptab', id: 'sc-ptab-' + i, 'aria-controls': 'sc-ppanel' }, p.label);
    b.addEventListener('click', () => paint(i));
    b.addEventListener('keydown', (e) => {
      const n = platforms.length, to = e.key === 'ArrowRight' ? (i + 1) % n : e.key === 'ArrowLeft' ? (i - 1 + n) % n : -1;
      if (to >= 0) { e.preventDefault(); paint(to); bs[to].focus(); }
    });
    list.append(b); return b;
  });
  function paint(i) {
    on = i;
    bs.forEach((b, j) => { b.setAttribute('aria-selected', String(j === i)); b.tabIndex = j === i ? 0 : -1; });
    body.setAttribute('aria-labelledby', 'sc-ptab-' + i);
    body.replaceChildren(steps(platforms[i].steps));
  }
  paint(on);
  return h('div', { class: 'sc-stack is-tight' }, list, body);
}

function facts(d) {
  return h('section', { class: 'sc-facts-sec' }, h('div', { class: 'sc-wrap' },
    h('dl', { class: 'sc-facts' }, d.facts.map((f) => h('div', { class: 'sc-fact' }, h('dt', null, f.value), h('dd', null, f.label))))));
}

function more(d) {
  const x = d.more;
  return h('footer', { class: 'sc-more' }, h('div', { class: 'sc-wrap sc-stack' },
    h('div', { class: 'sc-head-row' }, h('h2', { class: 'is-sm' }, x.title || 'More tools'), x.href ? h('a', { href: x.href, class: 'sc-link' }, x.all || 'All tools', ic('arrow')) : null),
    h('ul', { class: 'sc-tools' }, x.tools.map((t) => h('li', null, h('a', { class: 'sc-tool', href: t.href },
      t.icon ? h('img', { src: t.icon, alt: '', width: 36, height: 36 }) : null,
      h('span', null, h('b', null, t.name), h('span', null, t.tagline)))))),
    h('div', { class: 'sc-foot' }, h('span', null, d.footer || ''), d.repo ? h('a', { href: d.repo, rel: 'noopener' }, 'Source on GitHub') : null)));
}

// ---------- the hero run: types the prompt, then shows the steps ----------
function playRun(root, reduced) {
  const run = root.querySelector('.sc-run');
  if (!run) { root.querySelector('.sc-hero-art')?.classList.add('is-ran'); return; }
  const art = root.querySelector('.sc-hero-art');
  const typed = run.querySelector('.sc-run-typed');
  const stepsEl = [...run.querySelectorAll('.sc-run-step')];
  if (reduced) { art.classList.add('is-ran'); stepsEl.forEach((s) => s.classList.add('is-in')); return; }
  const text = typed.dataset.text || '';
  typed.textContent = '';
  let i = 0;
  const speed = Math.max(14, Math.min(40, 1600 / Math.max(1, text.length)));
  const type = () => {
    typed.textContent = text.slice(0, ++i);
    if (i < text.length) return setTimeout(type, speed);
    stepsEl.forEach((s, k) => setTimeout(() => s.classList.add('is-in'), 450 + k * 520));
    setTimeout(() => art.classList.add('is-ran'), 450 + stepsEl.length * 520);
  };
  setTimeout(type, 500);
}

// The site's top bar on its own, for a site page that is not a showcase (such as the list of tools).
export const siteBar = (site) => topbar({ site }, []);

export function showcase(target, d) {
  const root = typeof target === 'string' ? document.querySelector(target) : target;
  if (!root) throw new Error('showcase: no element ' + target);
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const accent = ACCENTS[d.accent] || d.accent || ACCENTS.blue;
  root.classList.add('sc-page');
  root.style.setProperty('--sc-accent', accent);
  const ids = [d.how && 'how', d.features && 'features', d.install && 'install'].filter(Boolean);
  root.replaceChildren(
    topbar(d, ids),
    h('main', null,
      hero(d),
      d.problem ? problem(d) : null,
      d.how ? how(d) : null,
      d.features ? features(d, reduced) : null,
      d.contrast ? contrast(d) : null,
      d.facts ? facts(d) : null,
      d.install ? install(d) : null),
    d.more ? more(d) : null);
  playRun(root, reduced);
  return root;
}

export default showcase;
