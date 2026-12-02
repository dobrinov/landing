// Pure navigation helpers: no DOM, so they can be tested in Node.

export const NEXT_KEYS = ['ArrowRight', 'ArrowDown', 'PageDown'];
export const PREV_KEYS = ['ArrowLeft', 'ArrowUp', 'PageUp'];

const TYPING_TAGS = ['INPUT', 'TEXTAREA', 'SELECT'];

export function clamp(i, count) {
  if (count <= 0) return 0;
  return Math.max(0, Math.min(count - 1, i));
}

// Turns a keydown into the slide index to go to, or null when the key is not ours.
// `e` needs key, shiftKey, metaKey, ctrlKey, altKey and target ({ tagName, isContentEditable }).
export function keyToIndex(e, current, count) {
  if (e.metaKey || e.ctrlKey || e.altKey) return null;
  const tag = (e.target && e.target.tagName) || '';
  if (TYPING_TAGS.includes(tag) || (e.target && e.target.isContentEditable)) return null;
  const k = e.key;
  if (NEXT_KEYS.includes(k)) return clamp(current + 1, count);
  if (PREV_KEYS.includes(k)) return clamp(current - 1, count);
  if (k === ' ') {
    // Space on a focused button or link presses it instead.
    if (tag === 'BUTTON' || tag === 'A') return null;
    return clamp(current + (e.shiftKey ? -1 : 1), count);
  }
  if (k === 'Home') return 0;
  if (k === 'End') return count - 1;
  if (/^[1-9]$/.test(k)) {
    const n = Number(k) - 1;
    return n < count ? n : null;
  }
  return null;
}

// One scroll gesture moves one slide. After a move, further wheel events are ignored
// while they keep coming (trackpad momentum), for at most `maxHold` ms after the move.
// Returns a function (deltaY) => -1 | 0 | 1.
export function createWheelGate(opts = {}) {
  const lock = opts.lock ?? 900;
  const quietGap = opts.quietGap ?? 200;
  const extend = opts.extend ?? 160;
  const maxHold = opts.maxHold ?? 1500;
  const minDelta = opts.minDelta ?? 10;
  const now = opts.now ?? (() => Date.now());
  let lastWheel = -Infinity;
  let lockUntil = -Infinity;
  let movedAt = -Infinity;
  return function gate(deltaY) {
    const t = now();
    const quiet = t - lastWheel > quietGap;
    lastWheel = t;
    if (t < lockUntil) {
      if (!quiet) lockUntil = Math.min(Math.max(lockUntil, t + extend), movedAt + maxHold);
      return 0;
    }
    if (Math.abs(deltaY) < minDelta) return 0;
    lockUntil = t + lock;
    movedAt = t;
    return deltaY > 0 ? 1 : -1;
  };
}

// A swipe along its longer axis: left or up means next (1), right or down means back (-1).
export function swipeDirection(dx, dy, threshold = 50) {
  const d = Math.abs(dx) > Math.abs(dy) ? dx : dy;
  if (Math.abs(d) < threshold) return 0;
  return d < 0 ? 1 : -1;
}

export function slugify(text) {
  return String(text)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'slide';
}

// Gives every slide a unique id, keeping ids that were set by hand.
export function uniqueIds(slides) {
  const seen = new Set();
  return slides.map((s) => {
    let base = s.id ? String(s.id) : slugify(s.name || s.title || 'slide');
    let id = base;
    let n = 2;
    while (seen.has(id)) id = base + '-' + n++;
    seen.add(id);
    return id;
  });
}

export function indexFromHash(hash, ids) {
  let id;
  try { id = decodeURIComponent(String(hash || '').replace(/^#/, '')); } catch (e) { return -1; }
  if (!id) return -1;
  return ids.indexOf(id);
}

export function pickTheme({ themes, stored, prefersDark }) {
  const list = themes && themes.length ? themes : ['light'];
  if (stored && list.includes(stored)) return stored;
  if (prefersDark && list.includes('dark')) return 'dark';
  return list.includes('light') ? 'light' : list[0];
}
