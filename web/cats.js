'use strict';
// The Cat Kingdom: a little castle on a mountain top high above Blossom Bank.
// King Purrcival naps, Saffron cooks, Bambi wants chicken and cuddles, Nemo wants to be carried.
// A basket on a long rope goes up and down, and a black cat turns the winch.

const CATZ = { id: 'cats', name: 'Cat Kingdom', a: 10700, b: 14300 };
const catY = x => -2200 - 16 * Math.sin((x - CATZ.a) * 0.0019) - 7 * Math.sin(x * 0.0061 + 2);
const CATPLATS = [{ x: (CATZ.a + CATZ.b) / 2, y: -2200, w: CATZ.b - CATZ.a, type: 'cats', sky: true, hump: 0, k: 0 }];
const overCats = (x, y) => x > 10000 && x < CATZ.b + 200 && y < SKYLINE; // past that is the bridge to the Duck and Hen Kingdom
const atCats = () => overCats(otter.x, otter.y);
const catsHere = () => smooth(9800, 10500, G.cam.x) * smooth(15200, 14500, G.cam.x) * smooth(-1500, -1900, G.cam.y);
const catHit = j => j.y < SKYLINE && j.x > CATZ.a && j.x < CATZ.b && j.y > catY(j.x);
const KITCHEN = { x: 11300 }, COUNTER = 11404, CUSHION = { x: 11800 }, FOUNT = { x: 12330 }, THRONE = { x: 12900 }, NEMOBOX = { x: 13560 }, LOOKOUT = { x: 14150 };
const CATLAMPS = [11060, 11600, 12080, 12620, 13240, 13860];

// ================================ The basket. x, y is the middle of its bottom
const LIFT = { river: [11650, -40], cats: [10930, catY(10930)] };
const basket = { x: LIFT.river[0], y: LIFT.river[1], at: 'river', ride: null, swing: 0, snap: false };
function placeBasket(at) { basket.at = at; [basket.x, basket.y] = LIFT[at]; basket.ride = null; basket.swing = 0; }
const meow = (p = 1, vol = 0.07) => { sound.tone(560 * p, 0.12, { type: 'triangle', vol, slide: 1.4 }); sound.tone(800 * p, 0.34, { type: 'triangle', vol, slide: 0.55, when: 0.1 }); };
const purr = () => { for (let i = 0; i < 13; i++) { sound.tone(50 + (i % 2) * 7, 0.12, { type: 'triangle', vol: 0.06, when: i * 0.13, attack: 0.04 }); sound.hiss(0.1, 380, 0.035, i * 0.13, 'lowpass'); } };
const creak = () => { for (let i = 0; i < 3; i++) sound.tone(170 + i * 30, 0.14, { type: 'triangle', vol: 0.04, when: i * 0.22, slide: 1.3 }); };
function boardLift() {
  if (G.locked || G.party || UI.talkState || UI.open || basket.ride) return;
  if (carry.on) { dropNemo(true); floatText(FRIENDS.nemo.x, FRIENDS.nemo.y - 70, 'Down is too far. I will wait here!'); }
  stopPlay(); placing.id = null; G.locked = true; setMode('ride'); Object.assign(otter, { vx: 0, vy: 0, face: 1, breath: 1, winded: 0 });
  basket.ride = { to: basket.at === 'river' ? 'cats' : 'river', t: 0, x: basket.x, y: basket.y, landing: false, dark: false }; creak(); meow(1, 0.05);
}
function updateLift(dt) {
  const r = basket.ride, o = otter, up = r.to === 'cats'; r.t += dt;
  if (!r.landing) { // up or down the rope, out of sight
    const k = clamp(r.t / 2.4, 0, 1); basket.y = r.y - (up ? 560 : 240) * k * k; if (!up) basket.x = r.x - 150 * k; // the crane lifts it out over the wall basket.swing = Math.sin(r.t * 3) * 0.06;
    if (r.t > 1.4 && !r.dark) { r.dark = true; UI.fade(true); }
    if (r.t > 2.45) { r.landing = true; r.t = 0; basket.at = r.to; [r.x, r.y] = LIFT[r.to]; UI.fade(false); basket.snap = true; }
  }
  if (r.landing) { const k = smooth(0, 2.2, r.t), q = 1 - k; basket.x = r.x - (up ? 150 * q : 0); basket.y = r.y - (up ? 240 : 420) * q * q; basket.swing = Math.sin(r.t * 4) * 0.08 * q; }
  Object.assign(o, { x: basket.x, y: basket.y - 8, vx: 0, vy: 0, angle: 0, face: 1, breath: 1 }); resetChain();
  if (basket.snap) { basket.snap = false; updateCamera(0, true); updateSky(); }
  if (!r.landing || r.t < 2.3) return;
  const to = r.to; placeBasket(to); G.locked = false;
  if (to === 'cats') { o.y = catY(o.x); setMode('land'); o.landedPlat = CATPLATS[0]; } else { o.y = 8; setMode('swim'); splash(o.x, 0.5); }
  resetChain(); creak(); bus.emit('lift', { to }); UI.dirty = true; saveGame();
}
function arriveAtCats() { placeBasket('cats'); Object.assign(otter, { x: 11000, y: catY(11000), mode: 'land', face: 1, landedPlat: CATPLATS[0] }); }

// ================================ Who lives here
const CATCOL = {
  bambi: { fur: '#7b5236', dark: '#4f3322', light: '#d2ad86', eye: '#9cc94e', stripe: 1 },
  nemo: { fur: '#ec8a36', dark: '#c0621f', light: '#ffd9aa', eye: '#f0cf52', stripe: 1 },
  purrcival: { fur: '#a3a8b2', dark: '#767c88', light: '#eceef2', eye: '#e8a63e', fluff: 1 },
  saffron: { fur: '#f5ecdc', dark: '#c9b28c', light: '#ffffff', eye: '#6fa9dc' },
  inky: { fur: '#34303a', dark: '#1e1b22', light: '#5a5460', eye: '#e8d24a' },
  patch: { fur: '#f4eee4', dark: '#3a3438', light: '#ffffff', eye: '#7cb05c', patch: '#dd8f3e' },
  smoke: { fur: '#8e96a6', dark: '#6a7282', light: '#c9cfda', eye: '#8fd0a0', stripe: 1 },
  cream: { fur: '#efdcc0', dark: '#6b4c3c', light: '#fff6e8', eye: '#5aa6ea', points: 1 },
  stone: { fur: '#c9c4bc', dark: '#aaa49a', light: '#dedad2', eye: '#b8b2a8' },
};
Object.assign(FRIENDS, {
  saffron: { name: 'Saffron', kind: 'Cat', x: KITCHEN.x + 46, y: catY(KITCHEN.x + 46), r: 95, pitch: 1.3, col: '#f0d9a8', top: 96, cats: true, sky: true },
  bambi: { name: 'Bambi', kind: 'Cat', x: CUSHION.x, y: catY(CUSHION.x) - 30, r: 95, pitch: 1.45, col: '#7b5236', top: 70, cats: true, sky: true },
  purrcival: { name: 'Purrcival', kind: 'Cat king', x: THRONE.x, y: catY(THRONE.x) - 38, r: 110, pitch: 0.7, col: '#a3a8b2', top: 112, cats: true, sky: true },
  nemo: { name: 'Nemo', kind: 'Cat', x: NEMOBOX.x - 56, y: catY(NEMOBOX.x - 56), r: 95, pitch: 1.2, col: '#ec8a36', top: 66, cats: true, sky: true },
});
SMALL_HOURS.push('saffron', 'bambi', 'nemo'); // cats are up all night anyway. The King sleeps whenever he likes
Object.assign(OUTFITS, { catears: 'Cat ears' }); Object.assign(GIVER, { catears: 'purrcival' });
Object.assign(RES, { chicken: { name: 'fresh chicken', many: 'fresh chicken' } });
Object.assign(SOAK, {
  bambi: ['MRRRAAOW! Unacceptable!', 'I am never speaking to you again. Unless you have chicken.'], nemo: ['Ooh, rain! Wait. Rain is wet. AAAH!', 'Hehe, that tickles. Now it is cold.'],
  purrcival: ['Treason! Wet treason!', 'A king does not get wet. Somebody write that down.'], saffron: ['Not in my kitchen!', 'Now I smell like a wet cat. Which I am.'],
});
Object.assign(SMALLTALK, {
  bambi: ['Chicken? Do you have chicken? No? Then why are you here?', 'I was petted an hour ago. I remember it like it was a year ago.', 'Nemo thinks the moon is a big chicken. I have not told him otherwise.', 'Behind the ears. That is where it counts.', 'You may admire me. From a petting distance.'],
  nemo: ['I chased my tail today. I almost won.', 'Do you know where I live? Me neither. Oh wait, the box. The box!', 'Bambi says I am not very smart. But I am very soft. That is better.', 'When you carry me, I am taller than the King.', 'I tried to catch a cloud once. It was further away than it looked.'],
  purrcival: ['Zzz... the royal nap is not over yet...', 'Being king is very hard. You have to lie in the sun all day.', 'Every cat here is my subject. They just do not know it.', 'Mrrrm. Wake me for dinner.'],
  saffron: ['Fish soup, fish pie, fish with fish. And chicken for Bambi.', 'Nobody cooks here but me. Cats are not good with spoons.', 'The King once ate a whole salmon and called it a snack.', 'Fresh chicken, any time. Just bring fish.'],
});
Object.assign(QUESTS, {
  bambi: [
    { title: 'Fresh chicken for Bambi', need: { event: 'bambifed', n: 1 },
      ask: ['Mrrrow. You. Otter. Come here.', 'I am Bambi. Yes, like the deer. No, I do not want to talk about it.', 'I would like fresh chicken. Saffron in the royal kitchen has some, but she only swaps it for fish. You have fish. You smell of nothing else.'], done: ['That was chicken. That was REAL chicken.', 'Now you may pet me. Every day. Several times. I will tell you when.'], reward: { shell: 8, crystal: 2, text: 'Bambi has decided to like you' } },
    { title: 'Pet Bambi 6 times', need: { event: 'pet', n: 6 },
      ask: ['You stopped. Why did you stop?', 'Pet me six more times. Not all at once. I need little breaks to look offended in between.'], done: ['Fine. You are my otter now. I have decided.', 'Take this. Nemo keeps trying to eat it. It is safer with you.'], reward: { shell: 6, stone: 'yarn' } },
  ],
  nemo: [
    { title: 'Carry Nemo to 3 places', need: { event: 'nemospot', n: 3 }, onAsk: () => { S.cats.spots = []; },
      ask: ['Hi! Hello! Are you a dog?', 'Oh, an otter. I knew that. I am Nemo.', 'My legs are tired. They have been tired since I woke up. Could you carry me somewhere? Somewhere I have not been. Three somewheres! Press E next to me.'], done: ['That was the best day of my whole life! I think. I forget the other ones.', 'I found these in my box. You can have them. I do not know what they are. They might be food.'], reward: { shell: 8, crystal: 3 } },
    { title: 'Take Nemo for a long walk', need: { event: 'nemostroll', n: 16 },
      ask: ['Can we go for a walk? You walk, I ride. That is fair.', 'A long one. Up and down the kingdom. I will count. I can count up to a lot.'], done: ['We went so far! Further than yesterday. Was there a yesterday?', 'I made you something. It is a hug. Here. Ooof.'], reward: { shell: 10, pearl: 2, text: 'Nemo gave you a hug' } },
  ],
  purrcival: [
    { title: 'A soft new cushion for the King', need: { items: { reed: 8, flower: 6 } },
      ask: ['Zzz... Hm? A visitor. How tiring.', 'I am Purrcival, King of all Cats. Well, of these cats. The others never answered my letters.', 'My cushion is flat. A king cannot nap on a flat cushion. It is the law. I made it just now. Bring eight reeds and six flowers, and Saffron will stuff a new one.'], done: ['Oh. Oh my. It is so soft.', 'I hereby make you an honorary cat. Here are your ears. Wear them with... zzz...'], reward: { shell: 12, outfit: 'catears' } },
  ],
  saffron: [
    { title: 'Ten fish for the royal kitchen', need: { items: { fish: 10 } },
      ask: ['Welcome to the royal kitchen! Mind the tail. Mine, I mean.', 'I swap fresh chicken for fish at my counter, three fish for one. Bambi will tell you she needs it. She always needs it.', 'Bring me ten fish for the soup, and I will give you a better price. Two for one, forever.'], done: ['Ten! The King will have soup for a week. Well, a day. He eats a lot for somebody who sleeps so much.', 'From now on, fresh chicken costs you two fish. Do not tell Bambi, she will want a discount too.'], reward: { shell: 6, flag: 'cheapchicken', text: 'Fresh chicken now costs 2 fish' } },
  ],
});
{ const list = [ // registered in TASK too, or the chore list cannot show them
  { id: 'petbambi', text: 'Pet Bambi 3 times', ev: 'pet', n: 3, r: 2, when: () => S.met.bambi },
  { id: 'chicken', text: 'Bring Bambi fresh chicken', ev: 'bambifed', n: 1, r: 3, when: () => S.met.bambi && S.met.saffron },
  { id: 'carrynemo', text: 'Carry Nemo around for 20 seconds', ev: 'nemowalk', n: 20, r: 2, add: d => d.dt, when: () => S.met.nemo },
]; TASKS.push(...list); for (const t of list) TASK[t.id] = t; }
MORE_HINTS.push(
  { id: 'basket', text: 'A basket on a rope hangs over Blossom Bank. Swim up to it and press E.', when: () => S.flags.basketSeen && otter.y > -900, done: () => S.zones.cats },
  { id: 'chicken', text: 'Saffron swaps fresh chicken for fish at her counter, right next to the kitchen.', when: () => atCats() && S.active.bambi && !S.quests.bambi && !haveRes('chicken'), done: () => !!S.quests.bambi },
  { id: 'nemo', text: 'Press E next to Nemo to pick him up. E again puts him down.', when: () => atCats() && S.active.nemo, done: () => !!S.flags.carried },
);
const catNews = id => { const tr = trackOf(id), q = questOf(tr); return !S.met[id] || !!(q && (questReady(tr) || !S.active[tr])); };

// ================================ Bambi: chicken, and then pets. Then more chicken.
const bambi = { want: 0, pet: 0, eat: 0, nag: 3, sleepy: false, walk: 0, step: 0 };
const PETLINES = ['Prrrrrrr.', 'More. Later. No, now.', 'Behind the ears. Yes. There.', 'You may stop. I did not say stop.', 'Acceptable.'];
const NAG = ['Mrrp? Pet me.', 'Pet. Me.', 'I am right here. Unpetted.', 'Chicken? No? Then pets.', 'Hello? Cat over here.'];
const SMELL = ['Is that chicken? I smell chicken.', 'CHICKEN. Bring it here.', 'I know you have chicken. I can hear it.'];
function petBambi() {
  if (G.locked) return; const p = friendPos('bambi'); G.locked = true; bambi.pet = 2.2; Object.assign(otter, { face: p.x > otter.x ? 1 : -1, vx: 0, joy: 2.2 });
  purr(); burst('heart', p.x, p.y - 40, 4, 40, 1.6, 7, '#e88d8d'); bus.emit('pet'); UI.dirty = true;
}
function feedBambi() {
  if (!(S.inv.chicken > 0)) return; const p = friendPos('bambi'); S.inv.chicken--; bambi.eat = 2.4; bambi.want = 0; bambi.nag = 6; otter.joy = 2; meow(1.15);
  burst('heart', p.x, p.y - 40, 6, 60, 1.6, 8, '#e88d8d'); floatText(p.x, p.y - 80, pick(['Chicken! Fresh! For me!', 'Mmmf. Mmmmmf. Yes.', 'The best otter. The very best.', 'Again tomorrow? Promise?']));
  if (S.cats.fed !== S.day) { S.cats.fed = S.day; give('shell', 3, p.x, p.y - 60); UI.toast('Bambi is very pleased', 'She pushes 3 shells over to you with her paw. Nobody knows where she keeps them.', 'heart'); }
  bus.emit('bambifed'); UI.dirty = true; saveGame();
}
const chickenPrice = () => (S.flags.cheapchicken ? 2 : 3);
function swapChicken() {
  const n = chickenPrice(); if (haveRes('fish') < n) { sound.play('no'); floatText(otter.x, otter.y - 90, `That needs ${n} fish`); return; }
  spendFish(n); give('chicken', 1, COUNTER, catY(COUNTER) - 60); sound.play('pickup', 0.9); bus.emit('swap');
  if (!S.flags.gotChicken) { S.flags.gotChicken = true; UI.toast('Fresh chicken', 'Bambi can smell it from the other end of the kingdom.', 'chicken'); }
  UI.dirty = true; saveGame();
}

// ---- Bambi's lap. After chicken or pets she gets sleepy and follows you until you lie down. Then she sleeps on you all day.
const LAPDAY = 0.42, NAPAT = 3.4; // how much of a day she sleeps; when the kneading is over
const lap = { on: false, t: 0, slept: 0, x0: 0, y0: 0, stroke: 0, purr: 0, knead: false };
const YAWN = ['Mrrraawn. Lap time.', 'I have decided you are a bed.', 'Lie down. I will do the rest.', 'Full. Sleepy. Lap. In that order.'];
const LAPNAG = ['Lap. Lap. LAP.', 'Why are you still standing?', 'Beds do not walk away.', 'I am following you. Lie down already.', 'Mrrp. Lap?'];
const DREAMS = ['Mrrm... chicken...', 'Prrrrrr...', '...no, MY cushion...', 'Zzz... bird... zzz...', '...more pets... later...'];
const lapOK = () => (S.quests.bambi || 0) >= 2, asleepOnYou = () => lap.on && lap.t > NAPAT;
const bambiHome = () => { const f = FRIENDS.bambi; f.x = CUSHION.x; f.y = catY(CUSHION.x) - 30; bambi.walk = 0; };
function getSleepy() { if (!lapOK() || lap.on) return; bambi.sleepy = true; bambi.nag = 6; const p = friendPos('bambi'); meow(1, 0.05); floatText(p.x, p.y - 80, pick(YAWN)); UI.dirty = true; }
const bellyAt = () => [otter.x - otter.face * 3, otter.y - 23];
function offerLap() {
  const o = otter, f = FRIENDS.bambi; Object.assign(lap, { on: true, t: 0, slept: 0, x0: f.x, y0: f.y, stroke: 0, purr: 0, knead: false }); bambi.sleepy = false; bambi.walk = 0;
  setMode('nap'); Object.assign(o, { lap: true, floating: 1, vx: 0, vy: 0, face: f.x > o.x ? -1 : 1 }); meow(1.2, 0.05); floatText(f.x, f.y - 80, pick(['Finally.', 'Good. Stay.', 'Hold still.'])); sound.play('pickup', 0.7); UI.dirty = true;
}
function strokeBambi() {
  if (!asleepOnYou() || lap.stroke > 0) return; lap.stroke = 1.6; lap.purr = 3; purr(); const [x, y] = bellyAt(); burst('heart', x, y - 30, 4, 40, 1.6, 7, '#e88d8d'); otter.joy = 1.5;
  floatText(x, y - 60, pick(['Prrrrrrrrr.', 'Mmh. Behind the ears.', 'Do not stop. Do not wake me.'])); bus.emit('pet');
}
function getUp(quiet) {
  const o = otter, f = FRIENDS.bambi, slept = lap.t > NAPAT; lap.on = false; o.lap = false; if (o.mode === 'nap') setMode('land');
  if (quiet) { bambi.sleepy = false; return bambiHome(); }
  f.x = clamp(o.x + o.face * 40, CATZ.a + 70, CATZ.b - 70); f.y = catY(f.x); bambi.sleepy = true; bambi.nag = 5; meow(0.9, 0.08); o.squash = 0.2;
  floatText(f.x, f.y - 80, pick(slept ? ['MRRRAOW! I was SLEEPING on that!', 'Unacceptable. Lie back down.', 'The bed moved. Beds do not move.'] : ['Where are you going? I was not even done kneading.', 'Hey! I was getting comfy!'])); UI.dirty = true;
}
function wakeUp() {
  const o = otter, f = FRIENDS.bambi; lap.on = false; o.lap = false; setMode('land'); f.x = clamp(o.x + o.face * 42, CATZ.a + 70, CATZ.b - 70); f.y = catY(f.x);
  Object.assign(bambi, { sleepy: false, want: rand(40, 60), nag: 8 }); o.joy = 2.4; meow(1.15); burst('heart', f.x, f.y - 40, 8, 60, 1.8, 8, '#e88d8d');
  floatText(f.x, f.y - 84, pick(['What a lovely day. You may go now.', 'Good bed. Very good bed. Same time tomorrow.', 'I slept all day. It was exhausting.']));
  S.cats.laps = (S.cats.laps || 0) + 1; if (S.cats.lapDay !== S.day) { S.cats.lapDay = S.day; give('shell', 4, f.x, f.y - 60); }
  bus.emit('bambilap'); UI.dirty = true; saveGame();
}
function updateLap(dt) {
  const o = otter, f = FRIENDS.bambi; lap.t += dt; lap.stroke -= dt;
  if (o.mode !== 'nap' || !o.lap) return getUp(true); // a new river, or something else moved the otter
  [f.x, f.y] = bellyAt(); if (lap.t > 0.6 && (input.x || input.y || input.jump)) return getUp(false);
  if (lap.t > 1 && !lap.knead) { lap.knead = true; floatText(f.x, f.y - 50, 'Knead, knead, knead...'); }
  if (lap.t < NAPAT) return;
  lap.slept += dt * 10 / DAY_LENGTH; S.time += dt * 9 / DAY_LENGTH; // the day goes by while she sleeps
  if ((lap.purr -= dt) < 0) { lap.purr = rand(2.4, 3.4); purr(); }
  if (Math.random() < dt * 0.8) part('zzz', f.x - o.face * 12, f.y - 22, -o.face * 8, -20, 2.6, 12, '#fff6df'); if (Math.random() < dt * 0.1) floatText(f.x, f.y - 56, pick(DREAMS));
  if (lap.slept >= LAPDAY) wakeUp();
}
function updateBambi(dt) {
  if (lap.on) return updateLap(dt); const o = otter, f = FRIENDS.bambi, home = CUSHION.x;
  if (!catsHere()) return bambiHome();
  const follow = bambi.sleepy && atCats() && o.mode === 'land' && !UI.talkState && !G.party && !catNews('bambi') && bambi.pet <= 0 && bambi.eat <= 0;
  let tx = home; if (follow) tx = Math.abs(f.x - o.x) < 64 ? f.x : clamp(o.x + (f.x < o.x ? -1 : 1) * 48, CATZ.a + 70, CATZ.b - 70);
  const dx = tx - f.x, v = Math.min(Math.abs(dx), dt * (follow ? 150 : 90)); bambi.walk = Math.abs(dx) > 1 ? Math.sign(dx) : 0; f.x += bambi.walk * v; bambi.step = (bambi.step || 0) + v * 0.13;
  f.y = damp(f.y, Math.abs(f.x - home) < 30 ? catY(home) - 30 : catY(f.x), 12, dt);
  if (follow && (bambi.nag -= dt) < 0) { bambi.nag = rand(6, 9); meow(1.1, 0.05); floatText(f.x, f.y - 80, pick(LAPNAG)); }
}

// ================================ Nemo: up, please
const carry = { on: false, cool: 0, d: 0, said: 0, lastX: 0, seen: [], sniffed: [] };
const NEMOUP = ['Up! Yes! Up!', 'Hooray, a ride!', 'Mrrrow! Higher!'];
const NEMODOWN = ['Again later?', 'That was the best walk of my life. So far.', 'Thank you, horse. I mean otter.'];
const NEMOTALK = ['Wheee. Are we flying?', 'I can see everything from up here. Mostly your ears.', 'Left is the side with the tail, right?', 'You are a very good horse.', 'I forgot where we are going. It is fine. I like it.', 'Is this how birds feel?', 'You smell like fish. I like fish.', 'Faster! No. Slower. No. This is good.', 'Hello down there, ground!'];
const NEMOSPOTS = [
  { id: 'gate', x: 10990, line: 'The basket! Do not go down. Down is very far.' },
  { id: 'kitchen', x: KITCHEN.x, line: 'This is where chicken lives. Bambi told me.' },
  { id: 'fountain', x: FOUNT.x, line: 'Water that goes UP? Who allowed that?' },
  { id: 'throne', x: THRONE.x, line: 'The King! He is asleep. That is why he is king, I think.' },
  { id: 'lookout', x: LOOKOUT.x - 40, line: 'Is that the river? It is so small! Or far. One of those.' },
];
const nemoHome = () => { FRIENDS.nemo.x = NEMOBOX.x - 56; FRIENDS.nemo.y = catY(NEMOBOX.x - 56); };
function pickNemo() {
  if (G.locked) return; carry.on = true; carry.lastX = otter.x; carry.said = 3; carry.seen = []; carry.sniffed = []; sniff.s = null; sniff.still = 0; S.met.nemo = true; S.flags.carried = true;
  meow(1.3, 0.06); sound.play('pickup', 0.8); otter.joy = 1.5; floatText(otter.x, otter.y - 104, pick(NEMOUP)); UI.dirty = true;
}
function dropNemo(quiet) {
  if (!carry.on) return; carry.on = false; carry.cool = 3; const f = FRIENDS.nemo; f.x = clamp(otter.x + otter.face * 34, CATZ.a + 70, CATZ.b - 70); f.y = catY(f.x);
  if (!quiet) { floatText(f.x, f.y - 70, pick(NEMODOWN)); meow(1.3, 0.05); } UI.dirty = true;
}

// ---- Nemo sniffs things while you carry him. Stand still next to something, or press E.
const SNIFFS = [
  { id: 'winch', x: 10800, name: 'the winch', line: 'Rope, and Inky. Inky smells like hard work. I would not know.' },
  { id: 'cream', x: () => CATFOLK[1].x, name: 'Cream', line: 'Cream smells like cream. Is that why she is called Cream?' },
  { id: 'kitchen', x: KITCHEN.x, name: 'the kitchen door', line: 'Chicken. Yesterday’s chicken. Still very good chicken.' },
  { id: 'lamp', x: 11600, name: 'the lamp', line: 'Warm! It smells like a sunny windowsill.' },
  { id: 'bambi', x: () => FRIENDS.bambi.x, name: 'Bambi', line: 'She smells like grumpy. I love it.', who: 'Do NOT sniff me.' },
  { id: 'butterfly', x: 12080, name: 'the butterfly', line: 'Ah... ah... ACHOO! The butterfly started it.', sneeze: true },
  { id: 'fountain', x: FOUNT.x, name: 'the fountain', line: 'It smells of wet. I sniffed again. Still wet.' },
  { id: 'smoke', x: 12450, name: 'Smoke', line: 'Smoke smells like a fresh lick. Do I smell like a fresh lick?' },
  { id: 'king', x: THRONE.x, name: 'the King', line: 'The King smells of velvet and very old naps.' },
  { id: 'yarn', x: () => CATFOLK[4].ball, name: 'the ball of yarn', line: 'Wool. And a bit of Patch. Mostly wool.' },
  { id: 'box', x: NEMOBOX.x, name: 'his box', line: 'My box! It smells like me. I smell really nice.' },
  { id: 'inky', x: 13690, name: 'the other box', line: 'There is somebody in there. It smells like Inky. Inky, is that you?' },
  { id: 'curl', x: 13960, name: 'the sleeping cat', line: 'Shhh. She smells asleep.' },
  { id: 'wind', x: LOOKOUT.x, name: 'the wind', line: 'Up here the wind smells of river. And of far away.' },
];
const EAR = { id: 'ear' }, sniffX = s => (typeof s.x === 'function' ? s.x() : s.x), SNIFFT = 1.9;
const sniff = { s: null, t: 0, dir: 1, still: 0, blip: 0 };
const nearSniff = () => SNIFFS.find(s => Math.abs(sniffX(s) - otter.x) < 60 && !carry.sniffed.includes(s.id) && !(s.id === 'bambi' && lap.on));
function startSniff(s) { const o = otter; if (sniff.s) return; Object.assign(sniff, { s, t: SNIFFT, still: 0, blip: 0 }); if (s !== EAR) { const d = Math.sign(sniffX(s) - o.x); if (d) o.face = d; } }
const nemoNose = (l = 1) => [otter.x + otter.face * (25 + l * 11), otter.y - 39 + l * 5];
function sniffed() {
  const o = otter, s = sniff.s; sniff.s = null; meow(1.35, 0.04);
  if (s === EAR) return floatText(o.x, o.y - 104, cookieJar() && Math.random() < 0.5 ? 'Your pocket smells of crackers. Are crackers for cats?' : pick(['Your ear smells like river.', 'Sniff. You smell like fish. I like fish.', 'Your whiskers tickle my nose. Hehe.', 'You smell like... you! I knew it.']));
  carry.sniffed.push(s.id); carry.said = Math.max(carry.said, 5);
  if (s.sneeze) { const [x, y] = nemoNose(); sound.hiss(0.22, 1700, 0.3); burst('drop', x, y, 10, 90, 0.6, 2.4); o.squash = 0.25; }
  if (s.who) { const f = FRIENDS.bambi; meow(0.85, 0.07); floatText(f.x, f.y - 84, s.who); }
  floatText(o.x, o.y - 104, s.line); bus.emit('nemosniff', { id: s.id });
  const seen = (S.cats.sniffed = S.cats.sniffed || []); if (seen.includes(s.id)) return; seen.push(s.id); give('shell', 1, o.x, o.y - 70);
  if (seen.length === SNIFFS.length) { give('shell', 12); give('pearl', 2); UI.toast('Nemo has sniffed the whole kingdom', 'Every single thing. His nose is very proud. 12 shells and 2 pearls.', 'heart'); }
  saveGame();
}
function updateSniff(dt) {
  const o = otter; if (UI.talkState) return; sniff.still = Math.abs(o.vx) < 14 && o.mode === 'land' ? sniff.still + dt : 0;
  if (sniff.s) {
    sniff.t -= dt; const [x, y] = nemoNose(); if ((sniff.blip -= dt) < 0) { sniff.blip = 0.3; sound.hiss(0.05, 2400, 0.1); part('steam', x, y, o.face * 14, -10, 0.5, 3.4, '#ffffff'); }
    if (sniff.t <= 0) sniffed(); return;
  }
  const s = nearSniff(); if (s && sniff.still > 0.9) startSniff(s); else if (!s && sniff.still > 7) startSniff(EAR);
}

function catNear() {
  const o = otter, out = []; if (lap.on) return [-100, { key: asleepOnYou() ? 'stroke' : 'still', label: asleepOnYou() ? 'Stroke her ears' : 'Hold still...', act: strokeBambi }];
  if (o.mode === 'ride' || o.x < -60) return null;
  { const d = hypot(basket.x - o.x, (basket.y - 24 - o.y) * 0.6); if (d < 92 && (S.flags.basketSeen || basket.at === 'cats')) out.push([d, { key: 'lift' + basket.at, label: basket.at === 'river' ? 'Climb into the basket' : 'Ride the basket down to the river', act: boardLift }]); }
  if (carry.on) out.push([-1, { key: 'drop', label: 'Put Nemo down', act: () => dropNemo(false) }]);
  else if (atCats() && o.mode === 'land') {
    { const p = friendPos('nemo'), d = hypot(p.x - o.x, (p.y - o.y) * 0.7); if (d < 95 && carry.cool <= 0 && !catNews('nemo')) out.push([d * 0.3, { key: 'carry', label: 'Pick up Nemo', act: pickNemo }]); }
    { const p = friendPos('bambi'), d = hypot(p.x - o.x, (p.y - o.y) * 0.7); if (d < 95 && bambi.pet <= 0 && !catNews('bambi')) { if (haveRes('chicken')) out.push([d * 0.3, { key: 'feed', label: 'Give Bambi fresh chicken', act: feedBambi }]); else if (bambi.sleepy) out.push([d * 0.3, { key: 'lap', label: 'Lie down so Bambi can sleep on you', act: offerLap }]); else if (bambi.want <= 0) out.push([d * 0.3, { key: 'pet', label: 'Pet Bambi', act: petBambi }]); } }
    { const d = Math.abs(o.x - LOOKOUT.x); if (d < 50) out.push([d * 0.6, { key: 'spy', label: 'Look through the telescope', act: () => startSpy('cats') }]); }
    if (S.met.saffron) { const d = Math.abs(o.x - COUNTER); if (d < 56) { const n = chickenPrice(); out.push([d * 0.5, { key: 'swap' + n, label: 'Swap fish for fresh chicken', cost: { fish: n }, act: swapChicken }]); } }
  }
  return out.sort((a, b) => a[0] - b[0])[0] || null;
}

// The rest of the kingdom: cats with things to do
const CATFOLK = [
  { x: 10800, k: 'inky', kind: 'winch' }, { x: 11130, k: 'cream', kind: 'stroll', a: 11050, b: 11200, v: 22 }, { x: 12080, k: 'patch', kind: 'butterfly' },
  { x: 12450, k: 'smoke', kind: 'groom' }, { x: 13260, k: 'patch', kind: 'yarn', a: 13110, b: 13400 }, { x: 13690, k: 'inky', kind: 'box' }, { x: 13960, k: 'cream', kind: 'curl' },
].map((f, i) => ({ ...f, i, dir: 1, wait: 0, ball: f.x }));
const kingNaps = () => G.talking !== 'purrcival' && Math.sin(G.t * 0.15) < 0.7;
let fountT = 0;
function updateCats(dt) {
  const o = otter;
  if (basket.ride && o.mode !== 'ride') { placeBasket('river'); G.locked = false; UI.fade(false); } // a new river in the middle of a ride
  if (!basket.ride) {
    if (basket.at === 'cats' && (G.title || o.y > -900)) placeBasket('river'); else if (basket.at === 'river' && atCats() && o.mode === 'land') placeBasket('cats');
    if (basket.at === 'river') { basket.y = LIFT.river[1] + Math.sin(G.t * 1.3) * 3; basket.swing = Math.sin(G.t * 0.9) * 0.03; }
  }
  if (G.title) return;
  if (!S.flags.basketSeen && !G.locked && !UI.open && !UI.talkState && o.x > 0 && o.y > -900 && Math.abs(o.x - basket.x) < 520) { S.flags.basketSeen = true; meow(1, 0.05); UI.toast('A basket on a long rope', 'It hangs over Blossom Bank, with a little sign that says CATS. Somebody up there is purring.', 'heart'); }
  const ate = bambi.eat > 0; bambi.want -= dt; bambi.eat = Math.max(0, bambi.eat - dt); carry.cool -= dt; fountT -= dt; if (ate && !bambi.eat) getSleepy(); updateBambi(dt);
  if (bambi.pet > 0) {
    bambi.pet -= dt; const p = friendPos('bambi'); if (Math.random() < dt * 4) part('heart', p.x + rand(-14, 14), p.y - 40, rand(-20, 20), -rand(30, 60), 1.2, 7, '#e88d8d');
    if (bambi.pet <= 0) { G.locked = false; bambi.want = rand(12, 18); bambi.nag = 4; if (lapOK() && Math.random() < 0.5) getSleepy(); else floatText(p.x, p.y - 80, pick(PETLINES)); UI.dirty = true; }
  }
  if (carry.on) {
    if (!atCats() || o.mode === 'ride' || o.mode === 'swim' || o.mode === 'fly' || G.party) { carry.on = false; nemoHome(); } else {
      const f = FRIENDS.nemo, step = Math.abs(o.x - carry.lastX); f.x = o.x; f.y = o.y; carry.lastX = o.x;
      if (step > 0.2 && step < 40) { bus.emit('nemowalk', { dt }); carry.d += step; if (carry.d > 150) { carry.d -= 150; bus.emit('nemostroll'); } }
      if ((carry.said -= dt) < 0) { carry.said = rand(6, 9); floatText(o.x, o.y - 104, pick(NEMOTALK)); }
      updateSniff(dt); const hunt = S.active.nemo && !S.quests.nemo;
      for (const s of NEMOSPOTS) if (Math.abs(o.x - s.x) < 70 && !carry.seen.includes(s.id)) {
        carry.seen.push(s.id); carry.said = 4; floatText(o.x, o.y - 104, s.line);
        if (hunt && !S.cats.spots.includes(s.id)) { S.cats.spots.push(s.id); sound.play('chime'); burst('spark', s.x, catY(s.x) - 150, 14, 100, 1.1, 4, '#ffe2a0'); bus.emit('nemospot'); saveGame(); }
      }
    }
  }
  if (!overCats(G.cam.x, G.cam.y)) return;
  if (atCats() && o.mode !== 'ride' && o.mode !== 'fly') { const a = CATZ.a + 60, b = S.flags.birdbridge ? 1e9 : CATZ.b - 60; if (o.x < a || o.x > b) { o.x = clamp(o.x, a, b); o.vx = 0; } } // the walls
  if (o.mode === 'land' && Math.abs(o.x - FOUNT.x) < 80 && o.water < 1) { if (o.water < 0.6 && fountT < 0) { fountT = 3; floatText(o.x, o.y - 88, 'Cheeks full again'); sound.play('pickup', 1.2); } o.water = Math.min(1, o.water + dt * 2); }
  if (S.met.bambi && !bambi.sleepy && !lap.on && bambi.want <= 0 && bambi.pet <= 0 && !G.locked && !UI.talkState && !catNews('bambi')) { const p = friendPos('bambi'); if (Math.abs(p.x - o.x) < 320 && (bambi.nag -= dt) < 0) { bambi.nag = rand(7, 10); meow(1.1, 0.04); floatText(p.x, p.y - 80, pick(haveRes('chicken') ? SMELL : NAG)); } }
  for (const f of CATFOLK) {
    if (f.kind === 'stroll') { if ((f.wait -= dt) > 0) continue; f.x += f.dir * f.v * dt; if (f.x > f.b || f.x < f.a) { f.x = clamp(f.x, f.a, f.b); f.dir *= -1; f.wait = rand(1.5, 4); } }
    if (f.kind === 'yarn') { f.ball = lerp(f.a, f.b, 0.5 + 0.5 * Math.sin(G.t * 0.5)); f.dir = Math.cos(G.t * 0.5) >= 0 ? 1 : -1; f.x = f.ball - f.dir * 30; }
  }
  if (kingNaps() && Math.random() < dt * 0.5) { const p = friendPos('purrcival'); part('zzz', p.x + 18, p.y - 74, 8, -20, 2.6, 12, '#fff6df'); }
}

// ================================ Pictures
function drawPaw(c, x, y, s, col) { fillEll(c, x, y + 2 * s, 4.6 * s, 3.8 * s, col); for (const [dx, dy] of [[-4.6, -3], [-1.6, -5.6], [1.6, -5.6], [4.6, -3]]) fillEll(c, x + dx * s, y + dy * s, 1.7 * s, 2 * s, col); }
function drawDrumstick(c, x, y, s = 1, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.lineCap = 'round'; line(c, 2, -2, 9, -9, '#fff3de', 3.4); fillEll(c, 10, -11, 2.4, 2.4, '#fff3de'); fillEll(c, 11.6, -8.6, 2.4, 2.4, '#fff3de');
  fillEll(c, -1.5, 1.5, 8.4, 6.6, '#d9884a', -0.75); fillEll(c, -3.6, 0, 3.6, 2, '#f2b878', -0.75); c.restore();
}
function catFace(c, t, k, o) { // a round face, turned a little towards you. 0,0 is its middle
  const shut = o.sleep ? 1 : o.happy || o.blink ? 2 : 0, ears = k.points ? k.dark : k.fur;
  for (const [ex, d] of [[-6.5, -1], [6.5, 1]]) { c.fillStyle = ears; c.beginPath(); c.moveTo(ex - 6.4, -5); c.lineTo(ex + d * 2, -19); c.lineTo(ex + 6.4, -6.5); c.closePath(); c.fill(); c.fillStyle = '#efb1ad'; c.beginPath(); c.moveTo(ex - 3.4, -7); c.lineTo(ex + d * 1.6, -15); c.lineTo(ex + 3.4, -7.6); c.closePath(); c.fill(); }
  if (k.fluff) for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; fillEll(c, Math.cos(a) * 12, Math.sin(a) * 10.4 + 1.5, 4.8, 4.2, k.fur); }
  fillEll(c, 0, 0, 13, 11.4, k.fur); if (k.patch) fillEll(c, -6, -4, 6.4, 5.4, k.patch, 0.4);
  if (k.stripe) for (const d of [-3.6, 0, 3.6]) line(c, d, -11, d * 0.6, -6, k.dark, 1.7);
  fillEll(c, 1.4, 4.6, 7.6, 5.2, k.points ? k.dark : k.light);
  c.strokeStyle = '#2a211c'; c.lineWidth = 1.5;
  for (const ex of [-4.4, 6]) {
    if (shut === 1) { c.beginPath(); c.arc(ex, -2.6, 2.6, 0.5, Math.PI - 0.5); c.stroke(); } else if (shut === 2) { c.beginPath(); c.arc(ex, 0.4, 2.6, Math.PI + 0.5, -0.5); c.stroke(); }
    else { const r = o.derp ? 3.9 : 3.1, px = o.derp ? (ex < 0 ? -1.2 : 1.6) : 0.7; fillEll(c, ex, -1, r, r * 1.1, k.eye); fillEll(c, ex + px, -0.8, o.derp ? 1.9 : 1.2, r * 0.85, '#1e1a18'); fillEll(c, ex + px + 0.9, -2.4, 0.8, 0.8, '#fff'); }
  }
  c.fillStyle = '#e28f96'; c.beginPath(); c.moveTo(-0.2, 2.6); c.lineTo(3.2, 2.6); c.lineTo(1.5, 4.6); c.closePath(); c.fill();
  c.strokeStyle = k.points ? '#2a211c' : mix(k.dark, '#2a211c', 0.5); c.lineWidth = 1.1; c.beginPath(); c.arc(0, 5.2, 1.6, 0.2, Math.PI - 0.3); c.moveTo(4.6, 5.4); c.arc(3, 5.2, 1.6, 0.3, Math.PI - 0.2); c.stroke();
  if (o.talk > 0) fillEll(c, 1.5, 7.8, 2.2, 1.2 + o.talk * 1.2, '#8a4a44'); else if (o.blep) fillEll(c, 1.8, 7.8, 1.5, 1.9, '#ee8090');
  c.strokeStyle = k.light === '#ffffff' || k.points || k.fluff ? 'rgba(110,90,80,.55)' : 'rgba(255,250,240,.75)'; c.lineWidth = 0.8; c.beginPath(); for (const s of [-1, 1]) for (const dy of [-1.4, 1.4]) { c.moveTo(1.5 + s * 5, 4.6 + dy * 0.4); c.lineTo(1.5 + s * 15, 3.6 + dy * 2.2); } c.stroke();
  if (o.crown) { c.fillStyle = '#f2c24e'; c.beginPath(); c.moveTo(-8, -9); c.lineTo(-9.5, -22); c.lineTo(-4, -15); c.lineTo(0, -24); c.lineTo(4, -15); c.lineTo(9.5, -22); c.lineTo(8, -9); c.closePath(); c.fill(); for (const x of [-4.5, 0, 4.5]) fillEll(c, x, -11.5, 1.5, 1.5, x ? '#e2473c' : '#5f8fd0'); }
  if (o.chef) { for (const [x, y, r] of [[-6, -21, 6], [0, -25, 7], [6, -21, 6]]) fillEll(c, x, y, r, r, '#ffffff'); rrect(c, -8.5, -17, 17, 8, 2); c.fillStyle = '#f4f4f0'; c.fill(); }
}
function drawCat(c, t, k, o = {}) { // paws on 0,0, looking right
  const sd = o.seed || 0, b = Math.sin(t * 1.8 + sd) * 0.6, sw = Math.sin(t * 1.3 + sd), tailCol = k.points ? k.dark : k.fur, paws = k.points ? k.dark : k.light, pose = o.pose || 'sit'; c.lineCap = c.lineJoin = 'round';
  const tail = (x0, y0, x1, y1, x2, y2, x3, y3, w = 5.4) => { c.strokeStyle = tailCol; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.bezierCurveTo(x1, y1, x2, y2, x3, y3); c.stroke(); if (k.stripe) { c.strokeStyle = k.dark; c.lineWidth = w * 0.7; c.setLineDash([3, 5]); c.stroke(); c.setLineDash([]); } };
  const face = (x, y, s = 1) => { c.save(); c.translate(x, y); c.scale(s, s); if (o.tilt) c.rotate(o.tilt); catFace(c, t, k, o); c.restore(); };
  if (pose === 'sit') {
    tail(-9, -5, -24, -2, -27 + sw * 4, -22, -20 + sw * 6, -32);
    fillEll(c, -3, -14 + b * 0.3, 13.5, 14.5, k.fur); if (k.patch) fillEll(c, -7, -18, 7, 6, k.patch, 0.3); if (k.stripe) for (const d of [-8, -3, 2]) line(c, d, -26, d - 2.6, -17, k.dark, 2);
    fillEll(c, 6, -23 + b, 8.6, 13, k.fur); fillEll(c, 8.4, -21 + b, 5.6, 9.4, k.light);
    if (o.groom) { c.save(); c.translate(9, -26 + b); c.rotate(-2.7 + Math.sin(t * 7) * 0.25); line(c, 0, 0, 0, 12, k.fur, 5.4); fillEll(c, 0, 13, 3.4, 3, paws); c.restore(); line(c, 4.5, -14, 5.4, -2, k.fur, 5.4); fillEll(c, 7.6, -1.6, 4, 2.4, paws); }
    else for (const x of [4, 10.5]) { line(c, x, -14, x + 0.8, -2, k.fur, 5.4); fillEll(c, x + 2.2, -1.6, 4, 2.4, paws); }
    fillEll(c, -8, -2.8, 8, 3.4, k.fur); face(8, -38 + b);
  } else if (pose === 'loaf') {
    tail(-15, -4, -27, -3, -26, 4, 2, 1.6, 5);
    fillEll(c, -2, -10, 19, 10.5, k.fur); if (k.stripe) for (const d of [-12, -6, 0]) line(c, d, -20, d - 2, -12, k.dark, 2); fillEll(c, 9, -6, 9, 6, k.light);
    for (const x of [6, 14]) fillEll(c, x, -1.8, 5, 2.6, paws); face(13, -21 + b * 0.5);
  } else if (pose === 'walk') {
    const g = o.walk || 0, still = o.walk === undefined ? 0 : 1;
    tail(-15, -22, -26, -30, -24 + sw * 3, -46, -15 + sw * 4, -50, 5);
    for (const [x, p, col] of [[-11, 0, k.dark], [9, 1.6, k.dark], [-8, 3.1, k.fur], [12, 4.7, k.fur]]) { const s = Math.sin(g + p) * still; line(c, x, -16, x + s * 5, -2.5, col, 5); fillEll(c, x + s * 5 + 1.5, -1.8, 3.6, 2.2, col === k.fur ? paws : k.dark); }
    fillEll(c, 0, -19, 17, 9.5, k.fur); if (k.stripe) for (const d of [-9, -3, 3]) line(c, d, -27, d - 2, -20, k.dark, 2); if (k.patch) fillEll(c, -5, -22, 7, 5, k.patch); fillEll(c, 4, -14, 11, 5, k.light);
    face(18, -30);
  } else if (pose === 'curl') {
    const br = Math.sin(t * 1.1 + sd) * 0.7; c.strokeStyle = tailCol; c.lineWidth = 6; c.beginPath(); c.ellipse(-1, -6, 18, 6, 0, 0.2, 2.9); c.stroke();
    fillEll(c, 0, -9, 17, 9 + br, k.fur); if (k.stripe) for (const d of [-8, -2, 4]) line(c, d, -17, d - 2, -10, k.dark, 2);
    c.save(); c.translate(10, -9); c.scale(0.86, 0.86); c.rotate(0.25); catFace(c, t, k, { ...o, sleep: true }); c.restore();
  } else if (pose === 'box') {
    const peek = Math.max(0, Math.sin(t * 0.6 + sd)); rrect(c, -22, -30, 44, 8, 2); c.fillStyle = '#b08a58'; c.fill(); face(1, -24 - peek * 8, 0.95);
    rrect(c, -22, -26, 44, 26, 2); c.fillStyle = '#c9a06a'; c.fill(); line(c, -22, -16, 22, -16, '#b08850', 1.6); c.fillStyle = '#d8b07a'; c.beginPath(); c.moveTo(-22, -26); c.lineTo(-30, -36); c.lineTo(-16, -34); c.lineTo(-8, -26); c.fill();
  }
}
function drawCatFriend(c, id, t, talk) {
  const k = CATCOL[id], o = { talk, blink: Math.sin(t * 0.9 + id.length * 1.7) > 0.985, seed: id.length };
  if (id === 'nemo') { if (carry.on) return; c.scale(0.9, 0.9); return drawCat(c, t, k, { ...o, derp: true, blep: talk <= 0 && Math.sin(t * 0.45) > 0.2, tilt: Math.sin(t * 0.8) * 0.12 }); }
  if (id === 'bambi' && lap.on) return;
  if (id === 'bambi' && bambi.walk) { c.scale((otter.x < FRIENDS.bambi.x ? -1 : 1) * bambi.walk * 0.92, 0.92); return drawCat(c, t, k, { ...o, pose: 'walk', walk: bambi.step }); }
  if (id === 'bambi') { c.scale(0.92, 0.92); const pet = bambi.pet > 0, eat = bambi.eat > 0; if (eat) drawDrumstick(c, 26, -2, 0.85, 0.3); return drawCat(c, t, k, { ...o, pose: pet || eat || bambi.want > 0 ? 'loaf' : 'sit', happy: pet || eat, tilt: pet ? Math.sin(t * 6) * 0.16 : 0 }); }
  if (id === 'purrcival') { c.scale(1.3, 1.3); c.fillStyle = '#b8323c'; blob(c, [[-2, -46], [-20, -32], [-25, -2], [8, -1], [12, -28], [8, -44]]); c.fill(); return drawCat(c, t, k, { ...o, crown: true, sleep: kingNaps() }); }
  if (id === 'saffron') { c.scale(0.95, 0.95); drawCat(c, t, k, { ...o, chef: true }); c.fillStyle = '#d9534a'; c.beginPath(); c.moveTo(1, -29); c.lineTo(15, -29); c.lineTo(8, -21); c.closePath(); c.fill(); }
}
function drawCarried(c) { // Nemo, held in front like a big orange loaf
  if (!carry.on) return; const o = otter, moving = Math.abs(o.vx) > 14, bob = moving ? Math.abs(Math.cos(o.walk * 3.2)) * 3 : Math.sin(G.t * 2) * 0.7;
  const sn = sniff.s ? Math.min(1, (SNIFFT - sniff.t) * 4, sniff.t * 4) : 0, ear = sniff.s === EAR ? sn : 0, fw = ear ? 0 : sn || (!moving && nearSniff() ? 0.25 : 0), tw = sn ? Math.sin(G.t * 34) * 0.05 : 0;
  c.save(); c.translate(o.x, o.y + (o.hop || 0) - bob); c.scale(o.face, 1); c.translate(8 + fw * 10 - ear * 3, -21 + fw * 4 - ear * 7); c.rotate(-0.08 + fw * 0.22 - ear * 0.62); c.scale(0.84, 0.84);
  drawCat(c, G.t, CATCOL.nemo, { pose: 'loaf', happy: sn ? false : Math.sin(G.t * 0.7) > -0.4, derp: true, blep: !sn, seed: 4, tilt: Math.sin(G.t * 3) * 0.06 + tw }); c.restore();
  c.save(); c.translate(o.x, o.y + (o.hop || 0) - bob); c.scale(o.face, 1); fillEll(c, 1, -27, 4.8, 4, FUR.paw); fillEll(c, 18, -25, 4.8, 4, FUR.paw); c.restore();
}

function drawBasket(c, front) {
  const s = basket; if (Math.abs(s.x - G.cam.x) > G.view.w / 2 + 160 || s.y - G.cam.y > G.view.h / 2 + 120 || s.y - G.cam.y < -G.view.h / 2 - 900) return;
  c.save(); c.translate(s.x, s.y); c.rotate(s.swing); c.lineCap = c.lineJoin = 'round';
  if (!front) { // ropes, the back half, and a lantern
    const up = s.y < SKYLINE, px = up ? 10930 - s.x : 0, top = up ? catY(10870) - 157 - s.y : -1500; for (const x of [-30, 30]) line(c, x, -38, 0, -74, '#8a6a44', 2.4); line(c, 0, -74, px, top, '#8a6a44', 3);
    line(c, 40, -40, 40, -58, '#6a4a3a', 2); rrect(c, 34, -58, 12, 15, 3); c.fillStyle = '#ffe6a4'; c.fill(); rrect(c, 32, -61, 16, 4, 2); c.fillStyle = '#6a4a3a'; c.fill();
    c.fillStyle = '#9a6c3c'; c.beginPath(); c.ellipse(0, -38, 37, 6, 0, Math.PI, 0); c.fill(); c.restore(); return;
  }
  c.fillStyle = '#c9965a'; c.beginPath(); c.moveTo(-37, -38); c.lineTo(37, -38); c.lineTo(30, -1); c.quadraticCurveTo(0, 5, -30, -1); c.closePath(); c.fill();
  for (let i = 0; i < 4; i++) line(c, -35 + i * 2, -29 + i * 8, 35 - i * 2, -29 + i * 8, '#a8743e', 2.4); for (let x = -28; x <= 28; x += 8) line(c, x, -36, x * 0.86, -2, 'rgba(120,80,40,.3)', 1.6);
  rrect(c, -39, -42, 78, 7, 3.5); c.fillStyle = '#b98550'; c.fill(); rrect(c, -15, -28, 30, 15, 3); c.fillStyle = '#fff3dc'; c.fill(); drawPaw(c, 0, -20, 0.62, '#c0563e'); c.restore();
}
function drawLiftAndOtter(c, inner) { const r = otter.mode === 'ride' && !!basket.ride; drawBasket(c, false); if (!r) drawBasket(c, true); inner(); drawCarried(c); if (r) drawBasket(c, true); }

function atCat(c, L, R, x, w, fn) { if (x + w < L || x - w > R) return; c.save(); c.translate(x, catY(x) + 3); c.lineCap = c.lineJoin = 'round'; fn(c); c.restore(); }
const STONECOL = { st: '#eadbc2', sd: '#d6c5a8', roof: '#c65a4a' };
function stones(c, x, y, w, h, seed) { // a wall made of blocks
  c.save(); rrect(c, x, y, w, h, 4); c.fillStyle = STONECOL.st; c.fill(); c.clip();
  for (let r = 0; r * 22 < h; r++) for (let i = -1; i * 30 < w; i++) if (hash(r * 7 + i * 3 + seed) > 0.5) { rrect(c, x + i * 30 + (r % 2) * 15 + 2, y + r * 22 + 2, 26, 18, 3); c.fillStyle = STONECOL.sd; c.fill(); }
  c.restore();
}
function pennant(c, x, y, col) { line(c, x, y, x, y - 46, '#6a4a3a', 3); const f = Math.sin(G.t * 3 + x) * 4; c.fillStyle = col; c.beginPath(); c.moveTo(x, y - 46); c.quadraticCurveTo(x + 16, y - 44 + f, x + 32, y - 38 + f); c.quadraticCurveTo(x + 16, y - 34 - f, x, y - 30); c.closePath(); c.fill(); drawPaw(c, x + 11, y - 38, 0.45, '#fff6df'); }
function bunting(c, x1, y1, x2, y2, n, sag) {
  const my = (y1 + y2) / 2 + sag * 2, at = u => [lerp(x1, x2, u), (1 - u) * (1 - u) * y1 + 2 * u * (1 - u) * my + u * u * y2]; c.strokeStyle = '#7a5a44'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo((x1 + x2) / 2, my, x2, y2); c.stroke();
  for (let i = 0; i < n; i++) { const [x, y] = at((i + 0.5) / n); c.fillStyle = ['#e2473c', '#ffd25e', '#6fb4ee', '#f59ac0', '#8fe0a8'][i % 5]; c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x + 6, y); c.lineTo(x, y + 12 + Math.sin(G.t * 2 + i) * 1.5); c.closePath(); c.fill(); }
}
function drawCats(c, L, R, T, B) {
  if (R < CATZ.a - 700 || L > CATZ.b + 700) return; const near = catsHere(); if (near < 0.02) return;
  const edge = smooth(CATZ.a - 600, CATZ.a + 200, G.cam.x) * smooth(CATZ.b + 600, CATZ.b - 200, G.cam.x);
  for (const [par, y, col, amp, seed] of [[0.55, -2270, '#8fb7a8', 110, 2], [0.32, -2240, '#a8cdb2', 66, 7]]) { // green hills far away
    const off = G.cam.x * par, fade = c.createLinearGradient(0, y - amp, 0, y + 170); fade.addColorStop(0, col); fade.addColorStop(0.5, col); fade.addColorStop(1, css(col, 0)); c.fillStyle = fade; c.globalAlpha = near * edge;
    c.beginPath(); c.moveTo(L, y + 170); for (let x = L; x <= R + 20; x += 20) { const u = x - off; c.lineTo(x, y - (0.55 + 0.45 * Math.sin(u * 0.0031 + seed)) * amp - Math.sin(u * 0.011 + seed) * amp * 0.12); } c.lineTo(R + 20, y + 170); c.closePath(); c.fill();
  }
  c.globalAlpha = 1;
  // The mountain top
  const a = Math.max(CATZ.a, L - 20), b = Math.min(CATZ.b, R + 20);
  if (a < b) {
    const g = c.createLinearGradient(0, -2230, 0, -1640); for (const [s, col] of [[0, '#93d16c'], [0.05, '#80c060'], [0.1, '#6aa556'], [0.16, '#a3967c'], [0.45, '#9d8f98'], [0.8, '#8e92b6'], [1, 'rgba(142,146,182,0)']]) g.addColorStop(s, col); c.fillStyle = g; c.beginPath();
    if (a === CATZ.a) { c.moveTo(a - 150, -1640); c.lineTo(a - 90, -1940); c.lineTo(a - 34, -2120); c.quadraticCurveTo(a - 24, catY(a) - 2, a, catY(a)); } else c.moveTo(a, -1640);
    for (let x = a; x < b; x += 12) c.lineTo(x, catY(x)); c.lineTo(b, catY(b));
    if (b === CATZ.b) { c.quadraticCurveTo(b + 24, catY(b) - 2, b + 34, -2120); c.lineTo(b + 90, -1940); c.lineTo(b + 150, -1640); } else c.lineTo(b, -1640); c.closePath(); c.fill();
    c.strokeStyle = '#a8e27c'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); for (let x = a; x <= b; x += 12) c.lineTo(x, catY(x) + 2); c.stroke();
    for (let i = Math.floor(a / 60); i < b / 60; i++) { const x = i * 60 + hash(i) * 40; if (x > a && x < b) fillEll(c, x, catY(x) + 34 + hash(i + 2) * 80, 10 + hash(i + 4) * 16, 3.4, 'rgba(110,90,80,.16)'); }
  }
  atCat(c, L, R, THRONE.x, 270, drawCastle);
  atCat(c, L, R, CATZ.a + 30, 50, c => drawWall(c)); atCat(c, L, R, CATZ.b - 30, 50, c => { if (S.flags.birdbridge) return drawCatGate(c); c.scale(-1, 1); drawWall(c); });
  atCat(c, L, R, 10870, 90, drawCrane); atCat(c, L, R, KITCHEN.x, 170, drawKitchen); atCat(c, L, R, CUSHION.x, 110, drawCushionWall); atCat(c, L, R, FOUNT.x, 90, drawFountain);
  atCat(c, L, R, THRONE.x, 60, drawThrone); atCat(c, L, R, NEMOBOX.x, 70, drawNemoBox); atCat(c, L, R, LOOKOUT.x, 60, drawLookout); for (const x of CATLAMPS) atCat(c, L, R, x, 30, drawLamp);
  if (a < b) for (let i = Math.floor(a / 38); i < b / 38; i++) { const x = i * 38 + hash(i + 11) * 24, y = catY(x) + 3; if (x < a || x > b) continue; for (const d of [-3, 0, 3]) line(c, x + d, y, x + d * 1.8, y - 7 - hash(i + d + 20) * 5, '#6fae52', 1.8); if (hash(i + 3) > 0.72) fillEll(c, x + 5, y - 8, 2.4, 2.4, ['#ffd25e', '#f59ac0', '#ffffff', '#b98cff'][i % 4]); }
  for (const f of CATFOLK) atCat(c, L, R, f.x, 60, c => drawFolk(c, f));
  if (S.active.nemo && !S.quests.nemo) for (const s of NEMOSPOTS) if (!S.cats.spots.includes(s.id)) atCat(c, L, R, s.x, 30, c => { const y = -150 + Math.sin(G.t * 2.4 + s.x) * 5; c.globalAlpha = 0.5 + 0.2 * Math.sin(G.t * 3); c.drawImage(glow('#ffe2a0'), -30, y - 30, 60, 60); c.globalAlpha = 1; drawPaw(c, 0, y, 1.5, '#fff3c8'); });
}
function drawWall(c) { // at the very edge, so nobody falls off
  stones(c, -36, -150, 72, 154, 3); for (let i = 0; i < 3; i++) { rrect(c, -36 + i * 27, -168, 18, 20, 2); c.fillStyle = STONECOL.st; c.fill(); }
  pennant(c, 0, -168, '#e2473c'); for (const s of [-1, 1]) fillEll(c, s * 12, -102, 4, 9, '#5a3f36');
}
function drawCrane(c) { // the winch for the basket: a post, an arm and a big wheel
  const turning = !!basket.ride, a = turning ? G.t * 5 : 0; line(c, -4, 2, -4, -176, '#7a5444', 9); line(c, -8, -168, 64, -168, '#7a5444', 8); line(c, -4, -120, 30, -166, '#7a5444', 5);
  fillEll(c, 60, -160, 8, 8, '#5a3f36'); fillEll(c, 60, -160, 3, 3, '#c9a06a'); line(c, -4, -40, 54, -160, 'rgba(138,106,68,.8)', 2.4);
  fillEll(c, -4, -40, 22, 22, '#9a6c4a'); fillEll(c, -4, -40, 15, 15, '#b98a5e'); for (let i = 0; i < 4; i++) { const q = a + i * Math.PI / 2; line(c, -4, -40, -4 + Math.cos(q) * 20, -40 + Math.sin(q) * 20, '#7a5444', 3); } fillEll(c, -4, -40, 4, 4, '#5a3f36');
}
function drawCastle(c) { // the towers have ears, of course
  const tower = x => {
    stones(c, x - 34, -300, 68, 302, x); c.fillStyle = STONECOL.roof; c.beginPath(); c.moveTo(x - 46, -298); c.quadraticCurveTo(x - 22, -350, x - 4, -394); c.quadraticCurveTo(x + 16, -346, x + 46, -298); c.closePath(); c.fill();
    c.fillStyle = '#f0a6a0'; c.beginPath(); c.moveTo(x - 24, -300); c.quadraticCurveTo(x - 12, -336, x - 4, -364); c.quadraticCurveTo(x + 6, -332, x + 24, -300); c.closePath(); c.fill();
    rrect(c, x - 48, -304, 96, 10, 5); c.fillStyle = STONECOL.sd; c.fill(); for (const y of [-250, -150]) { rrect(c, x - 8, y, 16, 30, 8); c.fillStyle = '#ffd98a'; c.fill(); line(c, x, y + 2, x, y + 28, '#b5764a', 2); } pennant(c, x - 4, -392, '#5f8fd0');
  };
  tower(-182); tower(182); stones(c, -150, -232, 300, 234, 9); for (let i = 0; i < 8; i++) { rrect(c, -150 + i * 40, -250, 22, 22, 3); c.fillStyle = STONECOL.st; c.fill(); }
  bunting(c, -182, -306, 182, -306, 16, 26);
  c.fillStyle = '#5a3f36'; c.beginPath(); c.moveTo(-56, 2); c.lineTo(-56, -84); c.arc(0, -84, 56, Math.PI, 0); c.lineTo(56, 2); c.fill(); // the gate, wide open
  c.fillStyle = '#3e2c2a'; c.beginPath(); c.moveTo(-46, 2); c.lineTo(-46, -84); c.arc(0, -84, 46, Math.PI, 0); c.lineTo(46, 2); c.fill(); c.globalAlpha = 0.5; c.drawImage(glow('#ffc766'), -60, -120, 120, 120); c.globalAlpha = 1; rrect(c, -26, -3, 52, 6, 2); c.fillStyle = '#b8323c'; c.fill();
  for (const x of [-104, 104]) { c.fillStyle = '#b8323c'; c.beginPath(); c.moveTo(x - 18, -222); c.lineTo(x + 18, -222); c.lineTo(x + 18, -128); c.lineTo(x, -142); c.lineTo(x - 18, -128); c.closePath(); c.fill(); drawPaw(c, x, -184, 1.4, '#f2c24e'); line(c, x - 22, -222, x + 22, -222, '#8a5a3a', 4); }
  const wy = -182; for (const d of [-1, 1]) { c.fillStyle = STONECOL.sd; c.beginPath(); c.moveTo(d * 10, wy - 24); c.lineTo(d * 26, wy - 46); c.lineTo(d * 30, wy - 14); c.closePath(); c.fill(); }
  fillEll(c, 0, wy, 31, 29, STONECOL.sd); fillEll(c, 0, wy, 25, 23, '#ffd98a'); line(c, -25, wy, 25, wy, '#b5764a', 2.4); line(c, 0, wy - 23, 0, wy + 23, '#b5764a', 2.4);
}
function drawThrone(c) {
  rrect(c, -31, -100, 62, 76, 14); c.fillStyle = '#e0b050'; c.fill(); rrect(c, -25, -94, 50, 68, 11); c.fillStyle = '#b8323c'; c.fill(); drawPaw(c, 0, -70, 1.3, '#f2c24e');
  rrect(c, -40, -36, 80, 36, 6); c.fillStyle = '#e0b050'; c.fill(); rrect(c, -34, -30, 68, 24, 4); c.fillStyle = '#c99a3e'; c.fill();
  if (S.quests.purrcival) { fillEll(c, 0, -40, 36, 11, '#9a6ad4'); fillEll(c, 0, -44, 30, 6, '#b48ae6'); for (const s of [-1, 1]) fillEll(c, s * 34, -38, 4, 4, '#f2c24e'); } else fillEll(c, 0, -37, 34, 5, '#7d6a8c');
}
function drawKitchen(c) {
  rrect(c, -88, -118, 176, 120, 5); c.fillStyle = '#f4e6cc'; c.fill(); for (const x of [-86, -30, 30, 86]) line(c, x, -116, x, 2, '#8a5a3a', 5); line(c, -86, -62, 86, -62, '#8a5a3a', 5);
  rrect(c, 40, -204, 24, 70, 3); c.fillStyle = '#a5605a'; c.fill(); smoke(c, 52, -208, 0.16);
  c.fillStyle = STONECOL.roof; c.beginPath(); c.moveTo(-108, -114); c.lineTo(0, -182); c.lineTo(108, -114); c.closePath(); c.fill(); for (let i = 1; i < 4; i++) line(c, -108 + i * 27, -114 + i * 0.1, 0, -182 + i * 14, 'rgba(120,40,30,.25)', 2);
  rrect(c, -70, -104, 32, 30, 3); c.fillStyle = '#ffd98a'; c.fill(); line(c, -54, -104, -54, -74, '#b5764a', 2); line(c, -70, -89, -38, -89, '#b5764a', 2);
  c.fillStyle = '#7a5444'; c.beginPath(); c.moveTo(-16, 2); c.lineTo(-16, -66); c.arc(2, -66, 18, Math.PI, 0); c.lineTo(20, 2); c.fill(); fillEll(c, 13, -34, 2.6, 2.6, '#f2c24e');
  rrect(c, -46, -152, 92, 22, 5); c.fillStyle = '#8a5a3a'; c.fill(); c.font = '700 12px ui-rounded, system-ui'; c.textAlign = 'center'; c.fillStyle = '#fff6df'; c.fillText('Royal Kitchen', 0, -137); c.textAlign = 'left';
  const x0 = COUNTER - KITCHEN.x; // the counter, with a striped roof
  for (const x of [x0 - 44, x0 + 44]) line(c, x, 0, x, -100, '#8a5a3a', 4);
  for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fff6ec' : '#d9534a'; c.fillRect(x0 - 50 + i * 16.7, -108, 16.7, 16); fillEll(c, x0 - 41.6 + i * 16.7, -92, 8.35, 5, i % 2 ? '#fff6ec' : '#d9534a'); }
  for (const [x, r] of [[-24, 0.2], [0, -0.1], [24, 0.15]]) drawDrumstick(c, x0 + x, -72, 0.9, -1.2 + r);
  rrect(c, x0 - 52, -40, 104, 10, 4); c.fillStyle = '#b98550'; c.fill(); rrect(c, x0 - 46, -30, 92, 32, 3); c.fillStyle = '#9a6a40'; c.fill(); for (const x of [-23, 0, 23]) line(c, x0 + x, -28, x0 + x, 0, '#86592f', 2);
  icon.fish(c, x0 + 20, -48, 0.9); drawDrumstick(c, x0 - 22, -46, 0.9, 0.2);
}
function drawCushionWall(c) {
  c.save(); rrect(c, -64, -26, 128, 28, 4); c.fillStyle = STONECOL.sd; c.fill(); c.clip(); for (let r = 0; r < 2; r++) for (let i = -1; i < 6; i++) { rrect(c, -64 + i * 26 + (r % 2) * 13, -24 + r * 13, 22, 10, 2); c.fillStyle = (i + r) % 3 ? '#e6d8c0' : '#c8b698'; c.fill(); } c.restore();
  fillEll(c, 0, -28, 30, 6.4, '#e06a8c'); fillEll(c, 0, -30, 25, 4, '#f08aa6'); for (const s of [-1, 1]) fillEll(c, s * 30, -27, 3, 3, '#f2c24e');
  for (let i = 0; i < 7; i++) { const x = -56 + i * 18, h = 10 + hash(i + 40) * 8; line(c, x, 2, x + 1, -h, '#5f9a48', 2); fillEll(c, x + 1, -h - 2, 4, 3.6, ['#f59ac0', '#ffd25e', '#ffffff', '#b98cff'][i % 4]); fillEll(c, x + 1, -h - 2, 1.4, 1.4, '#f2a43a'); }
  fillEll(c, 86, -3, 15, 5, '#5f8fd0'); rrect(c, 72, -10, 28, 8, 4); c.fillStyle = '#6fa0dc'; c.fill(); c.font = '700 6px ui-rounded, system-ui'; c.textAlign = 'center'; c.fillStyle = '#fff6df'; c.fillText('BAMBI', 86, -4); c.textAlign = 'left'; // her bowl, empty, of course
}
function drawFountain(c) { // a stone cat that spits water, which no real cat would ever do
  fillEll(c, 0, -3, 76, 10, '#b9b0a2'); rrect(c, -72, -32, 144, 30, 9); c.fillStyle = '#d4ccbe'; c.fill(); fillEll(c, 0, -32, 72, 8, '#c4bcae'); fillEll(c, 0, -32, 64, 5.4, '#8fd0ea');
  for (let i = 0; i < 3; i++) { const u = (G.t * 0.5 + i / 3) % 1; c.strokeStyle = css('#ffffff', 0.5 * (1 - u)); c.lineWidth = 1.4; c.beginPath(); c.ellipse(44, -32, 4 + u * 18, 1 + u * 3, 0, 0, TAU); c.stroke(); }
  rrect(c, -9, -74, 18, 44, 4); c.fillStyle = '#c9c4bc'; c.fill(); c.save(); c.translate(-3, -74); c.scale(0.8, 0.8); drawCat(c, 0, CATCOL.stone, { happy: true }); c.restore();
  c.strokeStyle = 'rgba(200,240,252,.9)'; c.lineWidth = 3; c.setLineDash([7, 6]); c.lineDashOffset = -G.t * 40; c.beginPath(); c.moveTo(9, -97); c.quadraticCurveTo(32, -118, 44, -34); c.stroke(); c.setLineDash([]); c.lineDashOffset = 0;
}
function drawNemoBox(c) { // he wrote the name himself
  rrect(c, -34, -42, 68, 42, 2); c.fillStyle = '#c9a06a'; c.fill(); line(c, -34, -28, 34, -28, '#b08850', 2); c.fillStyle = '#d8b07a'; c.beginPath(); c.moveTo(-34, -42); c.lineTo(-44, -54); c.lineTo(-24, -52); c.lineTo(-14, -42); c.fill(); c.beginPath(); c.moveTo(34, -42); c.lineTo(46, -50); c.lineTo(28, -54); c.lineTo(16, -42); c.fill();
  c.font = '700 11px ui-rounded, system-ui'; c.textAlign = 'center'; c.fillStyle = '#5a3f2a'; c.fillText('NMEO', 0, -12); c.textAlign = 'left';
  fillEll(c, 50, -9, 9, 9, '#e86a7a'); c.strokeStyle = '#b8405a'; c.lineWidth = 1.3; for (const r of [4, 7]) { c.beginPath(); c.arc(46, -5, r, -1.8, 0.4); c.stroke(); } c.beginPath(); c.moveTo(58, -6); c.quadraticCurveTo(70, 0, 80, -1); c.stroke();
}
function drawLookout(c) {
  for (const [x, d] of [[-14, -1], [0, 0], [14, 1]]) line(c, d * 4, -46, x, 0, '#7a5444', 3); c.save(); c.translate(0, -50); c.rotate(0.45); rrect(c, -22, -6, 48, 12, 5); c.fillStyle = '#c99a3e'; c.fill(); rrect(c, 22, -8, 10, 16, 3); c.fillStyle = '#e0b050'; c.fill(); c.restore();
  line(c, -50, 0, -50, -60, '#7a5444', 4); rrect(c, -76, -78, 52, 22, 5); c.fillStyle = '#8a5a3a'; c.fill(); c.font = '700 11px ui-rounded, system-ui'; c.textAlign = 'center'; c.fillStyle = '#fff6df'; c.fillText('Look!', -50, -63); c.textAlign = 'left';
}
function drawLamp(c) { line(c, 0, 2, 0, -70, '#5a3f36', 4); line(c, 0, -70, 10, -70, '#5a3f36', 3); rrect(c, 4, -82, 12, 16, 4); c.fillStyle = '#ffe6a4'; c.fill(); rrect(c, 2, -86, 16, 5, 2.5); c.fillStyle = '#5a3f36'; c.fill(); }
function drawFolk(c, f) {
  const t = G.t + f.i * 3, k = CATCOL[f.k];
  if (f.kind === 'winch') { c.scale(0.84, 0.84); return basket.ride ? drawCat(c, t, k, { pose: 'walk', walk: t * 9, seed: f.i }) : drawCat(c, t, k, { seed: f.i, happy: Math.sin(t * 0.3) > 0.6 }); }
  if (f.kind === 'stroll') { c.scale(f.dir * 0.82, 0.82); return f.wait > 0 ? drawCat(c, t, k, { seed: f.i }) : drawCat(c, t, k, { pose: 'walk', walk: f.x * 0.14, seed: f.i }); }
  if (f.kind === 'butterfly') {
    const bx = 22 + Math.sin(t * 1.3) * 30, by = -78 + Math.sin(t * 2.1) * 14, hop = Math.pow(Math.max(0, Math.sin(t * 1.1)), 8) * 30, w = Math.abs(Math.sin(t * 14)); for (const d of [-1, 1]) fillEll(c, bx + d * 4 * w, by, 4.6 * w + 0.6, 3.6, '#ffb3d0'); line(c, bx, by - 3, bx, by + 3, '#5a3f36', 1.4);
    c.translate(0, -hop); c.scale(0.8, 0.8); return drawCat(c, t, k, { seed: f.i, tilt: -0.3 });
  }
  if (f.kind === 'groom') { c.scale(-0.82, 0.82); return drawCat(c, t, k, { seed: f.i, groom: true, happy: true }); }
  if (f.kind === 'yarn') { c.save(); c.translate(f.ball - f.x, 0); fillEll(c, 0, -8, 8, 8, '#6fb4ee'); c.strokeStyle = '#3f86c4'; c.lineWidth = 1.2; c.beginPath(); c.arc(-3, -5, 5, -1.8, 0.4); c.stroke(); c.restore(); c.scale(f.dir * 0.6, 0.6); return drawCat(c, t, k, { pose: 'walk', walk: t * 9, seed: f.i }); }
  if (f.kind === 'box') { c.scale(0.86, 0.86); return drawCat(c, t, k, { pose: 'box', seed: f.i }); }
  if (f.kind === 'curl') { c.scale(0.8, 0.8); return drawCat(c, t, k, { pose: 'curl', seed: f.i }); }
}
function drawCatEars(c) { // in head space, like all hats
  c.lineCap = 'round'; c.strokeStyle = '#3a2c2c'; c.lineWidth = 2.4; c.beginPath(); c.arc(0, 2, 13.5, Math.PI + 0.5, -0.3); c.stroke();
  for (const [x, a] of [[-6, -0.35], [5, 0.25]]) { c.save(); c.translate(x, -11); c.rotate(a); c.fillStyle = '#ec8a36'; c.beginPath(); c.moveTo(-6, 1); c.lineTo(0, -12); c.lineTo(6, 1); c.closePath(); c.fill(); c.fillStyle = '#f5b8b0'; c.beginPath(); c.moveTo(-3, 0); c.lineTo(0, -7.5); c.lineTo(3, 0); c.closePath(); c.fill(); c.restore(); }
}
function drawMapCat(c, x, on) { const s = on ? 1.15 : 1; for (const d of [-1, 1]) { c.fillStyle = '#ec8a36'; c.beginPath(); c.moveTo(x + d * 6 * s, 6 * s); c.lineTo(x + d * 6.5 * s, -2 * s); c.lineTo(x + d * 1.5 * s, 3 * s); c.fill(); } fillEll(c, x, 8, 7.4 * s, 6.4 * s, '#ec8a36'); fillEll(c, x - 2.6, 7.4, 1, 1.3, '#2a211c'); fillEll(c, x + 2.6, 7.4, 1, 1.3, '#2a211c'); }
function catLights(lights, L, R) {
  if (basket.at === 'river' && Math.abs(basket.x - G.cam.x) < G.view.w / 2 + 300 && basket.y > -1200) lights.push([basket.x + 40, basket.y - 50, 120, 0.8, '#ffd98a', 0.3 * sky.night]);
  if (catsHere() < 0.02) return; const add = (x, dy, r, a, col, g) => { if (x > L - r && x < R + r) lights.push([x, catY(x) + dy, r, a, col, g]); };
  for (const x of CATLAMPS) { add(x + 10, -74, 90, 0.85, '#ffc766', 0.4); add(x, -40, 200, 0.7, '#ffd9a0', 0.08); }
  for (const [x, dy] of [[THRONE.x, -182], [THRONE.x - 182, -235], [THRONE.x + 182, -235], [THRONE.x - 182, -135], [THRONE.x + 182, -135], [KITCHEN.x - 54, -86]]) add(x, dy, 80, 0.85, '#ffc766', 0.38);
  add(THRONE.x, -60, 190, 0.7, '#ffd9a0', 0.12); add(FOUNT.x, -30, 160, 0.5, '#cfeaff', 0.06); add(KITCHEN.x, -60, 220, 0.7, '#ffe6c4', 0.06);
}

function drawLap(c, o, t) { // the otter on his back, Bambi on his belly
  const by = o.y - 12, bob = Math.sin(t * 1.4) * 2, k = CATCOL.bambi; c.save(); c.translate(0, by - (surfaceY(o.x) + 3)); drawFloat(c, o, t); c.restore();
  if (lap.t < 0.8) { const u = smooth(0, 0.8, lap.t), [bx, bb] = bellyAt(), d = bx > lap.x0 ? 1 : -1; c.save(); c.translate(lerp(lap.x0, bx, u), lerp(lap.y0, bb, u) - Math.sin(u * Math.PI) * 54); c.scale(d * 0.92, 0.92); c.rotate(-0.3 + u * 0.5); drawCat(c, t, k, { pose: 'walk', walk: 1.2 }); c.restore(); return; }
  c.save(); c.translate(o.x, by + bob); c.scale(-o.face, 1); c.translate(3, -10); c.scale(0.86, 0.86);
  if (lap.t > NAPAT) drawCat(c, t, k, { pose: 'curl', seed: 3 }); else { c.translate(0, -Math.abs(Math.sin(t * 9)) * 1.6); drawCat(c, t, k, { pose: 'loaf', happy: true, seed: 3 }); }
  c.restore(); c.save(); c.translate(o.x, by + bob); c.scale(-o.face, 1); fillEll(c, 15, -20 + (lap.stroke > 0 ? Math.sin(t * 10) * 3 : 0), 7.5, 3.6, FUR.paw, -0.7); c.restore();
}
QUESTS.bambi.push({ title: 'Let Bambi sleep on you all day', need: { event: 'bambilap', n: 1 }, onAsk: () => getSleepy(),
  ask: ['Mrrrm. You are warm. You are soft. You are very flat when you lie down.', 'I have decided you are my bed. When I am sleepy, lie down. I will sleep until I am done. That takes all day.', 'If you get up early, I will know. I will always know.'],
  done: ['That was the best sleep of my life. You barely moved. Good otter.', 'Here. I kept this under my cushion. Do not ask what else is under there.'], reward: { shell: 12, pearl: 2, text: 'You are Bambi’s favourite bed' } });
QUESTS.nemo.push({ title: 'Let Nemo sniff 6 things', need: { event: 'nemosniff', n: 6 },
  ask: ['I have a nose! Did you know? It is right here, on my face.', 'When you carry me, I want to sniff things. All the things. Stand still next to something and I do the rest.', 'Six smells! I will remember them. Probably.'],
  done: ['Six smells! My nose is so happy it is running a bit.', 'Here. It smells like me. That is the best smell.'], reward: { shell: 8, pearl: 1, text: 'Nemo’s nose is very happy' } });
SMALLTALK.bambi.push('I could sleep on you right now. I could sleep on you always.', 'A good bed does not move, does not talk and smells a little of fish. You are nearly perfect.');
SMALLTALK.nemo.push('My nose knows things. I do not. But my nose does.', 'I sniffed a cloud once. Or a sheep. It was far away.');
{ const list = [
  { id: 'nemosniff', text: 'Let Nemo sniff 3 things', ev: 'nemosniff', n: 3, r: 2, when: () => S.met.nemo },
  { id: 'bambilap', text: 'Let Bambi sleep on you until she wakes up', ev: 'bambilap', n: 1, r: 3, when: () => lapOK() },
]; TASKS.push(...list); for (const t of list) TASK[t.id] = t; }
MORE_HINTS.push(
  { id: 'sniff', text: 'Nemo likes to sniff things. Stand still next to something while you carry him.', when: () => carry.on && !!nearSniff(), done: () => (S.cats.sniffed || []).length > 2 },
  { id: 'lapwant', text: 'Bambi wants your lap. Stand next to her and press E to lie down.', when: () => bambi.sleepy && atCats() && !lap.on, done: () => (S.cats.laps || 0) > 0 },
  { id: 'lap', text: 'Bambi is asleep on you. E strokes her ears. Moving gets you up, and she will not like that.', when: () => asleepOnYou(), done: () => (S.cats.laps || 0) > 0 },
);
