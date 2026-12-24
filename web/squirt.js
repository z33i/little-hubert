'use strict';
// Squirting water, and everything along the river that reacts to getting wet.

const jets = [];
const squirt = { on: false, aim: 0, n: 0, acc: 0, shot: 0, empty: 0 };
const cheekSize = () => (S.perks.cheeks ? 5 : 2.6); // seconds of water on land; in the river it never runs out
otter.water = 1;

// Trees carry cherries. A bit of water knocks them down.
const TREES = [
  [2290, 0.9, 1], [2100, 0.62, 2], [4110, 1, 3], [3942, 0.55, 4], [7185, 0.85, 5],
  [10862, 0.85, 10], [10955, 1.12, 10], [11085, 0.78, 10], [11905, 0.8, 10], [12035, 1.05, 10], [15125, 0.8, 1],
];
const fruits = [];
TREES.forEach(([x, s], i) => [[-38, -92], [2, -108], [34, -96]].forEach(([dx, dy], j) => fruits.push({ hx: x + dx * s, hy: groundY(x) + 3 + dy * s, x: x + dx * s, y: groundY(x) + 3 + dy * s, vx: 0, vy: 0, wet: 0, state: 'hang', t: 0, ph: i * 3 + j })));

// Thirsty flowers: dry until somebody waters them
const buds = [1010, 2180, 2248, 4035, 4080, 7120, 10885, 11045, 11955, 12010, 14975, 15095, 17975, 22282, 28490, 28660].map((x, i) => ({ x, y: x === 1010 ? -28 : groundY(x), w: 0, open: 0, t: 0, i }));

// Crystals that ring
const crystals = [[9215, 523.3], [9400, 587.3], [9590, 659.3], [10020, 784], [10210, 880]].map(([x, f], i) => ({ x, y: grottoCeil(x) + 24, f, lit: 0, cd: 0, i }));
const litCrystals = () => crystals.filter(k => k.lit > 0).length;

const MILL = { x: 14692, y: -66, r: 80, a: 0, spin: 0, fast: false };
const LAMP = { x: 18185, y: -302, r: 40, dirt: [1, 1, 1, 1] };
const wet = {}; // how soaked each neighbour is

const SOAK = {
  hector: ['I shall pretend that was rain.', 'A heron is never wet. Merely shiny.'], pip: ['AGAIN! AGAIN!', 'Best! Shower! Ever!'],
  mabel: ['Oh! Straight off my back, dear.', 'Refreshing. Behind the wing too, please.'], tobias: ['Hm? Is it spring already?', 'I felt that. I think.'],
  bruno: ['Ha! Good pressure.', 'Solid stream. Well built.'], luma: ['Eek! Upside-down rain!', 'That tickles my ears!'],
  hazel: ['Careful, I will sprout!', 'My spikes feel lovely.'], millie: ['Squeak! Not the flour!', 'I needed that, honestly.'], clement: ['Aye, a fine bit of spray!', 'Smells like home.'],
  nori: ['Hey! Splash fight!', 'Right in the whiskers!'], ollie: ['I was already wet, but thank you.', 'Arm five loved that.'], percy: ['Brrr! More!', 'Now I will freeze. Wonderful!'], wilma: ['Ooooh, that tickles.', 'Was that rain? How sweet.'],
  greta: ['Bubbles! They tickle my lamp.', 'Hihi. Again!'],
  wolke: ['Careful, I puff up when I am wet!', 'Mmh. Now I am twice the sheep.'], edda: ['My notes! Oh well. They were about rain.', 'Remarkable pressure. Do it again, for science.'],
};

// ---- Aiming and spraying
const turn = (a, b, k) => { let d = b - a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return a + d * k; };
const isUnder = () => otter.mode === 'swim' && otter.y > surfaceY(otter.x) + 26;
function headAngle(o = otter) { // in water the head turns towards the jet
  return squirt.on && o.mode !== 'land' ? turn(o.angle, squirt.aim, 0.55) : o.angle;
}
function mouthSpot() {
  const o = otter;
  if (o.mode === 'land' || o.mode === 'fly') return [o.x + o.face * 20, o.y - 53];
  if (o.floating > 0.5) return [o.x - o.face * 47, surfaceY(o.x) - 17];
  const h = headAngle(); return [o.x + Math.cos(o.angle) * 24 + Math.cos(h) * 16, o.y + Math.sin(o.angle) * 24 + Math.sin(h) * 16];
}
// A little help: the jet finds something thirsty in front, or something hanging above
const jetSpeed = () => (S.perks.cheeks ? 770 : 690) * (buffed('wasabi') ? 1.65 : 1);
function helpAim(mx, my, up) {
  const f = otter.face, list = [], v = jetSpeed(), g = 900;
  if (up) { for (const k of crystals) if (!(k.lit > 0)) list.push([k.x, k.y + 8]); for (const q of fruits) if (q.state === 'hang') list.push([q.x, q.y]); if (!S.flags.lighthouse) list.push([LAMP.x, LAMP.y]); }
  else { for (const q of thirstyPlots()) list.push([q.x, plotY() - 12]); for (const b of buds) if (!b.open) list.push([b.x, b.y - 18]); for (const b of iceBlocks) if (b.m > 0) list.push([b.x, b.y - 18]); if (isBuilt('hearth') && !(G.doused > 0)) list.push([BUILD.hearth.x, HUBERT.floor - 24]); }
  list.push(...skyAims(), ...poleAims(), ...isleAims(), ...crackAims(up), ...birdAims(up), ...dutchAims(up)); let best = null, bd = (up ? 130 : 300) * (buffed('wasabi') ? 1.8 : 1);
  for (const [x, y] of list) {
    const dx = (x - mx) * f, dy = my - y; if (dx < (up ? -40 : -12) || dx > bd || Math.abs(dy) > 330) continue;
    if (Math.abs(dx) < 8) { best = dy > 0 ? Math.PI / 2 : -Math.PI / 2; bd = Math.abs(dx); continue; }
    const q = v ** 4 - g * (g * dx * dx + 2 * dy * v * v); if (q < 0) continue;
    const a = Math.atan((v * v - Math.sqrt(q)) / (g * Math.abs(dx))); best = dx < 0 ? Math.PI - a : a; bd = Math.abs(dx);
  }
  return best === null ? null : f > 0 ? -best : Math.PI + best;
}
function wantedAim(mx, my) {
  const o = otter, ix = input.x, iy = input.y, any = hypot(ix, iy) > 0.1;
  if (input.spray) return Math.atan2((input.spray[1] - G.sh / 2) / G.scale + G.cam.y - my, (input.spray[0] - G.sw / 2) / G.scale + G.cam.x - mx);
  if (isUnder() && !any) { const a = deepAim(mx, my); if (a !== null) return a; }
  if (isUnder()) return any ? Math.atan2(iy, ix) : o.angle;
  if (o.floating > 0.5) return -Math.PI / 2 - o.face * 0.08;
  const help = helpAim(mx, my, iy < -0.1); if (help !== null) return help;
  const f = o.face; let up = 0.62; // a gentle arc in front
  if (iy < -0.1) up = Math.abs(ix) > 0.1 ? 1.02 : 1.42;
  else if (iy > 0.1) up = -0.5;
  return f > 0 ? -up : Math.PI + up;
}
function updateSquirt(dt) {
  const o = otter, want = (keys.has('KeyF') || input.spray) && !G.locked && !UI.talkState && (o.mode === 'swim' || o.mode === 'land' || o.mode === 'air' || o.mode === 'fly');
  squirt.empty -= dt;
  if (o.mode === 'swim') o.water = Math.min(1, o.water + dt * 1.3);
  const dry = o.mode !== 'swim' && o.water <= 0;
  if (want && dry && squirt.empty <= 0) { squirt.empty = 6; floatText(o.x, o.y - 84, o.y < SKYLINE ? 'All out! Stand under a rain cloud' : 'All out! Hop in the water for more'); sound.play('no'); }
  const start = want && !dry && !squirt.on; squirt.on = want && !dry;
  if (squirt.on) {
    if (o.mode === 'swim') o.idle = Math.min(o.idle, o.floating > 0 ? 9 : 1.2); else o.water -= dt / cheekSize();
    let [mx, my] = mouthSpot(); const target = wantedAim(mx, my);
    if (input.spray && o.mode === 'land' && Math.abs(input.x) < 0.1) o.face = Math.cos(target) >= 0 ? 1 : -1;
    squirt.aim = start ? target : turn(squirt.aim, target, 1 - Math.exp(-14 * dt));
    [mx, my] = mouthSpot(); if (start) { squirt.shot++; sound.play('squirt'); }
    const under = isUnder(), v = under ? 470 : jetSpeed(), a = squirt.aim;
    squirt.acc += dt * 60;
    while (squirt.acc >= 1 && jets.length < 160) {
      squirt.acc -= 1; const w = a + (under ? rand(-0.1, 0.1) : Math.sin(G.t * 7) * 0.012);
      jets.push({ x: mx, y: under ? my : Math.min(my, surfaceY(mx) - 5), vx: Math.cos(w) * v + o.vx * 0.5, vy: Math.sin(w) * v + (under ? o.vy * 0.5 : 0), t: 0, under, shot: squirt.shot, n: squirt.n++ });
    }
    S.stats.squirt = (S.stats.squirt || 0) + dt;
    if (o.mode === 'swim' && o.floating > 0.9) bus.emit('fountain', { dt });
  } else squirt.acc = 0;
  sound.jet = squirt.on ? (isUnder() ? 0.35 : 1) : 0;

  const targets = jets.length ? wetTargets() : [];
  for (let i = jets.length - 1; i >= 0; i--) {
    const j = jets[i]; j.t += dt;
    if (j.under) { const k = 1 - 1.3 * dt; j.vx *= k; j.vy *= k; } else j.vy += 900 * dt;
    j.x += j.vx * dt; j.y += j.vy * dt;
    const hit = targets.find(q => Math.abs(q.x - j.x) < q.r && hypot(q.x - j.x, q.y - j.y) < q.r && (q.under === undefined || q.under === j.under));
    let gone = j.t > (j.under ? 0.75 : 3) || (hit && hit.fn(j) !== false), wetSpot = !!hit;
    const f = floorAt(j.x), c = ceilAt(j.x), s = surfaceY(j.x), water = f > s;
    if (!gone && (j.y > f || j.y < c || poleHit(j) || catHit(j) || birdHit(j))) { gone = true; wetSpot = !j.under; }
    if (!gone && !j.under && water && j.y > s && j.vy > 0) { gone = true; if (j.n % 5 === 0) part('ring', j.x, 0, 0, 0, 0.7, 12); if (j.n % 3 === 0) part('drop', j.x, s - 2, rand(-50, 50), -rand(50, 130), 0.5, 2); }
    if (!gone && j.under && j.y < s + 2) { gone = true; if (j.n % 6 === 0) part('ring', j.x, 0, 0, 0, 0.7, 14); }
    if (!gone) continue;
    if (wetSpot && !j.under && j.n % 2 === 0) part('drop', j.x, Math.min(j.y, f - 2), -j.vx * 0.12 + rand(-50, 50), -rand(20, 110), 0.5, rand(1.4, 2.6));
    jets.splice(i, 1);
  }
}

// ---- What can be hit right now
function wetTargets() {
  const out = [], near = x => Math.abs(x - otter.x) < 950, add = (x, y, r, fn, under) => { if (near(x)) out.push({ x, y, r, fn, under }); };
  if (otter.x > -60) {
    for (const f of fruits) if (f.state === 'hang') add(f.x, f.y, 19, () => { if (++f.wet > 3) { f.state = 'fall'; f.vx = rand(-30, 30); f.vy = -40; sound.play('pop', 0.8); bus.emit('cherry'); } }, false);
    for (const b of buds) if (!b.open) add(b.x, b.y - 18, 27, () => waterBud(b), false);
    for (const d of ducklings) if (S.met.mabel) add(d.x, d.y - 8, 17, () => { if ((d.wet = (d.wet || 0) + 1) % 25 === 1) { sound.play('peep'); part('heart', d.x, d.y - 26, 0, -30, 1.2, 7, '#e88d8d'); } }, false);
    for (const f of fishes) add(f.x, f.y, SPECIES[f.sp].len * f.size * 0.42 + 8, () => { if (!(f.dizzy > 0)) { sound.play('pop', 1.5); bus.emit('dizzy', { sp: f.sp }); } f.dizzy = 3; });
    for (const n of nodes) if (n.type === 'pearl' && n.t <= 0) add(n.x, n.y, 30, () => { n.force = 4; }, true);
    for (const b of bubbles) add(b.x, b.y, b.r + 5, () => { const i = bubbles.indexOf(b); if (i >= 0) { bubbles.splice(i, 1); sound.play('pop', 14 / (b.r + 4)); burst('bubble', b.x, b.y, 5, 70, 0.5, 2.5); bus.emit('pop'); } return false; }, true);
    for (const k of crystals) add(k.x, k.y, 34, () => ringCrystal(k), false);
    add(MILL.x, MILL.y, MILL.r * 0.75, () => { MILL.spin = Math.min(6, MILL.spin + 0.05); }, false);
    seaTargets(add); deepTargets(add); skyTargets(add); damTargets(add); gardenTargets(add); itemTargets(add); poleTargets(add); isleTargets(add); crackTargets(add); home2Targets(add); birdTargets(add); dutchTargets(add);
    if (!S.flags.lighthouse) add(LAMP.x, LAMP.y, LAMP.r, washLamp, false);
  } else if (isBuilt('hearth') && !(G.doused > 0)) add(BUILD.hearth.x, HUBERT.floor - 26, 26, () => {
    if ((G.hearthWet = (G.hearthWet || 0) + 1) < 8) return true;
    G.hearthWet = 0; G.doused = 7; sound.hiss(1.4, 4200, 0.3); floatText(BUILD.hearth.x, HUBERT.floor - 110, 'Pssshhh! It will light again in a moment');
    for (let i = 0; i < 14; i++) part('steam', BUILD.hearth.x + rand(-20, 20), HUBERT.floor - 34, rand(-14, 14), -rand(30, 70), 2.4, rand(9, 17), '#ffffff');
  });
  if (otter.x < -60 && isBuilt('chimes')) add(BUILD.chimes.x, HUBERT.floor - 190, 34, () => { if (G.chime <= 0) { G.chime = 1; sound.play('chime'); } });
  for (const id in FRIENDS) { if (id === 'juni' && !juniHere()) continue; const p = friendPos(id), h = { juni: juni.mode === 'land' ? 30 : 2, rocco: 42, hector: 70, pip: 22, mabel: 30, tobias: 28, bruno: 42, luma: 0, hazel: 22, millie: 24, clement: 18, nori: 8, ollie: 45, percy: 35, wilma: 20, greta: 0, wolke: 28, edda: 45 }[id] ?? FRIENDS[id].h; add(p.x, p.y - h, id === 'wilma' ? 130 : id === 'greta' ? 52 : h > 40 ? 36 : 28, () => soakFriend(id, p, h), id === 'greta' || underMount(p.x)); }
  return out;
}
function waterBud(b) {
  b.w += 0.05; if (b.w < 1) return;
  b.open = 1; b.t = rand(150, 210); give('flower', 1, b.x, b.y - 30); sound.play('pickup', 1.25);
  burst('spark', b.x, b.y - 30, 14, 90, 1, 3.4, ['#ffd9e2', '#fff3cf', '#f5c057']); bus.emit('water'); UI.dirty = true;
}
function ringCrystal(k) {
  if (k.cd > 0) return;
  k.cd = 0.9; k.lit = 30; sound.pluck(k.f, 0.2); sound.pluck(k.f * 2, 0.07, 0.16); burst('spark', k.x, k.y + 10, 9, 70, 1.1, 3, '#d9ccff');
  const n = litCrystals(); bus.emit('crystal', { streak: n });
  if (n === crystals.length && !(G.grottoSong > 0)) { G.grottoSong = 8; [0, 2, 4, 3, 1, 2, 4].forEach((i, t) => { sound.pluck(crystals[i].f, 0.13, 0.7 + t * 0.26); }); floatText(otter.x, otter.y - 70, 'The whole grotto is singing'); }
}
function washLamp() {
  const open = LAMP.dirt.map((d, i) => (d > 0 ? i : -1)).filter(i => i >= 0); if (!open.length) return;
  const i = pick(open); LAMP.dirt[i] -= 0.035;
  if (LAMP.dirt.some(d => d > 0)) return;
  S.flags.lighthouse = true; sound.play('level'); otter.joy = 3; burst('spark', LAMP.x, LAMP.y, 30, 190, 1.5, 5, '#ffe9a8'); UI.banner('The lighthouse shines', 'It can see all the way home'); bus.emit('lamp'); UI.dirty = true; saveGame();
}
function soakFriend(id, p, h) {
  const w = wet[id] = wet[id] || { n: 0, cd: 0 }; w.n++;
  if (w.n < 14 || w.cd > 0) return; if (id === 'wilma') h += 60;
  w.n = 0; w.cd = 7; const l = SOAK[id]; w.i = ((w.i || 0) + 1) % l.length;
  if (S.met[id]) { floatText(p.x, p.y - h - 46, l[w.i]); bus.emit('soak', { who: id }); } else floatText(p.x, p.y - h - 46, 'Oh! Hello!');
  sound.play('talk', FRIENDS[id].pitch * 1.2); burst('heart', p.x, p.y - h - 14, 3, 50, 1.3, 7, '#e88d8d'); burst('drop', p.x, p.y - h, 12, 150, 0.6, 2.4);
}

// ---- Runs all the time, squirting or not
function updateBeyond(dt) {
  G.doused = (G.doused || 0) - dt; G.grottoSong = (G.grottoSong || 0) - dt;
  for (const id in wet) { wet[id].cd -= dt; wet[id].n = Math.max(0, wet[id].n - dt * 5); }
  for (const f of fruits) {
    if (f.state === 'gone') { f.t -= dt; if (f.t < 0) Object.assign(f, { state: 'hang', x: f.hx, y: f.hy, vx: 0, vy: 0, wet: 0, t: 0 }); continue; }
    if (f.state === 'fall') {
      f.vy += 800 * dt; f.x += f.vx * dt; f.y += f.vy * dt; const g = groundY(f.x), s = surfaceY(f.x);
      if (g > s + 4 && f.y > s) { f.state = 'float'; f.t = 90; splash(f.x, 0.06); } else if (f.y > g - 4) { f.y = g - 4; f.state = 'rest'; f.t = 90; }
    } else if (f.state !== 'hang') { f.t -= dt; if (f.state === 'float') { f.y = surfaceY(f.x) + 1; f.x -= dt * 5; if (groundY(f.x) < 8) f.x += dt * 5; } if (f.t < 0) { f.state = 'gone'; f.t = 5; } }
  }
  for (const b of buds) { if (b.open) { b.t -= dt; if (b.t < 0) { b.open = 0; b.w = 0; } } else b.w = Math.max(0, b.w - dt * 0.04); }
  for (const k of crystals) { k.lit -= dt; k.cd -= dt; }
  MILL.spin = damp(MILL.spin, S.flags.mill ? 0.5 : 0, 0.45, dt); MILL.a += MILL.spin * dt;
  if (MILL.spin > 3.2 && !MILL.fast) {
    MILL.fast = true; bus.emit('mill');
    if (!S.flags.mill) { S.flags.mill = true; sound.play('level'); UI.toast('The mill is turning', 'Somewhere inside, something has started to smell like bread.', 'heart'); UI.dirty = true; }
  } else if (MILL.spin < 1.2) MILL.fast = false;
  if (S.flags.mill && Math.abs(14850 - G.cam.x) < 900 && Math.random() < dt * 1.4) part('steam', 14872, groundY(14872) - 222, rand(2, 10), -rand(16, 26), 4, rand(9, 15), '#ffffff');
  if (G.cam.x > 10250 && G.cam.x < 12500 && Math.random() < dt * 9 * (season.w ? season.w[0] + season.w[1] * 0.6 : 1)) part('petal', G.cam.x + rand(-0.6, 0.6) * G.view.w, -rand(200, 360), -rand(10, 34), rand(24, 42), 12, rand(3, 5), pick(['#f7cdd6', '#f2b3c3', '#fff0ee']));
  if (otter.mode === 'swim' && otter.x > 8880 && otter.x < 9052 && otter.y < 30 && Math.random() < dt * 30) part('drop', otter.x + rand(-16, 16), otter.y - 12, rand(-90, 90), -rand(60, 170), 0.5, 2.4);
}
function touchFruits(bx, by, ox, oy) {
  for (const f of fruits) {
    if (f.state === 'gone' || Math.abs(f.x - bx) > 60 || (f.state === 'fall' && f.vy < 60)) continue;
    if (hypot(f.x - bx, f.y - by) < 34 || hypot(f.x - ox, f.y - oy) < 24) { f.state = 'gone'; f.t = rand(100, 150); give('cherry', 1, f.x, f.y); sound.play('pickup', 1.15); bus.emit('gather', { res: 'cherry' }); }
  }
}

// ---- Drawing
function drawJets(c) {
  c.lineCap = 'round';
  for (const [w, col] of [[6.5, 'rgba(122,196,206,.8)'], [3, 'rgba(240,253,252,.95)']]) for (let i = 1; i < jets.length; i++) {
    const a = jets[i - 1], b = jets[i]; if (a.under || b.under || b.shot !== a.shot || b.n !== a.n + 1 || hypot(a.x - b.x, a.y - b.y) > 50) continue;
    line(c, a.x, a.y, b.x, b.y, col, w * (0.8 + Math.min(1, a.t * 1.1)));
  }
  for (const j of jets) if (j.under) { const r = 2.4 + j.t * 9 + hash(j.n) * 2.5, a = 0.8 * (1 - j.t / 0.8); c.strokeStyle = css('#e6fbf8', a); c.lineWidth = 1.4; ell(c, j.x + (hash(j.n + 4) - 0.5) * j.t * 34, j.y + (hash(j.n + 9) - 0.5) * j.t * 34, r, r); c.stroke(); } else if (j.n % 6 === 0 && j.t > 0.25) fillEll(c, j.x + (hash(j.n) - 0.5) * 22 * j.t, j.y + 6, 2, 2, 'rgba(235,252,250,.85)');
}
function drawFruit(c, f) {
  if (f.state === 'gone') return;
  const sw = f.state === 'hang' ? Math.sin(G.t * 1.3 + f.ph) * 1.5 + (f.wet ? Math.sin(G.t * 30) * 2 : 0) : 0;
  c.save(); c.translate(f.x + sw, f.y); c.lineCap = 'round'; line(c, 0, -13, -4, -1, '#6f8a45', 1.6); line(c, 0, -13, 5, 1, '#6f8a45', 1.6);
  fillEll(c, -4.5, 2, 5.2, 5.2, '#cf3f4c'); fillEll(c, 5.5, 4, 5.2, 5.2, '#b93042'); fillEll(c, -6, 0.2, 1.5, 1.5, '#ffd0cf'); fillEll(c, 4, 2.2, 1.5, 1.5, '#f4b0b4'); c.restore();
}
function drawBud(c, b) {
  const k = b.open ? 1 : b.w * 0.8, n = sky.night * 0.4, sw = Math.sin(G.t * 1.2 + b.i) * 2, h = lerp(13, 36, k), bend = lerp(11, 0, k), col = ['#f09cb0', '#f7c65a', '#a994e0', '#f2876a'][b.i % 4];
  c.save(); c.translate(b.x, b.y + 2); c.lineCap = 'round'; c.strokeStyle = mix(mix2('#a99a62', '#6d9a48', k), '#2f4a4a', n); c.lineWidth = 3.4; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(0, -h, bend + sw * k, -h + bend * 0.6); c.stroke();
  fillEll(c, -6, -6 - k * 5, 7, 2.8, mix(mix2('#a99a62', '#7fae55', k), '#2f4a4a', n), 0.5 - k); fillEll(c, 7, -5 - k * 8, 7, 2.8, mix(mix2('#a99a62', '#7fae55', k), '#2f4a4a', n), -0.5 + k);
  c.translate(bend + sw * k, -h + bend * 0.6);
  if (b.open) { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.2; fillEll(c, Math.cos(a) * 9.5, Math.sin(a) * 9.5, 6.4, 4.4, mix(col, '#2f4a6a', n), a); } fillEll(c, 0, 0, 6, 6, '#fff0c4'); fillEll(c, 0, 0, 3, 3, '#dd9a3c'); } else fillEll(c, 0, 2, 4.6 + k * 3, 6.4 + k * 3, mix(mix2('#b79a7c', col, k), '#2f4a6a', n), 0.5 - k * 0.5);
  c.restore();
  if (!b.open && Math.abs(b.x - otter.x) < 260) { // a little wish for water
    const y = b.y - 56 + Math.sin(G.t * 2.6 + b.i) * 3; c.globalAlpha = 0.9; c.fillStyle = '#fff6df'; rrect(c, b.x - 12, y - 13, 24, 24, 10); c.fill(); c.globalAlpha = 1; drop(c, b.x, y, 0.8, '#5fb0c4');
  }
}
const mix2 = (a, b, t) => { const m = mixArr(a, b, t); return '#' + m.map(v => Math.round(v).toString(16).padStart(2, '0')).join(''); };
function drop(c, x, y, s, col) { c.fillStyle = col; c.beginPath(); c.moveTo(x, y - 9 * s); c.bezierCurveTo(x + 4 * s, y - 3 * s, x + 7 * s, y, x + 7 * s, y + 3 * s); c.arc(x, y + 3 * s, 7 * s, 0, Math.PI); c.bezierCurveTo(x - 7 * s, y, x - 4 * s, y - 3 * s, x, y - 9 * s); c.fill(); }
function drawDizzy(c, f) { const r = SPECIES[f.sp].len * f.size * 0.3 + 5; for (let i = 0; i < 3; i++) { const a = G.t * 5 + i * TAU / 3; fillEll(c, f.x + f.face * SPECIES[f.sp].len * 0.3 + Math.cos(a) * r * 0.7, f.y - 18 * f.size + Math.sin(a) * 4, 2.6, 2.6, '#ffe58a'); } }
