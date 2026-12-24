'use strict';
// The favourite stone. Otters keep one, and juggle it whenever there is nothing better to do.
// R tosses it; R again just before it lands keeps it going.

const STONES = {
  river:  { name: 'Smooth river stone', a: '#a9a59b', b: '#dad6ca', note: 'Your first one. It fits your paw exactly.' },
  heart:  { name: 'Heart stone', a: '#c9727c', b: '#f0b3b5', x: 4330, note: 'Shaped by the pond, for no reason at all.', where: 'Somewhere in the Lily Pond' },
  speck:  { name: 'Speckled stone', a: '#8fb3a6', b: '#d3e6da', x: 6120, note: 'Looks like an egg. Is not an egg. You checked.', where: 'Down in The Deep' },
  violet: { name: 'Humming stone', a: '#8f7fe0', b: '#d6ccff', x: 10175, note: 'Hold it to your ear.', where: 'Echo Grotto' },
  amber:  { name: 'Honey stone', a: '#dd9a35', b: '#ffdf94', x: 11640, note: 'Warm, even in the rain.', where: 'Blossom Bank' },
  moss:   { name: 'Striped stone', a: '#5f7f6b', b: '#e8e3c8', x: 15600, note: 'Three stripes, all of them yours.', where: 'Near the Old Mill' },
  coral:  { name: 'Coral stone', a: '#ee7f63', b: '#ffd0b5', x: 23190, note: 'Smells of summer and salt.', where: 'Coral Reef' },
  frost:  { name: 'Frost stone', a: '#8fd0ea', b: '#f2fcff', note: 'It never melts. Percy has looked into it.', where: 'Percy the penguin has one' },
  star:   { name: 'Fallen star', a: '#f6cf5c', b: '#fff8d8', x: 27330, glow: '#ffe27a', note: 'It was only waiting for somebody to make a wish.', where: 'The very bottom of the Starry Deep' },
  moon:   { name: 'Moon stone', a: '#b9c4ea', b: '#ffffff', glow: '#cfd8ff', note: 'Greta kept it for somebody who is not afraid of the dark.', where: 'Greta the anglerfish has one' },
  opal:   { name: 'Rainbow stone', a: '#6fd0c4', b: '#ffc4e6', x: 35360, glow: '#b8fff0', note: 'The mayor of Otterlantis juggled with this one.', where: 'Otterlantis, just before the gate' },
  tide:   { name: 'Tide stone', a: '#2f8f96', b: '#b6f2e4', glow: '#9ff0e0', note: 'Put it to your ear and it tells you when the tide comes in.', where: 'Marin the merotter has one' },
  cloud:  { name: 'Cloud stone', a: '#c4d3f0', b: '#ffffff', glow: '#e4ecff', note: 'Weighs nothing. You catch it anyway.', where: 'Edda the snowy owl has one' },
  candy:  { name: 'Candy cane stone', a: '#f7f1ea', b: '#d9363a', note: 'Smells of peppermint. Do not lick it in front of the others.', where: 'Nutmeg the elf has one' },
  yarn:   { name: 'Ball of yarn', a: '#e86a7a', b: '#ffc2cc', note: 'Not really a stone. Rolls beautifully. Nemo keeps trying to eat it.', where: 'Bambi the cat has one' },
  shellback: { name: 'Turtle stone', a: '#5f9a6a', b: '#d8eeb0', note: 'Has a tiny shell pattern. It arrives late everywhere, too.', where: 'Tula the sea turtle has one' },
  doubloon: { name: 'Gold doubloon', a: '#dfa22c', b: '#fff0ac', glow: '#ffe08a', note: 'Real gold. It was buried under a chair for eleven years.', where: 'Captain Tusk has one' },
  twin:   { name: 'Twin stone', a: '#d98f6a', b: '#ffe3c4', note: 'There are two of these. Juni has the other one.', where: 'Juni the otter has two of them' },
};
const stoneY = k => groundY(STONES[k].x) - 10;

function drawStone(c, id, x, y, s = 1, rot = 0) {
  const k = STONES[id] || STONES.river; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  const shape = () => {
    if (id === 'heart') { c.beginPath(); c.moveTo(0, 7); c.bezierCurveTo(-13, -1, -7, -10, 0, -4); c.bezierCurveTo(7, -10, 13, -1, 0, 7); } else if (id === 'star') { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - 1.57, r = i % 2 ? 4.6 : 9; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); } else if (id === 'frost') { c.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; c.lineTo(Math.cos(a) * 8, Math.sin(a) * 6.6); } c.closePath(); } else ell(c, 0, 0, id === 'speck' ? 6.6 : 8, id === 'speck' ? 7.6 : 6.4);
  };
  c.fillStyle = k.a; c.lineJoin = 'round'; c.strokeStyle = k.a; c.lineWidth = 2; shape(); c.fill(); c.stroke();
  c.save(); shape(); c.clip();
  if (id === 'moss' || id === 'candy') for (const d of [-4, 0, 4]) line(c, d - 2, -9, d + 2, 9, k.b, 1.8);
  if (id === 'yarn') { c.strokeStyle = k.b; c.lineWidth = 1.4; for (const r of [4, 7.5, 11]) { c.beginPath(); c.arc(-5, 6, r, -1.7, 0.3); c.stroke(); } }
  if (id === 'shellback') { c.strokeStyle = k.b; c.lineWidth = 1.2; c.beginPath(); for (let i = 0; i <= 6; i++) c.lineTo(Math.cos(i / 6 * TAU) * 4, Math.sin(i / 6 * TAU) * 4); c.stroke(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; line(c, Math.cos(a) * 4, Math.sin(a) * 4, Math.cos(a) * 11, Math.sin(a) * 11, k.b, 1.2); } }
  if (id === 'doubloon') { c.strokeStyle = '#a8741a'; c.lineWidth = 1.2; ell(c, 0, 0, 5.4, 5.2); c.stroke(); icon.heart(c, 0, 0.4, 0.2, '#a8741a'); }
  if (id === 'speck') for (let i = 0; i < 9; i++) fillEll(c, (hash(i) - 0.5) * 12, (hash(i + 5) - 0.5) * 13, 1, 1, '#4f7468');
  c.restore(); fillEll(c, -2.4, -2.4, 2.7, 1.7, k.b, -0.4); c.restore();
}

// ---- The game
const play = { on: false, u: 0, T: 0.8, streak: 0, trick: 0, from: 0, caught: false, bonk: 0, spin: 0, x: 0, y: 0, idle: 0 };
const catchTime = () => (S.perks.steady ? 0.42 : 0.3);
// Where the stone lands: 0 paws, 1 paws after a high toss, 2 nose, 3 tail or toes
function stoneSpot(trick) {
  const o = otter, f = o.face;
  if (o.mode === 'swim') { const s = surfaceY(o.x) + Math.sin(G.t * 1.4) * 2; return trick === 2 ? [o.x - f * 46, s - 24] : trick === 3 ? [o.x + f * 29, s - 24] : [o.x - f * 5, s - 21]; }
  return trick === 2 ? [o.x + f * 19, o.y - 72] : trick === 3 ? [o.x - f * 40, o.y - 18] : [o.x + f * 19, o.y - 46];
}
function stopPlay() { if (!play.on) return; play.on = false; if (play.streak > 2) floatText(otter.x, otter.y - 92, `${play.streak} in a row`); play.streak = 0; }
function toss(good) {
  play.from = play.trick; play.u = 0; play.caught = false;
  if (good) {
    play.streak++; play.T = Math.min(1.2, 0.8 + play.streak * 0.03); play.trick = play.streak < 3 ? 0 : [0, 1, 2, 1, 3][play.streak % 5]; play.idle = 0;
    sound.pluck(sound.SCALE[Math.min(8, (play.streak - 1) % 9)] * 2, 0.12); sound.play('toc'); part('spark', play.x, play.y, rand(-20, 20), -30, 0.6, 3, STONES[S.stone].b);
    S.stats.juggle = Math.max(S.stats.juggle || 0, play.streak); bus.emit('juggle', { streak: play.streak });
    if (play.streak % 5 === 0) { otter.joy = 1.4; burst('heart', otter.x, otter.y - 60, 3, 50, 1.2, 7, '#e88d8d'); floatText(otter.x, otter.y - 96, `${play.streak} in a row!`, '#ffe9b0'); if (play.streak % 10 === 0) give('shell', 1, otter.x, otter.y - 90); }
  } else { if (play.streak > 2) floatText(otter.x, otter.y - 92, `${play.streak} in a row`); play.streak = 0; play.T = 0.78; play.trick = 0; sound.play('toc'); }
}
function updatePlay(dt) {
  const o = otter, tap = input.toss && !G.locked && !UI.talkState; play.bonk -= dt;
  const top = o.mode === 'swim' && !isUnder(), calm = o.mode === 'land' || top;
  if (!play.on) {
    if (!tap) return;
    if (!calm) { if (o.mode === 'swim') floatText(o.x, o.y - 34, 'Better at the surface. Stones sink'); return; }
    play.on = true; play.trick = 0; play.streak = 0; play.idle = 0; o.vx *= 0.2; [play.x, play.y] = stoneSpot(0); toss(false); return;
  }
  if (!calm || G.locked || UI.talkState || hypot(input.x, input.y) > 0.1 || input.jump) return stopPlay();
  if (top) { o.idle = Math.max(o.idle, 2); o.vx = damp(o.vx, 0, 5, dt); }
  play.u += dt / play.T; play.idle += dt;
  const left = (1 - play.u) * play.T;
  if (tap && !play.caught) {
    if (left <= catchTime()) play.caught = true;
    else { play.streak = 0; play.bonk = 0.9; sound.play('bonk'); for (let i = 0; i < 4; i++) part('spark', o.x + o.face * 8 + rand(-12, 12), o.y - 72, rand(-50, 50), -rand(20, 70), 0.7, 3, '#ffe58a'); play.u = 0.999; play.trick = 0; play.caught = false; }
  }
  const [ax, ay] = stoneSpot(play.from), [bx, by] = stoneSpot(play.trick), u = Math.min(1, play.u), h = play.streak ? 30 + play.T * play.T * 58 * (play.trick === 1 ? 1.35 : 1) : 26;
  play.x = lerp(ax, bx, u); play.y = lerp(ay, by, u) - 4 * h * u * (1 - u); play.spin += dt * (play.trick === 1 ? 14 : 6);
  if (play.u >= 1 && play.caught) toss(true); else if (left < -0.14) toss(false);
}
function drawPlay(c) {
  if (!play.on) return;
  const [bx, by] = stoneSpot(play.trick), left = Math.max(0, (1 - play.u) * play.T), w = catchTime();
  const ready = left <= w; c.strokeStyle = css(ready ? '#ffe9b0' : '#ffffff', ready ? 0.95 : 0.35); c.lineWidth = ready ? 2.6 : 1.6; ell(c, bx, by, 11 + left * 26, 11 + left * 26); c.stroke();
  if (STONES[S.stone].glow) { c.globalAlpha = 0.5; c.drawImage(glow(STONES[S.stone].glow), play.x - 34, play.y - 34, 68, 68); c.globalAlpha = 1; }
  drawStone(c, S.stone, play.x, play.y, 0.95, play.spin);
}
function findStone(id) {
  if (S.stones.includes(id)) return;
  S.stones.push(id); S.stone = id; if (id === 'star') S.flags.starstone = true;
  sound.play('newfish'); otter.joy = 2; burst('spark', otter.x, otter.y - 20, 18, 110, 1.2, 4, STONES[id].b); bus.emit('stone', { id });
  UI.toast(`Your new favourite: ${STONES[id].name}`, `${STONES[id].note} Press R to play with it.`, 'stone:' + id); UI.dirty = true; saveGame();
}
function touchStones(bx, by) { for (const id in STONES) if (STONES[id].x && Math.abs(STONES[id].x - bx) < 44 && !S.stones.includes(id) && Math.abs(stoneY(id) - by) < 46) findStone(id); }
function drawStoneSpots(c, L, R) {
  for (const id in STONES) { const k = STONES[id]; if (!k.x || k.x < L - 40 || k.x > R + 40 || S.stones.includes(id)) continue; const y = stoneY(id), p = 0.5 + 0.5 * Math.sin(G.t * 3); c.globalAlpha = 0.35 + p * 0.25; c.drawImage(glow(k.b), k.x - 40, y - 40, 80, 80); c.globalAlpha = 1; drawStone(c, id, k.x, y, 1.15, 0.2); for (let i = 0; i < 3; i++) { const a = G.t * 0.9 + i * 2.1, q = Math.max(0, Math.sin(G.t * 2.4 + i * 2)); line(c, k.x + Math.cos(a) * 19 - 4 * q, y + Math.sin(a) * 15, k.x + Math.cos(a) * 19 + 4 * q, y + Math.sin(a) * 15, '#fffbe6', 1.5); line(c, k.x + Math.cos(a) * 19, y + Math.sin(a) * 15 - 4 * q, k.x + Math.cos(a) * 19, y + Math.sin(a) * 15 + 4 * q, '#fffbe6', 1.5); } }
}
