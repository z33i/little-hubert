'use strict';
// The warm side of the mountain: Turtle Strait, the Sunny Lagoon, Coconut Island and the big waves behind it.
// Tula, a giant sea turtle, carries Hubert around the rock. On the island live Paco, Mango and Shelby.

const warmHere = () => smooth(WARM - 900, WARM + 200, G.cam.x) * smooth(56200, 55300, G.cam.x); // Holland, past the cove, is cool again
const isleSand = x => x > WARM && x < 55300 && !(x > 47130 && x < 47400) && !(x > 47890 && x < 48960);
const inWarm = () => otter.x > WARM;

// ================================ The big waves roll in from the right and end on the beach
const SWELLGAP = 1040, SWELLV = 290;
const crestX = i => 50980 - ((G.t * SWELLV + i * SWELLGAP) % (SWELLGAP * 2));
const swellH = x => 48 * smooth(50960, 50300, x) * smooth(49370, 49680, x);
function swellY(x) { let y = 0; for (let i = 0; i < 2; i++) { const d = x - crestX(i); if (d > -190 && d < 420) y += Math.exp(-((d / (d < 0 ? 62 : 135)) ** 2)); } return y * swellH(x); }
const surf = { on: false, k: 0, t: 0, sec: 0 };
function updateSurf(dt) {
  const o = otter, was = surf.on; surf.on = false;
  if (S.perks.board && o.mode === 'swim' && !G.locked && input.x < -0.2 && o.x > 49420 && o.x < 50900 && o.y < surfaceY(o.x) + 30) for (let i = 0; i < 2; i++) {
    const cx = crestX(i), d = o.x - cx; if (d < -125 || d > 34 || swellH(cx) < 13) continue;
    surf.on = true; o.vx = -SWELLV + clamp((cx - 36 - o.x) * 3, -70, 60); o.vy = 0; o.y = surfaceY(o.x) + 5; o.idle = 0; o.winded = 0;
  }
  surf.k = damp(surf.k, +surf.on, 9, dt);
  if (surf.on) {
    if (!was) { surf.t = surf.sec = 0; sound.play('whee'); splash(o.x, 0.4); }
    surf.t += dt; surf.sec += dt; o.joy = 0.5; bus.emit('surf', { dt }); if (surf.sec > 1) { surf.sec -= 1; bus.emit('surfsec'); sound.hiss(0.9, 1400, 0.05); }
    if (Math.random() < dt * 34) part('drop', o.x + rand(16, 44), surfaceY(o.x + 30) - rand(0, 8), rand(20, 130), -rand(40, 150), rand(0.4, 0.8), rand(1.6, 3.4));
  } else if (was && surf.t > 1.5) { const s = Math.round(surf.t * 10) / 10, best = s > (S.stats.surf || 0); if (best) S.stats.surf = s; floatText(o.x, o.y - 70, `${s} seconds on the wave${best ? ', your best yet' : ''}`, best ? '#ffe9b0' : undefined); }
}

// ================================ Tula, the ferry. She waits on whichever side Hubert is
const DOCKS = { east: 31230, warm: 42090 };
const ferry = { at: 'east', x: DOCKS.east, face: -1, ride: null, snap: false };
const seaward = at => (at === 'east' ? -1 : 1); // away from the rock
function placeFerry(at) { Object.assign(ferry, { at, x: DOCKS[at], face: seaward(at), ride: null }); }
function boardFerry() {
  if (G.locked || G.party || UI.talkState || UI.open || ferry.ride) return;
  stopPlay(); placing.id = null; G.locked = true; setMode('ride'); Object.assign(otter, { vx: 0, vy: 0, breath: 1, winded: 0, joy: 2 });
  ferry.ride = { from: ferry.at, to: ferry.at === 'east' ? 'warm' : 'east', t: 0, x: ferry.x, landing: false, dark: false }; ferry.face = seaward(ferry.at); sound.play('whale'); splash(ferry.x, 0.6);
}
function updateFerry(dt) {
  const r = ferry.ride, o = otter; r.t += dt;
  if (!r.landing) {
    const k = clamp(r.t / 2.8, 0, 1); ferry.x = r.x + seaward(r.from) * 440 * k * k;
    if (r.t > 1.6 && !r.dark) { r.dark = true; UI.fade(true); }
    if (r.t > 2.85) { r.landing = true; r.t = 0; ferry.at = r.to; r.x = DOCKS[r.to]; ferry.face = -seaward(r.to); UI.fade(false); ferry.snap = true; }
  }
  if (r.landing) ferry.x = r.x + seaward(r.to) * 420 * (1 - smooth(0, 2.8, r.t));
  Object.assign(o, { x: ferry.x - ferry.face * 12, y: tulaY() - 45, vx: 0, vy: 0, angle: 0, face: ferry.face, breath: 1 }); resetChain();
  if (ferry.snap) { ferry.snap = false; updateCamera(0, true); updateSky(); }
  if (Math.random() < dt * 12) part('drop', ferry.x - ferry.face * 90 + rand(-14, 14), -4, -ferry.face * rand(20, 90), -rand(30, 90), 0.6, rand(2, 3.6));
  if (!r.landing || r.t < 2.9) return;
  const to = r.to; placeFerry(to); G.locked = false; o.x = ferry.x + seaward(to) * 128; o.y = 8; setMode('swim'); splash(o.x, 0.5); resetChain(); bus.emit('ferry', { to }); UI.dirty = true; saveGame();
}
const tulaY = () => surfaceY(ferry.x) * 0.7;

// Barnacles on her shell, until somebody washes them off
const BARN = [[-62, -24], [-38, -42], [-8, -50], [22, -47], [48, -34], [68, -18]];
const barnWet = BARN.map(() => 0), barnLeft = i => !S.quests.tula && !S.isle.barn.includes(i);
const barnAt = i => [ferry.x + BARN[i][0] * ferry.face, tulaY() + BARN[i][1]];
function washBarnacle(i) {
  if ((barnWet[i] += 0.055) < 1) { if (Math.random() < 0.25) part('drop', barnAt(i)[0], barnAt(i)[1], rand(-60, 60), -rand(20, 80), 0.5, 2); return; }
  barnWet[i] = 0; S.isle.barn.push(i); const [x, y] = barnAt(i); sound.play('pop', 0.8); burst('spark', x, y, 10, 90, 0.9, 3, '#eafaff'); floatText(x, y - 40, S.isle.barn.length < 6 ? pick(['Aaah.', 'Yes. There.', 'Oh, that is the one.', 'Lovely.']) : 'Every single one!'); bus.emit('barnacle'); saveGame();
}

// ================================ Palm trees and their coconuts. [x, size, which way it leans]
const PALMS = [[43590, 0.8, -1], [46580, 1, 1], [46850, 1.05, -1], [47120, 0.9, 1], [47960, 0.9, -1], [48230, 1.1, 1], [48740, 1, -1], [48960, 1.08, 1], [49160, 0.85, -1]];
const palmTop = ([x, s, d]) => [x + d * 50 * s, groundY(x) - 166 * s];
const COCOS = PALMS.flatMap((p, i) => [[-13, 12], [3, 17], [15, 10]].slice(0, i % 3 === 1 ? 3 : 2).map(([dx, dy], j) => { const [tx, ty] = palmTop(p); return { hx: tx + dx, hy: ty + dy, x: tx + dx, y: ty + dy, vx: 0, vy: 0, wet: 0, rot: j, state: 'hang', t: 0, pop: 1 }; }));
const cocoFloor = x => Math.min(groundY(x), surfaceY(x) + 3) - 8;
function pickCoco(q) { q.state = 'gone'; q.t = rand(70, 110); give('coconut', 1, q.x, q.y - 20); sound.play('pickup', 0.7); burst('spark', q.x, q.y, 7, 60, 0.8, 3, '#ffe9b0'); bus.emit('coconut'); }
function updateCocos(dt) {
  for (const q of COCOS) {
    if (q.state === 'hang') q.pop = Math.min(1, q.pop + dt);
    if (q.state === 'gone' && (q.t -= dt) < 0) Object.assign(q, { state: 'hang', x: q.hx, y: q.hy, wet: 0, pop: 0 });
    if (q.state !== 'fall') continue;
    q.vy += 900 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.rot += q.vx * dt * 0.1; const f = cocoFloor(q.x);
    if (otter.mode === 'land' && q.vy > 120 && Math.abs(q.x - otter.x) < 20 && q.y > otter.y - 82) { sound.play('bonk'); floatText(otter.x, otter.y - 118, 'Bonk!'); otter.joy = 1; pickCoco(q); continue; }
    if (q.y > f) { q.y = f; if (q.vy > 90) { sound.play('toc'); q.vy *= -0.32; q.vx *= 0.7; } else { q.vy = 0; q.vx = 0; q.state = 'lie'; } }
  }
}

// ================================ Seven eggs in the sand. Little turtles only dare to walk with an otter nearby
const EGGS = [[43530, -1], [43640, 1], [46465, -1], [46650, -1], [46790, -1], [49090, 1], [49200, 1]].map(([x, d], i) => ({ i, x, hx: x, d, state: 'egg', peep: 0, wait: false }));
const hatching = () => !!S.active.tula && S.quests.tula === 1, eggThere = e => hatching() && !S.isle.eggs.includes(e.i);
function digEgg(e) { e.state = 'walk'; e.x = e.hx; sound.play('peep'); otter.joy = 2; burst('dust', e.x, groundY(e.x) - 6, 14, 80, 0.9, 7, '#f0dca6'); floatText(e.x, groundY(e.x) - 60, pick(['Hello, world!', 'Is that the sea?', 'Mama? No. Otter!', 'So much light!'])); }
function updateEggs(dt) {
  for (const e of EGGS) {
    if (e.state !== 'walk') continue; if (!eggThere(e)) { e.state = 'egg'; e.x = e.hx; continue; }
    e.wait = Math.abs(otter.x - e.x) > 240; e.peep -= dt;
    if (e.peep < 0) { e.peep = rand(3, 5); if (Math.abs(otter.x - e.x) < 600) { sound.play('peep'); if (e.wait) floatText(e.x, groundY(e.x) - 44, 'Wait for me!'); } }
    if (e.wait) continue; e.x += e.d * 38 * dt;
    if (groundY(e.x) < 5) continue;
    e.state = 'egg'; S.isle.eggs.push(e.i); splash(e.x, 0.25); sound.play('chime'); burst('heart', e.x, -20, 5, 50, 1.4, 7, '#e88d8d'); floatText(e.x, -44, S.isle.eggs.length < 7 ? `${S.isle.eggs.length} of 7 little turtles` : 'That was the last one', '#ffe9b0'); bus.emit('hatch'); UI.dirty = true; saveGame();
  }
}

// ================================ Three empty houses at the bottom of the lagoon, for a crab who is moving
const HOMES = [{ id: 'teapot', x: 44480, name: 'An old teapot' }, { id: 'conch', x: 45260, name: 'A pink conch' }, { id: 'pot', x: 45900, name: 'A flower pot' }];
const househunt = () => !!S.active.shelby && !S.quests.shelby;

// ================================ Paco’s hot spring and coconut bar, the hammock, the torches
const SPRING = { a: 47440, b: 47850, x: 47645 }, BAR = 47275, HAMMOCK = 46714, PERCH = 48480;
const TORCHES = [46430, 47180, 47915, 48870, 49235];
const inSpring = () => otter.mode === 'swim' && otter.x > SPRING.a && otter.x < SPRING.b;
let springT = 0, edgeT = 0;
function drinkCoco() {
  if (haveRes('coconut') < 1) { sound.play('no'); floatText(otter.x, otter.y - 90, 'Bring a coconut. Squirt a palm tree'); return; }
  S.inv.coconut--; G.warm = Math.max(G.warm, 150); otter.joy = 2.6; sound.play('pickup', 0.8); sound.play('pop', 0.6); burst('heart', BAR, groundY(BAR) - 70, 4, 40, 1.4, 7, '#e88d8d'); floatText(otter.x, otter.y - 92, 'Fresh and cold! You swim faster for a while'); bus.emit('cocodrink'); UI.dirty = true; saveGame();
}
function lieDown() {
  if (G.locked || G.party) return; G.locked = true; Object.assign(otter, { x: HAMMOCK, vx: 0, joy: 3 }); sound.play('sleep'); UI.fade(true);
  setTimeout(() => { S.time += 1 / 24; updateSky(); }, 1250); setTimeout(() => { UI.fade(false); G.locked = false; bus.emit('sit'); bus.emit('hammock'); saveGame(); }, 1500);
}

// ================================ Mango copies every sound
const WORDS = { squirt: 'Pffffsh! Pffffsh! I am an otter!', stone: 'Tok! Tok! Tok!', hop: 'Hup! Hup! Hup!' };
const mango = { say: 0, squirt: 0, bob: 0 };
const hearMe = () => !!S.met.mango && inWarm() && Math.abs(otter.x - PERCH) < 420 && !G.locked && !UI.talkState;
function mangoHears(w) {
  if (!hearMe() || mango.say > 0) return; mango.say = 4; mango.bob = 1.6; const teach = S.active.mango && !S.quests.mango && !S.isle.words.includes(w);
  setTimeout(() => { floatText(PERCH, groundY(PERCH) - 158, WORDS[w]); if (w === 'stone') for (let i = 0; i < 3; i++) setTimeout(() => sound.play('toc'), i * 160); else if (w === 'squirt') sound.play('squirt'); else sound.play('squeak'); }, 700);
  if (teach) { S.isle.words.push(w); burst('note', PERCH, groundY(PERCH) - 130, 4, 40, 1.5, 12, '#ffe2a0'); bus.emit('mangoword'); UI.dirty = true; }
}
bus.on('juggle', () => mangoHears('stone'));

// ================================ Who lives here
Object.assign(FRIENDS, {
  tula: { name: 'Tula', kind: 'Sea turtle', x: ferry.x, y: 0, r: 175, pitch: 0.5, col: '#5f9a6a', top: 112, h: 20, isle: true },
  shelby: { name: 'Shelby', kind: 'Hermit crab', x: 46530, y: groundY(46530), r: 95, pitch: 1.5, col: '#ef8a5c', top: 84, h: 20, isle: true },
  paco: { name: 'Paco', kind: 'Capybara', x: SPRING.x + 40, y: 4, r: 130, pitch: 0.6, col: '#a87748', top: 104, h: 26, isle: true },
  mango: { name: 'Mango', kind: 'Parrot', x: PERCH, y: groundY(PERCH), r: 105, pitch: 1.75, col: '#e8483f', top: 158, h: 88, isle: true },
});
SMALL_HOURS.push('tula'); // the ferry runs all night
Object.assign(OUTFITS, { lei: 'Flower garland' }); Object.assign(GIVER, { lei: 'paco' });
Object.assign(RES, { coconut: { name: 'coconut', many: 'coconuts' } }); BUYS.coconut = [1, 1];
Object.assign(SOAK, {
  tula: ['A little rain. How nice.', 'You may do that all day. I have time.'], shelby: ['Eek! Straight in through the front door!', 'I have to mop now, you know.'],
  paco: ['Mmm. A shower in the bath.', 'I was already wet, my friend.'], mango: ['Man overboard! Man overboard!', 'My feathers! Do you know how long this takes?'],
});
Object.assign(SMALLTALK, {
  tula: ['I am in no hurry. I was in a hurry once. In 1911. It was not for me.', 'The mountain was smaller when I was young. Or I was.', 'Keep your flippers in the water and your head in the sun.'],
  shelby: ['I am not shy. I am just indoors.', 'Good evening! Mind the doorstep. It is my foot.', 'Everybody carries something around. I carry the kitchen.'],
  paco: ['Nothing to do today. Same as yesterday. Both very good days.', 'When the water is warm, everybody is your friend.', 'I had a worry this morning. I put it in the hot water, and it got soft.', 'Sit, sit. The world is still there later.'],
  mango: ['Polly wants a what? My name is Mango!', 'Hello Hello! Hello Hello! There is a lot of hello in me today.', 'I can say “coconut” in four languages. Coconut. Coconut. Coconut. Coconut.', 'Big wave! Big wave! No. Small wave.'],
});
Object.assign(QUESTS, {
  tula: [
    { title: 'Wash 6 barnacles off Tula’s shell', need: { event: 'barnacle', n: 6 }, onAsk: () => { S.active.tula.p = S.isle.barn.length; },
      ask: ['Slowly... slowly... ah. Hello, little one.', 'I am Tula. Every day I swim around this mountain to the warm side and back. There is an island there. Palm trees. Very good sand.', 'I would take you along. But there are six barnacles on my shell, and they itch so much that I swim in circles.', 'You have good cheeks for squirting. Hold F and give them a wash, would you?'], done: ['Aaaah. I have not felt that light since I was an egg.', 'Climb up whenever you like, and I will carry you around the mountain. Sit in the middle. It is less wobbly.'], reward: { shell: 6, flag: 'ferry', text: 'Tula carries you around the mountain now' } },
    { title: 'Help 7 little turtles into the sea', need: { event: 'hatch', n: 7 }, onAsk: () => { S.active.tula.p = S.isle.eggs.length; },
      ask: ['Now that my back is quiet, I can think again. And I am thinking of my eggs.', 'Seven of them, in warm sand. Two on the little sandbank, three on the near beach of Coconut Island, two on the far one. They must be ready by now.', 'Look for the wiggling sand and dig gently. Then walk with them to the water. They are brave, but only when somebody is next to them.'], done: ['All seven! I counted them as they swam by. They told me about a furry turtle with whiskers.', 'My mother gave me this stone. You have earned it more than I have.'], reward: { shell: 10, pearl: 3, stone: 'shellback' } },
  ],
  paco: [
    { title: 'Bring Paco 3 coconuts', need: { items: { coconut: 3 } },
      ask: ['Ah. Good day, good day. Come in, the water is perfect.', 'I am Paco. That over there is my coconut bar. It has everything. Except coconuts.', 'They hang up in the palm trees, and I am more of a sitting animal. A good squirt brings them down. Three would be plenty.'], done: ['Listen to that. Glug, glug. Good ones.', 'The bar is open! Bring me a coconut any time, and I will make you a drink that puts wind in your tail.'], reward: { shell: 6, crystal: 3, text: 'Paco’s coconut bar is open' } },
    { title: 'Sit in the hot spring for 12 seconds', need: { event: 'hotspring', n: 12 },
      ask: ['You are always busy, my friend. Swim here, carry that.', 'Come and sit in the hot spring with me. Twelve seconds. No fish, no stones, no favours. Just warm.'], done: ['See? Nothing happened. Wasn’t it wonderful?', 'I made this while you were doing nothing. Flowers from the hill. It suits your neck.'], reward: { shell: 8, outfit: 'lei' } },
  ],
  mango: [
    { title: 'Teach Mango 3 new sounds', need: { event: 'mangoword', n: 3 }, onAsk: () => { S.active.mango.p = S.isle.words.length; },
      ask: ['Hello Hello! Hello Hello! Who is there? Who is there?', 'I am Mango! I can say everything! But I have said everything already, and now I am bored.', 'Make some new sounds for me! A squirt, a hop, a stone in your paws. Right here, where I can hear it!'], done: ['Pffsh! Tok tok! Hup hup! I am SO good at this!', 'Here, a wave board! It washed up on the far beach. Swim out behind the island, and when a big wave comes, get in front of it and hold ←. Wheeee!'], reward: { shell: 6, perk: 'board', text: 'You have a wave board now' } },
    { title: 'Ride the big waves for 10 seconds', need: { event: 'surfsec', n: 10 },
      ask: ['Did you try the board? Did you? Did you?', 'Ten seconds! All together, not all at once. I will watch from up here and shout!'], done: ['BIG WAVE! Did you hear me shout? I shouted “big wave”!', 'You need a place for your towel. Here is a parasol, and the plans, so that you can make more.'], reward: { shell: 8, flag: 'recParasol', item: ['parasol', 1, 'a beach parasol'] } },
  ],
  shelby: [
    { title: 'Find 3 empty houses in the lagoon', need: { event: 'home', n: 3 }, onAsk: () => { S.active.shelby.p = S.isle.homes.length; },
      ask: ['Oof. Good day. Excuse me if I do not come out. I cannot. I am stuck.', 'I am Shelby, and this house is two sizes too small. I can feel my own elbows.', 'There are some nice empty ones at the bottom of the lagoon. Could you bring me three? One should try houses on before one moves.'], done: ['The conch is lovely, but it echoes. The flower pot has a hole in the floor. But THIS!', 'It has a handle! It has a spout! I can look out of the spout! I am never moving again.'], reward: { shell: 8, pearl: 2, text: 'Shelby lives in a teapot now' } },
    { title: 'A garden for Shelby’s teapot', need: { items: { flower: 4, pebble: 6 } },
      ask: ['A teapot this nice needs a front garden. It is only right.', 'Four flowers and six pebbles, if you please. I will do the arranging. I have the claws for it.'], done: ['Pebbles left, flowers right. Or the other way round if I turn around.', 'Come to tea whenever you like! You bring the tea. And the cups. I have the pot.'], reward: { shell: 10, crystal: 2, flag: 'teagarden' } },
  ],
});
TASKS.push(
  { id: 'coconut', text: 'Squirt down 3 coconuts', ev: 'coconut', n: 3, r: 2, when: () => S.zones.isle },
  { id: 'surf', text: 'Ride the big waves for 6 seconds', ev: 'surf', n: 6, r: 3, add: d => d.dt, when: () => S.perks.board },
  { id: 'spa', text: 'Sit in Paco’s hot spring for 8 seconds', ev: 'hotspring', n: 8, r: 2, when: () => S.met.paco },
  { id: 'cocodrink', text: 'Have a drink at Paco’s coconut bar', ev: 'cocodrink', n: 1, r: 2, when: () => S.quests.paco },
  { id: 'hammock', text: 'Lie in the hammock on Coconut Island', ev: 'hammock', n: 1, r: 1, when: () => S.zones.isle },
  { id: 'rainbowfish', text: 'Catch a Rainbow Parrotfish', ev: 'catch', n: 1, r: 3, test: d => d.sp === 'rainbow', when: () => S.zones.strait },
  { id: 'tang', text: 'Catch 2 Lemon Tangs', ev: 'catch', n: 2, r: 2, test: d => d.sp === 'tang', when: () => S.zones.lagoon },
  { id: 'dorado', text: 'Catch a Sunset Dorado', ev: 'catch', n: 1, r: 5, test: d => d.sp === 'dorado', when: () => S.zones.drop },
);
for (const t of TASKS.slice(-8)) TASK[t.id] = t;
MORE_HINTS.push(
  { id: 'tula', text: 'Something very big and very slow is floating at the cliff past Star Island. Swim there along the surface.', when: () => S.zones.stars && !inWarm(), done: () => S.met.tula },
  { id: 'ferry', text: 'Swim up to Tula and press E to ride around the mountain.', when: () => S.flags.ferry, done: () => S.zones.strait },
  { id: 'coconut', text: 'Stand under a palm tree, hold ↑ and squirt with F to bring down the coconuts.', when: () => inWarm() && S.active.paco && !S.quests.paco, done: () => haveRes('coconut') > 0 || S.quests.paco },
  { id: 'surf', text: 'Behind the island, swim in front of a big wave at the surface and hold ←.', when: () => S.perks.board && inWarm(), done: () => (S.stats.surf || 0) > 1.5 },
);
KEEP.push([DOCKS.warm - 170, DOCKS.warm + 170, 'float'], [SPRING.a - 40, SPRING.b + 30, 'float bed land'], [BAR - 70, BAR + 70, 'land'], [HAMMOCK - 140, HAMMOCK + 140, 'land'], [49400, 52700, 'float'], ...HOMES.map(h => [h.x - 50, h.x + 50, 'bed']));

// Things to gather, and air from the sea floor
for (const [type, xs] of [['pebble', [41860, 42240, 42620, 43060, 44080, 44340, 44900, 45480, 46060, 49460, 49640, 49900]], ['shell', [41960, 42480, 42820, 43300, 44220, 44700, 45100, 45640, 46200, 49540, 49820, 50240, 50620]], ['pearl', [42380, 43160, 44800, 45700, 50100, 50560, 50860]], ['crystal', [41800, 50760]],
  ['flower', [47150, 47220, 47340, 47900, 48060, 48130, 48340, 48600, 48690, 48800, 48920]], ['wood', [42600, 44000, 45400]]]) for (const x of xs) nodes.push({ type, x, y: groundY(x) - (type === 'crystal' ? 6 : type === 'flower' ? 0 : type === 'pearl' ? 4 : 5), t: 0, ph: hash(x) * TAU, pop: 1, ...(type === 'wood' ? { home: x, lo: 41800, hi: 46150 } : {}) });
for (const x of [42000, 42700, 44400, 45350, 46000, 49700, 50300, 50800]) vents.push({ x, t: hash(x) * 3 });

// ================================ Every moment
const isleNews = id => { const q = questOf(id); return !S.met[id] || !!(q && (questReady(id) || !S.active[id])); };
function isleNear() {
  const o = otter, out = []; if (o.mode === 'ride' || o.x < 30000) return null;
  if (S.flags.ferry && !ferry.ride && o.mode === 'swim' && !isleNews('tula')) { const d = hypot(ferry.x - o.x, o.y * 0.7); if (d < 185) out.push([d * 0.3, { key: 'ferry' + ferry.at, label: ferry.at === 'east' ? 'Ride Tula to the warm side' : 'Ride Tula back around the mountain', act: boardFerry }]); }
  if (!inWarm() || o.mode !== 'land') return out[0] || null;
  for (const e of EGGS) if (eggThere(e) && e.state === 'egg') { const d = Math.abs(e.x - o.x); if (d < 46) out.push([d * 0.3, { key: 'egg' + e.i, label: 'Dig gently', act: () => digEgg(e) }]); }
  if (S.quests.paco) { const d = Math.abs(BAR - o.x); if (d < 60) out.push([d * 0.5, { key: 'bar', label: 'Have a coconut drink', cost: { coconut: 1 }, act: drinkCoco }]); }
  { const d = Math.abs(HAMMOCK - o.x); if (d < 52) out.push([d + 14, { key: 'hammock', label: 'Lie in the hammock for an hour', act: lieDown }]); }
  return out.sort((a, b) => a[0] - b[0])[0] || null;
}
function touchIsle(bx, by) {
  if (bx < WARM) return;
  for (const q of COCOS) if ((q.state === 'lie' || (q.state === 'fall' && q.vy > 0)) && hypot(q.x - bx, q.y - by) < 40) pickCoco(q);
  if (househunt()) for (const h of HOMES) if (!S.isle.homes.includes(h.id) && hypot(h.x - bx, groundY(h.x) - 16 - by) < 46) { S.isle.homes.push(h.id); sound.play('chime'); otter.joy = 2; burst('spark', h.x, groundY(h.x) - 16, 16, 110, 1.2, 4, '#ffe2a0'); floatText(h.x, by - 40, h.name); bus.emit('home'); UI.dirty = true; saveGame(); }
}
function isleTargets(add) {
  if (otter.x > 30000) for (let i = 0; i < 6; i++) if (barnLeft(i) && S.active.tula) { const [x, y] = barnAt(i); add(x, y, 15, () => washBarnacle(i), false); }
  if (inWarm()) for (const q of COCOS) if (q.state === 'hang') add(q.x, q.y, 18, () => { if (++q.wet > 5) { q.state = 'fall'; q.vx = rand(-26, 26); q.vy = -30; sound.play('pop', 0.6); } }, false);
}
function isleAims() {
  if (otter.x < 30000) return []; const out = []; if (S.active.tula) for (let i = 0; i < 6; i++) if (barnLeft(i)) out.push(barnAt(i));
  if (inWarm()) for (const q of COCOS) if (q.state === 'hang') out.push([q.x, q.y]); return out;
}
let hopping = false;
function updateIsle(dt) {
  const o = otter; if (ferry.ride && o.mode !== 'ride') { placeFerry('east'); G.locked = false; UI.fade(false); } // a new river in the middle of a ride
  if (!ferry.ride) { const at = o.x > WARM ? 'warm' : 'east'; if (ferry.at !== at) placeFerry(at); }
  FRIENDS.tula.x = ferry.x; FRIENDS.tula.y = tulaY();
  if (G.title || o.x < 30000) { surf.on = false; surf.k = 0; return; }
  if (!inWarm()) return;
  updateSurf(dt); updateCocos(dt); updateEggs(dt); mango.say -= dt; mango.bob -= dt; edgeT -= dt;
  if (inSpring()) { G.warm = Math.max(G.warm, 60); if (hypot(o.vx, o.vy) < 90 && (springT += dt) > 1) { springT -= 1; bus.emit('hotspring'); if (Math.random() < 0.3) part('heart', o.x, o.y - 40, 0, -26, 1.5, 7, '#e88d8d'); } }
  if (squirt.on && o.mode === 'land' && hearMe()) { if ((mango.squirt += dt) > 0.6) { mango.squirt = 0; mangoHears('squirt'); } } else mango.squirt = 0;
  const hop = o.mode === 'air'; if (hop && !hopping) mangoHears('hop'); hopping = hop;
  if (o.x > WORLD_R - 30 && input.x > 0.2 && edgeT < 0) { edgeT = 12; floatText(o.x - 40, o.y - 70, 'This is where the sea ends'); }
  if (Math.abs(G.cam.x - SPRING.x) < 1100 && Math.random() < dt * 9) part('steam', rand(SPRING.a + 30, SPRING.b - 30), -4, rand(-8, 8), -rand(16, 34), 3, rand(8, 15), '#ffffff');
  for (let i = 0; i < 2; i++) { const x = crestX(i); if (swellH(x) > 12 && Math.abs(x - G.cam.x) < 900 && Math.random() < dt * 16) part('drop', x - rand(4, 26), surfaceY(x) - 2, -rand(20, 90), -rand(10, 60), 0.6, rand(1.4, 3)); }
}

// ================================ The sky and the sea are warmer here, whatever the season
const sunnyHere = () => Math.max(warmHere(), smooth(69900, 70900, G.cam.x)); // the tropics, and Italy
function warmSky() {
  const k = sunnyHere() * smooth(-1500, -900, G.cam.y); if (k <= 0) return;
  const d = 1 - sky.night * 0.86, dusk = smooth(0.64, 0.74, S.time) * smooth(0.87, 0.79, S.time), t = (n, col, a) => { sky[n] = mixArr(sky[n], col, a * k); };
  t('top', '#46aee2', 0.55 * d); t('hor', '#fff1cf', 0.5 * d); t('wt', '#3dd3c6', 0.74 * d); t('wd', '#1683ab', 0.66 * d);
  t('hor', '#ff9a68', 0.72 * dusk); t('top', '#8c62b4', 0.45 * dusk); t('wt', '#e59a8c', 0.24 * dusk);
}
function drawIsleSky(c, L, w) { // islands far away, and a volcano that only smokes
  const k = warmHere(); if (k < 0.02) return; const off = (G.cam.x - 46000) * 0.045, n = sky.night; c.globalAlpha = k;
  for (const [x, s, kind] of [[-330, 1, 0], [420, 1.25, 1], [760, 0.7, 0]]) {
    const X = G.cam.x + x - off; if (X < L - 260 || X > L + w + 260) continue; c.fillStyle = css(mixArr(sky.hor, mixArr('#4f8fa0', '#1c2a50', n), 0.45)); c.beginPath();
    if (kind) { c.moveTo(X - 210 * s, 8); c.quadraticCurveTo(X - 70 * s, -20, X - 26 * s, -128 * s); c.lineTo(X - 8 * s, -120 * s); c.lineTo(X + 20 * s, -130 * s); c.quadraticCurveTo(X + 70 * s, -24, X + 220 * s, 8); } else { c.moveTo(X - 170 * s, 8); c.bezierCurveTo(X - 110 * s, -40 * s, X - 40 * s, -62 * s, X, -38 * s); c.bezierCurveTo(X + 60 * s, -56 * s, X + 110 * s, -20 * s, X + 170 * s, 8); } c.fill();
    if (kind) for (let i = 0; i < 4; i++) { const u = (G.t * 0.05 + i / 4) % 1; fillEll(c, X + u * 70, -140 * s - u * 90, 12 + u * 26, 9 + u * 17, css(mixArr(sky.hor, '#ffffff', 0.4 * (1 - n)), 0.5 * (1 - u))); }
  }
  c.globalAlpha = 1;
}

// ================================ Pictures
const CORALCOL = ['#ff7f6a', '#ffb347', '#f06ba8', '#a27be0', '#4fc9b4', '#ffd95e'];
const REEFS = []; for (let i = 0; i < 74; i++) { const x = 41840 + i * 60 + hash(i + 300) * 40; if (x > 46180 || (x > 43340 && x < 43860) || HOMES.some(h => Math.abs(h.x - x) < 46)) continue; REEFS.push({ x, i, k: Math.floor(hash(i + 311) * 5), s: 0.75 + hash(i + 303) * 0.7 }); }
for (let i = 0; i < 20; i++) REEFS.push({ x: 49480 + i * 74 + hash(i + 340) * 40, i: i + 90, k: Math.floor(hash(i + 351) * 5), s: 0.8 + hash(i + 353) * 0.8 });
function drawCoral(c, q) {
  const g = groundY(q.x), d = clamp(g / 1100, 0, 0.55), A = mix(CORALCOL[q.i % 6], '#1f6f8c', d), D = mix(CORALCOL[(q.i + 3) % 6], '#1f6f8c', d), sw = Math.sin(G.t * 0.9 + q.i) * 5; c.save(); c.translate(q.x, g + 4); c.scale(q.s, q.s); c.lineCap = 'round';
  if (q.k === 0) { const br = (x, y, a, l, w) => { const ex = x + Math.cos(a) * l, ey = y + Math.sin(a) * l; line(c, x, y, ex, ey, A, w); if (l > 13) { br(ex, ey, a - 0.45, l * 0.72, w * 0.76); br(ex, ey, a + 0.5, l * 0.7, w * 0.76); } }; br(0, 0, -1.57, 34, 10); }
  else if (q.k === 1) { c.fillStyle = A; c.beginPath(); c.arc(0, 0, 32, Math.PI, 0); c.fill(); c.strokeStyle = 'rgba(255,255,255,.32)'; c.lineWidth = 2.4; for (const r of [9, 17, 25]) { c.beginPath(); c.arc(0, 0, r, Math.PI + 0.25, -0.25); c.stroke(); } }
  else if (q.k === 2) for (const [x, h] of [[-15, 32], [0, 50], [15, 38]]) { rrect(c, x - 7, -h, 14, h + 4, 6); c.fillStyle = A; c.fill(); fillEll(c, x, -h + 2, 7, 3.4, 'rgba(40,20,50,.35)'); }
  else if (q.k === 3) { c.strokeStyle = A; c.lineWidth = 3; for (let i = 0; i < 7; i++) { const a = -2.5 + i * 0.31; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(Math.cos(a) * 26, Math.sin(a) * 26, Math.cos(a) * 52 + sw, Math.sin(a) * 52); c.stroke(); } c.lineWidth = 1.6; for (const r of [22, 36, 48]) { c.beginPath(); c.arc(sw * r / 60, 0, r, -2.5, -0.64); c.stroke(); } }
  else { for (let i = 0; i < 6; i++) { c.strokeStyle = mix(i % 2 ? '#6fcf8a' : '#46ad78', '#1f6f8c', d); c.lineWidth = 5; c.beginPath(); c.moveTo(-20 + i * 8, 2); c.quadraticCurveTo(-24 + i * 8, -20, -20 + i * 8 + sw * 1.4, -34 - hash(i + q.i) * 26); c.stroke(); } c.fillStyle = D; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + 0.3, r = i % 2 ? 5 : 12; c.lineTo(30 + Math.cos(a) * r, -3 + Math.sin(a) * r * 0.6); } c.fill(); }
  c.restore();
}
function drawPalm(c, p) {
  const [x, s, d] = p, y = groundY(x) + 6, n = sky.night * 0.55, sw = Math.sin(G.t * 0.7 + x) * 4, bx = d * 50 * s + sw, by = -172 * s; c.save(); c.translate(x, y); c.lineCap = 'round';
  c.strokeStyle = mix('#a87c50', '#2f2d44', n); for (const [w, col] of [[17, '#93683f'], [10, '#b98d5c']]) { c.strokeStyle = mix(col, '#2f2d44', n); c.lineWidth = w * s; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(d * 6 * s, by * 0.6, bx, by); c.stroke(); }
  c.strokeStyle = mix('#7d5733', '#26243a', n); c.lineWidth = 2; for (let i = 1; i < 9; i++) { const u = i / 9, qx = 2 * u * (1 - u) * d * 6 * s + u * u * bx, qy = 2 * u * (1 - u) * by * 0.6 + u * u * by; c.beginPath(); c.arc(qx, qy - 5 * s, 8 * s, 0.5, 2.6); c.stroke(); }
  c.translate(bx, by);
  [[-2.95, 92], [-2.45, 84], [-0.2, 92], [-0.7, 84], [-1.95, 62], [-1.2, 62], [2.75, 74], [0.4, 74]].forEach(([a, l], i) => {
    const e = a + Math.sin(G.t * 0.9 + i + x) * 0.05, X = Math.cos(e) * l * s, Y = Math.sin(e) * l * s * 0.62 + 22 * s, mx = X * 0.5, my = Math.min(-14, Y * 0.5 - 30) * s; c.fillStyle = mix(i % 2 ? '#4f9e46' : '#6cb84e', '#1f3a4c', n);
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(mx, my - 10 * s, X, Y); c.quadraticCurveTo(mx * 0.95, my + 16 * s, 0, 5 * s); c.fill();
    c.strokeStyle = mix('#a5d873', '#335766', n); c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(mx, my, X, Y); c.stroke();
  });
  c.restore();
}
function drawCoconut(c, x, y, r) { fillEll(c, x, y, r, r * 0.95, '#7a5033'); fillEll(c, x - r * 0.28, y - r * 0.34, r * 0.42, r * 0.28, '#9c6d48', -0.5); for (const [a, b] of [[0.2, 0.05], [0.5, 0.2], [0.25, 0.42]]) fillEll(c, x + r * a, y + r * b, r * 0.1, r * 0.12, '#3b2519'); }
function drawIsleBack(c, L, R) { // before the ground, so that trunks and corals stand in it
  if (R < WARM) return;
  for (const q of REEFS) if (q.x > L - 80 && q.x < R + 80) drawCoral(c, q);
  // Old friends of Tula, always just passing by
  for (let i = 0; i < 3; i++) { const u = G.t * (0.05 + i * 0.012) + i * 2.1, x = 44950 + Math.sin(u) * 900, y = 110 + i * 34 + Math.sin(u * 3) * 16; if (x > L - 60 && x < R + 60) { c.globalAlpha = 0.8; drawLittleTurtle(c, x, Math.min(y, groundY(x) - 40), 1.7 - i * 0.2, Math.cos(u) > 0 ? 1 : -1, G.t * 2 + i); c.globalAlpha = 1; } }
  if (S.quests.tula > 1) for (let i = 0; i < 7; i++) { const u = G.t * 0.16 + i * 0.34, x = 42500 + Math.sin(u) * 520, y = 70 + (i % 3) * 26 + Math.sin(u * 4 + i) * 12; if (x > L - 40 && x < R + 40) drawLittleTurtle(c, x, y, 0.62, Math.cos(u) > 0 ? 1 : -1, G.t * 5 + i); }
  for (const p of PALMS) if (p[0] > L - 170 && p[0] < R + 170) drawPalm(c, p);
}
function drawLittleTurtle(c, x, y, s, f, ph) {
  const a = Math.sin(ph) * 0.5; c.save(); c.translate(x, y); c.scale(s * f, s); for (const [px, py, l, k] of [[10, 5, 17, 1], [-12, 4, 9, -0.6]]) { c.save(); c.translate(px, py); c.rotate(1.9 + a * k); fillEll(c, l / 2, 0, l / 2 + 2, 4, '#7fae6a'); c.restore(); }
  fillEll(c, 24, -2, 8, 6.4, '#8dbb76'); fillEll(c, 27, -4, 1.4, 1.6, '#231d1a'); fillEll(c, 0, 3, 19, 7, '#d8d49a'); c.fillStyle = '#4f8a5c'; c.beginPath(); c.ellipse(0, 2, 21, 15, 0, Math.PI, 0); c.fill(); c.strokeStyle = '#86bd7c'; c.lineWidth = 1.6; for (const k of [-8, 0, 8]) { c.beginPath(); c.moveTo(k, 1); c.lineTo(k * 0.6, -11); c.stroke(); } c.restore();
}
function drawHouse2(c, id) { // y 0 is the ground
  if (id === 'teapot') { c.strokeStyle = '#5f97b8'; c.lineWidth = 6; c.beginPath(); c.arc(-26, -20, 12, 1, 5.2); c.stroke(); c.fillStyle = '#7db6d4'; c.beginPath(); c.moveTo(16, -12); c.quadraticCurveTo(36, -14, 38, -38); c.lineTo(45, -36); c.quadraticCurveTo(46, -4, 16, -2); c.fill(); fillEll(c, 0, -20, 26, 21, '#7db6d4'); fillEll(c, 0, -38, 15, 5, '#5f97b8'); fillEll(c, 0, -45, 4.4, 4.4, '#f0c766'); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; fillEll(c, Math.cos(a) * 6, -19 + Math.sin(a) * 6, 4, 4, '#fdf3e0'); } fillEll(c, 0, -19, 3, 3, '#f0c766'); }
  else if (id === 'conch') { c.fillStyle = '#f2a9b4'; c.beginPath(); c.moveTo(-32, -8); c.bezierCurveTo(-18, -46, 24, -44, 28, -14); c.bezierCurveTo(24, 4, -8, 4, -32, -8); c.fill(); fillEll(c, 13, -14, 12, 8, '#ffdfe0', 0.4); c.strokeStyle = '#d97f92'; c.lineWidth = 2; for (const k of [-16, -7, 3]) { c.beginPath(); c.moveTo(k, -30 - k * 0.2); c.quadraticCurveTo(k - 7, -16, k - 2, -3); c.stroke(); } }
  else { c.fillStyle = '#c8683f'; c.beginPath(); c.moveTo(-22, -36); c.lineTo(22, -36); c.lineTo(15, 0); c.lineTo(-15, 0); c.fill(); rrect(c, -26, -44, 52, 11, 3); c.fillStyle = '#dd7f52'; c.fill(); fillEll(c, 0, -40, 18, 3, '#5e2f20'); }
}
function drawTropic(c, L, R) {
  if (R < WARM) return; const n = sky.night * 0.5, m = (a, b = '#2f3450') => mix(a, b, n), on = x => x > L - 130 && x < R + 130, t = G.t;
  for (const h of HOMES) if (on(h.x) && !S.isle.homes.includes(h.id) && !S.quests.shelby) { const y = groundY(h.x) + 3; if (househunt()) { c.globalAlpha = 0.45 + Math.sin(t * 3) * 0.15; c.drawImage(glow('#ffe2a0'), h.x - 60, y - 80, 120, 120); c.globalAlpha = 1; } c.save(); c.translate(h.x, y); c.rotate(0.16); drawHouse2(c, h.id); c.restore(); }
  for (const e of EGGS) if (eggThere(e) && on(e.x)) {
    const y = groundY(e.x); if (e.state === 'egg') { const w = Math.max(0, Math.sin(t * 1.7 + e.i * 2)) * Math.sin(t * 30) * 1.6; fillEll(c, e.x + w, y - 2, 25, 9, '#e6cb8c'); fillEll(c, e.x + w - 3, y - 5, 17, 6, '#f7e6b4'); for (const k of [-9, 0, 9]) line(c, e.x + k + w, y - 8, e.x + k + 3 + w, y - 4, '#d2b172', 1.6); } else drawLittleTurtle(c, e.x, y - 5 - (e.wait ? 0 : Math.abs(Math.sin(t * 8)) * 2), 0.72, e.wait ? (otter.x > e.x ? 1 : -1) : e.d, e.wait ? 0 : t * 11);
  }
  for (const q of COCOS) if (q.state !== 'gone' && on(q.x)) { const s = 9.5 * (0.3 + 0.7 * q.pop), y = q.state === 'lie' && groundY(q.x) > 0 ? cocoFloor(q.x) : q.y; c.save(); c.translate(q.x, y); c.rotate(q.rot); drawCoconut(c, 0, 0, s); c.restore(); }
  for (const x of TORCHES) if (on(x)) { const y = groundY(x); line(c, x, y + 4, x, y - 74, m('#8f6338'), 6); rrect(c, x - 8, y - 88, 16, 16, 4); c.fillStyle = m('#b98a4e'); c.fill(); line(c, x - 8, y - 80, x + 8, y - 80, m('#7c5535'), 2); if (sky.night > 0.12) flame(c, x, y - 86, 0.72, t, x); }
  if (on(HAMMOCK)) { const y = groundY(HAMMOCK), a = [46606, y - 68], b = [46822, y - 68], sag = y - 20 + Math.sin(t * 0.9) * 2; c.strokeStyle = m('#f1e2bb'); c.lineWidth = 2.6; c.beginPath(); c.moveTo(...a); c.lineTo(46648, y - 44); c.moveTo(...b); c.lineTo(46780, y - 44); c.stroke(); for (const [d, col] of [[0, '#ef7f5f'], [5, '#ffd071'], [10, '#58b9b0']]) { c.strokeStyle = m(col); c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(46648, y - 46 + d); c.quadraticCurveTo(HAMMOCK, sag + d + 12, 46780, y - 46 + d); c.stroke(); } }
  if (on(BAR)) { // Paco's bar: a counter, a straw roof and a sign
    c.save(); c.translate(BAR, groundY(BAR) + 4); for (const x of [-52, 52]) line(c, x, 0, x, -122, m('#8f6338'), 7); rrect(c, -62, -46, 124, 10, 4); c.fillStyle = m('#b98a5c'); c.fill(); for (let i = 0; i < 9; i++) { rrect(c, -54 + i * 12, -38, 11, 40, 3); c.fillStyle = m(i % 2 ? '#d1a56c' : '#bf9259'); c.fill(); }
    for (const [y, w, col] of [[-108, 82, '#c79a4c'], [-122, 66, '#d9b060'], [-136, 46, '#e8c678']]) { c.fillStyle = m(col); c.beginPath(); c.moveTo(-w, y + 12); for (let i = 0; i <= 12; i++) c.lineTo(-w + i * w / 6, y + 12 + (i % 2 ? 7 : 0)); c.lineTo(w * 0.62, y - 10); c.lineTo(-w * 0.62, y - 10); c.fill(); }
    const open = S.quests.paco > 0; if (open) for (const x of [-34, -10, 16]) { drawCoconut(c, x, -55, 9); fillEll(c, x, -61, 7, 2.4, '#fff8e8'); line(c, x + 2, -61, x + 8, -76, x < -20 ? '#e8603f' : '#3aa7a0', 2.4); } rrect(c, -24, -98, 48, 20, 5); c.fillStyle = m('#f6e8c4'); c.fill(); if (open) drawCoconut(c, 0, -88, 7); else line(c, -14, -88, 14, -88, m('#c9a878'), 3); c.restore(); }
  // Stones around the hot spring
  if (R > SPRING.a - 40 && L < SPRING.b + 40) for (let i = 0; i < 8; i++) { const x = [47394, 47410, 47424, 47436, 47826, 47838, 47852, 47868][i], y = Math.min(groundY(x), 2); fillEll(c, x, y, 13 + hash(i) * 6, 9 + hash(i + 4) * 4, m(i % 2 ? '#a49c92' : '#8b857f')); fillEll(c, x - 3, y - 4, 7, 3, 'rgba(255,250,230,.25)'); }
  if (on(46580) && S.flags.teagarden) { const x0 = 46500; for (let i = 0; i < 6; i++) fillEll(c, x0 - 18 + i * 15, groundY(x0 - 18 + i * 15) - 1, 6, 4, m(i % 2 ? '#b5b0a4' : '#94a3a6')); for (let i = 0; i < 4; i++) { const x = x0 - 26 + i * 27, y = groundY(x); line(c, x, y, x, y - 15, '#6d9248', 2.4); for (let j = 0; j < 5; j++) { const a = j / 5 * TAU; fillEll(c, x + Math.cos(a) * 4.4, y - 18 + Math.sin(a) * 4.4, 3.6, 3.6, m(['#ff9db0', '#ffe08a', '#fff4e4', '#c9a6f0'][i])); } fillEll(c, x, y - 18, 2.6, 2.6, '#e39a3a'); } }
}
function drawIsleFront(c, L, R) { // foam on the big waves, and warm water in front of whoever is bathing
  if (R < WARM) return;
  if (R > SPRING.a && L < SPRING.b) { c.fillStyle = css(sky.wt, 0.5); c.beginPath(); for (let x = SPRING.a; x <= SPRING.b - 24; x += 12) c.lineTo(x, surfaceY(x) + 4); for (let x = SPRING.b - 24; x >= SPRING.a; x -= 12) c.lineTo(x, Math.max(4, groundY(x))); c.fill(); }
  for (let i = 0; i < 2; i++) { const x = crestX(i), h = swellH(x); if (h < 4 || x < L - 200 || x > R + 200) continue; const k = h / 48; c.lineCap = 'round'; for (let j = 0; j < 9; j++) { const q = x - 42 + j * 11, r = (5 + Math.sin(G.t * 6 + j * 1.7) * 1.6 + (j < 5 ? j : 8 - j) * 0.9) * k; fillEll(c, q, surfaceY(q) + 1, r * 1.35, r, css(mixArr('#ffffff', sky.hor, 0.3), 0.85)); } c.strokeStyle = css('#ffffff', 0.3 * k); c.lineWidth = 2.4; for (const d of [26, 62, 104]) { c.beginPath(); for (let q = x + d; q < x + d + 46; q += 8) c.lineTo(q, surfaceY(q) + 9 + d * 0.06); c.stroke(); } }
}
function drawBoard(c) {
  if (surf.k < 0.04) return; const x = otter.x, a = Math.atan2(surfaceY(x + 18) - surfaceY(x - 18), 36); c.save(); c.globalAlpha = surf.k; c.translate(x - 4, surfaceY(x) + 9); c.rotate(a); fillEll(c, 0, 0, 50, 7.5, '#f6e6bf'); fillEll(c, 0, -1.5, 47, 5, '#ef7f5f'); fillEll(c, 0, -2, 40, 3, '#ffd071'); c.restore(); c.globalAlpha = 1;
}
function drawIsleFriend(c, id, t, talk, eye, dozing) {
  c.lineCap = c.lineJoin = 'round'; if (id === 'tula') return drawTula(c, t, talk, eye);
  if (id === 'paco') { // up to the chin in warm water
    const b = Math.sin(t * 0.9) * 1.5, A = '#a87748', D = '#7f5531'; c.translate(0, b); fillEll(c, -26, 8, 48, 27, A); fillEll(c, -44, 0, 22, 17, '#b58352'); c.fillStyle = A; blob(c, [[-6, 10], [-4, -26], [8, -46], [32, -48], [52, -40], [57, -20], [50, -4], [28, 6]]); c.fill();
    fillEll(c, 47, -22, 12, 15, '#8f633b'); fillEll(c, 53, -30, 5, 3.4, '#4a3020'); fillEll(c, 6, -46, 6.5, 6, D, -0.4); fillEll(c, 6.6, -45, 3.2, 3, '#c39065'); c.strokeStyle = '#3b2519'; c.lineWidth = 2.2; if (talk > 0 || (!dozing && Math.sin(t * 0.5) > 0.4)) eye(28, -34, 2.7); else { c.beginPath(); c.arc(28, -36, 4, 0.3, 2.8); c.stroke(); }
    c.beginPath(); c.moveTo(56, -13); c.quadraticCurveTo(48, -8 + Math.max(0, talk) * 3, 38, -13); c.stroke(); fillEll(c, 30, -20, 5, 3, 'rgba(240,140,110,.4)'); fillEll(c, 20, -53, 13, 3.6, '#fff4e0'); drawCoconut(c, 20, -63, 10); return;
  }
  if (id === 'mango') { // on a perch, on top of the hill
    const b = mango.bob > 0 ? Math.sin(t * 16) * 4 : Math.sin(t * 1.8) * 1.4; line(c, 0, 4, 0, -62, '#8f6338', 6); line(c, -24, -62, 24, -62, '#a5764e', 6); c.translate(0, b);
    for (const [x, col] of [[-22, '#2f7fd0'], [-16, '#e8483f'], [-10, '#f2c03c']]) line(c, -6, -72, x, -34, col, 6); c.fillStyle = '#e8483f'; blob(c, [[-14, -66], [-20, -92], [-8, -112], [10, -108], [16, -86], [8, -66]]); c.fill(); fillEll(c, 6, -84, 9, 15, '#ff7a5c'); c.fillStyle = '#2f7fd0'; blob(c, [[-20, -94], [-6, -98], [-2, -78], [-16, -54], [-22, -70]]); c.fill(); c.fillStyle = '#f2c03c'; blob(c, [[-20, -96], [-7, -100], [-5, -88], [-19, -84]]); c.fill();
    fillEll(c, 5, -116, 16, 15, '#e8483f'); fillEll(c, 11, -116, 8.5, 9, '#fff3e0'); eye(11, -118, 2.7); c.fillStyle = '#3a3138'; c.beginPath(); c.moveTo(18, -123); c.quadraticCurveTo(35, -120, 28, -104); c.quadraticCurveTo(24, -112, 18, -112); c.fill(); if (talk > 0 || mango.bob > 0) { c.beginPath(); c.moveTo(18, -110); c.quadraticCurveTo(24, -106, 24, -100); c.quadraticCurveTo(17, -102, 16, -108); c.fill(); } for (const k of [-0.5, 0, 0.5]) line(c, -4, -128, -12 + k * 10, -142 - k * 6, '#f2c03c', 3.6); line(c, -5, -66, -5, -60, '#5d5148', 4); line(c, 5, -66, 5, -60, '#5d5148', 4); return;
  }
  // Shelby
  const b = Math.sin(t * 1.5) * 1.2, A = '#ef8a5c', D = '#d06a40', home = S.quests.shelby > 0; for (const [x, k] of [[-6, -1], [4, 0], [13, 1]]) line(c, x, -10, x + 8 + k * 3, 1, D, 4.4);
  if (home) { c.save(); c.translate(-14, -4 + b * 0.5); c.scale(1.12, 1.12); drawHouse2(c, 'teapot'); c.restore(); } else { fillEll(c, -10, -20 + b, 16, 14, '#c9a878'); c.strokeStyle = '#8f6f4a'; c.lineWidth = 2.4; c.beginPath(); for (let i = 0; i < 22; i++) c.lineTo(-10 + Math.cos(i * 0.55) * (12 - i * 0.5), -20 + b + Math.sin(i * 0.55) * (11 - i * 0.46)); c.stroke(); }
  fillEll(c, 13, -15 + b, 13, 11, A); for (const [x, y] of [[11, -36], [21, -34]]) { line(c, x + 1, -20 + b, x, y + b, A, 3); fillEll(c, x, y - 1 + b, 4.8, 4.8, '#fffaf0'); eye(x + 1, y - 1 + b, 2.4); } c.strokeStyle = '#8f3f28'; c.lineWidth = 1.8; c.beginPath(); c.arc(17, -15 + b, 4.6, 0.3, 2.3); c.stroke(); if (talk > 0) fillEll(c, 17, -11 + b, 3, 2.4, '#8f3f28');
  c.save(); c.translate(29, -10 + b); c.rotate(-0.4 + Math.sin(t * 2.2) * 0.14); fillEll(c, 6, -3, 11, 8, A); c.fillStyle = '#e9d6a4'; c.beginPath(); c.moveTo(18, -4); c.lineTo(8, -4); c.lineTo(17, -10); c.fill(); c.restore();
}
function drawTula(c, t, talk, eye) { // the water line is y 0
  const f = otter.x < friendPos('tula').x ? -1 : 1, going = !!ferry.ride, a = Math.sin(t * (going ? 3.4 : 1.3)), A = '#8fba74', D = '#6f9c5c'; c.scale(f * ferry.face, 1); // she looks where she swims, not at the otter
  for (const [x, y, l, w, k] of [[-72, 14, 44, 13, 0.4], [50, 16, 82, 17, 1]]) { c.save(); c.translate(x, y); c.rotate(2.2 + a * 0.32 * k); fillEll(c, l / 2, 0, l / 2 + 6, w, D); fillEll(c, l / 2, -3, l / 2, w * 0.5, A); c.restore(); }
  c.fillStyle = A; blob(c, [[78, 12], [84, -14], [112, -40 + a], [140, -46 + a], [156, -32 + a], [150, -14 + a], [122, -8 + a], [100, 16]]); c.fill(); fillEll(c, 142, -18 + a, 13, 6, '#b7d695');
  fillEll(c, -4, 14, 92, 22, '#dcd59b'); fillEll(c, -4, 4, 104, 14, '#447a52'); c.fillStyle = '#5f9a6a'; c.beginPath(); c.moveTo(-104, 4); c.bezierCurveTo(-92, -72, 78, -76, 96, 4); c.closePath(); c.fill(); c.save(); c.clip(); c.strokeStyle = '#a8d08c'; c.lineWidth = 3; for (const x of [-60, -20, 20, 60]) { c.beginPath(); c.moveTo(x * 1.15, 8); c.lineTo(x * 0.92, -26); c.lineTo(x * 0.55, -58); c.stroke(); } c.beginPath(); c.moveTo(-96, -20); c.lineTo(-55, -28); c.lineTo(-18, -22); c.lineTo(20, -29); c.lineTo(56, -22); c.lineTo(92, -26); c.stroke(); fillEll(c, -30, -52, 40, 9, 'rgba(255,255,230,.16)', -0.12); c.restore();
  eye(136, -34 + a, 3.4); line(c, 129, -42 + a, 141, -43 + a, D, 3); c.strokeStyle = '#4d6b3c'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(154, -24 + a); c.quadraticCurveTo(144, -18 + a + Math.max(0, talk) * 3, 134, -22 + a); c.stroke(); fillEll(c, 128, -24 + a, 5, 3, 'rgba(240,140,110,.35)'); for (const [x, y] of [[104, -20], [112, -28], [98, -8]]) fillEll(c, x, y + a * 0.6, 4, 3, D);
  for (let i = 0; i < 6; i++) if (barnLeft(i)) { const [x, y] = BARN[i], s = 1 - barnWet[i] * 0.4; c.save(); c.translate(x, y); c.scale(s, s); for (const [dx, dy, r] of [[-6, 1, 7], [6, 2, 6.4], [0, -5, 7.4]]) { c.fillStyle = '#e8e1d4'; c.beginPath(); c.moveTo(dx - r, dy + r * 0.8); c.lineTo(dx - r * 0.5, dy - r * 0.7); c.lineTo(dx + r * 0.5, dy - r * 0.7); c.lineTo(dx + r, dy + r * 0.8); c.fill(); fillEll(c, dx, dy - r * 0.7, r * 0.5, r * 0.26, '#7d7468'); } c.restore(); }
}
function drawLei(c) { c.save(); c.translate(-3, 9); for (let i = 0; i < 9; i++) { const a = 0.05 + i * 0.38, x = Math.cos(a) * 14, y = Math.sin(a) * 8.5; fillEll(c, x, y, 3.7, 3.7, ['#ff7d92', '#fff4e4', '#ffc94f'][i % 3]); fillEll(c, x, y, 1.3, 1.3, '#d9683f'); } c.restore(); }
function drawParasol(c, t, n, v) {
  const m = (a, b = '#3c4159') => mix(a, b, n), [A, B2] = [['#ef6f5a', '#fff3da'], ['#2fa8a0', '#fff3da'], ['#f2b84b', '#fffaf0'], ['#8f7fe0', '#fdeef6']][v % 4]; c.save(); c.rotate(-0.07); line(c, 0, 2, 0, -86, m('#b98a5c'), 5); for (let i = 0; i < 6; i++) { c.fillStyle = m(i % 2 ? B2 : A); c.beginPath(); c.moveTo(0, -100); c.quadraticCurveTo(-44 + i * 13, -92, -48 + i * 16, -62); c.quadraticCurveTo(-40 + i * 16, -68, -32 + i * 16, -62); c.quadraticCurveTo(-24 + i * 13, -92, 0, -100); c.fill(); } fillEll(c, 0, -101, 3.6, 3.6, m('#b98a5c')); c.restore();
  rrect(c, 10, -16, 28, 5, 2); c.fillStyle = m('#c79a6a'); c.fill(); line(c, 24, -12, 24, 1, m('#8f6338'), 4); drawCoconut(c, 24, -22, 7); line(c, 26, -27, 30, -37, '#ef6f5a', 2);
}
function isleLights(lights, L, R) {
  if (R < 30800) return; const add = (x, y, r, a, col, g) => { if (x > L - r && x < R + r) lights.push([x, y, r, a, col, g]); };
  if (R < WARM) return;
  for (const x of TORCHES) add(x, groundY(x) - 92, 190 + Math.sin(G.t * 9 + x) * 6, 0.9, '#ffb45e', 0.42 * sky.night);
  add(BAR, groundY(BAR) - 70, 190, 0.85, '#ffd98a', 0.24 * sky.night); add(SPRING.x, 10, 230, 0.6, '#9ff0e0', 0.16 * sky.night);
}
