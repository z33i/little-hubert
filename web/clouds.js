'use strict';
// Above the river: the hot air balloon Bruno builds, its lost parts, and the Cloud Meadow.

const BPARTS = [
  { id: 'rope', name: 'Long rope', x: 5330, where: 'at the bottom of The Deep' },
  { id: 'basket', name: 'Picnic basket', x: 11072, where: 'on Blossom Bank' },
  { id: 'burner', name: 'Little stove', x: 13420, where: 'in the Sunken Garden' },
  { id: 'cloth', name: 'Patchwork cloth', x: 15062, where: 'at the Old Mill' },
];
const bpartY = p => groundY(p.x) - 18;
const building = () => S.active.bruno && S.quests.bruno === 3;

// ---- The land of clouds. All of it lies above y -1550.
const CLOUDZ = { id: 'clouds', name: 'Cloud Meadow', a: 3400, b: 9400 };
const SKYLINE = -1550;
const puffy = (x, y, w, o) => ({ x, y, w, type: 'cloud', sky: true, k: 0, hump: clamp(w * 0.04, 9, 24), ...o });
const CLOUDS = [
  puffy(7050, -1900, 1000), // Wolke's meadow
  puffy(6330, -1965, 240), puffy(6020, -2045, 220), puffy(5780, -1990, 150, { type: 'spring' }), puffy(5350, -2260, 560), puffy(4860, -2180, 260), puffy(4480, -2105, 380), puffy(4060, -2190, 280),
  puffy(7770, -1970, 220), puffy(8040, -2050, 210), puffy(8280, -2010, 150, { type: 'spring' }), puffy(8650, -2290, 520),
];
const TOP = puffy(7350, -2900, 620); CLOUDS.push(TOP); // the observatory, high above the meadow
const BOW = { x: 6345, y: -2262, w: 1490, type: 'rainbow', sky: true, x0: 5600, y0: -2262, x1: 7090, y1: -2906 };
const DOCK = { x: 7390, w: 210, y: -34, type: 'deck' };
function skyY(p, x) {
  if (p.type === 'pole') return poleY(x);
  if (p.type === 'cats') return catY(x);
  if (p.type === 'birds') return birdY(x);
  if (p.type === 'bridge') return bridgeY(x);
  if (p.type === 'rainbow') { const t = clamp((x - p.x0) / (p.x1 - p.x0), 0, 1); return lerp(p.y0, p.y1, t) - Math.sin(Math.PI * t) * 150; }
  return p.y - p.hump * Math.cos(clamp((x - p.x) / (p.w / 2), -1, 1) * Math.PI / 2) + p.k * (p.type === 'spring' ? 16 : 4);
}
const cloudTop = (x, high) => skyY(high ? TOP : CLOUDS.find(q => Math.abs(x - q.x) <= q.w / 2), x);
function hereZone() {
  if (otter.y < SKYLINE) return atPole() ? POLEZ : atCats() ? CATZ : atBirds() ? BIRDZ : inHome2() ? H2Z : CLOUDZ;
  const z = zoneAt(otter.x);
  if (z.id === 'trench' && otter.y < 900) return ZONES.find(q => q.id === 'stars'); // only the deep part counts
  if (z.id === 'grotto' && otter.y < -260) return ZONES.find(q => q.id === 'falls'); // that is the mountain, not the cave
  return z;
}
const placeOf = f => (f.pole ? POLEZ : f.cats ? CATZ : f.birds ? BIRDZ : f.sky ? CLOUDZ : zoneAt(f.x));

const PUFFS = [[7540, -2075], [5885, -2215], [5130, -2430], [4420, -2270], [8560, -2460]].map(([x, y], i) => ({ x, y, i, w: 0, k: 0 }));
const DEWS = [7210, 5230, 8800].map(x => ({ x, y: cloudTop(x) - 178 }));
const LAMBS = [[4030], [8480], [7150, true]].map(([x, high], i) => ({ i, x, y: cloudTop(x, high), hx: 6880 + i * 46, t: 0, ph: i * 2.1 }));
const LOST = [[4560, -2790], [5730, -2760], [6560, -3190], [8300, -2830], [9060, -2580]].map(([x, y], i) => ({ x, y, i }));
const lambing = () => S.active.wolke && S.quests.wolke === 1;
const stargazing = () => S.active.edda && !S.quests.edda;
FRIENDS.wolke = { name: 'Wolke', kind: 'Cloud sheep', x: 6790, y: cloudTop(6790), r: 110, pitch: 1.2, col: '#cfdaf2', sky: true };
FRIENDS.edda = { name: 'Edda', kind: 'Snowy owl', x: 7400, y: cloudTop(7400, true), r: 110, pitch: 0.95, col: '#f1ead8', sky: true };
for (const [type, x, high] of [['flower', 6990], ['flower', 7085], ['flower', 7300], ['flower', 5300], ['flower', 5430], ['flower', 8560], ['flower', 8700], ['flower', 4400], ['flower', 7235, true], ['flower', 7290, true], ['crystal', 4560], ['crystal', 4850], ['crystal', 8870], ['crystal', 6350], ['crystal', 7635, true]]) nodes.push({ type, x, y: cloudTop(x, high) - (type === 'crystal' ? 6 : 0), t: 0, ph: hash(x) * TAU, pop: 1 });

// ---- The balloon. y is the bottom of the basket.
const MOOR = 7430; // where it waits at the dock
const B = { x: MOOR, y: DOCK.y, vx: 0, vy: 0, k: null, heat: 0, run: 0, puff: 0, say: 0 };
const flying = () => otter.mode === 'fly';
const overRock = x => x > 8700 && x < 10540;
const hardY = x => Math.min(groundY(x), surfaceY(x) - 2, x > 8735 && x < 10485 ? ridgeY(x) : 1e9);
// The first thing under a point that can carry the basket
function restY(x, y) {
  let r = hardY(x);
  for (const p of livePlatforms()) if (p.type !== 'rainbow' && Math.abs(x - p.x) < p.w / 2 + 12) { const q = platY(p, x); if (q >= y - 10 && q < r) r = q; }
  return r;
}
function moveBalloon(dt) {
  const to = B.x + B.vx * dt, nx = clamp(to, 320, 30900);
  if (nx !== to || B.y - hardY(nx) > 46) B.vx = 0; else B.x = nx;
  const r = restY(B.x, B.y); B.y += B.vy * dt;
  if (B.vy >= 0 && B.y >= r) { B.y = r; B.vy = 0; }
  const h = hardY(B.x); if (B.y > h) B.y = Math.max(h, B.y - 420 * dt);
}
function updateFlight(dt, ix, iy, jump) {
  const o = otter; B.run = damp(B.run, iy < -0.5 ? 1 : 0, 0.6, dt); B.say -= dt;
  let want = ix * 310, lift = iy < 0 ? iy * (250 + 130 * B.run) : iy * 260;
  if (B.y < -1350) { // up here the wind always knows the way
    const off = B.x < 3500 ? 3500 - B.x : B.x > 9350 ? 9350 - B.x : 0;
    if (off) { want = Math.sign(off) * (200 + Math.min(420, Math.abs(off) * 0.2)); if (B.say < 0 && Math.abs(off) > 60) { B.say = 9; floatText(B.x, B.y - 120, 'The wind carries you to the meadow'); } }
    if (B.y < -3300 && lift < 60) lift = 60;
  }
  B.vx = damp(B.vx, want, 1.3, dt); B.vy = damp(B.vy, lift + Math.sin(G.t * 1.1) * 5, 1.9, dt); moveBalloon(dt);
  if (iy < -0.2) { B.heat = damp(B.heat, 1, 9, dt); B.puff -= dt; if (B.puff < 0) { B.puff = 0.42; sound.hiss(0.5, 480, 0.13); } }
  Object.assign(o, { x: B.x, y: B.y - 7, vx: 0, vy: 0, angle: 0, breath: 1, winded: 0, floating: 0, landedPlat: null });
  o.water = Math.min(1, o.water + dt * 0.25); // a small barrel hangs on the basket
  if (Math.abs(ix) > 0.1) o.face = ix > 0 ? 1 : -1;
  if (jump) leaveBalloon();
}
function boardBalloon() {
  stopPlay(); setMode('fly'); Object.assign(otter, { x: B.x, y: B.y - 7, vx: 0, vy: 0, water: 1, joy: 1 }); B.vx = B.vy = 0; B.heat = 1; S.flags.flew = true; sound.play('jump'); sound.hiss(0.7, 480, 0.16); resetChain();
}
function leaveBalloon() {
  const o = otter; if (overRock(B.x)) { sound.play('no'); floatText(B.x, B.y - 100, 'Not over the mountain'); return; }
  setMode('air'); Object.assign(o, { y: B.y - 12, vy: -300, vx: o.face * 130 + B.vx * 0.5, leapFrom: B.y, leapTop: B.y, fromWater: false, angle: o.face > 0 ? -0.3 : Math.PI + 0.3 }); resetChain(); sound.play('jump');
}
function moorBalloon() { Object.assign(B, { x: MOOR, y: DOCK.y, vx: 0, vy: 0 }); }
function updateBalloon(dt) {
  B.heat = damp(B.heat, 0, 2.6, dt);
  if (!S.perks.balloon) { B.k = 0; moorBalloon(); return; }
  if (B.k === null) B.k = 1; // it was built on an earlier day
  if (B.k < 1) { const was = B.k; B.k = Math.min(1, B.k + dt / 5); B.heat = 1; if (Math.floor(was * 10) !== Math.floor(B.k * 10)) sound.hiss(0.5, 480, 0.14); if (B.k === 1) { sound.play('chime'); burst('confetti', B.x, B.y - 220, 34, 220, 2, 6, CONFETTI); } return; }
  if (flying() || G.title || (B.x === MOOR && B.y === DOCK.y)) return;
  const up = B.y < SKYLINE, lost = up && restY(B.x, B.y) > SKYLINE, { w, h } = G.view, seen = Math.abs(B.x - G.cam.x) < w / 2 + 160 && B.y > G.cam.y - h / 2 - 60 && B.y - 350 < G.cam.y + h / 2;
  // Left alone it sinks onto whatever is below. Over nothing but air it drifts to the meadow.
  B.vx = damp(B.vx, lost ? clamp(7400 - B.x, -190, 190) : 0, 1.5, dt); B.vy = damp(B.vy, lost ? clamp(-2020 - B.y, -120, 120) : 90, 1.5, dt); moveBalloon(dt);
  if (!seen && (up ? otter.y > -900 : hypot(B.x - otter.x, B.y - otter.y) > 1700)) { moorBalloon(); if (!S.flags.balloonHome && !G.locked) { S.flags.balloonHome = true; UI.toast('The balloon knows the way', 'It has floated back to the dock at Beaver Bend.', 'heart'); } }
}

// ---- Things happening up there
let dewT = 0, gust = 0, slid = 0;
function springUp(p) {
  const o = otter; p.k = 1.6; o.y = p.y - 24; o.vy = -900; o.leapFrom = o.leapTop = o.y; o.fromWater = false; o.joy = 1; setMode('air'); sound.play('boing', 1.1); bus.emit('spring'); burst('dust', o.x, p.y, 8, 90, 0.9, 7, '#ffffff');
}
const gliding = iy => S.perks.glide && iy < -0.3 && otter.vy > 0;
function updateClouds(dt) {
  updateBalloon(dt); const o = otter, on = o.mode === 'land' ? o.landedPlat : null;
  for (const p of CLOUDS) p.k = damp(p.k, on === p ? 1 : 0, p.type === 'spring' ? 5 : 8, dt);
  for (const q of PUFFS) { q.k = damp(q.k, S.puffs.includes(q.i) ? 1 : Math.min(1, q.w) * 0.55, 2.5, dt); if (q.k > 0.95 && Math.abs(q.x - G.cam.x) < 900 && Math.abs(q.y - G.cam.y) < 700 && Math.random() < dt * 9) part('drop', q.x + rand(-34, 34), q.y + 22, 0, 60, 0.9, 2); }
  for (const l of LAMBS) l.t = S.lambs.includes(l.i) ? Math.min(1, l.t + dt / 4) : 0;
  if (G.title || o.y > SKYLINE + 200) return;
  dewT -= dt;
  for (const d of DEWS) {
    if (Math.abs(d.x - G.cam.x) < 900 && Math.random() < dt * 26) part('drop', d.x + rand(-40, 40), d.y + 24, 0, 120, 0.55, 2.2);
    if (o.mode === 'land' && Math.abs(d.x - o.x) < 52 && Math.abs(d.y + 178 - o.y) < 40) { if (o.water < 0.6 && dewT < 0) { dewT = 3; floatText(o.x, o.y - 84, 'Cheeks full again'); sound.play('pickup', 1.2); } o.water = Math.min(1, o.water + dt * 2.5); }
  }
  if (lambing()) for (const l of LAMBS) if (!S.lambs.includes(l.i) && hypot(l.x - o.x, (l.y - o.y) * 0.8) < 62) {
    S.lambs.push(l.i); sound.play('squeak'); o.joy = 2; burst('heart', l.x, l.y - 30, 6, 60, 1.4, 8, '#e88d8d'); floatText(l.x, l.y - 70, S.lambs.length < 3 ? `${S.lambs.length} of 3 lambs` : 'That was the last one'); bus.emit('lamb'); UI.dirty = true; saveGame();
  }
  if (stargazing()) for (const s of LOST) if (!S.stars.includes(s.i) && (hypot(s.x - o.x, s.y - o.y) < 70 || (flying() && hypot(s.x - B.x, s.y - B.y + 170) < 170))) {
    S.stars.push(s.i); sound.play('chime'); o.joy = 2; burst('spark', s.x, s.y, 26, 170, 1.6, 4, '#ffe9a8'); floatText(o.x, o.y - 100, `${S.stars.length} of 5 stars`, '#ffe9b0'); bus.emit('star'); UI.dirty = true; saveGame();
  }
}
function waterPuff(q) {
  q.w += 0.03; if (q.w < 1 || S.puffs.includes(q.i)) return;
  S.puffs.push(q.i); otter.joy = 2; sound.play('chime'); sound.pluck(sound.SCALE[S.puffs.length + 1] * 2, 0.2); burst('drop', q.x, q.y, 22, 190, 0.8, 3); burst('heart', q.x, q.y - 30, 3, 40, 1.3, 7, '#e88d8d'); bus.emit('puff'); UI.dirty = true;
  if (S.puffs.length < 5) floatText(q.x, q.y - 62, `${S.puffs.length} of 5 little clouds`);
  else { S.flags.rainbow = true; G.bow = 0; setTimeout(() => { sound.play('level'); UI.banner('A rainbow!', 'Strong enough to walk on'); }, 900); }
  saveGame();
}
function skyTargets(add) {
  if (otter.y > SKYLINE + 200) return;
  for (const q of PUFFS) if (!S.puffs.includes(q.i)) add(q.x, q.y, 44, () => waterPuff(q), false);
}
const skyAims = () => (otter.y > SKYLINE ? [] : PUFFS.filter(q => !S.puffs.includes(q.i)).map(q => [q.x, q.y]));
function touchBalloonParts(bx, by) {
  if (!building()) return;
  for (const p of BPARTS) if (!S.bparts.includes(p.id) && Math.abs(p.x - bx) < 48 && Math.abs(bpartY(p) - by) < 54) {
    S.bparts.push(p.id); sound.play('newfish'); otter.joy = 2; burst('spark', p.x, bpartY(p), 18, 110, 1.2, 4, '#ffe2a0'); bus.emit('bpart', { id: p.id });
    const left = BPARTS.filter(q => !S.bparts.includes(q.id)); if (left.length) UI.toast(`Found: ${p.name.toLowerCase()}`, `Still missing: ${left.map(q => `${q.name.toLowerCase()} ${q.where}`).join(', ')}.`, 'wood'); saveGame();
  }
}
// Falling a long way: capped, with wind in the ears
function longFall(dt) { const o = otter; if (o.vy > 620) { o.vy = Math.min(o.vy, 920); gust -= dt; if (gust < 0) { gust = 0.3; sound.hiss(0.4, 900, 0.07); } } }
function splashdown() {
  if (otter.fallTop > -1200) return; bus.emit('skydive'); for (const d of [-60, 0, 60]) splash(otter.x + d, 1); otter.joy = 2.5;
  if (!S.flags.dived) { S.flags.dived = true; UI.toast('From the clouds into the river', 'That must be a record, even for an otter.', 'heart'); }
}
function bowRide(dt) { // sliding down the rainbow
  const o = otter; if (slid === 0) sound.play('whee'); slid += Math.abs(o.vx) * dt; if (Math.random() < dt * 40) part('spark', o.x + 12, o.y - 4, rand(20, 90), -rand(10, 70), 0.9, 3.4, pick(SEVEN));
  if (slid > 700 && o.x < BOW.x0 + 160) { slid = -1e9; bus.emit('rainbow'); o.joy = 2; sound.play('chime'); }
}

// ---- Fish that never heard of water
function spawnSky(id) {
  const s = SPECIES[id]; if (!S.perks.balloon) return false;
  const x = rand(s.x[0], s.x[1]), y = rand(s.sky[0], s.sky[1]); if (Math.abs(x - G.cam.x) < G.view.w / 2 + 100 && Math.abs(y - G.cam.y) < G.view.h / 2 + 80) return true; // not in plain sight, try again
  for (let i = 0; i < s.school; i++) fishes.push({ sp: id, x: x + rand(-60, 60), y: y + rand(-40, 40), vx: rand(-30, 30), vy: 0, face: pick([-1, 1]), ph: rand(TAU), size: rand(0.82, 1.22), wt: 0, tx: x, ty: y, flee: 0, stam: 1.2, tired: 0, tilt: 0, air: false });
  return true;
}
function updateSkyFish(f, s, dt) {
  f.ph += dt * (5 + hypot(f.vx, f.vy) * 0.05); f.wt -= dt;
  if (f.wt < 0 || hypot(f.tx - f.x, f.ty - f.y) < 30) { f.wt = rand(3, 7); f.tx = clamp(f.x + rand(-420, 420), s.x[0], s.x[1]); f.ty = clamp(f.y + rand(-130, 130), s.sky[0], s.sky[1]); }
  let dx = f.tx - f.x, dy = f.ty - f.y, sp = s.speed; const ox = f.x - otter.x, oy = f.y - otter.y, od = hypot(ox, oy);
  if (od < s.shy && !(f.dizzy > 0) && f.tired <= 0) { f.stam -= dt; dx = ox; dy = oy; sp *= 2; if (f.stam < 0) { f.tired = 3; f.stam = 1.3; } } else f.tired -= dt;
  if (f.dizzy > 0) { f.dizzy -= dt; sp *= 0.1; }
  const l = hypot(dx, dy) || 1; f.vx = damp(f.vx, dx / l * sp, 1.8, dt); f.vy = damp(f.vy, dy / l * sp * 0.8, 1.8, dt);
  f.x = clamp(f.x + f.vx * dt, s.x[0] - 60, s.x[1] + 60); f.y = clamp(f.y + f.vy * dt, s.sky[0] - 60, s.sky[1] + 60);
  if (Math.abs(f.vx) > 6) f.face = f.vx > 0 ? 1 : -1; f.tilt = damp(f.tilt, clamp(f.vy / 160, -0.5, 0.5), 5, dt);
  if (s.comet && Math.random() < dt * 14 && Math.abs(f.x - G.cam.x) < 900) part('spark', f.x - f.face * 24, f.y, -f.vx * 0.2, rand(-8, 8), 1.4, 3, '#ffe9a8');
}

// ================================ Pictures
const SEVEN = ['#e2725b', '#ee9a55', '#f5d572', '#8cc08a', '#6fb3cf', '#8f8fd0', '#b58cc8'];
const cloudCols = () => { const n = sky.night; return { a: css(mixArr(mixArr('#ffffff', sky.hor, 0.12), '#95a0d2', n * 0.6)), b: css(mixArr(mixArr('#e4ecf8', sky.hor, 0.24), '#7c88bf', n * 0.65)), s: css(mixArr(mixArr('#bfd0ea', sky.hor, 0.26), '#5b669f', n * 0.7)) }; };

function drawPuff(c, x, y, s, col, shade) {
  c.fillStyle = shade; c.beginPath(); for (const [ox, oy, r] of [[-50, 14, 24], [-14, 16, 30], [26, 16, 28], [58, 14, 20]]) { c.moveTo(x + (ox + r) * s, y + oy * s); c.ellipse(x + ox * s, y + oy * s, r * s, r * 0.62 * s, 0, 0, TAU); } c.fill();
  c.fillStyle = col; c.beginPath(); for (const [ox, oy, r] of [[-58, 6, 24], [-26, -8, 34], [14, -14, 38], [48, 0, 28], [76, 8, 18]]) { c.moveTo(x + (ox + r) * s, y + oy * s); c.ellipse(x + ox * s, y + oy * s, r * s, r * 0.72 * s, 0, 0, TAU); } c.fill();
}
// One bank of the cloud sea
function cloudBank(c, L, w, par, y, step, r, seed, col, shade, fillTo) {
  const off = G.cam.x * par + G.t * 5 * par, i0 = Math.floor(off / step) - 2, i1 = Math.ceil((off + w) / step) + 2;
  if (fillTo) { c.fillStyle = col; c.fillRect(L, y, w, Math.max(0, fillTo - y)); } else { c.fillStyle = shade; c.beginPath(); for (let i = i0; i <= i1; i++) { const x = L + (i + 0.5) * step - off, q = r * (0.75 + hash(i + seed * 9) * 0.35); c.moveTo(x + step * 0.85, y + r * 0.45); c.ellipse(x, y + r * 0.45, step * 0.85, q, 0, 0, TAU); } c.fill(); }
  c.fillStyle = col; c.beginPath(); for (let i = i0; i <= i1; i++) { const h = hash(i * 3 + seed), x = L + i * step - off, yy = y + (h - 0.5) * r * 0.8; c.moveTo(x + step * 0.8, yy); c.ellipse(x, yy, step * 0.8, r * (0.65 + h * 0.5), 0, 0, TAU); } c.fill();
}
const MIDS = Array.from({ length: 62 }, (_, i) => ({ x: i * 510 + hash(i + 4) * 300, y: -700 - hash(i + 31) * 700, s: 0.8 + hash(i + 17) * 1.1, front: i % 4 === 1 }));
function drawHighBack(c, L, R, T, B2) {
  const w = R - L, k = cloudCols(), q = Math.max(0, -G.cam.y - 1900);
  if (T < -1500) { cloudBank(c, L, w, 0.2, -1768 - q * 0.8, 118, 50, 2.2, css(mixArr(sky.hor, mixArr('#e4ecf8', '#7c88bf', sky.night * 0.65), 0.45)), k.s, -1590); cloudBank(c, L, w, 0.42, -1716 - q * 0.66, 150, 56, 5.4, k.b, k.s, -1590); cloudBank(c, L, w, 0.7, -1656 - q * 0.4, 176, 58, 3.7, css(mixArr(mixArr('#f3f6fc', sky.hor, 0.14), '#8792c8', sky.night * 0.62)), k.s, -1590); }
  for (const m of MIDS) if (!m.front) midCloud(c, m, L, R, T, B2, k, 0.92);
  // Geese, always on their way somewhere
  const gx = 1000 + (G.t * 46) % 17000, gy = -1060 + Math.sin(G.t * 0.2) * 40;
  if (gx > L - 260 && gx < R + 260 && gy > T - 100 && gy < B2 + 100) for (let i = 0; i < 7; i++) { const n = Math.ceil(i / 2), x = gx - n * 38, y = gy + (i % 2 ? -1 : 1) * n * 20, f = Math.sin(G.t * 5 + i) * 9; c.lineCap = 'round'; line(c, x - 12, y, x + 9, y, '#6d6a74', 5); line(c, x + 9, y, x + 19, y - 3, '#4d4a55', 3); line(c, x - 2, y, x - 9, y - f, '#8b8792', 4); fillEll(c, x + 20, y - 3.4, 2.6, 2.2, '#4d4a55'); }
}
function midCloud(c, m, L, R, T, B2, k, a) {
  const x = m.x + Math.sin(G.t * 0.03 + m.x) * 60; if (x < L - 180 || x > R + 180 || m.y < T - 80 || m.y > B2 + 80) return;
  c.globalAlpha = a; drawPuff(c, x, m.y, m.s * 1.5, k.a, k.s); c.globalAlpha = 1;
}
function drawHighFront(c, L, R, T, B2) {
  const k = cloudCols(); for (const m of MIDS) if (m.front) midCloud(c, m, L, R, T, B2, k, 0.6);
  if (T < -1480 && B2 > -1720) { c.globalAlpha = 0.94; cloudBank(c, L, R - L, 1, -1600, 170, 54, 8.1, k.a, k.s); c.globalAlpha = 1; }
}

function drawCloudPlat(c, p, k) {
  const w = p.w / 2, n = Math.max(4, Math.round(p.w / 58)), d = clamp(26 + p.w * 0.09, 34, 92), spring = p.type === 'spring', nt = sky.night;
  const a = spring ? mix('#ffe0e8', '#a692c8', nt * 0.6) : k.a, b = spring ? mix('#ffc6d6', '#8f7fb8', nt * 0.6) : k.b, s = spring ? mix('#eda3bb', '#6f64a0', nt * 0.6) : k.s;
  c.save(); c.translate(p.x, 0); const top = x => skyY(p, p.x + x), env = i => Math.sqrt(Math.max(0.1, Math.sin(Math.PI * clamp((i + 0.4) / (n + 0.8), 0, 1))));
  c.fillStyle = s; c.beginPath(); for (let i = 0; i <= n; i++) { const x = (-w + i / n * p.w) * 0.9, r = d * (0.55 + hash(i + p.x) * 0.4) * env(i); c.moveTo(x + 46, p.y + 16 + r * 0.35); c.ellipse(x, p.y + 16 + r * 0.35, 46, r, 0, 0, TAU); } c.fill();
  c.fillStyle = b; c.beginPath(); for (let i = 0; i <= n; i++) { const x = (-w + i / n * p.w) * 0.96, r = 14 + hash(i * 3 + p.x) * 12 * env(i); c.moveTo(x + r * 1.3, top(x) + 3); c.ellipse(x, top(x) + 3, r * 1.3, r, 0, 0, TAU); } c.fill();
  c.fillStyle = a; c.beginPath(); for (let i = n; i >= 0; i--) { const x = (-w + i / n * p.w) * 0.97, r = (20 + env(i) * (10 + hash(i + p.x * 2) * 14)) * 0.82; c.moveTo(x + 36, p.y + 14); c.ellipse(x, p.y + 14, 36, r, 0, 0, TAU); } c.fill();
  c.beginPath(); c.moveTo(-w, p.y + 14); for (let x = -w; x <= w; x += 10) c.lineTo(x, top(x)); c.lineTo(w, p.y + 14); c.fill();
  if (spring) { c.strokeStyle = s; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 26; i++) { const q = i * 0.42, r = 2 + i * 0.72; c.lineTo(Math.cos(q) * r * 1.2, p.y + 14 + p.k * 8 + Math.sin(q) * r * 0.75); } c.stroke(); }
  c.restore();
}
function drawBow(c) {
  if (!S.flags.rainbow) return; G.bow = G.bow === undefined ? 1 : Math.min(1, G.bow + 0.006); c.lineWidth = 8; c.lineCap = 'butt'; c.lineJoin = 'round'; c.globalAlpha = 0.86;
  for (let j = 6; j >= 0; j--) { c.strokeStyle = SEVEN[j]; c.beginPath(); for (let x = BOW.x0 - 6; x <= BOW.x0 + (BOW.w + 12) * G.bow; x += 12) c.lineTo(x, skyY(BOW, x) + 4 + j * 7); c.stroke(); } c.globalAlpha = 1;
}
const CANDY = [[6705, 1], [7125, 0.8], [5110, 0.95], [5560, 0.7], [4590, 0.85], [8440, 0.9], [8755, 1.1], [7080, 0.7, true]];
function drawCandyTree(c, x, s, high, i) {
  const y = cloudTop(x, high), sw = Math.sin(G.t * 0.8 + i) * 2, n = sky.night * 0.45, col = [['#f6b9cf', '#fbd9e4'], ['#c9b4ee', '#e4d8fa'], ['#a4dcd8', '#d3f2ee']][i % 3];
  c.lineCap = 'round'; line(c, x, y + 4, x + sw * 0.5, y - 60 * s, mix('#c2949a', '#5c5680', n), 8 * s);
  for (const [dx, dy, r] of [[-22, -70, 23], [20, -72, 22], [0, -96, 27]]) fillEll(c, x + sw + dx * s, y + dy * s, r * s, r * 0.9 * s, mix(col[0], '#6a66a0', n)); for (const [dx, dy, r] of [[-26, -78, 11], [-5, -106, 13], [15, -80, 9]]) fillEll(c, x + sw + dx * s, y + dy * s, r * s, r * 0.75 * s, mix(col[1], '#8a86c0', n));
}
const HUT = 6620, TOWER = 7548;
function drawHut(c, k) { // Wolke lives here
  const x = HUT, y = cloudTop(x) + 4; fillEll(c, x - 34, y - 22, 34, 30, k.b); fillEll(c, x + 34, y - 22, 34, 30, k.b); c.fillStyle = k.a; c.beginPath(); c.moveTo(x - 56, y); c.bezierCurveTo(x - 62, y - 96, x + 62, y - 96, x + 56, y); c.fill(); for (const [dx, dy, r] of [[-38, -52, 17], [-14, -70, 19], [14, -71, 18], [38, -52, 17]]) fillEll(c, x + dx, y + dy, r, r * 0.8, k.a);
  c.fillStyle = '#b98a8f'; c.beginPath(); c.moveTo(x - 16, y); c.lineTo(x - 16, y - 24); c.arc(x, y - 24, 16, Math.PI, 0); c.lineTo(x + 16, y); c.fill(); c.fillStyle = '#e6c3b4'; c.beginPath(); c.moveTo(x - 12, y); c.lineTo(x - 12, y - 24); c.arc(x, y - 24, 12, Math.PI, 0); c.lineTo(x + 12, y); c.fill(); fillEll(c, x + 7, y - 16, 2, 2, '#8c5f5a'); fillEll(c, x + 33, y - 36, 8, 8, '#e6c3b4'); fillEll(c, x + 33, y - 36, 6, 6, sky.night > 0.3 ? '#ffdf9a' : '#a9dbe6');
}
function drawObservatory(c) {
  const n = sky.night * 0.45, wall = mix('#f0e6d2', '#8c88b4', n), dark = mix('#d8c9ac', '#6f6c9c', n), roof = mix('#5d86a8', '#3d4a80', n);
  c.save(); c.translate(TOWER, cloudTop(TOWER, true) + 6); c.save(); c.translate(-18, -134); c.rotate(0.62); rrect(c, -78, -10, 76, 20, 5); c.fillStyle = '#c99a4e'; c.fill(); rrect(c, -90, -13, 18, 26, 5); c.fillStyle = '#e9c06f'; c.fill(); fillEll(c, -90, 0, 4, 11, '#bfe6ef'); c.restore();
  c.fillStyle = wall; c.beginPath(); c.moveTo(-50, 0); c.lineTo(-44, -100); c.lineTo(44, -100); c.lineTo(50, 0); c.fill(); c.fillStyle = dark; c.beginPath(); c.moveTo(18, 0); c.lineTo(16, -100); c.lineTo(44, -100); c.lineTo(50, 0); c.fill();
  c.fillStyle = roof; c.beginPath(); c.arc(0, -102, 50, Math.PI, 0); c.fill(); c.fillStyle = mix('#7ea6c4', '#56659c', n); c.beginPath(); c.arc(-8, -106, 38, Math.PI * 1.02, Math.PI * 1.5); c.lineTo(-8, -112); c.fill(); rrect(c, -54, -108, 108, 10, 5); c.fillStyle = '#e9c06f'; c.fill();
  c.fillStyle = '#7d5d4a'; c.beginPath(); c.moveTo(-15, 0); c.lineTo(-15, -34); c.arc(0, -34, 15, Math.PI, 0); c.lineTo(15, 0); c.fill(); fillEll(c, 8, -24, 2, 2, '#e9c06f'); fillEll(c, 0, -74, 10, 10, '#c99a4e'); fillEll(c, 0, -74, 7.5, 7.5, sky.night > 0.3 ? '#ffdf9a' : '#a9dbe6'); c.restore();
}
function drawLittlePuff(c, q, k) { // thin and grey, then round and happy
  const s = 0.5 + q.k * 0.42, y = q.y + Math.sin(G.t * 1.1 + q.i) * 5, full = q.k > 0.9, dry = mix('#b9b7bd', '#6f7096', sky.night * 0.5); c.globalAlpha = 0.72 + q.k * 0.28;
  drawPuff(c, q.x - 6 * s, y, s, full ? k.a : mix('#d3d1d6', '#ffffff', q.k * 0.8), full ? mix('#a8c3ea', '#5b669f', sky.night * 0.6) : dry); c.globalAlpha = 1;
  c.lineCap = 'round'; c.strokeStyle = '#56526b'; c.lineWidth = 2; for (const e of [-9, 13]) { if (full) { c.beginPath(); c.arc(q.x + e, y, 3.4, Math.PI + 0.2, -0.2); c.stroke(); } else fillEll(c, q.x + e, y, 2.2, 2.6, '#56526b'); }
  c.beginPath(); if (full) c.arc(q.x + 2, y + 4, 4, 0.3, 2.8); else c.arc(q.x + 2, y + 12, 3.6, Math.PI + 0.4, -0.4); c.stroke(); if (full) for (const e of [-16, 20]) fillEll(c, q.x + e, y + 5, 3.6, 2.2, 'rgba(236,130,140,.5)');
}
function drawSheep(c, x, y, s, face, ph, talk = 0, blink = false) {
  const b = Math.sin(G.t * 2 + ph) * 1.2; c.save(); c.translate(x, y); c.scale(face * s, s); c.lineCap = 'round';
  for (const dx of [-14, -5, 8, 16]) line(c, dx, -14, dx, 0, '#6d6488', 5.4);
  const w = mix('#ffffff', '#b3bce6', sky.night * 0.5), sh = mix('#d6e0f4', '#8b95cc', sky.night * 0.5); for (const [dx, dy, r] of [[-20, -22, 13], [0, -18, 16], [17, -21, 13]]) fillEll(c, dx, dy + b, r, r * 0.9, sh);
  for (const [dx, dy, r] of [[-22, -30, 12], [-9, -39, 14], [7, -40, 14], [19, -31, 12], [0, -28, 17]]) fillEll(c, dx, dy + b, r, r * 0.92, w); fillEll(c, -33, -28 + b, 6, 5.4, w);
  c.save(); c.translate(27, -42 + b); c.rotate(Math.sin(G.t * 0.8 + ph) * 0.06); fillEll(c, -10, -1, 8, 3.8, '#85799f', -0.5); fillEll(c, 0, 0, 10, 11.5, '#8f83ab'); fillEll(c, 4, 5, 7, 6, '#a99dc4'); for (const [dx, dy, r] of [[-5, -11, 7], [3, -12, 6.6], [-1, -16, 6]]) fillEll(c, dx, dy, r, r * 0.85, w);
  if (blink) line(c, 1, -2, 6, -2, '#2c2740', 1.6); else { fillEll(c, 3.6, -2, 2, 2.5, '#2c2740'); fillEll(c, 4.3, -3, 0.8, 0.8, '#fff'); } c.strokeStyle = '#5c5278'; c.lineWidth = 1.5; c.beginPath(); c.arc(6, 5, 3 + Math.max(0, talk) * 1.4, 0.2, 2.4); c.stroke(); fillEll(c, 0.4, 3, 2.6, 1.6, 'rgba(240,140,160,.55)'); c.restore(); c.restore();
}
function drawEdda(c, t, talk, eye) { // facing right, feet at 0,0
  const b = Math.sin(t * 1.6) * 1.2, w = '#fbf6ea', sh = '#e2d8c4'; for (const x of [-9, 9]) { line(c, x, -8, x, -1, '#e0a13e', 4); line(c, x - 4, 0, x + 6, 0, '#e0a13e', 3.4); }
  c.fillStyle = sh; blob(c, [[-26, -14], [-30, -42], [-22, -70], [0, -78], [22, -70], [28, -42], [24, -14], [0, -4]]); c.fill(); c.fillStyle = w; blob(c, [[-18, -12], [-21, -38], [-14, -62], [4, -70], [22, -62], [26, -38], [20, -12], [3, -6]]); c.fill();
  for (let i = 0; i < 9; i++) line(c, -8 + (i % 3) * 11, -20 - Math.floor(i / 3) * 11, -4 + (i % 3) * 11, -17 - Math.floor(i / 3) * 11, '#b9ab93', 2);
  c.save(); c.translate(-23, -44); c.rotate(0.12 + Math.sin(t * 1.2) * 0.04 + Math.max(0, talk) * 0.3); fillEll(c, 0, 12, 9, 23, '#d3c7b0'); fillEll(c, -1, 8, 6, 14, '#e9dfcb'); c.restore();
  c.save(); c.translate(3, -76 + b); c.rotate(Math.sin(t * 0.5) * 0.07); fillEll(c, 0, 0, 25, 22, w); for (const [x, r] of [[-7, 12], [12, 11.5]]) { fillEll(c, x, 1, r, 13, sh); fillEll(c, x, 1, r - 2.4, 10.6, w); } fillEll(c, -6, 0, 6, 6.4, '#f2b84b'); fillEll(c, 12, 0, 6, 6.4, '#f2b84b'); eye(-5, 0, 3.6); eye(13, 0, 3.6);
  c.strokeStyle = '#7d5d4a'; c.lineWidth = 2; ell(c, -6, 0, 9.2, 10); c.stroke(); ell(c, 12, 0, 8.8, 10); c.stroke(); c.fillStyle = '#e0a13e'; c.beginPath(); c.moveTo(0, 5); c.lineTo(7, 5); c.lineTo(3.6, 13 + Math.max(0, talk) * 3); c.fill(); c.restore();
}
function drawStarShape(c, x, y, r, rot, col) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - 1.57 + rot, q = i % 2 ? r * 0.47 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); }
function drawLost(c, L, R) {
  if (!stargazing()) return;
  for (const s of LOST) if (!S.stars.includes(s.i) && s.x > L - 80 && s.x < R + 80) { const y = s.y + Math.sin(G.t * 1.3 + s.i) * 9, q = 0.5 + 0.5 * Math.sin(G.t * 3 + s.i), a = Math.sin(G.t + s.i) * 0.2; c.globalAlpha = 0.5 + q * 0.3; c.drawImage(glow('#ffe27a'), s.x - 70, y - 70, 140, 140); c.globalAlpha = 1; drawStarShape(c, s.x, y, 21, a, '#f6cf5c'); drawStarShape(c, s.x, y, 13, a, '#fff0b5'); for (const e of [-4, 4]) fillEll(c, s.x + e, y - 1, 1.5, 2, '#7d5d2a'); }
}
// Everything solid in the Cloud Meadow
function drawMeadow(c, L, R) {
  if (R < 3600 || L > 9300) return; const k = cloudCols(), on = (x, m) => x > L - m && x < R + m;
  drawBow(c); if (on(TOWER, 130)) drawObservatory(c); if (on(HUT, 90)) drawHut(c, k); CANDY.forEach(([x, s, high], i) => { if (on(x, 70)) drawCandyTree(c, x, s, high, i); });
  for (const p of CLOUDS) if (on(p.x, p.w / 2 + 80)) drawCloudPlat(c, p, k);
  for (const d of DEWS) if (on(d.x, 90)) drawPuff(c, d.x - 6, d.y + Math.sin(G.t + d.x) * 3, 0.78, mix('#c3d3ec', '#7480b4', sky.night * 0.6), mix('#8fa9d4', '#4c5890', sky.night * 0.6));
  for (const q of PUFFS) if (on(q.x, 90)) drawLittlePuff(c, q, k);
  for (const l of LAMBS) { const u = smooth(0, 1, l.t), hop = l.t === 0 || l.t >= 1 ? Math.max(0, Math.sin(G.t * 3 + l.ph)) * (l.t ? 5 : 2) : 0, x = lerp(l.x, l.hx + Math.sin(G.t * 0.4 + l.ph) * 10, u), y = lerp(l.y, cloudTop(l.hx), u) - Math.sin(Math.PI * u) * 220 - hop; if (on(x, 40)) drawSheep(c, x, y, 0.52, otter.x > x ? 1 : -1, l.ph); }
  drawLost(c, L, R);
}

// ---- The balloon itself
function balloonShape(c) { c.beginPath(); c.moveTo(-20, -120); c.bezierCurveTo(-50, -152, -104, -186, -104, -238); c.bezierCurveTo(-104, -302, -58, -338, 0, -338); c.bezierCurveTo(58, -338, 104, -302, 104, -238); c.bezierCurveTo(104, -186, 50, -152, 20, -120); c.closePath(); }
function drawBalloonBack(c) {
  if (!S.perks.balloon || !(B.k > 0)) return; c.save(); c.translate(B.x, B.y); c.rotate(clamp(-B.vx / 300, -1, 1) * 0.05); c.lineCap = 'round';
  c.save(); c.translate(0, -44); c.scale(0.3 + 0.7 * smooth(0, 1, B.k), 0.12 + 0.88 * smooth(0, 1, B.k)); c.translate(0, 44);
  for (const [a, b] of [[-29, -20], [29, 20], [-12, -9], [12, 9]]) line(c, a, -40, b, -116, '#8a6a4a', 1.8);
  balloonShape(c); c.fillStyle = '#e2725b'; c.fill(); c.save(); balloonShape(c); c.clip();
  for (const [rx, col] of [[82, '#fff0cf'], [58, '#4f9a94'], [34, '#fff0cf'], [13, '#f2b84b']]) fillEll(c, 0, -230, rx, 124, col);
  c.fillStyle = '#f2b84b'; c.fillRect(-110, -252, 220, 22); c.fillStyle = '#fff0cf'; for (let x = -100; x < 110; x += 22) { c.beginPath(); c.moveTo(x - 7, -233); c.lineTo(x, -248); c.lineTo(x + 7, -233); c.fill(); }
  for (const [x, y, r, col] of [[-58, -196, -0.2, '#78aacb'], [44, -290, 0.25, '#c98ba6']]) { c.save(); c.translate(x, y); c.rotate(r); rrect(c, -13, -12, 26, 24, 3); c.fillStyle = col; c.fill(); c.setLineDash([4, 3]); c.strokeStyle = '#fff6df'; c.lineWidth = 1.6; rrect(c, -10, -9, 20, 18, 2); c.stroke(); c.setLineDash([]); c.restore(); }
  fillEll(c, 66, -206, 62, 132, 'rgba(60,40,70,.10)', 0.25); fillEll(c, -52, -282, 22, 36, 'rgba(255,255,255,.28)', 0.6); if (B.heat > 0.03) { c.globalAlpha = B.heat * 0.55; c.drawImage(glow('#ffd27a'), -90, -230, 180, 180); c.globalAlpha = 1; } c.restore();
  c.fillStyle = '#b9523f'; c.beginPath(); c.moveTo(-20, -121); c.lineTo(20, -121); c.lineTo(17, -111); c.lineTo(-17, -111); c.fill(); c.restore();
  if (B.heat > 0.05) { const f = B.heat * (1 + Math.sin(G.t * 40) * 0.12); fillEll(c, 0, -108 - 14 * f, 6.5 * f, 19 * f, '#f59a3c'); fillEll(c, 0, -105 - 9 * f, 3.6 * f, 11 * f, '#ffe9a0'); }
  if (B.k >= 1) { rrect(c, -8, -103, 16, 10, 3); c.fillStyle = '#6f7c8c'; c.fill(); line(c, -27, -60, -8, -97, '#6f7c8c', 2); line(c, 27, -60, 8, -97, '#6f7c8c', 2); }
  rrect(c, -31, -42, 62, 14, 5); c.fillStyle = '#6f4a2c'; c.fill(); c.restore();
}
function drawBalloonFront(c) {
  if (!S.perks.balloon || !(B.k > 0)) return; c.save(); c.translate(B.x, B.y); c.rotate(clamp(-B.vx / 300, -1, 1) * 0.05); c.fillStyle = '#b98550'; c.beginPath(); c.moveTo(-33, -38); c.lineTo(33, -38); c.lineTo(28, -3); c.quadraticCurveTo(28, 0, 24, 0); c.lineTo(-24, 0); c.quadraticCurveTo(-28, 0, -28, -3); c.fill();
  c.lineWidth = 1.6; c.strokeStyle = 'rgba(90,55,30,.42)'; c.beginPath(); for (const y of [-28, -19, -10]) { c.moveTo(-31, y); c.lineTo(31, y); } for (let i = -5; i <= 5; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) { c.moveTo(i * 5.6, -37 + j * 9); c.lineTo(i * 5.4, -29 + j * 9); } c.stroke();
  rrect(c, -35, -43, 70, 8, 4); c.fillStyle = '#8f5f37'; c.fill(); rrect(c, -33, -42, 66, 3, 1.5); c.fillStyle = '#c99a63'; c.fill(); for (const x of [-38, 38]) { line(c, x * 0.88, -38, x, -26, '#8a6a4a', 1.6); fillEll(c, x, -18, 6, 9, '#d8c08f'); line(c, x - 4, -24, x + 4, -24, '#a98d58', 2); }
  icon.heart(c, 0, -19, 0.52, '#e2725b'); c.restore();
  if (B.x === MOOR && B.y === DOCK.y) { c.strokeStyle = '#8a6a4a'; c.lineWidth = 2; c.beginPath(); c.moveTo(B.x - 32, B.y - 34); c.quadraticCurveTo(B.x - 60, B.y - 6, 7318, B.y - 20); c.stroke(); line(c, 7316, B.y - 24, 7316, B.y, '#7d5d3e', 7); }
}
function drawDandelion(c) { // the umbrella from Wolke
  const k = otter.glide || 0; if (k < 0.04) return; const o = otter, x = o.x + o.face * 6 + Math.sin(G.t * 2) * 5, y = o.y - 122; c.save(); c.globalAlpha = Math.min(1, k); c.lineCap = 'round'; line(c, o.x + o.face * 12, o.y - 42, x, y, '#9ab07a', 3); c.translate(x, y);
  for (let i = 0; i <= 12; i++) { const a = Math.PI + i / 12 * Math.PI, r = 40 * k + (i % 2) * 4; line(c, 0, 0, Math.cos(a) * r, Math.sin(a) * r * 0.72 - 4, '#f2ecdc', 1.4); for (let j = -1; j < 2; j++) line(c, Math.cos(a) * r, Math.sin(a) * r * 0.72 - 4, Math.cos(a + j * 0.16) * (r + 9), Math.sin(a + j * 0.16) * (r + 9) * 0.72 - 4, '#ffffff', 1.5); } fillEll(c, 0, 0, 4, 3.4, '#a98d58'); c.restore();
}
const bpartIcon = {
  rope(c) { c.strokeStyle = '#c99a5e'; c.lineWidth = 5; for (const [y, r] of [[8, 17], [2, 15], [-4, 13]]) { ell(c, 0, y, r, 6.5); c.stroke(); } c.beginPath(); c.moveTo(12, 8); c.quadraticCurveTo(24, 16, 27, 7); c.stroke(); },
  basket(c) { c.strokeStyle = '#8f5f37'; c.lineWidth = 4; c.beginPath(); c.arc(0, -5, 15, Math.PI, 0); c.stroke(); c.fillStyle = '#b98550'; c.beginPath(); c.moveTo(-21, -6); c.lineTo(21, -6); c.lineTo(16, 16); c.lineTo(-16, 16); c.fill(); for (const y of [0, 6]) line(c, -18, y, 18, y, 'rgba(90,55,30,.45)', 1.6); rrect(c, -23, -9, 46, 6, 3); c.fillStyle = '#8f5f37'; c.fill(); },
  burner(c) { rrect(c, -13, -8, 26, 22, 4); c.fillStyle = '#5f6b7a'; c.fill(); rrect(c, -7, -2, 14, 9, 3); c.fillStyle = '#f2a13c'; c.fill(); fillEll(c, 0, 3, 3, 3, '#ffe9a0'); rrect(c, -5, -20, 10, 13, 2); c.fillStyle = '#7c8998'; c.fill(); for (const x of [-9, 9]) line(c, x, 14, x, 18, '#4a5462', 4); },
  cloth(c) { [['#e2725b', -20, -10], ['#fff0cf', 0, -12], ['#4f9a94', -20, 4], ['#f2b84b', 0, 2]].forEach(([col, x, y]) => { c.fillStyle = col; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 10, y - 4, x + 21, y); c.lineTo(x + 20, y + 15); c.quadraticCurveTo(x + 10, y + 11, x, y + 15); c.fill(); }); c.setLineDash([3, 3]); line(c, 0, -12, 0, 18, '#8a6a4a', 1.4); line(c, -19, 4, 20, 2, '#8a6a4a', 1.4); c.setLineDash([]); },
};
function drawBalloonParts(c, L, R) {
  if (!building()) return; c.lineCap = 'round';
  for (const p of BPARTS) if (!S.bparts.includes(p.id) && p.x > L - 60 && p.x < R + 60) { const y = bpartY(p), q = 0.5 + 0.5 * Math.sin(G.t * 3); c.globalAlpha = 0.45 + q * 0.3; c.drawImage(glow('#ffe2a0'), p.x - 52, y - 52, 104, 104); c.globalAlpha = 1; c.save(); c.translate(p.x, y + Math.sin(G.t * 2) * 2); bpartIcon[p.id](c); c.restore(); for (let i = 0; i < 4; i++) { const a = G.t * 0.9 + i * 1.57, s = 1.2 + Math.sin(G.t * 4 + i * 2); fillEll(c, p.x + Math.cos(a) * 33, y + Math.sin(a) * 25, s, s, '#fff4cf'); } }
}
// Edda's stars, once they hang where they belong
const OTTERSTARS = [[-112, -14], [-64, 8], [-20, 20], [26, 18], [56, 6], [86, 2], [98, -12], [84, -30], [70, -38], [60, -28], [50, -14], [10, -15], [-32, -9], [-50, -26], [-60, -6]]; // floating on its back, stone and all
function drawConstellation(c, L, w) {
  if (!S.flags.otterstars || sky.night < 0.15) return; const x0 = L + w * 0.64, y0 = -270, a = sky.night; c.strokeStyle = css('#cfd8ff', 0.3 * a); c.lineWidth = 1.2; c.beginPath(); OTTERSTARS.forEach(([x, y], i) => (i ? c.lineTo(x0 + x, y0 + y) : c.moveTo(x0 + x, y0 + y))); c.closePath(); c.fillStyle = css('#cfd8ff', 0.09 * a); c.fill(); c.stroke(); drawStarShape(c, x0 + 10, y0 - 32 - Math.max(0, Math.sin(G.t * 0.8)) * 7, 6.5, 0, css('#ffe9a8', 0.9 * a));
  OTTERSTARS.forEach(([x, y], i) => { const q = a * (0.75 + 0.25 * Math.sin(G.t * 2 + i)), r = i % 3 === 0 ? 2.8 : 1.9; c.globalAlpha = q * 0.5; c.drawImage(glow('#fff3c8'), x0 + x - 13, y0 + y - 13, 26, 26); c.globalAlpha = 1; fillEll(c, x0 + x, y0 + y, r, r, css('#fffbe6', q)); });
}
function skyLights(lights, T) {
  if (S.perks.balloon && B.heat > 0.05) lights.push([B.x, B.y - 130, 260, 0.75 * B.heat, '#ffcf7a', 0.16 * B.heat * sky.night]); if (flying()) lights.push([B.x, B.y - 200, 230, 0.4, '#ffe9b0', 0]);
  if (building()) for (const p of BPARTS) if (!S.bparts.includes(p.id)) lights.push([p.x, bpartY(p), 110, 0.8, '#ffd98a', 0.3]);
  if (T > -900) return; lights.push([TOWER, cloudTop(TOWER, true) - 70, 120, 0.8, '#ffd98a', 0.3 * sky.night], [HUT + 33, cloudTop(HUT) - 32, 100, 0.8, '#ffd98a', 0.3 * sky.night]); if (stargazing()) for (const s of LOST) if (!S.stars.includes(s.i)) lights.push([s.x, s.y, 150, 0.9, '#ffe27a', 0.35 * sky.night]);
}
function drawOtterAndBalloon(c) { drawBalloonBack(c); if (!flying()) drawBalloonFront(c); drawSleighAndOtter(c, () => { drawDandelion(c); drawJuni(c, false); drawOtter(c); }); if (flying()) drawBalloonFront(c); }
// The whole picture once the river is out of sight
function drawAloft(c, L, R, T, B2) {
  drawHighBack(c, L, R, T, B2); drawMeadow(c, L, R); drawPole(c, L, R, T, B2); drawCats(c, L, R, T, B2); drawBirds(c, L, R, T, B2); drawHome2(c, L, R, T, B2);
  for (const n of nodes) if (n.y < SKYLINE && n.x > L - 40 && n.x < R + 40) drawNode(c, n);
  for (const id in FRIENDS) if (FRIENDS[id].sky && Math.abs(friendPos(id).x - G.cam.x) < (R - L) / 2 + 120) drawFriend(c, id);
  for (const f of fishes) if (SPECIES[f.sp].sky && f.x > L - 60 && f.x < R + 60) { c.save(); c.translate(f.x, f.y); c.scale(f.face, 1); c.rotate(f.tilt); drawFish(c, f.sp, f.size, f.ph); c.restore(); if (f.dizzy > 0) drawDizzy(c, f); }
  drawOtterAndBalloon(c); drawJets(c); drawPlay(c); drawHighFront(c, L, R, T, B2); drawPoleFront(c, L, R, T, B2); drawLight(c); drawParticles(c); drawOverhead(c);
}
