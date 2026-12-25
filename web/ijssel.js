'use strict';
// Holland, past the Pirate Cove: the grey North Sea with its seals, the long dike, and the IJsselmeer behind it.
// On the polder of Marken stand Femke's windmill, Bram's sheep fold, Kees' stroopwafel stall and Oma Tineke's poffertjes,
// and at the tip, in the little lighthouse, lives Guus Meeuwis, a seagull who sings. Amsterdam comes after, in amsterdam.js.
// (Guus is an affectionate cameo of the Dutch singer, drawn as a gull because of his name. The songs are our own.)

const DUTCHX = 55400, SANDBANK = { a: 56650, b: 56960 }, DIKE = { a: 57820, b: 58380 }, POLDER = { a: 60420, b: 62660 };
const LIGHT1 = 58250, MARKSIGN = 60480, SMALLMILL = 60590, KRAAM = 60800, POT = 60745, IRON = 60858, MILLX = 61150, FOLD = { a: 61560, b: 61700 };
const BEETS = [62020, 62080, 62140], POFX = 62300, MARKLH = 62600;
const dutchHere = () => smooth(DUTCHX, DUTCHX + 1000, G.cam.x) * smooth(70500, 69900, G.cam.x); // ends behind the Alps
const inDutch = () => otter.x > DUTCHX + 400;
const onPolder = () => otter.mode === 'land' && otter.x > POLDER.a - 20 && otter.x < POLDER.b + 20;
const gy = x => groundY(x);

// ================================ Who lives here
Object.assign(FRIENDS, {
  guus: { name: 'Guus Meeuwis', kind: 'Seagull singer', x: MARKLH - 92, y: gy(MARKLH - 92), r: 100, pitch: 1.05, col: '#f2c230', top: 72, dutch: true },
  femke: { name: 'Femke', kind: 'Stork miller', x: 61290, y: gy(61290), r: 100, pitch: 0.9, col: '#e0453a', top: 124, dutch: true },
  bram: { name: 'Bram', kind: 'Sheepdog', x: 61840, y: gy(61840), r: 95, pitch: 0.85, col: '#2a2a2e', top: 62, dutch: true },
  kees: { name: 'Kees', kind: 'Dutch rabbit', x: 60940, y: gy(60940), r: 95, pitch: 1.3, col: '#3a3330', top: 70, dutch: true },
  tineke: { name: 'Oma Tineke', kind: 'Heron', x: 62400, y: gy(62400), r: 100, pitch: 1.1, col: '#8a96a3', top: 118, dutch: true },
});
Object.assign(OUTFITS, { oranje: 'Orange party hat' }); Object.assign(GIVER, { oranje: 'guus' });
Object.assign(RES, {
  flour: { name: 'bag of flour', many: 'bags of flour' }, beet: { name: 'sugar beet', many: 'sugar beets' }, stroop: { name: 'jar of syrup', many: 'jars of syrup' },
  stroopwafel: { name: 'stroopwafel', many: 'stroopwafels' }, poffertjes: { name: 'plate of poffertjes', many: 'plates of poffertjes' }, wool: { name: 'tuft of wool', many: 'tufts of wool' },
});
Object.assign(SOAK, {
  guus: ['Whoa! A bit of rain before the show. Lovely.', 'Gulls are waterproof. My hair is not.'], femke: ['That is a lot of water for one stork.', 'The flour! Mind the flour!'],
  bram: ['Brrr! Shake shake shake.', 'Again! No wait. Yes. Again!'], kees: ['My ears! They take a whole day to dry.', 'Not near the syrup, please!'],
  tineke: ['Herons stand in water all day, dear. This is nothing.', 'My bonnet! It was starched this morning.'],
});
Object.assign(SMALLTALK, {
  guus: ['Every evening I sit on the railing up there and sing to the boats. Some of them honk back.', 'A gull with a guitar. People always look twice.', 'The IJsselmeer used to be a sea. Then they built the dike. Now it is a very big, very calm bath.', 'One day I want to play in Amsterdam, on a stage on the water. Boats all around. Lanterns. Can you imagine?'],
  femke: ['A windmill is just a very big fan that works backwards.', 'When the wind blows from the west, the flour comes out extra fine. Do not ask me why.', 'Storks bring babies? No, dear. Storks bring flour.', 'My grandfather built this mill. My grandmother fixed it. Every week.'],
  bram: ['Sheep are easy. Walk behind them, and they go where you want. Walk in front, and they go where THEY want.', 'Woof! Sorry. Work voice.', 'I have counted the sheep three times today. Thirty-one. Or thirty-two. Counting makes me sleepy.', 'The dike sheep keep the grass short, so the dike stays strong. Every sheep is a little engineer.'],
  kees: ['A stroopwafel goes on top of your tea. Wait a minute. Then it is soft and warm in the middle. That is the law.', 'I am a Dutch rabbit. It is a real kind of rabbit. Look it up.', 'Syrup on everything. Well. Not on the rabbit.', 'Two thin waffles, syrup in between. Simple food for simple happiness.'],
  tineke: ['Poffertjes are little pancakes that puffed up with pride.', 'Butter and powdered sugar. And then more powdered sugar.', 'In my day we turned them with a fork, one by one. I still do. I am still in my day.', 'Sit down, dear, you look hungry. You always look hungry. It is the whiskers.'],
});
QUESTS.guus = [
  { title: 'Clean the lighthouse lamp', need: { event: 'marklamp', n: 1 },
    ask: ['Hallo! An otter, here on Marken? Welcome, welcome!', 'I am Guus. Guus Meeuwis. Yes, the gull who sings. I live up there in the little lighthouse, the one they call the Horse of Marken.', 'A storm threw salt all over the lamp, and now the boats cannot see it at night. You have a water spout in your face, I noticed. Hold ↑ and give the lamp a good wash, will you?'],
    done: ['Look at it shine! Like a stage light. Ha, I would know.', 'Thank you, friend. The boats thank you too. Listen. HONK. That one was a thank you.'], reward: { shell: 8, flag: 'marklight', text: 'The lighthouse of Marken shines again' } },
  { title: 'Poffertjes and stroopwafels for Guus', need: { items: { poffertjes: 1, stroopwafel: 2 } },
    ask: ['Can I tell you something? I sing better with something sweet in my belly.', 'A plate of poffertjes from Oma Tineke, and two stroopwafels from Kees. Oma will want flour from Femke’s mill, and Kees needs syrup from his beets.', 'It is a whole little journey around the polder. That is the best kind of journey.'],
    done: ['Mmmm. Mmmmmm! Excuse me. Mmmm.', 'Now I could sing for three hours. I will not. But I could.'], reward: { shell: 10, pearl: 1 } },
  { title: 'Find 5 lost song sheets', need: { event: 'songsheet', n: 5 }, onAsk: () => { S.dutch.sheets = []; },
    ask: ['Disaster! The wind took my songs. All of them. Five sheets of paper with the best songs I ever wrote.', 'One flew over the dike, one sank in the lake, one is stuck by the windmill.', 'And two blew all the way to Amsterdam, past the water on the right. Would you look for them? The music is in the paper. And a bit in me.'],
    done: ['My songs! A bit wet, but the notes are all still there.', 'Now I have everything for a real concert. I only need a place to play it.'], reward: { shell: 10, crystal: 2, text: 'Guus has his songs back' } },
  { title: 'A stage on the Prinsengracht', need: { items: { wood: 10, reed: 6, crystal: 3 } },
    ask: ['I have a dream. A stage on the water in Amsterdam, on the Prinsengracht. Boats all around, lanterns on the bridges, everybody singing along.', 'There is an old pontoon floating in the canal there. With ten driftwood, six reeds for the roof and three crystals for the lights, it becomes a stage.', 'Will you help me build it? Then I can finally sing for everyone.'],
    done: ['A stage! A real stage, on the water!', 'Tonight. Tonight I sing in Amsterdam. Meet me on the Prinsengracht when the lanterns are lit, and bring everyone.'], reward: { shell: 12, flag: 'stage', text: 'There is a stage on the Prinsengracht' } },
  { title: 'Guus’ concert in Amsterdam', need: { event: 'concert', n: 1 },
    ask: ['This evening is the night. Come to the stage on the Prinsengracht when it gets dark.', 'If you get there too early, press E by the stage and we will just wait together. Musicians are good at waiting.'],
    done: ['What a night. What a night! Did you hear them sing along?', 'This is for you. Orange is the colour of a good party here. Wear it whenever you need a little concert inside.', 'I will play there every evening from now on. Come by. I always save a spot at the front for an otter.'], reward: { shell: 20, pearl: 3, outfit: 'oranje', text: 'A night on the Prinsengracht' } },
];
QUESTS.femke = [
  { title: 'Mend the windmill’s sails', need: { items: { reed: 8, wood: 4 } },
    ask: ['Good day! Do you see my mill? Do you see her sails? Do you see the holes?', 'Last winter a storm went straight through them. A mill with holes in her sails is just a very tall house.', 'Eight reeds to weave new sail cloth and four pieces of driftwood for the frames, and she will turn again.'],
    done: ['Look at her go! Listen to her creak. That is a happy creak.', 'Now she can grind again. Come back any time you need flour.'], reward: { shell: 8, flag: 'mill', text: 'Femke’s windmill is turning again' } },
  { title: 'Grind flour 3 times', need: { event: 'flour', n: 3 },
    ask: ['The whole polder is waiting for flour. Oma Tineke for her poffertjes, Kees for his waffles.', 'Press E at the mill door and the stones begin to turn. Three times, if you please.'],
    done: ['Flour on your whiskers! You look like a real miller.', 'Here. A miller always shares.'], reward: { shell: 8, crystal: 1 } },
];
QUESTS.bram = [
  { title: 'Herd 3 sheep back into the fold', need: { event: 'herd', n: 3 },
    ask: ['Woof! Hello! Sorry. Hello!', 'I am Bram. I look after the sheep. Three of them ran off this morning and now they are eating everywhere except where they should.', 'Sheep walk away from you. So walk behind them, and they walk into the fold. You can also give them a little squirt from far away. They do not like that. It works.'],
    done: ['All back! You are a natural. Have you ever thought of being a dog?', 'Here, this is for you. And maybe one of my squeaky toys. No. That is too much. Shells.'], reward: { shell: 8, pearl: 1 } },
  { title: 'Brush 3 sheep', need: { event: 'brush', n: 3 },
    ask: ['The sheep love being brushed. And what comes off is the softest wool there is.', 'Go to the fold and press E. Three sheep, and keep the wool. Somebody in Amsterdam always wants wool.'],
    done: ['They are so fluffy now that they bounce.', 'You can brush three of them every day. They will wait for you. Sheep are very good at waiting.'], reward: { shell: 8, crystal: 1 } },
];
QUESTS.kees = [
  { title: 'Dig up 4 sugar beets', need: { event: 'beet', n: 4 },
    ask: ['Ah, a customer! Wait. I have nothing to sell. I have no syrup.', 'I am Kees. I make stroopwafels. Two thin waffles with syrup in the middle, warm from the iron.', 'The syrup comes from sugar beets. They grow at the end of the polder, by Oma Tineke. Four, please, and I can boil syrup again.'],
    done: ['Beautiful beets! Big and muddy, just right.', 'Two beets in my pot make a jar of syrup. Try it yourself, the pot is there for everybody.'], reward: { shell: 6 } },
  { title: 'Bake 3 batches of stroopwafels', need: { event: 'stroopwafel', n: 3 },
    ask: ['Now the fun part. The waffle iron!', 'One bag of flour from Femke and one jar of syrup, and the iron does the rest. Press E there. Three batches!'],
    done: ['Smell that. That is what Holland smells like on a good day.', 'Keep a few. And here is a tip: lay one on top of a hot cup of tea. Then wait.'], reward: { shell: 10, pearl: 1 } },
];
QUESTS.tineke = [
  { title: 'Flour for Oma Tineke', need: { items: { flour: 2 } },
    ask: ['Come in, come in, dear. Well. There is no in. It is a stall. Come closer.', 'I am Oma Tineke, and I make poffertjes. Little fluffy pancakes, with butter and powdered sugar.', 'But I am out of flour, and my legs are not what they were. They are still very long, but they are not what they were. Two bags from Femke’s mill?'],
    done: ['Lovely, lovely flour. Now we can bake.', 'Here, for your trouble. And come back hungry.'], reward: { shell: 6 } },
  { title: 'Bake perfect poffertjes 3 times', need: { event: 'goldpoffer', n: 3 },
    ask: ['Let me teach you, dear. One bag of flour makes a whole pan.', 'Press E to pour the batter. Then watch. When they turn golden, not pale, not brown, golden, press E again and turn them all.', 'Three perfect pans, and you are a poffertjes baker.'],
    done: ['Golden, every one! My grandmother would have cried. She cried a lot. But this time from joy.', 'You may use my pan whenever you like.'], reward: { shell: 10, crystal: 2 } },
];
{ const list = [
  { id: 'seals', text: 'Say hello to the seals on the sandbank', ev: 'seals', n: 1, r: 2, when: () => !!S.zones.northsea },
  { id: 'teawafel', text: 'Lay a stroopwafel on a cup of tea', ev: 'teawafel', n: 1, r: 2, when: () => !!S.met.kees },
  { id: 'herdone', text: 'Herd a runaway sheep into the fold', ev: 'herd', n: 1, r: 3, when: () => S.quests.bram > 0 },
  { id: 'bakepof', text: 'Bake a pan of poffertjes', ev: 'poffer', n: 1, r: 2, when: () => S.quests.tineke > 0 },
]; TASKS.push(...list); for (const t of list) TASK[t.id] = t; }
MORE_HINTS.push(
  { id: 'holland', text: 'Past the Pirate Cove the sea turns grey and cool. Somewhere out there is a long dike. Keep swimming to the right.', when: () => !!S.met.tusk && !S.zones.northsea, done: () => !!S.zones.northsea },
  { id: 'lamp', text: 'Stand near the lighthouse, hold ↑ and squirt with F to wash the lamp.', when: () => S.active.guus && !S.quests.guus && Math.abs(otter.x - MARKLH) < 600, done: () => !!S.flags.marklight },
  { id: 'herd', text: 'Sheep walk away from you. Get behind a runaway sheep and walk it into the fold, or squirt it from far away.', when: () => herding() && onPolder(), done: () => S.quests.bram > 0 },
  { id: 'poffer', text: 'Watch the poffertjes. When they turn golden, press E to turn them.', when: () => pof.on, done: () => S.quests.tineke > 1 },
);
KEEP.push([POT - 60, IRON + 60, 'land'], [MILLX - 90, MILLX + 90, 'land'], [FOLD.a - 20, FOLD.b + 20, 'land'], [POFX - 60, POFX + 60, 'land'], [MARKLH - 120, MARKLH + 80, 'land']);
for (const [type, xs] of [['pebble', [55700, 56200, 57300, 59200, 59900, 63300]], ['shell', [55900, 56400, 57250, 59500, 63600]], ['pearl', [57350, 63100]], ['flower', [60520, 60680, 61360, 61990, 62480, 62540]], ['reed', [60300, 60340, 62720, 62760, 64560]]])
  for (const x of xs) nodes.push({ type, x, y: gy(x) - (type === 'flower' || type === 'reed' ? 0 : type === 'pearl' ? 4 : 5), t: 0, ph: hash(x) * TAU, pop: 1 });
for (let i = 0; i < 5; i++) { const x = 58900 + i * 1050; nodes.push({ type: 'wood', x, y: 0, t: 0, ph: hash(x) * TAU, pop: 1, home: x, lo: 58700, hi: 64300 }); }
for (const x of [55800, 56300, 59400, 63400]) vents.push({ x, t: hash(x) * 3 });

// ================================ Sea colours and the flat land far away
function dutchSky() {
  const k = dutchHere() * smooth(-1500, -900, G.cam.y); if (k <= 0) return;
  const d = 1 - sky.night * 0.86, lake = smooth(57600, 58600, G.cam.x), city = smooth(64200, 65000, G.cam.x), t = (n, col, a) => { sky[n] = mixArr(sky[n], col, a * k); };
  t('wt', mixArr(mixArr('#6c9aa2', '#7fa8a4', lake), '#5f8f84', city), 0.7 * d); t('wd', mixArr('#24505c', '#24453f', city), 0.6 * d); t('hor', '#e8eef0', 0.4 * d); t('top', '#78a9cf', 0.3 * d);
}
function drawDutchSky(c, L, w) {
  const k = dutchHere(); if (k < 0.02) return; const n = sky.night, far = mixArr(sky.hor, mixArr('#7f9aa6', '#1f2a46', n), 0.5), x0 = G.cam.x, lake = smooth(57400, 58400, x0), city = smooth(63600, 64800, x0);
  if (lake < 0.98) { // wind turbines far out at sea
    c.globalAlpha = k * (1 - lake); const off = x0 * 0.06;
    for (let i = 0; i < 9; i++) { const xs = L + ((i * 160 - off) % (w + 320) + w + 320) % (w + 320) - 160, h = 60 + hash(i + 70) * 14; line(c, xs, 8, xs, -h, css(far), 2.2); const a = G.t * 0.8 + i; for (let j = 0; j < 3; j++) { const q = a + j * TAU / 3; line(c, xs, -h, xs + Math.cos(q) * 24, -h + Math.sin(q) * 24, css(far), 1.8); } }
  }
  if (lake > 0.02 && city < 0.98) { // the flat far shore: mills, church spires, sails on the lake
    c.globalAlpha = k * lake * (1 - city); const off = x0 * 0.12; c.fillStyle = css(far); c.beginPath(); c.moveTo(L - 10, 8); c.lineTo(L - 10, -6); c.lineTo(L + w + 10, -6); c.lineTo(L + w + 10, 8); c.fill();
    for (let i = 0; i < 14; i++) { const xs = L + ((i * 137 - off) % (w + 300) + w + 300) % (w + 300) - 150, kind = Math.floor(hash(i + 90) * 3);
      if (kind === 0) { c.fillStyle = css(far); c.beginPath(); c.moveTo(xs - 7, -4); c.lineTo(xs - 4, -34); c.lineTo(xs + 4, -34); c.lineTo(xs + 7, -4); c.fill(); const a = G.t * 0.5 + i; for (let j = 0; j < 4; j++) { const q = a + j * Math.PI / 2; line(c, xs, -34, xs + Math.cos(q) * 20, -34 + Math.sin(q) * 20, css(far), 2.2); } }
      else if (kind === 1) { c.fillStyle = css(far); c.fillRect(xs - 6, -30, 12, 26); c.beginPath(); c.moveTo(xs - 6, -30); c.lineTo(xs, -58); c.lineTo(xs + 6, -30); c.fill(); }
      else { const bx = xs + Math.sin(G.t * 0.1 + i) * 30; c.fillStyle = css(mixArr(far, '#8a5a3a', 0.5 * (1 - n))); c.beginPath(); c.moveTo(bx, 2); c.lineTo(bx, -34); c.lineTo(bx + 18, 0); c.fill(); fillEll(c, bx + 4, 3, 16, 3, css(far)); } }
  }
  c.globalAlpha = 1; if (city > 0.02) drawAmsSky(c, L, w, city * k, far);
}

// ================================ What happens on the polder
const mill = { a: 0, grind: 0, cd: 0 }, pot = { n: 0, t: 0 }, iron = { t: 0 }, pof = { on: false, t: 0, done: 0, q: '' }, beets = BEETS.map(x => ({ x, cd: 0 })), lamp = { hits: 0 };
const strays = [];
const herding = () => !!S.active.bram && !S.quests.bram && !questReady('bram');
const FLOCK = Array.from({ length: 5 }, (_, i) => ({ x: FOLD.a + 18 + i * 26, ph: i * 1.3, dir: i % 2 ? 1 : -1 }));
const DIKESHEEP = [57900, 57990, 58120, 58330].map((x, i) => ({ x, a: x - 40, b: x + 40, dir: i % 2 ? 1 : -1, ph: i * 2.1, wait: 0 }));
const SEALS = [56730, 56820, 56910].map((x, i) => ({ x, i, look: 0 }));
function spawnStray() {
  let x = 0; for (let i = 0; i < 20; i++) { x = rand(POLDER.a + 60, POLDER.b - 120); if ((x < FOLD.a - 260 || x > FOLD.b + 200) && Math.abs(x - otter.x) > 200) break; }
  strays.push({ x, dir: Math.random() < 0.5 ? -1 : 1, ph: rand(0, 9), wait: rand(1, 3), flee: 0, fdir: 1, baa: rand(3, 8), walking: false });
}
function sheepIn(s) {
  strays.splice(strays.indexOf(s), 1); S.dutch.fold = (S.dutch.fold || 0) + 1; sound.play('chime'); otter.joy = 2;
  burst('heart', (FOLD.a + FOLD.b) / 2, gy(FOLD.a) - 50, 6, 60, 1.4, 7, '#e88d8d'); floatText((FOLD.a + FOLD.b) / 2, gy(FOLD.a) - 80, pick(['Baaa! Home!', 'Back with the others', 'In you go!']));
  const b = friendPos('bram'); if (Math.abs(otter.x - b.x) < 800) floatText(b.x, b.y - 80, pick(['Good herding!', 'Woof! Yes!', 'That is the way!'])); bus.emit('herd'); UI.dirty = true; saveGame();
}
function grindFlour() { mill.grind = 5; creak(); sound.play('build'); floatText(MILLX, gy(MILLX) - 120, 'The millstones start to rumble'); }
function flourOut() { mill.cd = 10; give('flour', 2, MILLX, gy(MILLX) - 60); sound.play('pickup', 0.9); burst('dust', MILLX, gy(MILLX) - 20, 14, 80, 1.2, 6, '#f6f1e4'); bus.emit('flour'); UI.dirty = true; saveGame(); }
function boilBeets() { const n = Math.min(4, S.inv.beet || 0) & ~1; if (!n) return; S.inv.beet -= n; pot.n = n / 2; pot.t = 8; sound.play('splash'); floatText(POT, gy(POT) - 90, 'Bubble bubble. Syrup in eight seconds.'); UI.dirty = true; }
function takeSyrup() { give('stroop', pot.n, POT, gy(POT) - 70); pot.n = 0; sound.play('pickup', 0.8); bus.emit('syrup'); UI.dirty = true; saveGame(); }
function bakeWafels() { if (G.locked) return; S.inv.flour--; S.inv.stroop--; iron.t = 3; G.locked = true; Object.assign(otter, { vx: 0 }); sound.hiss(1.2, 2600, 0.08); UI.dirty = true; }
function wafelsOut() { G.locked = false; give('stroopwafel', 2, IRON, gy(IRON) - 70); sound.play('pickup', 1.1); otter.joy = 2; bus.emit('stroopwafel'); UI.dirty = true; saveGame(); }
function teaWafel() {
  S.inv.stroopwafel--; otter.joy = 3; const x = KRAAM, y = gy(KRAAM) - 70; for (let i = 0; i < 8; i++) part('steam', x + rand(-8, 8), y, rand(-6, 6), -rand(16, 30), 1.6, rand(6, 10), '#ffffff');
  floatText(otter.x, otter.y - 100, pick(['You wait a minute. It goes soft and warm in the middle. Perfect.', 'The syrup melts a little. Kees nods slowly.', 'Warm, soft, sweet. Now you understand Holland.'])); sound.play('chime'); bus.emit('teawafel'); UI.dirty = true;
}
function startPof() { S.inv.flour--; Object.assign(pof, { on: true, t: 0 }); sound.hiss(0.8, 3000, 0.06); UI.dirty = true; }
function flipPof() {
  const q = pof.t < 3 ? 'pale' : pof.t <= 4.6 ? 'golden' : 'dark'; pof.on = false; pof.done = 1.5; pof.q = q; give('poffertjes', 1, POFX, gy(POFX) - 70); burst('dust', POFX, gy(POFX) - 52, 18, 70, 1, 4, '#ffffff');
  const t = friendPos('tineke'); floatText(t.x, t.y - 130, q === 'golden' ? pick(['Golden! Perfect, dear!', 'Just like mine. Well. Almost.']) : q === 'pale' ? 'A little pale, dear. Still tasty.' : 'A bit dark, dear. We call those crunchy.');
  sound.play(q === 'golden' ? 'level' : 'pickup'); if (q === 'golden') { otter.joy = 2.5; bus.emit('goldpoffer'); } bus.emit('poffer'); UI.dirty = true; saveGame();
}
function digBeet(b) { b.cd = 40; give('beet', 1, b.x, gy(b.x) - 40); sound.play('pop', 0.7); burst('dust', b.x, gy(b.x) - 4, 8, 50, 0.7, 5, '#6a5038'); bus.emit('beet'); UI.dirty = true; }
function brushSheep() {
  const b = S.dutch.brush, day = b.day === S.day ? b.n : 0; S.dutch.brush = { day: S.day, n: day + 1 }; const s = FLOCK[day % FLOCK.length];
  give('wool', 1, s.x, gy(s.x) - 50); burst('dust', s.x, gy(s.x) - 30, 12, 60, 1, 6, '#ffffff'); sound.play('pickup', 1.3); otter.joy = 2; floatText(s.x, gy(s.x) - 70, pick(['Baaa. (Happy.)', 'So fluffy!', 'The sheep leans into the brush.'])); bus.emit('brush'); UI.dirty = true;
}
function helloSeals() { otter.joy = 2.4; for (const s of SEALS) { s.look = 2.5; burst('heart', s.x, gy(s.x) - 30, 2, 40, 1.2, 6, '#e88d8d'); } sound.tone(220, 0.25, { type: 'sine', vol: 0.05, slide: 1.3 }); floatText(otter.x, otter.y - 90, pick(['Arf! Arf!', 'The seals roll over to look at you.', 'One seal waves a flipper. Probably.'])); bus.emit('seals'); }
function dutchNear() {
  const o = otter; if (!inDutch()) return null; if (o.x > 64300) return amsNear(); if (o.mode !== 'land') return null; const out = [], near = (x, r) => Math.abs(o.x - x) < r;
  { const b = lakeNear(); if (b) out.push(b); } // the skating route in winter
  if (pof.on && near(POFX, 70)) return [-3, { key: 'pofflip', label: 'Turn the poffertjes', act: flipPof }];
  if (o.x > SANDBANK.a && o.x < SANDBANK.b) out.push([20, { key: 'seals', label: 'Say hello to the seals', act: helloSeals }]);
  if (S.flags.mill && near(MILLX, 60) && mill.grind <= 0 && mill.cd <= 0) out.push([Math.abs(o.x - MILLX) * 0.4, { key: 'grind', label: 'Grind flour', act: grindFlour }]);
  if (near(POT, 40)) { if (pot.n && pot.t <= 0) out.push([1, { key: 'syrup', label: 'Take the syrup', act: takeSyrup }]); else if (!pot.n && haveRes('beet') >= 2) out.push([2, { key: 'boil', label: 'Boil beets into syrup', act: boilBeets }]); }
  if (near(IRON, 40) && haveRes('flour') && haveRes('stroop') && iron.t <= 0) out.push([2, { key: 'iron', label: 'Bake stroopwafels', act: bakeWafels }]);
  if (near(KRAAM + 40, 45) && haveRes('stroopwafel')) out.push([30, { key: 'tea', label: 'Lay a stroopwafel on your tea', act: teaWafel }]);
  if (near(POFX, 60) && !pof.on && haveRes('flour') && (S.quests.tineke || 0) >= 1) out.push([Math.abs(o.x - POFX) * 0.4 + 1, { key: 'pof', label: 'Bake poffertjes', act: startPof }]);
  for (const b of beets) if (b.cd <= 0 && near(b.x, 26)) out.push([Math.abs(o.x - b.x) * 0.5, { key: 'beet' + b.x, label: 'Dig up a sugar beet', act: () => digBeet(b) }]);
  if (S.met.bram && near((FOLD.a + FOLD.b) / 2, 90) && !(S.dutch.brush.day === S.day && S.dutch.brush.n >= 3)) out.push([15, { key: 'brush', label: 'Brush a sheep', act: brushSheep }]);
  return out.sort((a, b) => a[0] - b[0])[0] || null;
}
function dutchTargets(add) {
  if (!inDutch()) return;
  if (S.active.guus && !S.quests.guus && !S.flags.marklight) add(MARKLH, gy(MARKLH) - 186, 26, () => { if (++lamp.hits % 6 === 0) burst('spark', MARKLH, gy(MARKLH) - 186, 5, 50, 0.6, 3, '#fff6c0'); if (lamp.hits >= 25 && !S.flags.marklight) lampClean(); }, false);
  zaalTargets(add); tuinTargets(add);
  for (const s of strays) add(s.x, gy(s.x) - 20, 28, () => { s.flee = 1.4; s.fdir = Math.sign(s.x - otter.x) || 1; if ((s.baa -= 1) < 0) { s.baa = 6; floatText(s.x, gy(s.x) - 50, 'BAAA!'); sound.tone(300, 0.3, { type: 'sawtooth', vol: 0.03, slide: 0.8 }); } }, false);
}
const dutchAims = up => (!inDutch() ? [] : up ? (S.active.guus && !S.quests.guus && !S.flags.marklight ? [[MARKLH, gy(MARKLH) - 186]] : zaalAims(up)) : strays.map(s => [s.x, gy(s.x) - 20]).concat(tuinAims()));
function lampClean() { S.flags.marklight = true; sound.play('chime'); burst('spark', MARKLH, gy(MARKLH) - 186, 30, 140, 1.4, 4, '#fff6c0'); floatText(MARKLH, gy(MARKLH) - 230, 'Squeaky clean! The lamp shines again'); bus.emit('marklamp'); UI.dirty = true; }

// ================================ Every moment
function updateDutch(dt) {
  if (!icon.flour) Object.assign(icon, DUTCHICONS);
  if (G.title) return; const o = otter;
  mill.a += dt * (S.flags.mill ? (mill.grind > 0 ? 1.6 : 0.7) * (G.raining ? 1.6 : 1) : 0); mill.cd -= dt;
  if (mill.grind > 0) { if (Math.random() < dt * 6) part('dust', MILLX + rand(-14, 14), gy(MILLX) - 40, rand(-20, 20), -rand(5, 20), 0.6, 4, '#f6f1e4'); if ((mill.grind -= dt) <= 0) flourOut(); }
  if (pot.n && pot.t > 0) { pot.t -= dt; if (Math.random() < dt * 3) part('steam', POT + rand(-10, 10), gy(POT) - 56, rand(-4, 4), -rand(16, 30), 1.6, rand(6, 10), '#ffffff'); if (pot.t <= 0 && Math.abs(o.x - POT) < 900) { sound.play('chime'); floatText(POT, gy(POT) - 90, 'The syrup is ready!'); } }
  if (iron.t > 0) { if (Math.random() < dt * 4) part('steam', IRON, gy(IRON) - 60, rand(-6, 6), -rand(20, 30), 1.2, rand(5, 9), '#ffffff'); if ((iron.t -= dt) <= 0) wafelsOut(); }
  if (pof.on) { pof.t += dt; if (pof.t > 7) flipPof(); else if (Math.random() < dt * 3) part('steam', POFX + rand(-20, 20), gy(POFX) - 56, rand(-4, 4), -rand(14, 24), 1.2, rand(5, 8), '#ffffff'); }
  pof.done -= dt;
  for (const b of beets) b.cd -= dt; for (const s of SEALS) s.look -= dt;
  dutchGuus(); updateBuurt(dt);
  updateAms(dt);
  if (S.active.guus && S.quests.guus === 2) for (const q of SONGSHEETS) if (!S.dutch.sheets.includes(q.id) && hypot(q.x - o.x, sheetY(q) - (o.y - 20)) < 56) { // Guus' song sheets
    S.dutch.sheets.push(q.id); sound.play('chime'); o.joy = 2; burst('note', q.x, sheetY(q), 8, 60, 1.4, 9, '#fff6df'); floatText(o.x, o.y - 70, `A song sheet! ${S.dutch.sheets.length} of 5`); bus.emit('songsheet'); UI.dirty = true; saveGame();
  }
  if (!inDutch()) return;
  // Runaway sheep: while Bram needs help, and one a day after that
  if (herding() && !strays.length && onPolder()) for (let i = 0; i < 3; i++) spawnStray();
  if (!herding() && S.quests.bram > 0 && onPolder() && S.dutch.strayDay !== S.day && !strays.length && sky.night < 0.5) { S.dutch.strayDay = S.day; spawnStray(); }
  for (const s of strays.slice()) {
    const d = s.x - o.x, scare = o.mode === 'land' && Math.abs(d) < 150 && Math.abs(o.y - gy(s.x)) < 60;
    if (scare || s.flee > 0) { s.flee -= dt; const dir = s.flee > 0 ? s.fdir : Math.sign(d) || 1; s.dir = dir; s.x += dir * (s.flee > 0 ? 110 : 80) * dt; s.walking = true; }
    else if ((s.wait -= dt) > 0) s.walking = false; else { s.walking = true; s.x += s.dir * 18 * dt; if (Math.random() < dt * 0.3) { s.dir *= -1; s.wait = rand(1.5, 4); } }
    s.x = clamp(s.x, POLDER.a + 30, POLDER.b - 50);
    if (s.x > FOLD.a + 10 && s.x < FOLD.b - 10) sheepIn(s);
  }
  for (const s of DIKESHEEP) { if ((s.wait -= dt) > 0) continue; s.x += s.dir * 10 * dt; if (s.x < s.a || s.x > s.b) { s.x = clamp(s.x, s.a, s.b); s.dir *= -1; s.wait = rand(2, 6); } }
  if (!S.flags.mill && Math.abs(o.x - MILLX) < 400 && Math.random() < dt * 0.3) creak();
}

// ================================ Pictures: the people of the polder
function drawGull(c, t, talk, eye, o = {}) { // Guus. Feet on 0,0, looking right
  const strum = o.play ? Math.sin(t * 16) : talk ? Math.sin(t * 10) * 0.5 : 0; c.lineCap = c.lineJoin = 'round';
  for (const d of [-1, 1]) { line(c, d * 4, -16, d * 5, -1, '#e8a0a0', 2.6); c.fillStyle = '#e8a0a0'; c.beginPath(); c.moveTo(d * 5 - 3, 0); c.lineTo(d * 5 + 7, 0); c.lineTo(d * 5 + 1, -4); c.fill(); }
  c.fillStyle = '#f2f2ee'; c.beginPath(); c.moveTo(-12, -30); c.lineTo(-30, -36); c.lineTo(-14, -20); c.fill();
  fillEll(c, -1, -28, 20, 13, '#f6f6f2'); fillEll(c, -6, -31, 18, 9, '#a9b4bd', -0.15); c.fillStyle = '#2a2a2e'; c.beginPath(); c.moveTo(-18, -34); c.lineTo(-33, -38); c.lineTo(-20, -28); c.fill(); fillEll(c, -26, -35, 1.6, 1.6, '#ffffff');
  c.strokeStyle = '#f6f6f2'; c.lineWidth = 12; c.beginPath(); c.moveTo(8, -34); c.lineTo(12, -44); c.stroke(); fillEll(c, 13, -47, 10, 9.5, '#f8f8f4');
  const op = talk > 0 ? 2.2 : 0; c.fillStyle = '#f2c230'; c.beginPath(); c.moveTo(20, -49); c.lineTo(32, -47); c.quadraticCurveTo(34, -45, 31, -44 + op * 0.3); c.lineTo(20, -44); c.fill(); if (op) { c.beginPath(); c.moveTo(20, -43); c.lineTo(30, -42 + op); c.lineTo(20, -41); c.fill(); } fillEll(c, 28, -43.6, 1.6, 1.4, '#d8402e');
  eye(15, -49, 2); line(c, 11, -53, 18, -54, 'rgba(120,130,140,.5)', 1.2);
  c.save(); c.translate(6, -24); c.rotate(-0.5); // the guitar
  line(c, 8, 0, 34, 0, '#6a4a32', 3.4); rrect(c, 32, -3, 8, 6, 2); c.fillStyle = '#4a3226'; c.fill();
  fillEll(c, -2, 0, 11, 9, '#c9894a'); fillEll(c, 7, 0, 8, 7, '#c9894a'); fillEll(c, 2, 0, 3, 3, '#3a2a22'); for (let i = -1; i <= 1; i++) line(c, -6, i * 1.5, 36, i * 1.5, 'rgba(255,248,230,.7)', 0.6); c.restore();
  fillEll(c, 2 + strum * 2, -22 + strum * 1.5, 5, 3.4, '#a9b4bd', 0.4); // the wing that strums
  if (o.play) { c.globalAlpha = 0.85; fillEll(c, 13, -57, 9, 2.6, '#e86a2a'); c.globalAlpha = 1; } // a little orange headband, for the stage
}
function drawStork(c, t, talk, eye) { // Femke. Feet on 0,0
  c.lineCap = c.lineJoin = 'round'; for (const d of [-1, 1]) { line(c, d * 5, -52, d * 6, -1, '#e0453a', 3); line(c, d * 6, 0, d * 6 + 9, 0, '#e0453a', 2.6); }
  fillEll(c, -2, -62, 24, 14, '#f8f6f0'); fillEll(c, -10, -60, 20, 10, '#2a2a2e', -0.1); c.fillStyle = '#2a2a2e'; c.beginPath(); c.moveTo(-26, -62); c.lineTo(-38, -58); c.lineTo(-24, -54); c.fill();
  c.strokeStyle = '#f8f6f0'; c.lineWidth = 9; c.beginPath(); c.moveTo(12, -68); c.quadraticCurveTo(20, -84, 14, -98); c.stroke(); fillEll(c, 15, -101, 9, 8.6, '#fbfaf6');
  const op = talk > 0 ? 2 : 0; c.fillStyle = '#e0453a'; c.beginPath(); c.moveTo(21, -104); c.lineTo(48, -97 + op * 0.4); c.lineTo(21, -98); c.fill(); if (op) { c.beginPath(); c.moveTo(21, -98); c.lineTo(46, -95 + op); c.lineTo(21, -96); c.fill(); }
  eye(17, -103, 1.8); rrect(c, 4, -116, 22, 7, 3); c.fillStyle = '#5f7a96'; c.fill(); fillEll(c, 15, -114, 13, 3, '#4f6a86'); for (const [x, y] of [[8, -113], [18, -115], [24, -112], [12, -64], [-4, -66]]) fillEll(c, x, y, 1.4, 1.4, 'rgba(255,255,255,.8)');
}
function drawCollie(c, t, talk, eye) { // Bram, sitting. Feet on 0,0
  const wag = Math.sin(t * (talk ? 9 : 4)) * 0.4; c.lineCap = c.lineJoin = 'round';
  c.save(); c.translate(-16, -10); c.rotate(-0.6 + wag); fillEll(c, -10, 0, 14, 6, '#2a2a2e'); fillEll(c, -22, 0, 5, 4, '#f4f2ec'); c.restore();
  fillEll(c, -4, -18, 18, 17, '#2a2a2e'); fillEll(c, 6, -22, 10, 14, '#f4f2ec'); for (const x of [-8, 6]) fillEll(c, x, -3, 6, 4, '#f4f2ec');
  fillEll(c, 10, -42, 13, 12, '#2a2a2e'); c.fillStyle = '#f4f2ec'; c.beginPath(); c.moveTo(10, -54); c.lineTo(14, -40); c.lineTo(23, -36); c.lineTo(10, -34); c.fill(); fillEll(c, 20, -36, 7, 5, '#f4f2ec'); fillEll(c, 26, -37, 2.4, 2, '#1a1a1a');
  for (const [x, a] of [[2, -0.5], [14, 0.3]]) { c.save(); c.translate(x, -51); c.rotate(a); c.fillStyle = '#2a2a2e'; c.beginPath(); c.moveTo(-5, 2); c.lineTo(0, -12); c.lineTo(5, 2); c.fill(); c.restore(); }
  eye(16, -45, 1.9); if (talk > 0) fillEll(c, 22, -31, 3, 2.4, '#e86a7a');
  c.fillStyle = '#c8473a'; c.beginPath(); c.moveTo(0, -32); c.lineTo(20, -30); c.lineTo(10, -22); c.fill();
}
function drawHeron(c, t, talk, eye) { // Oma Tineke. Feet on 0,0
  c.lineCap = c.lineJoin = 'round'; for (const d of [-1, 1]) { line(c, d * 4, -48, d * 5, -1, '#b8a06a', 2.8); line(c, d * 5, 0, d * 5 + 9, 0, '#b8a06a', 2.4); }
  fillEll(c, -4, -60, 22, 14, '#8a96a3'); fillEll(c, -8, -58, 18, 9, '#6f7b88', -0.1); c.fillStyle = '#5a6672'; c.beginPath(); c.moveTo(-22, -62); c.lineTo(-36, -52); c.lineTo(-20, -54); c.fill();
  rrect(c, -10, -60, 22, 34, 4); c.fillStyle = '#f2ece0'; c.fill(); line(c, -10, -50, 12, -50, '#c8a0a0', 1.4); // her apron
  c.strokeStyle = '#e6e8ea'; c.lineWidth = 8; c.beginPath(); c.moveTo(8, -70); c.bezierCurveTo(24, -80, 2, -92, 12, -102); c.stroke(); fillEll(c, 14, -104, 8.6, 8, '#eef0f2');
  const op = talk > 0 ? 1.8 : 0; c.fillStyle = '#e8a640'; c.beginPath(); c.moveTo(20, -107); c.lineTo(40, -103 + op * 0.4); c.lineTo(20, -100); c.fill(); if (op) { c.beginPath(); c.moveTo(20, -100); c.lineTo(36, -100 + op); c.lineTo(20, -98); c.fill(); }
  eye(16, -106, 1.7); line(c, 9, -108, 21, -108, '#2a2a2e', 2);
  c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(4, -112); c.quadraticCurveTo(14, -122, 24, -112); c.lineTo(28, -100); c.lineTo(20, -108); c.lineTo(8, -108); c.lineTo(-2, -100); c.closePath(); c.fill(); c.strokeStyle = '#d8dce0'; c.lineWidth = 1; c.stroke(); // a white lace bonnet with little wings
}
function drawDutchRabbit(c, t, talk, eye) { // Kees, sitting up. Feet on 0,0
  c.lineCap = c.lineJoin = 'round'; fillEll(c, -16, -12, 7, 6, '#ffffff'); fillEll(c, -2, -20, 17, 19, '#3a3330'); fillEll(c, 4, -22, 11, 16, '#ffffff');
  rrect(c, -6, -34, 20, 30, 5); c.fillStyle = '#ffffff'; c.fill(); for (let i = 0; i < 4; i++) line(c, -4 + i * 5, -32, -4 + i * 5, -6, '#d8473a', 2.4); // a striped apron
  for (const x of [-6, 8]) fillEll(c, x, -2, 7, 4, '#ffffff');
  fillEll(c, 8, -46, 12, 11, '#ffffff'); fillEll(c, 1, -48, 7, 9, '#3a3330'); fillEll(c, 16, -48, 6, 8, '#3a3330'); line(c, 9, -56, 10, -38, '#ffffff', 5);
  for (const [x, a] of [[2, -0.25], [12, 0.15]]) { c.save(); c.translate(x, -54); c.rotate(a); fillEll(c, 0, -14, 4.6, 15, '#3a3330'); fillEll(c, 0, -13, 2.2, 10, '#e8b0b0'); c.restore(); }
  eye(13, -49, 1.8); fillEll(c, 19, -44, 2, 1.6, '#e88d8d'); if (talk > 0) line(c, 15, -40, 19, -40, '#7a3a3a', 1.4);
}
function drawPolderSheep(c, t, ph, o = {}) { // feet on 0,0, looking right
  const w = o.walk ? Math.sin(t * 9 + ph) * 3 : 0, eat = o.walk ? 0 : Math.max(0, Math.sin(t * 0.7 + ph)) ** 4;
  for (const [x, s] of [[-10, 1], [10, -1]]) line(c, x + w * s, -12, x + w * s, 0, '#2a2622', 3.4);
  c.fillStyle = o.fluffy ? '#ffffff' : '#f2eee4'; for (const [x, y, r] of [[-12, -20, 10], [0, -24, 12], [12, -20, 10], [-4, -14, 10], [8, -14, 10], [-16, -14, 7], [16, -14, 7]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  c.save(); c.translate(20, -22 + eat * 14); c.rotate(eat * 0.6); fillEll(c, 4, 0, 7, 9, '#2a2622', -0.4); fillEll(c, -2, -6, 4, 2, '#2a2622', -0.6); fillEll(c, 6, -2, 1.3, 1.3, '#ffffff'); c.restore();
}
function drawSeal(c, s, t) {
  const up = s.look > 0 ? 1 : Math.max(0, Math.sin(t * 0.4 + s.i * 2)) ** 6, f = s.i % 2 ? 1 : -1; c.save(); c.scale(f, 1);
  fillEll(c, 0, -10, 30, 10, '#8a8f96'); fillEll(c, -6, -12, 22, 6, '#a3a8ae'); for (let i = 0; i < 5; i++) fillEll(c, -16 + i * 8, -12 + (i % 2) * 3, 1.6, 1.2, '#6a6f76');
  c.fillStyle = '#7a7f86'; c.beginPath(); c.moveTo(-28, -8); c.lineTo(-40, -14); c.lineTo(-38, -2); c.fill();
  c.save(); c.translate(24, -14); c.rotate(-up * 0.7); fillEll(c, 6, -2, 10, 8.6, '#8f949b'); fillEll(c, 13, 0, 4, 3, '#a3a8ae'); fillEll(c, 8, -5, 1.8, 2, '#1a1a1a'); fillEll(c, 15, -1, 1.4, 1.2, '#2a2a2a'); for (const d of [-1, 1]) line(c, 13, 1, 21, 1 + d * 2, 'rgba(255,255,255,.6)', 0.7); c.restore();
  c.restore();
}
function drawDutchFriend(c, id, t, talk, eye, dozing) {
  if (id === 'guus') { const play = conc.on; if (play) c.scale(1.2, 1.2); return drawGull(c, t, talk || (play && conc.sing > 0 ? Math.sin(t * 14) : 0), eye, { play }); }
  if (id === 'femke') return drawStork(c, t, talk, eye); if (id === 'bram') return drawCollie(c, t, talk, eye); if (id === 'tineke') return drawHeron(c, t, talk, eye);
  if (id === 'kees') return drawDutchRabbit(c, t, talk, eye); if (id === 'koos') return drawCoot(c, t, talk, eye);
}
function drawOranjeHat(c) { // in head space: a tall orange party hat with a little flag band
  c.fillStyle = '#f07a1e'; c.beginPath(); c.moveTo(-9, -10); c.lineTo(-7, -30); c.lineTo(7, -30); c.lineTo(9, -10); c.closePath(); c.fill(); fillEll(c, 0, -10, 14, 3.4, '#e06a12'); fillEll(c, 0, -30, 7, 2.2, '#ff9a3e');
  for (const [y, col] of [[-16, '#ae1c28'], [-14, '#ffffff'], [-12, '#21468b']]) line(c, -8.6, y, 8.6, y, col, 2);
}

// ================================ Pictures: the land
function atD(c, L, R, x, w, fn) { if (x + w < L || x - w > R) return; c.save(); c.translate(x, gy(x) + 3); c.lineCap = c.lineJoin = 'round'; fn(c); c.restore(); }
function drawDutchBack(c, L, R) { // before the ground: mills and lighthouses stand in it
  if (R < DUTCHX || L > AMSEND + 400) return;
  atD(c, L, R, LIGHT1, 60, c => drawStripeLight(c)); atD(c, L, R, SMALLMILL, 120, c => { c.scale(0.62, 0.62); drawWindmill(c, G.t * 0.45, true); });
  atD(c, L, R, MILLX, 200, c => drawWindmill(c, mill.a, !!S.flags.mill)); atD(c, L, R, MARKLH, 140, drawMarkenLight);
  drawAmsBack(c, L, R);
}
function drawDutch(c, L, R) {
  if (R < DUTCHX || L > AMSEND + 400) return; const t = G.t;
  if (L < SANDBANK.b + 80 && R > SANDBANK.a - 80) for (const s of SEALS) atD(c, L, R, s.x, 50, c => drawSeal(c, s, t));
  if (L < DIKE.b && R > DIKE.a) { const a = Math.max(DIKE.a + 60, L), b = Math.min(DIKE.b - 60, R); if (a < b) { c.fillStyle = '#6a6a70'; c.fillRect(a, -136, b - a, 5); c.fillStyle = '#f2efe6'; for (let x = Math.ceil(a / 40) * 40; x < b; x += 40) c.fillRect(x, -134.5, 16, 1.5); } // the road on top
    for (let i = 0; i < 14; i++) { const x = 57560 + i * 16; if (x > L - 20 && x < R + 20) fillEll(c, x, gy(x) + 4, 9, 6, i % 2 ? '#4a4c52' : '#5a5c62'); } // basalt at the foot
    atD(c, L, R, DIKE.a + 120, 40, c => drawSign(c, 'Afsluitdijk', '#2f5f8a'));
    for (const s of DIKESHEEP) atD(c, L, R, s.x, 30, c => { c.scale(s.dir * 0.8, 0.8); drawPolderSheep(c, t, s.ph, { walk: s.wait <= 0 }); }); }
  atD(c, L, R, MARKSIGN, 40, c => drawSign(c, 'Marken', '#8a5a3a'));
  atD(c, L, R, KRAAM, 140, c => drawKraam(c, 'Stroopwafels', '#c8473a', t)); atD(c, L, R, POFX, 90, c => drawPofStall(c, t));
  if (R > FOLD.a - 60 && L < FOLD.b + 60) atD(c, L, R, FOLD.a, 200, c => drawFold(c, t));
  for (const b of beets) atD(c, L, R, b.x, 30, c => drawBeet(c, b));
  for (const s of strays) atD(c, L, R, s.x, 30, c => { c.scale(s.dir, 1); drawPolderSheep(c, t, s.ph, { walk: s.walking }); });
  if (S.active.guus && S.quests.guus === 2) for (const q of SONGSHEETS) if (!S.dutch.sheets.includes(q.id) && q.x > L - 30 && q.x < R + 30) drawSongSheet(c, q.x, sheetY(q), t + q.x);
  drawLake(c, L, R); drawAms(c, L, R);
}
function drawSign(c, text, col) { line(c, 0, 2, 0, -50, '#6a4a32', 4); c.font = '700 10px ui-rounded, system-ui'; const w = c.measureText(text).width + 18; rrect(c, -w / 2, -70, w, 22, 5); c.fillStyle = col; c.fill(); c.textAlign = 'center'; c.fillStyle = '#fff6df'; c.fillText(text, 0, -55); c.textAlign = 'left'; }
function drawWindmill(c, a, mended) { // a tall thatched mill with a gallery. y 0 is the ground
  const n = sky.night * 0.45, m = col => mix(col, '#2f3450', n);
  c.fillStyle = m('#6e6a58'); c.beginPath(); c.moveTo(-48, 0); c.lineTo(-28, -230); c.lineTo(28, -230); c.lineTo(48, 0); c.closePath(); c.fill();
  for (let y = -20; y > -230; y -= 18) { const w = 48 - (-y / 230) * 20; line(c, -w, y, w, y, m('#5a5648'), 2); }
  rrect(c, -56, -6, 112, 10, 2); c.fillStyle = m('#8a4a32'); c.fill();
  rrect(c, -14, -44, 28, 44, 12); c.fillStyle = m('#2f5a3a'); c.fill(); c.strokeStyle = m('#f1e6d0'); c.lineWidth = 2.4; c.stroke(); // the door
  rrect(c, -9, -150, 18, 22, 5); c.fillStyle = sky.night > 0.5 ? '#ffd98a' : m('#9fc6d8'); c.fill();
  rrect(c, -66, -124, 132, 7, 2); c.fillStyle = m('#7a5232'); c.fill(); for (let x = -60; x <= 60; x += 15) line(c, x, -117, x, -100, m('#7a5232'), 2); line(c, -64, -100, 64, -100, m('#7a5232'), 2.4); // the gallery
  c.fillStyle = m('#3a3a3e'); c.beginPath(); c.moveTo(-32, -226); c.quadraticCurveTo(0, -262, 32, -226); c.closePath(); c.fill();
  c.save(); c.translate(0, -238); c.rotate(a);
  for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * Math.PI / 2); line(c, 0, 0, 0, -150, m('#5a3a2a'), 5);
    c.strokeStyle = m('#7a5232'); c.lineWidth = 1.6; c.strokeRect(2, -150, 26, 128); for (let y = -146; y < -24; y += 10) line(c, 2, y, 28, y, m('#7a5232'), 1);
    if (mended) { c.fillStyle = m('#f3ead6'); c.fillRect(4, -148, 22, 120); } else { c.fillStyle = m('#e6dcc4'); c.fillRect(4, -148, 22, 26); c.beginPath(); c.moveTo(4, -122); c.lineTo(26, -122); c.lineTo(18, -100); c.lineTo(10, -112); c.closePath(); c.fill(); c.fillRect(4, -60, 12, 30); }
    c.restore(); }
  fillEll(c, 0, 0, 7, 7, m('#3a2a22')); c.restore();
}
function drawStripeLight(c) { // the lighthouse on the dike: red and white, with a lamp that turns
  const n = sky.night * 0.4, m = col => mix(col, '#2f3450', n);
  for (let i = 0; i < 6; i++) { const y0 = -i * 34, w0 = 26 - i * 1.8, w1 = 26 - (i + 1) * 1.8; c.fillStyle = m(i % 2 ? '#ffffff' : '#c8302a'); c.beginPath(); c.moveTo(-w0, y0); c.lineTo(-w1, y0 - 34); c.lineTo(w1, y0 - 34); c.lineTo(w0, y0); c.fill(); }
  rrect(c, -22, -210, 44, 6, 2); c.fillStyle = m('#2a2a2e'); c.fill(); rrect(c, -12, -232, 24, 22, 3); c.fillStyle = sky.night > 0.35 ? '#fff2b0' : m('#c9e6ee'); c.fill();
  c.fillStyle = m('#2a2a2e'); c.beginPath(); c.moveTo(-15, -232); c.lineTo(0, -248); c.lineTo(15, -232); c.fill(); line(c, 0, -248, 0, -256, m('#2a2a2e'), 2);
}
function drawMarkenLight(c) { // the Horse of Marken: a white house with a lighthouse tower on top. Guus lives here
  const n = sky.night * 0.4, m = col => mix(col, '#2f3450', n), lit = !!S.flags.marklight;
  rrect(c, -110, -70, 110, 72, 2); c.fillStyle = m('#f6f3ec'); c.fill(); c.fillStyle = m('#3a3a40'); c.beginPath(); c.moveTo(-118, -66); c.lineTo(-55, -112); c.lineTo(8, -66); c.fill();
  for (const x of [-92, -40]) { rrect(c, x - 9, -54, 18, 22, 2); c.fillStyle = sky.night > 0.5 ? '#ffd98a' : m('#9fc6d8'); c.fill(); c.strokeStyle = m('#2f5a3a'); c.lineWidth = 2; c.strokeRect(x - 9, -54, 18, 22); }
  rrect(c, -68, -40, 18, 40, 3); c.fillStyle = m('#2f5a3a'); c.fill(); rrect(c, -70, -50, 22, 7, 2); c.fillStyle = m('#f2c230'); c.fill(); c.font = '700 6px ui-rounded, system-ui'; c.textAlign = 'center'; c.fillStyle = m('#3a2a22'); c.fillText('GUUS', -59, -45); c.textAlign = 'left';
  rrect(c, -14, -170, 28, 172, 2); c.fillStyle = m('#ffffff'); c.fill(); rrect(c, -20, -172, 40, 6, 2); c.fillStyle = m('#2f5a3a'); c.fill();
  rrect(c, -10, -198, 20, 26, 3); c.fillStyle = lit ? (sky.night > 0.35 ? '#fff2b0' : m('#d8eef2')) : m('#a9b8a8'); c.fill(); if (!lit) for (let i = 0; i < 6; i++) fillEll(c, -6 + hash(i) * 12, -194 + hash(i + 3) * 20, 2.6, 2, 'rgba(240,240,230,.85)');
  c.fillStyle = m('#2f5a3a'); c.beginPath(); c.moveTo(-14, -198); c.quadraticCurveTo(0, -218, 14, -198); c.fill(); fillEll(c, 0, -216, 3, 3, m('#f2c230'));
}
function drawKraam(c, title, col, t) { // Kees' stall: a syrup pot on the left, the waffle iron on the right
  for (const x of [-70, 70]) line(c, x, 2, x, -110, '#7a5232', 5); rrect(c, -78, -44, 156, 10, 3); c.fillStyle = '#b98a5c'; c.fill(); rrect(c, -74, -34, 148, 36, 2); c.fillStyle = '#d8b07a'; c.fill();
  for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#ffffff' : col; c.beginPath(); c.moveTo(-80 + i * 20, -110); c.lineTo(-60 + i * 20, -110); c.lineTo(-62 + i * 20, -94); c.quadraticCurveTo(-70 + i * 20, -88, -78 + i * 20, -94); c.closePath(); c.fill(); }
  rrect(c, -50, -132, 100, 22, 5); c.fillStyle = '#7a5232'; c.fill(); c.font = '700 11px ui-rounded, system-ui'; c.textAlign = 'center'; c.fillStyle = '#fff6df'; c.fillText(title, 0, -117); c.textAlign = 'left';
  const px = POT - KRAAM, hot = pot.n && pot.t > 0; flame(c, px, -44, hot ? 0.6 : 0.3, t, 2); fillEll(c, px, -58, 18, 14, '#4a4444'); fillEll(c, px, -70, 16, 4, '#3a3434'); fillEll(c, px, -70, 12, 2.6, pot.n ? '#9a5a1e' : '#6a6460');
  if (pot.n && pot.t <= 0) for (let i = 0; i < pot.n; i++) { rrect(c, px - 8 + i * 9, -86, 8, 11, 2); c.fillStyle = '#c87a2a'; c.fill(); }
  const ix = IRON - KRAAM, open = iron.t > 0 ? 0 : 0.5; rrect(c, ix - 18, -54, 36, 10, 3); c.fillStyle = '#3a3434'; c.fill(); c.save(); c.translate(ix - 18, -54); c.rotate(-open); rrect(c, 0, -10, 36, 10, 3); c.fillStyle = '#4a4444'; c.fill(); line(c, 36, -5, 50, -5, '#7a5232', 3); c.restore(); line(c, ix + 18, -49, ix + 32, -49, '#7a5232', 3);
  for (let i = 0; i < 4; i++) { fillEll(c, -24 + i * 11, -47, 5, 2.4, '#d99a4a'); fillEll(c, -24 + i * 11, -48, 4, 1.4, '#e8b060'); } // a stack of waffles for show
  fillEll(c, 30, -46, 6, 3, '#f6f2ea'); rrect(c, 25, -52, 10, 7, 2); c.fillStyle = '#f6f2ea'; c.fill(); // and a cup of tea
}
function drawPofStall(c, t) { // Oma Tineke's: a big black pan with little round dimples
  for (const x of [-56, 56]) line(c, x, 2, x, -104, '#7a5232', 5); rrect(c, -62, -40, 124, 42, 3); c.fillStyle = '#e8d2b0'; c.fill(); line(c, -62, -26, 62, -26, '#c8a080', 2);
  for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#3f7ac8'; c.beginPath(); c.moveTo(-64 + i * 21.3, -104); c.lineTo(-42.7 + i * 21.3, -104); c.lineTo(-45 + i * 21.3, -90); c.quadraticCurveTo(-53 + i * 21.3, -84, -62 + i * 21.3, -90); c.closePath(); c.fill(); }
  rrect(c, -40, -126, 80, 22, 5); c.fillStyle = '#7a5232'; c.fill(); c.font = '700 11px ui-rounded, system-ui'; c.textAlign = 'center'; c.fillStyle = '#fff6df'; c.fillText('Poffertjes', 0, -111); c.textAlign = 'left';
  flame(c, -10, -40, pof.on ? 0.55 : 0.25, t, 4); flame(c, 12, -40, pof.on ? 0.5 : 0.22, t, 8); rrect(c, -36, -54, 72, 12, 3); c.fillStyle = '#2a2626'; c.fill();
  const col = !pof.on ? null : pof.t < 3 ? mix('#f4ecd0', '#ecd49a', pof.t / 3) : pof.t <= 4.6 ? '#e0a44a' : mix('#b8742e', '#5a3418', clamp((pof.t - 4.6) / 2.4, 0, 1));
  for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const x = -28 + i * 11, y = -51 + r * 5; fillEll(c, x, y, 4.4, 1.8, '#151212'); if (col) fillEll(c, x, y - 1, 4, 2.2, col); else if (pof.done > 0) { fillEll(c, x, y - 1.4, 4, 2.6, pof.q === 'golden' ? '#e8b060' : pof.q === 'pale' ? '#f0e2b8' : '#8a5428'); fillEll(c, x, y - 2.6, 2.6, 1, '#ffffff'); } }
  if (pof.on && pof.t > 3 && pof.t <= 4.6) { c.globalAlpha = 0.5 + Math.sin(t * 12) * 0.3; c.drawImage(glow('#ffd98a'), -50, -80, 100, 60); c.globalAlpha = 1; }
  fillEll(c, 44, -44, 10, 4, '#f6f2ea'); for (let i = 0; i < 5; i++) fillEll(c, 38 + i * 3, -47 - (i % 2), 3, 2, '#e8b060'); fillEll(c, 44, -49, 4, 1.4, '#ffffff'); // a plate, ready
}
function drawFold(c, t) { // drawn from FOLD.a: a little pen, and the flock inside
  const w = FOLD.b - FOLD.a; for (const f of FLOCK) { c.save(); c.translate(f.x - FOLD.a, gy(f.x) - gy(FOLD.a)); c.scale(f.dir * 0.78, 0.78); drawPolderSheep(c, t, f.ph, { fluffy: S.dutch.brush.day === S.day }); c.restore(); }
  const extra = Math.min(S.dutch.fold || 0, 4); for (let i = 0; i < extra; i++) { c.save(); c.translate(14 + i * 34, -6); c.scale(i % 2 ? 0.66 : -0.66, 0.66); drawPolderSheep(c, t, i * 3.1, {}); c.restore(); }
  for (const x of [0, w]) line(c, x, 2, x, -40, '#8a5a3a', 5); for (const y of [-34, -16]) { line(c, 0, y, w * 0.32, y, '#a87a4c', 4); line(c, w * 0.68, y, w, y, '#a87a4c', 4); }
  line(c, w * 0.32, -40, w * 0.32, 2, '#8a5a3a', 4); line(c, w * 0.68, -40, w * 0.68, 2, '#8a5a3a', 4); // the gap in the middle is the gate
}
function drawBeet(c, b) {
  fillEll(c, 0, -1, 16, 5, '#6a5038'); if (b.cd > 0) { line(c, 0, -2, 0, -8, '#6db24e', 2); return; }
  fillEll(c, 0, -5, 8, 6, '#e8d8c0'); for (const [x, a] of [[-6, -0.6], [0, 0], [6, 0.6]]) { c.save(); c.translate(x * 0.5, -8); c.rotate(a); fillEll(c, 0, -10, 4, 10, '#4f9e48'); line(c, 0, 0, 0, -16, '#c84a6a', 1.2); c.restore(); }
}
const SONGSHEETS = [{ id: 0, x: 58060 }, { id: 1, x: 59700, under: true }, { id: 2, x: MILLX + 60 }, { id: 3, x: 65900, under: true }, { id: 4, x: 68600, boat: true }];
const sheetY = q => (q.boat ? AMS.boatY - 16 : gy(q.x) - (q.under ? 22 : 18)) + Math.sin(G.t * 1.6 + q.id) * 3;
function drawSongSheet(c, x, y, ph) { c.save(); c.translate(x, y); c.rotate(Math.sin(ph * 0.9) * 0.15); rrect(c, -9, -12, 18, 22, 2); c.fillStyle = '#fbf6ea'; c.fill(); for (let i = 0; i < 3; i++) line(c, -6, -7 + i * 5, 6, -7 + i * 5, '#9a8a70', 0.8); fillEll(c, -2, -3, 2, 1.6, '#3a3330'); line(c, 0, -3, 0, -10, '#3a3330', 0.9); fillEll(c, 4, 2, 2, 1.6, '#3a3330'); line(c, 6, 2, 6, -5, '#3a3330', 0.9); c.restore(); }
function dutchLights(lights, L, R) {
  if (R < DUTCHX || L > AMSEND + 400) return; const add = (x, y, r, a, col, g) => { if (x > L - r && x < R + r) lights.push([x, y, r, a, col, g]); };
  add(LIGHT1, gy(LIGHT1) - 222, 140, 0.9, '#fff2b0', 0.5); if (S.flags.marklight) add(MARKLH, gy(MARKLH) - 186, 120, 0.9, '#fff2b0', 0.45);
  add(MILLX, gy(MILLX) - 138, 60, 0.85, '#ffc766', 0.3); for (const x of [MARKLH - 92, MARKLH - 40]) add(x, gy(x) - 43, 50, 0.85, '#ffc766', 0.3);
  add(POT, gy(POT) - 40, 110, 0.8, '#ffb35c', pot.n && pot.t > 0 ? 0.3 : 0.12); add(POFX, gy(POFX) - 40, 110, 0.8, '#ffb35c', pof.on ? 0.3 : 0.12);
  amsLights(lights, L, R);
}
function drawDutchFront(c, L, R) { // lighthouse beams sweeping over the dark water
  if (R < DUTCHX || L > AMSEND + 400) return; const n = smooth(0.3, 0.7, sky.night);
  if (n > 0) for (const [x, y, on] of [[LIGHT1, gy(LIGHT1) - 222, true], [MARKLH, gy(MARKLH) - 186, !!S.flags.marklight]]) { if (!on || x < L - 700 || x > R + 700) continue;
    const a = Math.sin(G.t * 0.6 + x) * 0.9, d = Math.cos(G.t * 0.6 + x) > 0 ? 1 : -1, len = 620; c.save(); c.globalAlpha = 0.16 * n * (0.6 + 0.4 * Math.abs(Math.cos(G.t * 0.6 + x))); c.fillStyle = '#fff4c0';
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + d * len, y - 40 + a * 60); c.lineTo(x + d * len, y + 30 + a * 60); c.closePath(); c.fill(); c.restore(); }
  drawAmsFront(c, L, R);
}
const DUTCHICONS = { // handed to the icon list once it exists (render.js loads later)
  flour(c, x, y, s) { c.fillStyle = '#efe6d2'; c.beginPath(); c.moveTo(x - 9 * s, y + 10 * s); c.lineTo(x - 7 * s, y - 6 * s); c.lineTo(x - 3 * s, y - 10 * s); c.lineTo(x + 3 * s, y - 10 * s); c.lineTo(x + 7 * s, y - 6 * s); c.lineTo(x + 9 * s, y + 10 * s); c.closePath(); c.fill(); line(c, x - 4 * s, y - 7 * s, x + 4 * s, y - 7 * s, '#b8a07a', 1.6 * s); fillEll(c, x, y + 2 * s, 3 * s, 3 * s, '#c8a060'); },
  beet(c, x, y, s) { fillEll(c, x, y + 3 * s, 7 * s, 8 * s, '#e8d8c0'); line(c, x, y + 10 * s, x + 1 * s, y + 14 * s, '#c8b8a0', 1.4 * s); for (const a of [-0.5, 0, 0.5]) { c.save(); c.translate(x, y - 4 * s); c.rotate(a); fillEll(c, 0, -6 * s, 3 * s, 6 * s, '#4f9e48'); c.restore(); } },
  stroop(c, x, y, s) { rrect(c, x - 7 * s, y - 6 * s, 14 * s, 16 * s, 3 * s); c.fillStyle = '#c87a2a'; c.fill(); rrect(c, x - 8 * s, y - 10 * s, 16 * s, 5 * s, 2 * s); c.fillStyle = '#e0453a'; c.fill(); fillEll(c, x - 2 * s, y, 2 * s, 4 * s, 'rgba(255,230,180,.6)'); },
  stroopwafel(c, x, y, s) { fillEll(c, x, y + 2 * s, 12 * s, 6 * s, '#c8843a'); fillEll(c, x, y, 12 * s, 6 * s, '#e0a050'); c.strokeStyle = 'rgba(150,90,30,.6)'; c.lineWidth = 0.9 * s; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(x + (i * 4 - 4) * s, y - 4 * s); c.lineTo(x + (i * 4 + 4) * s, y + 4 * s); c.stroke(); c.beginPath(); c.moveTo(x + (i * 4 + 4) * s, y - 4 * s); c.lineTo(x + (i * 4 - 4) * s, y + 4 * s); c.stroke(); } },
  poffertjes(c, x, y, s) { fillEll(c, x, y + 5 * s, 13 * s, 5 * s, '#f6f2ea'); for (const [dx, dy] of [[-6, 0], [0, -2], [6, 0], [-3, -5], [3, -5]]) fillEll(c, x + dx * s, y + dy * s, 4 * s, 3 * s, '#e8b060'); fillEll(c, x, y - 6 * s, 5 * s, 1.6 * s, '#ffffff'); fillEll(c, x + 2 * s, y - 3 * s, 3 * s, 1.4 * s, '#f8e8a0'); },
  wool(c, x, y, s) { c.fillStyle = '#f6f4ee'; for (const [dx, dy, r] of [[-5, 2, 6], [3, -2, 7], [6, 4, 5], [-1, 5, 5]]) { c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, TAU); c.fill(); } c.strokeStyle = 'rgba(180,170,150,.6)'; c.lineWidth = 1 * s; c.beginPath(); c.arc(x + 2 * s, y, 3 * s, 0, 4); c.stroke(); },
};
