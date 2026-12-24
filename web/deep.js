'use strict';
// Far below the sea: the Midnight Trench, the sunken city of Otterlantis, and the diving gear to get there.

const PARTS = [
  { id: 'tank', name: 'Air tank', x: 20130, where: 'in the Kelp Forest' },
  { id: 'hose', name: 'Long hose', x: 21640, where: 'in the Coral Reef' },
  { id: 'mask', name: 'Diving mask', x: 25720, where: 'in Frost Bay' },
];
const partY = p => groundY(p.x) - 16;
const seeking = () => S.active.ollie && S.quests.ollie === 2;

// Five old street lanterns. Each one wakes its part of the city.
const CITY = [32330, 33000, 33540, 34400, 35060].map((x, i) => ({ x, y: groundY(x) - 118, wet: 0, k: 0, i }));
const cityLit = () => CITY.reduce((n, l) => n + l.k, 0) / 5;
const VASES = [32560, 33230, 33990, 34740].map((x, i) => ({ x, y: groundY(x), m: 1, t: 0, i, gift: ['pearl', 'crystal', 'shell', 'pearl'][i] }));
const CHIMNEYS = [30950, 32790, 34600, 37050, 38600, 40050].map(x => ({ x, y: groundY(x), t: 0 }));
const GLOWS = [];
for (let i = 0; i < 112; i++) { const x = 29420 + i * 99 + hash(i + 2) * 60, y = groundY(x); if (y > 620 && x < CAVERN.b - 100) GLOWS.push({ x, y, k: Math.floor(hash(i + 8) * 3), s: 0.7 + hash(i + 5) * 0.8, col: ['#7ff0d8', '#8fb6ff', '#ff9fd6', '#c79bff', '#ffd27a'][Math.floor(hash(i + 12) * 5)], i }); }
for (let i = 0; i < 9; i++) jellies.push({ hx: 29420 + i * 225, hy: 420 + i * 235 - (i % 3) * 190, x: 0, y: 0, r: 20 + hash(i + 70) * 16, ph: i * 2.3, cd: 0, col: ['#8fd3ff', '#d7a6ff', '#9ff0d8'][i % 3] });
const HOUSES = [];
CITY.forEach((l, g) => [[-250, 'dome', 1], [-165, 'tower', 0.9], [-70, 'dome', 1.25], [85, 'tower', 1.15], [190, 'dome', 0.95], [280, 'column', 1]].forEach(([dx, kind, s], j) => { const x = l.x + dx + hash(g * 7 + j) * 26; if (Math.abs(x - 33770) > 165) HOUSES.push({ x, kind, s: s * (0.88 + hash(g * 5 + j) * 0.3), g, j: g * 6 + j }); }));
const STATUE = { x: 33770, y: groundY(33770) };
let tooDeep = 0, freshAir = 0, exhale = 0;

const dressed = () => S.perks.scuba && !gearOff && otter.mode === 'swim' && otter.floating < 0.02 ? smooth(18, 52, otter.y - surfaceY(otter.x)) : 0;

function touchParts(bx, by) {
  if (!seeking()) return;
  for (const p of PARTS) if (!S.parts.includes(p.id) && Math.abs(p.x - bx) < 46 && Math.abs(partY(p) - by) < 50) {
    S.parts.push(p.id); sound.play('newfish'); otter.joy = 2; burst('spark', p.x, partY(p), 18, 110, 1.2, 4, '#ffe2a0'); bus.emit('part', { id: p.id });
    const left = PARTS.filter(q => !S.parts.includes(q.id)); if (left.length) UI.toast(`Found: ${p.name}`, `Still missing: ${left.map(q => `${q.name.toLowerCase()} ${q.where}`).join(', ')}.`, 'pearl'); saveGame();
  }
}
function lightLantern(l) {
  l.wet += 0.03; if (Math.random() < 0.3) part('spark', l.x + rand(-12, 12), l.y + rand(-12, 12), rand(-30, 30), -rand(10, 40), 0.8, 2.6, '#ffe7a6'); if (l.wet < 1 || S.city.includes(l.i)) return;
  S.city.push(l.i); sound.play('chime'); sound.pluck(sound.SCALE[S.city.length + 1] * 2, 0.2); otter.joy = 2; burst('spark', l.x, l.y, 26, 160, 1.5, 4, '#ffe2a0'); bus.emit('citylamp'); UI.dirty = true;
  if (S.city.length === 5) { S.flags.city = true; setTimeout(() => { sound.play('level'); UI.banner('Otterlantis is awake', 'After a thousand years of napping'); give('crystal', 3); give('pearl', 2); UI.dirty = true; }, 1400); for (let i = 0; i < 40; i++) part('spark', otter.x + rand(-500, 500), otter.y + rand(-320, 220), rand(-20, 20), -rand(5, 40), rand(2, 4), rand(2, 5), pick(['#ffe2a0', '#9ff0d8', '#d7a6ff'])); }
  else floatText(l.x, l.y - 50, `${S.city.length} of 5 lanterns`); saveGame();
}
function deepTargets(add) {
  if (otter.x < 31000) return;
  for (const l of CITY) if (!S.city.includes(l.i)) add(l.x, l.y, 38, () => lightLantern(l), true);
  for (const v of VASES) if (v.m > 0) add(v.x, v.y - 24, 34, () => {
    if (v.m <= 0) return; v.m -= 0.035; if (Math.random() < 0.3) part('dust', v.x + rand(-12, 12), v.y - 50, rand(-30, 30), -rand(10, 40), 0.9, rand(4, 7), '#8f86a8'); if (v.m > 0) return;
    v.m = 0; v.t = rand(180, 260); sound.play('pop', 0.7); sound.play('chime'); give(v.gift, v.gift === 'shell' ? 3 : 1, v.x, v.y - 60); burst('bubble', v.x, v.y - 50, 14, 110, 1.2, 5); bus.emit('vase');
  }, true);
  merTargets(add);
}
// Under water a jet finds what it is meant for
function deepAim(mx, my) {
  let best = null, bd = 270; const see = (x, y) => { const d = hypot(x - mx, y - my); if (d < bd && (x - mx) * otter.face > -50) { bd = d; best = Math.atan2(y - my, x - mx); } };
  if (!S.flags.chest) see(CHEST.x, CHEST.y - 14);
  if (otter.x > 31000) { for (const l of CITY) if (!S.city.includes(l.i)) see(l.x, l.y); for (const v of VASES) if (v.m > 0) see(v.x, v.y - 24); merAims(see); if (S.flags.shellpatched && !S.flags.shellfull && S.active.perla) see(H2DOOR.x, H2DOOR.y); }
  return best;
}
function updateDeep(dt) {
  const o = otter; tooDeep -= dt; freshAir -= dt; updateMer(dt);
  for (const l of CITY) { l.k = damp(l.k, S.city.includes(l.i) ? 1 : 0, 1.2, dt); if (!S.city.includes(l.i)) l.wet = Math.max(0, l.wet - dt * 0.05); }
  for (const v of VASES) if (v.m <= 0) { v.t -= dt; if (v.t < 0) v.m = 1; }
  for (const h of CHIMNEYS) { h.t -= dt; if (h.t < 0 && Math.abs(h.x - G.cam.x) < 1000) { h.t = rand(0.16, 0.3); bubbles.push({ x: h.x + rand(-9, 9), y: h.y - 84, r: rand(4, 11), ph: rand(TAU) }); } }
  if (o.mode !== 'swim' || G.title) return;
  // Without gear the deep is too deep. It only pushes gently.
  if (!S.perks.scuba && o.x > 28900 && o.y > 1500) {
    o.vy = damp(o.vy, -190, 7, dt); if (o.y > 1620) o.y = 1620;
    if (tooDeep < 0) { tooDeep = 7; floatText(o.x, o.y - 40, S.met.ollie ? 'Too deep! Ollie might know a way' : 'Too deep without diving gear'); }
  }
  if (o.y > 600) for (const h of CHIMNEYS) if (Math.abs(h.x - o.x) < 60 && o.y < h.y - 40 && o.y > h.y - 520) { if (o.breath < 0.97 && freshAir < 0) { freshAir = 12; floatText(o.x, o.y - 44, 'Fresh bubbles for the tank'); sound.play('pop', 0.8); } o.breath = Math.min(1, o.breath + dt * 0.35); }
  if (dressed() > 0.5) { exhale -= dt; if (exhale < 0) { exhale = 3.1; for (let i = 0; i < 6; i++) part('bubble', o.mx + rand(-5, 5), o.my - rand(0, 10), rand(-16, 16), -rand(30, 70), rand(1.2, 2.2), rand(2, 5.5)); } }
}
// Out of air under a stone ceiling: somebody kind helps
function carriedUp() { drift(() => { Object.assign(otter, { x: 31300, y: 8, breath: 1, winded: 0, mode: 'swim', angle: 0, idle: 0 }); setTimeout(() => floatText(otter.x, -50, 'A big friendly bubble carried you up'), 500); }); }

// ---- Diving gear, worn by itself as soon as the otter dives
function drawTank(c, ch, nrm, flip) {
  const k = dressed(); if (k <= 0) return;
  const p = ch[3], n = nrm[3], a = Math.atan2(ch[2].y - ch[4].y, ch[2].x - ch[4].x); c.save(); c.globalAlpha = k; c.translate(p.x - n[0] * 17 * flip, p.y - n[1] * 17 * flip); c.rotate(a); c.scale(1, flip);
  rrect(c, -20, -8, 36, 15, 7); c.fillStyle = '#e9ae45'; c.fill(); rrect(c, -16, -6, 27, 4.4, 2.2); c.fillStyle = '#ffd98a'; c.fill(); c.fillStyle = '#b9523f'; c.fillRect(-9, -8, 5, 15); rrect(c, 15, -4, 6, 7, 2); c.fillStyle = '#6f7c8c'; c.fill(); fillEll(c, 22, -4.4, 3, 2.4, '#c9d3da'); c.restore();
}
function drawStraps(c, at) {
  const k = dressed(); if (k <= 0) return; c.globalAlpha = k;
  for (const i of [2, 4]) { const a = at(i, -1.02), b = at(i, 0.9); line(c, a[0], a[1], b[0], b[1], '#4d5d70', 3.6); } c.globalAlpha = 1;
}
function drawMask(c) { // in head space, facing right
  const k = dressed(); if (k <= 0) return; c.save(); c.globalAlpha = k;
  c.strokeStyle = '#4d5d70'; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(12, 8); c.bezierCurveTo(4, 20, -14, 14, -24, -8); c.stroke(); rrect(c, 8, 4, 9, 7, 3); c.fillStyle = '#4d5d70'; c.fill(); fillEll(c, 13, 7.4, 2, 2, '#e9ae45');
  line(c, -13, -4, 0, -4.6, '#4d5d70', 3); rrect(c, -1.5, -9.4, 14, 11.6, 4.6); c.fillStyle = 'rgba(190,240,246,.42)'; c.fill(); c.strokeStyle = '#e9ae45'; c.lineWidth = 2.4; c.stroke(); line(c, 1.4, -2, 4.4, -6.6, 'rgba(255,255,255,.85)', 1.4); c.restore();
}
const partIcon = {
  tank(c) { rrect(c, -9, -18, 18, 34, 8); c.fillStyle = '#e9ae45'; c.fill(); rrect(c, -6, -14, 5, 25, 2.5); c.fillStyle = '#ffd98a'; c.fill(); c.fillStyle = '#b9523f'; c.fillRect(-9, -4, 18, 5); rrect(c, -4, -24, 8, 7, 2); c.fillStyle = '#6f7c8c'; c.fill(); },
  hose(c) { c.strokeStyle = '#4d5d70'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 13, 0.5, 5.9); c.stroke(); c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 6, 1, 6); c.stroke(); fillEll(c, 13, 6, 5, 4, '#e9ae45'); },
  mask(c) { rrect(c, -17, -10, 34, 19, 8); c.fillStyle = '#a9e2ee'; c.fill(); c.strokeStyle = '#e9ae45'; c.lineWidth = 4; c.stroke(); line(c, -8, 3, -2, -5, '#ffffff', 2.4); },
};
function drawPartSpots(c, L, R) {
  if (!seeking()) return;
  for (const p of PARTS) if (!S.parts.includes(p.id) && p.x > L - 60 && p.x < R + 60) { const y = partY(p), q = 0.5 + 0.5 * Math.sin(G.t * 3); c.globalAlpha = 0.45 + q * 0.3; c.drawImage(glow('#ffe2a0'), p.x - 60, y - 60, 120, 120); c.globalAlpha = 1; c.save(); c.translate(p.x, y); c.rotate(0.25 + Math.sin(G.t) * 0.05); partIcon[p.id](c); c.restore(); for (let i = 0; i < 4; i++) { const a = G.t * 0.8 + i * 1.57; fillEll(c, p.x + Math.cos(a) * 32, y + Math.sin(a) * 24, 1.6 + q, 1.6 + q, '#fffbe6'); } }
}

// ---- The trench and the city, behind the animals
const deepTint = () => smooth(28900, 29700, G.cam.x) * smooth(900, 2100, G.cam.y);
function drawDeepBack(c, L, R, T, B) { // before the ground
  const k = deepTint(); if (k <= 0) return;
  c.fillStyle = css('#1d1a4a', 0.55 * k); c.fillRect(L, T, R - L, B - T);
  if (R < 31500) return;
  // Far houses, hazy
  for (const [par, base, a, s] of [[0.45, 190, 0.35, 0.8], [0.7, 110, 0.5, 1]]) { const off = G.cam.x * (1 - par); c.globalAlpha = a * k * smooth(31300, 32300, G.cam.x); for (let i = Math.floor((L - off) / 120) - 1; i < (R - off) / 120 + 1; i++) { const x = i * 120 + hash(i + 31) * 50 + off, y = groundY(clamp(x, 31700, 40400)) - base + 90, h = (110 + hash(i + 9) * 190) * s, w = (32 + hash(i + 4) * 26) * s; c.fillStyle = par < 0.6 ? '#39407c' : '#434b88'; c.beginPath(); c.moveTo(x - w, y + 120); c.lineTo(x - w, y - h + w); c.arc(x, y - h + w, w, Math.PI, 0); c.lineTo(x + w, y + 120); c.fill(); const lit = cityGlow(x); for (let j = 0; j < 3; j++) if (hash(i * 3 + j) < lit) fillEll(c, x + (j - 1) * w * 0.5, y - h + w * 1.5 + j * 26, 4.5 * s, 6 * s, '#ffd98a'); } } c.globalAlpha = 1;
  for (const h of HOUSES) if (h.x > L - 110 && h.x < R + 110) drawHouse(c, h); if (Math.abs(STATUE.x - G.cam.x) < (R - L) / 2 + 160) drawStatue(c);
  drawMerCity(c, L, R);
}
const litCol = (dark, lit, k) => mix(dark, lit, clamp(k, 0, 1));
function drawHouse(c, h) {
  const y = groundY(h.x) + 16, k = CITY[h.g].k, A = litCol('#58608f', '#a29bc0', k), D = litCol('#454c7a', '#80789f', k), W = litCol('#252a52', '#ffdf92', k), T = litCol('#3f6f86', '#5fb3ac', k); c.save(); c.translate(h.x, y); c.scale(h.s, h.s);
  const win = (x, yy, r) => { fillEll(c, x, yy, r + 2.6, r + 2.6, D); fillEll(c, x, yy, r, r, W); line(c, x - r, yy, x + r, yy, D, 1.6); line(c, x, yy - r, x, yy + r, D, 1.6); }, door = (x, w, hh) => { c.fillStyle = D; c.beginPath(); c.moveTo(x - w - 4, 0); c.lineTo(x - w - 4, -hh); c.arc(x, -hh, w + 4, Math.PI, 0); c.lineTo(x + w + 4, 0); c.fill(); c.fillStyle = W; c.beginPath(); c.moveTo(x - w, 0); c.lineTo(x - w, -hh); c.arc(x, -hh, w, Math.PI, 0); c.lineTo(x + w, 0); c.fill(); };
  if (h.kind === 'dome') { c.fillStyle = A; c.beginPath(); c.moveTo(-62, 6); c.lineTo(-62, -44); c.bezierCurveTo(-58, -122, 58, -122, 62, -44); c.lineTo(62, 6); c.fill(); c.fillStyle = D; c.fillRect(-66, -50, 132, 8); fillEll(c, 0, -106, 9, 9, T); fillEll(c, -24, -84, 16, 8, 'rgba(255,255,255,.1)', -0.5); door(0, 14, 22); win(-38, -24, 8); win(38, -24, 8); win(0, -72, 9); } else if (h.kind === 'tower') { c.fillStyle = A; c.beginPath(); c.moveTo(-34, 6); c.lineTo(-27, -168); c.lineTo(27, -168); c.lineTo(34, 6); c.fill(); for (const yy of [-56, -114]) { c.fillStyle = D; c.fillRect(-34, yy, 68, 6); }
    c.fillStyle = T; c.beginPath(); c.moveTo(-40, -164); c.bezierCurveTo(-30, -214, -8, -222, 0, -246); c.bezierCurveTo(8, -222, 30, -214, 40, -164); c.fill(); for (const q of [-18, 0, 18]) { c.strokeStyle = litCol('#335a70', '#8fd6cd', k); c.lineWidth = 2.4; c.beginPath(); c.moveTo(q * 1.7, -166); c.quadraticCurveTo(q, -206, 0, -238); c.stroke(); } door(0, 10, 18); win(0, -82, 9); win(0, -138, 9); } else for (const [x, hh] of [[-34, 120], [0, 78], [34, 136]]) { c.fillStyle = A; c.fillRect(x - 9, -hh, 18, hh + 6); c.fillStyle = D; c.fillRect(x - 3, -hh, 3, hh); c.fillStyle = T; rrect(c, x - 14, -hh - 8, 28, 10, 3); c.fill(); rrect(c, x - 14, -4, 28, 10, 3); c.fill(); }
  // What a thousand years leave behind
  for (let i = 0; i < 4; i++) { const x = -50 + hash(h.j + i) * 100; c.strokeStyle = '#3f7f78'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, 4); c.quadraticCurveTo(x - 6, -16, x + Math.sin(G.t + x) * 5, -26 - hash(i + h.j) * 22); c.stroke(); } c.restore();
}
function drawStatue(c) {
  const { x, y } = STATUE, k = cityLit(), A = litCol('#6a72a0', '#c9bfd6', k), D = litCol('#525a88', '#a197b6', k); c.save(); c.translate(x, y + 14);
  rrect(c, -84, -34, 168, 40, 6); c.fillStyle = D; c.fill(); rrect(c, -68, -58, 136, 28, 5); c.fillStyle = A; c.fill();
  c.translate(0, -56); c.strokeStyle = D; c.lineCap = 'round'; c.lineWidth = 26; c.beginPath(); c.moveTo(-30, -14); c.quadraticCurveTo(-76, -6, -88, -34); c.stroke();
  c.fillStyle = A; blob(c, [[-40, 0], [-46, -62], [-32, -126], [0, -146], [32, -126], [46, -62], [40, 0]]); c.fill(); fillEll(c, 0, -58, 25, 44, D); fillEll(c, -24, -2, 20, 10, A); fillEll(c, 24, -2, 20, 10, A);
  c.strokeStyle = A; c.lineWidth = 18; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 30, -108); c.quadraticCurveTo(s * 64, -150, s * 24, -222); c.stroke(); }
  fillEll(c, -24, -184, 9, 9, D); fillEll(c, 24, -184, 9, 9, D); fillEll(c, 0, -164, 33, 28, A); fillEll(c, 0, -154, 18, 13, D); fillEll(c, 0, -161, 7, 5, '#39406c'); for (const s of [-1, 1]) { c.strokeStyle = '#39406c'; c.lineWidth = 3; c.beginPath(); c.arc(s * 15, -170, 5, Math.PI + 0.3, -0.3); c.stroke(); }
  if (S.flags.city) { c.globalAlpha = 0.6 + Math.sin(G.t * 2) * 0.15; c.drawImage(glow('#ffe2a0'), -90, -328, 180, 180); c.globalAlpha = 1; } fillEll(c, 0, -238, 26, 21, litCol('#7c84ae', '#ffe6a8', k)); fillEll(c, -8, -245, 8, 5, 'rgba(255,255,255,.5)', -0.4); c.restore();
}
function drawDeep(c, L, R) { // on the ground, behind the animals
  if (R < 29000) return;
  // An old submarine that never quite got here
  if (L < 30560 && R > 30150) { const x = 30350, y = groundY(x) - 30; c.save(); c.translate(x, y); c.rotate(0.5); rrect(c, -26, -74, 46, 34, 9); c.fillStyle = '#c98f35'; c.fill(); line(c, 4, -72, 4, -96, '#a8762b', 7); line(c, 4, -96, 20, -96, '#a8762b', 7); fillEll(c, 0, 0, 96, 46, '#dba544'); fillEll(c, 0, 16, 84, 28, '#bd8633'); for (const q of [-44, 0, 44]) { fillEll(c, q, -5, 16, 16, '#8f6a3a'); fillEll(c, q, -5, 11.5, 11.5, '#20345a'); fillEll(c, q - 4, -9, 3.4, 2.4, 'rgba(255,255,255,.5)'); } { const q = Math.sin(G.t * 0.6); if (q > -0.2) { fillEll(c, 0, -2, 7, 6, '#e6a9b8'); fillEll(c, -2, -3, 1.3, 1.5, '#231d1a'); fillEll(c, 3, -3, 1.3, 1.5, '#231d1a'); } } c.save(); c.translate(-100, 0); c.rotate(0.3); fillEll(c, 0, -13, 6, 15, '#8f6a3a'); fillEll(c, 0, 13, 6, 15, '#8f6a3a'); c.restore(); for (let i = 0; i < 6; i++) fillEll(c, -70 + i * 27, 38 - Math.abs(i - 2.5) * 5, 10, 6, '#4b8a7a'); c.restore(); }
  for (const g of GLOWS) if (g.x > L - 60 && g.x < R + 60) {
    c.save(); c.translate(g.x, g.y + 4); c.scale(g.s, g.s); const sw = Math.sin(G.t * 0.8 + g.i) * 4, D = mix(g.col, '#1f2550', 0.55); c.lineCap = 'round';
    if (g.k === 0) for (const [dx, h] of [[-13, 34], [0, 54], [14, 40]]) { c.strokeStyle = D; c.lineWidth = 6; c.beginPath(); c.moveTo(dx * 0.5, 0); c.quadraticCurveTo(dx, -h * 0.6, dx + sw, -h); c.stroke(); fillEll(c, dx + sw, -h, 8, 8, g.col); fillEll(c, dx + sw - 2, -h - 2, 2.6, 2.2, '#ffffff'); } else if (g.k === 1) for (const [dx, h, w] of [[-12, 26, 17], [11, 46, 23]]) { line(c, dx * 0.6, 0, dx, -h, D, 7); c.fillStyle = g.col; c.beginPath(); c.moveTo(dx - w, -h + 3); c.bezierCurveTo(dx - w, -h - w, dx + w, -h - w, dx + w, -h + 3); c.quadraticCurveTo(dx, -h - 3, dx - w, -h + 3); c.fill(); fillEll(c, dx - w * 0.3, -h - w * 0.36, 3, 2, 'rgba(255,255,255,.8)'); } else { for (let j = -4; j <= 4; j++) { c.strokeStyle = j % 2 ? g.col : D; c.lineWidth = 4; c.beginPath(); c.moveTo(j * 2, 0); c.quadraticCurveTo(j * 4, -20, j * 6.4 + sw, -36 + Math.abs(j) * 3); c.stroke(); } fillEll(c, 0, -2, 15, 8, D); } c.restore();
  }
  for (const h of CHIMNEYS) if (h.x > L - 60 && h.x < R + 60) { c.fillStyle = '#3b3a5e'; c.beginPath(); c.moveTo(h.x - 34, h.y + 8); c.lineTo(h.x - 15, h.y - 82); c.lineTo(h.x + 14, h.y - 86); c.lineTo(h.x + 36, h.y + 8); c.fill(); fillEll(c, h.x, h.y - 84, 15, 5, '#ff9d6b'); fillEll(c, h.x - 8, h.y - 40, 5, 12, 'rgba(255,255,255,.08)'); }
  for (const v of VASES) if (v.x > L - 60 && v.x < R + 60) { const on = v.m > 0; c.save(); c.translate(v.x, v.y + 4); if (!on) c.globalAlpha = 0.85; c.rotate(on ? Math.sin(G.t * 30) * (1 - v.m) * 0.06 : 0.1); c.fillStyle = '#b5714f'; c.beginPath(); c.moveTo(-9, 0); c.bezierCurveTo(-34, -20, -24, -44, -9, -50); c.lineTo(-11, -58); c.lineTo(11, -58); c.lineTo(9, -50); c.bezierCurveTo(24, -44, 34, -20, 9, 0); c.fill(); c.strokeStyle = '#f0d9a8'; c.lineWidth = 2.6; c.beginPath(); for (let i = 0; i < 9; i++) c.lineTo(-20 + i * 5, i % 2 ? -24 : -30); c.stroke(); if (on) { fillEll(c, 0, -59, 13, 5, '#8a5239'); fillEll(c, 0, -64, 4, 4, '#8a5239'); if (Math.sin(G.t * 1.7 + v.i) > 0.6) fillEll(c, 10, -44, 2.4, 2.4, '#fff4c4'); } else fillEll(c, 0, -58, 9, 3, '#3a2430'); c.restore(); }
  for (const l of CITY) if (l.x > L - 80 && l.x < R + 80) { const g = groundY(l.x), A = litCol('#59618f', '#c7a25c', l.k), k = Math.max(l.k, l.wet * 0.4); line(c, l.x, g + 4, l.x, l.y + 20, A, 8); fillEll(c, l.x, g + 2, 20, 7, A); rrect(c, l.x - 19, l.y - 22, 38, 42, 9); c.fillStyle = litCol('#2a305c', '#ffe6a0', k); c.fill(); c.strokeStyle = A; c.lineWidth = 5; c.stroke(); line(c, l.x, l.y - 20, l.x, l.y + 18, A, 3); c.fillStyle = A; c.beginPath(); c.moveTo(l.x - 27, l.y - 20); c.lineTo(l.x, l.y - 44); c.lineTo(l.x + 27, l.y - 20); c.fill(); fillEll(c, l.x, l.y - 46, 5, 5, A); if (!S.city.includes(l.i)) { const q = 0.5 + 0.5 * Math.sin(G.t * 2.4); c.globalAlpha = 0.35 + q * 0.5; drop(c, l.x, l.y - 68, 0.9, '#bfeef0'); c.globalAlpha = 1; } }
  drawMerThings(c, L, R);
}
// The mountain that hides the city, in front of everything
function drawSeaMount(c, L, R, T, B) {
  if (R < CAVERN.a - 60 || L > WARM + 60) return;
  const a = CAVERN.a, x0 = Math.max(a, Math.floor((L - 30) / 14) * 14), x1 = Math.min(WARM, R + 30), under = x => (x > CAVERN.b ? 4200 : cavernCeil(x)), n = sky.night * 0.5, top = x => -236 - 250 * smooth(a + 40, a + 760, x) * smooth(WARM - 10, WARM - 700, x) - Math.sin(x * 0.011) * 26 * smooth(a, a + 200, x), wob = y => Math.sin(y * 0.021) * 7 + Math.sin(y * 0.057 + 1) * 4;
  c.beginPath(); if (x0 === a) { const ya = Math.max(T - 60, top(a)), yb = Math.min(B + 60, cavernCeil(a)); for (let y = ya; y < yb; y += 26) c.lineTo(a - 8 + wob(y), y); c.lineTo(a - 2, cavernCeil(a) - 6); }
  for (let x = x0; x <= x1; x += 14) c.lineTo(x, under(x)); if (x1 === WARM) { c.lineTo(WARM, 4200); for (let y = Math.min(B + 60, 4200); y > top(WARM); y -= 26) c.lineTo(WARM + 6 + wob(y), y); } for (let x = x1; x >= x0; x -= 14) c.lineTo(x, top(x)); c.closePath();
  const g = c.createLinearGradient(0, -420, 0, 2300); g.addColorStop(0, mix('#8d8b86', '#2c3350', n)); g.addColorStop(0.16, mix('#75757c', '#262c48', n)); g.addColorStop(0.5, '#343a62'); g.addColorStop(1, '#241f4a'); c.fillStyle = g; c.fill(); c.save(); c.clip();
  for (let i = 0; i < 150; i++) { const x = a + 40 + hash(i) * 9200, y = -330 + hash(i + 40) * 2560; if (x > L - 90 && x < R + 90 && y > T - 60 && y < B + 60) fillEll(c, x, y, 30 + hash(i + 3) * 46, 16 + hash(i + 6) * 22, i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(10,10,40,.12)', hash(i) - 0.5); }
  if (T < 200) { c.strokeStyle = mix(leafy.grass, '#2f4a4a', n); c.lineWidth = 26; c.beginPath(); for (let x = Math.max(a - 10, L - 20); x <= x1; x += 14) c.lineTo(x, top(x)); c.stroke(); // somebody carved a sign into the cliff
    const x = a + 118, y = -132; c.globalAlpha = 0.8; c.strokeStyle = mix('#565661', '#1b2038', n); c.lineWidth = 5; c.lineCap = 'round'; ell(c, x, y, 24, 21); c.stroke(); for (const s of [-1, 1]) { ell(c, x + s * 20, y - 18, 7, 7); c.stroke(); fillEll(c, x + s * 9, y - 4, 2.6, 3.2, mix('#565661', '#1b2038', n)); } fillEll(c, x, y + 5, 5, 4, mix('#565661', '#1b2038', n)); line(c, x, y + 38, x, y + 72, mix('#565661', '#1b2038', n), 6); line(c, x, y + 74, x - 13, y + 60, mix('#565661', '#1b2038', n), 6); line(c, x, y + 74, x + 13, y + 60, mix('#565661', '#1b2038', n), 6); c.globalAlpha = 1; }
  c.restore();
  if (B < 1800) return; // the ceiling: hanging stone and little living stars
  c.strokeStyle = '#4b4a80'; c.lineWidth = 7; c.lineJoin = 'round'; c.beginPath(); for (let x = x0; x <= Math.min(x1, CAVERN.b + 80); x += 14) c.lineTo(x, cavernCeil(x)); c.stroke();
  for (let i = Math.max(0, Math.floor((L - a) / 74) - 1); i < (R - a) / 74; i++) { const x = a + 40 + i * 74 + hash(i) * 30, y = cavernCeil(x) - 3, h = 16 + hash(i + 5) * 58; if (x > CAVERN.b - 320) break; c.fillStyle = '#2b2858'; c.beginPath(); c.moveTo(x - 15, y); c.quadraticCurveTo(x - 3, y + h * 0.4, x, y + h); c.quadraticCurveTo(x + 4, y + h * 0.4, x + 16, y); c.fill(); const q = 0.5 + 0.5 * Math.sin(G.t * 1.6 + i * 1.9); for (let j = 0; j < 3; j++) { const yy = y + 16 + hash(i * 3 + j) * 70; line(c, x + 22 + j * 12, y, x + 22 + j * 12, yy, 'rgba(170,220,255,.16)', 1); fillEll(c, x + 22 + j * 12, yy, 2.2 + q, 2.2 + q, ['#a8f0ff', '#c9b8ff', '#9ff0d8'][j]); } }
}
function deepLights(lights, L, R, T, B) {
  if (R < 28900 || B < 420) return;
  const add = (x, y, r, a, col, g) => { if (x > L - r && x < R + r && y > T - r && y < B + r) lights.push([x, y, r, a, col, g]); };
  for (const g of GLOWS) add(g.x, g.y - 30 * g.s, 92 * g.s + 26, 0.75 - 0.25 * cityGlow(g.x) * (g.x > CAVERN.a), g.col, 0.34 - 0.2 * cityGlow(g.x) * (g.x > CAVERN.a));
  for (const h of CHIMNEYS) add(h.x, h.y - 90, 110, 0.7, '#ff9d6b', 0.35);
  for (const l of CITY) add(l.x, l.y, 90 + 250 * l.k, 0.5 + 0.4 * l.k, '#ffcf7a', 0.1 + 0.12 * l.k);
  for (const h of HOUSES) if (CITY[h.g].k > 0.05) add(h.x, groundY(h.x) - 70 * h.s, 140, 0.5 * CITY[h.g].k, '#ffcf7a', 0.05 * CITY[h.g].k);
  for (const h of HOUSES) if (CITY[h.g].k > 0.05 && h.kind !== 'column') for (const wy of h.kind === 'dome' ? [-72, -18] : [-138, -82, -14]) add(h.x, groundY(h.x) + 16 + wy * h.s, 40 * h.s, 0.75 * CITY[h.g].k, '#ffc766', 0.62 * CITY[h.g].k);
  for (const v of VASES) if (v.m > 0) add(v.x, v.y - 30, 60, 0.5, '#f0d9a8', 0.12);
  if (S.flags.city) add(STATUE.x, STATUE.y - 290, 330, 0.85, '#ffd98a', 0.34);
  if (B > 1800 && R > CAVERN.a) for (let i = Math.max(0, Math.floor((L - CAVERN.a) / 74) - 1); i < (R - CAVERN.a) / 74; i++) { const x = CAVERN.a + 74 + i * 74, y = cavernCeil(x); if (x < CAVERN.b - 320) add(x, y + 40, 86, 0.6, '#b8d8ff', 0.18); }
  add(FRIENDS.greta.x + 44, FRIENDS.greta.y - 62, 210, 0.95, '#ffe9a8', 0.5);
  add(30350, groundY(30350) - 40, 130, 0.6, '#ffd98a', 0.12); merLights(add);
}

// ---- Greta, who is only scary until she says hello
function drawGreta(c, p, t, talk, eye) {
  const b = Math.sin(t * 1.3) * 5, A = '#8a6fa8', D = '#6c5489'; c.save(); c.translate(0, b); c.lineCap = 'round';
  c.save(); c.translate(-50, 0); c.rotate(Math.sin(t * 2) * 0.2); c.fillStyle = D; c.beginPath(); c.moveTo(6, 0); c.quadraticCurveTo(-18, -28, -34, -22); c.quadraticCurveTo(-24, 0, -34, 22); c.quadraticCurveTo(-18, 26, 6, 0); c.fill(); c.restore();
  c.fillStyle = D; c.beginPath(); c.moveTo(-28, -32); c.quadraticCurveTo(-12, -62, 12, -42); c.lineTo(8, -28); c.fill(); fillEll(c, 0, 0, 54, 42, A); fillEll(c, 10, 18, 40, 22, '#cdb6dc'); for (let i = 0; i < 7; i++) fillEll(c, -36 + hash(i) * 44, -24 + hash(i + 3) * 30, 3, 2.6, 'rgba(255,255,255,.25)');
  c.save(); c.translate(-8, 12); c.rotate(0.5 + Math.sin(t * 2.4) * 0.25); fillEll(c, -12, 4, 15, 8, D); c.restore();
  const sx = 46 + Math.sin(t * 1.1) * 5, sy = -62 + Math.sin(t * 1.7) * 4; c.strokeStyle = D; c.lineWidth = 3.4; c.beginPath(); c.moveTo(12, -38); c.bezierCurveTo(14, -74, 38, -86, sx, sy - 8); c.stroke(); c.globalAlpha = 0.8; c.drawImage(glow('#ffe9a8'), sx - 34, sy - 34, 68, 68); c.globalAlpha = 1; fillEll(c, sx, sy, 8, 8, '#fff3c4');
  for (const x of [18, 40]) { fillEll(c, x, -12, 10.5, 11.5, '#fffaf0'); eye(x + 2, -11, 5); } c.strokeStyle = '#4f3a66'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(8, 12); c.quadraticCurveTo(30, 28, 50, 10); c.stroke(); c.fillStyle = '#fffaf0'; c.beginPath(); c.moveTo(17, 16.5); c.lineTo(20, 8); c.lineTo(24, 19); c.fill(); if (talk > 0) fillEll(c, 33, 21, 7, 4.4, '#7d3f5c'); fillEll(c, 4, 4, 6, 3.6, 'rgba(246,150,170,.5)'); c.restore();
}
