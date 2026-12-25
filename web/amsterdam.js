'use strict';
// Amsterdam, past the IJsselmeer: quays and grachten, narrow houses leaning together, bridges with bicycles,
// Koos the coot, who builds his nest from whatever falls into the canal, and a stage on the Prinsengracht,
// where Guus Meeuwis gives a concert once it is built. The melodies and words of the songs are our own.
// His concert hall at the end of the last quay is in hall.js; on rainy and snowy evenings he plays there instead.

const AMS = { a: 64630, b: AMSEND, quays: [[64630, 65700], [66100, 66900], [67620, 68400], [68800, AMSEND]], canals: [[65700, 66100], [66900, 67620], [68400, 68800]], boatY: -24 };
const CSX = 64960, CHURCH = 67990, BIKERACK = 65470, TULIPS = 66520, NEST = 65684, STAGEX = 67260, STAGEY = -20, QUAY = -32;
const amsHere = () => smooth(AMS.a - 900, AMS.a, G.cam.x);
const inAms = () => otter.x > AMS.a - 300;
platforms.push({ x: 65900, w: 440, y: QUAY, type: 'dutch', id: 'brug1' }, { x: STAGEX, w: 240, y: STAGEY, type: 'dutch', id: 'stage' }, { x: 68560, w: 180, y: AMS.boatY, type: 'dutch', id: 'woonboot' });
KEEP.push([66140, 66400, 'land'], [CSX - 300, CSX + 300, 'land'], [BIKERACK - 70, BIKERACK + 70, 'land'], [TULIPS - 60, TULIPS + 60, 'land'], [65690, 66110, 'float'], [66890, 67630, 'float'], [68390, 68810, 'float']);

FRIENDS.koos = { name: 'Koos', kind: 'Coot', x: 65630, y: groundY(65630), r: 95, pitch: 1.45, col: '#26262a', top: 46, dutch: true };
SOAK.koos = ['I live IN the canal, friend. You will have to try harder.', 'Ha! Wet coot, happy coot.'];
SMALLTALK.koos = ['Everybody thinks a nest is made of twigs. Mine has a bicycle bell in it. And a sock.', 'Every year they fish thousands of bikes out of the canals. Thousands! Where do the people come from? Where do the bikes go?', 'The houses lean because the ground is soft. I lean because I am tired.', 'Coots are not ducks. We have lobed feet. Look. LOOK at them.'];
QUESTS.koos = [
  { title: 'Fish 4 bikes out of the canals', need: { event: 'bike', n: 4 },
    ask: ['Psst! Down here. By the nest. The beautiful nest.', 'I am Koos. I am a coot. I build nests from what the city drops in the water. But there are so many bicycles down there now that my children cannot swim.', 'You are a diver, I can tell by the whiskers. Dive down in the canals and bring the bikes up. They go in the rack by my nest.'],
    done: ['Four bikes! Up on the rack, all shiny and dripping.', 'Somebody will be very happy tomorrow. Somebody will also be very confused.'], reward: { shell: 10, pearl: 1, text: 'The canals are a bit tidier' } },
  { title: 'Soft things for Koos’ nest', need: { items: { wool: 3 } },
    ask: ['My nest is very strong. Very modern. Very uncomfortable.', 'The sheep on the polder have the softest wool. Three tufts, and my eggs will sleep like little kings.'],
    done: ['Ohhh. Soft. So soft. I may never leave it.', 'Here. I found these in the canal. I find everything in the canal.'], reward: { shell: 10, crystal: 2 } },
];
{ const list = [
  { id: 'tulips', text: 'Smell the tulips in Amsterdam', ev: 'tulips', n: 1, r: 1, when: () => !!S.zones.amsterdam },
  { id: 'singalong', text: 'Sing along at Guus’ concert', ev: 'singalong', n: 3, r: 3, when: () => S.quests.guus >= 4 },
]; TASKS.push(...list); for (const t of list) TASK[t.id] = t; }
MORE_HINTS.push(
  { id: 'bikes', text: 'The bikes lie at the bottom of the canals. Dive down and swim close to one to bring it up.', when: () => !!S.active.koos && !S.quests.koos && inAms(), done: () => S.quests.koos > 0 },
  { id: 'stagewait', text: 'Guus plays when the lanterns are lit. Press E by the stage to wait for the evening.', when: () => concertDue() && !evening() && Math.abs(otter.x - stageAt()[0]) < 900, done: () => S.quests.guus > 4 },
);
const BIKES = [65800, 66010, 67000, 67480, 68470, 68720].map((x, i) => ({ id: i, x }));
for (const [type, xs] of [['flower', [64700, 66460, 66760, 67700, 68930, 69640]], ['shell', [65850, 67100, 68650]], ['pebble', [65950, 67400]]])
  for (const x of xs) nodes.push({ type, x, y: groundY(x) - (type === 'flower' ? 0 : 5), t: 0, ph: hash(x) * TAU, pop: 1 });

// ================================ The houses along the quays
const HOUSECOL = ['#7a3b2e', '#8a4a32', '#5a2e26', '#2f3a34', '#3a3330', '#b5654a', '#9a5a3a', '#d9c7a8', '#6a3a30'];
const CANALHOUSES = []; { let k = 0;
  for (const [a, b] of AMS.quays) { let x = a + 46; while (x < Math.min(b, AMSEND) - 46) {
    if ((x > CSX - 320 && x < CSX + 320) || (x > CHURCH - 90 && x < CHURCH + 90) || (x > 69000 && x < 69600)) { x += 40; continue; } // 69000-69600: the hall
    const w = 64 + Math.floor(hash(k + 500) * 4) * 10; CANALHOUSES.push({ x: x + w / 2, w, h: 170 + Math.floor(hash(k + 510) * 5) * 22, col: HOUSECOL[Math.floor(hash(k + 520) * HOUSECOL.length)], g: Math.floor(hash(k + 530) * 4), lean: (hash(k + 540) - 0.5) * 0.03, k }); x += w + 2; k++; } } }
function drawCanalHouse(c, h, n) {
  const { w } = h, H = h.h, m = col => mix(col, '#262a44', n), light = h.col === '#d9c7a8'; c.save(); c.translate(h.x, QUAY + 3); c.transform(1, 0, h.lean, 1, 0, 0);
  c.fillStyle = m(h.col); c.fillRect(-w / 2, -H, w, H + 4); const trim = m(light ? '#8a6a4a' : '#f4efe4');
  c.beginPath(); // the gable
  if (h.g === 0) { const s = w / 8; c.moveTo(-w / 2, -H); for (let i = 0; i < 3; i++) { c.lineTo(-w / 2 + i * s, -H - (i + 1) * 16); c.lineTo(-w / 2 + (i + 1) * s, -H - (i + 1) * 16); } c.lineTo(-s, -H - 64); c.lineTo(s, -H - 64); for (let i = 2; i >= 0; i--) { c.lineTo(w / 2 - (i + 1) * s, -H - (i + 1) * 16); c.lineTo(w / 2 - i * s, -H - (i + 1) * 16); } c.lineTo(w / 2, -H); }
  else if (h.g === 1) { c.moveTo(-w / 2, -H); c.quadraticCurveTo(-w / 2 + 4, -H - 22, -w * 0.22, -H - 26); c.lineTo(-w * 0.22, -H - 66); c.quadraticCurveTo(0, -H - 80, w * 0.22, -H - 66); c.lineTo(w * 0.22, -H - 26); c.quadraticCurveTo(w / 2 - 4, -H - 22, w / 2, -H); }
  else if (h.g === 2) { c.moveTo(-w / 2, -H); c.bezierCurveTo(-w / 2, -H - 40, -w * 0.3, -H - 46, -w * 0.18, -H - 60); c.quadraticCurveTo(0, -H - 76, w * 0.18, -H - 60); c.bezierCurveTo(w * 0.3, -H - 46, w / 2, -H - 40, w / 2, -H); }
  else { c.moveTo(-w / 2, -H); c.lineTo(0, -H - 48); c.lineTo(w / 2, -H); }
  c.closePath(); c.fillStyle = m(h.col); c.fill(); c.strokeStyle = trim; c.lineWidth = 2.4; c.stroke();
  line(c, 0, -H - (h.g === 3 ? 36 : 54), 10, -H - (h.g === 3 ? 36 : 54), trim, 3); // the hoisting beam
  const cols = w > 80 ? 3 : 2, cw = w / cols; for (let y = -H + 18; y < -46; y += 40) for (let i = 0; i < cols; i++) {
    const x = -w / 2 + cw * (i + 0.5), lit = n > 0.3 && hash(h.k * 7 + i + y) > 0.55; rrect(c, x - 9, y, 18, 26, 2); c.fillStyle = lit ? '#ffd98a' : m('#3a4a58'); c.fill(); c.strokeStyle = trim; c.lineWidth = 2; c.stroke(); line(c, x - 9, y + 12, x + 9, y + 12, trim, 1.4); }
  const dx = h.k % 2 ? -w / 4 : w / 4; rrect(c, dx - 10, -40, 20, 40, 4); c.fillStyle = m(['#2f5a3a', '#1f3a5a', '#5a1f24', '#2a2a2e'][h.k % 4]); c.fill(); c.strokeStyle = trim; c.lineWidth = 2; c.stroke(); fillEll(c, dx, -46, 6, 3, n > 0.3 ? '#ffd98a' : m('#9fc6d8'));
  c.restore();
}
function drawCentraal(c, n) { // the great station by the water, with its two towers and a clock
  const m = col => mix(col, '#262a44', n); c.save(); c.translate(CSX, QUAY + 3);
  c.fillStyle = m('#8a4a32'); c.fillRect(-260, -150, 520, 154); c.fillStyle = m('#6a3a2a'); for (let x = -250; x < 250; x += 36) { rrect(c, x, -130, 22, 40, 11); c.fill(); rrect(c, x, -70, 22, 44, 11); c.fill(); }
  for (let x = -250; x < 250; x += 36) { rrect(c, x + 3, -127, 16, 34, 8); c.fillStyle = n > 0.3 ? '#ffd98a' : m('#9fb8c8'); c.fill(); }
  c.fillStyle = m('#5a2e26'); c.beginPath(); c.moveTo(-270, -150); c.lineTo(-240, -196); c.lineTo(240, -196); c.lineTo(270, -150); c.fill();
  for (const x of [-110, 110]) { c.fillStyle = m('#8a4a32'); c.fillRect(x - 32, -280, 64, 140); c.fillStyle = m('#3a4a44'); c.beginPath(); c.moveTo(x - 36, -280); c.lineTo(x, -330); c.lineTo(x + 36, -280); c.fill(); line(c, x, -330, x, -350, m('#d9a75e'), 3); fillEll(c, x, -352, 4, 4, m('#f2c24e')); }
  fillEll(c, -110, -240, 20, 20, m('#f4efe4')); fillEll(c, -110, -240, 17, 17, m('#2f3a44')); const a = (S.time * TAU * 2) - Math.PI / 2; line(c, -110, -240, -110 + Math.cos(a) * 13, -240 + Math.sin(a) * 13, '#f2c24e', 2); line(c, -110, -240, -110 + Math.cos(a / 12) * 9, -240 + Math.sin(a / 12) * 9, '#f2c24e', 2.4);
  rrect(c, 90, -250, 40, 26, 3); c.fillStyle = m('#2f3a44'); c.fill(); for (let i = 0; i < 3; i++) line(c, 94 + i * 12, -246, 102 + i * 12, -230, m('#d9a75e'), 1.6);
  rrect(c, -60, -64, 120, 64, 30); c.fillStyle = m('#3a2a22'); c.fill(); c.font = '700 13px ui-rounded, system-ui'; c.textAlign = 'center'; c.fillStyle = m('#f2c24e'); c.fillText('CENTRAAL', 0, -164); c.textAlign = 'left';
  c.restore();
}
function drawChurch(c, n) { // a tall church tower with a blue and gold crown
  const m = col => mix(col, '#262a44', n); c.save(); c.translate(CHURCH, QUAY + 3);
  c.fillStyle = m('#8a4a32'); c.fillRect(-46, -250, 92, 254); c.fillStyle = m('#b8a88a'); c.fillRect(-36, -340, 72, 92); c.fillStyle = m('#5a4a3a'); c.fillRect(-26, -410, 52, 72);
  for (const y of [-220, -150, -300, -380]) { rrect(c, -8, y, 16, 30, 8); c.fillStyle = n > 0.3 ? '#ffd98a' : m('#3a4a58'); c.fill(); }
  c.fillStyle = m('#2f4f8a'); c.beginPath(); c.moveTo(-26, -410); c.quadraticCurveTo(-24, -440, 0, -446); c.quadraticCurveTo(24, -440, 26, -410); c.fill();
  fillEll(c, 0, -452, 9, 9, m('#f2c24e')); line(c, 0, -460, 0, -486, m('#f2c24e'), 3); for (let i = 0; i < 5; i++) fillEll(c, -18 + i * 9, -428, 2.6, 2.6, m('#f2c24e'));
  fillEll(c, 0, -280, 16, 16, m('#f4efe4')); fillEll(c, 0, -280, 13, 13, m('#2f3a44'));
  c.restore();
}
function drawAmsSky(c, L, w, k, far) { // the city far away: gables, a dome, towers and a crane
  const off = G.cam.x * 0.12; c.globalAlpha = k; c.fillStyle = css(far); c.beginPath(); c.moveTo(L - 10, 8);
  for (let x = -10; x <= w + 30; x += 22) { const i = Math.floor((x + off) / 22), h = 30 + hash(i + 900) * 26, X = L + x; c.lineTo(X, -h + 10); c.lineTo(X + 6, -h); c.lineTo(X + 16, -h); c.lineTo(X + 22, -h + 10); }
  c.lineTo(L + w + 30, 8); c.fill();
  for (let i = 0; i < 4; i++) { const xs = L + ((i * 430 + 120 - off) % (w + 400) + w + 400) % (w + 400) - 200;
    if (i % 2) { c.fillRect(xs - 7, -96, 14, 70); c.beginPath(); c.moveTo(xs - 7, -96); c.lineTo(xs, -128); c.lineTo(xs + 7, -96); c.fill(); } else { c.beginPath(); c.arc(xs, -40, 22, Math.PI, 0); c.fill(); line(c, xs, -62, xs, -74, css(far), 2); } }
  { const xs = L + ((300 - off * 0.8) % (w + 400) + w + 400) % (w + 400) - 200; line(c, xs, 8, xs, -110, css(far), 2.4); line(c, xs - 20, -106, xs + 70, -106, css(far), 2); line(c, xs + 60, -106, xs + 60, -70, css(far), 1); }
  c.globalAlpha = 1;
}

// ================================ The concert
const conc = { on: false, t: 0, i: 0, ev: [], sing: 0, note: 67, home: {}, lyric: '', left: 0, at: 'stage' };
const venue = () => (conc.on ? conc.at : zaalTonight() ? 'zaal' : 'stage'); // tonight on the Prinsengracht, or in the hall
const stageAt = () => (venue() === 'zaal' ? [ZAALSTAGE, ZAALSTAGEY] : [STAGEX, STAGEY]);
const evening = () => S.time > 0.62 || S.time < 0.04;
const concertDue = () => !!S.flags.stage && ((!!S.active.guus && S.quests.guus === 4) || S.quests.guus > 4);
const midi = m => 440 * 2 ** ((m - 69) / 12);
const SONGS = [ // [seconds per beat, melody as midi/beats pairs, chords per bar, words]
  [0.34, [67, 1, 71, 1, 74, 2, 72, 1, 71, 1, 69, 2, 67, 1, 69, 1, 71, 1, 72, 1, 74, 4, 76, 1, 74, 1, 72, 2, 71, 1, 69, 1, 67, 2, 69, 1, 71, 1, 69, 1, 66, 1, 67, 4],
    [[55, 59, 62], [50, 54, 57], [52, 55, 59], [48, 52, 55], [55, 59, 62], [50, 54, 57], [48, 52, 55], [55, 59, 62]],
    ['Grey sky, green dike, a sail out on the lake', 'The windmills wave at everyone awake', 'Poffertjes and syrup, sweet as they can be', 'Oh IJsselmeer, come sing along with me']],
  [0.32, [64, 1, 64, 1, 67, 1, 69, 1, 67, 2, 64, 2, 62, 1, 62, 1, 64, 1, 65, 1, 64, 4, 64, 1, 64, 1, 67, 1, 72, 1, 71, 2, 69, 2, 67, 1, 65, 1, 64, 1, 62, 1, 60, 4],
    [[48, 52, 55], [45, 48, 52], [50, 53, 57], [43, 47, 50], [48, 52, 55], [52, 55, 59], [53, 57, 60], [48, 52, 55]],
    ['Over every bridge, along every gracht', 'The bicycles are ringing left and right', 'The houses lean together, tall and thin', 'Amsterdam, oh let the otter in']],
  [0.5, [65, 2, 69, 2, 72, 3, 70, 1, 69, 2, 67, 2, 65, 4, 67, 2, 69, 2, 70, 2, 72, 2, 74, 3, 72, 1, 69, 4],
    [[53, 57, 60], [48, 52, 55], [50, 53, 57], [46, 50, 53], [53, 57, 60], [48, 52, 55], [46, 50, 53], [53, 57, 60]],
    ['Lanterns on the water, one more song tonight', 'Friends from far away, all here in the light', 'Sing it soft and slow, and sing it all with me', 'The quiet canal hums along, you see']],
];
const AUDIENCE = { femke: [67700, QUAY], bram: [67790, QUAY], kees: [66840, QUAY], tineke: [66770, QUAY], koos: [67650, QUAY] };
function startConcert() {
  const ev = [], at = (t, fn) => ev.push([t, fn]), beats = []; let t = 2.2; conc.at = venue(); conc.act = conc.at === 'zaal' ? zaalAct() : 'guus';
  const [SX, SY] = stageAt(), songs = conc.at === 'zaal' ? actSongs(conc.act) : SONGS;
  at(0.2, () => { floatText(SX, SY - 130, 'Goedenavond, Amsterdam!', '#ffe9b0'); applause(1.4); });
  songs.forEach(([spb, mel, chords, words, voice], si) => { // voice: how the tune sounds, triangle unless the song says otherwise
    let b = 0; for (let i = 0; i < mel.length; i += 2) { const m = mel[i], d = mel[i + 1] * spb, t0 = t + b * spb; at(t0, () => { if (voice === 'bell') { sound.pluck(midi(m), 0.07); sound.pluck(midi(m + 12), 0.02); } else sound.tone(midi(m), d * 0.92, { type: voice || 'triangle', vol: voice === 'sawtooth' ? 0.022 : 0.05, attack: 0.02 }); conc.sing = d * 0.8; conc.note = m; }); b += mel[i + 1]; }
    for (let k = 0; k < b; k++) beats.push(t + k * spb); // for the drum
    chords.forEach((ch, bi) => { for (const beat of [0, 2]) at(t + (bi * 4 + beat) * spb, () => { ch.forEach((m, j) => sound.tone(midi(m), spb * 1.6, { type: 'sine', vol: 0.018, when: j * 0.03 })); sound.tone(midi(ch[0] - 12), spb * 1.2, { type: 'sine', vol: 0.035 }); }); });
    words.forEach((w, wi) => at(t + wi * 8 * spb, () => { conc.lyric = w; floatText(SX, SY - 150, `♪ ${w} ♪`, '#ffe9b0'); }));
    const last = si === songs.length - 1; t += b * spb; at(t, () => { conc.lyric = ''; applause(last ? 2.4 : 1.6); burst('confetti', SX, SY - 160, last ? 70 : 24, 240, 2.4, 6, CONFETTI); }); t += 2.6;
  });
  at(t, endConcert);
  Object.assign(conc, { on: true, t: 0, i: 0, ev, beats, sing: 0, lyric: '' }); conc.home = {};
  const seats = conc.at === 'zaal' ? { ...zaalSeats(conc.act), ...actCast(conc.act) } : AUDIENCE; // the audience, and guests on the stage
  for (const id in seats) { const f = FRIENDS[id]; conc.home[id] = [f.x, f.y]; f.x = seats[id][0]; f.y = seats[id][1] ?? groundY(f.x); }
  sound.play('level'); UI.dirty = true;
}
function applause(d) { for (let i = 0; i < 3; i++) sound.hiss(d * (0.6 + i * 0.2), 2400 + i * 600, 0.03); }
function stopConcert() { conc.on = false; conc.lyric = ''; stopDrum(); for (const id in conc.home) { const [x, y] = conc.home[id]; Object.assign(FRIENDS[id], { x, y }); } conc.home = {}; }
function endConcert() {
  const [SX, SY] = stageAt(), hall = conc.at === 'zaal'; stopConcert(); S.dutch.show = S.day; otter.joy = 3; sound.play('level'); burst('confetti', SX, SY - 200, 90, 320, 3, 7, CONFETTI);
  if (hall) UI.toast(...actToast(conc.act), 'heart'); else UI.toast('What a night on the Prinsengracht', 'Guus played all his songs, and the whole canal sang along.', 'heart');
  give('shell', 3, SX, SY - 60); bus.emit('concert'); if (hall) { bus.emit('zaalnight'); bus.emit('guestnight', { who: conc.act }); } UI.dirty = true; saveGame();
}
function singAlong() { otter.joy = 2; sound.tone(midi(conc.note + 4), 0.35, { type: 'triangle', vol: 0.035 }); burst('note', otter.x, otter.y - 60, 3, 50, 1.4, 9, '#fff6df'); bus.emit('singalong'); }
function waitEvening() { drift(() => { S.time = 0.7; updateSky(); }); }
function dutchGuus() { // Guus lives in his lighthouse, and plays on the stage in the evenings once it is built
  if (dinnerOn()) return; // he is at the table in the hall
  const f = FRIENDS.guus, onStage = conc.on || (concertDue() && evening()), [SX, SY] = stageAt(), aside = venue() === 'zaal' && zaalAct() !== 'guus'; // a guest plays: Guus listens by the stage
  f.x = onStage ? (aside ? ZAALX + 70 : SX) : MARKLH - 92; f.y = onStage ? (aside ? QUAY : SY) : groundY(f.x);
}

// ================================ E, and every moment
function amsNear() {
  const o = otter, near = (x, r) => Math.abs(o.x - x) < r, SX = stageAt()[0];
  if (conc.on && near(SX, 760)) return [-2, S.flags.drum && !drum.on ? { key: 'drum', label: 'Play the drum', act: startDrum } : { key: 'sing', label: 'Sing along', act: singAlong }];
  { const b = buurtAmsNear(); if (b) return b; } // the garden on the quay, dinner in the hall
  if (concertDue() && !evening() && near(SX, 450)) return [5, { key: 'waitev', label: 'Wait for the evening', act: waitEvening }];
  if (o.mode === 'land' && near(TULIPS, 60)) return [20, { key: 'tulips', label: 'Smell the tulips', act: () => { otter.joy = 2; burst('heart', TULIPS, QUAY - 40, 4, 40, 1.2, 6, '#f59ac0'); floatText(o.x, o.y - 90, pick(['Mmmh. Spring, in a bucket.', 'Red, yellow, pink, and one striped one. That one smells best.'])); bus.emit('tulips'); } }];
  return null;
}
function updateAms(dt) {
  const o = otter;
  if (!S.active.koos || S.quests.koos) {} else if (o.mode === 'swim') for (const b of BIKES) if (!S.dutch.bikes.includes(b.id) && hypot(b.x - o.x, groundY(b.x) - 14 - o.y) < 52) {
    S.dutch.bikes.push(b.id); sound.play('chime'); sound.tone(1320, 0.12, { type: 'square', vol: 0.03, when: 0.1 }); sound.tone(1320, 0.12, { type: 'square', vol: 0.03, when: 0.28 }); o.joy = 2;
    floatText(o.x, o.y - 60, pick(['A bike! Ring ring!', 'Up it comes, dripping', 'This one still has a basket'])); burst('bubble', b.x, groundY(b.x) - 20, 14, 80, 1, 3); bus.emit('bike'); UI.dirty = true; saveGame();
  }
  conc.sing -= dt; updateZaal(dt); const [SX, SY] = stageAt();
  if (conc.on) {
    if (Math.abs(o.x - SX) > 1600 || G.title) { stopConcert(); return; } // walked away: the band packs up for tonight
    conc.t += dt; while (conc.i < conc.ev.length && conc.ev[conc.i][0] <= conc.t) conc.ev[conc.i++][1]();
    if (Math.random() < dt * 2.5) part('note', SX + rand(-60, 60), SY - 80, rand(-20, 20), -rand(30, 60), 2, 10, pick(['#fff6df', '#ffd98a', '#f59ac0']));
  } else if (concertDue() && evening() && S.dutch.show !== S.day && Math.abs(o.x - SX) < 600 && !UI.talkState && !G.locked && !G.title) startConcert();
}

// ================================ Pictures
function drawCoot(c, t, talk, eye) { // Koos. Feet on 0,0
  c.lineCap = c.lineJoin = 'round'; for (const d of [-1, 1]) { line(c, d * 4, -10, d * 5, -1, '#9aa86a', 2.6); for (const a of [-0.3, 0.3]) fillEll(c, d * 5 + 4, -1 + a * 3, 4, 1.6, '#9aa86a', a); }
  fillEll(c, -1, -18, 16, 12, '#26262a'); fillEll(c, -5, -19, 11, 7, '#34343a', -0.1); c.fillStyle = '#26262a'; c.beginPath(); c.moveTo(-14, -20); c.lineTo(-20, -24); c.lineTo(-15, -14); c.fill();
  fillEll(c, 11, -29, 8.6, 8.4, '#26262a'); const op = talk > 0 ? 1.6 : 0; fillEll(c, 19, -28 + op * 0.3, 5, 2.6, '#f6f4ee'); if (op) fillEll(c, 18, -25 + op, 4, 1.6, '#f6f4ee'); fillEll(c, 15, -34, 3, 4.4, '#ffffff');
  fillEll(c, 13, -31, 2.4, 2.4, '#c8302a'); eye(13, -31, 1.2);
}
function atA(c, L, R, x, w, y, fn) { if (x + w < L || x - w > R) return; c.save(); c.translate(x, y); c.lineCap = c.lineJoin = 'round'; fn(c); c.restore(); }
function drawAmsBack(c, L, R) {
  if (R < AMS.a - 200) return; const n = sky.night * 0.5;
  if (CSX + 300 > L && CSX - 300 < R) drawCentraal(c, n);
  if (CHURCH + 60 > L && CHURCH - 60 < R) drawChurch(c, n);
  for (const h of CANALHOUSES) if (h.x + h.w > L && h.x - h.w < R) drawCanalHouse(c, h, n);
  drawZaal(c, L, R);
}
function drawAms(c, L, R) {
  if (R < AMS.a - 200) return; const t = G.t, n = sky.night * 0.4, m = col => mix(col, '#2f3450', n);
  for (const [a, b] of AMS.quays) { const x0 = Math.max(a, L - 10), x1 = Math.min(b, R + 10); if (x0 >= x1) continue; c.fillStyle = m('#8a8a90'); c.fillRect(x0, QUAY - 2, x1 - x0, 6); c.fillStyle = m('#6a6a70'); for (let x = Math.ceil(x0 / 14) * 14; x < x1; x += 14) c.fillRect(x, QUAY - 2, 1.4, 6); } // cobbles
  for (const [a, b] of AMS.canals) for (const [x0, d] of [[a, 1], [b, -1]]) { if (x0 < L - 40 || x0 > R + 40) continue; // brick quay walls
    const xa = d > 0 ? x0 - 2 : x0 - 26; c.fillStyle = m('#7a3b2e'); c.fillRect(xa, QUAY, 28, 60); c.strokeStyle = m('#5a2a22'); c.lineWidth = 1; for (let y = QUAY + 6; y < QUAY + 60; y += 7) { c.beginPath(); c.moveTo(xa, y); c.lineTo(xa + 28, y); c.stroke(); }
    for (let i = 0; i < 3; i++) line(c, x0 + d * 30, QUAY + 2, x0 + d * 30, QUAY - 26, m('#3a3a40'), 3); } // and little posts
  atA(c, L, R, 65900, 240, QUAY, c => drawGrachtBridge(c, 440, n)); atA(c, L, R, STAGEX, 160, STAGEY, c => drawStage(c, t));
  atA(c, L, R, 68560, 120, AMS.boatY, c => drawHouseboat(c, n)); atA(c, L, R, BIKERACK, 80, QUAY + 2, c => drawBikeRack(c, n)); atA(c, L, R, TULIPS, 60, QUAY + 2, c => drawTulipStall(c, n));
  atA(c, L, R, NEST, 40, surfaceY(NEST) + 2, c => drawCootNest(c)); drawTuin(c, L, R); drawFerry(c, L, R);
  for (const x of [64700, 65300, 65640, 66160, 66860, 67680, 68340, 68860, 69630]) atA(c, L, R, x, 20, QUAY + 2, c => drawAmsLamp(c, n));
  if (S.active.koos && !S.quests.koos) for (const b of BIKES) if (!S.dutch.bikes.includes(b.id)) atA(c, L, R, b.x, 30, groundY(b.x) + 2, c => { c.rotate(hash(b.id) - 0.5); c.globalAlpha = 0.85; drawBike(c, '#5a6a6a'); });
  if (conc.on && conc.at === 'stage') for (const [x, kind, ph] of [[67000, 'hen', 0], [67090, 'sheep', 1], [67440, 'duck', 2], [67530, 'hen2', 3]]) atA(c, L, R, x, 60, surfaceY(x) + 4, c => drawCrowdBoat(c, kind, t + ph));
}
function drawGrachtBridge(c, w, n) { // a brick bridge with a low arch and white railings, bikes leaning on it
  const m = col => mix(col, '#262a44', n); c.fillStyle = m('#7a3b2e'); c.beginPath(); c.moveTo(-w / 2, 2); c.lineTo(w / 2, 2); c.lineTo(w / 2, 40); c.lineTo(w * 0.32, 40); c.quadraticCurveTo(0, -8, -w * 0.32, 40); c.lineTo(-w / 2, 40); c.closePath(); c.fill();
  c.strokeStyle = m('#f4efe4'); c.lineWidth = 2.4; c.beginPath(); c.moveTo(w * 0.32, 40); c.quadraticCurveTo(0, -8, -w * 0.32, 40); c.stroke(); rrect(c, -w / 2, -2, w, 6, 2); c.fillStyle = m('#b8a88a'); c.fill();
  line(c, -w / 2 + 10, -30, w / 2 - 10, -30, m('#f4efe4'), 3); for (let x = -w / 2 + 10; x <= w / 2 - 10; x += 22) line(c, x, -30, x, -2, m('#f4efe4'), 2);
  for (const x of [-120, -70, 90, 140]) { c.save(); c.translate(x, -2); c.scale(0.8, 0.8); drawBike(c, ['#c8473a', '#2f5f8a', '#3a3330', '#2f7a4a'][(x + 200) % 4 | 0]); c.restore(); }
}
function drawBike(c, col) { // a plain Dutch bicycle, wheels on 0,0
  c.strokeStyle = col; c.lineWidth = 2.4; for (const x of [-18, 18]) { ell(c, x, -14, 13, 13); c.stroke(); } c.lineWidth = 2.6; c.beginPath(); c.moveTo(-18, -14); c.lineTo(-4, -14); c.lineTo(10, -32); c.lineTo(-8, -32); c.lineTo(-18, -14); c.moveTo(-4, -14); c.lineTo(-8, -36); c.moveTo(18, -14); c.lineTo(12, -40); c.lineTo(4, -42); c.stroke();
  line(c, -12, -37, -2, -37, '#2a2a2e', 3.4); rrect(c, 12, -44, 14, 9, 2); c.strokeStyle = '#8a6a44'; c.lineWidth = 1.4; c.stroke();
}
function drawBikeRack(c, n) { const m = col => mix(col, '#262a44', n); line(c, -64, -18, 64, -18, m('#8a8a90'), 3); for (let x = -60; x <= 60; x += 20) line(c, x, 0, x, -18, m('#8a8a90'), 2); const k = Math.min(S.dutch.bikes.length, 6); for (let i = 0; i < k; i++) { c.save(); c.translate(-50 + i * 20, 0); c.scale(0.75, 0.75); drawBike(c, ['#c8473a', '#2f5f8a', '#3a3330', '#2f7a4a', '#e8b040', '#7a4a8a'][i]); c.restore(); } }
function drawTulipStall(c, n) {
  const m = col => mix(col, '#262a44', n); for (const x of [-46, 46]) line(c, x, 0, x, -92, m('#2f5a3a'), 4); c.fillStyle = m('#2f5a3a'); c.beginPath(); c.moveTo(-56, -92); c.lineTo(0, -110); c.lineTo(56, -92); c.fill();
  for (let i = 0; i < 6; i++) { const x = -40 + i * 16; rrect(c, x - 7, -20, 14, 20, 3); c.fillStyle = m('#5a5a60'); c.fill(); for (let j = 0; j < 4; j++) { const fx = x - 5 + j * 3.4, fy = -30 - hash(i * 5 + j) * 10; line(c, fx, -18, fx, fy, m('#4f9e48'), 1.4); fillEll(c, fx, fy - 3, 2.6, 3.6, m(['#e0453a', '#f2c230', '#f59ac0', '#ffffff', '#e87a2a', '#b04a8a'][i])); } }
}
function drawAmsLamp(c, n) { line(c, 0, 0, 0, -86, '#2a2a2e', 3.4); rrect(c, -7, -104, 14, 18, 3); c.fillStyle = n > 0.15 ? '#ffe2a0' : '#d8e0e0'; c.fill(); c.fillStyle = '#2a2a2e'; c.beginPath(); c.moveTo(-9, -104); c.lineTo(0, -112); c.lineTo(9, -104); c.fill(); }
function drawCootNest(c) { fillEll(c, 0, 0, 22, 8, '#6a4a32'); for (let i = 0; i < 9; i++) line(c, -18 + i * 4.5, -2 - hash(i) * 4, -10 + i * 4, 4, i % 3 ? '#8a6a44' : '#5a4030', 2); c.strokeStyle = '#8a8a90'; c.lineWidth = 1.6; ell(c, 10, -6, 8, 8); c.stroke(); fillEll(c, -10, -6, 4, 3, '#e0453a'); if (S.quests.koos > 1) { fillEll(c, -2, -6, 12, 4, '#f6f4ee'); fillEll(c, 2, -9, 3, 2.4, '#d8d0b8'); fillEll(c, -4, -9, 3, 2.4, '#d8d0b8'); } }
function drawHouseboat(c, n) { // deck at 0
  const m = col => mix(col, '#262a44', n); rrect(c, -96, 0, 192, 22, 6); c.fillStyle = m('#2f4f5a'); c.fill(); rrect(c, -70, -52, 128, 52, 4); c.fillStyle = m('#e8dcc4'); c.fill();
  c.fillStyle = m('#5a2e26'); c.beginPath(); c.moveTo(-78, -52); c.lineTo(-6, -74); c.lineTo(66, -52); c.fill(); for (const x of [-50, -16, 18]) { rrect(c, x - 10, -42, 20, 18, 3); c.fillStyle = n > 0.15 ? '#ffd98a' : m('#9fc6d8'); c.fill(); }
  for (let i = 0; i < 5; i++) { fillEll(c, 70 + (i % 2) * 8, -6 - i * 5, 5, 4, ['#e0453a', '#f2c230', '#f59ac0'][i % 3]); } line(c, 60, -2, 90, -2, m('#5a3a2a'), 3);
}
function drawStage(c, t) { // the old pontoon, and once it is built, a stage with a reed roof and lights
  const n = sky.night, built = !!S.flags.stage; rrect(c, -120, 0, 240, 14, 4); c.fillStyle = '#8a6a44'; c.fill(); for (const x of [-96, -32, 32, 96]) fillEll(c, x, 16, 18, 8, '#6a5a50');
  if (!built) { for (let i = 0; i < 5; i++) line(c, -110 + i * 50, 2, -80 + i * 50, 2, '#a88a5c', 3); return; }
  for (let x = -114; x < 116; x += 12) line(c, x, 1, x, 13, '#a07a4c', 1.4);
  for (const x of [-110, 110]) line(c, x, 0, x, -150, '#6a4a32', 6); c.fillStyle = '#c9a85a'; c.beginPath(); c.moveTo(-130, -146); c.quadraticCurveTo(0, -200, 130, -146); c.lineTo(118, -138); c.quadraticCurveTo(0, -186, -118, -138); c.closePath(); c.fill();
  for (let i = 0; i < 9; i++) { const u = i / 8, x = -110 + u * 220, y = -150 - Math.sin(u * Math.PI) * 30; fillEll(c, x, y + 8, 4, 4, conc.on ? ['#ffd98a', '#f59ac0', '#8fd0ea'][(i + Math.floor(t * 4)) % 3] : n > 0.2 ? '#ffd98a' : '#b6a88a'); }
  for (const x of [-90, 90]) { rrect(c, x - 12, -36, 24, 36, 3); c.fillStyle = '#2a2a2e'; c.fill(); fillEll(c, x, -24, 7, 7, '#4a4a50'); fillEll(c, x, -24, 3.4, 3.4, '#1a1a1a'); } // speakers
  rrect(c, -40, -168, 80, 18, 5); c.fillStyle = '#f07a1e'; c.fill(); c.font = '700 10px ui-rounded, system-ui'; c.textAlign = 'center'; c.fillStyle = '#ffffff'; c.fillText('Prinsengracht', 0, -155); c.textAlign = 'left';
}
function drawCrowdBoat(c, kind, t) { // a little boat full of listeners, rocking to the music
  c.rotate(Math.sin(t * 2.2) * 0.05); c.fillStyle = '#6a4a32'; c.beginPath(); c.moveTo(-46, -10); c.lineTo(46, -10); c.quadraticCurveTo(40, 8, 30, 8); c.lineTo(-30, 8); c.quadraticCurveTo(-40, 8, -46, -10); c.fill(); line(c, -46, -10, 46, -10, '#8a6a44', 3);
  const bob = Math.abs(Math.sin(t * 4)) * 3; c.save(); c.translate(0, -10 - bob); c.scale(0.7, 0.7);
  if (kind === 'sheep') drawPolderSheep(c, t, 1, {}); else if (kind === 'duck') drawDuck(c, t, BIRDCOL.duck2, { happy: true }); else drawHen(c, t, BIRDCOL[kind], { happy: true }); c.restore();
  line(c, 30, -10, 30, -46, '#3a3330', 2); fillEll(c, 30, -50, 5, 6, '#ffd98a');
}
function drawAmsFront(c, L, R) {
  drawNightsFront(c, L, R); drawDinnerFront(c, L, R); if (R < AMS.a || !S.flags.stage) return; const a = 66900, b = 67620; if (b < L - 40 || a > R + 40) return;
  c.strokeStyle = 'rgba(60,50,40,.8)'; c.lineWidth = 1.4; c.beginPath(); for (let x = a; x <= b; x += 12) { const u = (x - a) / (b - a); c.lineTo(x, -150 + Math.sin(u * Math.PI) * 40); } c.stroke(); // a string of lanterns across the canal
  for (let i = 1; i < 12; i++) { const u = i / 12, x = a + u * (b - a), y = -146 + Math.sin(u * Math.PI) * 40; fillEll(c, x, y, 5, 6, ['#ffb35c', '#f59ac0', '#ffd98a', '#8fd0ea'][i % 4]); }
  if (conc.on && conc.at === 'stage') { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const x = STAGEX - 100 + i * 100, s = Math.sin(G.t * 1.3 + i * 2) * 70; c.globalAlpha = 0.06; c.fillStyle = ['#ffd98a', '#f59ac0', '#8fd0ea'][i]; c.beginPath(); c.moveTo(x, STAGEY - 190); c.lineTo(x + s - 50, STAGEY + 10); c.lineTo(x + s + 50, STAGEY + 10); c.closePath(); c.fill(); } c.restore(); }
}
function amsLights(lights, L, R) {
  if (R < AMS.a - 200) return; const add = (x, y, r, a, col, g) => { if (x > L - r && x < R + r) lights.push([x, y, r, a, col, g]); };
  for (const x of [64700, 65300, 65640, 66160, 66860, 67680, 68340, 68860, 69630]) add(x, QUAY - 95, 110, 0.85, '#ffd9a0', 0.4);
  add(CSX, QUAY - 110, 260, 0.75, '#ffd59a', 0.14); add(68560, AMS.boatY - 30, 120, 0.8, '#ffd98a', 0.25);
  zaalLights(add); if (S.flags.stage) { add(STAGEX, STAGEY - 120, 240, 0.7, '#ffd98a', conc.on && conc.at === 'stage' ? 0.3 : 0.2); for (let i = 1; i < 12; i += 2) add(66900 + i * 60, -146 + Math.sin(i / 12 * Math.PI) * 40, 50, 0.9, '#ffb35c', 0.3); }
}
