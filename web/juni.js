'use strict';
// Juni, the other otter. First a guest on the log, then a friend who swims along, then family.

const JUNI_LOG = { x: 462, y: -13 }, JUNI_NEST = -902;

const JUNI_FUR = { body: '#a8764b', dark: '#835636', belly: '#f3dfb8', nose: '#2c211d', paw: '#946240' };
const juni = {
  x: JUNI_LOG.x, y: JUNI_LOG.y, vx: 0, vy: 0, angle: 0, roll: 0, face: -1, mode: 'land', mx: 0, my: 0, walk: 0, hop: 0, squash: 0, joy: 0, fishT: 0, fishId: null, idle: 0, floating: 0, glide: 0, water: 1,
  trail: [], left: 0, gift: 90, paws: 0, pawT: 0, spot: null, chain: Array.from({ length: 10 }, (_, i) => ({ x: JUNI_LOG.x - i * 10, y: JUNI_LOG.y })),
};
FRIENDS.juni = { name: 'Juni', kind: 'River otter', x: JUNI_LOG.x, y: JUNI_LOG.y, r: 92, pitch: 1.35, col: '#b98555' };
SOAK.juni = ['Hihi! Wait, I can do that too!', 'Splash fight! I win!'];
SMALLTALK.juni = ['I raced a leaf today. It was very close.', 'Do you also have a pocket for your favourite stone? I have two.', 'The river sounds different next to a friend.', 'If you fall asleep first, I hold your paw. Deal?'];
QUESTS.juni = [
  { title: 'Catch 3 fish with Juni', need: { event: 'catch', n: 3 },
    ask: ['Oh! Another otter! I thought I was the only one!', 'I am Juni. I came down a side stream, and now I do not know anybody.', 'Would you show me how you fish here? Catch three and I will watch VERY closely.'], done: ['So you just go WHOOSH. I have been doing it wrong for years.', 'Can I swim along with you? Talk to me whenever you want me to come, or to wait.'], reward: { shell: 5, flag: 'buddy', text: 'Juni swims along with you now' } },
  { title: 'Float next to Juni for 10 seconds', need: { event: 'paws', n: 10 },
    ask: ['You know what otters do when they are sleepy? They hold paws, so nobody drifts away.', 'I never had anybody to hold paws with. Could we try? Just float on your back when I am with you.'], done: ['That was the best nap I ever almost had.', 'I have two of these stones. They were always meant for two otters.'], reward: { shell: 6, stone: 'twin', text: 'Friends that float together' } },
  { title: 'Build a nest for Juni at home', need: { event: 'nest', n: 1 }, onAsk: () => { S.flags.nestPlan = true; if (S.built.nest !== undefined) S.active.juni.p = 1; },
    ask: ['The log is nice, but it is a bit... wet. And it rolls.', 'Do you think there could be a small corner for me at your place? I do not snore. Much.', 'I saw a spot in the parlour, right under the picture.'], done: ['My own nest! Next to YOUR chair!', 'I will keep the pillow warm whenever you are away. Thank you, Hubert.'], reward: { shell: 10, crystal: 2, flag: 'family', text: 'Juni has moved in' } },
];
const juniHere = () => S.stats.favours >= 5;
const along = () => juniHere() && S.flags.buddy && S.buddy;
const juniHome = () => (S.built.nest !== undefined && !S.flags.junihut ? { x: JUNI_NEST, y: HUBERT.floor } : { x: JUNI_LOG.x, y: JUNI_LOG.y }); // her own house on the log, once it stands (juniden.js)
function askAlong() {
  S.buddy = !S.buddy; juni.trail = []; juni.left = 0; juni.joy = 1.6; sound.play('peep'); floatText(juni.x, juni.y - 88, S.buddy ? 'Yes! Wait for me!' : 'I will wait here'); UI.dirty = true; saveGame();
}
function settleJuni(x, y) { juni.x = x; juni.y = y; juni.vx = juni.vy = 0; juni.trail = []; juni.left = 0; juni.angle = otter.angle; juni.chain.forEach((n, i) => { n.x = x - Math.cos(juni.angle) * i * 10; n.y = y - Math.sin(juni.angle) * i * 10; }); }

// Juni follows exactly where Hubert went, a few steps behind. That works on ice, clouds and rainbows alike.
function followOtter(dt) {
  const j = juni, o = otter, T = j.trail, last = T[T.length - 1];
  if (o.mode === 'fly' || o.mode === 'ride') { const r = o.mode === 'ride'; j.mode = 'fly'; j.x = r ? o.x - 38 : B.x - 21; j.y = o.y; j.vx = r ? 0 : B.vx; j.face = 1; j.trail = []; j.left = 0; j.glide = 0; j.floating = 0; j.walk = 0; return; }
  if (j.mode === 'fly') { j.mode = o.mode; settleJuni(o.x - o.face * 20, o.y); }
  if (!last) { if (hypot(o.x - j.x, o.y - j.y) > 300) { j.mode = o.mode; settleJuni(o.x - o.face * 64, o.mode === 'land' ? o.y : o.y + 4); } T.push({ x: j.x, y: j.y, m: j.mode, d: 0, g: 0 }); }
  const q = T[T.length - 1], d = hypot(o.x - q.x, o.y - q.y);
  if (d > 420 || j.left > 2600) { j.mode = o.mode === 'nap' ? 'land' : o.mode; { const x = clamp(o.x - o.face * 64, hubertLeft() + 60, WORLD_R - 60); settleJuni(floorAt(x) < -9000 ? o.x : x, o.y); }; return; } // drifted away, or far too slow
  if (d > 4 || q.m !== o.mode) { T.push({ x: o.x, y: o.y, m: o.mode === 'nap' ? 'land' : o.mode, d, g: o.glide }); j.left += d; }
  const air = T[0].m === 'air' || T[0].m === 'slide', spare = j.left - (air ? 0 : o.mode === 'land' ? 66 : 84); let go = Math.max(0, Math.min(spare, Math.max(spare * 4.2, air ? 260 : 0) * dt)); const x0 = j.x, y0 = j.y;
  while (go > 0 && T.length > 1) { const n = T[1], r = hypot(n.x - j.x, n.y - j.y); if (r <= go + 0.01) { go -= r; j.left -= r; j.x = n.x; j.y = n.y; T.shift(); } else { j.x += (n.x - j.x) / r * go; j.y += (n.y - j.y) / r * go; j.left -= go; go = 0; } }
  if (T.length < 2) j.left = 0; j.mode = T[0].m; j.glide = j.mode === 'air' ? T[0].g : 0;
  j.vx = damp(j.vx, (j.x - x0) / dt, 12, dt); j.vy = damp(j.vy, (j.y - y0) / dt, 12, dt); if (Math.abs(j.vx) > 12) j.face = j.vx > 0 ? 1 : -1;
}
function updateJuni(dt) {
  const j = juni, o = otter; updateJuniDen(dt); if (!juniHere() || G.title) return;
  j.joy -= dt; j.fishT -= dt; j.paws = Math.max(0, j.paws - dt);
  if (along()) {
    followOtter(dt); j.spot = null;
    const still = hypot(j.vx, j.vy) < 26;
    if (j.mode === 'swim') {
      if (!still) { const want = Math.atan2(j.vy, j.vx); j.angle = turn(j.angle, want, 1 - Math.exp(-9 * dt)); } else j.angle = turn(j.angle, j.face > 0 ? 0 : Math.PI, 1 - Math.exp(-3 * dt));
      const nap = o.mode === 'swim' && o.floating > 0.9 && j.y < surfaceY(j.x) + 46 && Math.abs(j.x - o.x) < 210; // side by side, paw in paw
      j.floating = clamp(j.floating + (nap ? dt * 1.6 : -dt * 4), 0, 1);
      if (nap) { const tx = o.x - o.face * 88; if (groundY(tx) > 40) { j.x = damp(j.x, tx, 1.8, dt); j.y = damp(j.y, 7, 3, dt); j.face = -o.face; j.trail = [{ x: j.x, y: j.y, m: 'swim', d: 0, g: 0 }]; j.left = 0; if (Math.abs(j.x - tx) < 16 && j.floating >= 1) { j.paws = 0.4; j.pawT += dt; if (j.pawT > 1) { j.pawT -= 1; bus.emit('paws'); if (Math.random() < 0.35) part('heart', (j.x + o.x) / 2, -34, 0, -24, 1.8, 8, '#f3a6b4'); } } } }
    } else { j.floating = 0; j.angle = Math.atan2(j.vy * 0.8, j.vx || j.face * 20); }
    if (j.mode === 'land') j.walk += Math.abs(j.vx) * dt * 0.085;
    // Every now and then Juni finds something
    if (!G.locked && o.x > 0 && (j.gift -= dt) < 0 && (j.mode === 'swim' || j.mode === 'land')) { j.gift = rand(100, 170); const r = pick(['pebble', 'shell', 'wood', 'reed', 'flower', 'seed', seasonNow() === 2 ? 'acorn' : 'shell']); j.joy = 2; give(r, 1, j.x, j.y - 50); sound.play('peep'); floatText(j.x, j.y - 92, 'Look what I found!', '#ffe9b0'); bus.emit('junigift'); }
  } else { // at home, or wherever you asked Juni to wait
    const h = juniHome(), seen = onScreen(j.x, j.y) || onScreen(h.x, h.y); j.floating = 0; j.glide = 0;
    if (!seen || j.spot === null) { if (!seen && (j.x !== h.x || j.mode !== 'land')) { settleJuni(h.x, h.y); j.mode = 'land'; } j.spot = j.x === h.x ? 'home' : 'wait'; }
    j.vx = damp(j.vx, 0, 6, dt); j.vy = 0; if (j.mode === 'air' || j.mode === 'slide' || j.mode === 'fly') j.mode = groundY(Math.max(0, j.x)) < 0 || j.x < 0 ? 'land' : 'swim';
    if (j.mode === 'swim') { j.y = damp(j.y, 7, 2, dt); j.angle = turn(j.angle, j.face > 0 ? 0 : Math.PI, 1 - Math.exp(-3 * dt)); j.floating = 1; } else if (j.spot === 'home' && j.x > 0) j.y = JUNI_LOG.y + surfaceY(420) * 0.5;
    if (Math.abs(o.x - j.x) < 260 && j.mode === 'land') j.face = o.x > j.x ? 1 : -1;
  }
  updateChain(dt, j);
}
const juniSleeps = () => !along() && juni.spot === 'home' && asleep('juni');
function juniNear() { // while swimming along Juni does not get in the way of other things
  if (!juniHere()) return null; const d = hypot(juni.x - otter.x, (juni.y - otter.y) * 0.7), free = !along() || (otter.idle > 0.9 && d < 150); if (d > (along() ? 150 : FRIENDS.juni.r) || !free) return null;
  const busy = trackOf('juni'), q = questOf(busy), wants = q && (!S.active.juni || questReady('juni'));
  return [along() ? 90 : d, { key: 'tjuni' + (S.buddy ? 1 : 0) + (wants ? 1 : 0), label: !S.met.juni ? 'Say hello' : wants || !S.flags.buddy ? 'Talk to Juni' : along() ? 'Juni, wait here' : 'Come along, Juni!', act: () => (wants || !S.flags.buddy || !S.met.juni ? talkTo('juni') : askAlong()) }];
}

// ================================ Pictures
// Juni is drawn by the same code as Hubert, in another coat
function inJunisCoat(fn) {
  const f = { ...FUR }, o = S.outfit, p = play.on, s = squirt.on, st = S.stone; Object.assign(FUR, JUNI_FUR); S.outfit = 'juni'; play.on = false; squirt.on = false; S.stone = 'twin';
  try { fn(); } finally { Object.assign(FUR, f); S.outfit = o; play.on = p; squirt.on = s; S.stone = st; }
}
function drawJuni(c, inside) {
  const j = juni; if (!juniHere() || (j.x < -60) !== !!inside || Math.abs(j.x - G.cam.x) > G.view.w / 2 + 120) return;
  inJunisCoat(() => { if (juniSleeps()) drawNap(c, j, G.t); else drawOtter(c, j); });
  if (j.paws > 0) { const o = otter, y = surfaceY(o.x) - 15, x = (o.x + j.x) / 2, k = Math.sin(G.t * 1.4) * 1.5; c.lineCap = 'round'; c.strokeStyle = FUR.paw; c.lineWidth = 7; c.beginPath(); c.moveTo(o.x - o.face * 22, y + 2); c.quadraticCurveTo(lerp(o.x, x, 0.6), y - 15 + k, x, y - 14 + k); c.stroke(); c.strokeStyle = JUNI_FUR.paw; c.beginPath(); c.moveTo(j.x + o.face * 22, y + 2); c.quadraticCurveTo(lerp(j.x, x, 0.6), y - 15 + k, x, y - 14 + k); c.stroke(); }
}
