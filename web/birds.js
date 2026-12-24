'use strict';
// The Duck and Hen Kingdom: the next mountain top over from the Cat Kingdom, across a rope bridge.
// Everybody here is crazy about four things: worms, fresh salad, cooked potato and oat flakes.
// Queen Henrietta rules from the Hen Palace, Clover grows the food, Dot keeps her ducklings in a box on the heater,
// and Sir Waddles looks after the pond and the oat field.

const BIRDZ = { id: 'birds', name: 'Duck and Hen Kingdom', a: 14800, b: 18400 };
const birdY = x => -2170 - 14 * Math.sin((x - BIRDZ.a) * 0.0021) - 6 * Math.sin(x * 0.0057 + 1);
const BRIDGE = { a: CATZ.b - 20, b: BIRDZ.a + 20 };
const bridgeY = x => { const u = clamp((x - BRIDGE.a) / (BRIDGE.b - BRIDGE.a), 0, 1); return lerp(catY(BRIDGE.a), birdY(BRIDGE.b), u) + Math.sin(Math.PI * u) * 34; };
const BIRDPLAT = { x: (BIRDZ.a + BIRDZ.b) / 2, y: -2170, w: BIRDZ.b - BIRDZ.a, type: 'birds', sky: true, hump: 0, k: 0 };
CATPLATS.push({ x: (BRIDGE.a + BRIDGE.b) / 2, y: -2190, w: BRIDGE.b - BRIDGE.a, type: 'bridge', sky: true, hump: 0, k: 0 }, BIRDPLAT);
const overBirds = (x, y) => x >= CATZ.b + 200 && x < BIRDZ.b + 800 && y < SKYLINE;
const atBirds = () => overBirds(otter.x, otter.y);
const birdsHere = () => smooth(BIRDZ.a - 1100, BIRDZ.a - 400, G.cam.x) * smooth(BIRDZ.b + 900, BIRDZ.b + 200, G.cam.x) * smooth(-1500, -1900, G.cam.y);
const birdHit = j => j.y < SKYLINE && j.x > BIRDZ.a && j.x < BIRDZ.b && j.y > birdY(j.x);
const BGARDEN = { worms: [15070, 15120, 15170, 15220], beds: [15320, 15400, 15480, 15560], spuds: [15730, 15790, 15850], kettle: 15950 };
const NURSERY = 16260, HENHALL = 16880, DUCKPOND = { a: 17200, b: 17540 }, DUCKPONDX = 17370, OATS = [17770, 17840, 17910], ROLLER = 18060, COOP = 18260;
const BARREL = 15268, BIRDLAMPS = [14935, 16090, 16570, 17170, 17700, 18160];
const BIRDIDS = ['clover', 'dot', 'henrietta', 'waddles'];
const FOODS = ['worm', 'salad', 'potato', 'flakes'], FOODNAME = { worm: 'a worm', salad: 'fresh salad', potato: 'a cooked potato', flakes: 'oat flakes' };
const crave = id => FOODS[(S.day + BIRDIDS.indexOf(id)) % 4]; // four birds, four foods: every day each one wants something else

const cluck = (p = 1, vol = 0.06) => { for (let i = 0; i < 3; i++) sound.tone((420 + i * 30) * p, 0.07, { type: 'square', vol: vol * 0.5, when: i * 0.11, slide: 0.8 }); };
const quack = (p = 1, vol = 0.06) => { for (let i = 0; i < 2; i++) sound.tone(330 * p, 0.14, { type: 'sawtooth', vol: vol * 0.45, when: i * 0.2, slide: 0.6 }); };
const crow = () => { [0, 0.18, 0.36, 0.6].forEach((w, i) => sound.tone([520, 660, 620, 780][i], i === 3 ? 0.6 : 0.16, { type: 'square', vol: 0.03, when: w, slide: i === 3 ? 0.7 : 1.05 })); };

// ================================ Who lives here
const BIRDCOL = {
  henrietta: { body: '#fbf4e8', wing: '#ece0cc', tail: '#d8c6a4', comb: '#e0453a', leg: '#f0a640' },
  clover: { body: '#b8743e', wing: '#9a5c2e', tail: '#6e3f22', comb: '#e0453a', leg: '#f0a640' },
  hen: { body: '#c98a4e', wing: '#b0723c', tail: '#7a4a28', comb: '#e0453a', leg: '#f0a640' },
  hen2: { body: '#f3ece0', wing: '#e2d6c2', tail: '#cbb894', comb: '#e0453a', leg: '#f0a640' },
  rooster: { body: '#c0562a', wing: '#9a3f1e', tail: '#2f5a3a', tail2: '#1f3e4a', comb: '#e0453a', leg: '#f0a640', rooster: 1 },
  dot: { body: '#a3825a', wing: '#8a6a44', head: '#8f7050', bill: '#e8a040', leg: '#f0a640', spec: '#3f6fc4' },
  waddles: { body: '#d9d2c4', wing: '#a89a86', head: '#2f7a4a', chest: '#8a5038', bill: '#e8c43a', leg: '#f0a640', spec: '#3f6fc4', ring: 1, curl: 1 },
  duck: { body: '#f6f2ea', wing: '#e6e0d4', head: '#f6f2ea', bill: '#f0a640', leg: '#f0a640' },
  duck2: { body: '#a3825a', wing: '#8a6a44', head: '#8f7050', bill: '#e8a040', leg: '#f0a640', spec: '#3f6fc4' },
};
Object.assign(FRIENDS, {
  clover: { name: 'Clover', kind: 'Hen', x: 15660, y: birdY(15630), r: 95, pitch: 1.35, col: '#b8743e', top: 70, birds: true, sky: true },
  dot: { name: 'Dot', kind: 'Duck', x: 16400, y: birdY(16400), r: 95, pitch: 1.2, col: '#9a7a52', top: 58, birds: true, sky: true },
  henrietta: { name: 'Henrietta', kind: 'Hen queen', x: HENHALL, y: birdY(HENHALL) - 32, r: 110, pitch: 0.95, col: '#f4ede0', top: 92, birds: true, sky: true },
  waddles: { name: 'Sir Waddles', kind: 'Duck knight', x: 17610, y: birdY(17610), r: 95, pitch: 0.8, col: '#2f7a4a', top: 66, birds: true, sky: true },
});
Object.assign(OUTFITS, { eggshell: 'Eggshell hat' }); Object.assign(GIVER, { eggshell: 'henrietta' });
Object.assign(RES, { worm: { name: 'worm', many: 'worms' }, salad: { name: 'fresh salad', many: 'fresh salad' }, spud: { name: 'raw potato', many: 'raw potatoes' }, potato: { name: 'cooked potato', many: 'cooked potatoes' }, oats: { name: 'oats', many: 'oats' }, flakes: { name: 'oat flakes', many: 'oat flakes' } });
Object.assign(SOAK, {
  clover: ['Oh! Am I a salad bed now?', 'Thank you, I was a little dusty.'], dot: ['Water rolls right off a duck, dear. Try again. No, do not.', 'Hee! Ducks love that.'],
  henrietta: ['How DARE you. Wet feathers on a queen!', 'Somebody fetch a towel. A royal one.'], waddles: ['Splendid! Again!', 'Ah, a fellow friend of water.'],
});
Object.assign(SMALLTALK, {
  clover: ['Salad likes water, potatoes like dirt, worms like both.', 'Do not tell the Queen, but I eat the worms that come up crooked.', 'The kettle has been on since my grandmother. I just keep adding potatoes.', 'If a chick follows you, that is normal. If ten follow you, you have oat flakes.'],
  dot: ['One, two, three, four, five. Good. Now again in a minute.', 'The heater ticks when it is happy. So do the ducklings, a little.', 'Ducklings are mostly fluff. And peeps. And more fluff.', 'When they are big, they will swim in Sir Waddles’ pond. Not yet. Not yet!'],
  henrietta: ['A queen must be up first. Before the rooster, even. He hates that.', 'The cats next door are very polite. They stare a lot, but politely.', 'An egg a day keeps the kingdom running.', 'Bow, if you like. You do not have to. But you could.'],
  waddles: ['A knight guards. I guard the pond. Mostly from leaves.', 'Hens scratch, ducks dabble. That is the difference. Also the hats.', 'I once saw a cat on the bridge. We stared at each other for an hour. Then we both had a nap.', 'Quack. Pardon me. Old habit.'],
});
SMALLTALK.bambi.push('Birds next door. I may not chase them. There is a treaty. I did not sign it.');
SMALLTALK.nemo.push('There are birds over the bridge! I am not allowed to chase them. I forget why. Treaty? Is that a kind of fish?');
QUESTS.purrcival.push({ title: 'Mend the rope bridge', need: { items: { wood: 6, reed: 6 } },
  ask: ['Zzz... oh, it is you. Did you see the bridge at the end of my kingdom? Or what is left of it?', 'Over there is the Duck and Hen Kingdom. Very loud. Very early. They crow before the sun is even awake.', 'We have a treaty: we do not chase them, and they do not laugh at our singing. Nemo sat on the bridge rope to see if it would hold him. It did not. Six driftwood and six reeds should fix it.'],
  done: ['A bridge again. How tiring. Go and say hello to Queen Henrietta from me.', 'Tell her I am napping. She will understand. She will not, but tell her anyway.'], reward: { shell: 8, flag: 'birdbridge', text: 'The rope bridge to the Duck and Hen Kingdom is mended' } });
Object.assign(QUESTS, {
  clover: [
    { title: 'Water the salad beds', need: { event: 'saladwater', n: 4 },
      ask: ['Oh! A visitor with whiskers. Are you a very long cat?', 'An otter. Lovely. I am Clover, and this is my garden. Everybody here is crazy about four things: worms, fresh salad, cooked potato and oat flakes. I grow nearly all of it.', 'The salad beds are thirsty and my watering can has a hole. You have a mouth full of water, I saw it. Give each of the four beds a good squirt. When your cheeks run dry, the rain barrel by the fence is full.'],
      done: ['Look at them drink! You are better than any watering can.', 'Pick the salad when it is big and round. The Queen eats nothing else before lunch.'], reward: { shell: 6, text: 'You may use Clover’s garden' } },
    { title: 'Dig up 4 worms', need: { event: 'worm', n: 4 },
      ask: ['Next job, and it is a wiggly one. Worms come up when the soil gets wet, the same as after rain.', 'Squirt the dark soil by the fence. When a worm pokes out, grab it before it changes its mind. Four, please. Dot always needs worms.'],
      done: ['Four worms! You did not even squeal. I squeal every time.', 'Here, for your trouble. And keep any worms you find. Up here they are worth more than shells.'], reward: { shell: 8, crystal: 2 } },
  ],
  dot: [
    { title: 'Warm up the duckling box', need: { items: { pebble: 6, crystal: 2 } },
      ask: ['Shh, shh. They are almost asleep. Well, they were.', 'I am Dot. My ducklings live in a box on the heater. They are still too small for the pond, and it is so cold up here in the sky.', 'But the heater went cold last night and they are shivering. Clover says six smooth pebbles and two crystals make it glow again. Something about the crystals humming.'],
      done: ['Listen. It is ticking. That means it is warming up.', 'Look at them! All five stopped shivering at once. Thank you, dear otter.'], reward: { shell: 8, flag: 'ducklingheat', text: 'The ducklings are warm again' } },
    { title: 'Bring back 3 runaway ducklings', need: { event: 'ducklingback', n: 3 },
      ask: ['Now that they are warm, they have energy. Too much energy.', 'One of them keeps climbing out of the box. Every time I count, it is four. Then five. Then four.', 'If you hear a peep where no peep should be, pick the little one up and bring it back. It can ride on your head. They love that.'],
      done: ['All five, all in the box. Let me count again. Yes. All five.', 'They have decided you are their uncle. I hope that is all right. Here, from all six of us.'], reward: { shell: 10, pearl: 1, text: 'The ducklings call you Uncle Hubert' } },
  ],
  henrietta: [
    { title: 'Fresh salad for the Queen', need: { items: { salad: 3 } },
      ask: ['Who goes there? Oh. An otter. How unexpected. And how wet.', 'I am Henrietta, Queen of the Duck and Hen Kingdom. The ducks would like me to say Queen of the Hen and Duck Kingdom. They are wrong.', 'Every morning a queen eats fresh salad. Clover grows it, but she is busy. Three heads, crisp and green, and you shall have my royal thanks.'],
      done: ['Crisp! Green! Exactly as a queen likes it.', 'My royal thanks, as promised. And some shells, because thanks are hard to spend.'], reward: { shell: 8 } },
    { title: 'A feast for the whole kingdom', need: { items: { worm: 2, salad: 2, potato: 2, flakes: 2 } },
      ask: ['It is decided. We shall have a feast, and you shall bring it.', 'All four things everybody here is crazy about: two worms, two fresh salads, two cooked potatoes and two handfuls of oat flakes.', 'Do not look at me like that. I am a queen. I decide things, and other people carry them.'],
      done: ['A feast! Everybody, the otter has brought a feast!', 'For this you shall have the highest honour of the kingdom: a real eggshell to wear. It is mine, from when I hatched. Do not drop it.'], reward: { shell: 15, pearl: 2, outfit: 'eggshell', flag: 'birdfeast', text: 'A feast in the Duck and Hen Kingdom' } },
  ],
  waddles: [
    { title: 'Roll oat flakes 3 times', need: { event: 'roll', n: 3 },
      ask: ['Ahem. Sir Waddles, keeper of the pond and the oat field. Knighted by the Queen herself, for services to bread crumbs.', 'Oat flakes do not grow on trees. They grow on oats, and the oats go through the roller. Turn the crank and out come flakes. Simple, if you have hands. I have wings.', 'Cut some oats in the field and roll them for me, three times. A knight should not have to beg. But I will.'],
      done: ['Flakes! Crunchy, golden, perfect. I shall eat them with great dignity.', 'For you, a reward fit for a squire.'], reward: { shell: 8, crystal: 2 } },
    { title: 'Cooked potato, still warm', need: { items: { potato: 3 } },
      ask: ['A confession. I, Sir Waddles, have a weakness.', 'Cooked potato. Soft. Warm. A little bit salty from the kettle. Dig some up in Clover’s garden and cook them in her kettle.', 'Three, if you please. Warm ones. Cold potato is a tragedy.'],
      done: ['Still warm! You ran here, did you not? I can tell.', 'Here, take this. And do not tell the Queen I ate three. Tell her two.'], reward: { shell: 10, pearl: 1 } },
  ],
});
{ const list = [
  { id: 'birdfav', text: 'Give a bird its favourite food', ev: 'birdfav', n: 1, r: 3, when: () => BIRDIDS.some(id => S.met[id]) },
  { id: 'peekducks', text: 'Say hello to the ducklings', ev: 'peek', n: 1, r: 2, when: () => !!S.flags.ducklingheat },
  { id: 'cookspud', text: 'Cook potatoes in Clover’s kettle', ev: 'cook', n: 1, r: 2, when: () => !!S.met.clover },
  { id: 'scatter', text: 'Scatter oat flakes for the chicks', ev: 'scatter', n: 1, r: 2, when: () => !!S.met.waddles },
]; TASKS.push(...list); for (const t of list) TASK[t.id] = t; }
MORE_HINTS.push(
  { id: 'birdbridge', text: 'The old rope bridge to the next mountain is broken. Maybe King Purrcival knows something about it.', when: () => atCats() && otter.x > 13900 && !S.flags.birdbridge, done: () => !!S.flags.birdbridge },
  { id: 'birdfill', text: 'Up here, the rain barrel in Clover’s garden and the duck pond fill your cheeks again.', when: () => atBirds() && otter.water < 0.3, done: () => !!S.flags.birdfill },
  { id: 'birdfood', text: 'Squirt the soil for worms, water the salad beds, dig potatoes for the kettle, and cut oats for the roller.', when: () => atBirds() && !!S.met.clover, done: () => FOODS.every(f => S.flags['got' + f]) },
  { id: 'crave', text: 'The little bubble over a bird shows what it is craving today. Its favourite food is worth the most shells.', when: () => atBirds() && FOODS.some(f => haveRes(f)), done: () => !!S.flags.gavefav },
  { id: 'duckling', text: 'A duckling climbed out of its box. Press E to pick it up, then bring it back to the heater.', when: () => runaway.on && !runaway.held && atBirds(), done: () => (S.birds.back || 0) > 0 },
);
function arriveAtBirds() { Object.assign(otter, { x: BIRDZ.a + 140, y: birdY(BIRDZ.a + 140), mode: 'land', face: 1, landedPlat: BIRDPLAT }); }

// ================================ What grows and cooks here
const bird = {
  worms: BGARDEN.worms.map(x => ({ x, up: 0, cd: 0, hits: 0, damp: 0 })), spuds: BGARDEN.spuds.map(x => ({ x, cd: 0 })), oats: OATS.map(x => ({ x, cd: 0 })),
  wet: [0, 0, 0, 0], kettle: { n: 0, t: 0 }, roll: 0, fill: 0, crow: 0, brr: 0, eat: {},
};
function wetSoil(w) { if (w.up > 0 || w.cd > 0) return; w.damp = 3; if (++w.hits > 24) { w.hits = 0; wormUp(w); } }
function wormUp(w) { w.up = 9; sound.play('pop', 1.3); burst('dust', w.x, birdY(w.x) - 4, 6, 40, 0.6, 4, '#7a5a3a'); if (Math.abs(otter.x - w.x) < 700) floatText(w.x, birdY(w.x) - 44, pick(['A worm!', 'Wiggle wiggle!', 'Hello, worm!'])); }
function grabWorm(w) { w.up = 0; w.cd = 10; give('worm', 1, w.x, birdY(w.x) - 40); sound.play('pickup', 1.1); S.flags.gotworm = true; bus.emit('worm'); UI.dirty = true; }
function waterBed(i) { const dry = bird.wet[i] <= 0; bird.wet[i] = 40; if (dry) { const x = BGARDEN.beds[i]; burst('drop', x, birdY(x) - 20, 6, 50, 0.6, 2.4, '#8fd0ea'); floatText(x, birdY(x) - 60, 'Glug glug'); bus.emit('saladwater'); } }
function pickSalad(i) { const x = BGARDEN.beds[i]; S.birds.beds[i] = 0; give('salad', 1, x, birdY(x) - 40); sound.play('pickup', 0.9); S.flags.gotsalad = true; bus.emit('salad'); UI.dirty = true; saveGame(); }
function digSpud(p) { p.cd = 40; give('spud', 1, p.x, birdY(p.x) - 40); sound.play('pop', 0.8); burst('dust', p.x, birdY(p.x) - 4, 8, 50, 0.7, 5, '#7a5a3a'); bus.emit('spud'); UI.dirty = true; }
function cookPotatoes() { const k = bird.kettle, n = Math.min(4, S.inv.spud || 0); if (!n) return; S.inv.spud -= n; k.n = n; k.t = 10; sound.play('splash'); floatText(BGARDEN.kettle, birdY(BGARDEN.kettle) - 90, 'In they go. Ten seconds, and no peeking.'); UI.dirty = true; }
function takePotatoes() { const k = bird.kettle; give('potato', k.n, BGARDEN.kettle, birdY(BGARDEN.kettle) - 70); k.n = 0; sound.play('pickup', 0.8); S.flags.gotpotato = true; bus.emit('cook'); UI.dirty = true; saveGame(); }
function cutOats(p) { p.cd = 35; give('oats', 2, p.x, birdY(p.x) - 60); sound.play('pickup', 1.2); burst('dust', p.x, birdY(p.x) - 30, 8, 50, 0.7, 4, '#e8c870'); bus.emit('oats'); UI.dirty = true; }
function rollFlakes() {
  if (G.locked || bird.roll > 0 || !(S.inv.oats > 0)) return; G.locked = true; bird.roll = 1.2; S.inv.oats--; creak(); Object.assign(otter, { vx: 0, face: 1 });
}
function flakesOut() { G.locked = false; give('flakes', 2, ROLLER, birdY(ROLLER) - 80); sound.play('pickup', 1); S.flags.gotflakes = true; bus.emit('roll'); UI.dirty = true; saveGame(); }
const FAVLINES = {
  worm: ['A WORM! My favourite! Today, anyway.', 'Wiggly and fresh. You know me so well.'], salad: ['Fresh salad! Crunch crunch crunch.', 'Green and crisp, just how I dreamed it.'],
  potato: ['Warm potato! I could cry. I will not. But I could.', 'Soft, warm, perfect. Exactly what I wanted.'], flakes: ['Oat flakes! How did you know?', 'Crunchy flakes! My favourite thing today.'],
};
const OKLINES = ['Ooh, thank you! Not what I was dreaming of, but delicious.', 'Mmm. Tomorrow you might guess right.', 'Lovely! Although today I was really hoping for something else.'];
function feedBird(id, food) {
  const p = friendPos(id), f = FRIENDS[id], fav = food === crave(id); S.inv[food]--; otter.joy = 2.2; bird.eat[id] = 2.2;
  (f.kind.includes('Duck') ? quack : cluck)(f.pitch); burst('heart', p.x, p.y - 40, fav ? 7 : 3, 60, 1.6, 8, '#e88d8d'); floatText(p.x, p.y - f.top - 24, pick(fav ? FAVLINES[food] : OKLINES));
  if (S.birds.fed[id] !== S.day) { S.birds.fed[id] = S.day; give('shell', fav ? 3 : 1, p.x, p.y - 60); }
  if (fav) { S.flags.gavefav = true; bus.emit('birdfav'); } bus.emit('birdfed', { id, food }); UI.dirty = true; saveGame();
}

// ================================ The ducklings, in their box on the heater. One of them is a climber.
const runaway = { on: false, held: false, x: 0, goal: 0, dir: 1, wait: 0, peep: 0, next: 30, walking: false };
const duckQuest = () => !!S.active.dot && (S.quests.dot || 0) === 1;
function peekBox() {
  const x = NURSERY - 8, y = birdY(NURSERY) - 120; sound.play('peep');
  if (!S.flags.ducklingheat) { floatText(x, y, 'Peep... brrr... peep.'); return; }
  setTimeout(() => sound.play('peep'), 180); burst('heart', x, y + 20, 5, 50, 1.4, 7, '#e88d8d'); otter.joy = 2.4; floatText(x, y - 10, pick(['Peep peep peep!', 'Five little faces look up at you.', 'One of them is asleep with its bill open.']));
  if (S.birds.peek !== S.day) { S.birds.peek = S.day; give('shell', 2, x, y); UI.toast('The ducklings peep hello', 'They found 2 shells under their blanket and want you to have them.', 'heart'); }
  bus.emit('peek'); UI.dirty = true;
}
function sprinkle() { S.inv.flakes--; peekBox(); for (let i = 0; i < 8; i++) part('dust', NURSERY - 8 + rand(-30, 30), birdY(NURSERY) - 120, rand(-10, 10), 40, 0.8, 3, '#e8cf8a'); bus.emit('ducklingfed'); }
function pickDuckling() { runaway.held = true; runaway.on = true; sound.play('peep'); otter.joy = 2; floatText(otter.x, otter.y - 110, 'Peep! It is sitting on your head now.'); UI.dirty = true; }
function duckBack() {
  const x = NURSERY - 8, y = birdY(NURSERY) - 120; Object.assign(runaway, { held: false, on: false, next: duckQuest() ? 12 : rand(240, 480) }); S.birds.back = (S.birds.back || 0) + 1;
  sound.play('peep'); burst('heart', x, y, 6, 60, 1.4, 7, '#e88d8d'); otter.joy = 2.5; const d = friendPos('dot'); floatText(d.x, d.y - 80, pick(['Five! Thank you, dear.', 'Back in the box, you little explorer.', 'There you are! Into the warm, quick.'])); quack(1.2);
  bus.emit('ducklingback'); UI.dirty = true; saveGame();
}
function updateRunaway(dt) {
  const r = runaway, o = otter;
  if (r.held) { if (!atBirds() || o.mode === 'swim' || o.mode === 'fly' || o.mode === 'ride') { Object.assign(r, { held: false, on: false, next: 20 }); } return; }
  if (!r.on) {
    if (!S.flags.ducklingheat || !atBirds() || sky.night > 0.5 || G.party) return; if ((r.next -= dt) > 0) return;
    let x = 0; for (let i = 0; i < 20; i++) { x = rand(BIRDZ.a + 140, BIRDZ.b - 140); if (Math.abs(x - NURSERY) > 450 && (x < DUCKPOND.a - 30 || x > DUCKPOND.b + 30)) break; }
    Object.assign(r, { on: true, x, goal: x, wait: 1, peep: 0.5 }); const d = friendPos('dot'); if (Math.abs(o.x - d.x) < 700) floatText(d.x, d.y - 80, 'One, two, three, four... oh no. Not again.');
    return;
  }
  if (sky.night > 0.6) { Object.assign(r, { on: false, next: rand(60, 120) }); return; } // home to bed by itself when it gets dark
  if ((r.wait -= dt) <= 0) { r.goal = clamp(r.x + rand(-160, 160), BIRDZ.a + 100, BIRDZ.b - 100); if (r.goal > DUCKPOND.a - 30 && r.goal < DUCKPOND.b + 30) r.goal = r.x < DUCKPONDX ? DUCKPOND.a - 40 : DUCKPOND.b + 40; r.wait = rand(3, 6); }
  const d = r.goal - r.x; r.walking = Math.abs(d) > 3; if (r.walking) { r.dir = Math.sign(d); r.x += r.dir * Math.min(Math.abs(d), 26 * dt); }
  if ((r.peep -= dt) < 0) { r.peep = rand(2.6, 4); if (Math.abs(o.x - r.x) < 900) { sound.play('peep'); floatText(r.x, birdY(r.x) - 34, 'Peep!'); } }
}

// ================================ Everybody else
const BIRDFOLK = [
  { x: 15020, k: 'chick', kind: 'peck', a: 14960, b: 15240, v: 30 }, { x: 15100, k: 'chick', kind: 'peck', a: 14980, b: 15250, v: 34 },
  { x: 15700, k: 'chick', kind: 'peck', a: 15700, b: 15880, v: 30 }, { x: 16520, k: 'hen', kind: 'peck', a: 16460, b: 16610, v: 22 },
  { x: 17120, k: 'hen2', kind: 'peck', a: 17060, b: 17170, v: 20 }, { x: 17300, k: 'duck', kind: 'swim', a: 17250, b: 17490, v: 16 },
  { x: 17440, k: 'duck2', kind: 'swim', a: 17260, b: 17490, v: 13 }, { x: HENHALL, k: 'rooster', kind: 'roof' },
  { x: 18000, k: 'chick', kind: 'peck', a: 17960, b: 18130, v: 30 }, { x: 18120, k: 'hen', kind: 'peck', a: 18080, b: 18190, v: 20 },
].map((f, i) => ({ ...f, i, dir: 1, wait: rand(0, 3), rush: 0, goal: f.x, walking: false }));
function scatter() {
  S.inv.flakes--; const o = otter; otter.joy = 2.4; cluck(1.1); floatText(o.x, o.y - 100, 'Here, chick chick chick!');
  for (let i = 0; i < 14; i++) part('dust', o.x + o.face * 30 + rand(-40, 40), o.y - 30, rand(-60, 60), rand(-40, 20), 1, 3, '#e8cf8a');
  for (const f of BIRDFOLK) if (f.kind === 'peck' && Math.abs(f.x - o.x) < 700) { f.rush = 7; f.goal = o.x + o.face * 30 + rand(-50, 50); }
  bus.emit('scatter'); UI.dirty = true;
}
function crowNow() { if (bird.crow > -6) return; bird.crow = 1.6; crow(); floatText(HENHALL, birdY(HENHALL) - 392, 'Cock-a-doodle-doo!'); }
bus.on('dawn', () => { if (birdsHere() > 0.3) { bird.crow = -10; crowNow(); } });

// ================================ E
function birdNear() {
  const o = otter; if (!atBirds() || o.mode !== 'land' || o.x < BIRDZ.a - 100) return null; const out = [], near = (x, r) => Math.abs(o.x - x) < r, r = runaway;
  if (r.held) return near(NURSERY - 8, 80) ? [-2, { key: 'duckback', label: 'Put the duckling back in the box', act: duckBack }] : null;
  if (r.on && near(r.x, 60)) out.push([-1, { key: 'duckpick', label: 'Pick up the duckling', act: pickDuckling }]);
  if (near(NURSERY - 8, 60)) { const fl = S.flags.ducklingheat && haveRes('flakes'); out.push([Math.abs(o.x - NURSERY + 8) * 0.5 + 1, fl ? { key: 'duckfeed', label: 'Sprinkle oat flakes into the box', act: sprinkle } : { key: 'peek', label: 'Peek into the duckling box', act: peekBox }]); }
  for (const id of BIRDIDS) {
    if (!S.met[id] || catNews(id) || S.birds.fed[id] === S.day) continue; const p = friendPos(id), d = hypot(p.x - o.x, (p.y - o.y) * 0.7); if (d > 95) continue;
    const fav = crave(id), food = haveRes(fav) ? fav : FOODS.find(f => haveRes(f)); if (food) out.push([d * 0.3, { key: 'bfeed' + id + food, label: `Give ${FRIENDS[id].name} ${FOODNAME[food]}`, act: () => feedBird(id, food) }]);
  }
  for (const w of bird.worms) if (w.up > 0 && near(w.x, 42)) out.push([Math.abs(o.x - w.x) * 0.4, { key: 'worm' + w.x, label: 'Grab the worm', act: () => grabWorm(w) }]);
  BGARDEN.beds.forEach((x, i) => { if (S.birds.beds[i] >= 1 && near(x, 36)) out.push([Math.abs(o.x - x) * 0.5, { key: 'salad' + i, label: 'Pick fresh salad', act: () => pickSalad(i) }]); });
  for (const p of bird.spuds) if (p.cd <= 0 && near(p.x, 28)) out.push([Math.abs(o.x - p.x) * 0.5, { key: 'spud' + p.x, label: 'Dig up a potato', act: () => digSpud(p) }]);
  { const k = bird.kettle; if (near(BGARDEN.kettle, 50)) { if (k.n && k.t <= 0) out.push([1, { key: 'take', label: 'Take out the cooked potatoes', act: takePotatoes }]); else if (!k.n && haveRes('spud')) out.push([2, { key: 'cook', label: 'Cook the potatoes', act: cookPotatoes }]); } }
  for (const p of bird.oats) if (p.cd <= 0 && near(p.x, 34)) out.push([Math.abs(o.x - p.x) * 0.5, { key: 'oats' + p.x, label: 'Cut the oats', act: () => cutOats(p) }]);
  if (near(ROLLER, 50) && haveRes('oats') && bird.roll <= 0 && !G.locked) out.push([2, { key: 'roll', label: 'Roll oat flakes', act: rollFlakes }]);
  if (!out.length && haveRes('flakes') && sky.night < 0.6 && BIRDFOLK.some(f => f.kind === 'peck' && Math.abs(f.x - o.x) < 600)) out.push([80, { key: 'scatter', label: 'Scatter oat flakes', act: scatter }]);
  return out.sort((a, b) => a[0] - b[0])[0] || null;
}
function birdTargets(add) {
  if (!atBirds()) return;
  for (const w of bird.worms) if (w.up <= 0 && w.cd <= 0) add(w.x, birdY(w.x) - 4, 26, () => wetSoil(w), false);
  BGARDEN.beds.forEach((x, i) => { if (S.birds.beds[i] < 1 && bird.wet[i] <= 3) add(x, birdY(x) - 16, 32, () => waterBed(i), false); });
}
const birdAims = up => (up || !atBirds() ? [] : [...bird.worms.filter(w => w.up <= 0 && w.cd <= 0).map(w => [w.x, birdY(w.x) - 4]), ...BGARDEN.beds.filter((x, i) => S.birds.beds[i] < 1 && bird.wet[i] <= 3).map(x => [x, birdY(x) - 16])]);

// ================================ Every moment
function updateBirds(dt) {
  if (!icon.worm) Object.assign(icon, BIRDICONS);
  if (G.title) return; const o = otter;
  for (const w of bird.worms) { w.cd -= dt; w.damp -= dt; if (w.up > 0 && (w.up -= dt) <= 0) { w.cd = 3; if (Math.abs(o.x - w.x) < 500) floatText(w.x, birdY(w.x) - 30, 'Too slow! It wiggled back down.'); } }
  for (const p of bird.spuds) p.cd -= dt; for (const p of bird.oats) p.cd -= dt;
  for (let i = 0; i < 4; i++) { bird.wet[i] -= dt; if (bird.wet[i] > 0 && S.birds.beds[i] < 1) { S.birds.beds[i] = Math.min(1, S.birds.beds[i] + dt / 24); if (S.birds.beds[i] >= 1 && atBirds()) burst('spark', BGARDEN.beds[i], birdY(BGARDEN.beds[i]) - 30, 8, 50, 0.8, 3, '#d8f0a0'); } }
  const k = bird.kettle; if (k.n && k.t > 0) { k.t -= dt; if (Math.random() < dt * 3) part('steam', BGARDEN.kettle + rand(-12, 12), birdY(BGARDEN.kettle) - 56, rand(-4, 4), -rand(16, 30), 1.6, rand(6, 11), '#ffffff'); if (k.t <= 0 && Math.abs(o.x - BGARDEN.kettle) < 900) { sound.play('chime'); floatText(BGARDEN.kettle, birdY(BGARDEN.kettle) - 90, 'The potatoes are done!'); } }
  if (bird.roll > 0 && (bird.roll -= dt) <= 0) flakesOut(); bird.crow -= dt; for (const id in bird.eat) bird.eat[id] -= dt;
  updateRunaway(dt);
  if (atBirds() && o.mode === 'land' && o.water < 1 && (Math.abs(o.x - BARREL) < 50 || (o.x > DUCKPOND.a && o.x < DUCKPOND.b))) { if (o.water < 0.6 && bird.fill < 0) { bird.fill = 3; floatText(o.x, o.y - 88, 'Cheeks full again'); sound.play('pickup', 1.2); S.flags.birdfill = true; } o.water = Math.min(1, o.water + dt * 2); }
  bird.fill -= dt;
  if (!overBirds(G.cam.x, G.cam.y)) return;
  if (atBirds() && o.mode !== 'ride' && o.mode !== 'fly') { const b = BIRDZ.b - 60; if (o.x > b) { o.x = b; o.vx = 0; } } // the fence at the far end
  if (G.raining && atBirds() && Math.random() < dt * 0.1) { const w = pick(bird.worms.filter(w => w.up <= 0 && w.cd <= 0)); if (w) wormUp(w); } // worms love rain
  for (const f of BIRDFOLK) {
    if (f.kind === 'roof') continue;
    if (f.rush > 0) { f.rush -= dt; const d = f.goal - f.x; f.walking = Math.abs(d) > 6; if (f.walking) { f.dir = Math.sign(d); f.x += f.dir * Math.min(Math.abs(d), 120 * dt); } continue; }
    if ((f.wait -= dt) > 0) { f.walking = false; continue; }
    f.walking = true; f.x += f.dir * f.v * dt; if (f.x > f.b || f.x < f.a || Math.random() < dt * 0.15) { f.x = clamp(f.x, f.a, f.b); f.dir *= -1; f.wait = rand(1.2, 4); }
  }
  if (S.met.dot && !S.flags.ducklingheat && Math.abs(o.x - NURSERY) < 320 && (bird.brr -= dt) < 0) { bird.brr = rand(5, 8); sound.play('peep'); floatText(NURSERY - 8, birdY(NURSERY) - 140, pick(['Peep... brrr...', 'Peep peep. (Cold.)', 'Brrr-eep.'])); }
  if (sky.night > 0.6 && Math.abs(o.x - NURSERY) < 900 && Math.random() < dt * 0.5) part('zzz', NURSERY - 8, birdY(NURSERY) - 122, 6, -18, 2.4, 10, '#fff6df');
  if (sky.night > 0.6 && Math.abs(o.x - COOP) < 900 && Math.random() < dt * 0.5) part('zzz', COOP - 18, birdY(COOP) - 70, 6, -18, 2.4, 10, '#fff6df');
  if (sky.night < 0.3 && Math.random() < dt / 80) crowNow();
}

// ================================ Pictures: the birds
function drawHen(c, t, k, o = {}) { // feet on 0,0, looking right
  const sit = !!o.sit, pk = o.peck || 0, w = o.walk, closed = o.blink || o.sleep || o.happy; c.lineCap = c.lineJoin = 'round';
  if (!sit) for (const d of [-1, 1]) { const s = w === undefined ? 0 : Math.sin(w + (d > 0 ? 0 : Math.PI)) * 5; line(c, d * 4, -15, d * 4 + s, -1, k.leg, 2.6); for (const a of [-0.5, 0.1, 0.6]) line(c, d * 4 + s, -1, d * 4 + s + Math.cos(a) * 6, -2 + Math.sin(a) * 2, k.leg, 1.8); }
  c.save(); c.translate(0, sit ? 12 : Math.sin(t * 2.2) * 0.8);
  c.fillStyle = k.tail; blob(c, [[-12, -20], [-26, -46], [-22, -42], [-32, -38], [-24, -32], [-29, -25], [-14, -14]]); c.fill();
  if (k.rooster) { c.lineWidth = 5; for (const [dx, dy, col] of [[-42, -58, k.tail], [-48, -44, k.tail2], [-44, -32, k.tail]]) { c.strokeStyle = col; c.beginPath(); c.moveTo(-14, -26); c.quadraticCurveTo(-30, dy - 10, dx, dy + 18); c.stroke(); } }
  fillEll(c, -2, -25, 21, 15.5, k.body);
  const hx = 12 + pk * 8, hy = -43 + pk * 24;
  c.strokeStyle = k.body; c.lineWidth = 15; c.beginPath(); c.moveTo(6, -30); c.lineTo(hx - 2, hy + 4); c.stroke();
  fillEll(c, -5, -24, 13, 8.5, k.wing, -0.15 + (o.flap ? Math.sin(t * 18) * 0.4 : 0)); c.strokeStyle = css(k.tail, 0.5); c.lineWidth = 1.3; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(-9 + i * 5, -22, 6, 0.3, 1.6); c.stroke(); }
  fillEll(c, hx, hy, 9.5, 9.5, k.body);
  for (const [dx, dy, r] of [[-4, -9, 3.6], [0, -11, 4], [4, -9, 3.6]]) fillEll(c, hx + dx, hy + dy, r, r, k.comb);
  fillEll(c, hx + 6, hy + 7, 2.4, 3.6, k.comb);
  const op = o.talk > 0 && Math.sin(t * 22) > 0 ? 2.4 : 0; c.fillStyle = k.leg;
  c.beginPath(); c.moveTo(hx + 7, hy - 2); c.lineTo(hx + 15, hy + 1 - op * 0.3); c.lineTo(hx + 7, hy + 2); c.fill(); if (op) { c.beginPath(); c.moveTo(hx + 7, hy + 2); c.lineTo(hx + 13, hy + 3 + op); c.lineTo(hx + 7, hy + 4); c.fill(); }
  if (closed) { c.strokeStyle = '#2a211c'; c.lineWidth = 1.4; c.beginPath(); if (o.happy && !o.sleep) c.arc(hx + 3, hy - 1, 2.2, Math.PI + 0.3, -0.3); else c.arc(hx + 3, hy - 3, 2.2, 0.3, Math.PI - 0.3); c.stroke(); } else { fillEll(c, hx + 3, hy - 2, 1.9, 2.1, '#2a211c'); fillEll(c, hx + 3.6, hy - 2.8, 0.7, 0.7, '#fff'); }
  if (o.crown) { c.fillStyle = '#f2c24e'; c.beginPath(); c.moveTo(hx - 8, hy - 11); c.lineTo(hx - 8, hy - 22); c.lineTo(hx - 4, hy - 16); c.lineTo(hx, hy - 24); c.lineTo(hx + 4, hy - 16); c.lineTo(hx + 8, hy - 22); c.lineTo(hx + 8, hy - 11); c.closePath(); c.fill(); fillEll(c, hx, hy - 14, 1.8, 1.8, '#e0453a'); }
  if (o.hat) { fillEll(c, hx - 1, hy - 10, 15, 3.6, '#e8c878'); rrect(c, hx - 8, hy - 20, 14, 11, 5); c.fillStyle = '#e8c878'; c.fill(); line(c, hx - 8, hy - 12, hx + 6, hy - 12, '#c85a6a', 2.4); }
  c.restore();
}
function drawChick(c, t, o = {}) { // feet on 0,0, looking right
  c.lineCap = 'round'; for (const d of [-1, 1]) line(c, d * 2.4, -5, d * 2.4 + (o.walk !== undefined ? Math.sin(o.walk + (d > 0 ? 0 : Math.PI)) * 2.4 : 0), 0, '#f0a640', 1.6);
  c.save(); c.rotate((o.peck || 0) * 0.5); fillEll(c, 0, -10, 8, 7, '#f8d84a'); fillEll(c, -2, -10, 4, 3, '#efc838'); fillEll(c, 5, -16, 5.4, 5.2, '#f8d84a');
  c.fillStyle = '#f0a640'; c.beginPath(); c.moveTo(9.5, -17); c.lineTo(13.5, -15.5); c.lineTo(9.5, -14); c.fill(); fillEll(c, 7, -17, 1, 1.1, '#2a211c'); c.restore();
}
function drawDuck(c, t, k, o = {}) { // feet on 0,0 (the water line when swimming), looking right
  const sw = !!o.swim, closed = o.blink || o.sleep || o.happy; c.lineCap = c.lineJoin = 'round';
  if (!sw) for (const d of [-1, 1]) { const s = o.walk === undefined ? 0 : Math.sin(o.walk + (d > 0 ? 0 : Math.PI)) * 5; line(c, d * 4, -10, d * 4 + s, -1, k.leg, 3); c.fillStyle = k.leg; c.beginPath(); c.moveTo(d * 4 + s - 3, 0); c.lineTo(d * 4 + s + 8, 0); c.lineTo(d * 4 + s + 2, -4); c.closePath(); c.fill(); }
  c.save(); c.translate(0, (sw ? 9 : 0) + Math.sin(t * 2) * (sw ? 1.4 : 0.6));
  c.fillStyle = k.body; c.beginPath(); c.moveTo(-14, -26); c.lineTo(-31, -31); c.lineTo(-19, -12); c.closePath(); c.fill();
  if (k.curl) { c.strokeStyle = '#2a2a2a'; c.lineWidth = 2; c.beginPath(); c.arc(-27, -34, 3, 0.5, 4); c.stroke(); }
  fillEll(c, -3, -18, 22, 11.5, k.body); if (k.chest) fillEll(c, 11, -20, 9, 9, k.chest);
  fillEll(c, -6, -20, 14, 7, k.wing, -0.08); if (k.spec) fillEll(c, -11, -19, 5, 2.2, k.spec, -0.08);
  const tuck = o.sleep && sw, hx = tuck ? 2 : 13, hy = tuck ? -27 : -36;
  if (!tuck) { c.strokeStyle = k.head; c.lineWidth = 9; c.beginPath(); c.moveTo(8, -22); c.lineTo(hx - 1, hy + 4); c.stroke(); if (k.ring) line(c, 6, -25, 12, -27, '#ffffff', 2.4); }
  fillEll(c, hx, hy, 8.6, 8.4, k.head);
  if (!tuck) { const op = o.talk > 0 && Math.sin(t * 20) > 0 ? 2.2 : 0; fillEll(c, hx + 11, hy + 2, 7.5, 2.8, k.bill); if (op) fillEll(c, hx + 10, hy + 5 + op * 0.4, 6.4, 1.8, k.bill); fillEll(c, hx + 13, hy + 0.8, 0.9, 0.6, 'rgba(0,0,0,.4)'); }
  if (closed) { c.strokeStyle = '#2a211c'; c.lineWidth = 1.4; c.beginPath(); if (o.happy && !o.sleep) c.arc(hx + 3, hy - 1, 2.2, Math.PI + 0.3, -0.3); else c.arc(hx + 3, hy - 3, 2.2, 0.3, Math.PI - 0.3); c.stroke(); } else { fillEll(c, hx + 3, hy - 2, 1.8, 2, '#2a211c'); fillEll(c, hx + 3.6, hy - 2.7, 0.7, 0.7, '#fff'); }
  if (o.monocle && !tuck) { c.strokeStyle = '#d9a75e'; c.lineWidth = 1.4; ell(c, hx + 3, hy - 2, 4, 4); c.stroke(); line(c, hx + 3, hy + 2, hx + 1, hy + 12, '#d9a75e', 0.8); }
  if (o.tophat && !tuck) { rrect(c, hx - 7, hy - 21, 13, 13, 2); c.fillStyle = '#2f2a30'; c.fill(); fillEll(c, hx - 0.5, hy - 8, 10, 2.6, '#2f2a30'); line(c, hx - 7, hy - 12, hx + 6, hy - 12, '#c8473a', 2.2); }
  if (o.kerchief && !tuck) { fillEll(c, hx - 1, hy - 5, 9.4, 5.4, o.kerchief); fillEll(c, hx - 9, hy - 1, 2.6, 2.6, o.kerchief); for (const [dx, dy] of [[-4, -6], [2, -8]]) fillEll(c, hx + dx, hy + dy, 1, 1, '#fff'); }
  c.restore();
}
function duckHead(c, x, y, o = {}) { fillEll(c, x, y, 5.6, 5.4, '#f8d84a'); fillEll(c, x + 6, y + 1, 4, 1.9, '#f0a640'); if (o.sleep) line(c, x + 1, y - 1, x + 3.6, y - 1, '#2a211c', 1.2); else fillEll(c, x + 2, y - 1.4, 1.1, 1.2, '#2a211c'); fillEll(c, x - 1, y - 5.4, 1.4, 2, '#f8d84a'); }
function drawBabyDuck(c, t, o = {}) { // feet on 0,0, looking right
  c.lineCap = 'round'; for (const d of [-1, 1]) line(c, d * 2.4, -4, d * 2.4 + (o.walk !== undefined ? Math.sin(o.walk + (d > 0 ? 0 : Math.PI)) * 2.4 : 0), 0, '#f0a640', 1.8);
  fillEll(c, -1, -9, 8.4, 6.6, '#f8d84a'); fillEll(c, -3, -9, 4.4, 3, '#efc838'); fillEll(c, -8, -12, 2.6, 2, '#f8d84a', -0.6); duckHead(c, 5, -16, o);
}
function drawBirdFriend(c, id, t, talk) {
  const k = BIRDCOL[id], happy = bird.eat[id] > 0, o = { talk, blink: Math.sin(t * 0.9 + id.length * 1.7) > 0.985, happy, sleep: asleep(id), peck: happy ? Math.max(0, Math.sin(t * 9)) ** 2 : 0 };
  if (id === 'henrietta') { c.scale(1.25, 1.25); return drawHen(c, t, k, { ...o, sit: true, crown: true, peck: 0 }); }
  if (id === 'clover') { c.scale(0.95, 0.95); return drawHen(c, t, k, { ...o, hat: true }); }
  if (id === 'dot') { c.scale(1.05, 1.05); return drawDuck(c, t, k, { ...o, kerchief: '#e86a7a' }); }
  if (id === 'waddles') { c.scale(1.12, 1.12); return drawDuck(c, t, k, { ...o, monocle: true, tophat: true }); }
}
function drawBirdFolk(c, f) {
  const t = G.t + f.i * 2.3, night = sky.night > 0.6, k = BIRDCOL[f.k];
  if (f.kind === 'roof') { c.translate(0, -318); c.scale(0.95, 0.95); return drawHen(c, t, k, { sleep: night, flap: bird.crow > 0, talk: bird.crow }); }
  if (night && f.kind === 'peck') return; // asleep in the coop
  c.scale(f.dir, 1);
  if (f.kind === 'swim') { c.translate(0, 5); return drawDuck(c, t, k, { swim: true, sleep: night }); }
  const pk = f.walking ? 0 : Math.max(0, Math.sin(t * 5)) ** 3;
  if (f.k === 'chick') return drawChick(c, t, { peck: pk, walk: f.walking ? f.x * 0.3 : undefined });
  c.scale(0.86, 0.86); drawHen(c, t, k, { peck: pk, walk: f.walking ? f.x * 0.18 : undefined });
}
function drawEggHat(c) { // in head space, like all hats: the top half of the shell Henrietta hatched from
  c.fillStyle = '#fbf6ec'; c.beginPath(); c.moveTo(-11, -10); for (let i = 1; i <= 6; i++) c.lineTo(-11 + i * 22 / 6, -10 - (i % 2 ? 4 : 0)); c.bezierCurveTo(12, -24, 7, -31, 0, -31); c.bezierCurveTo(-7, -31, -12, -24, -11, -10); c.closePath(); c.fill();
  c.strokeStyle = '#e2d6bf'; c.lineWidth = 1.2; c.stroke(); fillEll(c, -4, -24, 2.6, 4, 'rgba(255,255,255,.8)', 0.4); fillEll(c, 4, -18, 1.6, 1.6, '#efe0c4');
}
function drawRider(c, t, o) { // a runaway duckling, riding home on Hubert's head
  if (o !== otter || !runaway.held) return; c.save(); c.translate(-1, (S.outfit === 'eggshell' ? -28 : -11) - Math.abs(Math.sin(t * 5)) * 1.5); drawBabyDuck(c, t); c.restore();
}

// ================================ Pictures: the kingdom
function atBird(c, L, R, x, w, fn) { if (x + w < L || x - w > R) return; c.save(); c.translate(x, birdY(x) + 3); c.lineCap = c.lineJoin = 'round'; fn(c); c.restore(); }
function drawBirds(c, L, R, T, B) {
  drawBridge(c, L, R);
  if (R < BIRDZ.a - 700 || L > BIRDZ.b + 700) return; const near = birdsHere(); if (near < 0.02) return;
  if (!icon.worm) Object.assign(icon, BIRDICONS);
  const edge = smooth(BIRDZ.a - 600, BIRDZ.a + 200, G.cam.x) * smooth(BIRDZ.b + 600, BIRDZ.b - 200, G.cam.x);
  for (const [par, y, col, amp, seed] of [[0.55, -2240, '#b7c98c', 100, 4], [0.32, -2210, '#cddca4', 60, 9]]) { // fields and hills far away
    const off = G.cam.x * par, fade = c.createLinearGradient(0, y - amp, 0, y + 170); fade.addColorStop(0, col); fade.addColorStop(0.5, col); fade.addColorStop(1, css(col, 0)); c.fillStyle = fade; c.globalAlpha = near * edge;
    c.beginPath(); c.moveTo(L, y + 170); for (let x = L; x <= R + 20; x += 20) { const u = x - off; c.lineTo(x, y - (0.55 + 0.45 * Math.sin(u * 0.0027 + seed)) * amp - Math.sin(u * 0.009 + seed) * amp * 0.1); } c.lineTo(R + 20, y + 170); c.closePath(); c.fill();
  }
  c.globalAlpha = 1;
  const a = Math.max(BIRDZ.a, L - 20), b = Math.min(BIRDZ.b, R + 20);
  if (a < b) { // the mountain top
    const g = c.createLinearGradient(0, -2200, 0, -1610); for (const [s, col] of [[0, '#9ed46a'], [0.05, '#86c35c'], [0.1, '#70a852'], [0.16, '#b0987a'], [0.45, '#a8938e'], [0.8, '#9296b4'], [1, 'rgba(146,150,180,0)']]) g.addColorStop(s, col); c.fillStyle = g; c.beginPath();
    if (a === BIRDZ.a) { c.moveTo(a - 150, -1610); c.lineTo(a - 90, -1910); c.lineTo(a - 34, -2090); c.quadraticCurveTo(a - 24, birdY(a) - 2, a, birdY(a)); } else c.moveTo(a, -1610);
    for (let x = a; x < b; x += 12) c.lineTo(x, birdY(x)); c.lineTo(b, birdY(b));
    if (b === BIRDZ.b) { c.quadraticCurveTo(b + 24, birdY(b) - 2, b + 34, -2090); c.lineTo(b + 90, -1910); c.lineTo(b + 150, -1610); } else c.lineTo(b, -1610); c.closePath(); c.fill();
    c.strokeStyle = '#b4e486'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); for (let x = a; x <= b; x += 12) c.lineTo(x, birdY(x) + 2); c.stroke();
    for (let i = Math.floor(a / 60); i < b / 60; i++) { const x = i * 60 + hash(i + 7) * 40; if (x > a && x < b) fillEll(c, x, birdY(x) + 34 + hash(i + 2) * 80, 10 + hash(i + 4) * 16, 3.4, 'rgba(110,90,80,.16)'); }
  }
  drawFence(c, L, R, 15040, 15600);
  atBird(c, L, R, BIRDZ.a + 40, 80, drawBirdGate); atBird(c, L, R, BIRDZ.b - 30, 50, drawBirdWall); atBird(c, L, R, 14995, 40, drawGardenSign); atBird(c, L, R, BARREL, 30, drawRainBarrel);
  for (const w of bird.worms) atBird(c, L, R, w.x, 30, c => drawWormSpot(c, w));
  BGARDEN.beds.forEach((x, i) => atBird(c, L, R, x, 40, c => drawBed(c, i)));
  for (const p of bird.spuds) atBird(c, L, R, p.x, 30, c => drawSpud(c, p));
  atBird(c, L, R, BGARDEN.kettle, 50, c => drawSpudKettle(c, G.t)); atBird(c, L, R, NURSERY, 130, c => drawNursery(c, G.t));
  atBird(c, L, R, HENHALL, 260, drawHenPalace); atBird(c, L, R, HENHALL, 40, drawNestThrone); atBird(c, L, R, DUCKPONDX, 200, c => drawPond(c, G.t));
  for (const p of bird.oats) atBird(c, L, R, p.x, 40, c => drawOats(c, p, G.t));
  atBird(c, L, R, ROLLER, 70, c => drawRoller(c, G.t)); atBird(c, L, R, COOP, 90, c => drawCoop(c, G.t)); for (const x of BIRDLAMPS) atBird(c, L, R, x, 30, drawLamp);
  if (a < b) for (let i = Math.floor(a / 38); i < b / 38; i++) { const x = i * 38 + hash(i + 31) * 24, y = birdY(x) + 3; if (x < a || x > b || (x > DUCKPOND.a - 20 && x < DUCKPOND.b + 20)) continue; for (const d of [-3, 0, 3]) line(c, x + d, y, x + d * 1.8, y - 7 - hash(i + d + 20) * 5, '#6fae52', 1.8); if (hash(i + 3) > 0.75) fillEll(c, x + 5, y - 8, 2.4, 2.4, ['#ffd25e', '#ffffff', '#f59ac0', '#b98cff'][i % 4]); }
  for (const f of BIRDFOLK) atBird(c, L, R, f.x, 60, c => drawBirdFolk(c, f));
  if (runaway.on && !runaway.held) atBird(c, L, R, runaway.x, 20, c => { c.scale(runaway.dir, 1); drawBabyDuck(c, G.t, { walk: runaway.walking ? runaway.x * 0.4 : undefined }); });
  for (const id of BIRDIDS) { // what each bird is craving today
    if (!S.met[id] || catNews(id) || S.birds.fed[id] === S.day || asleep(id)) continue; const p = friendPos(id), x = p.x + 34, y = p.y - FRIENDS[id].top - 4 + Math.sin(G.t * 2 + id.length) * 3; if (x < L - 40 || x > R + 40) continue;
    c.fillStyle = 'rgba(255,250,240,.95)'; fillEll(c, x, y, 17, 15, c.fillStyle); c.beginPath(); c.moveTo(x - 8, y + 10); c.lineTo(x - 15, y + 21); c.lineTo(x - 1, y + 13); c.fill(); icon[crave(id)](c, x, y, 0.72);
  }
}
function drawBridge(c, L, R) {
  if (R < BRIDGE.a - 60 || L > BRIDGE.b + 60 || G.cam.y > -1400) return;
  const ok = !!S.flags.birdbridge, a = BRIDGE.a + 14, b = BRIDGE.b - 14, rail = x => bridgeY(x) - 58 + Math.sin(Math.PI * clamp((x - a) / (b - a), 0, 1)) * 8; c.lineCap = 'round';
  for (const x of ok ? [a, b] : [b]) { const y = (x === a ? catY(x) : birdY(x)) + 4; line(c, x, y, x, y - 92, '#7a5444', 8); fillEll(c, x, y - 94, 6, 6, '#5a3f36'); }
  if (ok) {
    c.strokeStyle = '#b08a5a'; c.lineWidth = 2.6; c.beginPath(); for (let x = a; x <= b; x += 8) c.lineTo(x, rail(x)); c.stroke();
    for (let x = a + 26; x < b - 10; x += 34) line(c, x, rail(x), x, bridgeY(x) - 2, 'rgba(176,138,90,.85)', 1.6);
    for (let x = a; x <= b; x += 13) { const y = bridgeY(x); rrect(c, x - 5.5, y - 2, 11, 7, 2); c.fillStyle = Math.floor(x / 13) % 2 ? '#b98a5a' : '#a87a4c'; c.fill(); }
    c.strokeStyle = '#b08a5a'; c.lineWidth = 2.6; c.beginPath(); for (let x = a; x <= b; x += 8) c.lineTo(x, bridgeY(x) + 4); c.stroke();
  } else {
    for (const [x0, d] of [[a, 1], [b, -1]]) {
      for (let i = 0; i < 5; i++) { const x = x0 + d * (8 + i * 13); c.save(); c.translate(x, bridgeY(x0 + d * 8) + i * i * 2.6); c.rotate(d * i * 0.14); rrect(c, -5.5, -2, 11, 7, 2); c.fillStyle = i % 2 ? '#b98a5a' : '#a87a4c'; c.fill(); c.restore(); }
      const y0 = (d > 0 ? catY(x0) - 70 : birdY(x0) - 88), sw = Math.sin(G.t * 1.2 + d) * 6; c.strokeStyle = '#b08a5a'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 + d * 34, y0 + 60, x0 + d * 16 + sw, y0 + 150); c.stroke();
    }
  }
}
function drawCatGate(c) { // where the end wall of the Cat Kingdom was: two pillars and an arch
  for (const x of [-40, 22]) stones(c, x, -150, 18, 154, x + 9);
  c.strokeStyle = STONECOL.st; c.lineWidth = 12; c.beginPath(); c.arc(0, -150, 31, Math.PI, 0); c.stroke(); pennant(c, 0, -181, '#f2c24e');
}
function drawBirdGate(c) {
  for (const d of [-1, 1]) { line(c, d * 46, 2, d * 46, -120, '#8a5a3a', 8); fillEll(c, d * 46, -122, 6, 6, '#6a4a32'); }
  rrect(c, -70, -134, 140, 26, 6); c.fillStyle = '#c8473a'; c.fill(); c.font = '700 11px ui-rounded, system-ui'; c.textAlign = 'center'; c.fillStyle = '#fff6df'; c.fillText('Duck and Hen Kingdom', 0, -117); c.textAlign = 'left';
  fillEll(c, 0, -146, 8, 10, '#fff6df'); fillEll(c, 0, -146, 5, 6.4, '#f2c24e'); bunting(c, -46, -104, 46, -104, 7, 10);
}
function drawBirdWall(c) { for (let i = -3; i <= 3; i++) { rrect(c, i * 11 - 5, -140 + Math.abs(i) * 3, 10, 142 - Math.abs(i) * 3, 4); c.fillStyle = i % 2 ? '#c9a06a' : '#b98a5a'; c.fill(); } line(c, -38, -100, 38, -100, '#8a5a3a', 5); line(c, -38, -40, 38, -40, '#8a5a3a', 5); pennant(c, 0, -140, '#e0453a'); }
function drawFence(c, L, R, x0, x1) { // little white pickets around the garden, each on the ground where it stands
  if (x1 < L || x0 > R) return; c.fillStyle = '#f1e6d0';
  for (let x = x0; x <= x1; x += 18) { const y = birdY(x) + 3; c.beginPath(); c.moveTo(x - 4, y); c.lineTo(x - 4, y - 30); c.lineTo(x, y - 36); c.lineTo(x + 4, y - 30); c.lineTo(x + 4, y); c.fill(); }
  for (const h of [24, 10]) { c.strokeStyle = '#e2d4b8'; c.lineWidth = 4; c.beginPath(); for (let x = x0 - 4; x <= x1 + 4; x += 18) c.lineTo(x, birdY(x) + 3 - h); c.stroke(); }
}
function drawGardenSign(c) { line(c, 0, 2, 0, -54, '#8a5a3a', 4); rrect(c, -38, -72, 76, 22, 5); c.fillStyle = '#8a5a3a'; c.fill(); c.font = '700 10px ui-rounded, system-ui'; c.textAlign = 'center'; c.fillStyle = '#fff6df'; c.fillText('Clover’s Garden', 0, -57); c.textAlign = 'left'; }
function drawRainBarrel(c) { // Clover's rain barrel, always full: it is a sky kingdom, the clouds are right there
  rrect(c, -20, -50, 40, 52, 8); c.fillStyle = '#9a6a40'; c.fill(); for (let x = -12; x <= 12; x += 8) line(c, x, -48, x, 0, 'rgba(90,55,30,.35)', 2);
  for (const y of [-40, -10]) line(c, -21, y, 21, y, '#5a5550', 3.4); fillEll(c, 0, -50, 19, 5, '#7a5232'); fillEll(c, 0, -50, 15, 3.4, '#6bb6c8'); fillEll(c, -5, -51, 4, 1, 'rgba(255,255,255,.6)');
  line(c, 16, -30, 24, -30, '#8a8a90', 3); if (Math.sin(G.t * 1.3) > 0.6) fillEll(c, 25, -26 + ((G.t * 40) % 20), 1.6, 2.4, '#8fd0ea');
}
function drawWormSpot(c, w) {
  fillEll(c, 0, -1, 24, 7, w.damp > 0 ? '#4e3524' : '#6a4a32'); for (let i = 0; i < 5; i++) fillEll(c, -16 + i * 8, -4 - hash(w.x + i) * 3, 2.4, 1.8, '#86664a');
  if (w.up > 0) { const u = Math.min(1, (9 - w.up) * 3, w.up * 2), t = G.t * 6, hx = Math.sin(t + 1.5) * 4; c.strokeStyle = '#e8949c'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, -1); c.quadraticCurveTo(Math.sin(t) * 6, -8 * u, hx, -16 * u); c.stroke(); fillEll(c, hx, -16 * u, 3, 3, '#f0a4ac'); fillEll(c, hx + 1, -17 * u, 0.8, 0.8, '#2a211c'); }
}
function drawBed(c, i) {
  const g = S.birds.beds[i] || 0, wet = bird.wet[i] > 0;
  rrect(c, -34, -16, 68, 18, 3); c.fillStyle = '#9a6a40'; c.fill(); line(c, -34, -8, 34, -8, '#86592f', 2); fillEll(c, 0, -16, 32, 4.4, wet ? '#4e3524' : '#6a4a32');
  if (g > 0.02) for (const dx of [-16, 0, 16]) { const s = 3 + g * 9; for (let j = 0; j < 5; j++) { const a = j / 5 * TAU + dx; fillEll(c, dx + Math.cos(a) * s * 0.5, -18 - s * 0.5 + Math.sin(a) * s * 0.25, s * 0.62, s * 0.42, j % 2 ? '#6db24e' : '#84c65e', a); } fillEll(c, dx, -18 - s * 0.6, s * 0.4, s * 0.3, '#b6e48a'); }
  if (!wet && g < 1) { const y = -52 + Math.sin(G.t * 3 + i) * 3; c.globalAlpha = 0.8; c.fillStyle = '#8fd0ea'; c.beginPath(); c.moveTo(0, y - 8); c.quadraticCurveTo(6, y, 0, y + 4); c.quadraticCurveTo(-6, y, 0, y - 8); c.fill(); c.globalAlpha = 1; }
}
function drawSpud(c, p) {
  fillEll(c, 0, -1, 18, 5, '#6a4a32'); if (p.cd > 0) { line(c, 0, -2, 0, -8, '#6db24e', 2); fillEll(c, 2, -9, 3, 2, '#84c65e'); return; }
  for (const [dx, dy, r] of [[-8, -14, 7], [7, -16, 8], [0, -24, 7], [-2, -10, 6]]) fillEll(c, dx, dy, r, r * 0.75, '#5f9e48'); fillEll(c, 4, -26, 2.4, 2.4, '#f6f2ea'); fillEll(c, -7, -20, 2, 2, '#f6f2ea');
}
function drawSpudKettle(c, t) {
  const k = bird.kettle, hot = k.n > 0 && k.t > 0;
  for (const a of [-0.5, 0, 0.5]) line(c, Math.sin(a) * 30, 2, -Math.sin(a) * 8, -16, '#7a5444', 4); flame(c, -4, -2, hot ? 0.7 : 0.4, t, 3); flame(c, 5, -2, hot ? 0.6 : 0.34, t, 6);
  for (const d of [-1, 1]) line(c, d * 34, 2, d * 34, -74, '#6a4a32', 4); line(c, -38, -72, 38, -72, '#6a4a32', 4); line(c, 0, -72, 0, -52, '#3a3330', 2);
  fillEll(c, 0, -30, 26, 22, '#3a3434'); fillEll(c, 0, -48, 24, 6, '#2a2626'); fillEll(c, 0, -48, 19, 4, hot ? '#c9d6c0' : '#6a6460');
  if (k.n && k.t <= 0) for (let i = 0; i < k.n; i++) fillEll(c, -12 + i * 8, -51, 5, 4, '#e8c070');
  if (hot) for (let i = 0; i < 3; i++) { const u = (t * 1.4 + i / 3) % 1; fillEll(c, -10 + i * 10, -49 - u * 2, 2 + u * 2, 1.4 + u, 'rgba(255,255,255,.6)'); }
}
function drawNursery(c, t) { // an open little hut, and inside it the heater, and on the heater the box, and in the box the ducklings
  const warm = !!S.flags.ducklingheat, n = runaway.on ? 4 : 5, night = sky.night > 0.6;
  rrect(c, -96, -160, 192, 162, 4); c.fillStyle = '#ecd3aa'; c.fill(); for (let y = -144; y < 0; y += 16) line(c, -94, y, 94, y, 'rgba(160,110,60,.2)', 2);
  c.fillStyle = '#c0563a'; c.beginPath(); c.moveTo(-116, -156); c.lineTo(0, -214); c.lineTo(116, -156); c.closePath(); c.fill(); for (const x of [-96, 96]) line(c, x, 2, x, -158, '#8a5a3a', 8);
  rrect(c, -40, -198, 80, 22, 5); c.fillStyle = '#8a5a3a'; c.fill(); c.font = '700 11px ui-rounded, system-ui'; c.textAlign = 'center'; c.fillStyle = '#fff6df'; c.fillText('Nursery', 0, -183); c.textAlign = 'left';
  c.save(); c.scale(1.22, 1.22); const hc = warm ? '#f1e4cf' : '#a3abb4', hd = warm ? '#d9c3a2' : '#868f99'; // the heater, an old one with ribs
  line(c, 46, -18, 46, 2, hd, 6); line(c, 34, -18, 46, -18, hd, 6); for (const x of [-46, 30]) line(c, x, -12, x, 2, hd, 4);
  for (let i = 0; i < 7; i++) { rrect(c, -50 + i * 12, -64, 11, 54, 5); c.fillStyle = i % 2 ? hc : mix2(hc, '#ffffff', 0.18); c.fill(); }
  line(c, -50, -16, 34, -16, hd, 4); line(c, -50, -58, 34, -58, hd, 4); fillEll(c, 40, -40, 4, 4, '#c8473a');
  if (warm) { c.globalAlpha = 0.5; c.drawImage(glow('#ffb36a'), -74, -96, 128, 108); c.globalAlpha = 1; c.strokeStyle = 'rgba(255,200,140,.6)'; c.lineWidth = 1.6; for (const x of [-62, 46]) { c.beginPath(); for (let y = -24; y > -104; y -= 6) c.lineTo(x + Math.sin(y * 0.15 + t * 4) * 3, y); c.stroke(); } }
  const bx = -8, by = -64; // the box on top: the middle of its bottom
  rrect(c, bx - 42, by - 46, 84, 8, 2); c.fillStyle = '#b48a54'; c.fill();
  for (let i = 0; i < n; i++) { const bob = warm ? Math.sin(t * 3 + i * 1.7) * 2 : Math.sin(t * 40 + i) * 0.9; c.save(); c.translate(bx - 30 + i * 15, by - 44 + bob); c.scale(i % 2 ? -1 : 1, 1); duckHead(c, 0, 0, { sleep: night && warm }); c.restore(); }
  rrect(c, bx - 42, by - 40, 84, 40, 3); c.fillStyle = '#d9b27a'; c.fill(); line(c, bx - 42, by - 28, bx + 42, by - 28, '#c49a5e', 2);
  for (const d of [-1, 1]) { c.fillStyle = '#e2bf88'; c.beginPath(); c.moveTo(bx + d * 42, by - 40); c.lineTo(bx + d * 56, by - 54); c.lineTo(bx + d * 52, by - 38); c.closePath(); c.fill(); }
  c.font = '700 8px ui-rounded, system-ui'; c.textAlign = 'center'; c.fillStyle = '#7a5232'; c.fillText('DUCKLINGS', bx - 8, by - 14); c.textAlign = 'left';
  c.fillStyle = '#7fb6e0'; c.beginPath(); c.moveTo(bx + 16, by - 40); c.lineTo(bx + 42, by - 40); c.lineTo(bx + 42, by - 6); c.quadraticCurveTo(bx + 30, by - 16, bx + 22, by - 30); c.closePath(); c.fill(); for (const dy of [-34, -24]) line(c, bx + 20 + (dy + 34) * 0.3, by + dy, bx + 42, by + dy, '#f6f2ea', 2); // a knitted blanket over the corner
  c.restore(); fillEll(c, 78, -4, 13, 5, '#5f8fd0'); fillEll(c, 72, -7, 10, 2.4, '#8fd0ea');
}
function drawHenPalace(c) { // a red barn with towers, and the towers have combs, of course
  const red = '#c8473a', dark = '#8e3a32', trim = '#fbf2e2';
  const tower = x => {
    rrect(c, x - 36, -282, 72, 284, 8); c.fillStyle = '#efe4cf'; c.fill(); for (const y of [-230, -150, -70]) line(c, x - 36, y, x + 36, y, '#d9ccb2', 3);
    c.fillStyle = red; c.beginPath(); c.moveTo(x - 44, -278); c.quadraticCurveTo(x - 40, -340, x, -344); c.quadraticCurveTo(x + 40, -340, x + 44, -278); c.closePath(); c.fill();
    for (const [dx, dy, r] of [[-9, -350, 7], [0, -356, 8], [9, -350, 7]]) fillEll(c, x + dx, dy, r, r, '#e0453a');
    for (const y of [-240, -140]) { rrect(c, x - 9, y, 18, 30, 9); c.fillStyle = '#ffd98a'; c.fill(); } pennant(c, x, -362, '#f2c24e');
  };
  tower(-196); tower(196);
  rrect(c, -150, -200, 300, 202, 4); c.fillStyle = red; c.fill(); for (let x = -138; x < 150; x += 24) line(c, x, -196, x, 0, 'rgba(120,30,24,.22)', 2);
  c.fillStyle = dark; c.beginPath(); c.moveTo(-168, -196); c.lineTo(-136, -270); c.lineTo(0, -318); c.lineTo(136, -270); c.lineTo(168, -196); c.closePath(); c.fill(); c.strokeStyle = trim; c.lineWidth = 5; c.stroke();
  rrect(c, -26, -278, 52, 44, 4); c.fillStyle = '#ffd98a'; c.fill(); c.strokeStyle = trim; c.lineWidth = 4; c.stroke(); line(c, -24, -276, 24, -236, trim, 3); line(c, 24, -276, -24, -236, trim, 3);
  rrect(c, -62, -150, 124, 152, 4); c.fillStyle = '#3e2a24'; c.fill(); c.globalAlpha = 0.5; c.drawImage(glow('#ffc766'), -70, -150, 140, 140); c.globalAlpha = 1; // the gate, wide open
  for (const d of [-1, 1]) { const x0 = d * 62, x1 = d * 104; c.fillStyle = red; c.beginPath(); c.moveTo(x0, -150); c.lineTo(x1, -140); c.lineTo(x1, 6); c.lineTo(x0, 2); c.closePath(); c.fill(); c.strokeStyle = trim; c.lineWidth = 4; c.stroke(); line(c, x0, -150, x1, 6, trim, 3); line(c, x1, -140, x0, 2, trim, 3); }
  c.strokeStyle = trim; c.lineWidth = 6; c.strokeRect(-62, -150, 124, 152);
  fillEll(c, 0, -176, 14, 18, '#fff6df'); fillEll(c, 0, -176, 9, 12, '#f2c24e'); bunting(c, -196, -286, 196, -286, 18, 30);
  if (S.flags.birdfeast) { rrect(c, -64, -224, 128, 22, 5); c.fillStyle = '#f2c24e'; c.fill(); c.font = '700 12px ui-rounded, system-ui'; c.textAlign = 'center'; c.fillStyle = '#8e3a32'; c.fillText('Thank you, Hubert!', 0, -208); c.textAlign = 'left'; }
}
function drawNestThrone(c) {
  rrect(c, -26, -30, 52, 32, 6); c.fillStyle = STONECOL.sd; c.fill(); rrect(c, -30, -34, 60, 8, 4); c.fillStyle = STONECOL.st; c.fill();
  fillEll(c, 0, -34, 34, 9, '#d9b45a'); c.strokeStyle = '#b8903e'; c.lineWidth = 1.6; for (let i = -5; i <= 5; i++) { c.beginPath(); c.moveTo(i * 6, -40); c.lineTo(i * 6 + 5, -28); c.stroke(); }
  fillEll(c, 26, -40, 6, 7.5, '#f2c24e'); fillEll(c, 24, -42, 2, 2.6, '#fff4c0');
}
function drawPond(c, t) {
  fillEll(c, 0, 9, 184, 22, '#6f9a52'); fillEll(c, 0, 10, 174, 17, '#4f9ab0'); fillEll(c, -16, 8, 128, 10, '#6bb6c8');
  for (let i = 0; i < 3; i++) { const u = (t * 0.3 + i / 3) % 1; c.strokeStyle = css('#ffffff', 0.4 * (1 - u)); c.lineWidth = 1.2; c.beginPath(); c.ellipse(-60 + i * 70, 12, 8 + u * 22, 1.6 + u * 3, 0, 0, TAU); c.stroke(); }
  for (const [x, r] of [[-120, 9], [80, 11], [140, 8]]) fillEll(c, x, 14, r, r * 0.35, '#5f9e48'); fillEll(c, 82, 11, 3, 2.4, '#f5a6c0');
  for (const x of [-176, -166, 168, 178]) { line(c, x, 6, x + 2, -34 - hash(x) * 14, '#5f8a3a', 2); fillEll(c, x + 2, -30 - hash(x) * 14, 2.4, 7, '#7a5232'); }
  for (const x of [-150, -60, 30, 120]) line(c, x, 16, x, -2, '#7a5444', 5);
  rrect(c, -178, -4, 356, 7, 3); c.fillStyle = '#b98a5a'; c.fill(); for (let x = -170; x < 178; x += 14) line(c, x, -4, x, 3, '#9a6c42', 1.4);
}
function drawOats(c, p, t) {
  fillEll(c, 0, -1, 34, 5, '#8a6a44'); if (p.cd > 0) { for (let i = -4; i <= 4; i++) line(c, i * 7, 0, i * 7 + 1, -6, '#c9a85a', 2); return; }
  for (let i = -5; i <= 5; i++) { const h = 58 + hash(p.x + i) * 18, sw = Math.sin(t * 1.4 + i * 0.6 + p.x) * 4, x = i * 5.6; c.strokeStyle = '#c9a85a'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x, -h * 0.6, x + sw, -h); c.stroke(); for (let j = 0; j < 4; j++) fillEll(c, x + sw + (j % 2 ? 3 : -3), -h + 4 + j * 5, 2.4, 3.8, '#e8c870', j % 2 ? 0.5 : -0.5); }
}
function drawRoller(c, t) {
  const a = bird.roll > 0 ? t * 9 : 0; for (const x of [-34, 34]) line(c, x, 2, x, -86, '#8a5a3a', 6);
  c.fillStyle = '#b98a5a'; c.beginPath(); c.moveTo(-30, -96); c.lineTo(30, -96); c.lineTo(14, -70); c.lineTo(-14, -70); c.closePath(); c.fill(); for (let i = 0; i < 5; i++) fillEll(c, -16 + i * 8, -96, 3, 2, '#e8c870');
  for (const [y, off] of [[-62, 0], [-50, 24]]) { rrect(c, -30, y - 6, 60, 12, 6); c.fillStyle = '#c9c0b0'; c.fill(); const sx = -24 + ((a * 6 + off) % 48 + 48) % 48; line(c, sx, y - 5, sx, y + 5, '#a8a090', 2); }
  const wx = 46, wy = -56; c.strokeStyle = '#6a4a32'; c.lineWidth = 3; ell(c, wx, wy, 16, 16); c.stroke(); for (let i = 0; i < 4; i++) { const q = a + i * Math.PI / 2; line(c, wx, wy, wx + Math.cos(q) * 16, wy + Math.sin(q) * 16, '#6a4a32', 2.4); }
  line(c, wx + Math.cos(a) * 16, wy + Math.sin(a) * 16, wx + Math.cos(a) * 16 + 8, wy + Math.sin(a) * 16, '#8a5a3a', 4);
  c.fillStyle = '#e2d2a8'; blob(c, [[-22, 2], [-24, -20], [-14, -32], [14, -32], [24, -20], [22, 2]]); c.fill(); c.font = '700 8px ui-rounded, system-ui'; c.textAlign = 'center'; c.fillStyle = '#9a7a44'; c.fillText('FLAKES', 0, -12); c.textAlign = 'left';
  if (bird.roll > 0) for (let i = 0; i < 3; i++) fillEll(c, -6 + i * 6, -40 + ((t * 80 + i * 9) % 12), 2.2, 1.4, '#e8cf8a');
}
function drawCoop(c, t) {
  const night = sky.night > 0.6; for (const x of [-46, 46]) line(c, x, 2, x, -40, '#7a5444', 5);
  rrect(c, -60, -112, 120, 74, 4); c.fillStyle = '#c8473a'; c.fill(); for (let x = -50; x < 60; x += 16) line(c, x, -110, x, -40, 'rgba(120,30,24,.25)', 2);
  c.fillStyle = '#8e3a32'; c.beginPath(); c.moveTo(-72, -108); c.lineTo(0, -150); c.lineTo(72, -108); c.closePath(); c.fill();
  fillEll(c, -18, -62, 14, 17, '#3e2a24');
  c.fillStyle = '#b98a5a'; c.beginPath(); c.moveTo(-32, -44); c.lineTo(-4, -44); c.lineTo(-50, 2); c.lineTo(-74, 2); c.closePath(); c.fill(); for (let i = 1; i < 5; i++) line(c, -32 - i * 9, -44 + i * 9, -4 - i * 9, -44 + i * 9, '#8a5a3a', 1.6);
  rrect(c, 18, -96, 26, 22, 4); c.fillStyle = night ? '#ffd98a' : '#9fc6d8'; c.fill(); line(c, 31, -96, 31, -74, '#fbf2e2', 2); line(c, 18, -85, 44, -85, '#fbf2e2', 2);
  if (!night) { c.save(); c.translate(-18, -46); c.scale(0.55, 0.55); drawHen(c, t, BIRDCOL.hen2, { blink: Math.sin(t) > 0.95 }); c.restore(); }
}
function drawMapHen(c, x, on) { const s = on ? 1.15 : 1; for (const [dx, r] of [[-3, 2.2], [0, 2.6], [3, 2.2]]) fillEll(c, x + dx * s, 2.4 - (dx ? 0 : 0.6), r * s, r * s, '#e0453a'); fillEll(c, x, 8, 6.6 * s, 6.2 * s, '#fbf4e8'); c.fillStyle = '#f0a640'; c.beginPath(); c.moveTo(x + 5 * s, 7); c.lineTo(x + 10 * s, 8.5); c.lineTo(x + 5 * s, 10); c.fill(); fillEll(c, x + 2, 6.6, 1, 1.2, '#2a211c'); }
function birdLights(lights, L, R) {
  if (birdsHere() < 0.02) return; const add = (x, dy, r, a, col, g) => { if (x > L - r && x < R + r) lights.push([x, birdY(x) + dy, r, a, col, g]); };
  for (const x of BIRDLAMPS) { add(x + 10, -74, 90, 0.85, '#ffc766', 0.4); add(x, -40, 200, 0.7, '#ffd9a0', 0.08); }
  for (const [x, dy] of [[HENHALL, -254], [HENHALL - 196, -225], [HENHALL + 196, -225], [HENHALL - 196, -125], [HENHALL + 196, -125], [COOP + 31, -85]]) add(x, dy, 80, 0.85, '#ffc766', 0.36);
  add(HENHALL, -70, 200, 0.7, '#ffd9a0', 0.12); add(BGARDEN.kettle, -20, 150, 0.8, '#ffb35c', bird.kettle.n && bird.kettle.t > 0 ? 0.34 : 0.16);
  if (S.flags.ducklingheat) add(NURSERY - 8, -60, 180, 0.75, '#ffb36a', 0.24);
}
const BIRDICONS = { // handed to the icon list once it exists (render.js loads later)
  worm(c, x, y, s) { c.strokeStyle = '#e8949c'; c.lineWidth = 4.4 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 11 * s, y + 6 * s); c.bezierCurveTo(x - 4 * s, y - 10 * s, x + 2 * s, y + 12 * s, x + 9 * s, y - 4 * s); c.stroke(); fillEll(c, x + 9 * s, y - 4 * s, 2.8 * s, 2.8 * s, '#f0a4ac'); fillEll(c, x + 10 * s, y - 5 * s, 0.8 * s, 0.8 * s, '#2a211c'); },
  salad(c, x, y, s) { for (let j = 0; j < 6; j++) { const a = j / 6 * TAU; fillEll(c, x + Math.cos(a) * 5 * s, y + 2 * s + Math.sin(a) * 4 * s, 7 * s, 5 * s, j % 2 ? '#6db24e' : '#84c65e', a); } fillEll(c, x, y, 5 * s, 4 * s, '#b6e48a'); },
  spud(c, x, y, s) { fillEll(c, x, y + 2 * s, 11 * s, 8 * s, '#b58a5a', 0.3); for (const [dx, dy] of [[-4, 0], [3, -2], [5, 4]]) fillEll(c, x + dx * s, y + (2 + dy) * s, 1.2 * s, 1.2 * s, '#7a5a3a'); },
  potato(c, x, y, s) { fillEll(c, x, y + 3 * s, 11 * s, 8 * s, '#e0b060', 0.2); fillEll(c, x - 1 * s, y + 1 * s, 7 * s, 4.6 * s, '#f6d68a', 0.2); fillEll(c, x + 1 * s, y, 3 * s, 2 * s, '#fff2b0'); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.4 * s; c.lineCap = 'round'; for (const d of [-4, 3]) { c.beginPath(); c.moveTo(x + d * s, y - 6 * s); c.quadraticCurveTo(x + (d + 3) * s, y - 10 * s, x + d * s, y - 14 * s); c.stroke(); } },
  oats(c, x, y, s) { for (const i of [-1, 0, 1]) { c.strokeStyle = '#c9a85a'; c.lineWidth = 1.8 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y + 12 * s); c.quadraticCurveTo(x + i * 3 * s, y, x + i * 7 * s, y - 9 * s); c.stroke(); for (let j = 0; j < 3; j++) fillEll(c, x + i * (5 + j * 0.8) * s + (j % 2 ? 2 : -2) * s, y + (-8 + j * 4) * s, 1.8 * s, 3 * s, '#e8c870', i * 0.4); } },
  flakes(c, x, y, s) { fillEll(c, x, y + 5 * s, 12 * s, 6 * s, '#5f8fd0'); fillEll(c, x, y + 1 * s, 11 * s, 3.4 * s, '#8fb6e8'); for (const [dx, dy, a] of [[-5, -1, 0.4], [0, -3, -0.3], [5, -1, 0.8], [-1, 1, 1.2], [3, 1, 0.1]]) fillEll(c, x + dx * s, y + dy * s, 3.2 * s, 2 * s, '#e8cf8a', a); },
};
