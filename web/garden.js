'use strict';
// The floating garden in the Home Pool, and bottles with treasure maps.

const GARDEN = { x: 700, w: 300, y: -15, type: 'garden' };

const PLOTS = [-104, -38, 38, 104].map((dx, i) => ({ i, x: GARDEN.x + dx }));
// Which season a seed is planted in decides what comes out
const CROPS = [
  { name: 'strawberries', gain: { berry: 4 }, col: '#d9414e' }, { name: 'a sunflower', gain: { flower: 3, seed: 2 }, col: '#f5c03e' },
  { name: 'a pumpkin', gain: { pumpkin: 1 }, col: '#e58a35' }, { name: 'snow roses', gain: { flower: 2, pearl: 1 }, col: '#ffffff' },
];
const GROW = 75; // seconds from one watering to the next stage
const plotY = () => GARDEN.y + surfaceY(GARDEN.x) * 0.6;
function gardenNear() {
  const o = otter; if (Math.abs(o.x - GARDEN.x) > 170 || o.y > 60 || o.y < -70) return null;
  if (!S.garden) return S.stats.tasks < 4 || o.mode !== 'swim' ? null : [Math.abs(o.x - GARDEN.x) * 0.5 + 24, { key: 'garden', label: canAfford(GARDENCOST) ? 'Build a floating garden' : 'A floating garden', cost: GARDENCOST, act: buildGarden }];
  const q = PLOTS.reduce((a, b) => (Math.abs(b.x - o.x) < Math.abs(a.x - o.x) ? b : a)), d = Math.abs(q.x - o.x), p = S.garden.plots[q.i]; if (d > 34) return null;
  if (!p) return [d, { key: 'plant' + q.i, label: haveRes('seed') ? `Plant a seed (${haveRes('seed')} left)` : 'No seeds. Rocco and the reeds have some', act: () => plantSeed(q.i) }];
  if (p.stage >= 3) return [d, { key: 'reap' + q.i, label: `Pick ${CROPS[p.kind].name}`, act: () => reap(q) }];
  return p.wet ? null : [d, { key: 'dry' + q.i, kbd: 'F', label: 'Thirsty. Step back and squirt it', act: () => sound.play('no') }];
}
const GARDENCOST = { wood: 8, reed: 10 };
function buildGarden() {
  if (!canAfford(GARDENCOST)) return sound.play('no'); pay(GARDENCOST); S.garden = { plots: [null, null, null, null] }; sound.play('build'); otter.joy = 2; give('seed', 4, GARDEN.x, -60); burst('confetti', GARDEN.x, -40, 30, 190, 1.8, 5, CONFETTI);
  UI.toast('A floating garden', 'Here are four seeds. Plant them, then water them with F.', 'seed'); bus.emit('gardenbuilt'); UI.dirty = true; saveGame();
}
function plantSeed(i) { if (!haveRes('seed')) return sound.play('no'); S.inv.seed--; S.garden.plots[i] = { stage: 0, wet: 0, t: 0, kind: seasonNow() }; sound.play('pickup', 0.8); burst('dust', PLOTS[i].x, plotY() - 4, 8, 50, 0.7, 5, '#8a6a4c'); bus.emit('plant'); UI.dirty = true; }
function reap(q) {
  const p = S.garden.plots[q.i], k = CROPS[p.kind]; S.garden.plots[q.i] = null; let j = 0; for (const r in k.gain) { give(r, k.gain[r], q.x, plotY() - 46 - j * 4); j++; }
  if (Math.random() < 0.5) give('seed', 1); sound.play('catch'); otter.joy = 2; burst('spark', q.x, plotY() - 30, 14, 100, 1, 3.6, k.col); bus.emit('harvest', { kind: p.kind }); UI.dirty = true; saveGame();
}
function wetPlot(q) { const p = S.garden.plots[q.i]; p.soak = (p.soak || 0) + 0.07; if (p.soak < 1) return; p.soak = 0; p.wet = 1; p.t = 0; sound.play('pickup', 1.3); burst('spark', q.x, plotY() - 20, 10, 70, 0.9, 3, '#bfeaf0'); bus.emit('waterplot'); UI.dirty = true; }
function nextStage(q) { const p = S.garden.plots[q.i]; p.stage++; p.wet = 0; p.t = 0; p.pop = 0; if (Math.abs(otter.x - q.x) < 700 && otter.x > 0) sound.play('pop', 0.7); if (p.stage === 3 && !(G.ripeT > G.t)) { G.ripeT = G.t + 25; UI.toast('Ripe in the garden', 'Something is ready to be picked.', 'seed'); } }
const thirstyPlots = () => (S.garden ? PLOTS.filter(q => { const p = S.garden.plots[q.i]; return p && !p.wet && p.stage < 3; }) : []);
function gardenTargets(add) { for (const q of thirstyPlots()) add(q.x, plotY() - 12, 25, () => wetPlot(q), false); }
bus.on('dawn', () => { if (S.garden) for (const q of PLOTS) { const p = S.garden.plots[q.i]; if (p && p.wet && p.stage < 3) nextStage(q); } });
bus.on('gather', d => { if ((d.res === 'reed' || d.res === 'flower') && Math.random() < 0.16) give('seed', 1, otter.x, otter.y - 66); });

// ---- Bottles with treasure maps. One at a time.
const SPOTS = [
  ['home', 330, 'Right on your own doorstep. Between the cliff and the log, where you never look.'], ['reeds', 1760, 'Where the reeds stand thickest, just before the heron’s island.'], ['lily', 3640, 'Under the lilies, a hop and a half to the right of the frog.'],
  ['deep', 5060, 'Down in The Deep, on the long slope under the turtle’s rock.'], ['falls', 8270, 'Below the stepping stones, where the salmon jump over your head.'], ['blossom', 11600, 'Under the log between two islands full of petals.'],
  ['garden', 13050, 'In the old garden, right between two pillars that forgot their roof.'], ['mill', 15960, 'Downstream of the old mill. I mean upstream. The right side!'], ['bay', 17080, 'Not far from the boat in the bay. It watches over everything.'],
  ['kelp', 19620, 'In the middle of the kelp forest. Bring patience.'], ['reef', 21520, 'On the reef, left of Ollie’s island. Eight arms dug this.'], ['frost', 24210, 'Below the ice where the sea is coldest. My paws hurt.'],
  ['lagoon', 45060, 'In the warmest water I know, where the yellow fish go round and round.'], ['drop', 49760, 'Below the big waves, on the far side of the coconuts.'],
];
const bottle = { x: 0, on: false, t: 50 };
const treasure = () => (S.treasure ? { x: SPOTS[S.treasure.i][1], y: groundY(SPOTS[S.treasure.i][1]), clue: SPOTS[S.treasure.i][2], zone: ZONES.find(z => z.id === SPOTS[S.treasure.i][0]) } : null);
function openBottle() {
  const list = SPOTS.map((s, i) => i).filter(i => S.zones[SPOTS[i][0]] && i !== S.lastSpot && Math.abs(SPOTS[i][1] - otter.x) > 300); if (!list.length) return; bottle.on = false; S.treasure = { i: pick(list) }; S.flags.bottle = true; sound.play('newfish'); otter.joy = 2; bus.emit('bottle'); UI.dirty = true; saveGame(); setTimeout(() => { if (!UI.open && !UI.talkState && !G.locked) UI.show('letter'); }, 700);
}
function digNear() { const q = treasure(), o = otter; if (!q || o.mode !== 'swim') return null; const d = hypot(q.x - o.x, q.y - 14 - o.y); return d < 62 ? [d * 0.5, { key: 'dig', label: 'Dig here', act: digUp }] : null; }
function digUp() {
  const q = treasure(), n = S.dug = (S.dug || 0) + 1; S.lastSpot = S.treasure.i; S.treasure = null; bottle.t = rand(200, 320); sound.play('level'); otter.joy = 3;
  burst('dust', q.x, q.y - 10, 20, 120, 1.2, 9, '#d3b57f'); burst('spark', q.x, q.y - 24, 26, 150, 1.4, 4, '#ffe2a0');
  const plan = [['recBell', 'plans for a singing shell'], ['recBounce', 'plans for a bouncy drum'], ['recWheel', 'plans for a pinwheel']].find(([f]) => !S.flags[f]), shells = 6 + Math.floor(rand(7)); give('shell', shells); let more;
  if (plan && n % 2) { S.flags[plan[0]] = true; more = plan[1]; } else { const [r, k] = pick([['seed', 4], ['pearl', 2], ['crystal', 2]]); give(r, k); more = `${k} ${RES[r].many}`; }
  UI.toast('Treasure!', `${shells} shells and ${more}.`, 'shell'); bus.emit('treasure'); UI.dirty = true; saveGame();
}
UI_PANELS.letter = () => {
  const q = treasure(); if (!q) return { head: ['A treasure map', ''], cls: 'letter', body: '<p>The ink has run. It must have been dug up already.</p>' };
  return { head: ['A message in a bottle', ''], cls: 'letter', body: `<p class="clue">“${q.clue}”</p><img alt="A hand-drawn map with a red cross" src="${mapPic()}"><p class="note" style="margin:12px 0 0">Somewhere in: ${q.zone.name}. The red cross is on your map, too. Swim down to it and press E to dig.</p>` };
};
const mapPic = () => pic('map-' + S.treasure.i, 560, 230, c => { // the river bed around the spot, drawn with a shaky paw
  const q = treasure(), k = 0.4, X = x => 280 + (x - q.x) * k, bottom = Math.max(...[-600, -300, 0, 300, 600].map(d => groundY(clamp(q.x + d, 0, WORLD_R)))), f = Math.min(0.4, 150 / (bottom + 60)), Y = y => 56 + y * f;
  c.fillStyle = '#f1dcae'; c.fillRect(0, 0, 560, 230); c.strokeStyle = '#6b4a35'; c.lineWidth = 2.6; c.lineCap = c.lineJoin = 'round'; c.beginPath(); for (let x = 8; x <= 552; x += 6) c.lineTo(x, Y(groundY(clamp(q.x + (x - 280) / k, 0, WORLD_R))) + Math.sin(x * 0.4) * 1.1); c.stroke();
  c.strokeStyle = '#5b8f93'; c.lineWidth = 2; c.beginPath(); for (let x = 8; x <= 552; x += 5) { const wx = q.x + (x - 280) / k; if (wx < 0 || groundY(wx) < 4) c.moveTo(x, Y(0)); else c.lineTo(x, Y(0) + Math.sin(x * 0.22) * 2.4); } c.stroke();
  c.strokeStyle = '#6b4a35'; for (const p of platforms) if (Math.abs(p.x - q.x) < 660) { const x = X(p.x), w = p.w * k / 2, y = Y(p.y); c.beginPath(); if (p.type === 'pad' || p.type === 'log' || p.type === 'boat') c.ellipse(x, y, w, 4, 0, 0, TAU); else { c.moveTo(x - w, Y(groundY(p.x))); c.lineTo(x - w * 0.8, y); c.lineTo(x + w * 0.8, y); c.lineTo(x + w, Y(groundY(p.x))); } c.stroke(); }
  for (const [tx] of TREES) if (Math.abs(tx - q.x) < 660) { const x = X(tx), y = Y(groundY(tx)); line(c, x, y, x, y - 14, '#6b4a35', 2.4); c.beginPath(); c.arc(x, y - 22, 10, 0, TAU); c.stroke(); }
  const tx = 280, ty = Y(q.y) - 5; line(c, tx - 9, ty - 9, tx + 9, ty + 9, '#c23b2e', 5); line(c, tx + 9, ty - 9, tx - 9, ty + 9, '#c23b2e', 5); c.setLineDash([6, 8]); c.strokeStyle = '#c23b2e'; c.lineWidth = 2; c.beginPath(); c.moveTo(30, Y(0) - 22); c.quadraticCurveTo(170, Y(0) - 40, tx - 6, ty - 16); c.stroke();
});

function updateGarden(dt) {
  if (S.garden) for (const q of PLOTS) { const p = S.garden.plots[q.i]; if (!p) continue; p.pop = Math.min(1, (p.pop ?? 1) + dt * 1.6); if (p.stage >= 3) continue; if (!p.wet && G.rain > 0.7 && snowy() < 0.5) { p.wet = 1; p.t = 0; } if (p.wet && (p.t += dt) > GROW) nextStage(q); }
  if (G.title || S.stats.tasks < 3) return; const o = otter;
  if (!bottle.on) { bottle.t -= dt; if (bottle.t < 0 && !S.treasure && o.x > 150 && o.x < 28000 && o.mode === 'swim') { const x = o.x + G.view.w / 2 + 160; if (groundY(x) > 60 && !inGrotto(x) && !damBlocks(x, 20)) { bottle.on = true; bottle.x = x; } else bottle.t = 4; } return; }
  bottle.x -= dt * 20; if (groundY(bottle.x) < 40 || damBlocks(bottle.x, 20) || inGrotto(bottle.x) || bottle.x < 120 || Math.abs(bottle.x - o.x) > 2400) { bottle.on = false; bottle.t = 40; return; }
  if (o.mode !== 'fly' && hypot(bottle.x - o.x, o.y) < 40) openBottle();
}

// ================================ Pictures
function drawCrop(c, p, x, y, n) {
  const s = p.stage, k = p.kind, grow = (s + 0.4 + (p.wet ? Math.min(1, p.t / GROW) * 0.6 : 0)) / 3.4 * (0.75 + 0.25 * (p.pop ?? 1)), g = mix(p.wet || s > 2 ? '#6f9a44' : '#9a9a52', '#2c4a4e', n), sw = Math.sin(G.t * 1.2 + x) * 1.5; c.save(); c.translate(x, y); c.lineCap = 'round';
  if (s === 0) { line(c, 0, 0, sw * 0.4, -6 - grow * 10, g, 2.4); fillEll(c, 4, -8 - grow * 10, 5, 2.4, g, -0.5); fillEll(c, -4, -7 - grow * 10, 5, 2.4, g, 0.5); } else if (k === 1) { const h = 70 * grow; line(c, 0, 0, sw, -h, g, 3.6); for (let i = 1; i < s + 1; i++) fillEll(c, i % 2 ? 8 : -7, -h * i / 4, 9, 3.8, g, i % 2 ? -0.5 : 0.5); if (s > 1) { const r = s > 2 ? 1 : 0.5; for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; fillEll(c, sw + Math.cos(a) * 11 * r, -h + Math.sin(a) * 11 * r, 6.5 * r, 3.2 * r, mix('#f5c03e', '#6a6384', n), a); } fillEll(c, sw, -h, 7.4 * r, 7.4 * r, mix('#7a4f2c', '#2a2740', n)); } } else {
    for (let i = 0; i < 5 + s; i++) { const a = -2.9 + i * 2.7 / (4 + s), l = 34 * grow * (0.7 + hash(i) * 0.4); c.strokeStyle = g; c.lineWidth = 2.6; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(Math.cos(a) * l * 0.5, Math.sin(a) * l, Math.cos(a) * l, Math.sin(a) * l * 0.7); c.stroke(); fillEll(c, Math.cos(a) * l, Math.sin(a) * l * 0.7, 7 * grow + 2, 4.6 * grow + 1, g, a * 0.4); }
    if (k === 0 && s > 1) for (const [dx, dy] of [[-15, -8], [2, -20], [15, -9], [-5, -6]]) { const r = s > 2 ? 1 : 0.55; c.fillStyle = s > 2 ? mix('#d9414e', '#5d2f58', n) : mix('#e9e3c0', '#5f6384', n); c.beginPath(); c.moveTo(dx, dy + 8 * r); c.bezierCurveTo(dx - 9 * r, dy - 1, dx - 5 * r, dy - 6 * r, dx, dy - 4 * r); c.bezierCurveTo(dx + 5 * r, dy - 6 * r, dx + 9 * r, dy - 1, dx, dy + 8 * r); c.fill(); }
    if (k === 2 && s > 1) { const r = s > 2 ? 1 : 0.5; drawPumpkin(c, 2, -13 * r, r, n, false); }
    if (k === 3 && s > 1) for (const [dx, dy] of [[-13, -17], [4, -27], [16, -13]]) { const r = s > 2 ? 1 : 0.5; for (let i = 0; i < 5; i++) fillEll(c, dx + Math.cos(i * 1.257) * 5 * r, dy + Math.sin(i * 1.257) * 5 * r, 4.6 * r, 4.6 * r, mix('#ffffff', '#9aa8d6', n)); fillEll(c, dx, dy, 2.8 * r, 2.8 * r, '#f2c84b'); }
  }
  c.restore();
}
function drawPumpkin(c, x, y, s, n, face) {
  for (const [dx, w] of [[-9, 8], [9, 8], [-4, 8], [4, 8], [0, 7]]) fillEll(c, x + dx * s, y, w * s, 12 * s, mix(dx % 9 ? '#ec973f' : '#dd7f2d', '#5a3a50', n)); line(c, x, y - 11 * s, x + 3 * s, y - 18 * s, '#6f8a45', 3.4 * s);
  if (face) { const g = '#ffe58a'; fillEll(c, x - 6 * s, y - 2 * s, 2.6 * s, 3 * s, g); fillEll(c, x + 6 * s, y - 2 * s, 2.6 * s, 3 * s, g); c.strokeStyle = g; c.lineWidth = 2.4 * s; c.beginPath(); c.arc(x, y + 1 * s, 6 * s, 0.4, 2.74); c.stroke(); }
}
function drawGardenRaft(c, L, R) {
  if (GARDEN.x < L - 220 || GARDEN.x > R + 220) return; const n = sky.night * 0.5, y = plotY(), t = G.t; c.save(); c.lineCap = 'round';
  if (!S.garden) { if (S.stats.tasks >= 4 && Math.abs(otter.x - GARDEN.x) < 330) { c.globalAlpha = 0.5 * smooth(330, 180, Math.abs(otter.x - GARDEN.x)); c.strokeStyle = '#fff2cf'; c.lineWidth = 2; c.setLineDash([7, 8]); rrect(c, GARDEN.x - 150, y - 2, 300, 22, 8); c.stroke(); c.setLineDash([]); } c.restore(); return; }
  rrect(c, GARDEN.x - 150, y, 300, 17, 7); c.fillStyle = mix('#8a5f3f', '#2c3048', n); c.fill(); for (let i = 0; i < 10; i++) { fillEll(c, GARDEN.x - 136 + i * 30.2, y + 17, 14, 8, mix(i % 2 ? '#a5764e' : '#97693f', '#343a56', n)); } rrect(c, GARDEN.x - 148, y, 296, 5, 2.5); c.fillStyle = mix('#b98a5c', '#454a66', n); c.fill();
  for (const q of PLOTS) { const p = S.garden.plots[q.i], wetK = p && (p.wet ? 1 : p.soak || 0); rrect(c, q.x - 27, y - 9, 54, 11, 5); c.fillStyle = mix(mixArr('#8a6648', '#543a2b', wetK || 0), '#23243c', n); c.fill(); if (p) drawCrop(c, p, q.x, y - 8, n); if (p && !p.wet && p.stage < 3) { const b = Math.sin(t * 3 + q.i) * 2; rrect(c, q.x - 11, y - 74 + b, 22, 24, 9); c.fillStyle = 'rgba(255,246,223,.9)'; c.fill(); drop(c, q.x, y - 61 + b, 1.05, '#5fb0c6'); } if (p && p.stage > 2 && Math.random() < 0.03) part('spark', q.x + rand(-18, 18), y - rand(10, 40), 0, -14, 0.9, 2.6, '#ffe9b0'); }
  c.restore();
}
function drawBottle(c, L, R) {
  const q = treasure(), t = G.t;
  if (q && q.x > L - 40 && q.x < R + 40) { const k = 0.5 + 0.5 * Math.sin(t * 2.4); c.save(); c.translate(q.x, q.y - 3); c.lineCap = 'round'; c.globalAlpha = 0.75; fillEll(c, 0, 4, 30, 9, '#d9be88'); line(c, -11, -6, 11, 8, '#c23b2e', 5.5); line(c, 11, -6, -11, 8, '#c23b2e', 5.5); c.globalAlpha = 0.25 + k * 0.3; c.drawImage(glow('#ffe2a0'), -50, -50, 100, 100); c.restore(); if (Math.random() < 0.04) part('bubble', q.x + rand(-14, 14), q.y - 8, 0, -30, 1.6, rand(2, 4)); }
  if (!bottle.on || bottle.x < L - 40 || bottle.x > R + 40) return; const y = surfaceY(bottle.x) + 1; c.save(); c.translate(bottle.x, y); c.globalAlpha = 0.4; c.drawImage(glow('#fff2c8'), -42, -42, 84, 84); c.globalAlpha = 1; c.rotate(-0.5 + Math.sin(t * 1.5) * 0.14); rrect(c, -15, -8, 25, 16, 7); c.fillStyle = 'rgba(140,205,185,.88)'; c.fill(); rrect(c, -10, -4.4, 15, 9, 2); c.fillStyle = '#f4e3b8'; c.fill(); c.fillStyle = 'rgba(140,205,185,.88)'; c.fillRect(9, -3.6, 8, 7.2); rrect(c, 16, -4.4, 6, 8.8, 2); c.fillStyle = '#a5764e'; c.fill(); line(c, -10, -5.5, 3, -5.5, 'rgba(255,255,255,.75)', 1.8); c.restore();
}
