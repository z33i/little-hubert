'use strict';
// Things Hubert makes and places along the river. T opens the workshop, E places, X takes something back.

const MAX_PLACED = 80;

// kind: float (on the water), bed (on the river bed), land (on islands). w: how much room it needs.
const LAMPGLOW = ['#ffd98a', '#ffb3a0', '#a8f0dc', '#cfc2ff'], NOTES = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3];
const NOTENAMES = ['C', 'D', 'E', 'G', 'A', 'high C', 'high D', 'high E'];
const ITEMS = {
  raft: { name: 'Little raft', kind: 'float', w: 130, cost: { wood: 5, reed: 4 }, text: 'Somewhere to stand in the middle of the river.', box: [0, 4, 150], plat: p => ({ x: p.x, w: 124, y: -13, type: 'raft' }) },
  pad: { name: 'Water lily', kind: 'float', w: 88, cost: { reed: 5, flower: 2 }, text: 'A lily pad wherever you want one. Pip approves.', box: [0, 0, 100], plat: p => ({ x: p.x, w: 84, y: -5, type: 'pad', id: 'own' + Math.round(p.x) }) },
  bounce: { name: 'Bouncy drum', kind: 'float', w: 84, cost: { wood: 5, reed: 6, shell: 4 }, needs: 'recBounce', text: 'Land on it and fly. Hold ↑ for even more.', box: [0, 4, 96], plat: p => ({ x: p.x, w: 72, y: -17, type: 'drum' }) },
  buoy: { name: 'Lantern buoy', kind: 'float', w: 44, cost: { wood: 3, firefly: 2 }, text: 'Bobs about and lights the water at night.', box: [0, -22, 76], lamp: -36, colours: true },
  arch: { name: 'Stone arch', kind: 'bed', w: 130, cost: { pebble: 10 }, text: 'Swim through it. That is the whole idea, and it is a good one.', box: [0, -52, 150] },
  hotel: { name: 'Fish hotel', kind: 'bed', w: 100, cost: { pebble: 6, wood: 4, shell: 2 }, text: 'Fish that live nearby like to drop in.', box: [0, -38, 112] },
  lamp: { name: 'Shell lamp', kind: 'bed', w: 50, cost: { shell: 3, firefly: 3 }, text: 'A soft light for the river bed.', box: [0, -20, 64], lamp: -24, colours: true },
  bubbles: { name: 'Bubble stone', kind: 'bed', w: 56, cost: { pebble: 5, crystal: 1 }, text: 'Swim into the bubbles and your breath comes back.', box: [0, -30, 84] },
  castle: { name: 'Sandcastle', kind: 'bed', w: 92, cost: { pebble: 6, shell: 5 }, text: 'Two towers and a gate. Minnows have already moved in.', box: [0, -38, 108] },
  bell: { name: 'Singing shell', kind: 'bed', w: 46, cost: { shell: 6, crystal: 1 }, needs: 'recBell', text: 'Swim past and it plays its note. E changes the note.', box: [0, -24, 70] },
  bench: { name: 'River bench', kind: 'land', w: 80, cost: { wood: 5 }, text: 'Sit down and let an hour drift by.', box: [0, -18, 88] },
  fire: { name: 'Campfire', kind: 'land', w: 70, cost: { wood: 4, pebble: 5 }, text: 'Roast a fish under the open sky.', box: [0, -16, 82], lamp: -18 },
  post: { name: 'Lantern post', kind: 'land', w: 28, cost: { wood: 4, firefly: 2 }, text: 'So that everybody finds the way.', box: [6, -44, 104], lamp: -70, colours: true },
  jack: { name: 'Pumpkin lantern', kind: 'land', w: 36, cost: { pumpkin: 1, firefly: 1 }, text: 'Smiles all night. Pumpkins grow in the autumn garden.', box: [0, -14, 54], lamp: -14 },
  wheel: { name: 'Pinwheel', kind: 'land', w: 30, cost: { wood: 2, flower: 4 }, needs: 'recWheel', text: 'Give it a squirt and it spins like mad.', box: [0, -38, 88] },
  statue: { name: 'Otter statue', kind: 'land', w: 64, cost: { pebble: 14, crystal: 2 }, needs: 'recStatue', text: 'A very good likeness. Slightly taller than you.', box: [0, -38, 92] },
  parasol: { name: 'Beach parasol', kind: 'land', w: 78, cost: { wood: 3, reed: 4, flower: 3 }, needs: 'recParasol', text: 'Shade for one otter and one cold coconut.', box: [0, -46, 112], colours: true },
  xmas: { name: 'Little Christmas tree', kind: 'land', w: 50, cost: { wood: 4, reed: 6, flower: 2 }, needs: 'recTree', text: 'Baubles, a star, and lights that twinkle all night.', box: [0, -46, 112], lamp: -44 },
};
const ITEM_IDS = Object.keys(ITEMS), KINDS = { float: ['On the water', 'the water'], bed: ['On the river bed', 'the river bed'], land: ['On the islands', 'dry land'] };
const itemKnown = id => !ITEMS[id].needs || !!S.flags[ITEMS[id].needs];
const placing = { id: null, v: 0, x: 0, why: '' };
let ownPlats = []; // platforms among the placed things
const ownLive = {}; // per placed thing, not saved: swing, cooldown
function refreshPlaced() { ownPlats = S.placed.filter(p => ITEMS[p.id] && ITEMS[p.id].plat).map(p => ITEMS[p.id].plat(p)); for (const k in ownLive) delete ownLive[k]; }
const liveOf = p => ownLive[p.id + p.x] || (ownLive[p.id + p.x] = { cd: 0, spin: 0.6, a: 0, lit: 0 });
const itemY = (kind, x) => (kind === 'float' ? surfaceY(x) * 0.6 : groundY(x));

// ---- Making
function craft(id) {
  const k = ITEMS[id]; if (!itemKnown(id) || !canAfford(k.cost)) return sound.play('no');
  pay(k.cost); S.bag[id] = (S.bag[id] || 0) + 1; sound.play('build'); otter.joy = 1.5; bus.emit('craft', { id }); UI.dirty = true; saveGame();
}

// ---- Placing
const KEEP = [ // places that belong to somebody or something already: from, to, kinds
  [0, 150, 'float bed land'], [80, 400, 'float'], [GARDEN.x - 165, GARDEN.x + 165, 'float'], [8840, 9090, 'float bed land'], [DAM.x - 260, DAM.x + 130, 'float bed land'], [7280, 7510, 'float'], [6640, 6760, 'float'], [CAVERN.a, WARM + 60, 'float'], [35200, 36200, 'bed'], [36700, 37020, 'bed'], [37490, 37960, 'bed'], [38730, 38960, 'bed'], [39200, 39760, 'bed'], [40280, 99999, 'bed'],
];
function whyNot(id, x) {
  const k = ITEMS[id], g = groundY(x), r = k.w / 2;
  if (x < 150 || x > WORLD_R) return 'Better out on the river';
  if (k.kind === 'land' ? g > -12 : g < (k.kind === 'float' ? 40 : 70)) return `This one belongs on ${KINDS[k.kind][1]}`;
  if (k.kind === 'land' && Math.abs(groundY(x - r) - groundY(x + r)) > 22) return 'Too steep here';
  if (KEEP.some(([a, b, t]) => x + r > a && x - r < b && t.includes(k.kind))) return 'This spot is taken';
  if (S.placed.some(p => ITEMS[p.id].kind === k.kind && Math.abs(p.x - x) < (ITEMS[p.id].w + k.w) / 2 + 4)) return 'A little more room, please';
  if (k.kind === 'float' && (platforms.some(p => p.y > -110 && Math.abs(p.x - x) < (p.w + k.w) / 2 + 8) || STOPS.some(s => Math.abs(s[1] - x) < 110 + r))) return 'This spot is taken';
  if (k.kind === 'land' && (Object.keys(FRIENDS).some(f => f !== 'juni' && f !== 'rocco' && !FRIENDS[f].sky && Math.abs(FRIENDS[f].x - x) < 22 + r) || Math.abs(x - LAMP.x) < 60 || FESTS.some(f => Math.abs(f.table - x) < 24 + r))) return 'Somebody needs this spot';
  if (S.placed.length >= MAX_PLACED) return `That is ${MAX_PLACED} things already. Take one back first`;
  return '';
}
function startPlacing(id) { if (!S.bag[id]) return sound.play('no'); placing.id = id; placing.v = 0; }
function stopPlacing() { placing.id = null; sound.play('ui'); }
function placeItem() {
  const id = placing.id; if (!id) return; if (placing.why) return sound.play('no');
  const p = { id, x: Math.round(placing.x), v: placing.v }; S.placed.push(p); S.bag[id]--; if (!S.bag[id]) { delete S.bag[id]; placing.id = null; }
  const y = itemY(ITEMS[id].kind, p.x); refreshPlaced(); if (ITEMS[id].kind === 'float') splash(p.x, 0.3); else burst('dust', p.x, y - 6, 12, 80, 0.9, 7, '#d8c3a0');
  burst('spark', p.x, y - 24, 12, 90, 0.9, 3, '#ffe9b0'); sound.play('build'); otter.joy = 1.6; bus.emit('place', { id }); UI.dirty = true; saveGame();
}
function nearestPlaced(max = 60) {
  let best = null, bd = max; if (otter.x < 0) return null;
  for (const p of S.placed) { const k = ITEMS[p.id], dx = Math.abs(p.x - otter.x); if (dx > max) continue; const d = hypot(dx, (itemY(k.kind, p.x) - (k.kind === 'bed' ? 24 : 0) - otter.y) * 0.8); if (d < bd) { bd = d; best = p; } }
  return best ? [best, bd] : null;
}
function takeBack() {
  if (placing.id) return stopPlacing(); const n = nearestPlaced(); if (!n) return; const [p] = n, y = itemY(ITEMS[p.id].kind, p.x);
  S.placed.splice(S.placed.indexOf(p), 1); S.bag[p.id] = (S.bag[p.id] || 0) + 1; refreshPlaced(); sound.play('pickup', 0.8); burst('spark', p.x, y - 20, 10, 80, 0.8, 3, '#ffe9b0'); floatText(p.x, y - 60, `${ITEMS[p.id].name} is back in your bag`); S.flags.tookBack = true; UI.dirty = true; saveGame();
}

// ---- Using
function itemNear() {
  if (placing.id) return [-1, { key: 'place' + placing.id + placing.why, label: placing.why ? `${placing.why}. Esc to stop` : `Put the ${ITEMS[placing.id].name.toLowerCase()} here. Esc to stop`, act: placeItem }];
  const n = nearestPlaced(); if (!n) return null; const [p, d] = n, k = ITEMS[p.id], as = (label, act, cost) => [d + 12, { key: 'own' + p.id + p.x + label, label, act, cost }];
  if (p.id === 'bench' && otter.mode === 'land') return as('Sit for an hour', () => sitDown(p));
  if (p.id === 'fire' && otter.mode === 'land') return as(fishTotal() ? 'Roast a fish (uses 1)' : 'Warm your paws', () => roast(p));
  if (p.id === 'bell') return as(`Change the note. It sings ${NOTENAMES[p.v % 8]}`, () => { p.v = (p.v + 1) % 8; ringBell(p); saveGame(); });
  if (k.colours) return as(p.id === 'parasol' ? 'Change the colours' : 'Change the light', () => { p.v = (p.v + 1) % 4; sound.play('pickup', 1.1); saveGame(); });
  return null;
}
function ringBell(p) { const l = liveOf(p); l.cd = 0.7; l.lit = 1; sound.pluck(NOTES[p.v % 8] * 2, 0.2); sound.pluck(NOTES[p.v % 8] * 4, 0.05, 0.1); part('note', p.x, groundY(p.x) - 46, rand(-14, 14), -34, 1.8, 13, '#ffe2a0'); bus.emit('bell', { note: p.v % 8 }); }
function sitDown(p) {
  if (G.locked || G.party) return; G.locked = true; otter.x = p.x; otter.vx = 0; otter.joy = 2; sound.play('sleep'); UI.fade(true);
  setTimeout(() => { S.time += 1 / 24; updateSky(); }, 1250); setTimeout(() => { UI.fade(false); G.locked = false; bus.emit('sit'); saveGame(); }, 1500);
}
function roast(p) {
  if (!fishTotal()) { otter.joy = 2; G.warm = Math.max(G.warm, 40); burst('heart', p.x, groundY(p.x) - 50, 3, 30, 1.3, 7, '#e88d8d'); return; }
  spendFish(1); G.warm = 180; otter.joy = 2.5; sound.play('pickup', 0.8); sound.hiss(0.9, 2400, 0.14); for (let i = 0; i < 8; i++) part('steam', p.x + rand(-12, 12), groundY(p.x) - 40, rand(-6, 6), -rand(20, 40), 2, rand(6, 11), '#ffffff');
  floatText(otter.x, otter.y - 84, 'Crispy! You swim faster for a while'); bus.emit('roast'); bus.emit('cook'); UI.dirty = true;
}
function drumUp(p) { // like a lily pad with ambitions
  const o = otter; o.y = p.y - 2; o.vy = -(input.y < -0.3 || keys.has('Space') ? 860 : 700); o.squash = -0.35; o.joy = 1; o.leapFrom = o.leapTop = o.y; o.fromWater = false; setMode('air'); o.mode = 'air'; sound.play('boing'); splash(p.x, 0.3); bus.emit('drum');
}
function itemTargets(add) { for (const p of S.placed) if (p.id === 'wheel') add(p.x, groundY(p.x) - 56, 30, () => { liveOf(p).spin = Math.min(26, liveOf(p).spin + 0.7); }, false); }

function updateItems(dt) {
  const o = otter; if (G.title) return;
  if (placing.id) { const k = ITEMS[placing.id], step = o.mode === 'land' ? 46 : 0; placing.x = o.x + o.face * step; placing.why = whyNot(placing.id, placing.x); if (o.x < 0 || flying()) placing.id = null; if (!k) placing.id = null; }
  for (const p of S.placed) {
    const l = liveOf(p); l.cd -= dt; l.lit = Math.max(0, l.lit - dt); if (p.id === 'wheel') { l.spin = damp(l.spin, 0.8 + G.rain, 0.5, dt); l.a += l.spin * dt; }
    const dx = p.x - o.x; if (Math.abs(dx) > 1100) continue; const y = itemY(ITEMS[p.id].kind, p.x);
    if (p.id === 'bell' && l.cd <= 0 && Math.abs(dx) < 34 && o.y > y - 150 && o.y < y + 10 && hypot(o.vx, o.vy) > 50) ringBell(p);
    if (p.id === 'arch') { const inside = Math.abs(dx) < 16 && o.y > y - 84 && o.y < y; if (inside && l.cd <= 0) { l.cd = 2; sound.play('pickup', 1.4); for (let i = 0; i < 12; i++) part('bubble', p.x + rand(-34, 34), y - rand(8, 80), o.vx * 0.2, -20, 1.2, rand(2, 4.5)); bus.emit('arch'); } }
    if (p.id === 'bubbles') { if (Math.random() < dt * 7) bubbles.push({ x: p.x + rand(-9, 9), y: y - 26, r: rand(3, 8), ph: rand(TAU) }); if (o.mode === 'swim' && Math.abs(dx) < 44 && o.y < y && o.y > y - 230 && o.breath < 1) { o.breath = Math.min(1, o.breath + dt * 0.6); o.winded = 0; } }
    if (p.id === 'fire' && Math.random() < dt * 2) part('steam', p.x + rand(-4, 4), y - 40, rand(-4, 8), -rand(16, 30), 2.6, rand(5, 9), '#ffffff');
    if (p.id === 'hotel' && (l.call = (l.call || 0) - dt) < 0) { l.call = 3; for (const f of fishes) { const s = SPECIES[f.sp]; if (s.sky || f.flee > 0 || Math.abs(f.x - p.x) > 620 || p.x < s.x[0] || p.x > s.x[1] || Math.random() > 0.35) continue; f.tx = p.x + rand(-90, 90); f.ty = clamp(y - rand(30, 110), 20, groundY(f.tx) - 20); f.wt = rand(3, 5); } }
  }
}

// ---- The workshop panel
const itemPic = id => pic('it-' + id, 84, 84, c => { const [x, y, sz] = ITEMS[id].box, k = 84 / sz; c.scale(k, k); c.translate(sz / 2 - x, sz / 2 - y); drawItem(c, id, 0, { a: 0.5, lit: 0 }, 0, true); });
UI_PANELS.craft = () => ({
  head: ['Workshop', 'Make something, then put it in the river. X takes it back.'], cls: '',
  body: Object.keys(KINDS).map(kind => `<h3>${KINDS[kind][0]}</h3><div class="crafts">${ITEM_IDS.filter(id => ITEMS[id].kind === kind).map(id => {
    const k = ITEMS[id], n = S.bag[id] || 0; if (!itemKnown(id)) return `<div class="craft locked"><img alt="" src="${itemPic(id)}"><div><b>${k.name}</b><p>${id === 'xmas' ? 'Santa has the plans. Help him with his presents first.' : id === 'parasol' ? 'Mango the parrot has the plans.' : id === 'statue' ? 'Percy drew the plans. He brings them to the festival of the sea.' : 'Rocco sells the plans, or look for them in a treasure.'}</p></div></div>`;
    return `<div class="craft"><img alt="" src="${itemPic(id)}"><div><b>${k.name}</b><p>${k.text}</p>${costHtml(k.cost)}<div class="acts"><button class="go soft" data-craft="${id}" ${canAfford(k.cost) ? '' : 'disabled'}>Make one</button>${n ? `<button class="go" data-place="${id}">Place it${n > 1 ? ` (${n} left)` : ''}</button>` : ''}</div></div></div>`;
  }).join('')}</div>`).join('') + `<p class="note" style="margin-top:16px">${S.placed.length ? `${S.placed.length} of ${MAX_PLACED} things are out on the river.` : 'Nothing of yours stands in the river yet.'}</p>`,
});

// ================================ Pictures. Drawn with y = 0 on the water line or on the ground.
function drawItem(c, id, v, l, n, still) {
  const t = still ? 1 : G.t, col = LAMPGLOW[v % 4], m = (a, b) => mix(a, b, n); c.lineCap = c.lineJoin = 'round';
  if (id === 'raft') { for (let i = 0; i < 6; i++) { rrect(c, -62 + i * 20.8, -13, 20, 22, 7); c.fillStyle = m(i % 2 ? '#a5764e' : '#93663f', '#343a56'); c.fill(); rrect(c, -59 + i * 20.8, -11.5, 13, 5, 2.5); c.fillStyle = m('#bd9168', '#4a5070'); c.fill(); } line(c, -60, -3, 60, -3, m('#e3cf9a', '#5f6384'), 3); line(c, -60, 4, 60, 4, m('#e3cf9a', '#5f6384'), 3); }
  else if (id === 'pad') { c.save(); c.translate(0, -5); drawPad(c, 42, n); for (let i = 0; i < 7; i++) { const a = -2.8 + i * 0.42; fillEll(c, 22 + Math.cos(a) * 6, -2 + Math.sin(a) * 7, 4, 7, m(i % 2 ? '#fbe0e6' : '#f3a9bc', '#6f6a9a'), a + 1.57); } fillEll(c, 22, -4, 4, 3.4, m('#f2b84b', '#7d7090')); c.restore(); }
  else if (id === 'bounce') { rrect(c, -34, -13, 68, 27, 9); c.fillStyle = m('#b9523f', '#3f3250'); c.fill(); c.strokeStyle = m('#f3e3be', '#777a98'); c.lineWidth = 2.6; c.beginPath(); for (let i = 0; i <= 8; i++) c.lineTo(-32 + i * 8, i % 2 ? 11 : -9); c.stroke(); fillEll(c, 0, -14, 35, 6.5, m('#8d4234', '#352c48')); fillEll(c, 0, -15.5, 33, 5.2, m('#f7ecd2', '#8c8fae')); fillEll(c, 0, -15.5, 9, 1.8, m('#e2725b', '#6a5470')); }
  else if (id === 'buoy') { fillEll(c, 0, 5, 19, 10, m('#c9503f', '#4b3450')); fillEll(c, 0, 1, 19, 6, m('#f3e3be', '#7d80a0')); fillEll(c, 0, -2, 15, 4.6, m('#a5764e', '#3c4159')); line(c, 0, -4, 0, -24, m('#7c5535', '#2f3450'), 4); rrect(c, -9, -48, 18, 24, 5); c.fillStyle = col; c.fill(); line(c, 0, -46, 0, -26, 'rgba(120,80,50,.6)', 1.6); rrect(c, -11, -51, 22, 5, 2.5); c.fillStyle = m('#7c5535', '#2f3450'); c.fill(); rrect(c, -11, -27, 22, 5, 2.5); c.fill(); c.strokeStyle = m('#7c5535', '#2f3450'); c.lineWidth = 2; c.beginPath(); c.arc(0, -52, 5, Math.PI, 0); c.stroke(); }
  else if (id === 'arch') { for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { fillEll(c, s * (49 - i * 1.5), -8 - i * 17, 17 - i, 11, m(i % 2 ? '#a9a295' : '#948d80', '#39435c')); fillEll(c, s * (49 - i * 1.5) - 4, -12 - i * 17, 8, 3.6, 'rgba(255,250,230,.24)'); } for (let i = 0; i < 7; i++) { const a = Math.PI + 0.22 + i * (Math.PI - 0.44) / 6; fillEll(c, Math.cos(a) * 46, -68 + Math.sin(a) * 34, 15, 11.5, m(i % 2 ? '#948d80' : '#b0a99b', '#39435c'), a + 1.57); } for (const [x, y] of [[-40, -92], [34, -97], [-52, -40]]) fillEll(c, x, y, 13, 5, m('#7f9c62', '#35565a')); }
  else if (id === 'hotel') { c.fillStyle = m('#93663f', '#343a56'); rrect(c, -38, -60, 76, 62, 8); c.fill(); c.fillStyle = m('#c9664f', '#4b3a5c'); c.beginPath(); c.moveTo(-48, -56); c.quadraticCurveTo(0, -100, 48, -56); c.closePath(); c.fill(); for (const [x, y, r] of [[-18, -40, 11], [17, -41, 11], [-17, -13, 10], [18, -14, 11]]) { fillEll(c, x, y, r + 3, r + 3, m('#d9b283', '#5d6484')); fillEll(c, x, y, r, r, '#21404a'); fillEll(c, x, y + 4, r * 0.6, r * 0.4, 'rgba(255,220,140,.5)'); } fillEll(c, 0, -67, 6, 6, m('#f3e3be', '#7d80a0')); for (let i = 0; i < 5; i++) fillEll(c, -40 + i * 20, 1, 13, 6, m('#a6a592', '#465068')); }
  else if (id === 'lamp') { fillEll(c, 0, -2, 20, 6, m('#a6a592', '#465068')); c.globalAlpha *= 0.8; c.drawImage(glow(col), -30, -54, 60, 60); c.globalAlpha = still ? 1 : c.globalAlpha / 0.8; c.save(); c.translate(0, -18); icon.shell(c, 0, 0, 1.25); c.restore(); fillEll(c, 0, -18, 6.5, 6.5, col); fillEll(c, -1.6, -20, 2.2, 2.2, '#ffffff'); }
  else if (id === 'bubbles') { fillEll(c, 0, -6, 25, 13, m('#8497a0', '#3b4a62')); fillEll(c, -5, -11, 13, 6, m('#b4c2c6', '#566680')); fillEll(c, 1, -17, 7, 3, '#21404a'); for (const x of [-15, 14]) icon.crystal(c, x, -10, 0.34); if (still) for (const [x, y, r] of [[-2, -30, 5], [6, -42, 6.5], [-5, -56, 4]]) { c.strokeStyle = '#5fa9b8'; c.lineWidth = 1.8; ell(c, x, y, r, r); c.stroke(); } }
  else if (id === 'castle') { const a = m('#e3c58c', '#5f6484'), b = m('#cba967', '#4d5272'); c.fillStyle = b; rrect(c, -34, -32, 68, 34, 3); c.fill(); for (const x of [-32, 32]) { c.fillStyle = a; c.beginPath(); c.moveTo(x - 15, 2); c.lineTo(x - 12, -50); c.lineTo(x + 12, -50); c.lineTo(x + 15, 2); c.fill(); for (const d of [-9, 0, 9]) { c.fillRect(x + d - 3.4, -58, 6.8, 10); } fillEll(c, x, -32, 3.4, 5, '#5c4a3a'); line(c, x, -56, x, -76, m('#7c5535', '#2f3450'), 2); c.fillStyle = m('#e2725b', '#6a4a6a'); c.beginPath(); c.moveTo(x, -76); c.lineTo(x + 13, -71 + Math.sin(t * 2 + x) * 1.6); c.lineTo(x, -66); c.fill(); } c.fillStyle = a; for (let i = 0; i < 3; i++) c.fillRect(-13 + i * 10, -39, 6.6, 9); c.fillStyle = '#5c4a3a'; c.beginPath(); c.moveTo(-9, 2); c.lineTo(-9, -12); c.arc(0, -12, 9, Math.PI, 0); c.lineTo(9, 2); c.fill(); icon.shell(c, 0, -27, 0.34); }
  else if (id === 'bell') { const w = Math.sin(t * 22) * 2 * (l.lit || 0); line(c, 0, 2, 0, -16, m('#a6a592', '#465068'), 8); fillEll(c, 0, 0, 15, 5, m('#8b8b7f', '#3d4b5a')); c.save(); c.translate(w, -30); c.rotate(-0.35); const cc = ['#f3b6c8', '#f7c58a', '#f5dc7a', '#a9d98f', '#8fd6cf', '#9fb9f2', '#c3a9ee', '#eea3d6'][v % 8]; c.fillStyle = m(cc, '#5c5a86'); c.beginPath(); c.moveTo(-17, 9); c.bezierCurveTo(-21, -15, 10, -24, 21, -12); c.bezierCurveTo(26, 5, 5, 17, -17, 9); c.fill(); c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 2; for (const r of [4, 8.5]) { c.beginPath(); c.arc(3, -3, r, 0.4, 5.2); c.stroke(); } c.restore(); if (l.lit > 0) { c.globalAlpha *= l.lit; c.drawImage(glow('#ffe9b0'), -46, -76, 92, 92); } }
  else if (id === 'bench') { for (const x of [-28, 28]) line(c, x, 0, x, -18, m('#7c5535', '#2f3450'), 6); rrect(c, -38, -22, 76, 7, 3); c.fillStyle = m('#b98a5c', '#454a66'); c.fill(); for (const y of [-36, -46]) { rrect(c, -36, y, 72, 6.4, 3); c.fillStyle = m('#a5764e', '#3c4159'); c.fill(); } for (const x of [-28, 28]) line(c, x, -20, x * 1.05, -46, m('#7c5535', '#2f3450'), 5); icon.heart(c, 0, -38, 0.3, m('#e2a27e', '#6a5470')); }
  else if (id === 'fire') { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; fillEll(c, Math.cos(a) * 26, -2 + Math.sin(a) * 6, 8, 5.6, m(i % 2 ? '#a9a295' : '#8c857b', '#39435c')); } line(c, -16, -3, 13, -11, '#7c5535', 7); line(c, 16, -3, -13, -11, '#5d3d2a', 7); flame(c, 0, -5, 1.05, t); flame(c, -8, -4, 0.6, t, 3); flame(c, 8, -4, 0.62, t, 6); }
  else if (id === 'post') { line(c, 0, 2, 0, -84, m('#7c5535', '#2f3450'), 6); line(c, 0, -82, 17, -82, m('#7c5535', '#2f3450'), 5); line(c, 0, -68, 11, -82, m('#7c5535', '#2f3450'), 3); c.save(); c.translate(16, -80); c.rotate(Math.sin(t * 1.3) * 0.06); line(c, 0, 0, 0, 5, m('#7c5535', '#2f3450'), 2); rrect(c, -8, 5, 16, 19, 5); c.fillStyle = col; c.fill(); rrect(c, -10, 3, 20, 4.4, 2); c.fillStyle = m('#5d3d2a', '#262b45'); c.fill(); rrect(c, -10, 22, 20, 4, 2); c.fill(); c.restore(); fillEll(c, -5, 0, 10, 4, m('#8c857b', '#39435c')); }
  else if (id === 'jack') drawPumpkin(c, 0, -13, 1.15, n * 0.5, true);
  else if (id === 'wheel') { line(c, 0, 2, 0, -56, m('#a5764e', '#3c4159'), 4.4); c.save(); c.translate(0, -56); c.rotate(l.a || 0); ['#e2725b', '#f2b84b', '#7fb6a4', '#c98ba6'].forEach((k, i) => { c.save(); c.rotate(i * Math.PI / 2); c.fillStyle = m(k, '#50507a'); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -27); c.quadraticCurveTo(19, -23, 15, -8); c.closePath(); c.fill(); c.restore(); }); fillEll(c, 0, 0, 3.6, 3.6, m('#fff3cf', '#9a9cc0')); c.restore(); }
  else if (id === 'xmas') drawLittleTree(c, t, n);
  else if (id === 'parasol') drawParasol(c, t, n, v);
  else if (id === 'statue') { const a = m('#b1aa9d', '#4a5570'), b = m('#938c80', '#3b4560'), w = m('#cfc9bc', '#68738e'); rrect(c, -28, -13, 56, 15, 4); c.fillStyle = b; c.fill(); rrect(c, -22, -20, 44, 9, 3); c.fillStyle = a; c.fill(); fillEll(c, -18, -25, 15, 5, b, 0.2); fillEll(c, 0, -40, 14, 21, a); fillEll(c, 4, -38, 8.5, 16, w); fillEll(c, 2, -68, 13, 11, a); fillEll(c, 8, -64, 8, 6, w); fillEll(c, -6, -77, 3.6, 3.6, b); fillEll(c, 14, -67, 3, 2.3, '#5a564f'); fillEll(c, 6, -71, 1.8, 2.2, '#5a564f'); line(c, 8, -50, 18, -44, b, 6); line(c, -8, -50, -4, -38, b, 6); fillEll(c, 20, -47, 5.4, 4.6, '#8fd0c4'); fillEll(c, -10, -20, 9, 3, m('#7f9c62', '#35565a')); }
}
function drawPad(c, w, n) { fillEll(c, 0, 5, w, 8, mix('#4f7f45', '#223e4a', n)); c.fillStyle = mix('#7fb05c', '#325a56', n); c.beginPath(); c.ellipse(0, 2, w, 7, 0, 0.12, TAU - 0.22); c.lineTo(0, 2); c.fill(); c.strokeStyle = mix('#a3cc7a', '#47706a', n); c.lineWidth = 1.2; for (const a of [-2.6, -1.6, -0.7, 2.4, 1.4]) { c.beginPath(); c.moveTo(0, 2); c.lineTo(Math.cos(a) * w * 0.8, 2 + Math.sin(a) * 5); c.stroke(); } }
function drawPlaced(c, L, R, kind) {
  for (const p of S.placed) { const k = ITEMS[p.id]; if (!k || k.kind !== kind || p.x < L - 90 || p.x > R + 90) continue; const y = itemY(kind, p.x), deep = kind === 'bed' ? smooth(400, 1000, y) * 0.4 : sky.night * 0.45; c.save(); c.translate(p.x, y + (kind === 'float' ? 0 : 2)); if (kind === 'float') c.rotate(Math.sin(G.t * 1.1 + p.x) * 0.025); if (kind === 'land') c.rotate(Math.atan2(groundY(p.x + 14) - groundY(p.x - 14), 28) * 0.7); drawItem(c, p.id, p.v || 0, liveOf(p), deep); c.restore(); }
  if (placing.id && ITEMS[placing.id].kind === kind && otter.x > 0) {
    const x = placing.x, bad = !!placing.why, y = itemY(kind, x); c.save(); c.translate(x, y + (kind === 'float' ? 0 : 2)); c.globalAlpha = bad ? 0.28 : 0.62 + Math.sin(G.t * 5) * 0.12; drawItem(c, placing.id, 0, { a: G.t, lit: 0 }, 0); c.globalAlpha = 1;
    c.strokeStyle = bad ? '#f2a78f' : '#ffe9b8'; c.lineWidth = 2.4; c.setLineDash([6, 7]); ell(c, 0, 2, ITEMS[placing.id].w / 2 + 6, 8); c.stroke(); c.setLineDash([]); c.restore();
  }
}
function drawPlacingLine(c) { // from a swimming otter down to the spot on the river bed
  if (!placing.id || otter.mode === 'land' || placing.why || ITEMS[placing.id].kind !== 'bed') return; const y = groundY(placing.x); if (y - otter.y < 90) return; c.strokeStyle = 'rgba(255,233,184,.5)'; c.lineWidth = 2; c.setLineDash([3, 9]); c.beginPath(); c.moveTo(placing.x, otter.y + 24); c.lineTo(placing.x, y - 60); c.stroke(); c.setLineDash([]);
}
function itemLights(lights, L, R) {
  for (const p of S.placed) { const k = ITEMS[p.id]; if (!k || !k.lamp || p.x < L - 170 || p.x > R + 170) continue; const y = itemY(k.kind, p.x), f = p.id === 'fire' ? 1 + Math.sin(G.t * 11) * 0.04 : 1, dark = Math.max(sky.night, smooth(300, 700, y), inGrotto(p.x) ? 1 : 0); lights.push([p.x + (p.id === 'post' ? 16 : 0), y + k.lamp, (p.id === 'jack' ? 120 : 165) * f, 0.85, k.colours ? LAMPGLOW[(p.v || 0) % 4] : '#ffb35c', 0.36 * dark]); }
}
