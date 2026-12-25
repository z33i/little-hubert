'use strict';
// The Mare Azzurro and Ibiza. In the sea: dolphins, seagrass, old amphorae and a flamingo float. On the island: Flor's
// smoothie bar and Club Pulpo, where DJ Otto the octopus plays all night once his dance floor, lights and foam cannon are built.
// At the rave you dance with E, press Space on the beat to fill the vibe meter, and then Otto drops the beat.

const IBZ0 = 78250, FLORBAR = 78760, RAVEX = 79560, RAVEW = 180, BOOTHX = 79820, IBZ1 = 80600;
const AMPHORAE = [75250, 75980, 76720, 81420, 82120], RECORDS = [75520, 76180, 76940, 81720], FLOATS = [77280, 81150];
const DOLPHINS = [{ x: 75400, w: 900, p: 0 }, { x: 76700, w: 800, p: 2.6 }, { x: 81800, w: 700, p: 4.1 }];
const RAVESEATS = { eskil: 79400, pina: 79465, flor: 79655, lucia: 79705, marco: 79745 };
const ibz = () => S.ibiza || (S.ibiza = { recs: [], amph: {}, dropDay: -1, dolphDay: -1, drops: 0 });
const nearIbiza = () => G.cam.x > 74000;
Object.assign(FRIENDS, {
  flor: { name: 'Flor', kind: 'Flamingo', x: 78830, y: groundY(78830), r: 90, pitch: 1.3, col: '#f08aa8', top: 128, ibiza: true },
  otto: { name: 'DJ Otto', kind: 'Octopus', x: BOOTHX + 6, y: groundY(BOOTHX), r: 100, pitch: 0.85, col: '#9a5ac8', top: 104, ibiza: true },
});
Object.assign(SMALLTALK, {
  flor: ['Welcome to Ibiza, cariño! White houses, blue sea and the best sunsets in the world.', 'I stand on one leg because it is comfortable. Try it.', 'At night the whole island dances. In the day the whole island sleeps.', 'The secret of a good smoothie? Mango. More mango.'],
  otto: ['Eight arms, two turntables. I still have six arms free for waving.', 'The bass goes boom, the sea goes shhh. Perfect together.', 'Ink? Only when the beat drops really hard.', 'I play until the stars go home.'],
});
QUESTS.flor = [
  { title: 'Fruit for smoothies', need: { items: { cherry: 6, coconut: 2 } },
    ask: ['¡Hola! I am Flor. I want to open a smoothie bar, right here on the sand. Chiringuito Flor!', 'Bring me six cherries and two coconuts, and the first smoothie is yours.'],
    done: ['Cherry, coconut and a little mango. Pink, like me. Perfect!', 'Come back whenever you are thirsty, cariño.'], reward: { shell: 8, flag: 'smoothies', text: 'Chiringuito Flor is open' } },
];
QUESTS.otto = [
  { title: 'DJ Otto’s lost records', need: { event: 'record', n: 4 },
    ask: ['Yo! DJ Otto. I play the beach on Ibiza. Well, I did.', 'My boat tipped over on the way here and all my records sank. Four of them, somewhere in the Mare Azzurro.', 'You swim better than anybody. Bring them back? Just swim into them.'],
    done: ['My records! Not even scratched. Okay, a little scratched. That is called style.', 'Now I need somewhere to play them.'], reward: { shell: 10, text: 'Four records, back from the sea' } },
  { title: 'A dance floor for Club Pulpo', need: { items: { wood: 14, pebble: 10 } },
    ask: ['Club Pulpo! It will be the best club on the island. Right now it is sand. Sand is not a dance floor.', 'Fourteen driftwood and ten pebbles, and I will build a floor that bounces.'],
    done: ['Feel that? It bounces! The crabs are already dancing.'], reward: { shell: 10, flag: 'ravefloor', text: 'Club Pulpo has a dance floor' } },
  { title: 'Lights and lasers', need: { items: { crystal: 3, firefly: 6, pearl: 2 } },
    ask: ['A rave in the dark is just a lot of feet. We need lights!', 'Three crystals for the lasers, six fireflies for the light rig and two pearls for a disco ball.'],
    done: ['Laser check. Disco ball check. Fireflies happy. Look at it shine!'], reward: { shell: 12, flag: 'ravelights', text: 'Lasers and a disco ball' } },
  { title: 'The foam cannon', need: { visit: ['bruno'], items: { reed: 6 } },
    ask: ['Every great Ibiza night ends in foam. A big cannon that fills the floor with bubbles!', 'I hear a beaver up the river builds clever machines. Ask him how. And bring six reeds for the hoses.'],
    visitLines: () => ['A foam cannon? For dancing? Hm. Hm hm.', 'A bellows, a bucket of soapy water and a long hose. Here, I drew it for you. Do not point it at the dam.'],
    done: ['Bruno’s plan works! Foom! Bubbles everywhere!', 'Club Pulpo is ready. Come tonight, after dark.'], reward: { shell: 12, flag: 'foam', text: 'Club Pulpo has a foam cannon' } },
  { title: 'Opening night at Club Pulpo', need: { event: 'ravedrop', n: 1 },
    ask: ['Tonight is opening night! Come after dark and press E on the dance floor to dance.', 'Press Space on the beat. Fill up the vibe meter and I drop the beat. Everybody is coming!'],
    done: ['WHAT A NIGHT! Did you see Eskil? I have never seen a moose dance like that.', 'This is for you. Every true raver needs one. Club Pulpo is open every night now.'], reward: { shell: 20, pearl: 3, outfit: 'glowband', flag: 'pulpo', text: 'Opening night at Club Pulpo' } },
];
OUTFITS.glowband = 'Glowing headband'; GIVER.glowband = 'otto';
MORE_HINTS.push(
  { id: 'records', text: 'DJ Otto’s records lie on the bottom of the Mare Azzurro, between Spiaggia del Sole and Ibiza, and one past the island. Swim into them.', when: () => !S.quests.otto && !!S.active.otto, done: () => !!S.quests.otto },
  { id: 'ravenight', text: 'The rave at Club Pulpo starts after dark. Press E on the dance floor, then Space on every beat.', when: () => raveReady() && !evening() && Math.abs(otter.x - RAVEX) < 900, done: () => ibz().drops > 0 },
  { id: 'ibizasea', text: 'Keep swimming east from Spiaggia del Sole, across the Mare Azzurro, to reach Ibiza.', when: () => !!S.zones.spiaggia && !S.zones.ibiza && otter.x > 73800, done: () => !!S.zones.ibiza },
);
{ const list = [
  { id: 'ravedrop', text: 'Drop the beat at Club Pulpo', ev: 'ravedrop', n: 1, r: 3, when: () => raveReady() },
  { id: 'dolphins', text: 'Swim with the dolphins', ev: 'dolphin', n: 1, r: 2, when: () => !!S.zones.mare },
  { id: 'amphora', text: 'Peek into 2 old amphorae on the seabed', ev: 'amphora', n: 2, r: 2, when: () => !!S.zones.mare },
]; TASKS.push(...list); for (const t of list) TASK[t.id] = t; }
Object.assign(SPECIES, {
  sardine: { name: 'Silver Sardine', len: 20, speed: 95, shy: 110, x: [73900, 82500], d: [30, 220], n: 36, school: 6, body: '#9fb8c8', belly: '#eef6f8', fin: '#6f8fa8', stripes: '#5d7f9c', note: 'Never alone. Not even for a minute.', where: 'Mare Azzurro, near the surface' },
  bream: { name: 'Gilt-head Bream', len: 40, speed: 80, shy: 120, x: [74300, 82500], d: [120, 360], n: 8, school: 2, body: '#b8c0c4', belly: '#f2f0e6', fin: '#8a9298', spots: '#e8b84a', note: 'Wears a little gold band between its eyes.', where: 'Mare Azzurro' },
  mullet: { name: 'Red Mullet', len: 32, speed: 70, shy: 100, x: [74300, 82500], d: [200, 420], n: 7, school: 2, body: '#e0705a', belly: '#f8dcc8', fin: '#e8a050', whiskers: true, note: 'Tastes the sand with its chin whiskers.', where: 'On the sand of the Mare Azzurro' },
  dorado: { name: 'Golden Dorado', len: 70, speed: 130, shy: 170, x: [75000, 82500], d: [60, 300], n: 3, school: 1, body: '#5fb35a', belly: '#f6e06a', fin: '#3a8fc8', long: true, note: 'Shines green and gold, and then it is gone.', where: 'Out in the Mare Azzurro' },
});
FISH_IDS.push('sardine', 'bream', 'mullet', 'dorado');

// ================================ The sea: dolphins, amphorae, records, the flamingo float
let dolphT = 0;
function dolphinAt(d, t) { // a leap every few seconds: under water most of the time, then an arc through the air
  const k = ((t * 0.12 + d.p / TAU) % 1), x = d.x + Math.sin(t * 0.09 + d.p) * d.w, leap = smooth(0.7, 0.78, k) * smooth(0.95, 0.87, k), a = (k - 0.7) / 0.25;
  return { x: x + (a > 0 && a < 1 ? (a - 0.5) * 160 : 0), y: leap > 0 ? -Math.sin(Math.PI * clamp(a, 0, 1)) * 110 + 10 : 70 + Math.sin(t + d.p) * 20, up: leap > 0, a: clamp(a, 0, 1) };
}
const ampOpen = i => ibz().amph[i] !== S.day;
function peekAmphora(i) {
  ibz().amph[i] = S.day; const x = AMPHORAE[i], y = groundY(x) - 20, pearl = hash(i * 7 + S.day) > 0.8; sound.play('pop'); burst('bubble', x, y, 12, 60, 1.2, 4);
  if (pearl) give('pearl', 1, x, y - 30); else give('shell', 3, x, y - 30); floatText(x, y - 80, pick(['An old Roman jar. Something rattles inside!', 'Two thousand years old, and still full of surprises.', 'Hello in there!']));
  bus.emit('amphora'); UI.dirty = true; saveGame();
}
const recordsOut = () => !S.quests.otto && !!S.active.otto;
const floaty = { on: false, i: 0, t: 0 };
function startFloaty(i) {
  const o = otter; Object.assign(floaty, { on: true, i, t: 0 }); Object.assign(o, { x: FLOATS[i], y: 6, vx: 0, vy: 0, angle: 0 }); setMode('nap'); Object.assign(o, { floaty: true, floating: 1 }); sound.play('pop', 0.6);
  floatText(o.x, o.y - 70, pick(['Hubert flops onto the flamingo. Bliss.', 'Bobbing on a pink flamingo. This is the life.', 'The sea rocks him gently.']));
}
function endFloaty(quiet) { const o = otter; floaty.on = false; o.floaty = false; if (quiet) return; setMode('swim'); o.y = 16; sound.play('splash'); burst('bubble', o.x, o.y, 10, 80, 1, 4); }
function drawFloatyOtter(c, o, t) { drawFlamingoFloat(c, o.x, surfaceY(o.x) + 4, t, true); drawFloat(c, o, t); }
function drawFlamingoFloat(c, x, y, t, busy) {
  c.save(); c.translate(x, y + Math.sin(t * 1.4) * 2); c.fillStyle = '#f08aa8'; c.beginPath(); c.ellipse(0, 0, 46, 11, 0, 0, TAU); c.fill(); c.fillStyle = '#f6a8c0'; c.beginPath(); c.ellipse(0, -3, 38, 6, 0, 0, TAU); c.fill();
  if (!busy) { c.fillStyle = 'rgba(40,110,150,.5)'; c.beginPath(); c.ellipse(0, -2, 26, 4, 0, 0, TAU); c.fill(); }
  c.strokeStyle = '#f08aa8'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(38, -4); c.quadraticCurveTo(54, -30, 44, -48); c.stroke(); fillEll(c, 46, -52, 8, 7, '#f08aa8');
  c.fillStyle = '#3a2a2a'; c.beginPath(); c.moveTo(52, -54); c.lineTo(60, -48); c.lineTo(52, -48); c.fill(); fillEll(c, 47, -54, 1.6, 1.6, '#2a2020'); c.restore();
}

// ================================ Club Pulpo: the rave
const raveReady = () => !!(S.flags.ravefloor && S.flags.ravelights && S.flags.foam);
const SPB = 60 / 124, RAVECH = [[45, 57, 60, 64], [41, 57, 60, 65], [48, 55, 60, 64], [43, 55, 59, 62]]; // Am, F, C, G
const rave = { on: false, t: 0, next: 0, step: 0, vibe: 0, build: 0, foam: 0, flash: 0, dance: false, word: '', wordT: 0, home: {}, hits: 0, beats: [] };
function startRave() {
  Object.assign(rave, { on: true, t: 0, next: 0.1, step: 0, vibe: 0, build: 0, foam: 0, flash: 0, dance: false, word: '', wordT: 0, home: {}, hits: 0, beats: [] });
  for (const id in RAVESEATS) { const f = FRIENDS[id]; rave.home[id] = [f.x, f.y]; f.x = RAVESEATS[id]; f.y = groundY(f.x); }
  if (sound.ctx) sound.musicGain.gain.setTargetAtTime(0.0001, sound.ctx.currentTime, 0.6); // the river music steps aside for the DJ
  floatText(BOOTHX, groundY(BOOTHX) - 150, 'Buenas noches, Ibiza!', '#ffe9b0');
}
function stopRave(why) {
  if (!rave.on) return; rave.on = false; if (rave.dance) stopDance(); sound.apply();
  for (const id in rave.home) { const [x, y] = rave.home[id]; Object.assign(FRIENDS[id], { x, y }); } rave.home = {};
  if (why === 'dawn') { floatText(RAVEX, groundY(RAVEX) - 160, 'The last record spins. What a night!'); sound.play('chime'); }
}
function startDance() { rave.dance = true; G.locked = true; sound.play('whee'); floatText(otter.x, otter.y - 90, 'Press Space on every beat!'); }
function stopDance() { rave.dance = false; G.locked = false; }
function raveBeat() { // what happens on each beat, for the eyes
  rave.flash = 1; const o = otter;
  if (rave.dance) { o.hop = -9; o.squash = 0.18; if (rave.step % 32 < 4) o.face = Math.floor(rave.step / 32) % 2 ? -1 : 1; }
}
function raveHit() {
  const k = Math.round(rave.t / SPB), d = Math.abs(rave.t - k * SPB); if (d > 0.13 || rave.build > 0) return;
  const great = d < 0.06; rave.vibe = Math.min(1, rave.vibe + (great ? 1.5 : 1) / 14); rave.word = great ? 'Perfect!' : 'Nice!'; rave.wordT = 0.5; rave.hits++;
  burst('spark', otter.x, otter.y - 50, great ? 8 : 4, 70, 0.7, 3, pick(['#ff5fd2', '#5fe8ff', '#fff36a', '#8aff8a'])); bus.emit('ravehit');
  if (rave.vibe >= 1) { rave.build = 8 * SPB; floatText(BOOTHX, groundY(BOOTHX) - 160, 'Here it comes...', '#ffe9b0'); }
}
function theDrop() {
  rave.vibe = 0; rave.foam = 9; rave.flash = 3; rave.eskilT = 1.6; const y = groundY(RAVEX); otter.joy = 3; ibz().drops++;
  sound.tone(60, 1.2, { type: 'sine', vol: 0.35, slide: 0.5 }); sound.hiss(1.4, 6000, 0.16);
  burst('confetti', RAVEX, y - 200, 70, 260, 2.4, 6, ['#ff5fd2', '#5fe8ff', '#fff36a', '#8aff8a', '#ffffff']);
  for (const x of [RAVEX - RAVEW - 10, RAVEX + RAVEW - 6]) for (let i = 0; i < 40; i++) part('bubble', x, y - 40, (x < RAVEX ? 1 : -1) * rand(60, 260), -rand(40, 200), 2.6, rand(5, 12), '#ffffff');
  for (const id in rave.home) { const f = FRIENDS[id]; burst('heart', f.x, f.y - f.top - 10, 2, 40, 1.2, 7, '#ff8ac8'); }
  floatText(RAVEX, y - 230, pick(['THE DROP! Foam everywhere!', 'BOOM! The whole island jumps!', 'Bubbles, lasers, everybody up!']), '#ffe9b0');
  if (ibz().dropDay !== S.day) { ibz().dropDay = S.day; give('shell', 8); UI.toast('What a drop!', 'Club Pulpo went wild. 8 shells.', 'heart'); }
  bus.emit('ravedrop'); UI.dirty = true; saveGame();
}
function raveMusic() { // scheduled a little ahead, so the beat stays steady
  while (rave.next < rave.t + 0.15) {
    const s = rave.step % 64, sub = s % 16, ch = RAVECH[Math.floor(s / 16)], when = Math.max(0, rave.next - rave.t), b = rave.build > 0;
    if (s % 4 === 0) { sound.tone(150, 0.3, { type: 'sine', vol: 0.26, slide: 0.3, when }); rave.beats.push(rave.next); }
    if (b && s % 2 === 1) sound.hiss(0.05, 2500, 0.05, when);
    if (s % 4 === 2) { sound.hiss(0.06, 8000, 0.05, when); sound.tone(midi(ch[0]), SPB * 0.45, { type: 'sawtooth', vol: 0.045, when }); }
    if (s % 8 === 4) sound.hiss(0.14, 1600, 0.08, when);
    if (s % 2 === 1) sound.hiss(0.03, 10000, 0.015, when);
    if (s % 2 === 0) sound.tone(midi(ch[1 + (sub / 2) % 3] + 12), SPB * 0.4, { type: 'triangle', vol: b ? 0.02 : 0.03, when });
    if (sub === 0) ch.slice(1).forEach((m, j) => sound.tone(midi(m), SPB * 3.6, { type: 'sine', vol: 0.016, when: when + j * 0.02, attack: 0.3 }));
    rave.next += SPB / 4; rave.step++;
  }
}
function updateRave(dt) {
  const o = otter, near = Math.abs(o.x - RAVEX) < 900 && o.x > IBZ0, due = raveReady() && evening() && !G.title;
  if (!rave.on) { if (due && near && !UI.talkState && !G.locked) startRave(); return; }
  if (!evening()) return stopRave('dawn'); if (Math.abs(o.x - RAVEX) > 1400 || G.title) return stopRave();
  rave.t += dt; rave.flash = Math.max(0, rave.flash - dt * 4); rave.wordT -= dt; rave.foam -= dt; raveMusic();
  while (rave.beats.length && rave.beats[0] <= rave.t) { rave.beats.shift(); raveBeat(); }
  if (rave.eskilT > 0 && (rave.eskilT -= dt) <= 0) { const g = FRIENDS.eskil; floatText(g.x, g.y - g.top - 20, pick(['Up north we dance like this all winter. It is dark for months!', 'I am not crying. It is foam.', 'More bass! MORE BASS!'])); }
  if (rave.build > 0 && (rave.build -= dt) <= 0) theDrop();
  if (rave.dance) { if (Math.abs(input.x) > 0.5 || o.mode !== 'land') return stopDance(); if (input.jump || input.act) raveHit(); }
}

// ================================ Every moment
function ibizaNear() {
  const o = otter; if (floaty.on) return null;
  if (!nearIbiza()) return null; const near = (x, r) => Math.abs(o.x - x) < r;
  if (o.mode === 'swim') {
    for (let i = 0; i < FLOATS.length; i++) { const fx = FLOATS[i] + Math.sin(G.t * 0.3 + i) * 30; if (near(fx, 60) && o.y < 50) return [14, { key: 'fl' + i, label: 'Lie on the flamingo float', act: () => startFloaty(i) }]; }
    for (let i = 0; i < AMPHORAE.length; i++) if (ampOpen(i) && hypot(AMPHORAE[i] - o.x, groundY(AMPHORAE[i]) - 20 - o.y) < 70) return [14, { key: 'am' + i, label: 'Peek into the amphora', act: () => peekAmphora(i) }];
    return null;
  }
  if (o.mode !== 'land') return null;
  if (S.flags.smoothies && near(FLORBAR - 50, 30)) return [20 + Math.abs(o.x - FLORBAR + 50) * 2, { key: 'smoothie', label: 'Buy a mango smoothie (2 shells)', act: drinkSmoothie }];
  if (rave.on && !rave.dance && near(RAVEX, RAVEW)) return [30, { key: 'dance', label: 'Dance!', act: startDance }];
  return null;
}
function drinkSmoothie() {
  if (!payShells(2)) return; snack.id = 'smoothie'; snack.t = 3; otter.joy = 2.4; G.warm = Math.max(G.warm, 200); sound.play('pickup', 1.2);
  floatText(otter.x, otter.y - 90, pick(['Mango, cherry and coconut. Pink and cold!', 'Slurrrp. Brain freeze, in a good way.', 'A smoothie as pink as Flor.'])); bus.emit('smoothie');
}
function updateIbiza(dt) {
  if (G.title) return; const o = otter; dolphT -= dt;
  if (floaty.on) { if (o.mode !== 'nap' || !o.floaty) endFloaty(true); else { const t0 = floaty.t; floaty.t += dt; if (t0 < 2.5 && floaty.t >= 2.5) floatText(o.x, o.y - 70, 'Move to slide back into the water'); o.x = FLOATS[floaty.i] + Math.sin(G.t * 0.3 + floaty.i) * 30; o.y = 6; if (floaty.t > 0.6 && (input.x || input.y || input.jump)) endFloaty(false); } }
  if (!nearIbiza()) return;
  if (recordsOut() && o.mode === 'swim') RECORDS.forEach((x, i) => { if (!ibz().recs.includes(i) && hypot(x - o.x, groundY(x) - 16 - o.y) < 56) {
    ibz().recs.push(i); sound.play('chime'); burst('bubble', x, groundY(x) - 20, 14, 80, 1, 3); floatText(x, o.y - 60, pick(['A record! Still in its sleeve.', 'Otto’s Greatest Beats, volume 2', 'This one says “Deep Sea House”'])); bus.emit('record'); UI.dirty = true; saveGame(); } });
  if (o.mode === 'swim' && ibz().dolphDay !== S.day && dolphT < 0) for (const d of DOLPHINS) { const p = dolphinAt(d, G.t); if (hypot(p.x - o.x, p.y - o.y) < 200) {
    ibz().dolphDay = S.day; dolphT = 5; zoom.t = 12; o.joy = 3; sound.play('whee'); floatText(o.x, o.y - 70, pick(['The dolphins race with you! Whee!', 'Click click! The dolphins want to play.', 'Hubert swims with the dolphins!'])); bus.emit('dolphin'); UI.dirty = true; break; } }
  updateRave(dt);
}

// ================================ Pictures: the neighbours
function drawIbizaFriend(c, id, t, talk, eye) { if (id === 'flor') drawFlamingo(c, t, talk, eye); else drawOctopus(c, t, talk, eye); }
function drawFlamingo(c, t, talk, eye) { // Flor, on one leg of course, with a hibiscus. Feet on 0,0
  const b = Math.sin(t * 1.2) * 1.4; line(c, 0, 0, 0, -56, '#e07a98', 3.4); line(c, 0, -30, 10, -38, '#e07a98', 3); line(c, 10, -38, 2, -44, '#e07a98', 3); line(c, -4, 0, 6, 0, '#e07a98', 3);
  fillEll(c, -2, -66 + b, 22, 14, '#f08aa8'); fillEll(c, -16, -64 + b, 10, 7, '#e0708f'); c.strokeStyle = '#f08aa8'; c.lineWidth = 7; c.lineCap = 'round';
  c.beginPath(); c.moveTo(14, -72 + b); c.quadraticCurveTo(26, -96 + b, 14, -110 + b); c.quadraticCurveTo(6, -122 + b, 16, -126 + b); c.stroke(); fillEll(c, 18, -124 + b, 8, 7, '#f08aa8');
  c.fillStyle = '#f6f1e8'; c.beginPath(); c.moveTo(24, -126 + b); c.quadraticCurveTo(34, -122 + b, 32, -112 + b); c.lineTo(28, -116 + b); c.closePath(); c.fill(); c.fillStyle = '#2a2020'; c.beginPath(); c.moveTo(31, -116 + b); c.lineTo(32, -112 + b); c.lineTo(28, -115 + b); c.fill();
  eye(19, -127 + b, 1.8); if (talk > 0) line(c, 26, -119 + b, 29, -118 + b, '#a04a60', 1.2); for (let k = 0; k < 5; k++) { const a = k * TAU / 5; fillEll(c, 10 + Math.cos(a) * 4, -130 + b + Math.sin(a) * 4, 3, 3, '#ff5a5a'); } fillEll(c, 10, -130 + b, 1.6, 1.6, '#ffd84a');
}
function drawOctopus(c, t, talk) { // DJ Otto, purple, with big headphones and sunglasses, arms waving to the beat. Feet on 0,0
  const beat = rave.on ? Math.abs(Math.sin(rave.t * Math.PI / SPB)) : 0, b = Math.sin(t * 1.4) * 2 - beat * 4;
  c.strokeStyle = '#9a5ac8'; c.lineCap = 'round';
  for (let k = 0; k < 8; k++) { const s = k < 4 ? -1 : 1, up = k % 4 === 3 && rave.on, w = Math.sin(t * 3 + k) * 6; c.lineWidth = 7 - (k % 4);
    c.beginPath(); c.moveTo(s * (4 + (k % 4) * 4), -26 + b); if (up) c.quadraticCurveTo(s * 30, -50 + b, s * 26 + w, -86 + b - beat * 10); else c.quadraticCurveTo(s * (16 + (k % 4) * 8), -10, s * (20 + (k % 4) * 9) + w, 0); c.stroke(); }
  fillEll(c, 0, -52 + b, 26, 30, '#a86ad8'); fillEll(c, -8, -62 + b, 8, 10, 'rgba(255,255,255,.18)');
  c.strokeStyle = '#2a2a34'; c.lineWidth = 4; c.beginPath(); c.arc(0, -56 + b, 28, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); for (const s of [-1, 1]) { rrect(c, s * 27 - 6, -60 + b, 12, 18, 5); c.fillStyle = '#2a2a34'; c.fill(); fillEll(c, s * 27, -51 + b, 3, 5, '#ff5fd2'); }
  rrect(c, -18, -56 + b, 36, 9, 4); c.fillStyle = '#1e1e28'; c.fill(); line(c, -12, -54 + b, -6, -54 + b, 'rgba(120,230,255,.7)', 1.6); line(c, 6, -54 + b, 12, -54 + b, 'rgba(120,230,255,.7)', 1.6);
  c.strokeStyle = '#5a2a7a'; c.lineWidth = 2; c.beginPath(); c.arc(0, -40 + b, talk > 0 ? 6 : 8, 0.2, Math.PI - 0.2); c.stroke();
}
function drawGlowband(c) { // in head space: a neon headband that glows
  c.save(); c.rotate(-0.15); c.globalAlpha = 0.35; c.strokeStyle = '#ff5fd2'; c.lineWidth = 7; c.beginPath(); c.arc(0, 2, 14, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
  c.globalAlpha = 1; c.lineWidth = 2.6; c.strokeStyle = '#ffb8ec'; c.beginPath(); c.arc(0, 2, 14, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
  for (const [x, col] of [[-6, '#5fe8ff'], [6, '#fff36a']]) { line(c, x, -10, x * 1.4, -20, '#e6e0f0', 1.4); fillEll(c, x * 1.4, -21, 3, 3, col); } c.restore();
}

// ================================ Pictures: the sea and the island
const IBZHOUSES = Array.from({ length: 14 }, (_, i) => ({ x: 78350 + i * 150 + hash(i + 900) * 50, w: 60 + hash(i + 910) * 30, h: 40 + hash(i + 920) * 34, y: -90 - Math.sin(i * 0.5) * 70 - hash(i + 930) * 30 }));
function drawIbizaBack(c, L, R) { // before the ground: the big lonely rock, a sailboat, the hill with white houses, the church and palms
  if (R < 73800) return; const n = sky.night * 0.55, m = a => mix(a, '#262a48', n), t = G.t;
  { const x = 81900; if (x - 260 < R && x + 260 > L) { c.fillStyle = m('#8a9aa8'); c.beginPath(); c.moveTo(x - 240, 6); c.lineTo(x - 120, -120); c.lineTo(x - 40, -260); c.lineTo(x + 30, -230); c.lineTo(x + 110, -110); c.lineTo(x + 220, 6); c.closePath(); c.fill(); } }
  { const x = 74400 + ((t * 8) % 3400); if (x - 60 < R && x + 60 > L) { c.save(); c.translate(x, -4); c.fillStyle = m('#f6f1e8'); c.beginPath(); c.moveTo(0, -4); c.lineTo(0, -70); c.lineTo(34, -8); c.closePath(); c.fill(); c.beginPath(); c.moveTo(-3, -60); c.lineTo(-26, -8); c.lineTo(-3, -8); c.fill(); c.fillStyle = m('#3a6a9a'); c.beginPath(); c.moveTo(-34, -6); c.lineTo(36, -6); c.lineTo(26, 4); c.lineTo(-26, 4); c.closePath(); c.fill(); c.restore(); } }
  if (R < IBZ0 - 200 || L > IBZ1 + 300) return;
  c.fillStyle = m('#c8b88a'); c.beginPath(); c.moveTo(78200, 0); for (let x = 78200; x <= 80700; x += 40) c.lineTo(x, -60 - Math.sin((x - 78200) / 2500 * Math.PI) * 190 - Math.sin(x * 0.013) * 8); c.lineTo(80700, 0); c.closePath(); c.fill();
  for (const h of IBZHOUSES) { if (h.x < L - 80 || h.x > R + 80) continue; c.fillStyle = m('#fbfaf4'); c.fillRect(h.x - h.w / 2, h.y - h.h, h.w, h.h + 30); c.fillStyle = m('#e6e2d6'); c.fillRect(h.x + h.w / 2 - 10, h.y - h.h, 10, h.h + 30);
    for (let k = 0; k < 2; k++) { const lit = sky.night > 0.4 && hash(h.x + k) > 0.4; c.fillStyle = lit ? '#ffd98a' : m('#5a7aa0'); c.fillRect(h.x - h.w / 4 + k * h.w / 2 - 6, h.y - h.h + 12, 12, 14); } }
  { const x = 79050; if (x > L - 60 && x < R + 60) { c.fillStyle = m('#fbfaf4'); c.fillRect(x - 22, -250, 44, 100); c.beginPath(); c.arc(x, -250, 22, Math.PI, 0); c.fill(); fillEll(c, x, -220, 6, 9, m('#5a7aa0')); } }
  for (const x of [78480, 78980, 80200, 80420]) { if (x < L - 60 || x > R + 60) continue; line(c, x, -30, x + 10, -150, m('#8a6a4a'), 6); for (let k = 0; k < 6; k++) { const a = -2.6 + k * 0.42; c.strokeStyle = m('#4f9a4a'); c.lineWidth = 7; c.beginPath(); c.moveTo(x + 10, -150); c.quadraticCurveTo(x + 10 + Math.cos(a) * 30, -150 + Math.sin(a) * 30 - 8, x + 10 + Math.cos(a) * 52, -150 + Math.sin(a) * 52 + 14); c.stroke(); } }
}
function drawIbiza(c, L, R) { // behind the friends: the seabed things, dolphins, floats, the smoothie bar and the club
  if (R < 73800) return; const n = sky.night * 0.45, m = a => mix(a, '#2c3048', n), t = G.t;
  for (let x = Math.max(74300, Math.floor(L / 46) * 46); x < Math.min(83000, R + 40); x += 46) { const g = groundY(x); if (g < 120 || hash(x) < 0.35) continue; // seagrass on the sand, now and then a starfish
    for (let k = 0; k < 4; k++) { const sw = Math.sin(t * 1.2 + x * 0.01 + k) * 6; c.strokeStyle = m(k % 2 ? '#3f8a5a' : '#5aa86a'); c.lineWidth = 3; c.beginPath(); c.moveTo(x + k * 5, g + 2); c.quadraticCurveTo(x + k * 5 + sw, g - 24, x + k * 5 + sw * 1.6, g - 40 - hash(x + k) * 20); c.stroke(); }
    if (hash(x + 3) > 0.85) { c.save(); c.translate(x + 20, g - 3); c.fillStyle = m('#f2853a'); c.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 3 : 8, a = k * Math.PI / 5 - Math.PI / 2; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.restore(); } }
  AMPHORAE.forEach((x, i) => { if (x < L - 60 || x > R + 60) return; const g = groundY(x); c.save(); c.translate(x, g - 14); c.rotate(-1.2 + hash(i) * 0.4); fillEll(c, 0, 0, 13, 22, m('#c07a4a')); rrect(c, -5, -34, 10, 14, 3); c.fillStyle = m('#c07a4a'); c.fill(); c.strokeStyle = m('#a0603a'); c.lineWidth = 3; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 8, -24, 6, s > 0 ? -1.4 : 1.7, s > 0 ? 1.4 : 4.5); c.stroke(); } line(c, -10, 2, 10, 2, m('#a0603a'), 2); c.restore(); if (ampOpen(i) && Math.random() < 0.02) part('bubble', x, g - 30, rand(-4, 4), -30, 1.4, 2.4); });
  if (recordsOut()) RECORDS.forEach((x, i) => { if (ibz().recs.includes(i) || x < L - 40 || x > R + 40) return; const g = groundY(x); c.save(); c.translate(x, g - 10); c.rotate(-0.3); fillEll(c, 0, 0, 16, 6, '#1e1e24'); fillEll(c, 0, -1, 5, 2, '#ff5fd2'); c.restore(); if (Math.random() < 0.03) part('spark', x + rand(-10, 10), g - 16, 0, -20, 0.8, 2.4, '#ffe9a8'); });
  for (const d of DOLPHINS) { const p = dolphinAt(d, t); if (p.x < L - 80 || p.x > R + 80) continue; c.save(); c.translate(p.x, p.y); c.rotate(p.up ? (p.a - 0.5) * 1.6 : Math.sin(t + d.p) * 0.1); drawDolphin(c, m); c.restore(); if (p.up && Math.abs(p.a - 0.04) < 0.03) burst('drop', p.x - 70, 0, 6, 80, 0.8, 3, '#d8f4ff'); }
  FLOATS.forEach((x, i) => { if (floaty.on && floaty.i === i) return; const fx = x + Math.sin(t * 0.3 + i) * 30; if (fx > L - 80 && fx < R + 80) drawFlamingoFloat(c, fx, surfaceY(fx) + 4, t, false); });
  if (R < IBZ0 - 100 || L > IBZ1 + 200) return;
  atI(c, L, R, FLORBAR, 90, c => { // Chiringuito Flor: a straw-roofed beach bar
    for (const x of [-60, 40]) line(c, x, 0, x, -86, m('#8a6a4a'), 4); rrect(c, -70, -48, 120, 48, 4); c.fillStyle = m('#f6f1e8'); c.fill(); c.fillStyle = m('#d8b870'); c.beginPath(); c.moveTo(-84, -82); c.lineTo(-10, -112); c.lineTo(64, -82); c.closePath(); c.fill();
    for (let k = 0; k < 10; k++) line(c, -82 + k * 15, -82, -80 + k * 15, -72, m('#c8a860'), 3); c.font = '700 9px ui-rounded, system-ui'; c.textAlign = 'center'; c.fillStyle = m('#e0708f'); c.fillText(S.flags.smoothies ? 'SMOOTHIES' : 'CHIRINGUITO FLOR', -10, -26); c.textAlign = 'left';
    if (S.flags.smoothies) for (let k = 0; k < 3; k++) { rrect(c, -50 + k * 14, -60, 9, 12, 2); c.fillStyle = ['#f08aa8', '#f6c04a', '#9fd28c'][k]; c.fill(); }
  });
  atI(c, L, R, RAVEX, 320, c => drawClub(c, m, t));
}
function drawDolphin(c, m) {
  c.fillStyle = m('#7a9ab4'); c.beginPath(); c.moveTo(-46, 0); c.quadraticCurveTo(-20, -16, 20, -12); c.quadraticCurveTo(40, -10, 52, -2); c.lineTo(40, 2); c.quadraticCurveTo(0, 14, -40, 4); c.closePath(); c.fill();
  c.fillStyle = m('#d8e6ee'); c.beginPath(); c.moveTo(-30, 4); c.quadraticCurveTo(0, 12, 38, 2); c.quadraticCurveTo(0, 4, -30, 4); c.fill();
  c.fillStyle = m('#6a8aa4'); c.beginPath(); c.moveTo(-4, -13); c.lineTo(-14, -28); c.lineTo(8, -12); c.fill(); c.beginPath(); c.moveTo(-44, 0); c.lineTo(-58, -10); c.lineTo(-54, 2); c.lineTo(-58, 12); c.closePath(); c.fill(); fillEll(c, 30, -5, 1.6, 1.6, '#1e2a34');
}
function drawClub(c, m, t) { // in the floor's own frame: the sign, the floor, the truss with the disco ball, the foam cannons
  if (!S.flags.ravefloor) { line(c, 0, 0, 0, -60, m('#6b4a30'), 4); rrect(c, -56, -90, 112, 30, 4); c.fillStyle = m('#f6f1e8'); c.fill(); c.font = '700 10px ui-rounded, system-ui'; c.textAlign = 'center'; c.fillStyle = m('#9a5ac8'); c.fillText('CLUB PULPO', 0, -77); c.font = '700 8px ui-rounded, system-ui'; c.fillText('COMING SOON', 0, -66); c.textAlign = 'left'; return; }
  rrect(c, -RAVEW - 10, -8, RAVEW * 2 + 20, 10, 3); c.fillStyle = m('#8a6a4a'); c.fill();
  for (let i = 0; i < 12; i++) { const on = rave.on && (Math.floor(rave.t / SPB) + i) % 3 === 0; c.fillStyle = on ? ['#ff5fd2', '#5fe8ff', '#fff36a'][i % 3] : m(i % 2 ? '#f6f1e8' : '#e6e0d4'); c.fillRect(-RAVEW + i * 30, -6, 28, 5); }
  for (const s of [-1, 1]) line(c, s * (RAVEW + 6), 0, s * (RAVEW + 6), -220, m('#6a6e78'), 5); line(c, -RAVEW - 10, -220, RAVEW + 10, -220, m('#6a6e78'), 6);
  c.font = '800 16px ui-rounded, system-ui'; c.textAlign = 'center'; c.fillStyle = rave.on ? '#ff8ae0' : m('#9a5ac8'); c.fillText('CLUB PULPO', 0, -232); c.textAlign = 'left';
  if (S.flags.ravelights) { line(c, 0, -220, 0, -186, m('#c8ccd2'), 1.4); const r = 14; fillEll(c, 0, -172, r, r, '#c8ccd8'); for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + t * 1.5, x = Math.cos(a) * r * 0.8; if (Math.sin(a) > 0) fillEll(c, x, -172 + ((i % 3) - 1) * 6, 2.4, 2.4, rave.on ? pick(['#ffffff', '#ffd9f4', '#d9f8ff']) : '#eef0f6'); }
    [-140, -70, 70, 140].forEach((x, i) => { rrect(c, x - 7, -218, 14, 12, 3); c.fillStyle = m('#2a2a34'); c.fill(); fillEll(c, x, -206, 4, 3, rave.on ? ['#ff5fd2', '#5fe8ff', '#fff36a', '#8aff8a'][i] : m('#8a8a94')); }); }
  if (S.flags.foam) for (const s of [-1, 1]) { c.save(); c.translate(s * (RAVEW + 18), -10); c.scale(s, 1); rrect(c, -14, -22, 28, 22, 5); c.fillStyle = m('#5fb8d8'); c.fill(); c.save(); c.translate(0, -16); c.rotate(-0.7); rrect(c, -4, -24, 8, 24, 3); c.fillStyle = m('#c8ccd2'); c.fill(); c.restore(); c.restore(); }
}
function drawIbizaFront(c, L, R) { // in front: the DJ deck, light beams and lasers, glow sticks for the dancers, the foam and the vibe meter
  if (R < IBZ0 || L > IBZ1) return; const t = G.t, gy = groundY(RAVEX);
  if (S.flags.ravefloor && BOOTHX + 80 > L && BOOTHX - 80 < R) { c.save(); c.translate(BOOTHX, groundY(BOOTHX)); rrect(c, -44, -46, 88, 46, 5); c.fillStyle = '#2a2a34'; c.fill(); rrect(c, -46, -50, 92, 8, 3); c.fillStyle = '#3a3a48'; c.fill();
    for (const s of [-1, 1]) { fillEll(c, s * 22, -50, 15, 3.4, '#14141a'); c.save(); c.translate(s * 22, -50); c.rotate(rave.on ? rave.t * 6 : 0); line(c, 0, 0, 12, 0, '#ff5fd2', 1.4); c.restore(); }
    for (let i = 0; i < 6; i++) fillEll(c, -30 + i * 12, -24, 2.4, 2.4, rave.on && (rave.step + i) % 4 === 0 ? '#8aff8a' : '#5a5a68'); c.restore(); }
  if (!rave.on) return;
  const n = 0.35 + sky.night * 0.65, f = rave.flash;
  c.save(); c.globalCompositeOperation = 'lighter';
  [-140, -70, 70, 140].forEach((dx, i) => { const x = RAVEX + dx, a = Math.sin(rave.t * 1.3 + i * 1.7) * 0.5, col = ['255,95,210', '95,232,255', '255,243,106', '138,255,138'][i];
    const g = c.createLinearGradient(x, gy - 206, x, gy); g.addColorStop(0, `rgba(${col},${0.32 * n + f * 0.1})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g;
    c.beginPath(); c.moveTo(x - 4, gy - 206); c.lineTo(x + Math.sin(a) * 260 - 50, gy); c.lineTo(x + Math.sin(a) * 260 + 50, gy); c.lineTo(x + 4, gy - 206); c.closePath(); c.fill(); });
  if (S.flags.ravelights) for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + Math.sin(rave.t * 0.8 + i) * 1.2; c.strokeStyle = `rgba(${i % 2 ? '95,255,140' : '255,80,200'},${0.5 * n})`; c.lineWidth = 1.6; c.beginPath(); c.moveTo(BOOTHX - 20, gy - 70); c.lineTo(BOOTHX - 20 + Math.cos(a) * 900, gy - 70 + Math.sin(a) * 900); c.stroke(); }
  for (const id in rave.home) { const fr = FRIENDS[id], hx = fr.x, hy = fr.y - fr.top * 0.75, w = Math.sin(rave.t * Math.PI / SPB + hx) * 0.6; for (const s of [-1, 1]) { c.save(); c.translate(hx + s * 14, hy); c.rotate(s * 0.4 + w * s); c.strokeStyle = s < 0 ? 'rgba(120,255,160,.9)' : 'rgba(255,120,220,.9)'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -18); c.stroke(); c.restore(); } }
  c.restore();
  if (rave.foam > 0) { const a = Math.min(1, rave.foam / 2); c.save(); c.globalAlpha = a * 0.92; for (let i = 0; i < 40; i++) { const x = RAVEX - RAVEW + (i / 39) * RAVEW * 2, h = 28 + Math.sin(i * 1.7 + t * 2) * 8 + Math.sin(i * 0.6) * 10; fillEll(c, x, gy - h * 0.4, 16, h * 0.6, i % 3 ? '#ffffff' : '#eef6ff'); } c.restore(); }
  const w = 220, x = RAVEX - w / 2, y = gy - 270; rrect(c, x, y, w, 10, 5); c.fillStyle = 'rgba(20,20,30,.6)'; c.fill(); if (rave.vibe > 0 || rave.build > 0) { rrect(c, x, y, w * (rave.build > 0 ? 1 : rave.vibe), 10, 5); const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#5fe8ff'); g.addColorStop(1, '#ff5fd2'); c.fillStyle = g; c.fill(); }
  c.font = '700 11px ui-rounded, system-ui'; c.textAlign = 'center'; c.fillStyle = '#fff6df'; c.fillText(rave.build > 0 ? 'HERE IT COMES…' : 'VIBE', RAVEX, y - 6); if (rave.wordT > 0) { c.fillStyle = '#ffe9a8'; c.fillText(rave.word, otter.x, otter.y - 110); } c.textAlign = 'left';
}
function ibizaLights(lights, L, R) {
  if (R < IBZ0 - 300 || L > IBZ1 + 300) return; const add = (x, y, r, a, col, g) => { if (x > L - r && x < R + r) lights.push([x, y, r, a, col, g]); };
  add(FLORBAR, -70, 90, 0.7, '#ffd98a', 0.18); if (rave.on) { add(RAVEX, -120, 320, 0.95, ['#ff5fd2', '#5fe8ff', '#fff36a'][Math.floor(rave.t / SPB) % 3], 0.35 + rave.flash * 0.1); add(BOOTHX, -60, 90, 0.8, '#b48aff', 0.3); }
}
