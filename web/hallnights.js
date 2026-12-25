'use strict';
// Nights in the Meeuwenzaal once it is open. Hubert gets a drum made from one of Osen's cracker tins and drums along
// whenever Guus plays (Space on the beat; a miss costs nothing). Then guests come to the hall, and each needs something
// built on the stage first: a pool for the merotter choir, barrels for Captain Tusk's shanty night, a bell rack for the elves.
// After a guest has played once, they come back now and then on hall nights. The melodies and words are our own.

const NIGHTB = ZAALOPENING + 1; // the first favour after opening night
const GUESTNIGHT = { mer: NIGHTB + 3, tusk: NIGHTB + 5, elves: NIGHTB + 7 };
const guestDone = who => S.quests.guus > GUESTNIGHT[who];
const guestTonight = () => { for (const who in GUESTNIGHT) if (S.quests.guus === GUESTNIGHT[who] && S.active.guus) return who; return null; };
function zaalAct() { // who plays in the hall tonight
  if (conc.on && conc.at === 'zaal') return conc.act; const g = guestTonight(); if (g) return g;
  const acts = ['guus', ...Object.keys(GUESTNIGHT).filter(guestDone)]; return acts[S.day % acts.length];
}
const MERSONG = [0.48, [65, 2, 69, 2, 72, 4, 70, 2, 69, 2, 67, 4, 65, 1, 67, 1, 69, 2, 70, 2, 72, 2, 69, 2, 67, 2, 65, 4],
  [[53, 57, 60], [53, 57, 60], [46, 50, 53], [48, 52, 55], [53, 57, 60], [46, 50, 53], [48, 52, 55], [53, 57, 60]],
  ['Down where the light is green and slow', 'The pearls are humming soft and low', 'We swam up the river just to sing', 'A song from the sea for everything'], 'sine'];
const SHANTY = [0.3, [62, 1, 62, 1, 65, 1, 69, 1, 67, 2, 65, 2, 64, 1, 64, 1, 67, 1, 70, 1, 69, 4, 69, 1, 70, 1, 69, 1, 67, 1, 65, 2, 62, 2, 64, 1, 65, 1, 67, 1, 64, 1, 62, 4],
  [[50, 53, 57], [46, 50, 53], [48, 52, 55], [45, 49, 52], [50, 53, 57], [46, 50, 53], [45, 49, 52], [50, 53, 57]],
  ['Heave on the rope and stamp on the floor', 'The Salty Biscuit is safe on the shore', 'A walrus can sing if he sings it loud', 'So sing it again for the Amsterdam crowd'], 'sawtooth'];
const ELFSONG = [0.32, [79, 1, 76, 1, 79, 1, 76, 1, 74, 2, 76, 2, 72, 1, 74, 1, 76, 1, 77, 1, 79, 4, 81, 1, 79, 1, 77, 1, 76, 1, 74, 2, 72, 2, 74, 1, 76, 1, 74, 1, 71, 1, 72, 4],
  [[48, 52, 55], [43, 47, 50], [48, 52, 55], [48, 52, 55], [41, 45, 48], [48, 52, 55], [43, 47, 50], [48, 52, 55]],
  ['Ring the little bells from the top of the world', 'Snow on our hats and our scarves unfurled', 'Santa is snoring, the reindeer can wait', 'We came down to Amsterdam, and we are not late'], 'bell'];
const actSongs = act => (act === 'mer' ? [MERSONG, ZAALSONG] : act === 'tusk' ? [SHANTY, ZAALSONG] : act === 'elves' ? [ELFSONG, ZAALSONG] : [ZAALSONG, ...SONGS]);
const actCast = act => (act === 'mer' ? { marin: [ZAALSTAGE - 36, ZAALSTAGEY - 64], coralie: [ZAALSTAGE + 2, ZAALSTAGEY - 64], tam: [ZAALSTAGE + 38, ZAALSTAGEY - 56] }
  : act === 'tusk' ? { tusk: [ZAALSTAGE, ZAALSTAGEY - 30] } : act === 'elves' ? { nutmeg: [ZAALSTAGE - 46, ZAALSTAGEY], tinsel: [ZAALSTAGE, ZAALSTAGEY], jingles: [ZAALSTAGE + 46, ZAALSTAGEY] } : {});
function zaalSeats(act) { // the neighbours in the hall; with the harbour built, Captain Tusk brings the island folk
  const s = { ...ZAALAUDIENCE }; if (!S.flags.ferry && !sailTonight()) return s;
  Object.assign(s, { shelby: [69196, QUAY - 12], paco: [69125, QUAY], mango: [69285, QUAY] }); if (act !== 'tusk') s.tusk = [69056, QUAY]; return s;
}
const actToast = act => ({
  mer: ['The merotter choir sang in the Meeuwenzaal', 'Even Koos was quiet. For a whole song.'],
  tusk: ['Shanty night in the Meeuwenzaal', 'Captain Tusk sang so loud that the chandelier swung.'],
  elves: ['The elves rang their bells in the Meeuwenzaal', 'All the way from the North Pole, and not one bell out of tune.'],
})[act] || ['What a night in the Meeuwenzaal', 'Guus played all his songs, and the whole hall sang along.'];

QUESTS.guus.push(
  { title: 'A drum from a cracker tin', need: { visit: 'osen', items: { reed: 2, wool: 1 } },
    ask: ['Every band needs a drummer. I looked everywhere. The sheep have no rhythm. Koos has too much.', 'You, though. I have seen you tap your tail when I play.', 'Osen, the rice farmer back home, has more cracker tins than crackers. Ask him for an empty one. Two reeds for sticks and a bit of wool for the soft end, and you have a drum.'],
    visitLines: ['An empty tin? I have forty. I keep them for when I have more crackers. I never have more crackers.', 'Here, take the big one. It goes BONG. Tell your gull it used to hold the spicy ones.'],
    done: ['Listen to that. BONG. Beautiful.', 'When I play, press E by the stage to pick up your drum, then Space on every beat. If you miss one, nobody minds. I miss chords all the time.'], reward: { shell: 10, flag: 'drum', text: 'Hubert has a drum' } },
  { title: 'Drum along at a concert', need: { event: 'drumhit', n: 12 }, onAsk: () => { S.dutch.show = -1; },
    ask: ['Tonight, you and me. Twelve good beats and we are a real band.', 'Come to the stage when the lanterns are lit.'],
    done: ['Did you hear us? Gull and otter, the best band on the canal!', 'Bring your drum whenever I play.'], reward: { shell: 15, pearl: 1, text: 'Gull and otter, a real band' } },
  { title: 'A pool on the stage for the merotter choir', need: { visit: 'marin', items: { pebble: 10, shell: 8 } },
    ask: ['I had a letter from Otterlantis. Well, a bottle. The merotter choir wants to sing in the hall!', 'Only, merotters need water. Their tails go all floppy on dry wood.', 'Ask Marin what kind of pool they like, and bring pebbles and shells to build it.'],
    visitLines: ['A stage in a real city? With a roof? The choir has been practising for weeks!', 'We need a tub of seawater, deep enough for three tails. Line it with ten pebbles so it does not leak, and eight shells along the edge, because we are not animals. Well. We are. But nice ones.'],
    done: ['A pool! On my stage! I never thought I would say that.', 'The choir sings the next time I open the hall. Come and listen.'], reward: { shell: 12, crystal: 1, flag: 'zaalpool', text: 'A pool on the stage' } },
  { title: 'The merotter choir sings', need: { event: 'guestnight', n: 1, test: d => d.who === 'mer' }, onAsk: () => { S.dutch.show = -1; },
    ask: ['Tonight the merotter choir sings in the Meeuwenzaal. Bring your ears.', 'Come to the hall when it gets dark.'],
    done: ['Was that not the most beautiful thing? Even Koos was quiet. For a whole song.', 'They want to come back. I said: any rainy night.'], reward: { shell: 15, pearl: 2, text: 'The merotter choir sang in Amsterdam' } },
  { title: 'Barrels for shanty night', need: { visit: 'tusk', items: { wood: 8 } },
    ask: ['Captain Tusk heard about the choir. He is a little bit jealous. He wants to sing too.', 'He says a sea shanty needs barrels to stamp on. Ask him how many.'],
    visitLines: ['Har! At last, a stage for a real voice!', 'A shanty is sung standing on barrels, matey. Two barrels. Build them from eight driftwood and I will stamp them flat.'],
    done: ['Barrels! Big ones! I hope the stage holds.', 'Shanty night is next time. Bring your loudest voice.'], reward: { shell: 12, flag: 'zaalbarrels', text: 'Barrels on the stage' } },
  { title: 'Shanty night', need: { event: 'guestnight', n: 1, test: d => d.who === 'tusk' }, onAsk: () => { S.dutch.show = -1; },
    ask: ['Tonight Captain Tusk sings in the hall. He promised not to bring the coconut cannon.', 'Come when it gets dark.'],
    done: ['My ears are still ringing. Wonderful!', 'The chandelier swung the whole time. Koos says it was the best night of his life. He said that last time too.'], reward: { shell: 15, pearl: 2, text: 'Shanty night in the Meeuwenzaal' } },
  { title: 'A bell rack for the elves', need: { visit: 'nutmeg', items: { crystal: 3, wood: 4 } },
    ask: ['A letter came by reindeer. The elves from the North Pole want to play too! Bells, they said. Lots of bells.', 'Ask Nutmeg what they need.'],
    visitLines: ['A concert! Santa says we can go if we are back before the sleigh needs packing.', 'We bring the bells. You build a rack to hang them on. Four driftwood, and three crystals so it sparkles. Everything at the North Pole sparkles. It is the rules.'],
    done: ['A bell rack. It sparkles. The rules are respected.', 'The elves come next time. Wear something warm.'], reward: { shell: 12, crystal: 1, flag: 'zaalbells', text: 'A bell rack for the elves' } },
  { title: 'The elves’ bell concert', need: { event: 'guestnight', n: 1, test: d => d.who === 'elves' }, onAsk: () => { S.dutch.show = -1; },
    ask: ['Tonight the elves ring their bells in the Meeuwenzaal.', 'Come when it gets dark. And bring a scarf.'],
    done: ['All the way from the North Pole, and not one bell out of tune!', 'Now we have choir nights, shanty nights, bell nights and gull nights. Every rainy evening something different. Thank you, my friend.'], reward: { shell: 20, pearl: 3, text: 'The elves rang their bells in Amsterdam' } },
);
MORE_HINTS.push(
  { id: 'drum', text: 'While Guus plays, press E by the stage to pick up your drum. Then press Space on every beat. Walk away to stop.', when: () => !!S.flags.drum && conc.on && !drum.on && Math.abs(otter.x - stageAt()[0]) < 760, done: () => S.quests.guus > NIGHTB + 1 },
  { id: 'osentin', text: 'Osen grows rice at the farm on the home river. Click it on the river map to drift there.', when: () => !!S.active.guus && S.quests.guus === NIGHTB && visitsLeft('guus') > 0, done: () => !!S.flags.drum },
);
{ const t = { id: 'drumbeats', text: 'Drum 8 good beats at a concert', ev: 'drumhit', n: 8, r: 2, when: () => S.quests.guus > NIGHTB + 1 }; TASKS.push(t); TASK[t.id] = t; }

// ================================ The drum
const drum = { on: false, hits: 0, done: new Set(), flash: 0, word: '', wordT: 0 };
function startDrum() { if (!conc.on || G.locked) return; Object.assign(drum, { on: true, done: new Set(), word: '' }); G.locked = true; otter.vx = 0; otter.face = stageAt()[0] > otter.x ? 1 : -1; sound.play('ui'); UI.dirty = true; }
function stopDrum() { if (!drum.on) return; drum.on = false; G.locked = false; UI.dirty = true; }
function drumHit() {
  sound.tone(92, 0.16, { type: 'sine', vol: 0.12, slide: 0.55 }); sound.hiss(0.05, 1800, 0.05); drum.flash = 1; otter.joy = 1.2;
  let best = -1, bd = 1; conc.beats.forEach((b, i) => { const d = Math.abs(b - conc.t); if (d < bd && !drum.done.has(i)) { bd = d; best = i; } });
  if (best < 0 || bd > 0.16) return;
  drum.done.add(best); drum.hits++; drum.word = bd < 0.07 ? 'Great!' : 'Good'; drum.wordT = 0.5; bus.emit('drumhit');
  burst('note', otter.x + otter.face * 20, otter.y - 50, bd < 0.07 ? 3 : 1, 50, 1.2, 9, pick(['#fff6df', '#ffd98a', '#f59ac0']));
}
function updateNights(dt) {
  drum.flash = Math.max(0, drum.flash - dt * 5); drum.wordT -= dt;
  if (!drum.on) return; if (!conc.on) return stopDrum();
  if (Math.abs(input.x) > 0.5) return stopDrum(); // walk away to stop drumming
  if (input.jump) drumHit();
}

// ================================ Pictures
function drawStageProps(c, m, t) { // inside the hall, local to it: what the guests need on the stage
  const k = (conc.on && conc.at === 'zaal') ? conc.act : null, sx = ZAALSTAGE - ZAALX, top = ZAALSTAGEY - QUAY, show = a => !k || k === a; // each act gets the stage to itself
  if (S.flags.zaalbells && show('elves')) { // the bell rack against the back
    line(c, sx - 52, top, sx - 52, top - 128, m('#8a5a3a'), 5); line(c, sx + 52, top, sx + 52, top - 128, m('#8a5a3a'), 5); line(c, sx - 60, top - 128, sx + 60, top - 128, m('#8a5a3a'), 6);
    for (let i = 0; i < 5; i++) { const x = sx - 40 + i * 20, sw = k === 'elves' ? Math.sin(t * 8 + i) * 0.4 : 0; c.save(); c.translate(x, top - 126); c.rotate(sw); line(c, 0, 0, 0, 10, m('#3a3330'), 1.4); c.fillStyle = '#e2b84a'; c.beginPath(); c.moveTo(-7, 24); c.quadraticCurveTo(-6, 10, 0, 10); c.quadraticCurveTo(6, 10, 7, 24); c.closePath(); c.fill(); fillEll(c, 0, 25, 2, 2, '#c9a24a'); c.restore(); }
    for (const x of [sx - 52, sx + 52]) fillEll(c, x, top - 132, 4, 4, '#bfe8ff');
  }
  if (S.flags.zaalpool && show('mer')) drawPool(c, sx, top, t, false);
  if (S.flags.zaalbarrels && show('tusk')) for (const x of k ? [sx - 24, sx + 24] : [sx - 70, sx + 70]) drawBarrel(c, x, top - 16, 0.85, m); // Tusk sings standing on them
}
function drawPool(c, x, top, t, front) { // a tub of seawater lined with pebbles, shells along the rim
  if (!front) { rrect(c, x - 76, top - 52, 152, 52, 10); c.fillStyle = '#7a8a90'; c.fill(); c.fillStyle = '#5fb3c9'; c.beginPath(); c.moveTo(x - 70, top - 46); for (let i = 0; i <= 14; i++) c.lineTo(x - 70 + i * 10, top - 46 + Math.sin(t * 3 + i) * 1.6); c.lineTo(x + 70, top - 6); c.lineTo(x - 70, top - 6); c.closePath(); c.fill(); return; }
  rrect(c, x - 96, top - 40, 192, 74, 8); c.fillStyle = '#8a9aa0'; c.fill(); for (let i = 0; i < 10; i++) for (let j = 0; j < 4; j++) fillEll(c, x - 84 + i * 18 + (j % 2) * 9, top + 22 - j * 16, 6, 5, ['#a9a295', '#8c857b', '#b8b0a2'][(i + j) % 3]); // a stone tank standing on the stage, over the merotters' tails
  for (let i = 0; i < 9; i++) { c.save(); c.translate(x - 80 + i * 20, top - 40); c.fillStyle = ['#f4c5cf', '#fff3d6', '#f2b84b'][i % 3]; c.beginPath(); c.moveTo(-6, 2); c.quadraticCurveTo(0, -9, 6, 2); c.closePath(); c.fill(); c.restore(); }
}
function drawNightsFront(c, L, R) { // in front of everybody: the rim of the pool around the merotters' tails, Hubert's drum
  if (conc.on && conc.at === 'zaal' && conc.act === 'mer' && S.flags.zaalpool && ZAALSTAGE > L - 100 && ZAALSTAGE < R + 100) { c.save(); c.globalAlpha = zaal.fade; drawPool(c, ZAALSTAGE, ZAALSTAGEY, G.t, true); c.restore(); }
  if (!drum.on) return; const o = otter, x = o.x + o.face * 26, y = o.y, f = drum.flash;
  c.save(); c.translate(x, y); rrect(c, -15, -26 - f * 2, 30, 26 + f * 2, 4); c.fillStyle = '#c8302a'; c.fill(); fillEll(c, 0, -26 - f * 2, 15, 4, '#e8e2d4'); for (const yy of [-8, -18]) line(c, -15, yy, 15, yy, '#f2c84b', 2); c.restore(); // the cracker tin
  const ty = o.y - 120, now = conc.t, sp = 150; c.save(); c.lineCap = 'round'; // the beats come in from the right; press Space as one reaches the ring
  rrect(c, o.x - 40, ty - 14, 360, 28, 14); c.fillStyle = 'rgba(30,26,40,.35)'; c.fill();
  c.strokeStyle = f > 0.3 ? '#ffd98a' : 'rgba(255,246,223,.9)'; c.lineWidth = 3; ell(c, o.x, ty, 13 + f * 4, 13 + f * 4); c.stroke();
  conc.beats.forEach((b, i) => { const dx = (b - now) * sp; if (dx < -30 || dx > 320) return; const done = drum.done.has(i); fillEll(c, o.x + dx, ty, done ? 5 : 7, done ? 5 : 7, done ? 'rgba(255,217,138,.5)' : '#fff6df'); });
  if (drum.wordT > 0) { c.font = '700 15px ui-rounded, system-ui'; c.textAlign = 'center'; c.fillStyle = '#ffd98a'; c.fillText(drum.word, o.x, ty - 24); c.textAlign = 'left'; }
  c.restore();
}
