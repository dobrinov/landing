// The screen kit: small fake UI parts for building product screens.
// Every function returns a plain DOM element. Nothing here talks to a real app.

const SVG_NS = 'http://www.w3.org/2000/svg';

// h('div', { class, style, id, data: {}, on: {}, attrs }, ...children)
export function h(tag, props, ...children) {
  const el = document.createElement(tag);
  if (props && (typeof props !== 'object' || props instanceof Node || Array.isArray(props))) {
    children.unshift(props);
    props = null;
  }
  applyProps(el, props || {});
  append(el, children);
  return el;
}

function applyProps(el, p) {
  for (const [k, v] of Object.entries(p)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = Array.isArray(v) ? v.filter(Boolean).join(' ') : v;
    else if (k === 'style') {
      if (typeof v === 'string') el.style.cssText = v;
      else for (const [sk, sv] of Object.entries(v)) {
        if (sv == null) continue;
        if (sk.startsWith('--')) el.style.setProperty(sk, String(sv));
        else el.style[sk] = sv;
      }
    } else if (k === 'data') for (const [dk, dv] of Object.entries(v)) el.dataset[dk] = dv;
    else if (k === 'on') for (const [ek, ev] of Object.entries(v)) el.addEventListener(ek, ev);
    else if (k === 'text') el.textContent = v;
    else if (k === 'html') el.innerHTML = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
}

function append(el, children) {
  for (const c of children.flat(Infinity)) {
    if (c == null || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}

// An inline SVG from markup you wrote yourself (icons, logos).
export function svg(markup) {
  const t = document.createElement('template');
  t.innerHTML = markup.trim();
  return t.content.firstElementChild;
}

export function icon(name) {
  const paths = {
    home: '<path d="M2.5 7.5L8 3l5.5 4.5V13h-11z" stroke-linejoin="round"/>',
    plus: '<path d="M8 3v10M3 8h10" stroke-linecap="round"/>',
    send: '<path d="M8 13V3M4 7l4-4 4 4" stroke-linecap="round" stroke-linejoin="round"/>',
    spark: '<path d="M8 2v3M8 11v3M2 8h3M11 8h3" stroke-linecap="round"/>',
    check: '<path d="M3 8.5l3 3L13 4.5" stroke-linecap="round" stroke-linejoin="round"/>',
    search: '<circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5L14 14" stroke-linecap="round"/>',
    file: '<path d="M4 2h5l3 3v9H4z" stroke-linejoin="round"/>',
    history: '<path d="M2.5 8a5.5 5.5 0 1 0 1.7-4M2.5 2.5v2.5H5M8 5v3l2 1.5" stroke-linecap="round" stroke-linejoin="round"/>',
    share: '<path d="M8 2v8M5 5l3-3 3 3M3 9v4h10V9" stroke-linecap="round" stroke-linejoin="round"/>',
    download: '<path d="M8 2.5v8M4.5 7.5L8 11l3.5-3.5M3 13.5h10" stroke-linecap="round" stroke-linejoin="round"/>',
    lock: '<rect x="3.5" y="7" width="9" height="6.5" rx="1.5"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/>',
    back: '<path d="M10 3.5L5.5 8l4.5 4.5" stroke-linecap="round" stroke-linejoin="round"/>',
    forward: '<path d="M6 3.5L10.5 8 6 12.5" stroke-linecap="round" stroke-linejoin="round"/>',
    reload: '<path d="M13 8a5 5 0 1 1-1.5-3.6M13 2.5v3h-3" stroke-linecap="round" stroke-linejoin="round"/>',
    code: '<path d="M5.5 4.5L2 8l3.5 3.5M10.5 4.5L14 8l-3.5 3.5" stroke-linecap="round" stroke-linejoin="round"/>',
  };
  return svg(`<svg class="lk-icon" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${paths[name] || ''}</svg>`);
}

const opt = (o) => o || {};
const cls = (...c) => c.filter(Boolean).join(' ');

// ——— Frames ———

export function window_(o, children) {
  if (Array.isArray(o)) { children = o; o = {}; }
  o = opt(o);
  return h('div', { class: cls('lk-window', o.class), id: o.id }, children);
}

// A browser window: traffic lights, back/forward/reload and the address. o: { url, tab, nav, bar }
// tab: 'Title' adds a tab strip; nav: false drops the arrows; bar: false shows the page alone.
// Add the class is-bare (s.set('#app', { add: 'is-bare' })) to hide the bar for part of a tour.
export function browser(o, children) {
  if (Array.isArray(o)) { children = o; o = {}; }
  o = opt(o);
  const dots = () => h('span', { class: 'lk-dots' }, h('i'), h('i'), h('i'));
  return h('div', { class: cls('lk-window lk-browser', o.bar === false && 'is-bare', o.tab && 'has-tab', o.class), id: o.id },
    o.tab ? h('div', { class: 'lk-browser-tabs' }, dots(), h('span', { class: 'lk-browser-tab' }, o.favicon ? icon(o.favicon) : null, h('span', { class: 'lk-browser-tab-text' }, o.tab))) : null,
    h('div', { class: 'lk-browser-bar lk-region' },
      o.tab ? null : dots(),
      o.nav === false ? null : h('span', { class: 'lk-browser-nav' }, icon('back'), icon('forward'), icon('reload')),
      h('span', { class: 'lk-browser-url' }, icon('lock'), h('span', { class: 'lk-browser-url-text' }, o.url || 'example.com')),
      o.nav === false ? null : h('span', { class: 'lk-browser-nav is-end' })),
    h('div', { class: 'lk-browser-page' }, children));
}

// A terminal window, dark in every theme. o: { title, id, class, hidden }
// Fill it with ui.termInput (a prompt and what is typed) and ui.termLine (output):
//   ui.terminal({ title: 'zsh · ~/code' }, [ui.termInput('', { id: 'cmd' }), ui.termLine('Done', { tone: 'ok', id: 'out', hidden: true })])
// then s.type('#cmd', 'npm test').show('#out').
export function terminal(o, children) {
  if (Array.isArray(o)) { children = o; o = {}; }
  o = opt(o);
  return h('div', { class: cls('lk-window lk-terminal', o.class), id: o.id, hidden: o.hidden },
    h('div', { class: 'lk-terminal-bar' }, h('span', { class: 'lk-dots' }, h('i'), h('i'), h('i')), h('span', { class: 'lk-terminal-title' }, o.title || 'Terminal'), h('span', { class: 'lk-dots-pad' })),
    h('div', { class: 'lk-terminal-body lk-region', id: o.bodyId }, children));
}

// A command line: the prompt sign and the text. The id goes on the text, so s.type() can fill it.
// o: { prompt = '$', id, caret: true } — caret leaves a block cursor after the text.
export function termInput(textValue, o) {
  o = opt(o);
  return h('div', { class: cls('lk-term-line lk-term-input', o.class), hidden: o.hidden },
    h('span', { class: 'lk-term-prompt' }, o.prompt ?? '$'),
    h('span', { class: 'lk-term-cmd', id: o.id }, textValue || ''),
    o.caret === false ? null : h('i', { class: 'lk-term-caret' }));
}

// A line of output. o: { tone: 'muted' | 'ok' | 'err' | 'warn' | 'accent', mark, id, hidden }
// mark is a sign in the margin, such as '✓' or '◇'.
export function termLine(textValue, o) {
  o = opt(o);
  return h('div', { class: cls('lk-term-line', o.tone && 'is-' + o.tone, o.class), id: o.id, hidden: o.hidden },
    o.mark ? h('span', { class: 'lk-term-mark' }, o.mark) : null, h('span', null, textValue));
}

export function split(left, right, o) {
  o = opt(o);
  return h('div', { class: cls('lk-split', o.class), id: o.id, style: { '--lk-split': o.ratio ?? '50%' } }, left, right);
}

export function pane(o, children) {
  if (Array.isArray(o)) { children = o; o = {}; }
  o = opt(o);
  return h('div', { class: cls('lk-pane', o.class), id: o.id }, children);
}

// ——— Toolbar and controls ———

export function toolbar(children, o) {
  o = opt(o);
  return h('div', { class: cls('lk-toolbar lk-region', o.class), id: o.id }, children);
}

export function spacer() { return h('span', { class: 'lk-spacer' }); }

export function title(text, o) {
  o = opt(o);
  return h('span', { class: cls('lk-title', o.class), id: o.id }, o.icon ? icon(o.icon) : null, text);
}

export function button(label, o) {
  o = opt(o);
  return h('span', { class: cls('lk-button', o.variant && 'lk-button-' + o.variant, o.class), id: o.id },
    o.icon ? icon(o.icon) : null, label);
}

export function segmented(options, o) {
  o = opt(o);
  return h('span', { class: cls('lk-segmented', o.class), id: o.id },
    options.map((label) => h('span', { class: label === o.selected ? 'is-on' : null }, label)));
}

export function badge(text, o) {
  o = opt(o);
  return h('span', { class: cls('lk-badge', 'lk-tone-' + (o.tone || 'gray'), o.class), id: o.id }, text);
}

export function text(str, o) {
  o = opt(o);
  return h('span', {
    class: cls('lk-text', o.muted && 'lk-muted', o.class), id: o.id,
    style: { fontSize: o.size ? o.size + 'px' : null, fontWeight: o.weight || null },
  }, str);
}

export function row(children, o) {
  o = opt(o);
  return h('div', { class: cls('lk-row', o.region && 'lk-region', o.class), id: o.id, style: { gap: o.gap != null ? o.gap + 'px' : null } }, children);
}

export function col(children, o) {
  o = opt(o);
  return h('div', { class: cls('lk-col', o.region && 'lk-region', o.class), id: o.id, style: { gap: o.gap != null ? o.gap + 'px' : null } }, children);
}

export function field(o) {
  o = opt(o);
  return h('label', { class: cls('lk-field lk-region', o.class), id: o.id },
    o.label ? h('span', { class: 'lk-field-label' }, o.label) : null,
    h('span', { class: 'lk-field-box', data: { placeholder: o.placeholder || '' } }, o.value || ''));
}

// A chat-style input, like "Tell Claude what changed".
export function prompt(value, o) {
  o = opt(o);
  return h('div', { class: cls('lk-prompt lk-region', o.class), id: o.id },
    icon(o.icon || 'spark'),
    h('span', { class: 'lk-prompt-text', data: { placeholder: o.placeholder || '' } }, value || ''),
    h('span', { class: 'lk-prompt-send' }, icon('send')));
}

// ——— Lists and tables ———

export function sidebar(items, o) {
  o = opt(o);
  return h('nav', { class: cls('lk-sidebar lk-region', o.class), id: o.id },
    items.map((it) => {
      const label = typeof it === 'string' ? it : it.label;
      return h('span', { class: cls('lk-sidebar-item', label === o.selected && 'is-on'), id: it.id }, it.icon ? icon(it.icon) : null, label);
    }));
}

export function list(items, o) {
  o = opt(o);
  return h('div', { class: cls('lk-list', o.class), id: o.id },
    items.map((it) => {
      if (it instanceof Node) return it;
      const t = typeof it === 'string' ? { title: it } : it;
      return h('div', { class: 'lk-list-item lk-region', id: t.id },
        h('span', { class: 'lk-list-title' }, t.title),
        t.meta ? h('span', { class: 'lk-list-meta' }, t.meta) : null,
        t.badge ? badge(t.badge, { tone: t.tone }) : null);
    }));
}

export function table(o) {
  o = opt(o);
  return h('div', { class: cls('lk-table', o.class), id: o.id, style: { '--lk-cols': o.columns.length } },
    h('div', { class: 'lk-table-row lk-table-head' }, o.columns.map((c) => h('span', null, c))),
    o.rows.map((r) => {
      const cells = Array.isArray(r) ? r : r.cells;
      return h('div', { class: 'lk-table-row lk-region', id: r.id }, cells.map((c) => h('span', null, c)));
    }));
}

// ——— Timelines ———
// Positions are in column units: { at: 2, len: 3 } starts in the third column and spans three.

export function timeline(o) {
  o = opt(o);
  const cols = o.columns.length;
  return h('div', { class: cls('lk-timeline', o.class), id: o.id, style: { '--lk-tcols': cols, '--lk-label': (o.labelWidth || 220) + 'px' } },
    h('div', { class: 'lk-timeline-head' },
      h('span', { class: 'lk-timeline-label' }, o.label || ''),
      h('div', { class: 'lk-timeline-cols' }, o.columns.map((c) => h('span', null, c)))),
    h('div', { class: 'lk-timeline-body' },
      o.today != null ? h('span', { class: 'lk-today', style: { '--at': o.today } }, o.todayLabel === '' ? null : h('b', null, o.todayLabel || 'Today')) : null,
      o.rows));
}

export function track(name, items, o) {
  o = opt(o);
  return h('div', { class: cls('lk-track lk-region', o.group && 'lk-track-group', o.class), id: o.id, style: { height: o.height ? o.height + 'px' : null } },
    h('span', { class: 'lk-track-name' }, name),
    h('div', { class: 'lk-track-lane' }, items));
}

export function bar(label, o) {
  o = opt(o);
  return h('span', {
    class: cls('lk-bar', 'lk-tone-' + (o.tone || 'gray'), o.thin && 'lk-bar-thin', o.class), id: o.id,
    style: { '--at': o.at ?? 0, '--len': o.len ?? 1, '--lane': o.lane ?? 0 },
  }, label || '', o.badge ? h('b', { class: 'lk-bar-badge' }, o.badge) : null);
}

export function milestone(label, o) {
  o = opt(o);
  return h('span', { class: cls('lk-milestone', o.class), id: o.id, style: { '--at': o.at ?? 0, '--lane': o.lane ?? 0 } }, h('i'), label);
}

// ——— Boards and diagrams ———

export function board(children, o) {
  if (!Array.isArray(children)) { o = children; children = []; }
  o = opt(o);
  return h('div', { class: cls('lk-board', o.class), id: o.id }, children);
}

export function node(titleText, rows, o) {
  o = opt(o);
  return h('div', {
    class: cls('lk-node lk-region', 'lk-tone-' + (o.tone || 'blue'), o.class), id: o.id,
    style: { left: (o.x ?? 0) + 'px', top: (o.y ?? 0) + 'px', width: o.w ? o.w + 'px' : null },
  }, h('div', { class: 'lk-node-title' }, titleText), (rows || []).map((r) => h('div', { class: 'lk-node-row' }, r)));
}

// A straight line between two points, in board pixels.
export function edge(from, to, o) {
  o = opt(o);
  const [x1, y1] = from, [x2, y2] = to;
  const len = Math.hypot(x2 - x1, y2 - y1);
  const angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
  return h('span', { class: cls('lk-edge', o.class), id: o.id, style: { left: x1 + 'px', top: y1 + 'px', width: len + 'px', transform: `rotate(${angle}deg)` } });
}

export function pin(o) {
  o = opt(o);
  return h('span', { class: cls('lk-pin', o.class), id: o.id, style: { left: (o.x ?? 0) + 'px', top: (o.y ?? 0) + 'px' } },
    svg('<svg viewBox="0 0 64 64" width="26" height="26" aria-hidden="true"><path d="M32 15a17 17 0 0 1 0 34H19.5a4.5 4.5 0 0 1-4.5-4.5V32a17 17 0 0 1 17-17z" fill="currentColor"/></svg>'));
}

export function popover(children, o) {
  o = opt(o);
  const style = {};
  for (const side of ['top', 'right', 'bottom', 'left']) if (o[side] != null) style[side] = typeof o[side] === 'number' ? o[side] + 'px' : o[side];
  if (o.width) style.width = o.width + 'px';
  return h('div', { class: cls('lk-popover lk-region', o.class), id: o.id, style, hidden: o.hidden }, children);
}

// ——— Code ———

const KEYWORDS = /\b(import|from|export|default|const|let|return|function|new|await|async)\b/g;

function highlight(line) {
  const out = [];
  const re = /(\/\/.*$)|('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`)/g;
  let last = 0, m;
  const plain = (s) => {
    let i = 0, k;
    KEYWORDS.lastIndex = 0;
    while ((k = KEYWORDS.exec(s))) {
      if (k.index > i) out.push(s.slice(i, k.index));
      out.push(h('span', { class: 'lk-tok-k' }, k[0]));
      i = k.index + k[0].length;
    }
    if (i < s.length) out.push(s.slice(i));
  };
  while ((m = re.exec(line))) {
    plain(line.slice(last, m.index));
    out.push(h('span', { class: m[1] ? 'lk-tok-c' : 'lk-tok-s' }, m[0]));
    last = m.index + m[0].length;
  }
  plain(line.slice(last));
  return out;
}

export function code(source, o) {
  o = opt(o);
  const lines = String(source).replace(/^\n/, '').replace(/\s+$/, '').split('\n');
  return h('div', { class: cls('lk-code', o.class), id: o.id },
    lines.map((ln, i) => h('div', { class: 'lk-code-line lk-region', data: { line: i + 1 } },
      h('span', { class: 'lk-code-no' }, String(i + 1)),
      h('span', { class: 'lk-code-text' }, highlight(ln)))));
}

// ——— Realism: real-size screens, devices, people and numbers ———

// Keeps every ui.scaled() fitted to its box. One observer for all of them; boxes that
// have left the page are dropped the next time anything resizes.
const scaledBoxes = new Set();
let scaleObserver = null;
function fitScaled(box) {
  const inner = box.firstElementChild;
  const cw = box.clientWidth, ch = box.clientHeight;
  if (!inner || !cw || !ch) return;
  const w = Number(box.dataset.w);
  const fixedH = box.dataset.h === 'auto' ? 0 : Number(box.dataset.h);
  const s = fixedH ? Math.min(cw / w, ch / fixedH) : cw / w;
  const hh = fixedH || ch / s;
  inner.style.width = w + 'px';
  inner.style.height = hh + 'px';
  inner.style.transform = `translate(${(cw - w * s) / 2}px, ${(ch - hh * s) / 2}px) scale(${s})`;
}
function watchScaled(box) {
  if (typeof ResizeObserver === 'undefined') return;
  scaleObserver = scaleObserver || new ResizeObserver((entries) => {
    for (const b of scaledBoxes) if (!b.isConnected) { scaleObserver.unobserve(b); scaledBoxes.delete(b); }
    for (const e of entries) if (e.target.isConnected) fitScaled(e.target);
  });
  scaledBoxes.add(box);
  scaleObserver.observe(box);
}

// Fits every ui.scaled() inside root now, without waiting for the observer: for measuring a screen just built.
export function fitScaledIn(root) {
  if (root.matches('.lk-scaled')) fitScaled(root); // a screen that is itself ui.scaled()
  for (const box of root.querySelectorAll('.lk-scaled')) fitScaled(box);
}

// Lays a screen out at its real size (1280 wide by default) and shrinks it to fit, so text,
// buttons and code stay real instead of turning into grey bars. height: 'auto' keeps the
// width and lets the screen be as tall as the box allows.
export function scaled(child, o) {
  o = opt(o);
  const box = h('div', { class: cls('lk-scaled', o.class), id: o.id, data: { w: o.width ?? 1280, h: o.height ?? 'auto' } },
    h('div', { class: 'lk-scaled-inner' }, child));
  watchScaled(box);
  return box;
}

// A phone with a real-size screen (390 × 844 by default), scaled to the height of its box.
export function phone(child, o) {
  o = opt(o);
  const w = o.width ?? 390, hh = o.height ?? 844;
  return h('div', { class: cls('lk-phone', o.class), id: o.id, style: { '--lk-phone-ratio': `${w} / ${hh}` } },
    h('div', { class: 'lk-phone-screen' },
      o.statusBar === false ? null : h('div', { class: 'lk-phone-status' }, h('span', null, o.time || '9:41'), h('span', { class: 'lk-phone-icons' }, h('i'), h('i'), h('b'))),
      h('div', { class: 'lk-phone-body' }, scaled(child, { width: w, height: 'auto' }))),
    h('i', { class: 'lk-phone-island' }));
}

const TONES = ['blue', 'teal', 'green', 'amber', 'purple', 'red'];
const toneFor = (name) => TONES[[...String(name)].reduce((a, c) => a + c.charCodeAt(0), 0) % TONES.length];

// A person: initials on a colour that stays the same for the same name.
export function avatar(name, o) {
  o = opt(o);
  const initials = String(name).split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('');
  return h('span', {
    class: cls('lk-avatar', 'lk-tone-' + (o.tone || toneFor(name)), o.class), id: o.id, title: name,
    style: o.size ? { '--lk-avatar': o.size + 'px' } : null,
  }, o.src ? h('img', { src: o.src, alt: '' }) : initials);
}

// Overlapping avatars, with "+n" for the rest.
export function avatars(names, o) {
  o = opt(o);
  const max = o.max ?? 4;
  return h('span', { class: cls('lk-avatars', o.class), id: o.id },
    names.slice(0, max).map((n) => avatar(n, { size: o.size })),
    names.length > max ? h('span', { class: 'lk-avatar lk-avatar-more', style: o.size ? { '--lk-avatar': o.size + 'px' } : null }, '+' + (names.length - max)) : null);
}

// A trend line drawn from numbers.
export function sparkline(values, o) {
  o = opt(o);
  const w = 100, hh = 32;
  const min = Math.min(...values), max = Math.max(...values), span = max - min || 1;
  const pts = values.map((v, k) => [(k / Math.max(values.length - 1, 1)) * w, hh - 2 - ((v - min) / span) * (hh - 4)]);
  const line = pts.map(([x, y], k) => (k ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)).join(' ');
  const el = svg(`<svg viewBox="0 0 ${w} ${hh}" preserveAspectRatio="none" aria-hidden="true">`
    + (o.area === false ? '' : `<path class="lk-spark-area" d="${line} L${w} ${hh} L0 ${hh} Z"/>`)
    + `<path class="lk-spark-line" d="${line}" vector-effect="non-scaling-stroke"/></svg>`);
  el.setAttribute('class', cls('lk-spark', 'lk-tone-' + (o.tone || 'blue'), o.class));
  if (o.id) el.id = o.id;
  return el;
}

// A small bar chart: values with optional labels. Highlight one bar with { highlight: index }.
export function chart(values, o) {
  o = opt(o);
  const max = Math.max(...values, 1);
  return h('div', { class: cls('lk-chart', 'lk-tone-' + (o.tone || 'blue'), o.class), id: o.id },
    values.map((v, k) => h('span', { class: cls('lk-chart-col', o.highlight === k && 'is-on') },
      h('i', { style: { '--v': v / max } }),
      o.labels ? h('b', null, o.labels[k]) : null)));
}

// A number people care about, with its change and an optional trend.
export function stat(label, value, o) {
  o = opt(o);
  const delta = o.delta;
  const up = typeof delta === 'string' ? !delta.trim().startsWith('-') : delta >= 0;
  return h('div', { class: cls('lk-stat', o.class), id: o.id },
    h('span', { class: 'lk-stat-label' }, label),
    h('span', { class: 'lk-stat-value' }, value),
    delta != null ? h('span', { class: cls('lk-stat-delta', up ? 'lk-tone-green' : 'lk-tone-red') }, (typeof delta === 'number' && delta > 0 ? '+' : '') + delta) : null,
    o.trend ? sparkline(o.trend, { tone: up ? 'green' : 'red' }) : null);
}

// Two versions of the same thing, one over the other, with a handle to slide between them:
// `before` shows left of the handle, `after` right of it. Visitors drag it (or use the arrow keys);
// a step moves it with s.drag('#id .lk-compare-handle', { vars: { at: 30 } }, { on: '#id' }).
// o: { at = 50 (percent), labels: ['Before', 'After'], id, class, label }
export function compare(before, after, o) {
  o = opt(o);
  const labels = o.labels || [];
  const handle = h('span', {
    class: 'lk-compare-handle', role: 'slider', tabindex: '0', 'aria-label': o.label || 'Slide to compare',
    'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(o.at ?? 50),
  }, h('i'));
  const box = h('div', { class: cls('lk-compare', o.class), id: o.id, 'data-lt-drag': '', style: { '--at': o.at ?? 50 } },
    h('div', { class: 'lk-compare-pane lk-compare-before' }, before, labels[0] ? h('span', { class: 'lk-compare-label' }, labels[0]) : null),
    h('div', { class: 'lk-compare-pane lk-compare-after' }, after, labels[1] ? h('span', { class: 'lk-compare-label' }, labels[1]) : null),
    handle);
  const setAt = (v) => {
    v = Math.max(0, Math.min(100, v));
    box.style.setProperty('--at', v.toFixed(1));
    handle.setAttribute('aria-valuenow', String(Math.round(v)));
  };
  const fromX = (x) => { const r = box.getBoundingClientRect(); if (r.width) setAt(((x - r.left) / r.width) * 100); };
  box.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    box.classList.add('is-dragging');
    box.setPointerCapture?.(e.pointerId);
    fromX(e.clientX);
  });
  box.addEventListener('pointermove', (e) => { if (box.classList.contains('is-dragging')) fromX(e.clientX); });
  const stop = () => box.classList.remove('is-dragging');
  box.addEventListener('pointerup', stop);
  box.addEventListener('pointercancel', stop);
  handle.addEventListener('keydown', (e) => {
    const d = { ArrowLeft: -5, ArrowRight: 5, Home: -100, End: 100 }[e.key];
    if (d == null) return;
    e.preventDefault();
    e.stopPropagation(); // the arrow keys move the handle, not the tour
    setAt(parseFloat(box.style.getPropertyValue('--at')) + d);
  });
  return box;
}

export const ui = {
  h, svg, icon,
  window: window_, browser, terminal, termInput, termLine, split, pane,
  toolbar, spacer, title, button, segmented, badge, text, row, col, field, prompt,
  sidebar, list, table,
  timeline, track, bar, milestone,
  board, node, edge, pin, popover,
  code,
  scaled, phone, avatar, avatars, sparkline, chart, stat,
  compare,
};

export { SVG_NS };
