import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  clamp, keyToIndex, createWheelGate, swipeDirection, slugify, uniqueIds, indexFromHash, pickTheme,
} from '../src/nav.js';

const key = (k, extra = {}) => ({ key: k, shiftKey: false, metaKey: false, ctrlKey: false, altKey: false, target: { tagName: 'DIV' }, ...extra });

test('clamp keeps the index inside the slides', () => {
  assert.equal(clamp(-1, 5), 0);
  assert.equal(clamp(9, 5), 4);
  assert.equal(clamp(2, 5), 2);
  assert.equal(clamp(3, 0), 0);
});

test('arrow and page keys move one slide', () => {
  for (const k of ['ArrowRight', 'ArrowDown', 'PageDown']) assert.equal(keyToIndex(key(k), 2, 7), 3);
  for (const k of ['ArrowLeft', 'ArrowUp', 'PageUp']) assert.equal(keyToIndex(key(k), 2, 7), 1);
  assert.equal(keyToIndex(key('ArrowRight'), 6, 7), 6);
});

test('space moves forward, shift+space back, but not on buttons or links', () => {
  assert.equal(keyToIndex(key(' '), 2, 7), 3);
  assert.equal(keyToIndex(key(' ', { shiftKey: true }), 2, 7), 1);
  assert.equal(keyToIndex(key(' ', { target: { tagName: 'BUTTON' } }), 2, 7), null);
  assert.equal(keyToIndex(key(' ', { target: { tagName: 'A' } }), 2, 7), null);
});

test('Home, End and number keys jump', () => {
  assert.equal(keyToIndex(key('Home'), 4, 7), 0);
  assert.equal(keyToIndex(key('End'), 1, 7), 6);
  assert.equal(keyToIndex(key('3'), 0, 7), 2);
  assert.equal(keyToIndex(key('9'), 0, 7), null);
  assert.equal(keyToIndex(key('0'), 0, 7), null);
});

test('keys are ignored while typing or with modifiers', () => {
  assert.equal(keyToIndex(key('ArrowRight', { target: { tagName: 'INPUT' } }), 2, 7), null);
  assert.equal(keyToIndex(key('ArrowRight', { target: { tagName: 'DIV', isContentEditable: true } }), 2, 7), null);
  assert.equal(keyToIndex(key('ArrowRight', { metaKey: true }), 2, 7), null);
  assert.equal(keyToIndex(key('x'), 2, 7), null);
});

test('one wheel gesture moves one slide, momentum is swallowed', () => {
  let t = 0;
  const gate = createWheelGate({ now: () => t });
  assert.equal(gate(40), 1);
  // momentum: events every 16 ms for a full second
  let moves = 0;
  for (let i = 0; i < 60; i++) { t += 16; moves += Math.abs(gate(30)); }
  assert.equal(moves, 0);
  // a new gesture after a quiet pause moves again
  t += 1600;
  assert.equal(gate(-40), -1);
});

test('momentum never holds the lock longer than maxHold', () => {
  let t = 0;
  const gate = createWheelGate({ now: () => t, lock: 900, maxHold: 1500 });
  gate(40);
  let moved = 0;
  while (t < 3000 && !moved) { t += 16; moved = gate(30); }
  assert.equal(moved, 1);
  assert.ok(t >= 1500 && t < 1600, 'unlocked at ' + t);
});

test('tiny wheel deltas are ignored', () => {
  const gate = createWheelGate({ now: () => 0 });
  assert.equal(gate(3), 0);
});

test('swipes follow the longer axis', () => {
  assert.equal(swipeDirection(-80, 10), 1);
  assert.equal(swipeDirection(80, 10), -1);
  assert.equal(swipeDirection(5, -90), 1);
  assert.equal(swipeDirection(20, 20), 0);
});

test('slide ids are slugs and unique', () => {
  assert.equal(slugify('Ask Claude!'), 'ask-claude');
  assert.equal(slugify('Café déjà'), 'cafe-deja');
  assert.deepEqual(uniqueIds([{ name: 'Drag' }, { name: 'Drag' }, { id: 'end', name: 'X' }]), ['drag', 'drag-2', 'end']);
});

test('hash maps to a slide index', () => {
  const ids = ['intro', 'drag', 'install'];
  assert.equal(indexFromHash('#drag', ids), 1);
  assert.equal(indexFromHash('', ids), -1);
  assert.equal(indexFromHash('#nope', ids), -1);
});

test('theme follows what the product supports', () => {
  assert.equal(pickTheme({ themes: ['light'], prefersDark: true }), 'light');
  assert.equal(pickTheme({ themes: ['light', 'dark'], prefersDark: true }), 'dark');
  assert.equal(pickTheme({ themes: ['light', 'dark'], prefersDark: false }), 'light');
  assert.equal(pickTheme({ themes: ['light', 'dark'], stored: 'dark', prefersDark: false }), 'dark');
  assert.equal(pickTheme({ themes: ['light'], stored: 'dark' }), 'light');
  assert.equal(pickTheme({ themes: ['dark'] }), 'dark');
});

import { keyCaps } from '../src/script.js';

test('keyCaps shows shortcuts the way each platform writes them', () => {
  assert.deepEqual(keyCaps('Mod+K'), ['⌘', 'K']);
  assert.deepEqual(keyCaps('Mod+K', { mac: false }), ['Ctrl', 'K']);
  assert.deepEqual(keyCaps('Shift+Space'), ['⇧', 'Space']);
  assert.deepEqual(keyCaps('Shift+Space', { mac: false }), ['Shift', 'Space']);
  assert.deepEqual(keyCaps('Alt+ArrowRight', { mac: false }), ['Alt', '→']);
  assert.deepEqual(keyCaps('Ctrl++', { mac: false }), ['Ctrl', '+']);
  assert.deepEqual(keyCaps('Enter'), ['↵']);
  assert.deepEqual(keyCaps('g'), ['G']);
});
