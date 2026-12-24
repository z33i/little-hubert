'use strict';
// Hubert's second home: the old guest shell in the Pearl Quarter of Otterlantis. Long ago it was built for visitors with feet,
// with a room full of air inside. Queen Perla gives it to Hubert once it is patched and blown full of bubbles.
// Outside it is one of the shell houses. The room inside is drawn high above the city, like the Cat Kingdom, so that the air works.

const HOME2 = (() => { const h = MHOUSES.reduce((a, b) => (Math.abs(b.x - 37060) < Math.abs(a.x - 37060) ? b : a)); return Object.assign(h, { mine: true, kind: 'conch', s: 1.3, hue: ['#f4c3b4', '#bd7a70', '#ffe2d4'] }); })();
const H2DOOR = { x: HOME2.x - 14 * HOME2.s, y: groundY(HOME2.x) + 16 - 14 * HOME2.s };
const H2Z = { id: 'home2', name: 'Your shell house', a: 37060, b: 38940 };
const H2 = { x: 38000, floor: -3000, rx: 900, ry: 480, door: 37230 };
const H2PLAT = { x: H2.x, y: H2.floor, w: 1840, type: 'home2', sky: true, hump: 0, k: 0 }; CATPLATS.push(H2PLAT);
const inHome2 = () => otter.y < SKYLINE && otter.x > H2Z.a - 200 && otter.x < H2Z.b + 200;
const home2Here = () => G.cam.y < -2400 && Math.abs(G.cam.x - H2.x) < 1900;
const ceilY = x => H2.floor - H2.ry * Math.sqrt(Math.max(0, 1 - ((x - H2.x) / H2.rx) ** 2));
const h2 = { watch: 0, passer: 0, piano: 0, rock: 0 };
const h2Built = id => S.home2.built[id] !== undefined, h2Var = id => S.home2.built[id] || 0;
const tamHere = () => h2Built('hammock') && !(sn.on && sn.tam) && S.met.tam && sky.night < 0.6 && (S.day + Math.floor(S.time * 6)) % 2 === 0;

// ================================ Getting the shell ready: patch it, then blow it full of air
function home2Targets(add) {
  if (!S.flags.shellpatched || S.flags.shellfull || !S.active.perla || Math.abs(otter.x - H2DOOR.x) > 800) return;
  add(H2DOOR.x, H2DOOR.y, 34, fillAir, true);
}
function fillAir() {
  const a = S.home2.air; S.home2.air = Math.min(1, a + 0.0025); if (Math.random() < 0.3) burst('bubble', H2DOOR.x + rand(-10, 10), H2DOOR.y, 2, 40, 0.6, 2.4);
  if (Math.floor(a * 4) < Math.floor(S.home2.air * 4) && S.home2.air < 1) { sound.play('pop', 0.7 + S.home2.air * 0.6); floatText(H2DOOR.x, H2DOOR.y - 110, ['', 'A quarter full!', 'Half full!', 'Nearly there!'][Math.floor(S.home2.air * 4)]); }
  if (S.home2.air >= 1) { S.flags.shellfull = true; sound.play('level'); burst('spark', HOME2.x, groundY(HOME2.x) - 80, 30, 160, 1.4, 4, '#ffe6a4'); UI.toast('The shell is full of air', 'It hums softly. Tell Perla!', 'pearl'); bus.emit('shellair'); saveGame(); }
}

// ================================ In and out
function enterHome2() {
  drift(() => { Object.assign(otter, { x: H2.door + 46, y: H2.floor, mode: 'land', face: 1, landedPlat: H2PLAT, breath: 1, winded: 0, floating: 0, idle: 0, angle: 0 }); S.home2.visited = true; sound.play('pop', 0.6); });
}
function leaveHome2() {
  drift(() => { Object.assign(otter, { x: H2DOOR.x + 36, y: H2DOOR.y - 20, mode: 'swim', face: 1, landedPlat: null, angle: 0, idle: 0, floating: 0 }); burst('bubble', H2DOOR.x, H2DOOR.y, 10, 80, 0.8, 3); });
}

// ================================ What you can build inside
const JELLYCOLS = ['#f6b8e0', '#a8d8ff', '#bdf3c0', '#ffe0a0'], RUGCOLS = [['#5aa9bd', '#f6e7d0', '#e89a86'], ['#c46a8a', '#fbe3d0', '#f2c05e'], ['#6f9c6b', '#f3ecd2', '#d98e4a'], ['#7a6bb4', '#f6e4f2', '#7fd0c6']];
const H2B = [
  { id: 'piano', x: 37380, name: 'Shell piano', cost: { crystal: 3, shell: 4 }, cozy: 2, text: 'Five pearly keys. It sounds like the coral organ, only smaller.', pic: 0.62,
    use: { label: () => 'Play the shell piano', fn: playPiano },
    draw(c, t, v, ghost) {
      for (const d of [-26, 26]) line(c, d, 0, d, -30, '#c98a6c', 6); rrect(c, -38, -52, 76, 24, 8); c.fillStyle = '#f6d6c6'; c.fill();
      c.fillStyle = '#f2b9a6'; c.beginPath(); c.moveTo(-36, -50); c.quadraticCurveTo(-40, -120, 0, -128); c.quadraticCurveTo(40, -120, 36, -50); c.fill(); c.strokeStyle = '#d99482'; c.lineWidth = 2.4; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * 4, -52); c.lineTo(i * 15, -118 + Math.abs(i) * 3); c.stroke(); }
      for (let i = 0; i < 5; i++) { const down = !ghost && h2.piano > 0 && Math.floor((2.6 - h2.piano) / 0.42) === i ? 2 : 0; rrect(c, -33 + i * 13.4, -46 + down, 12, 12, 3); c.fillStyle = ['#f2725e', '#f2a25e', '#f0cf62', '#6fc7a4', '#7fa4ea'][TUNE[i]]; c.fill(); }
    } },
  { id: 'seat', x: 37520, name: 'Porthole seat', cost: { wood: 4, shell: 3 }, cozy: 2, text: 'A soft seat under the round window. The whole quarter swims by.', pic: 0.62,
    use: { label: () => 'Sit and watch the sea', fn: watchSea },
    draw(c) { rrect(c, -50, -28, 100, 28, 8); c.fillStyle = '#c98a6c'; c.fill(); rrect(c, -46, -40, 92, 16, 8); c.fillStyle = '#7fc4c8'; c.fill(); fillEll(c, -32, -48, 15, 11, '#f6e7d0', -0.2); fillEll(c, 30, -47, 14, 10, '#f2b9a6', 0.2); for (let i = 0; i < 4; i++) fillEll(c, -30 + i * 20, -32, 3, 3, '#e8f6f4'); } },
  { id: 'tea', x: 37670, name: 'Kelp tea stove', cost: { pebble: 6, seaweed: 2 }, cozy: 2, light: [0, -30, 260, '#ffb35c', 0.3], text: 'Warm seaweed tea. It makes you swim faster for a while.', pic: 0.62,
    use: { label: () => 'Make seaweed tea', fn: brewTea },
    draw(c, t, v, ghost, pic) {
      if (!pic) { const top = ceilY(this.x) - H2.floor + 8; rrect(c, 12, top, 8, -top - 60, 3); c.fillStyle = '#c98a5e'; c.fill(); for (const y of [top + 30, -150]) { rrect(c, 9, y, 14, 6, 2); c.fillStyle = '#a5683e'; c.fill(); } }
      rrect(c, -30, -58, 60, 58, 10); c.fillStyle = STONE; c.fill(); for (let i = 0; i < 6; i++) fillEll(c, -20 + (i % 3) * 20, -46 + Math.floor(i / 3) * 18, 8, 6, i % 2 ? '#b1aa9d' : '#8c857b');
      rrect(c, -14, -22, 28, 18, 7); c.fillStyle = '#2d211d'; c.fill(); if (!ghost) { flame(c, -3, -5, 0.45, t, 2); flame(c, 4, -5, 0.4, t, 5); }
      fillEll(c, -4, -70, 19, 13, '#4f9a92'); fillEll(c, -4, -82, 8, 4, '#3d7c75'); line(c, 13, -70, 25, -78, '#4f9a92', 5); c.strokeStyle = '#3d7c75'; c.lineWidth = 3; c.beginPath(); c.arc(-4, -78, 13, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); fillEll(c, -8, -73, 5, 2.4, 'rgba(255,255,255,.35)', -0.4);
      if (!ghost && !pic && Math.random() < 0.05) part('steam', this.x + 25, H2.floor - 82, 6, -24, 1.6, 6, '#ffffff');
    } },
  { id: 'rug', x: 37830, name: 'Pearl rug', cost: { pearl: 2, flower: 4 }, cozy: 2, text: 'Woven by Lotte, who is good with scissors. E changes its colours.', pic: 0.5,
    use: { label: () => 'Shake out the rug', fn: b => recolourH2(b) },
    draw(c, t, v) { const k = RUGCOLS[v % 4]; fillEll(c, 0, -2, 92, 11, k[0]); fillEll(c, 0, -2, 72, 8, k[1]); fillEll(c, 0, -2, 46, 5, k[2]); for (let i = 0; i < 12; i++) fillEll(c, -86 + i * 15.6, -2 + Math.sin(i / 11 * Math.PI) * -6 + 4, 2.6, 2.6, '#fff8f4'); } },
  { id: 'jelly', x: 37990, name: 'Jellyfish lamp', cost: { crystal: 2, shell: 3 }, cozy: 2, hang: true, light: [0, -250, 320, 'jelly', 0.32], text: 'A friendly moon jelly in a glass bowl. It lives here now and pays no rent. E changes its glow.', pic: 0.6,
    use: { label: () => 'Tickle the jellyfish', fn: b => recolourH2(b) },
    draw(c, t, v, ghost, pic) {
      const y = pic ? -40 : -250, col = JELLYCOLS[v % 4], p = Math.sin(t * 2.2); if (!pic) line(c, 0, ceilY(this.x) - H2.floor + 6, 0, y - 36, '#c47d72', 2.6);
      fillEll(c, 0, y, 38, 36, 'rgba(210,240,255,.38)'); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2.4; ell(c, 0, y, 38, 36); c.stroke(); rrect(c, -16, y - 40, 32, 8, 3); c.fillStyle = '#d9a75e'; c.fill();
      const a = c.globalAlpha; c.globalAlpha = a * 0.8; c.drawImage(glow(col), -40, y - 44, 80, 80); c.globalAlpha = a;
      fillEll(c, 0, y - 6, 17 + p * 2, 12 - p * 1.5, col); for (let i = -2; i <= 2; i++) { c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.moveTo(i * 5, y + 3); c.quadraticCurveTo(i * 6 + Math.sin(t * 3 + i) * 4, y + 14, i * 4, y + 24 + p * 2); c.stroke(); }
      fillEll(c, -12, y - 14, 8, 4, 'rgba(255,255,255,.5)', -0.6);
    } },
  { id: 'garden', x: 38130, name: 'Coral garden', cost: { shell: 4, pebble: 4 }, cozy: 2, text: 'A bowl of living coral. Every morning it has grown a pearl.', pic: 0.62,
    draw(c, t) {
      c.lineCap = 'round'; for (const [x, h, col, w] of [[-18, 62, '#f2725e', 6], [0, 80, '#f29ab4', 7], [18, 58, '#f0a13c', 6], [-6, 44, '#c46aa0', 5]]) { const sw = Math.sin(t * 1.2 + x) * 3, d = Math.sign(x) || 1; line(c, x, -30, x + sw, -30 - h, col, w); line(c, x + sw * 0.5, -30 - h * 0.5, x + sw + 12 * d, -30 - h * 0.75, col, w * 0.8); line(c, x + sw * 0.4, -30 - h * 0.4, x + sw - 10 * d, -30 - h * 0.62, col, w * 0.7); }
      fillEll(c, 0, -14, 36, 20, '#8c857b'); fillEll(c, 0, -30, 36, 8, '#b1aa9d'); fillEll(c, 0, -30, 30, 5, '#2c6f86'); fillEll(c, 22, -34, 7, 7, '#f7eef2'); fillEll(c, 20, -36, 2, 2, '#fff');
    } },
  { id: 'hammock', x: 38270, name: 'Kelp hammock', cost: { seaweed: 4, reed: 4 }, cozy: 2, text: 'Tam says it is for guests. Tam is the guest.', pic: 0.5,
    use: { label: () => (tamHere() ? 'Rock the hammock gently' : 'Rock the hammock'), fn: rockHammock },
    draw(c, t, v, ghost, pic) {
      const sw = Math.sin(t * 1.3) * (h2.rock > 0 ? 9 : 2.5), Y = -128, edge = (k, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-62, Y); c.quadraticCurveTo(sw, k, 62, Y); c.stroke(); };
      for (const d of [-70, 70]) { line(c, d, 0, d, Y - 26, '#c98a6c', 7); fillEll(c, d, Y - 28, 6, 6, '#a5764e'); line(c, d, Y - 20, d * 0.9, Y, '#c9b37a', 2.4); }
      c.fillStyle = '#3f8454'; c.beginPath(); c.moveTo(-62, Y); c.quadraticCurveTo(sw, -44, 62, Y); c.quadraticCurveTo(sw, -18, -62, Y); c.fill(); edge(-44, '#2f6b43', 4);
      if (!ghost && !pic && tamHere()) { c.save(); c.translate(6 + sw * 0.6, -104); c.rotate(-Math.PI / 2 + 0.12); c.scale(0.5, 0.5); drawMer(c, MER.tam, t * 0.4, 0, true); c.restore(); if (Math.random() < 0.012) part('zzz', this.x - 34, H2.floor - 150, -8, -20, 2.4, 11, '#fff6df'); }
      c.strokeStyle = '#5aa86c'; c.lineWidth = 2.2; for (let i = -4; i <= 4; i++) { const x = i * 13, yb = Y + (1 - (x / 62) ** 2) * 46; c.beginPath(); c.moveTo(x + sw * 0.5, yb - 20); c.lineTo(x + 6 + sw * 0.5, yb + 9); c.stroke(); }
      edge(-18, '#5aa86c', 7);
    } },
  { id: 'bed', x: 38420, name: 'Clam bed', cost: { shell: 8, pearl: 2 }, cozy: 3, text: 'A giant clam that only snaps shut a tiny bit. Sleep until morning or nightfall.', pic: 0.55,
    use: { label: () => (sky.night > 0.5 ? 'Sleep until morning' : 'Nap until nightfall'), fn: h2Nap },
    draw(c) {
      c.fillStyle = '#d7c7e6'; c.beginPath(); c.moveTo(-58, -20); c.quadraticCurveTo(-62, -112, 6, -118); c.quadraticCurveTo(58, -110, 54, -36); c.closePath(); c.fill(); c.strokeStyle = '#b6a3cc'; c.lineWidth = 2.4; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * 6, -26); c.lineTo(i * 17, -108 + Math.abs(i) * 4); c.stroke(); }
      c.fillStyle = '#c9b6dc'; c.beginPath(); c.moveTo(-62, -22); c.quadraticCurveTo(0, 22, 62, -22); c.closePath(); c.fill(); fillEll(c, 0, -22, 58, 9, '#f4eaf6'); fillEll(c, -34, -28, 18, 9, '#ffffff', -0.15); rrect(c, -16, -30, 60, 10, 5); c.fillStyle = '#7fc4c8'; c.fill(); fillEll(c, 44, -26, 6, 6, '#f7eef2');
    } },
  { id: 'sauna', x: 38620, name: 'Little sauna', cost: { wood: 8, pebble: 6, crystal: 2 }, cozy: 3, light: [70, -80, 300, '#ff9a4a', 0.22], text: 'A wooden sauna with a stove of hot stones. Lie on the top bench, throw water on the stones, then jump into the sea.', pic: 0.28,
    use: { label: () => 'Have a sauna', fn: startSauna },
    draw(c, t, v, ghost, pic) { drawSaunaCabin(c, t, ghost, pic); } },
];
const H2COZY = [[0, 'Empty shell'], [4, 'Bubble nook'], [8, 'Snug shell'], [13, 'Pearl parlour'], [20, 'The finest shell in Otterlantis']];
const h2Cozy = () => H2B.reduce((n, b) => n + (h2Built(b.id) ? b.cozy : 0), 0);
const h2Level = () => H2COZY.reduce((l, k, i) => (h2Cozy() >= k[0] ? i : l), 0);
function buildH2(b) {
  if (h2Built(b.id) || !canAfford(b.cost)) return sound.play('no'); const before = h2Level(); pay(b.cost); S.home2.built[b.id] = 0; sound.play('build'); otter.joy = 2;
  const y = H2.floor - (b.hang ? 240 : 40); burst('dust', b.x, y, 18, 130, 0.9, 9, '#f6dccd'); burst('confetti', b.x, y, 22, 170, 1.8, 5, CONFETTI); burst('heart', b.x, y, 5, 50, 1.5, 8, '#e88d8d');
  UI.toast(`${b.name} is finished`, b.text, 'pearl'); bus.emit('h2build', { id: b.id }); const lv = h2Level(), top = lv === H2COZY.length - 1;
  if (lv > before) setTimeout(() => { const r = lv * 3; give('shell', r); if (top) give('pearl', 5); sound.play('level'); UI.toast(`Your shell house is now: ${H2COZY[lv][1]}`, top ? `Perla sent a note: “The finest shell in Otterlantis. I am a little jealous.” With it: ${r} shells and 5 pearls.` : `A little gift of ${r} shells.`, 'heart'); }, 1800);
  UI.dirty = true; saveGame();
}
function recolourH2(b) { S.home2.built[b.id] = (h2Var(b.id) + 1) % 4; sound.play('pickup', 1.1); burst('spark', b.x, H2.floor - (b.hang ? 250 : 20), 8, 60, 0.7, 3, '#ffe9b0'); }

// ---- Using things
function playPiano(b) {
  if (h2.piano > 0) return; h2.piano = 2.6; TUNE.forEach((k, i) => { sound.tone([523, 587, 659, 784, 880][k], 0.55, { type: 'triangle', vol: 0.11, when: i * 0.42 }); setTimeout(() => burst('spark', b.x - 26 + k * 13, H2.floor - 60, 4, 50, 1, 3, ['#f2725e', '#f2a25e', '#f0cf62', '#6fc7a4', '#7fa4ea'][k]), i * 420); });
  otter.joy = 2.4; if ((S.quests.coralie || 0) >= 1) setTimeout(() => floatText(b.x, H2.floor - 150, 'The old island song'), 2200); bus.emit('piano');
}
function watchSea(b) {
  if (G.locked) return; G.locked = true; Object.assign(otter, { x: b.x - 10, vx: 0, face: 1 }); h2.watch = 5; h2.passer = Math.floor(rand(FOLK_COATS.length));
  setTimeout(() => { G.locked = false; otter.joy = 2; floatText(otter.x, otter.y - 96, pick(['A whole family swam by and waved.', 'A seadragon looked in. It looked a bit jealous.', 'Somebody waved with their tail. That counts.', 'The lanterns outside blinked hello.'])); bus.emit('watch'); }, 5000);
}
function brewTea(b) {
  G.warm = 240; otter.joy = 2.5; sound.play('pickup', 0.8); sound.hiss(0.9, 2400, 0.14); for (let i = 0; i < 9; i++) part('steam', b.x + rand(-14, 14), H2.floor - 90, rand(-6, 6), -rand(20, 40), 2, rand(7, 13), '#ffffff');
  floatText(otter.x, otter.y - 90, 'Seaweed tea! You swim faster for a while'); bus.emit('tea'); UI.dirty = true;
}
function rockHammock(b) {
  h2.rock = 2.5; sound.play('pickup', 0.6);
  floatText(b.x, H2.floor - 200, tamHere() ? pick(['Hihi! Again!', 'I am not asleep. I am resting my eyes. And my tail.', 'Five more minutes!', 'Do it like a wave. Wheee...']) : 'It swings. Nobody is in it. Yet.'); bus.emit('rock');
}
function h2Nap(b) {
  if (G.locked) return; G.locked = true; Object.assign(otter, { x: b.x, y: H2.floor, face: -1 }); setMode('nap'); sound.play('sleep'); const toNight = sky.night <= 0.5;
  setTimeout(() => { UI.fade(true); }, 1400);
  setTimeout(() => {
    if (toNight) S.time = 0.87; else { if (S.time > 0.5) S.day++; S.time = 0.3; bus.emit('dawn'); }
    G.prevTime = S.time; updateSky(); fishes.length = 0; fillRiver(false); G.raining = false; nodes.forEach(n => { n.t = Math.min(n.t, rand(1, 20)); });
    UI.banner(toNight ? 'Nightfall' : `Day ${S.day}`, toNight ? 'The lanterns of Otterlantis glow' : 'Good morning, Otterlantis');
  }, 2900);
  setTimeout(() => { UI.fade(false); setMode('land'); Object.assign(otter, { y: H2.floor, landedPlat: H2PLAT }); G.locked = false; bus.emit('nap'); saveGame(); }, 4200);
}
bus.on('dawn', () => { if (h2Built('garden')) { give('pearl', 1); UI.toast('Good morning, Otterlantis', 'Your coral garden grew a pearl.', 'pearl'); } });

// ================================ E
function home2Near() {
  const o = otter;
  if (o.mode === 'swim' && S.flags.shellfull && hypot(o.x - H2DOOR.x, o.y - H2DOOR.y) < 95) return [4, { key: 'h2in', label: 'Go inside your shell house', act: enterHome2 }];
  if (sn.on) return [-100, sn.toasty ? { key: 'snout', label: 'Step out and cool off', act: () => endSauna(false) } : { key: 'snw', label: 'Throw water on the stones', act: throwWater }];
  if (!inHome2() || o.mode !== 'land') return null;
  if (Math.abs(o.x - H2.door) < 52) return [0, { key: 'h2out', label: 'Swim back out', act: leaveHome2 }];
  let best = null, bd = 46;
  for (const b of H2B) {
    const d = Math.abs(o.x - b.x); if (d >= bd) continue;
    if (!h2Built(b.id)) { bd = d; best = { key: 'h2b' + b.id, label: canAfford(b.cost) ? `Build ${b.name.toLowerCase()}` : b.name, cost: b.cost, act: () => buildH2(b) }; }
    else if (b.use) { bd = d; const label = b.use.label(); best = { key: 'h2u' + b.id + label, label, act: () => b.use.fn(b) }; }
  }
  return best ? [bd * 0.5, best] : null;
}

// ================================ Every moment
function updateHome2(dt) {
  if (G.title) return; const o = otter; h2.watch -= dt; h2.piano -= dt; h2.rock -= dt; updateSauna(dt);
  if (!inHome2()) return;
  if (o.mode === 'land' || o.mode === 'air') {
    const a = H2.x - 860, b = H2.x + 860; if (o.x < a || o.x > b) { o.x = clamp(o.x, a, b); o.vx = 0; }
    const top = ceilY(o.x) + 96; if (o.y < top) { o.y = top; o.vy = Math.max(0, o.vy); }
  }
  if (o.y > H2.floor + 260) Object.assign(o, { x: H2.door + 46, y: H2.floor, mode: 'land', vx: 0, vy: 0, landedPlat: H2PLAT }); // never fall out of the shell
}

// ================================ Favours, tasks, hints
QUESTS.perla.push(
  { title: 'Patch the old guest shell', need: { items: { shell: 10, pearl: 3, seaweed: 4 } },
    ask: ['Dear, have you seen the big pink conch, a little way in from the gate? That is the old guest shell.', 'We built it long ago for visitors with feet. Inside there was a room full of air, so they could sit and drink tea without holding their breath.', 'Nobody came for a thousand years, and the air leaked out through the cracks. Ten shells, three pearls and four seaweed would patch it. Seaweed grows on the floor of the Kelp Forest.'],
    done: ['Lovely. Not a single crack left. Lotte sealed the last one with noodles.', 'Now it only needs air. Air is the tricky part down here.'], reward: { shell: 6, flag: 'shellpatched', text: 'The guest shell is patched' } },
  { title: 'Blow air into the guest shell', need: { event: 'shellair', n: 1 }, onAsk: () => { S.home2.air = 0; },
    ask: ['Air comes from up there, and you always bring some down in your cheeks. How clever of you.', 'Swim to its door and blow bubbles inside. Hold F and keep going. It is a big shell.'],
    done: ['Listen. The shell is humming. That means it is full.', 'It is yours now, dear. A second home, for the branch with the feet. Go in, dry off, make it nice.'], reward: { shell: 10, pearl: 2, flag: 'home2', text: 'A second home in Otterlantis' } },
);
SMALLTALK.perla.push('How is the shell, dear? Do the windows still fog up when you laugh?');
SMALLTALK.tam.push('I have a hammock at your house now. Well, YOUR hammock. That I sleep in.');
{ const list = [
  { id: 'h2tea', text: 'Make seaweed tea in your shell house', ev: 'tea', n: 1, r: 2, when: () => h2Built('tea') },
  { id: 'h2piano', text: 'Play the shell piano', ev: 'piano', n: 1, r: 2, when: () => h2Built('piano') },
  { id: 'h2watch', text: 'Watch the sea from your porthole seat', ev: 'watch', n: 1, r: 2, when: () => h2Built('seat') },
]; TASKS.push(...list); for (const t of list) TASK[t.id] = t; }
MORE_HINTS.push(
  { id: 'shellair', text: 'Face the door of the old guest shell and hold F to blow bubbles in.', when: () => S.flags.shellpatched && !S.flags.shellfull && !!S.active.perla && Math.abs(otter.x - H2DOOR.x) < 600, done: () => !!S.flags.shellfull },
  { id: 'home2', text: 'Your shell house is ready. Swim to its door in the Pearl Quarter and press E.', when: () => !!S.flags.shellfull && otter.x > MERX - 400, done: () => !!S.home2.visited },
  { id: 'home2build', text: 'Press B to see what you can build here. Walk to a spot and press E.', when: () => inHome2(), done: () => Object.keys(S.home2.built).length > 0 },
);
UI_PANELS.home2 = () => {
  const lv = h2Level(), next = H2COZY[lv + 1], cz = h2Cozy();
  return { head: [H2COZY[lv][1], inHome2() ? 'Walk to a spot and press E to build.' : 'Swim to your shell house to build. Here is what you need.'], cls: '',
    body: `<div class="meter"><i style="width:${next ? (cz - H2COZY[lv][0]) / (next[0] - H2COZY[lv][0]) * 100 : 100}%"></i></div>${next ? `<p>${next[0] - cz} more cosiness until “${next[1]}”.</p>` : '<p>It cannot get any cosier. Perla is a little jealous.</p>'}
      <div class="builds" style="margin-top:14px">${H2B.map(b => `<div class="bitem"><img alt="" src="${h2Pic(b)}"><div><b>${b.name}</b><p>${b.text}</p><div class="foot">${h2Built(b.id) ? '<span class="built">Built</span>' : costHtml(b.cost)}</div></div></div>`).join('')}</div>` };
};
const h2Pic = b => pic('h2-' + b.id, 76, 76, c => { c.translate(38, 68); c.scale(b.pic, b.pic); b.draw(c, 1, 0, true, true); });

// ================================ Pictures: outside
function drawHome2Out(c, h) { // in the house's own space, already scaled
  const air = S.flags.shellfull ? 1 : S.home2.air, patched = !!S.flags.shellpatched;
  h.win = mix2(patched ? '#5d7f97' : '#2b4256', WIN, air); drawShellHouse(c, h);
  if (!patched) { c.strokeStyle = '#7a4c48'; c.lineWidth = 2.4; c.lineJoin = 'round'; for (const [x, y] of [[-34, -58], [22, -40], [6, -96]]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 6, y + 8); c.lineTo(x + 1, y + 14); c.lineTo(x + 8, y + 22); c.stroke(); } }
  else if (!S.flags.shellfull) { for (const [x, y] of [[-34, -58], [22, -40], [6, -96]]) fillEll(c, x + 4, y + 11, 5, 9, '#4f8a5a', 0.3); }
  else { line(c, -40, 4, -40, -30, '#a5764e', 3); rrect(c, -56, -44, 32, 18, 4); c.fillStyle = '#c9a06a'; c.fill(); drawPaw(c, -40, -35, 0.9, '#6b4a38'); if (Math.random() < 0.02) part('bubble', HOME2.x + 8 * h.s, groundY(HOME2.x) - 120 * h.s, 0, -30, 2, 3); }
}

// ================================ Pictures: inside
const H2WIN = [[37530, H2.floor - 210, 44], [38420, H2.floor - 262, 38], [37830, H2.floor - 372, 28]];
function drawHome2(c, L, R, T, B) {
  if (!home2Here()) return; const t = G.t, X = H2.x, F = H2.floor, nt = sky.night;
  let g = c.createLinearGradient(0, T, 0, B); g.addColorStop(0, '#12506f'); g.addColorStop(1, '#06263d'); c.fillStyle = g; c.fillRect(L - 4, T - 4, R - L + 8, B - T + 8);
  c.save(); c.globalAlpha = 0.06; c.fillStyle = '#d8f6ff'; for (let i = 0; i < 7; i++) { const x = X - 1400 + i * 430 + Math.sin(t * 0.2 + i) * 40; c.beginPath(); c.moveTo(x, T - 10); c.lineTo(x + 110, T - 10); c.lineTo(x + 330, B + 10); c.lineTo(x + 180, B + 10); c.fill(); } c.restore();
  for (let i = 0; i < 18; i++) { const x = X - 1700 + i * 200 + hash(i + 3) * 60, h = 90 + hash(i + 9) * 150, w = 28 + hash(i) * 26; c.fillStyle = '#0d3a54'; c.beginPath(); c.moveTo(x - w, F + 36); c.quadraticCurveTo(x - w * 0.6, F + 36 - h * 0.6, x, F + 36 - h); c.quadraticCurveTo(x + w * 0.6, F + 36 - h * 0.6, x + w, F + 36); c.fill(); fillEll(c, x, F + 36 - h * 0.45, 4, 4, 'rgba(255,217,160,.55)'); }
  c.fillStyle = '#173f50'; c.beginPath(); c.moveTo(L - 10, B + 10); for (let x = L - 10; x <= R + 40; x += 40) c.lineTo(x, F + 34 + Math.sin(x * 0.013) * 8); c.lineTo(R + 40, B + 10); c.fill();
  for (let i = 0; i < 4; i++) { const d = i % 2 ? 1 : -1, span = 3000, x = X + d * (((t * (24 + i * 7) + i * 800) % span) - span / 2), y = F - 470 + i * 26 + Math.sin(t * 0.6 + i) * 24; if (x < L - 80 || x > R + 80) continue; c.save(); c.translate(x, y); c.scale(d, 1); drawFish(c, ['lantern', 'ribbon', 'dragon', 'lantern'][i], 0.8, t * 6 + i); c.restore(); }
  c.strokeStyle = 'rgba(210,245,255,.45)'; c.lineWidth = 1.6; for (let i = 0; i < 16; i++) { const x = X - 1000 + i * 131 + Math.sin(t + i) * 8, y = B - ((t * 46 + i * 97) % (B - T + 40)); ell(c, x, y, 3 + (i % 3), 3 + (i % 3)); c.stroke(); }
  // The shell: a spire out to the right, the outer wall, then the pearly room
  { let x = X + 640, y = F - 320, r = 260; for (let i = 0; i < 6; i++) { fillEll(c, x, y, r, r * 0.8, i % 2 ? '#f0bcae' : '#e3a092', -0.55); c.strokeStyle = '#bd7a70'; c.lineWidth = 4; c.beginPath(); c.ellipse(x, y, r * 0.96, r * 0.76, -0.55, 0.4, Math.PI - 0.4); c.stroke(); x += r * 0.62; y -= r * 0.52; r *= 0.66; } }
  c.fillStyle = '#e8a999'; c.beginPath(); c.ellipse(X, F + 40, 970, 580, 0, Math.PI, 0); c.fill(); c.strokeStyle = '#bd7a70'; c.lineWidth = 7; c.stroke();
  c.fillStyle = '#f6cdbf'; c.beginPath(); c.ellipse(X, F + 18, 938, 534, 0, Math.PI, 0); c.fill();
  c.save(); c.beginPath(); c.ellipse(X, F, H2.rx, H2.ry, 0, Math.PI, 0); c.closePath(); c.clip();
  g = c.createLinearGradient(0, F - H2.ry, 0, F); g.addColorStop(0, '#fff6ee'); g.addColorStop(1, '#f6d8ca'); c.fillStyle = g; c.fillRect(X - H2.rx, F - H2.ry, H2.rx * 2, H2.ry);
  for (let i = 1; i < 6; i++) { c.strokeStyle = i % 2 ? 'rgba(190,220,255,.32)' : 'rgba(255,205,230,.36)'; c.lineWidth = 22; c.beginPath(); c.ellipse(X, F, H2.rx - i * 140, H2.ry - i * 76, 0, Math.PI, 0); c.stroke(); }
  for (let k = 0; k < 4; k++) { c.strokeStyle = '#efcabd'; c.lineWidth = 5; c.beginPath(); c.arc(X + 780, F - 130, 26 + k * 30, -Math.PI * 0.6, Math.PI * 0.9); c.stroke(); }
  c.restore();
  // Portholes: the sea outside, with somebody swimming past now and then
  H2WIN.forEach(([x, y, r], wi) => {
    fillEll(c, x, y, r + 10, r + 10, '#d9a75e'); for (let i = 0; i < 8; i++) fillEll(c, x + Math.cos(i * TAU / 8) * (r + 5), y + Math.sin(i * TAU / 8) * (r + 5), 2.4, 2.4, '#a5763a');
    c.save(); ell(c, x, y, r, r); c.clip(); g = c.createLinearGradient(0, y - r, 0, y + r); g.addColorStop(0, mix2('#2a86ad', '#0d3550', nt * 0.6)); g.addColorStop(1, '#0b3550'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
    for (let i = 0; i < 2; i++) { const fx = x - r * 1.5 + ((t * (22 + i * 9) + wi * 70 + i * 40) % (r * 3)), fy = y - r * 0.3 + i * r * 0.5, col = ['#f0cf62', '#a8d8ff'][i]; fillEll(c, fx, fy, 7, 3.6, col); c.fillStyle = col; c.beginPath(); c.moveTo(fx - 6, fy); c.lineTo(fx - 12, fy - 4); c.lineTo(fx - 12, fy + 4); c.fill(); }
    if (wi === 0 && h2.watch > 0) { const u = 1 - h2.watch / 5; c.translate(x - r * 2.2 + u * r * 4.4, y + r * 0.3); c.rotate(-1.3); c.scale(0.42, 0.42); drawMer(c, FOLK_COATS[h2.passer], t, 0, true); }
    c.restore(); fillEll(c, x - r * 0.35, y - r * 0.42, r * 0.36, r * 0.16, 'rgba(255,255,255,.4)', -0.6);
  });
  // The door is a curtain of bubbles that keeps the air in
  { const x = H2.door, w = 44, top = F - 150; c.fillStyle = '#bd7a70'; c.beginPath(); c.moveTo(x - w - 10, F); c.lineTo(x - w - 10, top); c.arc(x, top, w + 10, Math.PI, 0); c.lineTo(x + w + 10, F); c.fill();
    g = c.createLinearGradient(0, top - w, 0, F); g.addColorStop(0, '#2a86ad'); g.addColorStop(1, '#0d4563'); c.fillStyle = g; c.save(); c.beginPath(); c.moveTo(x - w, F); c.lineTo(x - w, top); c.arc(x, top, w, Math.PI, 0); c.lineTo(x + w, F); c.fill();
    c.clip(); c.strokeStyle = 'rgba(220,248,255,.35)'; c.lineWidth = 2; for (let i = -3; i <= 3; i++) { c.beginPath(); for (let y = F; y > top - w; y -= 10) c.lineTo(x + i * 12 + Math.sin(y * 0.06 + t * 3 + i) * 3, y); c.stroke(); } for (let i = 0; i < 7; i++) { const by = F - ((t * 60 + i * 31) % 200); ell(c, x - 30 + i * 10, by, 3, 3); c.stroke(); } c.restore(); }
  // The floor
  rrect(c, X - 928, F, 1856, 44, 10); c.fillStyle = '#d99a8e'; c.fill(); c.fillStyle = '#f0d4b6'; c.fillRect(X - 900, F - 2, 1800, 10); for (let x = X - 900 + 46; x < X + 900; x += 46) line(c, x, F, x, F + 7, '#dcb99a', 1.6);
  for (const b of H2B) { const done = h2Built(b.id); if (!done && !inHome2()) continue; c.save(); c.translate(b.x, F); if (!done) c.globalAlpha = 0.24; c.lineCap = 'round'; b.draw(c, t, h2Var(b.id), !done); c.restore(); }
}
function home2Lights(lights, L, R) {
  if (!home2Here()) return; const F = H2.floor;
  for (const [x, y, r] of H2WIN) lights.push([x, y, r * 3, 0.8, '#9fdcff', 0.12]); lights.push([H2.door, F - 90, 150, 0.8, '#8fd8f0', 0.14]);
  for (const b of H2B) if (b.light && h2Built(b.id)) { const [lx, ly, r, col, a] = b.light; lights.push([b.x + lx, F + ly, r, 0.85, col === 'jelly' ? JELLYCOLS[h2Var(b.id) % 4] : col, b.id === 'sauna' ? a * (0.5 + sn.heat * 1.4) : a * (0.7 + 0.3 * Math.sin(G.t * 2.2))]); }
}
function drawHome2Front(c, L, R) { // over the sea plants: where the door is, and how full the shell is
  if (H2DOOR.x < L - 100 || H2DOOR.x > R + 100) return; const { x, y } = H2DOOR, near = smooth(700, 250, Math.abs(otter.x - x));
  if (S.flags.shellfull) { c.globalAlpha = 0.3 + 0.35 * near; c.drawImage(glow('#ffe6a4'), x - 46, y - 52, 92, 92); c.globalAlpha = 1; return; }
  if (!S.flags.shellpatched || !S.active.perla || near <= 0) return; const r = 15, k = S.home2.air;
  c.globalAlpha = near; c.drawImage(glow('#bff0ff'), x - 40, y - 46, 80, 80); c.strokeStyle = 'rgba(20,40,60,.55)'; c.lineWidth = 5; ell(c, x, y - 4, r, r); c.stroke();
  c.strokeStyle = '#bff0ff'; c.lineCap = 'round'; c.beginPath(); c.arc(x, y - 4, r, -Math.PI / 2, -Math.PI / 2 + TAU * k); c.stroke(); c.globalAlpha = 1;
}

// ================================ The sauna: lie on the top bench, throw water on the stones, then a cold dip in the sea
const SAUNA = H2B.find(b => b.id === 'sauna'), SAUNA_BENCH = -84;
const sn = { on: false, t: 0, heat: 0, hot: 0, ladle: 0, toasty: false, tam: false, cool: 0 };
const TAMSAUNA = ['My tail stays in the bucket. Fish rule.', 'More! No, less! No... more!', 'Is this what the sun feels like?', 'I am a steamed dumpling now.', 'Lotte says it is good for the scales.'];
function startSauna(b) {
  const o = otter; Object.assign(sn, { on: true, t: 0, heat: Math.max(sn.heat, 0.15), hot: 0, toasty: false, tam: !!S.met.tam && Math.random() < 0.5 });
  Object.assign(o, { x: b.x - 42, y: H2.floor + SAUNA_BENCH, vx: 0, vy: 0, face: 1, angle: 0 }); setMode('nap'); o.sauna = true; sound.play('pop', 0.5);
  floatText(o.x, o.y - 70, sn.tam ? 'Tam is already here, tail in a bucket.' : 'Warm wood. Ahh.');
}
function throwWater() {
  if (sn.ladle > 0) return; sn.ladle = 0.7; sn.heat = Math.min(1, sn.heat + 0.22); sound.hiss(1.2, 1800, 0.2); sound.play('pop', 0.4);
  const x = SAUNA.x + 72, y = H2.floor - 80; for (let i = 0; i < 14; i++) part('steam', x + rand(-16, 16), y, rand(-34, 10), -rand(30, 70), 2.4, rand(9, 16), '#ffffff');
  floatText(x, y - 60, pick(['Tssssss!', 'Psshhh!', 'Hisss!']));
  if (sn.tam && Math.random() < 0.6) setTimeout(() => { if (sn.on) floatText(SAUNA.x - 60, H2.floor - 120, pick(TAMSAUNA)); }, 800);
}
function endSauna(quiet) {
  const o = otter; sn.on = false; o.sauna = false; if (quiet) return;
  setMode('land'); Object.assign(o, { x: SAUNA.x - 130, y: H2.floor, landedPlat: H2PLAT, face: -1 });
  if (sn.toasty) { sn.cool = 60; floatText(o.x, o.y - 96, 'Pink and steaming. Quick, out into the sea!'); } else floatText(o.x, o.y - 90, 'Nice and warm. Not quite toasty yet.');
  UI.dirty = true;
}
function coldDip() {
  const o = otter; sn.cool = 0; o.joy = 3; G.warm = Math.max(G.warm, 400); sound.play('splash'); burst('bubble', o.x, o.y, 24, 140, 1.4, 5);
  floatText(o.x, o.y - 80, pick(['Brrrr... AAAH! Fresh as a sea cucumber.', 'Hot, then cold! Every whisker is awake.', 'Fizzy all over! You swim faster for a while.']));
  if (S.home2.saunaDay !== S.day) { S.home2.saunaDay = S.day; give('shell', 4); UI.toast('Sauna and a cold dip', 'Hubert feels brand new. 4 shells, and you swim faster for a while.', 'heart'); }
  S.home2.dipped = true; bus.emit('saunadip'); saveGame();
}
function updateSauna(dt) {
  const o = otter; sn.ladle -= dt; sn.cool -= dt; if (!sn.on) sn.heat = Math.max(0, sn.heat - dt * 0.02);
  if (sn.cool > 0 && !inHome2() && o.mode === 'swim' && o.y > 0 && Math.abs(o.x - H2DOOR.x) < 600) coldDip();
  if (!sn.on) return;
  if (o.mode !== 'nap' || !o.sauna || !inHome2()) return endSauna(true); // a new river, or something else moved the otter
  sn.t += dt; sn.heat = Math.max(0.15, sn.heat - dt * 0.035); o.y = H2.floor + SAUNA_BENCH;
  if (sn.heat > 0.4 && Math.random() < dt * sn.heat * 4) part('drop', o.x + rand(-22, 22), o.y - rand(16, 34), rand(-12, 12), 30, 0.8, 2.4, '#bfe8ff');
  if (Math.random() < dt * (0.6 + sn.heat * 2.4)) part('steam', SAUNA.x + rand(-90, 90), H2.floor - rand(30, 120), rand(-6, 6), -rand(8, 20), 3, rand(12, 22), '#ffffff');
  if (sn.heat > 0.8) sn.hot += dt;
  if (sn.hot > 4 && !sn.toasty) { sn.toasty = true; o.joy = 3; sound.play('level'); floatText(o.x, o.y - 90, 'Toasty! Now for a cold dip...'); bus.emit('sauna'); UI.dirty = true; }
  if (sn.t > 0.6 && (input.x || input.y || input.jump)) endSauna(false);
}
function drawSaunaOtter(c, o, t) { // on his back on the top bench, with a towel on his belly
  c.save(); c.translate(0, o.y - 6 - (surfaceY(o.x) + 3)); drawFloat(c, o, t); c.restore();
  c.save(); c.translate(o.x, o.y - 18); rrect(c, -14, -8, 28, 11, 4); c.fillStyle = '#f6f2ea'; c.fill(); line(c, -12, -4, 12, -4, '#7fc4c8', 2); c.restore();
  if (sn.tam) { const x = SAUNA.x - 10, F = H2.floor; c.save(); c.translate(x + 4, F - 62 + Math.sin(t * 1.2) * 1.5); c.scale(0.6, 0.6); drawMer(c, MER.tam, t * 0.5, 0, true); c.restore(); const bx = x - 36; rrect(c, bx - 22, F - 34, 44, 34, 7); c.fillStyle = '#a5764e'; c.fill(); line(c, bx - 22, F - 22, bx + 22, F - 22, '#7a5232', 2); line(c, bx - 22, F - 10, bx + 22, F - 10, '#7a5232', 2); fillEll(c, bx, F - 34, 22, 5, '#5aa9bd'); if (Math.random() < 0.03) part('drop', bx + rand(-12, 12), F - 38, rand(-20, 20), -60, 0.6, 2.4, '#bfe8ff'); }
}
function drawSaunaCabin(c, t, ghost, pic) {
  const W = 110, H = 196, heat = ghost ? 0 : sn.heat;
  rrect(c, -W, -H, W * 2, H, 6); c.fillStyle = '#d9a06a'; c.fill(); for (let y = -H + 18; y < 0; y += 18) line(c, -W + 4, y, W - 4, y, '#c38a56', 2);
  c.fillStyle = '#8a5a3a'; c.beginPath(); c.moveTo(-W - 18, -H + 6); c.lineTo(0, -H - 42); c.lineTo(W + 18, -H + 6); c.closePath(); c.fill();
  rrect(c, -22, -H - 22, 44, 20, 4); c.fillStyle = '#f0d4b6'; c.fill(); c.strokeStyle = '#a5764e'; c.lineWidth = 2; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(i * 11, -H - 6); c.quadraticCurveTo(i * 11 - 5, -H - 12, i * 11, -H - 18); c.stroke(); }
  rrect(c, 84, -180, 12, 62, 6); c.fillStyle = '#f6eee4'; c.fill(); const hh = 6 + 48 * heat; rrect(c, 87, -120 - hh, 6, hh + 2, 3); c.fillStyle = '#e0563c'; c.fill(); fillEll(c, 90, -118, 6, 6, '#e0563c');
  // the top bench, where Hubert lies
  rrect(c, -104, SAUNA_BENCH, 132, 10, 3); c.fillStyle = '#c4874f'; c.fill(); for (const x of [-96, 16]) line(c, x, SAUNA_BENCH + 10, x, 0, '#9c6438', 6);
  // the stove of hot stones
  rrect(c, 50, -72, 46, 72, 8); c.fillStyle = '#3e3634'; c.fill(); rrect(c, 58, -34, 30, 20, 6); c.fillStyle = '#2d211d'; c.fill(); if (!ghost) { flame(c, 68, -16, 0.4, t, 2); flame(c, 77, -16, 0.36, t, 4); }
  for (let i = 0; i < 7; i++) { const x = 56 + (i % 4) * 11 + (i > 3 ? 6 : 0), y = -76 - (i > 3 ? 9 : 0); fillEll(c, x, y, 8, 6, mix2(i % 2 ? '#9a938a' : '#7d766d', '#ff8a4a', heat * 0.55)); }
  // the bucket and ladle, and the bucket Tam keeps her tail in
  rrect(c, 20, -24, 24, 24, 5); c.fillStyle = '#a5764e'; c.fill(); line(c, 20, -16, 44, -16, '#7a5232', 2); fillEll(c, 32, -24, 12, 3, '#5aa9bd'); line(c, 34, -26, 24, -58, '#7a5232', 3); fillEll(c, 23, -60, 5, 4, '#7a5232');
  // the frame, and the glass door standing open
  for (const x of [-W, W]) line(c, x, 0, x, -H, '#8a5a3a', 8); line(c, -W, -H + 4, W, -H + 4, '#8a5a3a', 8);
  c.fillStyle = 'rgba(220,240,255,.28)'; c.beginPath(); c.moveTo(W + 4, -8); c.lineTo(W + 38, -16); c.lineTo(W + 38, -H + 4); c.lineTo(W + 4, -H + 12); c.fill(); c.strokeStyle = '#8a5a3a'; c.lineWidth = 3; c.stroke();
  if (heat > 0.05 && !pic) { c.globalAlpha = heat * 0.22; for (let i = 0; i < 5; i++) fillEll(c, -60 + i * 30 + Math.sin(t * 0.7 + i) * 10, -130 + Math.sin(t * 0.5 + i * 2) * 14, 44, 22, '#ffffff'); c.globalAlpha = 1; }
}
{ const list = [
  { id: 'h2sauna', text: 'Get toasty in your sauna', ev: 'sauna', n: 1, r: 2, when: () => h2Built('sauna') },
  { id: 'h2dip', text: 'Take a cold dip in the sea after the sauna', ev: 'saunadip', n: 1, r: 3, when: () => h2Built('sauna') },
]; TASKS.push(...list); for (const t of list) TASK[t.id] = t; }
MORE_HINTS.push({ id: 'sauna', text: 'Press E to throw water on the hot stones. When you are toasty, step out and swim into the sea for a cold dip.', when: () => sn.on, done: () => !!S.home2.dipped });
SMALLTALK.perla.push('A sauna? Hot air, under the sea, in MY city. You land folk are wonderful and strange.');
SMALLTALK.tam.push('I tried your sauna. My tail stayed in a bucket. Ten out of ten.');
