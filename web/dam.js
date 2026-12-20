'use strict';
// The dam at Beaver Bend. Bruno plans it, Hubert tows, fetches and plugs. Behind it lies a quiet pond.

const DAM = { x: 7740, top: -46, a: 112, b: 214 }; // a to b: the little door, so nobody is shut out
const DAMTOP = { x: DAM.x, w: 150, y: DAM.top, type: 'dam' };
const damStage = () => S.quests.dam || 0; // 1 the frame stands, 2 it is filled but leaks, 3 done
const logging = () => S.active.dam && damStage() === 0;
const damSolid = () => damStage() >= 2;
const damHalf = y => lerp(74, 150, smooth(DAM.top, 400, y));
const inDoor = y => y > DAM.a + 10 && y < DAM.b - 10;
const damBlocks = (x, y) => damSolid() && y > DAM.top + 6 && Math.abs(x - DAM.x) < damHalf(y) + 14 && !inDoor(y);
const dam = { k: null, seen: null, tap: 0, drip: 0, wait: 0, wall: 0 };
const tow = { log: null };

// Three big logs, adrift. The first favour is to fetch them.
const LOGS = [5780, 6480, 8640].map((x, i) => ({ i, x, hx: x, y: 0, a: 0, set: 0, from: x }));
const LEAKS = [-18, 40, 86, 246, 304].map((y, i) => ({ i, y, x: DAM.x - damHalf(y) + 3 }));
const KITS = [7960, 8070].map((x, i) => ({ i, x, hx: x, y: 0, face: 1, slap: 2 + i * 3, wet: 0, joy: 0, ph: i * 2.6 }));

// Swimming against the dam leads to the door, all by itself
function damGuide(nx) {
  const o = otter; if (o.mode !== 'swim' || !damBlocks(nx, o.y) || Math.abs(input.x) < 0.2 || Math.abs(input.y) > 0.6) return;
  if (S.active.dam && dam.wait < 1.5 && LEAKS.some(l => !S.leaks.includes(l.i) && hypot(l.x - o.x, l.y - o.y) < 52)) { dam.wait += 1 / 60; return; } // pause at a leak, then swim on
  if (o.y < 30 && (dam.wall += 1 / 60) < 0.45) return; // time to leap on top instead
  o.vy = clamp((163 - o.y) * 5, -230, 230);
}
function damKeepOut(prevY, dt) {
  const o = otter; if (!damSolid() || !damBlocks(o.x, o.y)) return;
  if (inDoor(prevY)) { o.y = clamp(o.y, DAM.a + 11, DAM.b - 11); o.vy = 0; return; } // floor and ceiling of the door
  const s = o.x < DAM.x ? -1 : 1, edge = DAM.x + s * (damHalf(o.y) + 14.5); o.x += clamp(edge - o.x, -300 * dt, 300 * dt);
}
function dropLog(say) { const l = tow.log; if (!l) return; l.hx = l.x; tow.log = null; if (say) sound.play('pop', 0.6); }
function plugLeak(l) {
  if (S.leaks.includes(l.i)) return; S.leaks.push(l.i); sound.play('build'); otter.joy = 1.4; burst('dust', l.x - 6, l.y, 12, 70, 1, 6, '#8a6a4c'); burst('bubble', l.x - 10, l.y, 6, 60, 0.9, 3); floatText(l.x - 40, l.y - 30, S.leaks.length < 5 ? `${S.leaks.length} of 5 leaks` : 'Not a drop!'); bus.emit('leak'); UI.dirty = true; saveGame();
}
// What E can do here: [distance, action]
function damNear() {
  const o = otter;
  if (tow.log) return [100, { key: 'logoff', label: 'Let go of the log', act: () => dropLog(true) }];
  if (logging() && o.y < 90 && o.y > -120) for (const l of LOGS) if (!S.logs.includes(l.i) && Math.abs(l.x - o.x) < 84) return [Math.abs(l.x - o.x) * 0.6, { key: 'log' + l.i, label: 'Grab the log', act: () => { tow.log = l; sound.play('toc'); sound.play('pickup', 0.7); o.joy = 0.8; } }];
  if (damStage() === 2 && S.active.dam) { const l = LEAKS.filter(q => !S.leaks.includes(q.i)).sort((p, q) => hypot(p.x - o.x, p.y - o.y) - hypot(q.x - o.x, q.y - o.y))[0]; if (l) { const d = hypot(l.x - o.x, l.y - o.y); if (d < 72) return [d, { key: 'leak' + l.i, label: 'Plug the leak with mud', act: () => plugLeak(l) }]; } }
  return null;
}

function updateDam(dt) {
  const st = damStage(), o = otter; if (dam.k === null || G.title || st < dam.seen) { dam.k = st; dam.seen = st; }
  if (st > dam.seen) { dam.seen = st; G.look = { x: DAM.x - 40, y: -10, t: 4.2 }; dam.tap = 0.4; if (st === 3) setTimeout(() => { sound.play('level'); UI.banner('Beaver Pond', 'Built by an expert and an otter'); }, 2600); }
  if (G.look && (G.look.t -= dt) < 0) G.look = null;
  if (Math.abs(input.x) < 0.2) dam.wait = 0;
  if (Math.abs(o.x - DAM.x) > 130 || o.mode !== 'swim') dam.wall = 0;
  if (dam.k < st) { dam.k = Math.min(st, dam.k + dt / 3.2); dam.tap -= dt; if (dam.tap < 0) { dam.tap = 0.5; sound.play('build'); for (let i = 0; i < 5; i++) part('dust', DAM.x + rand(-110, 110), rand(-50, 30), rand(-40, 40), -rand(10, 50), 1, rand(5, 9), '#b79a78'); } }
  for (const l of LOGS) {
    if (S.logs.includes(l.i) || st > 0) { l.set = Math.min(1, l.set + dt / 1.3); continue; }
    l.set = 0;
    if (tow.log === l) {
      const d = l.x - o.x, s = d < 0 ? -1 : 1;
      if (!logging() || o.x < 60 || o.mode === 'fly' || Math.abs(d) > 420 || o.y < -420) dropLog(); else if (Math.abs(d) > 88) l.x = damp(l.x, o.x + s * 88, 9, dt); // the rope is taut
      if (tow.log && Math.abs(l.x - DAM.x) < 74) { l.from = l.x; tow.log = null; S.logs.push(l.i); sound.play('build'); splash(l.x, 0.8); o.joy = 1.6; floatText(DAM.x, -90, `${S.logs.length} of 3 logs`); bus.emit('damlog'); UI.dirty = true; saveGame(); }
    } else l.x = damp(l.x, l.hx + Math.sin(G.t * 0.3 + l.i * 2) * 16, 1.5, dt);
    const at = x => Math.min(surfaceY(x) + 3, groundY(x) - 11); l.y = at(l.x); l.a = damp(l.a, Math.atan2(at(l.x + 34) - at(l.x - 34), 68), 8, dt);
  }
  if (Math.abs(G.cam.x - DAM.x) > 1300 || G.cam.y < -900) return;
  // Water finds its way through
  if (st === 2 && dam.k > 1.8) for (const l of LEAKS) if (!S.leaks.includes(l.i)) {
    if (l.y < 0) { if (Math.random() < dt * 60) part('drop', l.x, l.y + rand(-3, 3), -rand(110, 210), -rand(10, 70), 0.8, rand(2, 3.4)); } else if (Math.random() < dt * 22) part('bubble', l.x - 4, l.y + rand(-4, 4), -rand(90, 190), rand(-14, 14), rand(0.5, 1.1), rand(2, 4.6));
    dam.drip -= dt; if (dam.drip < 0) { dam.drip = 0.5; if (Math.abs(o.x - DAM.x) < 500) sound.hiss(0.5, 2300, 0.035); }
  }
  if (!S.flags.dam) return;
  if (Math.random() < dt * 1.1) part('steam', DAM.x + 58, -124, rand(-4, 4), -rand(14, 24), 3, rand(5, 9), '#ffffff');
  for (const k of KITS) { // two small beavers with nothing to do all day
    const play = Math.abs(o.x - 8020) < 330 && o.mode === 'swim' && o.y < 90, want = play ? clamp(o.x + (k.i ? 74 : -74), 7905, 8130) : k.hx + Math.sin(G.t * 0.35 + k.ph) * 46, was = k.x;
    k.x += clamp((want - k.x) * 1.4, -95, 95) * dt; if (Math.abs(k.x - was) > 0.15) k.face = k.x > was ? 1 : -1; k.y = surfaceY(k.x); k.joy -= dt; k.wet = Math.max(0, k.wet - dt * 2); k.slap -= dt;
    if (k.slap < 0) { k.slap = rand(4, 9); for (let i = 0; i < 9; i++) part('drop', k.x - k.face * 24, -2, rand(-90, 90), -rand(60, 190), 0.6, 2.6); part('ring', k.x - k.face * 24, 0, 0, 0, 1, 26); if (Math.abs(k.x - o.x) < 520) sound.hiss(0.18, 900, 0.12); }
  }
}
function damTargets(add) {
  if (S.flags.dam) for (const k of KITS) add(k.x, k.y - 8, 24, () => { if (k.joy < -1 && (k.wet += 0.2) > 1.6) { k.wet = 0; k.joy = 1.8; sound.play('squeak'); burst('heart', k.x, k.y - 30, 3, 40, 1.2, 7, '#e88d8d'); bus.emit('kit'); } }, false);
}
// Driftwood collects above the dam, which saves a lot of swimming
function damCatch(n) {
  const stop = DAM.x + damHalf(0) + 28; if (!damSolid() || n.t > 0 || n.x < stop - 2 || n.x > stop + 170) return;
  const here = nodes.filter(m => m.type === 'wood' && m.t <= 0 && m.x >= stop - 2 && m.x <= stop + 170), k = here.filter(m => m.x < n.x || (m.x === n.x && m !== n && here.indexOf(m) < here.indexOf(n))).length;
  if (k >= 5 && Math.abs(G.cam.x - DAM.x) > 1500) n.x = DAM.x - 260; // the rest slips past while nobody looks
  else n.x = Math.max(n.x, stop + Math.min(k, 5) * 32);
}

// ================================ Pictures
function bigLog(c, len, r, n) { // lying down, centred
  rrect(c, -len / 2, -r, len, r * 2, r * 0.9); c.fillStyle = mix('#8a5f3f', '#2c3048', n); c.fill(); rrect(c, -len / 2 + 5, -r + 1.5, len - 16, r * 0.62, r * 0.3); c.fillStyle = mix('#a97c53', '#3f455f', n); c.fill();
  c.strokeStyle = mix('#6c4830', '#232740', n); c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i < len / 34; i++) { const x = -len / 2 + 16 + i * 32, y = r * (0.15 + hash(i + Math.round(len)) * 0.5); c.moveTo(x, y); c.lineTo(x + 15, y + 1); } c.stroke();
  fillEll(c, len / 2 - 5, 0, r * 0.62, r * 0.96, mix('#d9b184', '#5a5f76', n)); c.strokeStyle = mix('#a97c53', '#3f455f', n); c.lineWidth = 1.3; ell(c, len / 2 - 5, 0, r * 0.34, r * 0.55); c.stroke();
}
const STICKS = Array.from({ length: 150 }, (_, i) => { const y = DAM.top + 8 + hash(i * 3 + 1) * 440; return { y, x: (hash(i * 5 + 2) - 0.5) * 2.1 * damHalf(y), l: 24 + hash(i + 9) * 50, a: (hash(i * 7) - 0.5) * 0.75, w: 5 + hash(i + 4) * 5, k: Math.floor(hash(i * 11) * 5), cut: i % 4 === 0 }; });
const STICKCOL = ['#8a5f3f', '#a5764e', '#6f4a31', '#b98a5c', '#8c7550'];
function damShape(c) { // everything except the door
  const side = (s, y0, y1) => { for (let i = 0; i <= 8; i++) { const y = lerp(y0, y1, i / 8); c.lineTo(DAM.x + s * (damHalf(y) + Math.sin(y * 0.11 + s) * 4), y); } };
  c.beginPath(); c.moveTo(DAM.x - damHalf(DAM.top), DAM.top + 2); side(-1, DAM.top + 2, DAM.a); side(1, DAM.a, DAM.top + 2); c.closePath();
  c.moveTo(DAM.x - damHalf(DAM.b), DAM.b); side(-1, DAM.b, groundY(DAM.x - 142) + 4); for (let x = -130; x <= 135; x += 20) c.lineTo(DAM.x + x, groundY(DAM.x + x) + 8); side(1, groundY(DAM.x + 148) + 4, DAM.b); c.closePath();
}
function drawDam(c, L, R) {
  if (R < DAM.x - 300 || L > DAM.x + 460) { if (logging()) drawLogs(c); return; }
  const st = damStage(), n = sky.night * 0.45, k = dam.k || 0, gy = groundY(DAM.x), fill = smooth(1, 2, k), fin = smooth(2.15, 3, k); c.lineCap = 'round';
  if (st === 0 && S.active.dam) { // stakes, a string and a very good plan
    for (const x of [-112, 112]) line(c, DAM.x + x, groundY(DAM.x + x) + 6, DAM.x + x, -48, mix('#a5764e', '#3c4159', n), 6);
    c.strokeStyle = '#f2ecdc'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(DAM.x - 112, -40); c.quadraticCurveTo(DAM.x, -22, DAM.x + 112, -40); c.stroke(); for (let i = 1; i < 8; i++) { const u = i / 8, x = DAM.x - 112 + u * 224, y = -40 + 4 * u * (1 - u) * 9; c.fillStyle = ['#e2725b', '#f2b84b', '#4f9a94'][i % 3]; c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x + 6, y + 0.6); c.lineTo(x + Math.sin(G.t * 2 + i) * 2, y + 12); c.fill(); }
    c.save(); c.translate(DAM.x - 112, -72); c.rotate(-0.04); rrect(c, -30, -22, 60, 42, 4); c.fillStyle = '#4b7fa8'; c.fill(); c.strokeStyle = '#e9f3f7'; c.lineWidth = 2; c.beginPath(); c.moveTo(-18, 11); c.lineTo(-9, -9); c.lineTo(9, -9); c.lineTo(18, 11); c.closePath(); c.moveTo(-13, 1); c.lineTo(13, 1); c.moveTo(-24, 11); c.lineTo(24, 11); c.stroke(); c.restore();
  }
  // The frame: each log swings upright into its place
  const n0 = st > 0 ? 3 : S.logs.length; for (let i = 0; i < n0; i++) {
    const l = LOGS[st > 0 ? i : S.logs[i]], u = smooth(0, 1, l.set), px = DAM.x + [0, -66, 66][i], g = groundY(px), len = lerp(112, g + 52, u); c.save(); c.translate(lerp(l.from, px, u), lerp(0, (g - 30) / 2, u)); c.rotate(-Math.PI / 2 * u); bigLog(c, len, 12, n); c.restore();
  }
  if (st > 0) { const b = smooth(0, 1, k); for (const [y, a] of [[22, 0.02], [112, -0.01], [214, 0.02], [300, -0.02]]) { c.save(); c.translate(DAM.x, y); c.rotate(a); c.globalAlpha = b; bigLog(c, (damHalf(y) * 2 + 10) * b + 30, 9, n); c.restore(); } c.globalAlpha = 1; }
  if (fill > 0) {
    const from = lerp(gy + 60, DAM.top - 20, fill); c.save(); c.beginPath(); c.rect(DAM.x - 220, from, 440, 700); c.clip();
    c.fillStyle = css(mixArr('#2a3a40', '#141c34', sky.night * 0.5), 0.9); c.beginPath(); c.moveTo(DAM.x - damHalf(DAM.a) + 5, DAM.a); c.lineTo(DAM.x + damHalf(DAM.a) - 5, DAM.a); c.lineTo(DAM.x + damHalf(DAM.b) - 7, DAM.b); c.lineTo(DAM.x - damHalf(DAM.b) + 7, DAM.b); c.fill(); // the dim inside of the door
    c.globalAlpha = 0.5; c.drawImage(glow('#ffd98a'), DAM.x - 95, DAM.a - 62, 190, 190); c.globalAlpha = 1; line(c, DAM.x, DAM.a, DAM.x, DAM.a + 16, '#3a2c22', 2); rrect(c, DAM.x - 6, DAM.a + 16, 12, 16, 4); c.fillStyle = '#ffe2a0'; c.fill(); line(c, DAM.x - 7, DAM.a + 16, DAM.x + 7, DAM.a + 16, '#3a2c22', 3);
    c.save(); damShape(c); c.fillStyle = mix('#6d5440', '#262a42', n); c.fill(); c.clip();
    for (const s of STICKS) { const dx = Math.cos(s.a) * s.l / 2, dy = Math.sin(s.a) * s.l / 2, x = DAM.x + s.x; line(c, x - dx, s.y - dy, x + dx, s.y + dy, mix(STICKCOL[s.k], '#343a56', n), s.w); line(c, x - dx, s.y - dy - s.w * 0.22, x + dx * 0.7, s.y + dy * 0.7 - s.w * 0.22, 'rgba(255,236,200,.16)', s.w * 0.3); if (s.cut) { fillEll(c, x + dx, s.y + dy, s.w * 0.62, s.w * 0.7, mix('#dcb98c', '#5a5f76', n)); } }
    for (let i = 0; i < 26; i++) { const y = 30 + hash(i + 60) * 390; fillEll(c, DAM.x + (hash(i + 20) - 0.5) * 2 * damHalf(y), y, 8 + hash(i) * 9, 6 + hash(i + 3) * 6, mix(i % 2 ? '#a9a598' : '#8f948f', '#3b4560', n), hash(i) * 2); }
    const g = c.createLinearGradient(0, 0, 0, 440); g.addColorStop(0, css(sky.wt, 0.16)); g.addColorStop(1, css(sky.wd, 0.5)); c.fillStyle = g; c.fillRect(DAM.x - 190, 0, 380, 520); c.restore();
    for (const y of [DAM.a - 4, DAM.b + 4]) { c.save(); c.translate(DAM.x, y); bigLog(c, damHalf(y) * 2 + 14, 9, n); c.restore(); }
    for (let i = 0; i < 13; i++) { const x = DAM.x - 162 + i * 27, g = groundY(x); fillEll(c, x, g + 3, 17 + hash(i + 5) * 9, 12 + hash(i + 8) * 7, mix(i % 2 ? '#7d8682' : '#6d7775', '#2a3350', n), hash(i) - 0.5); fillEll(c, x - 4, g - 3, 8, 4, 'rgba(220,235,225,.14)'); } // boulders at the foot
    // Grass on top
    c.strokeStyle = mix(leafy.grass, '#2f4a4a', n); c.lineWidth = 9; c.beginPath(); for (let x = -72; x <= 72; x += 8) c.lineTo(DAM.x + x, DAM.top + 5 + Math.sin(x * 0.2) * 1.2); c.stroke(); c.lineWidth = 2.3; c.strokeStyle = mix(leafy.blade, '#3d5c52', n); c.beginPath(); for (let x = -74; x <= 74; x += 7) { const s = Math.sin(G.t * 1.4 + x) * 2; c.moveTo(DAM.x + x, DAM.top + 3); c.lineTo(DAM.x + x + s + (hash(x + 90) - 0.5) * 6, DAM.top - 6 - hash(x + 99) * 7); } c.stroke();
    c.restore();
  }
  if (fin > 0) drawLodge(c, fin, n);
  if (st === 2 && k > 1.8) for (const l of LEAKS) {
    if (S.leaks.includes(l.i)) continue; fillEll(c, l.x + 3, l.y, 7, 9, '#2b221d'); c.strokeStyle = 'rgba(226,246,250,.75)'; c.lineWidth = 3; for (let i = -1; i < 2; i++) { c.beginPath(); for (let j = 0; j < 7; j++) { const u = j * 9; c.lineTo(l.x - u, l.y + i * (2 + j * 1.5) + Math.sin(G.t * 14 - j * 0.9 + i) * 1.6 + (l.y < 0 ? j * j * 0.75 : 0)); } c.stroke(); }
    const q = 0.5 + 0.5 * Math.sin(G.t * 4 + l.i); c.globalAlpha = 0.25 + q * 0.3; ell(c, l.x, l.y, 17 + q * 4, 17 + q * 4); c.strokeStyle = '#fff2c8'; c.lineWidth = 2; c.stroke(); c.globalAlpha = 1;
  }
  for (const l of LEAKS) if (st >= 2 && (st > 2 || S.leaks.includes(l.i))) { fillEll(c, l.x + 5, l.y, 10, 11, mix('#85674b', '#333750', n)); fillEll(c, l.x + 3, l.y - 3, 4, 3, 'rgba(255,236,200,.22)'); }
  if (logging()) drawLogs(c);
  if (S.flags.dam && k >= 3) { for (const q of KITS) drawKit(c, q, n); if (sky.night < 0.5) for (let i = 0; i < 3; i++) { const t = G.t * 0.7 + i * 2.1, x = 7990 + Math.sin(t) * 110 + Math.sin(t * 2.7) * 22, y = -62 + Math.sin(t * 1.9 + i) * 24, f = Math.sin(G.t * 46 + i); c.globalAlpha = 0.6; for (const s of [-1, 1]) { fillEll(c, x - 2, y - 4, 2.2, 8 + f * 2, '#e6f6f8', s * 0.7); fillEll(c, x + 3, y - 4, 2, 7 - f * 2, '#e6f6f8', s * 0.5); } c.globalAlpha = 1; line(c, x - 11, y, x + 6, y, ['#3f8fb0', '#4fa27c', '#b0607c'][i], 2.6); fillEll(c, x + 7, y, 2.6, 2.6, '#2a3a44'); } }
}
function drawLodge(c, k, n) { // cosy, dry and only slightly crooked
  c.save(); c.translate(DAM.x + 30, DAM.top + 4); c.scale(k, k); rrect(c, 20, -84, 13, 32, 3); c.fillStyle = mix('#a59c8e', '#454d68', n); c.fill(); rrect(c, 17, -87, 19, 7, 3); c.fillStyle = mix('#8c8375', '#3a4260', n); c.fill();
  const dome = () => { c.beginPath(); c.moveTo(-46, 2); c.bezierCurveTo(-48, -44, -26, -70, 0, -70); c.bezierCurveTo(26, -70, 48, -44, 46, 2); c.closePath(); }; dome(); c.fillStyle = mix('#7a5c43', '#2b2f48', n); c.fill(); c.save(); dome(); c.clip();
  for (let i = 0; i < 34; i++) { const x = (hash(i + 2) - 0.5) * 96, y = -hash(i + 40) * 70, a = (x / 46) * 0.9 + (hash(i) - 0.5) * 0.5, l = 18 + hash(i + 7) * 16; line(c, x - Math.cos(a) * l / 2, y - Math.sin(a) * l / 2, x + Math.cos(a) * l / 2, y + Math.sin(a) * l / 2, mix(STICKCOL[i % 5], '#343a56', n), 5); } c.restore();
  const door = (r, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(-18 - r, 2); c.lineTo(-18 - r, -18); c.arc(-18, -18, r, Math.PI, 0); c.lineTo(-18 + r, 2); c.fill(); }; door(14, mix('#d3a877', '#565a70', n)); door(10.5, mix('#5a3d2a', '#1f2238', n)); fillEll(c, -12, -11, 1.7, 1.7, '#f2c35a');
  fillEll(c, 18, -27, 12, 12, mix('#d3a877', '#565a70', n)); fillEll(c, 18, -27, 9, 9, sky.night > 0.3 ? '#ffdf9a' : '#bfe3e6'); line(c, 18, -36, 18, -18, mix('#a5764e', '#3c4159', n), 2); line(c, 9, -27, 27, -27, mix('#a5764e', '#3c4159', n), 2);
  line(c, -58, 4, -58, -58, mix('#a5764e', '#3c4159', n), 4); const f = Math.sin(G.t * 3) * 3; c.fillStyle = '#e2725b'; c.beginPath(); c.moveTo(-57, -58); c.quadraticCurveTo(-72, -60 + f, -86, -54 + f); c.lineTo(-84, -38 + f); c.quadraticCurveTo(-72, -42 + f, -57, -40); c.fill(); icon.heart(c, -71, -49 + f * 0.6, 0.36, '#fff0cf'); c.restore();
}
function drawLogs(c) {
  const n = sky.night * 0.45; c.lineCap = 'round';
  for (const l of LOGS) {
    if (S.logs.includes(l.i) || Math.abs(l.x - G.cam.x) > G.view.w / 2 + 160) continue;
    if (tow.log !== l) { const q = 0.5 + 0.5 * Math.sin(G.t * 3 + l.i); c.globalAlpha = 0.3 + q * 0.25; c.drawImage(glow('#ffe2a0'), l.x - 92, l.y - 46, 184, 92); c.globalAlpha = 1; }
    c.save(); c.translate(l.x, l.y + Math.sin(G.t * 1.3 + l.i) * 1.5); c.rotate(l.a); bigLog(c, 118, 13, n); line(c, -34, -13, -34, 13, '#e8d9b8', 4); line(c, 34, -13, 34, 13, '#e8d9b8', 4); line(c, 8, -12, 14, -25, mix('#8a5f3f', '#2c3048', n), 5); fillEll(c, 18, -27, 6, 3.6, mix('#86ad5c', '#35524e', n), -0.5); c.restore();
    if (tow.log === l) { const s = l.x < otter.x ? 1 : -1, ax = l.x + s * 36, ay = l.y - 8, slack = Math.max(0, 90 - Math.abs(l.x - otter.x)) * 0.5; c.strokeStyle = '#e8d9b8'; c.lineWidth = 3; c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo((ax + otter.mx) / 2, (ay + otter.my) / 2 + 6 + slack, otter.mx, otter.my + 3); c.stroke(); }
  }
}
function drawKit(c, k, n) {
  const b = Math.sin(G.t * 2.4 + k.ph) * 1.5, body = mix(k.i ? '#9a6a45' : '#875a3a', '#3a3a52', n), light = mix('#d3aa7d', '#6a6c84', n); c.save(); c.translate(k.x, k.y + b - 2); c.scale(k.face, 1);
  c.save(); c.translate(-17, 2); c.rotate(k.slap < 0.35 ? -0.8 : Math.sin(G.t * 3 + k.ph) * 0.12); fillEll(c, -9, 0, 12, 5, mix('#5a3d2a', '#262a42', n)); c.restore();
  fillEll(c, -3, 1, 18, 9, body); fillEll(c, 13, -9, 11.5, 10.5, body); fillEll(c, 6, -18, 3.2, 3.2, body); fillEll(c, 18, -18, 3.2, 3.2, body); fillEll(c, 18, -6, 7, 5, light); fillEll(c, 22, -9, 2.6, 2, '#32241d'); c.fillStyle = '#fff8e6'; c.fillRect(18, -2.6, 3.6, 4);
  if (k.joy > 0) { c.strokeStyle = '#2a211c'; c.lineWidth = 1.6; c.beginPath(); c.arc(13, -11, 2.2, Math.PI, 0); c.stroke(); } else { fillEll(c, 13, -11.6, 1.8, 2.1, '#2a211c'); fillEll(c, 13.6, -12.4, 0.7, 0.7, '#fff'); } fillEll(c, 9, -6.6, 2.4, 1.5, 'rgba(226,120,100,.4)'); c.restore();
  c.lineCap = 'round'; line(c, k.x - 22, k.y + 4, k.x + 24, k.y + 4, 'rgba(243,255,250,.5)', 2);
}
