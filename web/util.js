'use strict';
// Small shared helpers. Scripts are plain (not modules) so the game also runs from file://.

const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const damp = (a, b, rate, dt) => lerp(a, b, 1 - Math.exp(-rate * dt));
const rand = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const hypot = Math.hypot;

// Stable pseudo-random number for an integer, so scenery looks the same every time.
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

const hexCache = new Map();
function rgb(hex) {
  let v = hexCache.get(hex);
  if (!v) {
    const n = parseInt(hex.slice(1), 16);
    v = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    hexCache.set(hex, v);
  }
  return v;
}
const toArr = c => (typeof c === 'string' ? rgb(c) : c);
const mixArr = (a, b, t) => { a = toArr(a); b = toArr(b); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; };
const css = (c, a = 1) => { c = toArr(c); return `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`; };
const mix = (a, b, t, alpha = 1) => css(mixArr(a, b, t), alpha);

// Panels that live in the same file as their feature: name -> () => ({ head, cls, body })
const UI_PANELS = {};

// Tiny event bus. Gameplay emits events; tasks, quests and sounds listen.
const bus = {
  map: {},
  on(ev, fn) { (this.map[ev] = this.map[ev] || []).push(fn); },
  emit(ev, data = {}) { (this.map[ev] || []).forEach(fn => fn(data)); (this.map['*'] || []).forEach(fn => fn(ev, data)); },
};

// Drawing helpers
function ell(c, x, y, rx, ry, rot = 0) { c.beginPath(); c.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, TAU); }
function fillEll(c, x, y, rx, ry, col, rot = 0) { c.fillStyle = col; ell(c, x, y, rx, ry, rot); c.fill(); }
function rrect(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function line(c, x1, y1, x2, y2, col, w) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
// Closed smooth shape through midpoints of the given points.
function blob(c, pts) {
  const n = pts.length;
  c.beginPath();
  c.moveTo((pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2);
  for (let i = 0; i < n; i++) {
    const p = pts[i], q = pts[(i + 1) % n];
    c.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
  }
  c.closePath();
}
