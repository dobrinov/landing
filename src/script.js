// Steps that act on the fake screen: move the cursor, click, type, change things.
// A script is recorded first and played later, either animated or instantly
// (instantly when the visitor jumps past a slide, so the screen is always right).

export class Script {
  constructor() { this.ops = []; }
  wait(ms) { this.ops.push({ op: 'wait', ms }); return this; }
  // Moves the ghost cursor to the middle of the first element that matches.
  move(sel, o) { this.ops.push({ op: 'move', sel, o: o || {} }); return this; }
  click(sel, o) { this.ops.push({ op: 'click', sel, o: o || {} }); return this; }
  // Types into an element. The text appears where it is typed; { keys: true } also shows it in the
  // key display at the bottom (the tour option typingKeys turns that on for every type step).
  // Leave it off when the typed text is readable on screen; use key() for shortcuts.
  type(sel, text, o) { this.ops.push({ op: 'type', sel, text: String(text), o: o || {} }); return this; }
  // Presses a key or a shortcut and shows it on screen, big enough to read:
  // key('Mod+K', { label: 'Search', sel, props }). Mod is ⌘ on a Mac and Ctrl elsewhere.
  // With { sel, props } the screen changes as the keys go down.
  key(combo, o) { this.ops.push({ op: 'key', combo: String(combo), o: o || {} }); return this; }
  // Scrolls an element to a position in pixels, or to 'end'.
  scroll(sel, to, o) { this.ops.push({ op: 'scroll', sel, to, o: o || {} }); return this; }
  // Moves the cursor onto an element and applies a change, as hovering would.
  hover(sel, props, o) { this.ops.push({ op: 'hover', sel, props, o: o || {} }); return this; }
  // Changes elements: { text, attrs, style, vars, add, remove, toggle }. `vars` sets CSS variables,
  // so `set('#beta', { vars: { at: 7 } })` moves a timeline bar to column 7.
  set(sel, props) { this.ops.push({ op: 'set', sel, props }); return this; }
  show(sel) { this.ops.push({ op: 'set', sel, props: { attrs: { hidden: null } } }); return this; }
  hide(sel) { this.ops.push({ op: 'set', sel, props: { attrs: { hidden: '' } } }); return this; }
  // Presses on an element, applies the change while the cursor follows it, and lets go.
  // o.on: apply the change to other elements instead (a handle whose position its parent holds).
  drag(sel, props, o) { this.ops.push({ op: 'drag', sel, props, o: o || {} }); return this; }
  toast(text, o) { this.ops.push({ op: 'toast', text, o: o || {} }); return this; }
  // A coachmark next to sel: note('#save', 'Saved') or note('#save', { title, body, place, ring }).
  // sel may also name the tour's own controls (.lt-dots, .lt-label, .lt-arrow-next); ring: true rings the target.
  // Use one only where it helps; it stays until the slide ends or unnote().
  note(sel, o) { this.ops.push({ op: 'note', sel, o: typeof o === 'string' ? { body: o } : o || {} }); return this; }
  unnote() { this.ops.push({ op: 'unnote' }); return this; }
  // Brings part of the screen up to fill the stage (null for the whole screen). o: { pad, max }
  zoom(sel, o) { this.ops.push({ op: 'zoom', sel, o: o || {} }); return this; }
  // Your own step. Receives { screen, stage, $, $$, tour, instant, replay }.
  // replay is true when an earlier slide is being rebuilt; instant can also mean reduced motion.
  call(fn) { this.ops.push({ op: 'call', fn }); return this; }
}

export function record(build) {
  const s = new Script();
  if (typeof build === 'function') build(s);
  return s.ops;
}

export class Cancelled extends Error {}

// steps that only change the screen, with nothing to watch
export const SETUP_OPS = new Set(['set', 'show', 'hide', 'call']);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const KEY_NAMES = {
  meta: '⌘', cmd: '⌘', command: '⌘', shift: '⇧',
  enter: '↵', return: '↵', escape: 'Esc', esc: 'Esc', tab: '⇥', backspace: '⌫', delete: '⌦',
  arrowup: '↑', up: '↑', arrowdown: '↓', down: '↓', arrowleft: '←', left: '←', arrowright: '→', right: '→',
  space: 'Space', ' ': 'Space', pageup: 'Page Up', pagedown: 'Page Down', home: 'Home', end: 'End',
};

// 'Mod+Shift+K' → ['⌘', '⇧', 'K'] on a Mac, ['Ctrl', 'Shift', 'K'] elsewhere.
export function keyCaps(combo, { mac = true } = {}) {
  const parts = String(combo).split('+').reduce((a, p, k, all) => {
    if (p === '' && k > 0 && all[k - 1] === '') return a; // 'Ctrl++' means the + key
    a.push(p === '' ? '+' : p.trim() || p);
    return a;
  }, []);
  return parts.map((p) => {
    const k = p.toLowerCase();
    if (k === 'mod') return mac ? '⌘' : 'Ctrl';
    if (k === 'ctrl' || k === 'control') return mac ? '⌃' : 'Ctrl';
    if (k === 'alt' || k === 'option' || k === 'opt') return mac ? '⌥' : 'Alt';
    if (k === 'shift' && !mac) return 'Shift';
    if (KEY_NAMES[k]) return KEY_NAMES[k];
    return p.length === 1 ? p.toUpperCase() : p;
  });
}

export function applyProps(els, props) {
  for (const el of els) {
    if (props.text != null) el.textContent = props.text;
    if (props.attrs) for (const [k, v] of Object.entries(props.attrs)) {
      if (v == null || v === false) el.removeAttribute(k); else el.setAttribute(k, v === true ? '' : v);
    }
    if (props.style) for (const [k, v] of Object.entries(props.style)) {
      if (k.startsWith('--')) el.style.setProperty(k, v == null ? '' : String(v)); else el.style[k] = v == null ? '' : v;
    }
    if (props.vars) for (const [k, v] of Object.entries(props.vars)) el.style.setProperty('--' + k, v == null ? '' : String(v));
    // remove first, so { remove: 'a', add: 'a' } ends with 'a' on
    if (props.remove) el.classList.remove(...[].concat(props.remove));
    if (props.add) el.classList.add(...[].concat(props.add));
    if (props.toggle) for (const c of [].concat(props.toggle)) el.classList.toggle(c);
  }
}

// ctx: { screen, stage, cursor: { moveTo(x, y), press(), release(), hide() }, toast(text, ms), keys, typingKeys, mac, afterStep(step), tour }
export async function play(ops, ctx, { instant = false, replay = instant, token } = {}) {
  const $ = (sel) => (typeof sel === 'string' ? ctx.screen.querySelector(sel) : sel);
  const $$ = (sel) => (typeof sel === 'string' ? [...ctx.screen.querySelectorAll(sel)] : [].concat(sel).filter(Boolean));
  const check = () => { if (token && token.cancelled) throw new Cancelled(); };
  const pause = async (ms) => { if (instant) return; await sleep(ms); check(); };
  const center = (el) => {
    const s = ctx.stage.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return [r.left - s.left + r.width / 2, r.top - s.top + r.height / 2];
  };
  const moveTo = async (el, o) => {
    if (instant || !el) return;
    const [x, y] = center(el);
    ctx.cursor.moveTo(x + (o.dx || 0), y + (o.dy || 0));
    await pause(o.ms ?? 650);
  };

  for (const step of ops) {
    check();
    switch (step.op) {
      case 'wait': await pause(step.ms); break;
      case 'move': await moveTo($(step.sel), step.o); break;
      case 'click': {
        const el = $(step.sel);
        await moveTo(el, step.o);
        if (!instant) { ctx.cursor.press(); await pause(140); ctx.cursor.release(); }
        if (el && step.o.props) applyProps([el], step.o.props);
        await pause(step.o.after ?? 200);
        break;
      }
      case 'type': {
        const el = $(step.sel);
        if (!el) break;
        if (instant) { el.textContent = step.text; break; }
        await moveTo(el, step.o);
        const keys = (step.o.keys ?? ctx.typingKeys ?? false) && ctx.keys;
        el.textContent = '';
        el.classList.add('lk-typing');
        for (const ch of step.text) {
          el.textContent += ch;
          if (keys) ctx.keys.typing(el.textContent);
          await pause(step.o.speed ?? 38);
        }
        el.classList.remove('lk-typing');
        if (keys) ctx.keys.hide(500);
        await pause(150);
        break;
      }
      case 'key': {
        const els = step.o.sel ? $$(step.o.sel) : [];
        if (instant) { if (step.o.props) applyProps(els, step.o.props); break; }
        if (ctx.keys) ctx.keys.combo(keyCaps(step.combo, { mac: ctx.mac !== false }), step.o.label);
        await pause(260);
        if (step.o.props) applyProps(els, step.o.props);
        await pause(step.o.ms ?? 1000);
        if (ctx.keys) ctx.keys.hide();
        await pause(200);
        break;
      }
      case 'scroll': {
        const el = $(step.sel);
        if (!el) break;
        const target = () => (step.to === 'end' ? el.scrollHeight - el.clientHeight : Number(step.to) || 0);
        if (instant) { el.scrollTop = target(); break; }
        await moveTo(el, step.o);
        const from = el.scrollTop, to = target(), ms = step.o.ms ?? 900, t0 = Date.now();
        for (let t = 0; t < 1; t = Math.min(1, (Date.now() - t0) / ms)) {
          el.scrollTop = from + (to - from) * (t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
          await pause(16);
        }
        el.scrollTop = to;
        await pause(200);
        break;
      }
      case 'hover': {
        const el = $(step.sel);
        await moveTo(el, step.o);
        if (el && step.props) applyProps([el], step.props);
        await pause(step.o.after ?? 300);
        break;
      }
      case 'set': applyProps($$(step.sel), step.props); break;
      case 'drag': {
        const el = $(step.sel);
        if (!el) break;
        const targets = step.o.on ? $$(step.o.on) : [el];
        if (instant) { applyProps(targets, step.props); break; }
        await moveTo(el, step.o);
        ctx.cursor.press();
        el.classList.add('lk-dragging');
        await pause(160);
        applyProps(targets, step.props);
        // follow the element while its CSS transition runs
        const until = Date.now() + (step.o.ms ?? 700);
        while (Date.now() < until) {
          const [x, y] = center(el);
          ctx.cursor.moveTo(x + (step.o.dx || 0), y + (step.o.dy || 0), true);
          await pause(16);
        }
        el.classList.remove('lk-dragging');
        ctx.cursor.release();
        await pause(200);
        break;
      }
      // notes belong to the slide being shown, never to the earlier slides rebuilt under it
      case 'note': if (!replay && ctx.note && ctx.note(step.sel, step.o) !== false && !instant) await pause(step.o.ms ?? 900); break;
      case 'zoom': if (!replay && ctx.zoom) { const moved = ctx.zoom(step.sel, step.o); if (moved && !instant) await pause(step.o.ms ?? 500); } break;
      case 'unnote': if (!replay && ctx.unnote) ctx.unnote(); break;
      case 'toast': if (!instant) { ctx.toast(step.text, step.o.ms ?? 2200); await pause(300); } break;
      case 'call': await step.fn({ screen: ctx.screen, stage: ctx.stage, $, $$, tour: ctx.tour, instant, replay }); break;
    }
    if (!instant && ctx.afterStep) ctx.afterStep(step);
  }
}
