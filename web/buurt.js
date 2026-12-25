'use strict';
// The neighbourhood (buurt) in Holland grows together. Two things here:
// * The skating route. In winter the lake freezes. Kees runs a koek-en-zopie (a stall on the ice), Femke makes paper
//   lanterns, and Koos guards the finish line in Amsterdam. Then Hubert skates the tour from the dike to the city.
// * The shared garden on the quay. Oma Tineke, Kees and the hens each give seeds: carrots, potatoes and onions.
//   Water the beds with a squirt, they ripen overnight, and the harvest becomes hutspot for everyone in the Meeuwenzaal.

// ================================ The skating route
const LAKEICE = [[58470, 60320], [62730, 64590]], SKATE0 = 58470, FINISHX = 64700, KZX = 59400;
for (const [a, b] of LAKEICE) { const n = Math.ceil((b - a) / 380); for (let i = 0; i < n; i++) { const w = (b - a) / n; SHEETS.push({ x: a + w * (i + 0.5), w: w + 24, y: -5, type: 'sheet' }); } }
const LANTERNS = [58800, 59150, 59750, 60100, 62950, 63350, 63750, 64150];
const skate = { on: false, t: 0, flash: 0 };
const buurt = () => S.buurt || (S.buurt = { beds: [], best: 0 });
const fmtTime = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

QUESTS.kees.push(
  { title: 'A koek-en-zopie for the skaters', need: { items: { wood: 8, reed: 4 } },
    ask: ['When the lake freezes in winter, everybody in Holland goes skating. From the dike all the way to Amsterdam!', 'And halfway, every skater needs a koek-en-zopie. That is a little stall on the ice, with hot chocolate and pea soup.', 'Eight driftwood and four reeds for the roof, and I will run it myself. With stroopwafels, of course.'],
    done: ['A koek-en-zopie! Now all we need is ice.', 'Come and find me there in winter. The first cup is free. The second cup is also free.'], reward: { shell: 10, flag: 'kzstall', text: 'A stall for the skaters' } },
  { title: 'Lanterns along the ice', need: { visit: 'femke', items: { reed: 6, flower: 4 } },
    ask: ['In winter it gets dark so early. The skaters need lanterns along the way, or they skate into the reeds.', 'Femke can make paper at her mill. Ask her, and bring reeds and flowers.'],
    visitLines: ['Lantern paper? My mill can grind anything. Last year it ground a sock by mistake.', 'Six reeds for the paper and four flowers for the colour. Orange, of course.'],
    done: ['Look at them glow! Like a row of little suns on the ice.', 'One more thing. A tour needs a finish line.'], reward: { shell: 10, flag: 'kzlanterns', text: 'Lanterns along the ice' } },
  { title: 'A finish line in Amsterdam', need: { visit: 'koos', items: { wood: 4, wool: 2 } },
    ask: ['Every tour needs a finish line. With a flag! And somebody who shouts very loudly.', 'Koos lives at the end of the lake, in Amsterdam. Nobody shouts louder than Koos.'],
    visitLines: ['A FINISH LINE? WITH SHOUTING? I WAS BORN FOR THIS.', 'Four driftwood for the poles and two bundles of wool for the banner. I will stand there EVERY WINTER.'],
    done: ['The route is ready. Dike, ice, stall, lanterns, more ice, polder, more ice, finish!'], reward: { shell: 10, flag: 'kzfinish', text: 'A finish line in Amsterdam' } },
  { title: 'Skate the lake tour', need: { event: 'skatetour', n: 1 },
    ask: ['When the lake is frozen in winter, go to the start post by the dike and press E.', 'Skate across the ice, over the polder and across the ice again, all the way to the finish in Amsterdam. Koos will be waiting.', 'There is no prize for being fast. But I will write your time on the stall.'],
    done: ['You did it, the whole tour! Koos says he heard you coming from the polder.', 'Here, every skater who finishes gets one of these. Orange, for luck.'], reward: { shell: 20, pearl: 2, outfit: 'muts', text: 'Hubert skated the lake tour' } },
);
OUTFITS.muts = 'Orange bobble hat'; GIVER.muts = 'kees';

const skateReady = () => !!S.flags.kzfinish && iceOut();
function lakeNear() {
  const o = otter; if (skate.on) return null;
  if (S.flags.kzstall && iceOut() && Math.abs(o.x - KZX) < 70) return [15, { key: 'kzdrink', label: 'Have a hot chocolate', act: kzDrink }];
  if (Math.abs(o.x - SKATE0) < 60) { if (skateReady()) return [10, { key: 'skate', label: 'Start the skating tour', act: startSkate }]; if (S.flags.kzfinish) return [30, { key: 'skatewait', label: 'The ice is not thick enough yet', act: () => sound.play('no') }]; }
  return null;
}
function kzDrink() {
  otter.joy = 2.5; sound.play('pickup', 0.8); burst('heart', KZX, -60, 4, 40, 1.2, 6, '#f59ac0');
  floatText(otter.x, otter.y - 90, pick(['Hot chocolate, with a stroopwafel on top', 'Warm paws, happy otter', 'Kees put extra syrup in it']));
  for (let i = 0; i < 6; i++) part('steam', KZX + rand(-10, 10), -70, rand(-6, 6), -rand(20, 40), 2, rand(6, 10), '#ffffff');
}
function startSkate() { Object.assign(skate, { on: true, t: 0 }); sound.play('ui'); floatText(otter.x, otter.y - 90, 'Go!'); UI.dirty = true; }
function updateSkate(dt) {
  skate.flash -= dt; if (!skate.on) return; skate.t += dt; const o = otter;
  if (!iceOut() || o.x < SKATE0 - 300 || skate.t > 600 || o.mode === 'fly' || o.mode === 'ride') { skate.on = false; floatText(o.x, o.y - 90, 'Tour stopped'); return; }
  if (o.x < FINISHX) return;
  skate.on = false; skate.flash = 3; const b = buurt(), first = !b.best, best = first || skate.t < b.best; if (best) b.best = skate.t;
  sound.play('level'); otter.joy = 3; burst('confetti', FINISHX, QUAY - 120, 60, 260, 2.4, 6, ['#f07a1e', '#fff6df', '#3a6fb0', '#e0453a']);
  floatText(FRIENDS.koos.x, FRIENDS.koos.y - 80, 'FINISH! WHAT A SKATER!');
  UI.toast(best && !first ? 'A new best time!' : 'You skated the lake tour', `From the dike to Amsterdam in ${fmtTime(skate.t)}.`, 'heart');
  bus.emit('skatetour', { t: skate.t }); UI.dirty = true; saveGame();
}

// ================================ The shared garden
const TUIN = [{ i: 0, x: 66195, veg: 'carrot' }, { i: 1, x: 66275, veg: 'spud' }, { i: 2, x: 66355, veg: 'onion' }];
Object.assign(RES, { carrot: { name: 'carrot', many: 'carrots' }, onion: { name: 'onion', many: 'onions' } });
const VEGICONS = { // handed to the icon list once it exists (render.js loads later)
  carrot(c, x, y, s) { c.fillStyle = '#f07a2a'; c.beginPath(); c.moveTo(x - 5 * s, y - 6 * s); c.quadraticCurveTo(x, y - 9 * s, x + 5 * s, y - 6 * s); c.lineTo(x + 1 * s, y + 13 * s); c.closePath(); c.fill(); for (const a of [-0.4, 0, 0.4]) line(c, x, y - 7 * s, x + Math.sin(a) * 8 * s, y - 7 * s - Math.cos(a) * 8 * s, '#5fb35a', 2.4 * s); for (const k of [-1, 3, 7]) line(c, x - 3 * s, y + k * s, x, y + k * s, 'rgba(160,70,10,.5)', 1 * s); },
  onion(c, x, y, s) { fillEll(c, x, y + 3 * s, 9 * s, 9 * s, '#d89a4a'); c.fillStyle = '#d89a4a'; c.beginPath(); c.moveTo(x - 4 * s, y - 4 * s); c.quadraticCurveTo(x, y - 12 * s, x + 4 * s, y - 4 * s); c.fill(); line(c, x, y - 9 * s, x + 1 * s, y - 13 * s, '#7a9a3a', 1.6 * s); for (const k of [-4, 0, 4]) line(c, x + k * s, y - 3 * s, x + k * 1.2 * s, y + 10 * s, 'rgba(140,80,20,.45)', 1 * s); },
};
const bed = q => buurt().beds[q.i];
QUESTS.tineke.push(
  { title: 'A garden for the whole neighbourhood', need: { event: 'tuinbed', n: 3 },
    ask: ['Do you know what I miss in the city, dear? A vegetable garden.', 'There is a bare bit of quay in Amsterdam, by the tulips. Room for three beds, if we squeeze.', 'Dig them for me? Each bed needs two driftwood for the edge. Press E on the quay to dig.'],
    done: ['Three lovely beds. The soil smells like home.', 'Now we only need seeds.'], reward: { shell: 8, text: 'A garden on the quay' } },
  { title: 'Seeds from the neighbours', need: { visit: ['kees', 'henrietta'] },
    ask: ['Onions I have, I always carry a few. Do not ask why.', 'Kees will have carrot seeds, he is a rabbit. And the hens up in the clouds grow the best potatoes. Ask them nicely.'],
    visitLines: id => (id === 'kees' ? ['Carrot seeds? A rabbit without carrot seeds is like a waffle without syrup.', 'Here, a whole pocketful.'] : ['Potatoes! We hens adore potatoes. Cooked, mashed, any way at all.', 'Take our very best seed potatoes. And if the harvest is good, you know where we live.']),
    done: ['Carrots, potatoes and my onions. I planted them all while you were away. I am old, not slow.', 'Now they need water.'], reward: { shell: 8, flag: 'tuinseeds', text: 'Seeds in the ground' } },
  { title: 'Grow the first vegetables', need: { event: 'harvest', n: 3 },
    ask: ['Give the beds a good squirt of water. Then let them sleep one night.', 'In the morning they will be ready. Press E to pull them up. Three beds, three vegetables!'],
    done: ['Look at that carrot. It is almost as orange as Guus' + '’' + 's banners.', 'You know what we make with carrots, potatoes and onions? Hutspot!'], reward: { shell: 10, pearl: 1, text: 'The first harvest' } },
  { title: 'Hutspot in the Meeuwenzaal', need: { event: 'dinner', n: 1 }, wait: () => !!S.flags.zaalopen,
    ask: ['Hutspot! Carrots, potatoes and onions, all cooked and mashed together. My mother made it every winter.', 'Let us cook it for the whole neighbourhood, in Guus' + '’' + ' hall. Bring two carrots, two potatoes and two onions.', 'Come in the evening and press E at the long table. I will tell everybody.'],
    done: ['What an evening. Koos had thirds. Bram licked the pot.', 'Whenever the garden gives enough, we can do it again.'], reward: { shell: 20, crystal: 2, text: 'Hutspot for the whole neighbourhood' } },
);
MORE_HINTS.push(
  { id: 'tuinwater', text: 'Squirt water on the garden beds on the Amsterdam quay. They ripen the next morning.', when: () => !!S.flags.tuinseeds && TUIN.some(q => bed(q) && bed(q).s === 'dry') && Math.abs(otter.x - 66275) < 700, done: () => S.quests.tineke > 4 },
  { id: 'skatestart', text: 'The lake is frozen. The skating tour starts at the post by the dike.', when: () => skateReady() && inDutch() && otter.x < 62700, done: () => S.quests.kees > 5 },
  { id: 'hutspot', text: 'Bring two carrots, two potatoes and two onions to the long table in the Meeuwenzaal in the evening.', when: () => S.quests.tineke === 5 && !!S.active.tineke, done: () => S.quests.tineke > 5 },
);
const digging = () => S.quests.tineke > 2 || (S.quests.tineke === 2 && !!S.active.tineke);
function tuinTargets(add) { for (const q of TUIN) { const b = bed(q); if (b && b.s === 'dry' && Math.abs(q.x - otter.x) < 900) add(q.x, QUAY - 10, 30, () => water(q, b), false); } }
const tuinAims = () => TUIN.filter(q => bed(q) && bed(q).s === 'dry' && Math.abs(q.x - otter.x) < 700).map(q => [q.x, QUAY - 10]);
function water(q, b) {
  b.hits = (b.hits || 0) + 1; if (b.hits % 3 === 0) burst('drop', q.x, QUAY - 8, 4, 40, 0.6, 3, '#9fd6ee');
  if (b.hits < 8) return; b.s = 'wet'; b.hits = 0; b.wd = S.day; sound.play('chime'); floatText(q.x, QUAY - 50, pick(['Nice and wet', 'Glug glug', 'The seeds say thank you'])); UI.dirty = true; saveGame();
}
bus.on('dawn', () => { if (S.buurt) for (const b of S.buurt.beds) if (b && b.s === 'wet' && S.day > b.wd) b.s = 'ripe'; });
function dig(q) {
  if ((S.inv.wood || 0) < 2) { sound.play('no'); return floatText(otter.x, otter.y - 90, 'Each bed needs 2 driftwood for the edge'); }
  S.inv.wood -= 2; buurt().beds[q.i] = { s: S.flags.tuinseeds ? 'dry' : 'dug', veg: q.veg }; sound.play('build'); burst('dust', q.x, QUAY - 4, 10, 60, 0.8, 6, '#8a6a4a'); bus.emit('tuinbed'); UI.dirty = true; saveGame();
}
function harvest(q) {
  const b = bed(q); b.s = 'dry'; give(q.veg, 2, q.x, QUAY - 30); sound.play('pickup'); otter.joy = 2; bus.emit('harvest', { veg: q.veg }); UI.dirty = true; saveGame();
}

// ================================ Dinner in the hall
const TABLEX = ZAALX - 70, DINERS = { guus: -112, kees: -64, tineke: -16, femke: 34, bram: 82, koos: 124 };
const dinner = { on: false, t: 0, home: {} };
const dinnerOn = () => dinner.on;
const VEG3 = { carrot: 2, spud: 2, onion: 2 };
function startDinner() {
  if (G.locked || conc.on) return;
  if (!Object.entries(VEG3).every(([k, n]) => (S.inv[k] || 0) >= n)) { sound.play('no'); return floatText(otter.x, otter.y - 90, 'Hutspot needs 2 carrots, 2 potatoes and 2 onions'); }
  for (const [k, n] of Object.entries(VEG3)) S.inv[k] -= n;
  Object.assign(dinner, { on: true, t: 0, home: {} }); G.locked = true;
  for (const id in DINERS) { const f = FRIENDS[id]; dinner.home[id] = [f.x, f.y]; f.x = TABLEX + DINERS[id]; f.y = QUAY; }
  Object.assign(otter, { x: TABLEX + 170, y: QUAY, vx: 0, face: -1 }); sound.play('build'); UI.dirty = true;
}
const DINNERLINES = [[2.5, 'tineke', 'Eat, eat! There is plenty.'], [5, 'koos', 'THIS IS THE BEST MASH OF MY LIFE.'], [7.5, 'bram', 'Can I have the pot afterwards?'], [10, 'guus', 'A hall full of neighbours, and a pot full of hutspot.'], [12.5, 'kees', 'Stroopwafels for afters!']];
function updateDinner(dt) {
  if (!dinner.on) return; const t0 = dinner.t; dinner.t += dt;
  for (const [t, id, line] of DINNERLINES) if (t0 < t && dinner.t >= t) { const f = FRIENDS[id]; floatText(f.x, f.y - (f.top || 80) - 30, line); sound.tone(1400 + Math.random() * 300, 0.06, { vol: 0.025 }); }
  if (dinner.t < 15) return;
  dinner.on = false; G.locked = false; for (const id in dinner.home) { const [x, y] = dinner.home[id]; Object.assign(FRIENDS[id], { x, y }); } dinner.home = {};
  otter.joy = 3; sound.play('level'); burst('heart', TABLEX, QUAY - 110, 12, 90, 1.6, 8, '#e88d8d');
  UI.toast('Hutspot in the Meeuwenzaal', 'Everybody had seconds. Koos had thirds.', 'heart'); bus.emit('dinner'); UI.dirty = true; saveGame();
}
function buurtAmsNear() {
  const o = otter; if (o.mode !== 'land') return null;
  if (digging()) for (const q of TUIN) { const b = bed(q); if (Math.abs(o.x - q.x) > 36) continue; if (!b) return [8, { key: 'dig' + q.i, label: 'Dig a garden bed', act: () => dig(q) }]; if (b.s === 'ripe') return [8, { key: 'pull' + q.i, label: `Pull up the ${RES[q.veg].many}`, act: () => harvest(q) }]; }
  const dinnerOk = S.quests.tineke > 5 || (S.quests.tineke === 5 && !!S.active.tineke);
  if (dinnerOk && zaalBuilt() && !dinner.on && !conc.on && Math.abs(o.x - TABLEX) < 150 && Math.abs(o.y - QUAY) < 40) return [6, evening() ? { key: 'dinner', label: 'Cook hutspot for everybody', act: startDinner } : { key: 'dinnerwait', label: 'Hutspot is for the evening', act: waitEvening }];
  return null;
}
function updateBuurt(dt) {
  if (!icon.carrot) Object.assign(icon, VEGICONS);
  updateSkate(dt); updateDinner(dt);
  if (S.flags.tuinseeds && S.buurt) for (const b of S.buurt.beds) if (b && b.s === 'dug') b.s = 'dry'; // planted while you were away
}

// ================================ Pictures
function drawLake(c, L, R) { // on the frozen lake: the stall, lanterns, the start post; and the clock above Hubert while skating
  if (R < SKATE0 - 200 || L > FINISHX + 300) return; const n = sky.night * 0.45, m = a => mix(a, '#2c3048', n), t = G.t, ice = iceOut();
  if (S.flags.kzfinish && SKATE0 > L - 60 && SKATE0 < R + 60) { const y = Math.min(-5, groundY(SKATE0)); line(c, SKATE0, y, SKATE0, y - 76, m('#6b4a30'), 5); rrect(c, SKATE0 - 26, y - 92, 52, 22, 4); c.fillStyle = m('#f07a1e'); c.fill(); c.font = '700 11px ui-rounded, system-ui'; c.textAlign = 'center'; c.fillStyle = '#fff6df'; c.fillText('START', SKATE0, y - 77); c.textAlign = 'left'; }
  if (ice && S.flags.kzstall && KZX > L - 120 && KZX < R + 120) { // the koek-en-zopie
    const x = KZX, y = -5; rrect(c, x - 50, y - 44, 100, 44, 4); c.fillStyle = m('#b5845a'); c.fill(); rrect(c, x - 54, y - 48, 108, 8, 3); c.fillStyle = m('#8a5a38'); c.fill();
    for (const d of [-46, 42]) line(c, x + d, y - 48, x + d, y - 92, m('#6b4a30'), 4);
    for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? m('#f3ecdf') : m('#e0453a'); c.beginPath(); c.moveTo(x - 60 + i * 20, y - 88); c.lineTo(x - 40 + i * 20, y - 88); c.lineTo(x - 40 + i * 20, y - 78); c.quadraticCurveTo(x - 50 + i * 20, y - 72, x - 60 + i * 20, y - 78); c.closePath(); c.fill(); }
    c.fillStyle = m('#d8b15a'); c.beginPath(); c.moveTo(x - 64, y - 88); c.lineTo(x, y - 112); c.lineTo(x + 64, y - 88); c.closePath(); c.fill();
    for (const d of [-26, 4]) { rrect(c, x + d, y - 60, 14, 12, 3); c.fillStyle = m('#f3ecdf'); c.fill(); } if (Math.random() < 0.05) part('steam', x - 18, y - 62, rand(-4, 4), -rand(14, 24), 1.8, rand(5, 8), '#ffffff');
    c.font = '700 10px ui-rounded, system-ui'; c.textAlign = 'center'; c.fillStyle = m('#fff6df'); c.fillText('KOEK & ZOPIE', x, y - 20); if (S.buurt && S.buurt.best) c.fillText(fmtTime(S.buurt.best), x, y - 8); c.textAlign = 'left';
  }
  if (ice && S.flags.kzlanterns) for (const x of LANTERNS) { if (x < L - 40 || x > R + 40) continue; const y = -5, sw = Math.sin(t * 1.2 + x) * 0.08; line(c, x, y, x, y - 70, m('#6b4a30'), 3); c.save(); c.translate(x + 10, y - 66); c.rotate(sw); line(c, -10, 0, 0, 0, m('#6b4a30'), 2); line(c, 0, 0, 0, 6, m('#3a3330'), 1); fillEll(c, 0, 16, 9, 11, sky.night > 0.3 ? '#ffb35c' : m('#f07a1e')); line(c, -9, 16, 9, 16, 'rgba(120,60,20,.4)', 1); c.restore(); }
  if (S.flags.kzfinish && FINISHX > L - 120 && FINISHX < R + 120) { // the finish line, there all year
    const y = QUAY; for (const d of [-60, 60]) line(c, FINISHX + d, y, FINISHX + d, y - 120, m('#6b4a30'), 5);
    for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? m('#2f2a30') : m('#fff6df'); c.fillRect(FINISHX - 60 + i * 10, y - 120 + j * 10 + Math.sin(t * 2 + i * 0.6) * 2, 10, 10); }
    c.font = '700 11px ui-rounded, system-ui'; c.textAlign = 'center'; c.fillStyle = m('#f07a1e'); c.fillText('FINISH', FINISHX, y - 128); c.textAlign = 'left';
  }
  if (skate.on || skate.flash > 0) { const o = otter, s = fmtTime(skate.on ? skate.t : (S.buurt.best && skate.flash > 0 ? skate.t : 0)); c.font = '700 16px ui-rounded, system-ui'; c.textAlign = 'center'; rrect(c, o.x - 34, o.y - 132, 68, 24, 12); c.fillStyle = 'rgba(30,26,40,.45)'; c.fill(); c.fillStyle = '#fff6df'; c.fillText(s, o.x, o.y - 114); c.textAlign = 'left'; }
}
function lakeLights(lights, L, R) {
  if (!iceOut() || !S.flags.kzlanterns || R < SKATE0 || L > FINISHX) return;
  for (const x of LANTERNS) if (x > L - 120 && x < R + 120) lights.push([x + 10, -55, 70, 0.8, '#ffb35c', 0.3]);
  if (S.flags.kzstall && KZX > L - 200 && KZX < R + 200) lights.push([KZX, -50, 110, 0.8, '#ffd98a', 0.3]);
}
function drawTuin(c, L, R) { // the garden beds on the quay
  if (!(digging() || (S.buurt && S.buurt.beds.length)) || R < 66100 || L > 66450) return; const n = sky.night * 0.4, m = a => mix(a, '#2f3450', n), t = G.t;
  for (const q of TUIN) { const b = bed(q), x = q.x;
    if (!b) { if (digging()) { c.setLineDash([5, 5]); c.strokeStyle = m('#8a6a4a'); c.lineWidth = 2; c.strokeRect(x - 32, QUAY - 12, 64, 12); c.setLineDash([]); } continue; }
    rrect(c, x - 34, QUAY - 14, 68, 14, 3); c.fillStyle = m('#8a5a38'); c.fill(); rrect(c, x - 30, QUAY - 14, 60, 6, 3); c.fillStyle = m(b.s === 'wet' ? '#4a3424' : '#6a4a30'); c.fill();
    if (b.s === 'dug') continue;
    for (let i = 0; i < 4; i++) { const px = x - 22 + i * 15, sw = Math.sin(t * 1.5 + i + x) * 1.5;
      if (b.s === 'ripe') { // leaves, and the vegetable peeking out
        if (q.veg === 'carrot') { fillEll(c, px, QUAY - 14, 4, 3, m('#f07a1e')); for (const a of [-0.4, 0, 0.4]) line(c, px, QUAY - 15, px + Math.sin(a) * 12 + sw, QUAY - 29, m('#5a9a3a'), 2); }
        else if (q.veg === 'spud') { fillEll(c, px, QUAY - 15, 5, 4, m('#c9a06a')); for (const a of [-0.5, 0.5]) fillEll(c, px + a * 10 + sw, QUAY - 24, 5, 3, m('#5a9a3a')); }
        else { fillEll(c, px, QUAY - 16, 5, 5, m('#c08ab0')); line(c, px, QUAY - 20, px + sw, QUAY - 36, m('#6fae4a'), 2.4); line(c, px + 2, QUAY - 20, px + 6 + sw, QUAY - 32, m('#6fae4a'), 2.4); }
      } else line(c, px, QUAY - 14, px + sw * 0.5, QUAY - 20, m('#7fb05c'), 2);
    }
  }
  if (S.flags.tuinseeds) { const x = 66146; line(c, x, QUAY, x, QUAY - 40, m('#6b4a30'), 3); rrect(c, x - 22, QUAY - 54, 44, 16, 3); c.fillStyle = m('#f3ecdf'); c.fill(); c.font = '700 9px ui-rounded, system-ui'; c.textAlign = 'center'; c.fillStyle = m('#5a3a22'); c.fillText('MOESTUIN', x, QUAY - 43); c.textAlign = 'left'; }
}
function drawDinnerFront(c, L, R) { // the long table in the hall, in front of the neighbours sitting at it
  if (!dinner.on || TABLEX < L - 300 || TABLEX > R + 300) return; const t = G.t;
  c.save(); c.globalAlpha = zaal.fade; rrect(c, TABLEX - 150, QUAY - 34, 300, 8, 3); c.fillStyle = '#8a5a38'; c.fill(); c.fillStyle = '#f3ecdf'; c.fillRect(TABLEX - 146, QUAY - 34, 292, 14); for (const d of [-138, 132]) { c.fillStyle = '#6b4a30'; c.fillRect(TABLEX + d, QUAY - 22, 6, 22); }
  rrect(c, TABLEX - 16, QUAY - 54, 32, 22, 6); c.fillStyle = '#5b6678'; c.fill(); fillEll(c, TABLEX, QUAY - 54, 16, 4, '#e8a64a');
  if (Math.random() < 0.15) part('steam', TABLEX + rand(-8, 8), QUAY - 58, rand(-5, 5), -rand(18, 32), 1.8, rand(6, 10), '#ffffff');
  for (const id in DINERS) { const x = TABLEX + DINERS[id]; fillEll(c, x, QUAY - 36, 10, 3, '#fff6df'); fillEll(c, x, QUAY - 37, 6, 2, '#e8a64a'); }
  c.restore();
}
function drawMuts(c) { // in head space: an orange knitted bobble hat
  c.save(); c.rotate(-0.1); c.fillStyle = '#f07a1e'; c.beginPath(); c.moveTo(-14, -8); c.quadraticCurveTo(-13, -30, 0, -31); c.quadraticCurveTo(13, -30, 14, -8); c.closePath(); c.fill();
  rrect(c, -15, -12, 30, 7, 3); c.fillStyle = '#fff6df'; c.fill(); for (const x of [-8, 0, 8]) line(c, x, -28, x, -14, 'rgba(160,70,10,.35)', 1.4); fillEll(c, 0, -33, 6, 6, '#fff6df'); c.restore();
}
