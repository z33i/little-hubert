'use strict';
// The North Pole: a snowy mountain top high above Frost Bay, with Santa, Rudolph and the elves.
// Rudolph's sleigh hovers over the Home Pool and takes Hubert there and back.

const POLEZ = { id: 'pole', name: 'North Pole', a: 22500, b: 26500 };
const POND = { x: 25620, w: 470 }, hillock = x => -2400 - 26 * Math.sin((x - 22700) * 0.0017) - 14 * Math.sin(x * 0.0049 + 1);
const poleY = x => lerp(hillock(x), hillock(POND.x), smooth(340, 236, Math.abs(x - POND.x)));
const POLEPLATS = [{ x: POND.x, y: poleY(POND.x), w: POND.w, type: 'sheet', sky: true, hump: 0, k: 0 }, { x: 24500, y: -2400, w: 4000, type: 'pole', sky: true, hump: 0, k: 0 }];
const overPole = (x, y) => x > 20000 && x < 29000 && y < SKYLINE;
const atPole = () => overPole(otter.x, otter.y);
const poleHere = () => smooth(20800, 21800, G.cam.x) * smooth(28200, 27200, G.cam.x) * smooth(-1500, -2000, G.cam.y);
function poleSky() { // in December it never gets quite light up here
  const k = poleHere(); if (k <= 0) return;
  sky.top = mixArr(sky.top, '#141b4d', 0.86 * k); sky.hor = mixArr(sky.hor, '#6a64a8', 0.78 * k); sky.night = lerp(sky.night, Math.max(sky.night, 0.74), k);
}

// ================================ The sleigh. x, y is the middle of its runners
const sleigh = { x: 185, y: -46, at: 'home', ride: null, swing: 0, snap: false };
const HALTS = { home: [185, -46], pole: [22850, poleY(22850) - 3] };
function hitch() { const f = FRIENDS.rudolph; f.x = sleigh.x + 122; f.y = sleigh.y + 2; f.sky = sleigh.at === 'pole' || sleigh.y < SKYLINE; }
function placeSleigh(at) { sleigh.at = at; [sleigh.x, sleigh.y] = HALTS[at]; sleigh.ride = null; sleigh.swing = 0; hitch(); }
const BELLSONG = [[659.3, 0], [659.3, 1], [659.3, 2], [659.3, 4], [659.3, 5], [659.3, 6], [659.3, 8], [784, 9], [523.3, 10], [587.3, 11.5], [659.3, 12]];
const jingle = (vol = 0.11) => BELLSONG.forEach(([f, t]) => sound.pluck(f * 2, vol, t * 0.19));
function boardSleigh() {
  if (G.locked || G.party || UI.talkState || UI.open || sleigh.ride) return;
  stopPlay(); placing.id = null; G.locked = true; setMode('ride'); Object.assign(otter, { vx: 0, vy: 0, joy: 4, face: 1, breath: 1, winded: 0 });
  sleigh.ride = { to: sleigh.at === 'home' ? 'pole' : 'home', t: 0, x: sleigh.x, y: sleigh.y, landing: false, dark: false }; sound.play('whee'); jingle();
}
function updateRide(dt) {
  if (basket.ride) return updateLift(dt); if (ferry.ride) return updateFerry(dt); if (ship.on) return updateSail(dt);
  const r = sleigh.ride, o = otter; if (!r) { setMode('air'); return; } r.t += dt;
  if (!r.landing) {
    const k = clamp(r.t / 2.9, 0, 1); sleigh.x = r.x + 980 * k * k; sleigh.y = r.y - 620 * Math.pow(k, 1.8) - Math.sin(k * 9) * 6; sleigh.swing = -0.3 * smooth(0, 0.5, k);
    if (r.t > 1.7 && !r.dark) { r.dark = true; UI.fade(true); }
    if (r.t > 2.95) { r.landing = true; r.t = 0; sleigh.at = r.to; [r.x, r.y] = HALTS[r.to]; UI.fade(false); sleigh.snap = true; }
  }
  if (r.landing) { // to the pole in a wide arc, to the river straight down, because of the cliff
    const k = smooth(0, 2.6, r.t), q = 1 - k, up = r.to === 'pole'; sleigh.x = r.x + (up ? -620 * q : Math.sin(k * 7) * 16 * q); sleigh.y = r.y - (up ? 300 : 430) * q * q; sleigh.swing = up ? 0.2 * q : 0;
  }
  Object.assign(o, { x: sleigh.x + 6, y: sleigh.y - 20, vx: 0, vy: 0, angle: 0, face: 1, breath: 1, joy: 1 }); hitch(); resetChain();
  if (sleigh.snap) { sleigh.snap = false; updateCamera(0, true); updateSky(); }
  if (Math.random() < dt * 40) part('spark', sleigh.x - 70 + rand(-10, 60), sleigh.y + rand(-6, 8), rand(-90, -20), rand(-10, 40), rand(0.6, 1.3), rand(2, 4), pick(['#ffe9b0', '#ffffff', '#ffc2b4']));
  if (!r.landing || r.t < 2.65) return;
  const to = r.to; placeSleigh(to); G.locked = false;
  if (to === 'pole') { o.y = poleY(o.x); setMode('land'); o.landedPlat = POLEPLATS[1]; burst('dust', sleigh.x, sleigh.y, 16, 120, 1, 8, '#ffffff'); } else { o.y = 8; setMode('swim'); splash(o.x, 0.5); }
  resetChain(); bus.emit('sleigh', { to }); UI.dirty = true; saveGame();
}
function poleNear() {
  const o = otter, out = []; if (o.mode === 'ride' || o.x < -60) return null;
  { const d = hypot(sleigh.x - o.x, (sleigh.y - o.y) * 0.6); if (d < 92) out.push([d, { key: 'sleigh' + sleigh.at, label: sleigh.at === 'home' ? 'Ride the sleigh to the North Pole' : 'Ride the sleigh home', act: boardSleigh }]); }
  if (atPole() && Math.abs(o.x - ADVENT.x) < 52 && S.advent !== S.day) out.push([Math.abs(o.x - ADVENT.x), { key: 'advent', label: 'Open today’s little door', act: openDoor }]);
  return out.sort((a, b) => a[0] - b[0])[0] || null;
}

// ================================ Who lives here
Object.assign(FRIENDS, {
  rudolph: { name: 'Rudolph', kind: 'Reindeer', x: 307, y: -44, r: 100, pitch: 0.85, col: '#e2473c', top: 150, h: 62, pole: true },
  santa: { name: 'Santa', kind: 'Santa', x: 24815, y: poleY(24815), r: 105, pitch: 0.5, col: '#c8353a', top: 158, h: 60, pole: true, sky: true },
  nutmeg: { name: 'Nutmeg', kind: 'Elf', x: 23760, y: poleY(23760), r: 95, pitch: 1.6, col: '#3f8f5f', top: 114, h: 34, pole: true, sky: true },
  tinsel: { name: 'Tinsel', kind: 'Elf', x: 24060, y: poleY(24060), r: 95, pitch: 1.75, col: '#e0a83c', top: 114, h: 34, pole: true, sky: true },
  jingles: { name: 'Jingles', kind: 'Elf', x: 25310, y: poleY(25310), r: 95, pitch: 1.95, col: '#5f8fd0', top: 114, h: 34, pole: true, sky: true },
});
SMALL_HOURS.push('rudolph', 'santa', 'nutmeg', 'tinsel', 'jingles'); // December is no time for early nights
Object.assign(SOAK, {
  santa: ['Ho ho ho! Right in the beard!', 'That one goes on the list. The other list.'], rudolph: ['Careful! The nose is electric. Probably.', 'Brrr! Again!'],
  nutmeg: ['Not on the toys! The glue is still wet!', 'Wetter. The glue is now wetter.'], tinsel: ['My glitter! It is EVERYWHERE now. Oh. Nice, actually.', 'Eek!'], jingles: ['SNOWBALL FIGHT! Wait, that is water!', 'Missed me! No? No. Fine.'],
});
Object.assign(SMALLTALK, {
  santa: ['Otters are always on the nice list. There was one incident with a salmon. We do not talk about it.', 'I have been up since November.', 'The kettle is always on. Help yourself, it warms the cheeks.', 'Do you know how hard it is to wrap a canoe?'],
  rudolph: ['They used to laugh. Now they ask me for directions.', 'Fog is my favourite weather. Everybody is so polite in fog.', 'Climb in whenever you like. I know the way, up and down.', 'It does not blink. It twinkles. Big difference.'],
  nutmeg: ['Three hundred and twelve wooden otters. All of them smiling. I checked.', 'Somebody wished for “something nice”. SOMETHING NICE. How do you build that?', 'Sawdust is just wood confetti.'],
  tinsel: ['There is no such thing as too much. I have looked.', 'The ladder is safe. I fell off only twice today.', 'You have a very good height for a bauble.'],
  jingles: ['I am on my break. I have been on my break since Tuesday.', 'Run at the pond, then do NOTHING. That is the whole trick.', 'My hat has a bell so that they can find me. I keep taking it off.'],
});
Object.assign(QUESTS, {
  santa: [
    { title: 'Find 5 lost presents along the river', need: { event: 'gift', n: 5 }, onAsk: () => { S.active.santa.p = S.gifts.length; },
      ask: ['Ho ho ho! An otter! Come in, come in. Well, come closer. We are already outside.', 'I have a small problem. The sack had a hole. Five presents fell out, somewhere between your Home Pool and Beaver Bend.', 'You know that river better than anybody. Look for something that sparkles. They are on your map.'], done: ['All five! And only one of them is a little soggy!', 'Here, this was my second best hat. It has been around the world more often than most geese.'], reward: { shell: 10, outfit: 'santahat' } },
    { title: 'Bring presents to 4 neighbours', need: { event: 'given', n: 4 }, onAsk: () => { S.active.santa.p = S.given.length; },
      ask: ['Now somebody has to deliver them. I would go myself, but I do not fit between the reeds.', 'Take this little sack. Talk to four of your neighbours along the river, and hand each of them a present.'], done: ['They liked them? All of them? Ho ho! I was worried about the socks.', 'These two little trees are for you. And the plans, so that you can make more of them in your workshop.'], reward: { shell: 12, crystal: 3, flag: 'recTree', item: ['xmas', 2, 'two little Christmas trees'] } },
  ],
  rudolph: [
    { title: 'Six cherries for Rudolph', need: { items: { cherry: 6 } },
      ask: ['Hello! Yes, it is real. Yes, it glows. No, you may not press it.', 'I am Rudolph. The sleigh is right behind me. Climb in whenever you want to see the North Pole.', 'Do you have a snack for the road? I like cherries. They go with my face.'], done: ['Mmmh! Cherries! Same colour, see?', 'I have a spare. Nose, I mean. It lights up, so you will never lose your way in the dark.'], reward: { shell: 6, outfit: 'rednose' } },
    { title: 'Find 3 sleigh bells in the snow', need: { event: 'sleighbell', n: 3 }, onAsk: () => { S.active.rudolph.p = S.bells.length; },
      ask: ['Listen. The sleigh hardly jingles any more! I lost three bells in the snow, up at the North Pole.', 'They must be under those heaps. A good squirt of water melts them. There is a warm kettle next to Santa, if your cheeks run dry.'], done: ['JINGLE! That is the sound! Now it is Christmas!', 'Next time we fly, listen closely.'], reward: { shell: 8, crystal: 2, text: 'The sleigh jingles again' } },
  ],
  nutmeg: [
    { title: 'Wood and reeds for the toy workshop', need: { items: { wood: 6, reed: 6 } },
      ask: ['Mind the sawdust! Nutmeg, head of toys. Also the only one in toys today.', 'I am making wooden otters, and I have run out of otter. I mean wood. Six pieces of driftwood, and six reeds for the whiskers?'], done: ['Look at that whisker quality! The children will be thrilled. Or tickled.', 'This one is made of sugar. Please do not lick it in front of the others.'], reward: { shell: 7, stone: 'candy' } },
  ],
  tinsel: [
    { title: 'Decorate the giant tree', need: { items: { flower: 4, shell: 4, pebble: 4 } },
      ask: ['Look at it! LOOK AT IT! The biggest tree in the world, and it is completely NAKED!', 'All the baubles rolled off the mountain. Could you bring me something pretty from your river? Four flowers, four shells, four shiny pebbles. I will do the rest.'], done: ['Stand back. Further. FURTHER. Now!', '... I am not crying. That is glitter.'], reward: { pearl: 2, shell: 4, flag: 'bigtree', text: 'The giant tree is shining' } },
  ],
  jingles: [
    { title: 'Jump through 4 wreaths', need: { event: 'wreath', n: 4, test: d => d.fresh }, onAsk: () => { WREATHS.forEach(w => { w.on = 0; }); },
      ask: ['Psst. Are you busy? I am not. I should be. But I hung up four wreaths around the pond, and they are exactly otter-sized.', 'Run, slide, jump. Right through the middle. I will hold up numbers!'], done: ['Nine! Ten! Nine! Another ten!', 'I only have two hands, so that took a while. Here, you won.'], reward: { shell: 7, crystal: 2 } },
  ],
});

// ================================ Things to find and do
const GIFTS = [[800, 'bed'], [2095, 'land'], [4030, 'land'], [5050, 'float'], [6962, 'land']].map(([x, k], i) => ({ x, k, i, col: ['#c8353a', '#3f8f5f', '#e0a83c', '#5f8fd0', '#9a62c4'][i] }));
const giftY = q => (q.k === 'float' ? surfaceY(q.x) + 4 : groundY(q.x) + 1);
const giftsOut = () => !!S.active.santa && !S.quests.santa;
const GIFTLINES = ['For ME? From the real Santa? I have to sit down.', 'A present! I will not open it before Christmas. I am opening it.', 'How did he know? I told nobody! Well. I told everybody.', 'It rattles! I love it when they rattle.', 'You came all this way to bring me this? Come here, you.'];
function giveGift(id) { // true when this neighbour just got a present
  if (!S.active.santa || S.quests.santa !== 1 || questReady('santa') || FRIENDS[id].pole || S.given.includes(id)) return false;
  S.given.push(id); const p = friendPos(id); otter.joy = 2; bus.emit('given', { id }); UI.dirty = true;
  UI.talk(id, [GIFTLINES[(S.given.length - 1) % GIFTLINES.length]], () => { sound.play('newfish'); burst('confetti', p.x, p.y - 50, 22, 170, 1.8, 5, CONFETTI); burst('heart', p.x, p.y - 60, 5, 50, 1.6, 8, '#e88d8d'); saveGame(); }); return true;
}
const HEAPS = [23340, 24320, 26230].map((x, i) => ({ x, y: poleY(x), i, m: 1 }));
const heapThere = h => !S.bells.includes(h.i);
const bellHunt = () => !!S.active.rudolph && S.quests.rudolph === 1;
const WREATHS = [25190, 25480, 25760, 26030].map((x, i) => ({ x, y: poleY(x) - 96, i, on: 0, k: 0 }));
const ADVENT = { x: 24420 }, KETTLE = { x: 24910 };
let kettleT = 0, caught = false;
function openDoor() {
  if (S.advent === S.day) return; S.advent = S.day; const [r, n] = pick([['shell', 6], ['cherry', 4], ['crystal', 2], ['pearl', 1], ['seed', 3], ['flower', 4]]);
  give(r, n, ADVENT.x, poleY(ADVENT.x) - 110); sound.play('chime'); otter.joy = 2; burst('spark', ADVENT.x, poleY(ADVENT.x) - 60, 18, 120, 1.3, 4, '#ffe2a0'); UI.toast('Behind today’s little door', `${n > 1 ? n : 'One'} ${n > 1 ? RES[r].many : RES[r].name}. There is a new door every day.`, r); bus.emit('advent'); UI.dirty = true; saveGame();
}
function touchPole(bx, by) {
  if (giftsOut()) for (const q of GIFTS) if (!S.gifts.includes(q.i) && Math.abs(q.x - bx) < 44 && Math.abs(giftY(q) - 16 - by) < 54) { const n = S.gifts.push(q.i); sound.play('newfish'); otter.joy = 2; burst('spark', q.x, giftY(q) - 16, 18, 110, 1.2, 4, '#ffe2a0'); if (n < 5) floatText(q.x, giftY(q) - 70, `${n} of 5 presents`); bus.emit('gift'); UI.dirty = true; saveGame(); }
  if (!atPole() || otter.mode !== 'air') return;
  for (const w of WREATHS) if (w.k <= 0 && Math.abs(w.x - otter.x) < 20 && Math.abs(w.y - otter.y) < 44) { const fresh = !w.on; w.k = 1; w.on = 1; otter.joy = 1.5; sound.play('pickup', 1.3); sound.pluck(sound.SCALE[w.i + 3] * 2, 0.14); burst('spark', w.x, w.y, 16, 140, 1.1, 4, ['#ffe2a0', '#ff9d8d', '#b6f2c4']); floatText(w.x, w.y - 64, pick(['Nine!', 'Ten!', 'Nine and a half!', 'Ten! With whiskers!'])); bus.emit('wreath', { fresh }); }
}
function poleTargets(add) {
  if (!atPole()) return;
  for (const h of HEAPS) if (heapThere(h)) add(h.x, h.y - 20, 40, () => {
    if (h.m <= 0) return; h.m -= 0.03; if (Math.random() < 0.3) part('dust', h.x + rand(-22, 22), h.y - 20, rand(-40, 40), -rand(20, 60), 0.8, rand(4, 8), '#ffffff'); if (h.m > 0) return;
    h.m = 0; const n = S.bells.push(h.i); sound.play('chime'); otter.joy = 2; burst('spark', h.x, h.y - 24, 20, 130, 1.3, 4, '#ffe2a0'); floatText(h.x, h.y - 70, n < 3 ? `Jingle! ${n} of 3 bells` : 'Jingle! That was the last one'); bus.emit('sleighbell'); UI.dirty = true; saveGame();
  }, false);
}
const poleAims = () => (atPole() ? HEAPS.filter(heapThere).map(h => [h.x, h.y - 18]) : []);
const poleHit = j => j.y < SKYLINE && j.x > POLEZ.a && j.x < POLEZ.b && j.y > poleY(j.x);

// Elves with things to do: from, to, speed, kind
const ELFCOLS = [['#3f8f5f', '#c8353a', '#f2c6a4', '#b5652f'], ['#c8353a', '#3f8f5f', '#d9a07a', '#3d2a22'], ['#8a5fc0', '#e0a83c', '#f6d3b4', '#e2b04a'], ['#5f8fd0', '#f2efe4', '#a8714c', '#2b211d'], ['#d9772f', '#3f8f5f', '#f2c6a4', '#8d4a2a']];
const HELPERS = [[23860, 24000, 40, 'carry'], [24270, 24750, 46, 'carry'], [25440, 25800, 120, 'skate'], [25500, 25760, 90, 'skate'], [23380, 23480, 22, 'broom']].map(([a, b, v, kind], i) => ({ a, b, v, kind, i, x: lerp(a, b, hash(i)), dir: i % 2 ? 1 : -1, wait: 0, hi: 0 }));
function updatePole(dt) {
  const o = otter; kettleT -= dt; for (const w of WREATHS) w.k = Math.max(0, w.k - dt * 0.8); for (const h of HEAPS) if (heapThere(h)) h.m = Math.min(1, h.m + dt * 0.02);
  if (sleigh.ride && o.mode !== 'ride') { placeSleigh('home'); G.locked = false; UI.fade(false); } // a new river in the middle of a ride
  if (!sleigh.ride) {
    if (sleigh.at === 'pole' && (G.title || o.y > -900)) placeSleigh('home'); else if (sleigh.at === 'home' && atPole() && o.mode === 'land') placeSleigh('pole');
    if (sleigh.at === 'home') { sleigh.x = G.title ? 600 : HALTS.home[0]; sleigh.y = HALTS.home[1] + Math.sin(G.t * 1.5) * 4; sleigh.swing = Math.sin(G.t * 1.1) * 0.02; hitch(); }
  }
  if (G.title) return;
  if (!S.flags.sleighSeen && !G.locked && !UI.open && !UI.talkState && sleigh.at === 'home' && o.x > 0 && o.x < 1400 && o.y > -900) { S.flags.sleighSeen = true; jingle(0.07); UI.toast('Do you hear bells?', 'A sleigh is hovering over the Home Pool, right outside your front door.', 'heart'); }
  if (!overPole(G.cam.x, G.cam.y)) return;
  for (const h of HELPERS) {
    h.hi = damp(h.hi, Math.abs(h.x - o.x) < 90 && h.kind !== 'skate' ? 1 : 0, 5, dt); if ((h.wait -= dt) > 0) continue;
    h.x += h.dir * h.v * (1 - h.hi) * dt; if (h.x > h.b || h.x < h.a) { h.x = clamp(h.x, h.a, h.b); h.dir *= -1; h.wait = h.kind === 'skate' ? 0 : rand(0.8, 2.4); }
  }
  if (o.mode === 'land' && Math.abs(o.x - KETTLE.x) < 56 && o.water < 1) { if (o.water < 0.6 && kettleT < 0) { kettleT = 3; floatText(o.x, o.y - 88, 'Warm cheeks, full again'); sound.play('pickup', 1.2); } o.water = Math.min(1, o.water + dt * 2); }
  // Rudolph keeps an eye on anybody who has never been to Frost Bay
  if (o.mode === 'air' && !S.zones.frost && !G.locked && (o.x < POLEZ.a || o.x > POLEZ.b) && o.y > -2340) { caught = true; drift(() => { placeAtHome(); arriveAtPole(); setTimeout(() => floatText(otter.x, otter.y - 96, 'Rudolph caught you!'), 500); }); }
  if (caught) o.vy = Math.min(o.vy, 50);
}
function arriveAtPole() { caught = false; placeSleigh('pole'); Object.assign(otter, { x: 22760, y: poleY(22760), mode: 'land', face: 1, landedPlat: POLEPLATS[1] }); }

// ================================ Pictures
function drawFir(c, x, y, h, snow = 1, col = '#2f6b57') {
  c.save(); c.translate(x, y); rrect(c, -h * 0.045, -h * 0.14, h * 0.09, h * 0.16, 3); c.fillStyle = '#6a4a38'; c.fill(); c.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const b = -h * (0.1 + i * 0.2), w = h * (0.31 - i * 0.062), t = b - h * 0.34; c.fillStyle = css(i % 2 ? mixArr(col, '#ffffff', 0.07) : col);
    c.beginPath(); c.moveTo(0, t); c.quadraticCurveTo(w * 0.35, b - h * 0.1, w, b); c.quadraticCurveTo(w * 0.5, b + h * 0.035, 0, b + h * 0.02); c.quadraticCurveTo(-w * 0.5, b + h * 0.035, -w, b); c.quadraticCurveTo(-w * 0.35, b - h * 0.1, 0, t); c.fill();
    if (snow) { c.strokeStyle = '#eef5ff'; c.lineWidth = h * 0.022; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * w * 0.95, b - h * 0.004); c.quadraticCurveTo(s * w * 0.55, b - h * 0.05, s * w * 0.3, b - h * 0.13); c.stroke(); } }
  }
  c.restore();
}
function drawGiftBox(c, x, y, s, col, rib = '#ffe6a4') { c.save(); c.translate(x, y); c.scale(s, s); rrect(c, -13, -22, 26, 22, 3); c.fillStyle = col; c.fill(); rrect(c, -15, -25, 30, 8, 3); c.fillStyle = mix(col, '#ffffff', 0.16); c.fill(); c.fillStyle = rib; c.fillRect(-2.6, -25, 5.2, 25); fillEll(c, -5, -28, 6, 3.6, rib, 0.5); fillEll(c, 5, -28, 6, 3.6, rib, -0.5); fillEll(c, 0, -26.6, 2.6, 2.6, mix(rib, '#b9773a', 0.3)); c.restore(); }
function drawTopStar(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - 1.57, q = i % 2 ? r * 0.46 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); }
const BAUBLE = ['#e2473c', '#ffd25e', '#6fb4ee', '#f59ac0', '#8fe0a8'];
function drawLittleTree(c, t, n) { // the one for the workshop
  drawFir(c, 0, 0, 92, 0, mixArr('#2f7a58', '#1f3550', n * 0.7));
  for (const [x, y, k] of [[-14, -18, 0], [4, -24, 1], [19, -15, 2], [-8, -42, 3], [9, -45, 4], [-3, -62, 1], [5, -70, 0]]) { const q = 0.6 + 0.4 * Math.sin(t * 2.4 + k * 1.7 + x); c.globalAlpha = 0.55 * q; c.drawImage(glow(BAUBLE[k]), x - 11, y - 11, 22, 22); c.globalAlpha = 1; fillEll(c, x, y, 3.4, 3.4, BAUBLE[k]); }
  drawTopStar(c, 0, -94, 8.5, '#ffdf7a');
}
function drawSanta(c, t, talk, happy, eye) {
  const b = Math.sin(t * 1.5) * 1.4, R = '#c8353a', D = '#a3272e', W = '#fffaf2', K = '#3a2c2c'; c.lineCap = c.lineJoin = 'round';
  for (const x of [-13, 12]) { rrect(c, x - 9, -20, 18, 16, 5); c.fillStyle = D; c.fill(); rrect(c, x - 10, -10, 23, 11, 5); c.fillStyle = K; c.fill(); }
  const arm = (x, a, col) => { c.save(); c.translate(x, -62 + b); c.rotate(a); fillEll(c, 0, 14, 9, 17, col); fillEll(c, 0, 27, 9.4, 4.4, W); fillEll(c, 0, 34, 7.6, 7.6, '#3f8f5f'); c.restore(); }; arm(-26, 0.5 + Math.sin(t * 1.5) * 0.05, D);
  fillEll(c, 0, -45 + b, 34, 33, R); fillEll(c, 0, -19 + b * 0.5, 31, 6.4, W); c.strokeStyle = K; c.lineWidth = 8; c.beginPath(); c.moveTo(-31, -38 + b); c.quadraticCurveTo(2, -27 + b, 31, -38 + b); c.stroke();
  rrect(c, 1, -39 + b, 14, 12, 3); c.fillStyle = '#f0c35e'; c.fill(); rrect(c, 4.6, -35.6 + b, 7, 5.4, 1.6); c.fillStyle = K; c.fill(); arm(25, happy ? -2.5 + Math.sin(t * 9) * 0.3 : -0.55 - Math.sin(t * 1.5) * 0.05, D);
  fillEll(c, 4, -92 + b, 18, 16, '#f2c6a4'); // face, then lots of beard
  for (const [x, y, r] of [[-12, -84, 10], [-9, -74, 12], [2, -67, 14], [14, -72, 12], [19, -82, 9], [5, -76, 13]]) fillEll(c, x, y + b, r, r, W);
  fillEll(c, 10, -78.5 + b + (talk > 0 ? 1.4 : 0), 4.6, talk > 0 ? 3.6 : 1.5, '#b9574e'); for (const [x, a] of [[2, 0.28], [18, -0.28]]) fillEll(c, x, -84.6 + b, 9, 4.6, W, a);
  fillEll(c, 11.5, -90 + b, 4.6, 4, '#e8a488'); fillEll(c, -1, -89 + b, 4, 2.6, 'rgba(226,100,90,.45)'); eye(5, -96 + b, 2.1); eye(16.5, -96 + b, 2.1); for (const x of [4.4, 17]) line(c, x - 3.4, -101 + b, x + 3.4, -102 + b, W, 3);
  c.fillStyle = R; c.beginPath(); c.moveTo(-15, -104 + b); c.bezierCurveTo(-12, -136 + b, 20, -134 + b, 23, -104 + b); c.closePath(); c.fill(); c.strokeStyle = R; c.lineWidth = 13; c.beginPath(); c.moveTo(-1, -118 + b); c.quadraticCurveTo(-24, -130 + b, -28, -110 + b); c.stroke();
  rrect(c, -18, -110 + b, 44, 10, 5); c.fillStyle = W; c.fill(); fillEll(c, -29, -105 + b + Math.sin(t * 2) * 1.5, 7, 7, W);
}
function drawElf(c, t, [tunic, trim, skin, hair], o = {}) { // about as tall as an otter
  const w = o.walk || 0, s = Math.sin(w), b = w ? Math.abs(Math.cos(w)) * 2 : Math.sin(t * 2.2) * 0.8; c.lineCap = c.lineJoin = 'round';
  for (const [x, k] of [[-5, s], [5, -s]]) { const fx = x + k * 6; line(c, x, -16, fx, -4, '#fff6ec', 6); for (const u of [0.25, 0.7]) line(c, lerp(x, fx, u) - 2.4, lerp(-16, -4, u), lerp(x, fx, u) + 2.4, lerp(-16, -4, u), '#c8353a', 2.2); fillEll(c, fx + 2.5, -2.4, 7, 3.6, trim); fillEll(c, fx + 9, -5.6, 2.4, 2.4, '#f0c35e'); if (o.skate) line(c, fx - 5, 1.4, fx + 9, 1.4, '#dfe9f2', 2); }
  c.translate(0, -b); c.fillStyle = tunic; c.beginPath(); c.moveTo(-8, -40); c.lineTo(8, -40); c.lineTo(14, -14); for (let i = 0; i <= 4; i++) c.lineTo(14 - i * 7, i % 2 ? -10 : -15); c.closePath(); c.fill(); line(c, -10, -25, 10.6, -25, '#4a3327', 4); rrect(c, -1, -28, 6.4, 6, 1.6); c.fillStyle = '#f0c35e'; c.fill();
  const arm = (x, a) => { c.save(); c.translate(x, -37); c.rotate(a); line(c, 0, 0, 0, 12, mix(tunic, '#1c1a2c', 0.14), 6.4); fillEll(c, 0, 14.6, 3.6, 3.6, skin); c.restore(); };
  if (o.broom) { line(c, 17, -46, 13, -4, '#a5764e', 3); for (const d of [-5, -1, 3, 7]) line(c, 13, -10, 12 + d, 0, '#e0c070', 2.6); }
  if (o.carry) { arm(-6, -1.25); drawGiftBox(c, 17, -22, 0.82, o.carry); arm(7, -1.35); } else if (o.broom) { arm(-7, -1.3); arm(8, -0.9); } else { arm(-8, o.wave ? 2.6 + Math.sin(t * 10) * 0.35 : 0.35 + s * 0.5); arm(8, o.wave ? -2.7 - Math.sin(t * 10) * 0.35 : o.reach ? -2.2 : -0.35 + s * 0.5); } fillEll(c, 0, -39, 9, 3.6, trim);
  for (const d of [-1, 1]) { c.fillStyle = skin; c.beginPath(); c.moveTo(1 + d * 9, -55); c.quadraticCurveTo(1 + d * 18, -61, 1 + d * 21, -60); c.quadraticCurveTo(1 + d * 17, -50, 1 + d * 9, -48); c.fill(); } fillEll(c, 1, -52, 12, 11.4, skin); fillEll(c, 1, -60.5, 12, 4.4, hair); fillEll(c, -8, -55, 3.4, 5.4, hair);
  const bl = Math.sin(t * 1.1 + tunic.charCodeAt(1)) > 0.985; for (const x of [2, 9]) { if (bl) line(c, x - 2, -52, x + 2, -52, '#2a211c', 1.5); else { fillEll(c, x, -52, 1.9, 2.2, '#2a211c'); fillEll(c, x + 0.7, -52.8, 0.7, 0.7, '#fff'); } }
  fillEll(c, 6.4, -48.6, 2, 1.6, mix(skin, '#c9664f', 0.4)); fillEll(c, -2, -48, 2.6, 1.7, 'rgba(226,100,90,.4)'); c.strokeStyle = '#8a4a44'; c.lineWidth = 1.5; c.beginPath(); c.arc(5.4, -46.6, 3.6, 0.2, Math.PI - 0.4); c.stroke(); if (o.talk > 0) fillEll(c, 5.4, -44, 2.8, 2.2, '#8a4a44');
  const f = Math.sin(t * 2.4) * 2; c.fillStyle = tunic; c.beginPath(); c.moveTo(-11, -60); c.bezierCurveTo(-9, -78, -2, -86, -17, -88 + f); c.bezierCurveTo(2, -94, 13, -76, 13.4, -60); c.closePath(); c.fill(); rrect(c, -13, -64, 28, 6.6, 3.3); c.fillStyle = trim; c.fill(); fillEll(c, -18, -87 + f, 3.6, 3.6, '#f0c35e');
}
function drawReindeer(c, t, o = {}) { // hooves on 0,0
  const A = o.col || '#a9744c', D = mix(A, '#2c1a14', 0.34), L = mix(A, '#fff2de', 0.55), b = Math.sin(t * 1.5) * 1.2, g = o.run ? t * 13 : 0; c.lineCap = c.lineJoin = 'round';
  for (const [x, p, col] of [[-21, 0, D], [17, 1.6, D], [-27, 3.1, A], [23, 4.7, A]]) { const s = o.run ? Math.sin(g + p) : 0, kx = x + s * 9, fx = kx + s * 9; line(c, x, -36, kx, -20, col, 7); line(c, kx, -20, fx, -5, col, 5.4); fillEll(c, fx + 1, -2.4, 4.6, 3, '#3a2c2c'); }
  fillEll(c, -36, -52 + b, 6, 4.4, L, -0.5); fillEll(c, 0, -44 + b, 34, 18, A); fillEll(c, 0, -35 + b, 24, 8, L); c.fillStyle = A; blob(c, [[14, -56 + b], [22, -80 + b], [38, -86 + b], [44, -68 + b], [34, -40 + b], [18, -32 + b]]); c.fill(); fillEll(c, 31, -54 + b, 7, 12, L, 0.2);
  for (const [dx, col] of [[4, '#7a533c'], [-3, '#94694d']]) { c.strokeStyle = col; c.lineWidth = 4; c.beginPath(); c.moveTo(32 + dx, -96 + b); c.bezierCurveTo(26 + dx, -112 + b, 12 + dx, -114 + b, 14 + dx, -132 + b); c.moveTo(22 + dx, -111 + b); c.quadraticCurveTo(34 + dx, -116 + b, 34 + dx, -128 + b); c.moveTo(16 + dx, -118 + b); c.quadraticCurveTo(6 + dx, -118 + b, 4 + dx, -126 + b); c.stroke(); }
  fillEll(c, 25, -92 + b, 8, 4, D, 0.5); fillEll(c, 40, -88 + b, 15, 12.4, A); fillEll(c, 51, -83 + b, 10, 8, L); if (o.doze || Math.sin(t * 0.9) > 0.985) line(c, 39, -90 + b, 45, -90 + b, '#2a211c', 1.8); else { fillEll(c, 42, -91 + b, 2.6, 3, '#2a211c'); fillEll(c, 43, -92 + b, 0.9, 0.9, '#fff'); }
  c.strokeStyle = '#6d4632'; c.lineWidth = 1.7; c.beginPath(); c.arc(50, -80 + b, 5, 0.3, 2.4); c.stroke(); if (o.talk > 0) fillEll(c, 51, -75 + b, 4, 3, '#8a4a44');
  if (o.red) { const q = 0.75 + 0.25 * Math.sin(t * 2.6); c.globalAlpha = 0.85 * q; c.drawImage(glow('#ff5a48'), 33, -111 + b, 54, 54); c.globalAlpha = 1; fillEll(c, 60, -84 + b, 6.4, 6, '#ee3b30'); fillEll(c, 58, -86.4 + b, 2, 1.5, '#ffc9c0'); } else fillEll(c, 60, -85 + b, 4.4, 3.8, '#3a2c2c');
  if (o.harness) { line(c, 14, -59 + b, 24, -32 + b, '#c8353a', 5); line(c, -8, -60 + b, -6, -28 + b, '#c8353a', 5); line(c, -8, -50 + b, 18, -50 + b, '#c8353a', 4); for (const [x, y] of [[16, -54], [21, -41], [-7, -52], [-7, -38]]) fillEll(c, x, y + b, 3.2, 3.2, '#f0c35e'); }
}
function drawSleigh(c, front) {
  const s = sleigh, t = G.t; if (Math.abs(s.x - G.cam.x) > G.view.w / 2 + 180 || Math.abs(s.y - G.cam.y) > G.view.h / 2 + 160) return; c.save(); c.translate(s.x, s.y); c.rotate(s.swing); c.lineCap = c.lineJoin = 'round';
  if (!front) { c.strokeStyle = '#8d5c34'; c.lineWidth = 2.4; for (const y of [-34, -42]) { c.beginPath(); c.moveTo(48, y + 8); c.quadraticCurveTo(80, y, 112, y - 6); c.stroke(); } fillEll(c, -38, -54, 20, 25, '#8a5f43'); fillEll(c, -35, -79, 7, 4.6, '#a5764e'); line(c, -43, -75, -28, -75, '#f0c35e', 3); drawGiftBox(c, -57, -46, 0.8, '#3f8f5f'); c.restore(); return; }
  c.strokeStyle = '#f0c35e'; c.lineWidth = 5; c.beginPath(); c.moveTo(-72, -4); c.lineTo(52, -4); c.bezierCurveTo(78, -4, 80, -28, 62, -30); c.stroke(); for (const x of [-46, 26]) line(c, x, -5, x, -18, '#d9a544', 4);
  c.fillStyle = '#c8353a'; c.beginPath(); c.moveTo(-78, -66); c.bezierCurveTo(-70, -40, -62, -14, -38, -14); c.lineTo(34, -14); c.bezierCurveTo(58, -14, 66, -34, 60, -52); c.bezierCurveTo(50, -34, 30, -36, 12, -36); c.lineTo(-20, -36); c.bezierCurveTo(-44, -36, -52, -70, -78, -66); c.fill(); c.strokeStyle = '#ffe2a0'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(-77, -65); c.bezierCurveTo(-52, -68, -44, -36, -20, -36); c.lineTo(12, -36); c.bezierCurveTo(30, -36, 50, -34, 60, -51); c.stroke();
  for (let i = 0; i < 4; i++) fillEll(c, -34 + i * 20, -23 + Math.sin(t * 3 + i) * 0.5, 3.2, 3.2, '#ffe2a0'); drawTopStar(c, 47, -25, 6, '#ffe2a0'); c.restore();
}
function drawSleighAndOtter(c, inner) { const r = otter.mode === 'ride' && !!sleigh.ride; drawSleigh(c, false); if (!r) drawSleigh(c, true); drawLiftAndOtter(c, inner); if (r) drawSleigh(c, true); }

const CABIN = { wood: '#8a5a44', dark: '#6b4334', light: '#a5705a' }, SNOWCOL = '#f4f8ff';
function snowRoof(c, w, y, h) {
  c.fillStyle = '#7a3a44'; c.beginPath(); c.moveTo(-w, y); c.lineTo(0, y - h); c.lineTo(w, y); c.closePath(); c.fill();
  const W = w + 8, at = x => y - h * (1 - Math.abs(x) / W), n = 14; c.fillStyle = SNOWCOL; c.beginPath(); c.moveTo(-W, y + 2); c.quadraticCurveTo(-W * 0.5, at(W * 0.5) - 14, 0, y - h - 10); c.quadraticCurveTo(W * 0.5, at(W * 0.5) - 14, W, y + 2);
  for (let i = 1; i <= n; i++) { const x = lerp(W, -W, i / n), m = lerp(W, -W, (i - 0.5) / n); c.quadraticCurveTo(m, at(m) + 14 + hash(i + w) * 14, x, at(x) + 7); } c.closePath(); c.fill();
}
function smoke(c, x, y, v) { for (let i = 0; i < 4; i++) { const u = (G.t * v + i / 4) % 1; fillEll(c, x + Math.sin(u * 5 + i) * 8 + u * 24, y - u * 84, 6 + u * 13, 5 + u * 10, css('#e8ecfa', 0.5 * (1 - u))); } }
function fairy(c, x1, y1, x2, y2, n, sag = 18) { // a string of little lights
  const my = (y1 + y2) / 2 + sag * 2; c.strokeStyle = '#3c4a44'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo((x1 + x2) / 2, my, x2, y2); c.stroke();
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = lerp(x1, x2, u), y = (1 - u) * (1 - u) * y1 + 2 * u * (1 - u) * my + u * u * y2 + 4, q = 0.55 + 0.45 * Math.sin(G.t * 2.2 + i * 1.9 + x1), col = BAUBLE[i % 5]; c.globalAlpha = 0.7 * q; c.drawImage(glow(col), x - 14, y - 14, 28, 28); c.globalAlpha = 1; fillEll(c, x, y, 3.2, 4.2, mix(col, '#ffffff', 0.35 * q)); }
}
function wreath(c, x, y, r) { for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; fillEll(c, x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.34, r * 0.24, i % 2 ? '#2f7a58' : '#419a6c', a + 0.9); } for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.4; fillEll(c, x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.12, r * 0.12, '#e2473c'); } for (const d of [-1, 1]) fillEll(c, x + d * r * 0.2, y + r, r * 0.26, r * 0.16, '#e2473c', -d * 0.5); }
function glowWin(c, x, y, w, h) { rrect(c, x - w / 2 - 4, y - h / 2 - 4, w + 8, h + 8, 5); c.fillStyle = SNOWCOL; c.fill(); rrect(c, x - w / 2, y - h / 2, w, h, 3); c.fillStyle = '#ffd98a'; c.fill(); line(c, x, y - h / 2, x, y + h / 2, '#b5764a', 2.4); line(c, x - w / 2, y, x + w / 2, y, '#b5764a', 2.4); }
function glowDoor(c, x, w, h, col) { for (const [q, k] of [[w / 2 + 5, SNOWCOL], [w / 2, col]]) { c.fillStyle = k; c.beginPath(); c.moveTo(x - q, 2); c.lineTo(x - q, -h + w / 2); c.arc(x, -h + w / 2, q, Math.PI, 0); c.lineTo(x + q, 2); c.fill(); } fillEll(c, x + w * 0.3, -h * 0.36, 2.8, 2.8, '#f0c35e'); wreath(c, x, -h * 0.66, 10); }
function atSpot(c, L, R, x, w, fn) { if (x + w < L || x - w > R) return; c.save(); c.translate(x, poleY(x) + 3); c.lineCap = c.lineJoin = 'round'; fn(c); c.restore(); }

function drawAurora(c, L, R) {
  const k = poleHere(); c.save(); c.globalCompositeOperation = 'lighter';
  for (const [n, y0, h, col, v] of [[0, -2600, 190, '#4fe0a0', 0.1], [1, -2560, 150, '#59b8e8', -0.13], [2, -2640, 150, '#b07af0', 0.08]]) {
    const off = G.cam.x * (0.8 - n * 0.12) + n * 300, g = c.createLinearGradient(0, -h, 0, 0); g.addColorStop(0, css(col, 0)); g.addColorStop(0.75, css(col, 0.22 * k)); g.addColorStop(1, css(col, 0)); c.fillStyle = g;
    for (let x = Math.floor((L - off) / 12) * 12; x < R - off + 12; x += 12) { const y = y0 + Math.sin(x * 0.004 + G.t * v) * 50 + Math.sin(x * 0.011 - G.t * v * 1.7) * 20; c.globalAlpha = 0.55 + 0.45 * Math.sin(x * 0.03 + G.t * 0.7 + n * 2); c.translate(x + off, y); c.fillRect(0, -h, 13, h); c.translate(-x - off, -y); }
  }
  c.restore();
}
function drawPole(c, L, R, T, B) {
  if (R < POLEZ.a - 700 || L > POLEZ.b + 700) return; const near = poleHere(); if (near > 0.02) drawAurora(c, L, R);
  if (near > 0.02) for (const [par, y, col, amp, seed] of [[0.5, -2420, '#5f68a8', 120, 3], [0.28, -2404, '#8892c8', 70, 8]]) { // ranges far away
    const off = G.cam.x * par, fade = c.createLinearGradient(0, y - amp, 0, y + 190); fade.addColorStop(0, css(col)); fade.addColorStop(0.45, css(col)); fade.addColorStop(1, css(col, 0)); c.fillStyle = fade; c.globalAlpha = near * smooth(POLEZ.a - 500, POLEZ.a + 200, G.cam.x) * smooth(POLEZ.b + 500, POLEZ.b - 200, G.cam.x); c.beginPath(); c.moveTo(L, B + 20); for (let x = L; x <= R + 16; x += 16) { const u = x - off; c.lineTo(x, y - Math.abs(Math.sin(u * 0.0042 + seed)) * amp - Math.sin(u * 0.013) * 12); } c.lineTo(R + 16, B + 20); c.fill(); c.globalAlpha = 1;
  }
  for (let i = 0; i < 46; i++) { const x = POLEZ.a + 60 + i * 86 + hash(i) * 50; if (x < L - 80 || x > R + 80 || x > POLEZ.b - 40 || Math.abs(x - POND.x) < 260) continue; drawFir(c, x, poleY(x) + 8, 88 + hash(i + 5) * 84, 1, mixArr('#2f6b57', '#56659c', 0.4)); }
  // The mountain top
  const a = Math.max(POLEZ.a, L - 20), b = Math.min(POLEZ.b, R + 20), g = c.createLinearGradient(0, -2420, 0, -1640); g.addColorStop(0, '#f2f7ff'); g.addColorStop(0.1, '#d3dff4'); g.addColorStop(0.3, '#97a6d4'); g.addColorStop(0.75, '#6b74ae'); g.addColorStop(1, 'rgba(107,116,174,0)'); c.fillStyle = g; c.beginPath();
  if (a === POLEZ.a) { c.moveTo(a - 150, -1640); c.lineTo(a - 90, -1960); c.lineTo(a - 34, -2180); c.quadraticCurveTo(a - 26, poleY(a) - 2, a, poleY(a)); } else c.moveTo(a, -1640);
  for (let x = a; x < b; x += 12) c.lineTo(x, poleY(x)); c.lineTo(b, poleY(b)); if (b === POLEZ.b) { c.quadraticCurveTo(b + 26, poleY(b) - 2, b + 34, -2180); c.lineTo(b + 90, -1960); c.lineTo(b + 150, -1640); } else c.lineTo(b, -1640); c.closePath(); c.fill();
  c.strokeStyle = '#ffffff'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); for (let x = a; x <= b; x += 12) c.lineTo(x, poleY(x) + 2); c.stroke();
  for (let i = Math.floor(a / 60); i < b / 60; i++) { const x = i * 60 + hash(i) * 40; if (x > a && x < b) fillEll(c, x, poleY(x) + 22 + hash(i + 2) * 70, 9 + hash(i + 4) * 14, 3, 'rgba(120,140,200,.16)'); }
  if (R > POND.x - 250 && L < POND.x + 250) { const y = poleY(POND.x); fillEll(c, POND.x, y + 9, POND.w / 2, 15, '#a8d4ee'); rrect(c, POND.x - POND.w / 2 + 8, y - 1, POND.w - 16, 9, 4); c.fillStyle = '#cdeaf8'; c.fill(); for (let i = 0; i < 6; i++) line(c, POND.x - 180 + i * 62, y + 5, POND.x - 150 + i * 62 + hash(i) * 20, y + 5, '#ffffff', 2); }
  atSpot(c, L, R, 23140, 60, drawStripedPole); atSpot(c, L, R, 23600, 230, drawWorkshop); atSpot(c, L, R, 24180, 190, drawGreatTree); atSpot(c, L, R, 24655, 190, drawSantaHouse); atSpot(c, L, R, 25040, 120, drawStable);
  atSpot(c, L, R, ADVENT.x, 60, drawAdvent); atSpot(c, L, R, KETTLE.x, 60, drawKettle); atSpot(c, L, R, 26380, 100, drawBenchAndLamp);
  for (const h of HEAPS) if (heapThere(h)) atSpot(c, L, R, h.x, 50, c => {
    const s = 0.45 + h.m * 0.55; c.save(); c.scale(s, s); fillEll(c, 0, -7, 40, 13, '#c9d7f2'); fillEll(c, -10, -20, 24, 18, '#ffffff'); fillEll(c, 13, -17, 20, 15, '#e6eefc'); fillEll(c, 2, -30, 15, 12, '#ffffff'); c.restore();
    if (bellHunt()) { fillEll(c, 9 * s, -20 * s - 4, 5, 5.4, '#f0c35e'); c.globalAlpha = 0.5 + 0.3 * Math.sin(G.t * 2.6 + h.i); drop(c, 0, -62, 0.8, '#bfeef0'); c.globalAlpha = 1; }
  });
  for (const h of HELPERS) atSpot(c, L, R, h.x, 60, c => { const hello = h.hi > 0.6, go = h.wait <= 0 && !hello; c.scale(hello ? (otter.x < h.x ? -1 : 1) : h.dir, 1); drawElf(c, G.t + h.i, ELFCOLS[h.i], { walk: go || h.kind === 'broom' ? (h.kind === 'carry' ? h.x * 0.16 : G.t * 4) : 0, carry: h.kind === 'carry' && !hello ? BAUBLE[h.i + (h.dir > 0 ? 1 : 2)] : null, skate: h.kind === 'skate', broom: h.kind === 'broom' && !hello, wave: hello }); });
  for (const w of WREATHS) if (w.x > L - 60 && w.x < R + 60) { const g = poleY(w.x); c.lineCap = 'round'; for (const s of [-1, 1]) { line(c, w.x + s * 36, w.y + 4, w.x + s * 40, g, '#a5764e', 3.4); line(c, w.x + s * 34, g, w.x + s * 46, g, '#a5764e', 3.4); } wreath(c, w.x, w.y, 40 * (1 + w.k * 0.16)); if (w.on && S.active.jingles) drawTopStar(c, w.x, w.y - 46, 9, '#ffdf7a'); }
}
function drawStripedPole(c) {
  c.save(); rrect(c, -8, -150, 16, 152, 7); c.fillStyle = '#fffaf2'; c.fill(); c.clip(); for (let i = 0; i < 9; i++) line(c, -14, 4 - i * 22, 14, -12 - i * 22, '#d9363a', 9); c.restore(); fillEll(c, 0, -158, 14, 14, '#f0c35e'); fillEll(c, -4, -162, 4, 3, '#fff3c8');
  rrect(c, -50, -112, 100, 26, 6); c.fillStyle = CABIN.light; c.fill(); rrect(c, -46, -108, 92, 18, 4); c.fillStyle = CABIN.dark; c.fill(); c.font = '700 13px ui-rounded, system-ui'; c.textAlign = 'center'; c.fillStyle = '#fff6df'; c.fillText('North Pole', 0, -94.5); c.textAlign = 'left'; rrect(c, -52, -117, 104, 7, 3.5); c.fillStyle = '#ffffff'; c.fill();
}
function drawWorkshop(c) {
  rrect(c, -150, -112, 270, 116, 6); c.fillStyle = CABIN.wood; c.fill(); for (let i = 0; i < 5; i++) line(c, -148, -18 - i * 22, 118, -18 - i * 22, CABIN.dark, 2.4);
  rrect(c, 66, -206, 26, 90, 4); c.fillStyle = '#9a5a52'; c.fill(); rrect(c, 62, -212, 34, 10, 5); c.fillStyle = SNOWCOL; c.fill(); smoke(c, 79, -216, 0.18);
  c.save(); c.translate(-15, 0); snowRoof(c, 156, -108, 82); c.restore(); fillEll(c, -15, -138, 19, 19, SNOWCOL); fillEll(c, -15, -138, 14, 14, '#ffd98a'); line(c, -29, -138, -1, -138, '#b5764a', 2.2); line(c, -15, -152, -15, -124, '#b5764a', 2.2);
  glowWin(c, -105, -54, 40, 36); glowDoor(c, -40, 40, 72, '#3f8f5f'); glowWin(c, 32, -54, 44, 36);
  { const q = Math.sin(G.t * 1.2); if (q > -0.3) { c.save(); c.beginPath(); c.rect(10, -72, 44, 36); c.clip(); c.translate(32, -16 + (1 - Math.min(1, q + 0.3)) * 30); c.scale(0.62, 0.62); drawElf(c, G.t, ELFCOLS[4], { wave: q > 0.6 }); c.restore(); } } // somebody keeps looking out
  fairy(c, -164, -104, -15, -100, 9, 8); fairy(c, -15, -100, 134, -104, 9, 8);
  // Nutmeg's bench, with a row of wooden otters
  rrect(c, 100, -34, 116, 8, 4); c.fillStyle = CABIN.light; c.fill(); for (const x of [108, 206]) line(c, x, -28, x, 0, CABIN.dark, 6);
  for (let i = 0; i < 3; i++) { const x = 116 + i * 20; line(c, x - 4, -37, x - 9, -36, '#9c6c40', 3); fillEll(c, x, -41, 6, 8, '#b98552'); fillEll(c, x + 1, -50, 5.4, 5, '#b98552'); fillEll(c, x + 3, -49, 2.6, 2, '#ecd2a6'); fillEll(c, x + 2, -51, 0.9, 0.9, '#2a211c'); } drawGiftBox(c, 196, -34, 0.7, '#8a5fc0');
}
function drawGreatTree(c) {
  const on = !!S.flags.bigtree, H = 340; for (const s of [-1, 1]) line(c, -134 + s * 10, 0, -108 + s * 10, -128, '#a5764e', 4); for (let i = 1; i < 6; i++) line(c, -144 + i * 4.3, -i * 21, -124 + i * 4.3, -i * 21, '#a5764e', 3.4);
  drawFir(c, 0, 4, H, 1, '#2a6a52'); rrect(c, -34, -26, 68, 30, 6); c.fillStyle = '#b9523f'; c.fill(); line(c, -34, -13, 34, -13, '#ffe2a0', 4);
  if (on) {
    for (let r = 0; r < 8; r++) { const y = -52 - r * 33, w = (H + y) * 0.3 + 3, n = 6 - Math.floor(r / 1.6); for (let i = 0; i < n; i++) { const x = n > 1 ? lerp(-w, w, i / (n - 1)) * 0.86 : 0, yy = y + Math.cos(x / w * 1.4) * 10, k = (r * 3 + i) % 5, q = 0.6 + 0.4 * Math.sin(G.t * 2 + r * 1.7 + i * 2.1); c.globalAlpha = 0.75 * q; c.drawImage(glow(BAUBLE[k]), x - 22, yy - 22, 44, 44); c.globalAlpha = 1; if ((r + i) % 4 === 0) icon.shell(c, x, yy, 0.5); else if ((r + i) % 4 === 2) icon.flower(c, x, yy, 0.55); else { fillEll(c, x, yy, 6, 6, BAUBLE[k]); fillEll(c, x - 2, yy - 2, 1.8, 1.4, '#ffffff'); } } }
    c.globalAlpha = 0.8 + 0.15 * Math.sin(G.t * 2); c.drawImage(glow('#ffe7a0'), -70, -H - 82, 140, 140); c.globalAlpha = 1; drawTopStar(c, 0, -H - 12, 24, '#ffe08a');
  } else for (const [x, y, k] of [[-50, -60, 0], [38, -118, 1]]) fillEll(c, x, y, 6, 6, BAUBLE[k]);
  for (const [x, s, col] of [[-74, 1.2, '#5f8fd0'], [-52, 0.9, '#c8353a'], [56, 1.1, '#3f8f5f'], [80, 1.35, '#e0a83c'], [66, 0.7, '#f59ac0']]) drawGiftBox(c, x, 1, s, col, col === '#e0a83c' ? '#c8353a' : '#ffe6a4');
}
function drawSantaHouse(c) {
  rrect(c, -108, -104, 206, 108, 6); c.fillStyle = '#a34a48'; c.fill(); for (let i = 0; i < 4; i++) line(c, -106, -20 - i * 22, 96, -20 - i * 22, '#873a3c', 2.2); rrect(c, -82, -200, 28, 76, 4); c.fillStyle = '#8f8a9c'; c.fill(); rrect(c, -86, -206, 36, 10, 5); c.fillStyle = SNOWCOL; c.fill(); smoke(c, -68, -212, 0.14);
  c.save(); c.translate(-5, 0); snowRoof(c, 124, -100, 88); c.restore(); glowWin(c, -62, -52, 44, 38); glowDoor(c, 4, 42, 76, '#2f7a58'); glowWin(c, 64, -52, 36, 38); glowWin(c, -5, -128, 24, 24); fairy(c, -130, -96, -5, -92, 8, 8); fairy(c, -5, -92, 120, -96, 8, 8);
  for (const x of [-34, 36]) { const cane = () => { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, -34); c.arc(x + 7, -34, 7, Math.PI, 0.2); c.stroke(); }; c.strokeStyle = '#fffaf2'; c.lineWidth = 6; cane(); c.lineCap = 'butt'; c.strokeStyle = '#d9363a'; c.setLineDash([5, 8]); cane(); c.setLineDash([]); c.lineCap = 'round'; }
  fillEll(c, 112, -19, 21, 23, '#8a5f43'); line(c, 104, -41, 121, -41, '#f0c35e', 3.4); fillEll(c, 112, -45, 9, 5, '#a5764e');
}
function drawStable(c) { // the rest of the team
  rrect(c, -78, -92, 156, 96, 5); c.fillStyle = CABIN.dark; c.fill(); rrect(c, -66, -78, 132, 82, 4); c.fillStyle = '#5d3f48'; c.fill();
  c.save(); c.beginPath(); c.rect(-66, -78, 132, 60); c.clip(); for (const [x, col, n] of [[-58, '#8f6248', 0], [4, '#b98a66', 3]]) { c.save(); c.translate(x, 8 + Math.sin(G.t * 0.9 + n) * 2); c.scale(0.62, 0.62); drawReindeer(c, G.t + n, { col, doze: n && Math.sin(G.t * 0.2) > 0 }); c.restore(); } c.restore();
  rrect(c, -78, -32, 156, 36, 4); c.fillStyle = CABIN.wood; c.fill(); for (const x of [-52, 0, 52]) line(c, x, -30, x, 2, CABIN.dark, 2.4); for (let i = 0; i < 9; i++) line(c, -66 + i * 16, -32, -72 + i * 16 + hash(i) * 12, -42 - hash(i + 2) * 6, '#e0c070', 2.6); snowRoof(c, 92, -86, 50);
}
function drawAdvent(c) { // twenty-four little doors, one for every day
  for (const x of [-30, 30]) line(c, x, 0, x, -92, CABIN.dark, 5); rrect(c, -42, -98, 84, 66, 6); c.fillStyle = '#2f7a58'; c.fill(); rrect(c, -46, -104, 92, 9, 4.5); c.fillStyle = SNOWCOL; c.fill(); const today = (S.day - 1) % 24, open = S.advent === S.day;
  for (let i = 0; i < 24; i++) { const x = -35 + (i % 6) * 12, y = -90 + Math.floor(i / 6) * 14, is = i === today; rrect(c, x, y, 10, 11, 2); c.fillStyle = i < today || (is && open) ? '#ffe6a4' : BAUBLE[(i * 3) % 5]; c.fill(); if (is && !open) { c.globalAlpha = 0.6 + 0.35 * Math.sin(G.t * 3); c.drawImage(glow('#ffe7a0'), x - 13, y - 12, 36, 36); c.globalAlpha = 1; fillEll(c, x + 5, y + 5.5, 2, 2, '#ffffff'); } }
}
function drawKettle(c) {
  for (const s of [-1, 1]) line(c, s * 22, 0, 0, -62, CABIN.dark, 4); line(c, 0, -60, 0, -40, '#5a5f72', 2.4); for (let i = 0; i < 4; i++) { const f = Math.sin(G.t * 9 + i * 2) * 3; c.fillStyle = i % 2 ? '#ffd25e' : '#f2854a'; c.beginPath(); c.moveTo(-10 + i * 5, 0); c.quadraticCurveTo(-12 + i * 5, -10, -6 + i * 4 + f * 0.4, -16 - f); c.quadraticCurveTo(i * 4, -8, -2 + i * 5, 0); c.fill(); }
  line(c, 14, -33, 22, -40, '#4d5570', 5); fillEll(c, 0, -30, 16, 13, '#4d5570'); fillEll(c, 0, -41, 13, 3.6, '#6a4433'); for (let i = 0; i < 3; i++) { const u = (G.t * 0.4 + i / 3) % 1; fillEll(c, Math.sin(u * 6 + i) * 6, -46 - u * 40, 4 + u * 6, 3 + u * 5, css('#ffffff', 0.4 * (1 - u))); }
}
function drawBenchAndLamp(c) {
  for (const x of [-26, 26]) line(c, x, -18, x, 0, CABIN.dark, 6); for (const x of [-28, 28]) line(c, x, -42, x, -20, CABIN.dark, 4); c.fillStyle = CABIN.light; rrect(c, -38, -24, 76, 8, 4); c.fill(); rrect(c, -38, -46, 76, 8, 4); c.fill(); rrect(c, -38, -50, 76, 6, 3); c.fillStyle = '#ffffff'; c.fill();
  line(c, 64, 0, 64, -82, CABIN.dark, 5); c.globalAlpha = 0.8; c.drawImage(glow('#ffd98a'), 34, -122, 60, 60); c.globalAlpha = 1; rrect(c, 56, -102, 16, 22, 4); c.fillStyle = '#ffe6a4'; c.fill(); rrect(c, 53, -108, 22, 7, 3.5); c.fillStyle = SNOWCOL; c.fill();
}
function drawPoleFront(c, L, R, T, B) { // snow, always falling, never in a hurry
  const k = poleHere(); if (k < 0.02) return; const w = R - L + 80, h = B - T + 40, wrap = (v, m) => ((v % m) + m) % m;
  for (let i = 0; i < 130; i++) { const z = 0.5 + hash(i) * 0.9, x = L - 40 + wrap(hash(i + 300) * w + Math.sin(G.t * 0.6 + i) * 26 - G.t * 16 * z - G.cam.x * z, w), y = T - 20 + wrap(hash(i + 600) * h + G.t * 46 * z - G.cam.y * z, h); c.globalAlpha = k * (0.35 + z * 0.4); fillEll(c, x, y, 1.1 + z * 1.5, 1.1 + z * 1.5, '#ffffff'); } c.globalAlpha = 1;
}
function drawGifts(c, L, R) { // the lost ones, along the river
  if (!giftsOut()) return; for (const q of GIFTS) if (!S.gifts.includes(q.i) && q.x > L - 60 && q.x < R + 60) {
    const y = giftY(q), p = 0.5 + 0.5 * Math.sin(G.t * 3 + q.i); c.globalAlpha = 0.45 + p * 0.3; c.drawImage(glow('#ffe2a0'), q.x - 58, y - 74, 116, 116); c.globalAlpha = 1; c.save(); c.translate(q.x, y); c.rotate(q.k === 'float' ? Math.sin(G.t * 1.3) * 0.12 : 0.1); drawGiftBox(c, 0, 0, 1.15, q.col); c.restore();
    for (let i = 0; i < 4; i++) { const a = G.t * 0.8 + i * 1.57; fillEll(c, q.x + Math.cos(a) * 30, y - 16 + Math.sin(a) * 24, 1.6 + p, 1.6 + p, '#fffbe6'); }
  }
}
function poleLights(lights, L, R) {
  if (giftsOut()) for (const q of GIFTS) if (!S.gifts.includes(q.i) && q.x > L - 100 && q.x < R + 100) lights.push([q.x, giftY(q) - 16, 100, 0.8, '#ffd98a', 0.3]);
  if (S.outfit === 'rednose') lights.push([otter.mx, otter.my, 260, 0.85, '#ff8f78', 0.2 * Math.max(sky.night, smooth(400, 900, otter.y))]);
  if (Math.abs(sleigh.x - G.cam.x) < G.view.w / 2 + 300) { const f = FRIENDS.rudolph; lights.push([f.x + 60, f.y - 84, 130, 0.8, '#ff7a66', 0.24 * sky.night], [sleigh.x, sleigh.y - 36, 130, 0.7, '#ffe2b0', 0.06 * sky.night]); }
  if (poleHere() < 0.02) return; const add = (x, dy, r, a, col, g) => { if (x > L - r && x < R + r) lights.push([x, poleY(x) + dy, r, a, col, g]); };
  for (const [x, dy] of [[23495, -51], [23632, -51], [23585, -136], [24593, -49], [24719, -49], [24650, -125]]) { add(x, dy, 74, 0.85, '#ffc766', 0.42); add(x, dy + 20, 190, 0.7, '#ffd9a0', 0.1); }
  for (const x of [23560, 23740, 24060, 24655, 24840, 25040, 25310]) add(x, -40, 210, 0.7, '#ffe6c4', 0.06); add(KETTLE.x, -14, 130, 0.8, '#ffb066', 0.34); add(26444, -90, 140, 0.8, '#ffd98a', 0.3); add(ADVENT.x, -62, 110, 0.75, '#ffe6b0', 0.12); add(23140, -120, 130, 0.65, '#fff0d8', 0.07);
  for (const h of HELPERS) add(h.x, -34, 96, 0.6, '#fff0d8', 0.03); for (const w of WREATHS) add(w.x, -96, 90, 0.6, '#ffe6c4', 0.08); add(POND.x, -10, 260, 0.5, '#cfeaff', 0.06);
  const on = !!S.flags.bigtree; add(24180, -150, on ? 330 : 190, on ? 0.9 : 0.5, '#ffe2b0', on ? 0.2 : 0.02); if (on) { add(24180, -350, 220, 0.9, '#ffe7a0', 0.4); add(24180, -60, 260, 0.8, '#ffc9a0', 0.14); }
}
function drawPoleFriend(c, id, t, talk, eye) {
  const happy = G.talking !== id && Math.sin(t * 0.4 + FRIENDS[id].x) > 0.8;
  if (id === 'santa') return drawSanta(c, t, talk, happy, eye); if (id === 'rudolph') return drawReindeer(c, t, { red: true, harness: true, talk, run: !!sleigh.ride });
  drawElf(c, t, { nutmeg: ELFCOLS[0], tinsel: ['#e0a83c', '#c8353a', '#f6d3b4', '#d9622c'], jingles: ELFCOLS[3] }[id], { talk, wave: happy, reach: id === 'tinsel' });
}
function drawPoleHat(c, w) { // in head space, like all hats
  if (w === 'rednose') { c.globalAlpha = 0.7 + 0.2 * Math.sin(G.t * 2.6); c.drawImage(glow('#ff5a48'), -4, -18, 36, 36); c.globalAlpha = 1; fillEll(c, 14, 0, 5.2, 4.8, '#ee3b30'); fillEll(c, 12.6, -1.8, 1.6, 1.2, '#ffd0c8'); return; }
  const f = Math.sin(G.t * 2.2) * 1.4; c.save(); c.translate(-2, -9); c.rotate(-0.18); c.lineCap = 'round'; c.fillStyle = '#c8353a'; c.beginPath(); c.moveTo(-12, 0); c.bezierCurveTo(-11, -22, 11, -22, 12, 0); c.fill(); c.strokeStyle = '#c8353a'; c.lineWidth = 8; c.beginPath(); c.moveTo(-1, -11); c.quadraticCurveTo(-15, -22, -19, -8 + f); c.stroke(); rrect(c, -14, -4, 28, 7, 3.5); c.fillStyle = '#fffaf2'; c.fill(); fillEll(c, -19.5, -4 + f, 4.6, 4.6, '#fffaf2'); c.restore();
}
