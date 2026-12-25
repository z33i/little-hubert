'use strict';
// Spiaggia del Sole, the beach below Portodolce: sunbeds under striped umbrellas (lie down, sunscreen, a fruit cocktail
// and fries, brought by Lucia), and the sandcastle game: drop one floor of sand at a time onto the one below.

const SUNBEDS = [72660, 72840, 73020], CASTLEX = 73330, LIDOX = 72520, CASTLEMAX = 8, CFLOOR = 14;
QUESTS.lucia = [
  { title: 'Try a sunbed', need: { event: 'sunbathe', n: 1 },
    ask: ['Ciao! I am Lucia. Gelato in the town, sunbeds on the beach. Both mine.', 'Go down to the beach and lie on a sunbed. Put on sunscreen first! Then I bring you a fruit cocktail and fries. Lucia service!'],
    done: ['Look at you, shiny and happy, like a little lizard on a warm rock.', 'These are for you. Heart sunglasses. Very Portodolce.'], reward: { shell: 6, outfit: 'sunnies', text: 'A day on the sunbed' } },
  { title: 'The sandcastle contest', need: { event: 'sandcastle', n: 1, test: d => d.n >= 6 },
    ask: ['Every summer Portodolce has a sandcastle contest. The winner gets a free gelato all year.', 'Build a castle on the beach, six floors or more. I will be the judge. I am very fair. Mostly.'],
    done: ['Six floors! The crabs are already moving in.', 'You win. Free gelato forever. Well, I give you pearls instead. Gelato melts.'], reward: { shell: 10, pearl: 2, text: 'Winner of the sandcastle contest' } },
];
OUTFITS.sunnies = 'Heart sunglasses'; GIVER.sunnies = 'lucia';
MORE_HINTS.push(
  { id: 'sunbed', text: 'On the beach, press E by a sunbed to lie down. Then press E for sunscreen, a fruit cocktail and fries.', when: () => !!S.zones.spiaggia && !sun.on, done: () => !!ita().sunned },
  { id: 'castlegame', text: 'Press E by the bucket and spade on the beach to build a sandcastle. Press Space to drop each floor right on top of the last one.', when: () => !!S.zones.spiaggia && !castle.on, done: () => ita().best > 0 },
);
{ const list = [
  { id: 'sunbathe', text: 'Relax on a sunbed with sunscreen', ev: 'sunbathe', n: 1, r: 2, when: () => !!S.zones.spiaggia },
  { id: 'castle5', text: 'Build a sandcastle 5 floors high', ev: 'sandcastle', n: 1, r: 3, test: d => d.n >= 5, when: () => !!S.zones.spiaggia },
]; TASKS.push(...list); for (const t of list) TASK[t.id] = t; }

// ================================ The sunbeds
const sun = { on: false, bed: 0, t: 0, rub: 0, cream: false, creamT: 0, drink: 0, fries: 0, had: 0, flip: false, counted: false, warned: false, bring: 0, pend: null };
const bedTop = i => groundY(SUNBEDS[i]) - 24;
function startSun(i) {
  const o = otter; Object.assign(sun, { on: true, bed: i, t: 0, rub: 0, cream: false, creamT: 0, drink: 0, fries: 0, had: 0, flip: false, counted: false, warned: false, bring: 0, pend: null });
  Object.assign(o, { x: SUNBEDS[i] - 10, y: bedTop(i) - 9, vx: 0, vy: 0, face: 1, angle: 0 }); setMode('nap'); Object.assign(o, { sunbed: true, floating: 1 }); sound.play('pop', 0.5);
  floatText(o.x, o.y - 70, pick(['Warm sand, warm sun, a soft sunbed. Ahh.', 'Hubert stretches out under the umbrella.', 'Nothing to do but listen to the waves.']));
}
function endSun(quiet) {
  const o = otter; sun.on = false; o.sunbed = false; if (quiet) return;
  setMode('land'); const x = SUNBEDS[sun.bed] + 60; Object.assign(o, { x, y: groundY(x), face: 1 });
  floatText(o.x, o.y - 90, sun.cream ? 'Relaxed from ear to tail.' : 'Hubert is a little pink. Next time: sunscreen!'); UI.dirty = true;
}
function rubCream() { sun.rub = 2.2; sound.hiss(0.5, 2600, 0.08); floatText(otter.x, otter.y - 80, 'Splodge! Rub, rub, rub…'); }
function orderBeach(what) {
  if (!payShells(2)) return; sun.bring = 1.4; sun.pend = what; sound.play('ui');
  floatText(otter.x, otter.y - 80, what === 'drink' ? 'Lucia, a fruit cocktail per favore!' : 'Lucia, some fries per favore!');
}
function deliver() {
  if (sun.pend === 'drink') sun.drink = 4; else sun.fries = 6; sound.play('pop'); const x = SUNBEDS[sun.bed] + 70;
  floatText(x, groundY(x) - 90, sun.pend === 'drink' ? 'Lucia scurries over with a cocktail. It has a little umbrella!' : 'A paper cone of hot, salty fries!'); sun.pend = null;
}
function sip() {
  sun.drink--; sun.flip = true; otter.joy = 2.4; sound.tone(520, 0.25, { vol: 0.04, slide: 300 });
  floatText(otter.x, otter.y - 80, pick(['Slurp. Pineapple and coconut!', 'The little umbrella tickles his nose.', 'Cold and fruity. Pure holiday.', 'Mmm, mango and lime.']));
  if (!sun.drink) { sun.had |= 1; perfectDay(); }
}
function munch() {
  sun.fries--; sun.flip = false; otter.joy = 2.4; sound.play('pickup', 1.3);
  floatText(otter.x, otter.y - 80, pick(['Crispy, salty, perfect.', 'One fry for Hubert, one fry for... also Hubert.', 'Crunch. Crunch. Crunch.', 'A seagull looks hopeful. No.']));
  if (!sun.fries) { sun.had |= 2; perfectDay(); }
}
function perfectDay() {
  if (sun.had !== 3 || !sun.cream || ita().beachDay === S.day) return; ita().beachDay = S.day; give('shell', 4);
  UI.toast('A perfect beach day', 'Sunscreen, a fruit cocktail and fries in the sun. 4 shells.', 'heart'); sound.play('level'); saveGame();
}
function sunPrompt() {
  if (sun.rub > 0) return { key: 'rub', label: 'Rubbing in sunscreen…', act: () => {} };
  if (sun.bring > 0) return { key: 'bring', label: 'Lucia is on her way…', act: () => {} };
  if (!sun.cream) return { key: 'cream', label: 'Put on sunscreen', act: rubCream };
  if (!sun.drink && !(sun.had & 1)) return { key: 'drink', label: 'Order a fruit cocktail (2 shells)', act: () => orderBeach('drink') };
  if (!sun.fries && !(sun.had & 2)) return { key: 'fries', label: 'Order fries (2 shells)', act: () => orderBeach('fries') };
  if (sun.drink && (!sun.fries || !sun.flip)) return { key: 'sip' + sun.drink, label: 'Sip the cocktail', act: sip };
  if (sun.fries) return { key: 'fry' + sun.fries, label: 'Eat some fries', act: munch };
  return { key: 'again', label: 'Order another fruit cocktail (2 shells)', act: () => { sun.had &= 2; orderBeach('drink'); } };
}
function updateSun(dt) {
  const o = otter; if (!sun.on) return;
  if (o.mode !== 'nap' || !o.sunbed) return endSun(true); // a new river, or something else moved the otter
  sun.t += dt; if (sun.bring > 0 && (sun.bring -= dt) <= 0) deliver(); o.y = bedTop(sun.bed) - 9;
  if (sun.rub > 0) { sun.rub -= dt; if (Math.random() < dt * 14) part('spark', o.x + rand(-26, 26), o.y - rand(4, 16), rand(-10, 10), -rand(4, 14), 0.6, 3, '#ffffff');
    if (sun.rub <= 0) { sun.cream = true; sun.creamT = sun.t; o.joy = 3; sound.play('chime'); floatText(o.x, o.y - 80, pick(['Cool, coconutty sunscreen. Ahh, bliss.', 'Every whisker protected. Now: pure relaxing.'])); } }
  if (sun.cream && !sun.counted && sun.t - sun.creamT > 4) { sun.counted = true; ita().sunned = true; bus.emit('sunbathe'); UI.dirty = true; burst('heart', o.x, o.y - 50, 4, 40, 1.4, 7, '#e88d8d'); floatText(o.x, o.y - 90, 'Hubert is really, really enjoying this.'); }
  if (!sun.cream && !sun.warned && sun.t > 15) { sun.warned = true; floatText(o.x, o.y - 80, 'Hubert is turning a little pink. Sunscreen!'); }
  if (sun.cream && Math.random() < dt * 0.08) floatText(o.x, o.y - 70, pick(['Ahhh…', 'Mmmm.', 'This is the life.', '*happy otter noises*']));
  if (sun.t > 0.6 && sun.rub <= 0 && (input.x || input.y || input.jump)) endSun(false);
}

// ================================ The sandcastle game
const castle = { on: false, fl: [], x: 0, w: 0, dir: 1, sp: 0, word: '', wordT: 0, fall: [] };
function startCastle() {
  Object.assign(castle, { on: true, fl: [{ x: CASTLEX, w: 120 }], dir: 1, word: '', wordT: 0, fall: [] }); nextFloor(); G.locked = true;
  Object.assign(otter, { x: CASTLEX - 110, vx: 0, face: 1 }); otter.y = groundY(otter.x); sound.play('ui');
  floatText(CASTLEX, groundY(CASTLEX) - 120, 'Press Space to drop the sand. Walk away to stop.');
}
function nextFloor() { const top = castle.fl[castle.fl.length - 1]; castle.w = top.w; castle.x = CASTLEX - 90; castle.dir = 1; castle.sp = 80 + castle.fl.length * 16; }
function dropFloor() {
  const top = castle.fl[castle.fl.length - 1], d = castle.x - top.x, y = groundY(CASTLEX) - castle.fl.length * CFLOOR;
  if (Math.abs(d) < 4) { castle.fl.push({ x: top.x, w: top.w }); castle.word = 'Perfect!'; castle.wordT = 0.8; sound.play('chime'); }
  else { const a = Math.max(castle.x - castle.w / 2, top.x - top.w / 2), b = Math.min(castle.x + castle.w / 2, top.x + top.w / 2);
    if (b - a < 10) { castle.fall.push({ x: castle.x, w: castle.w, y, vy: 0 }); sound.play('no'); return endCastle(true); }
    const cut = d > 0 ? [b, castle.x + castle.w / 2] : [castle.x - castle.w / 2, a]; castle.fall.push({ x: (cut[0] + cut[1]) / 2, w: cut[1] - cut[0], y, vy: 0 });
    castle.fl.push({ x: (a + b) / 2, w: b - a }); castle.word = ''; sound.play('build', 0.8); }
  burst('dust', castle.x, y, 6, 50, 0.6, 4, '#e8d29a');
  if (castle.fl.length - 1 >= CASTLEMAX) return endCastle(false); nextFloor();
}
function endCastle(crumbled) {
  castle.on = false; G.locked = false; const n = castle.fl.length - 1; if (!n) return;
  ita().castle = { day: S.day, fl: castle.fl.slice() }; const best = n > ita().best; ita().best = Math.max(ita().best, n);
  floatText(CASTLEX, groundY(CASTLEX) - n * CFLOOR - 70, n >= CASTLEMAX ? 'A real sandcastle, with towers and a flag!' : crumbled ? `Whoops, that one slid off. ${n} floors!` : `A sandcastle ${n} floors high!`);
  if (n >= CASTLEMAX) { sound.play('level'); burst('confetti', CASTLEX, groundY(CASTLEX) - 150, 20, 90, 1.6, 5, ['#e0453a', '#fff6df', '#2f8ac8']); if (!ita().king) { ita().king = true; give('pearl', 1); UI.toast('Sandcastle king', 'Eight floors, two towers and a flag. 1 pearl.', 'heart'); } }
  else if (best) sound.play('chime');
  otter.joy = 2; bus.emit('sandcastle', { n }); UI.dirty = true; saveGame();
}
function updateCastle(dt) {
  castle.wordT -= dt; for (const f of castle.fall) { f.vy += 600 * dt; f.y += f.vy * dt; } castle.fall = castle.fall.filter(f => f.y < groundY(CASTLEX) + 40);
  if (!castle.on) return;
  if (Math.abs(input.x) > 0.5) return endCastle(false); // walk away to stop
  castle.x += castle.dir * castle.sp * dt; if (castle.x > CASTLEX + 90) castle.dir = -1; else if (castle.x < CASTLEX - 90) castle.dir = 1;
  if (input.jump || input.act) dropFloor();
}

// ================================ Every moment
function beachNear() {
  const o = otter; if (sun.on) return [-100, sunPrompt()]; if (o.mode !== 'land' || castle.on) return null;
  for (let i = 0; i < SUNBEDS.length; i++) if (Math.abs(o.x - SUNBEDS[i]) < 40) return [16, { key: 'bed' + i, label: 'Lie down on the sunbed', act: () => startSun(i) }];
  if (Math.abs(o.x - (CASTLEX - 80)) < 40) return [16, { key: 'castle', label: 'Build a sandcastle', act: startCastle }];
  return null;
}
function updateBeach(dt) { updateSun(dt); updateCastle(dt); }

// ================================ Pictures
function drawSunOtter(c, o, t) { // on his back on the sunbed, sunscreen sheen once it's on
  c.save(); c.translate(0, o.y - 6 - (surfaceY(o.x) + 3)); drawFloat(c, o, t); c.restore();
  if (sun.cream) { c.save(); c.globalAlpha = 0.35; fillEll(c, o.x + 4, o.y - 6, 18, 4, '#ffffff'); c.restore(); }
}
function drawSunnies(c) { // in head space: heart-shaped pink sunglasses
  const heart = (x, y, s) => { c.beginPath(); c.moveTo(x, y + s * 0.9); c.bezierCurveTo(x - s * 1.4, y - s * 0.1, x - s * 0.6, y - s * 1.2, x, y - s * 0.4); c.bezierCurveTo(x + s * 0.6, y - s * 1.2, x + s * 1.4, y - s * 0.1, x, y + s * 0.9); c.fill(); };
  line(c, 0, -4, -11, -5, '#d84a7a', 1.6); c.fillStyle = '#e8508a'; heart(6, -3, 5.4); c.fillStyle = '#5a2a4a'; heart(6, -3, 3.6); fillEll(c, 4.6, -4.6, 1, 0.7, 'rgba(255,255,255,.7)');
}
function drawUmbrella(c, x, y, cols, t) {
  line(c, x, y, x, y - 118, '#e6e0d4', 3); const sw = Math.sin(t * 0.8 + x) * 0.03;
  c.save(); c.translate(x, y - 118); c.rotate(sw); for (let i = 0; i < 6; i++) { c.fillStyle = cols[i % 2]; c.beginPath(); c.moveTo(0, -8); c.lineTo(-66 + i * 22, 14); c.quadraticCurveTo(-55 + i * 22, 20, -44 + i * 22, 14); c.closePath(); c.fill(); } fillEll(c, 0, -9, 3, 3, '#e6e0d4'); c.restore();
}
function drawSunbed(c, x, y, m) {
  for (const k of [-46, 42]) line(c, x + k, y - 24, x + k + (k < 0 ? -4 : 4), y, m('#e6e0d4'), 3);
  rrect(c, x - 56, y - 28, 104, 7, 3); c.fillStyle = m('#2f8ac8'); c.fill(); for (let i = 0; i < 5; i++) { c.fillStyle = m('#fff6df'); c.fillRect(x - 50 + i * 20, y - 28, 8, 7); }
  c.save(); c.translate(x - 56, y - 26); c.rotate(-0.5); rrect(c, -30, -6, 32, 7, 3); c.fillStyle = m('#2f8ac8'); c.fill(); c.restore(); // the raised head end
}
function drawBeach(c, L, R) { // behind Hubert: the lido kiosk, sunbeds and umbrellas, the side tables, the sandcastle
  if (R < LIDOX - 200 || L > 74200) return; const n = sky.night * 0.45, m = a => mix(a, '#2c3048', n), t = G.t;
  atI(c, L, R, LIDOX, 80, c => { rrect(c, -46, -70, 92, 70, 6); c.fillStyle = m('#f3e6c8'); c.fill(); for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? m('#fff6df') : m('#2f8ac8'); c.fillRect(-50 + i * 20, -84, 20, 16); }
    c.font = '700 11px ui-rounded, system-ui'; c.textAlign = 'center'; c.fillStyle = m('#2f6a9a'); c.fillText('LIDO LUCIA', 0, -40); c.font = '700 8px ui-rounded, system-ui'; c.fillText('COCKTAILS · FRIES', 0, -26); c.textAlign = 'left'; });
  SUNBEDS.forEach((x, i) => { if (x < L - 120 || x > R + 120) return; const y = groundY(x); drawSunbed(c, x, y, m); drawUmbrella(c, x - 40, y, i % 2 ? [m('#f2a03a'), m('#fff6df')] : [m('#e0453a'), m('#fff6df')], t);
    if (sun.on && sun.bed === i) { const tx = x + 70, ty = groundY(tx); line(c, tx, ty, tx, ty - 26, m('#c8a070'), 3); fillEll(c, tx, ty - 27, 15, 3.4, m('#c8a070'));
      if (sun.cream) { rrect(c, tx - 12, ty - 42, 7, 14, 2); c.fillStyle = '#f6e06a'; c.fill(); }
      if (sun.drink) { c.fillStyle = 'rgba(230,240,250,.85)'; c.beginPath(); c.moveTo(tx - 2, ty - 46); c.lineTo(tx + 10, ty - 46); c.lineTo(tx + 4, ty - 36); c.closePath(); c.fill(); line(c, tx + 4, ty - 36, tx + 4, ty - 30, 'rgba(230,240,250,.85)', 1.6);
        c.fillStyle = '#f2853a'; c.beginPath(); c.moveTo(tx, ty - 45); c.lineTo(tx + 8, ty - 45); c.lineTo(tx + 4, ty - 45 + 8 * sun.drink / 4); c.closePath(); c.fill(); line(c, tx + 7, ty - 46, tx + 11, ty - 56, '#3a3330', 1); c.fillStyle = '#e8508a'; c.beginPath(); c.moveTo(tx + 5, ty - 56); c.quadraticCurveTo(tx + 11, ty - 62, tx + 17, ty - 56); c.closePath(); c.fill(); }
      if (sun.fries) { c.fillStyle = '#e0453a'; c.beginPath(); c.moveTo(tx + 8, ty - 30); c.lineTo(tx + 20, ty - 30); c.lineTo(tx + 17, ty - 42); c.lineTo(tx + 11, ty - 42); c.closePath(); c.fill(); for (let k = 0; k < sun.fries; k++) line(c, tx + 11 + k, ty - 42, tx + 10 + k * 1.4, ty - 48 - (k % 2) * 3, '#f6d26a', 1.6); } }
  });
  atI(c, L, R, CASTLEX - 80, 30, c => { c.fillStyle = m('#e0453a'); c.beginPath(); c.moveTo(-10, 0); c.lineTo(-12, -16); c.lineTo(10, -16); c.lineTo(8, 0); c.closePath(); c.fill(); line(c, -12, -16, 0, -24, m('#3a3330'), 1.4); line(c, 0, -24, 10, -16, m('#3a3330'), 1.4); line(c, 16, 0, 22, -26, m('#c8a070'), 2.4); fillEll(c, 15, -2, 5, 3, m('#2f8ac8')); });
  const fl = castle.on || castle.fall.length ? castle.fl : ita().castle && ita().castle.day === S.day ? ita().castle.fl : null; if (fl && CASTLEX + 160 > L && CASTLEX - 160 < R) drawSandcastle(c, fl, m, t);
}
function drawSandcastle(c, fl, m, t) {
  const gy = groundY(CASTLEX), sand = m('#e8cf94'), dark = m('#cfb378');
  fl.forEach((f, i) => { const y = gy - (i + 1) * CFLOOR; rrect(c, f.x - f.w / 2, y, f.w, CFLOOR + 1, 3); c.fillStyle = i ? sand : dark; c.fill(); line(c, f.x - f.w / 2 + 3, y + CFLOOR - 2, f.x + f.w / 2 - 3, y + CFLOOR - 2, dark, 1.4); if (i && f.w > 24) { c.fillStyle = dark; c.fillRect(f.x - 3, y + 4, 6, 7); } });
  const top = fl[fl.length - 1], ty = gy - fl.length * CFLOOR, n = fl.length - 1;
  if (!castle.on && n) for (let k = -1; k <= 1; k++) if (top.w > 18) { c.fillStyle = sand; c.fillRect(top.x + k * top.w / 3 - 4, ty - 7, 8, 8); }
  if (!castle.on && n >= CASTLEMAX) { const base = fl[1]; for (const s of [-1, 1]) { const x = base.x + s * (base.w / 2 - 6); rrect(c, x - 9, gy - 104, 18, 104, 3); c.fillStyle = sand; c.fill(); c.fillStyle = dark; c.fillRect(x - 3, gy - 70, 6, 8); for (const k of [-6, 0, 6]) { c.fillStyle = sand; c.fillRect(x + k - 2.5, gy - 110, 5, 7); } }
    line(c, top.x, ty - 6, top.x, ty - 44, m('#6b4a30'), 2); c.fillStyle = '#e0453a'; c.beginPath(); c.moveTo(top.x, ty - 44); c.lineTo(top.x + 18 + Math.sin(t * 5) * 2, ty - 38); c.lineTo(top.x, ty - 32); c.closePath(); c.fill(); }
  for (const f of castle.fall) { rrect(c, f.x - f.w / 2, f.y, f.w, CFLOOR, 3); c.fillStyle = sand; c.fill(); }
  if (castle.on) { const y = gy - fl.length * CFLOOR - CFLOOR - 14; rrect(c, castle.x - castle.w / 2, y, castle.w, CFLOOR, 3); c.fillStyle = m('#f0dca8'); c.fill(); line(c, castle.x, y - 4, castle.x, y - 22, m('#c8a070'), 2);
    c.font = '700 12px ui-rounded, system-ui'; c.textAlign = 'center'; c.fillStyle = '#fff6df'; c.fillText(`${n} / ${CASTLEMAX}`, CASTLEX, gy - 190); if (castle.wordT > 0) { c.fillStyle = '#ffd98a'; c.fillText(castle.word, CASTLEX, gy - 210); } c.textAlign = 'left'; }
}
function drawBeachFront(c, L, R) {}
function beachLights(add) { add(LIDOX, -80, 90, 0.75, '#ffd98a', 0.2); }
