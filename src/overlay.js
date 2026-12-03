// What the tour and the page version both draw over a screen: coachmarks and the key display.
import { h } from './ui.js';

export const CURSOR = '<svg viewBox="0 0 22 22" width="22" height="22" aria-hidden="true"><path d="M3 2l15 7.5-6.4 1.6L8.6 17.5z"/></svg>';

// What a note points at. An element with a visible box (a background, a border, a shadow: a button,
// a bar, a card) is aimed at as a whole. A bare row of text, such as a terminal line, is as wide as its
// parent but only the words show, so the note aims at the words instead of the row's empty middle.
export function contentRect(el) {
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

// A coachmark: a note with an arrow, placed with placeNote
export function noteEl(o = {}) {
  return h('div', { class: 'lt-note', role: 'note' },
    h('i', { class: 'lt-note-arrow', 'aria-hidden': 'true' }),
    o.title ? h('strong', { class: 'lt-note-title' }, o.title) : null,
    o.body ? h('span', { class: 'lt-note-body' }, o.body) : null);
}

// Places a coachmark next to anchor inside stage, on the side with room (or `place` when it fits).
// With no anchor it docks to the bottom of the stage.
export function placeNote(stage, el, anchor, place) {
  const a = anchor ? contentRect(anchor) : null;
  el.classList.toggle('is-docked', !a); // phones, or nothing to point at: it docks to the bottom
  if (!a) { delete el.dataset.side; return; }
  const st = stage.getBoundingClientRect();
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

// keys the ghost presses or types, shown large like a screencast's key display
export function keyDisplay(el) {
  let timer;
  return {
    combo(caps, label) {
      clearTimeout(timer);
      el.replaceChildren(...caps.map((c, k) => h('kbd', { class: c.length > 1 ? 'is-wide' : null, style: { '--k': k } }, c)),
        label ? h('span', { class: 'lt-keys-label' }, label) : '');
      el.classList.remove('is-typing');
      el.classList.add('is-shown');
    },
    typing(text) {
      clearTimeout(timer);
      const shown = text.length > 40 ? '…' + text.slice(-39) : text;
      el.replaceChildren(h('span', { class: 'lt-keys-text' }, shown));
      el.classList.add('is-shown', 'is-typing');
    },
    hide(ms = 0) {
      clearTimeout(timer);
      timer = setTimeout(() => el.classList.remove('is-shown'), ms);
    },
    reset() { clearTimeout(timer); el.classList.remove('is-shown'); },
  };
}
