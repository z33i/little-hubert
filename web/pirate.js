'use strict';
// Pirate Cove, just past the big waves. Captain Tusk, a stranded walrus, needs his ship back.
// It is built in steps: wood, planks, lost pieces, a sail. Then it is launched, and Hubert can sail it.

// ================================ The ship. x, y is the middle of the water line, face the way the bow points
const SLIPX = 52900, DOCKX = 52290, SEAWEST = 49920, CAMP = 53240;
const ship = { x: SLIPX, y: 0, vx: 0, face: -1, turn: -1, tilt: 0, k: null, on: false, cd: 0, kick: 0, sail: 0 };
const shipStage = () => S.quests.tusk || 0; // 0 a wreck, 1 ribs, 2 a hull, 3 all the pieces, 4 a sail
const afloat = () => !!S.flags.launched && ship.k >= 1;
const launching = () => !!S.flags.launched && ship.k > 0 && ship.k < 1 && otter.x > SEAWEST;
const DECK = -46, HELM = -74;
function shipPt(dx, dy) { const x = dx * ship.face, a = ship.tilt; return [ship.x + x * Math.cos(a) - dy * Math.sin(a), ship.y + x * Math.sin(a) + dy * Math.cos(a)]; }
const swim3 = x => (surfaceY(x - 90) + surfaceY(x) + surfaceY(x + 90)) / 3;
function floatShip(dt) {
  ship.y = damp(ship.y, swim3(ship.x) * 0.9, 12, dt);
  ship.tilt = damp(ship.tilt, Math.atan2(surfaceY(ship.x + 110) - surfaceY(ship.x - 110), 220) * 0.8 + Math.sin(G.t * 0.9) * 0.012 - ship.vx * 0.00012, 6, dt);
}
function boardShip() {
  if (G.locked || G.party || UI.talkState || UI.open || ship.on) return;
  stopPlay(); placing.id = null; setMode('ride'); ship.on = true; ship.vx = 0;
  Object.assign(otter, { vx: 0, vy: 0, angle: 0, breath: 1, winded: 0, joy: 2 }); sound.play('jump'); shipBell(); bus.emit('board'); placeOnDeck();
}
function placeOnDeck() { const [x, y] = shipPt(HELM, DECK); Object.assign(otter, { x, y, vx: 0, vy: 0, angle: 0, face: ship.face, breath: 1, winded: 0, floating: 0 }); resetChain(); }
function leaveShip() {
  ship.on = false; const o = otter; setMode('air');
  Object.assign(o, { vy: -300, vx: -ship.face * 60, leapFrom: o.y, leapTop: o.y, fromWater: false, angle: o.face > 0 ? -0.3 : Math.PI + 0.3 }); resetChain(); sound.play('jump');
}
const shipBell = () => { for (const w of [0, 0.32]) { sound.pluck(1175, 0.12, w); sound.pluck(1760, 0.05, w); } };
function updateSail(dt) {
  const busy = !!UI.talkState || G.locked, ix = busy ? 0 : input.x; placing.id = null; ship.cd -= dt;
  ship.vx = damp(ship.vx, ix * 265, 1.1, dt); ship.x += ship.vx * dt;
  if (ship.x < SEAWEST || ship.x > DOCKX) { ship.x = clamp(ship.x, SEAWEST, DOCKX); ship.vx = 0; }
  if (Math.abs(ix) > 0.15) ship.face = ix > 0 ? 1 : -1;
  floatShip(dt); placeOnDeck(); if (input.jump && !busy) fireCannon();
  if (Math.abs(ship.vx) > 60) { bus.emit('setsail', { dt }); if (Math.random() < dt * 26) { const [x, y] = shipPt(172, 2); part('drop', x, y, ship.vx * 0.4 + rand(-40, 40), -rand(30, 120), 0.7, rand(2, 3.6)); } }
}

// ================================ The coconut cannon and the barrels that looked at him funny
const balls = [], BARRELS = [50130, 50560, 51000, 51430, 51830].map((x, i) => ({ x, i, t: 0, pop: 1 }));
const shotAngle = () => (input.y < -0.3 ? 0.8 : input.y > 0.3 ? -0.12 : 0.36), SHOT = 640;
const muzzle = () => shipPt(150, -66);
function fireCannon() {
  if (ship.cd > 0) return; ship.cd = 0.7; ship.kick = 1; ship.vx -= ship.face * 46; S.flags.fired = true; const [x, y] = muzzle(), a = shotAngle();
  balls.push({ x, y, vx: ship.face * Math.cos(a) * SHOT, vy: -Math.sin(a) * SHOT, rot: 0, cracker: crackerShot() }); sound.hiss(0.5, 420, 0.5); sound.tone(96, 0.4, { type: 'triangle', vol: 0.22, slide: 0.5 });
  for (let i = 0; i < 9; i++) part('dust', x + rand(-6, 10), y + rand(-8, 8), ship.face * rand(20, 150), rand(-50, 10), rand(0.6, 1.2), rand(6, 13), '#f4f1ea');
  bus.emit('cannon');
}
function updateShots(dt) {
  for (const q of BARRELS) { if (q.t > 0) { q.t -= dt; q.pop = 0; } else q.pop = Math.min(1, q.pop + dt * 1.6); }
  for (let i = balls.length - 1; i >= 0; i--) {
    const b = balls[i]; b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.rot += dt * 9;
    const q = BARRELS.find(q => q.t <= 0 && hypot(q.x - b.x, surfaceY(q.x) - 12 - b.y) < 42);
    if (q) {
      q.t = rand(16, 24); balls.splice(i, 1); const y = surfaceY(q.x) - 14; splash(q.x, 0.9); sound.play('bonk'); burst('confetti', q.x, y, 26, 210, 1.7, 6, CONFETTI); give('shell', b.cracker ? 3 : 1, q.x, y - 30); if (b.cracker) crumbs(q.x, y - 10, 16);
      floatText(q.x, y - 76, pick(['Direct hit!', 'Take that, barrel!', 'Arrr! Got it!', 'Bullseye!']), '#ffe9b0'); otter.joy = 1.6; bus.emit('barrel'); continue;
    }
    if (b.y > surfaceY(b.x) || b.y > groundY(b.x)) { if (groundY(b.x) > 0) splash(b.x, 0.45); if (b.cracker) crumbs(b.x, surfaceY(b.x) - 6, 14); balls.splice(i, 1); }
  }
}

// ================================ Planks to nail on, pieces to find
const PLANKX = Array.from({ length: 8 }, (_, i) => -158 + i * 45), nailing = () => !!S.active.tusk && shipStage() === 1;
const plankIn = i => shipStage() > 1 || S.ship.planks.includes(i);
function nailPlank(i) {
  if (S.ship.planks.includes(i)) return; S.ship.planks.push(i); const x = ship.x + PLANKX[i] * ship.face; sound.play('build'); otter.joy = 1.4; otter.hop = -6;
  burst('dust', x, ship.y - 14, 9, 70, 0.8, 6, '#e0c08c'); burst('spark', x, ship.y - 20, 6, 80, 0.6, 3, '#ffe9b0');
  floatText(x, ship.y - 86, S.ship.planks.length < 8 ? pick(['Tok, tok, tok!', 'That one sits!', 'Only slightly crooked.', 'Very ship-shape.']) : 'Not a single hole!'); bus.emit('plank'); UI.dirty = true; saveGame();
}
const PIECES = [{ id: 'wheel', x: 50300, name: 'The ship’s wheel' }, { id: 'anchor', x: 51230, name: 'The anchor. Oof, heavy' }, { id: 'bell', x: 51900, name: 'The ship’s bell' }, { id: 'matilda', x: 54240, name: 'Matilda the figurehead' }];
const salvaging = () => !!S.active.tusk && shipStage() === 2, hasPiece = id => shipStage() > 2 || S.ship.parts.includes(id);

// ================================ Captain Tusk
const captain = { say: 6 };
Object.assign(FRIENDS, { tusk: { name: 'Captain Tusk', kind: 'Walrus', x: CAMP, y: groundY(CAMP), r: 120, pitch: 0.55, col: '#b23a3a', top: 138, h: 60, isle: true } });
Object.assign(OUTFITS, { eyepatch: 'Eye patch' }); Object.assign(GIVER, { eyepatch: 'tusk' });
SOAK.tusk = ['Arrr! Man the pumps! Man the pumps!', 'I have fought storms wetter than you, little one. Two of them.'];
SMALLTALK.tusk = ['Seven seas I have sailed! Three of them were the same one, but still.', 'That parrot over there used to sit on my shoulder. He said I walk too bumpy.', 'A pirate never cries. It is sea spray. It is always sea spray.', 'I once stole a whole cheese. I gave it back. It was looking at me.', 'X marks the spot. Always. I have never once been wrong about an X.', 'I am from the far north, actually. I turned left at some point.'];
QUESTS.tusk = [
  { title: 'Wood for Captain Tusk’s ship', need: { items: { wood: 10, reed: 6 } },
    ask: ['Arrr! Who goes there? Friend, foe or fish?', 'An otter! Even better. I am Captain Tusk, terror of the seven seas. Well, four. Well, this one.', 'My ship, the Salty Biscuit, met a very big wave. The wave won. I have been sitting here ever since, looking fiercely at crabs.', 'Help me build her up again! Ten pieces of driftwood, and six reeds for the ropes. That would be a start.'],
    done: ['Arrr, that is proper wood! A bit wet. But so am I.', 'Look at her. Ribs like a whale! Now she needs something around them.'], reward: { shell: 6, text: 'The Salty Biscuit has ribs again' } },
  { title: 'Nail 8 planks onto the hull', need: { event: 'plank', n: 8 }, onAsk: () => { S.active.tusk.p = S.ship.planks.length; },
    ask: ['I would do the nailing myself, but I have flippers. Last time I nailed my own hat to the mast.', 'Take the hammer, walk along the ship and press E at every gap. Eight planks!'],
    done: ['I looked for holes and saw nothing at all. That is how you know it is good work.', 'She is starting to look like herself. A little rounder. Who is not?'], reward: { shell: 8, crystal: 2, text: 'The hull is watertight' } },
  { title: 'Find 4 lost pieces of the ship', need: { event: 'shippart', n: 4 }, onAsk: () => { S.active.tusk.p = S.ship.parts.length; },
    ask: ['That wave took all the best bits. The wheel, the anchor, the bell, and Matilda!', 'Matilda is the figurehead. She is made of wood, and a much better sailor than I am.', 'The first three sank somewhere between the big waves and my beach. Matilda drifted to the far side of my island. Look for something that glows.'],
    done: ['Matilda! You have barnacles on your nose! It suits you.', 'Wheel, anchor, bell. All there! Ding ding! Sorry. I missed that.'], reward: { shell: 8, pearl: 2, text: 'Matilda is back on board' } },
  { title: 'A sail for the Salty Biscuit', need: { items: { reed: 10, flower: 6 } },
    ask: ['Only one thing is missing. A ship without a sail is just a very big bathtub.', 'I can weave one from ten reeds. And I need six flowers for paint. The sail must have a terrifying picture on it.'],
    done: ['There! I painted the scariest thing I know. It has whiskers!', 'And this is for you. Every sailor on my ship gets one. Your eye is fine, it is only for the looks.', 'Now stand back, everybody! LAUNCH THE SHIP!'], reward: { shell: 10, outfit: 'eyepatch', flag: 'launched', text: 'The Salty Biscuit sails again' } },
  { title: 'Hit 5 barrels with the coconut cannon', need: { event: 'barrel', n: 5 },
    ask: ['She floats! I was almost completely sure that she would!', 'Climb aboard and take the wheel. ← and → to sail, Space for the coconut cannon. Hold ↑ to shoot far, ↓ to shoot close.', 'There are five old barrels out there. They looked at me funny. Show them who sails this sea!'],
    done: ['FIVE! Did you see their faces? Barrels have no faces, but did you SEE them?', 'Now, listen. Every pirate has a treasure. Mine was buried in a very secret place. Under my chair.', 'Take it. I have a ship again, and a first mate with whiskers. What would I want with gold?'], reward: { shell: 25, pearl: 4, stone: 'doubloon', text: 'The captain’s treasure' } },
];
{ const list = [
  { id: 'barrel', text: 'Hit 3 barrels with the coconut cannon', ev: 'barrel', n: 3, r: 3, when: () => afloat() },
  { id: 'setsail', text: 'Sail the Salty Biscuit for 12 seconds', ev: 'setsail', n: 12, r: 2, add: d => d.dt, when: () => afloat() },
  { id: 'cutlass', text: 'Catch a Silver Cutlassfish', ev: 'catch', n: 1, r: 4, test: d => d.sp === 'cutlass', when: () => S.zones.cove },
]; TASKS.push(...list); for (const t of list) TASK[t.id] = t; }
MORE_HINTS.push(
  { id: 'cove', text: 'Somebody is shouting “Arrr!” behind the big waves. Swim on to the right.', when: () => S.zones.drop, done: () => S.met.tusk },
  { id: 'planks', text: 'Walk along the ship and press E at every gap in the hull.', when: () => nailing() && otter.x > 52000, done: () => S.ship.planks.length > 2 },
  { id: 'helm', text: '← and → sail the ship, Space fires the coconut cannon. Hold ↑ to shoot far, ↓ to shoot close.', when: () => ship.on, done: () => !!S.flags.fired && !S.active.tusk },
);
PALMS.push([53560, 1.02, 1], [53740, 0.82, -1]);
KEEP.push([SLIPX - 230, SLIPX + 210, 'land'], [CAMP - 60, CAMP + 230, 'land']);
for (let i = 0; i < 26; i++) { const x = 51150 + i * 128 + hash(i + 400) * 60; if (groundY(x) > 60 && !PIECES.some(p => Math.abs(p.x - x) < 60)) REEFS.push({ x, i: i + 120, k: Math.floor(hash(i + 411) * 5), s: 0.8 + hash(i + 413) * 0.8 }); }
for (const [type, xs] of [['pebble', [51200, 51620, 52080, 52460, 54080, 54420]], ['shell', [51340, 51760, 52200, 52540, 54020, 54520]], ['pearl', [51480, 52010, 54360]], ['crystal', [51120]], ['flower', [53480, 53600, 53680]], ['wood', [51500, 52100]]])
  for (const x of xs) nodes.push({ type, x, y: groundY(x) - (type === 'crystal' ? 6 : type === 'flower' ? 0 : type === 'pearl' ? 4 : 5), t: 0, ph: hash(x) * TAU, pop: 1, ...(type === 'wood' ? { home: x, lo: 51080, hi: 52560 } : {}) });
for (const x of [51300, 51800, 54150]) vents.push({ x, t: hash(x) * 3 });

// ================================ Every moment
const deckNews = () => isleNews('tusk') && (S.quests.tusk < 5 || questReady('tusk')); // new harbour favours are asked off the ship
function shipNear() { return deckNews() ? { key: 'ttusk', label: 'Talk to Captain Tusk', act: () => talkTo('tusk') } : { key: 'hopoff', label: 'Hop off the ship', act: leaveShip }; }
function pirateNear() {
  const o = otter; if (o.mode === 'ride' || o.x < SEAWEST - 300) return null;
  if (nailing() && o.mode === 'land') {
    let best = null, bd = 34; PLANKX.forEach((dx, i) => { const d = Math.abs(ship.x + dx * ship.face - o.x); if (!plankIn(i) && d < bd) { bd = d; best = i; } });
    if (best !== null) return [bd * 0.3, { key: 'plank' + best, label: 'Nail on a plank', act: () => nailPlank(best) }];
  }
  if (afloat() && !deckNews()) { const d = hypot(ship.x - o.x, (ship.y - o.y) * 0.8); if (d < 215) return [d * (isleNews('tusk') ? 1.5 : 0.3), { key: 'aboard', label: 'Climb aboard the Salty Biscuit', act: boardShip }]; }
  return null;
}
function updatePirate(dt) {
  const o = otter, f = FRIENDS.tusk; if (ship.on && o.mode !== 'ride') ship.on = false; // drifted home from the deck
  if (conc.on && conc.home && conc.home.tusk) return; // singing or listening in the Meeuwenzaal tonight
  if (!S.flags.launched) { Object.assign(ship, { k: 0, x: SLIPX, y: groundY(SLIPX) - 40, vx: 0, face: -1, turn: -1, tilt: -0.02 }); balls.length = 0; } else if (ship.k === null) Object.assign(ship, { k: 1, x: DOCKX, y: 0 });
  if (G.title || o.x < WARM) { if (ship.k >= 1 && !ship.on) ship.x = DOCKX; return; }
  ship.kick = damp(ship.kick, 0, 7, dt); ship.turn = damp(ship.turn, ship.face, 6, dt); ship.sail = damp(ship.sail, S.flags.launched ? 1 : 0, 1, dt);
  if (S.flags.launched && ship.k < 1) { // down the beach she goes
    const was = ship.k; ship.k = Math.min(1, ship.k + dt / 5.5); ship.x = lerp(SLIPX, DOCKX, smooth(0.12, 1, ship.k));
    const y = Math.min(swim3(ship.x), groundY(ship.x) - 40); ship.y = y; ship.tilt = damp(ship.tilt, clamp((groundY(ship.x + 60) - groundY(ship.x - 60)) / 120, -0.22, 0.05) * (y < -8 ? 1 : 0), 4, dt);
    if (was < 0.15 && ship.k >= 0.15) { sound.play('whee'); burst('dust', ship.x, groundY(ship.x) - 6, 24, 160, 1.4, 10, '#e8d4a0'); }
    if (was < 0.62 && ship.k >= 0.62) { splash(ship.x - 120, 1); splash(ship.x, 1); splash(ship.x + 90, 1); }
    if (ship.k === 1) { sound.play('level'); shipBell(); burst('confetti', ship.x, ship.y - 190, 60, 300, 2.6, 7, CONFETTI); UI.toast('The Salty Biscuit is afloat', 'Captain Tusk is on deck already. Swim over and say hello.', 'heart'); saveGame(); }
  } else if (ship.k >= 1 && !ship.on) { ship.vx = 0; if (Math.abs(ship.x - DOCKX) > 5 && Math.abs(ship.x - o.x) > 1300) { ship.x = DOCKX; ship.face = ship.turn = -1; } floatShip(dt); }
  updateShots(dt);
  // The captain sits at his camp until there is a deck to stand on
  if (!S.flags.launched) { f.x = CAMP; f.y = groundY(CAMP); f.r = 120; }
  else { const [x, y] = shipPt(80, DECK), k = smooth(0.55, 0.95, ship.k); f.x = lerp(CAMP, x, k); f.y = lerp(groundY(CAMP), y, k) - Math.sin(k * Math.PI) * 60; f.r = 215; }
  if (salvaging() && o.mode === 'swim') for (const p of PIECES) if (!S.ship.parts.includes(p.id) && hypot(p.x - o.x, groundY(p.x) - 24 - o.y) < 56) {
    S.ship.parts.push(p.id); sound.play('chime'); o.joy = 2; burst('spark', p.x, groundY(p.x) - 24, 22, 130, 1.4, 4, '#ffe2a0'); floatText(o.x, o.y - 46, p.name); bus.emit('shippart', { id: p.id }); UI.dirty = true; saveGame();
  }
  if (S.met.tusk && !UI.talkState && Math.abs(f.x - o.x) < 420 && (captain.say -= dt) < 0) {
    captain.say = rand(16, 26);
    const lines = ship.on ? ['Hard to the left! Or the right!', 'Wind in the whiskers, arrr!', 'Matilda says you are doing well.', 'Mind the waves! No, do not mind them!'] : S.flags.launched ? ['Permission to come aboard!', 'What a ship. What a biscuit.'] : ['Arrr.', 'Shoo, crab! That is my tea.', 'Yo ho ho and a cup of cocoa...'];
    floatText(f.x, f.y - 142, pick(lines));
  }
}

// ================================ Pictures
function hullPath(c) { c.beginPath(); c.moveTo(-182, -70); c.quadraticCurveTo(-96, -46, 0, -44); c.quadraticCurveTo(104, -44, 184, -72); c.bezierCurveTo(168, -14, 140, 26, 92, 34); c.lineTo(-104, 34); c.bezierCurveTo(-152, 28, -174, -14, -182, -70); c.closePath(); }
function drawPiece(c, id) { // around 0,0
  c.lineCap = 'round';
  if (id === 'wheel') { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; line(c, 0, 0, Math.cos(a) * 24, Math.sin(a) * 24, '#8f6338', 4); fillEll(c, Math.cos(a) * 24, Math.sin(a) * 24, 3, 3, '#b98a5c'); } c.strokeStyle = '#a5764e'; c.lineWidth = 5; ell(c, 0, 0, 16, 16); c.stroke(); fillEll(c, 0, 0, 5.4, 5.4, '#e8c04e'); }
  else if (id === 'anchor') { c.strokeStyle = '#5b6678'; c.lineWidth = 6; ell(c, 0, -26, 6, 6); c.stroke(); line(c, 0, -20, 0, 20, '#5b6678', 6); line(c, -12, -11, 12, -11, '#5b6678', 5); c.beginPath(); c.arc(0, 0, 21, 0.25, Math.PI - 0.25); c.stroke(); for (const d of [-1, 1]) { c.fillStyle = '#5b6678'; c.beginPath(); c.moveTo(d * 26, -3); c.lineTo(d * 12, 5); c.lineTo(d * 25, 13); c.fill(); } }
  else if (id === 'bell') { c.fillStyle = '#e0aa3a'; c.beginPath(); c.moveTo(-15, 11); c.quadraticCurveTo(-10, 5, -10, -6); c.bezierCurveTo(-9, -20, 9, -20, 10, -6); c.quadraticCurveTo(10, 5, 15, 11); c.fill(); fillEll(c, 0, 12, 15, 3, '#b98526'); fillEll(c, 0, 15, 4, 4, '#8f6338'); fillEll(c, -4, -6, 2.4, 6, '#ffe59a', 0.2); fillEll(c, 0, -18, 3.4, 3.4, '#b98526'); }
  else { // Matilda, an otter with a fish tail
    c.fillStyle = '#d3a566'; blob(c, [[-22, 22], [-10, 2], [-6, -16], [6, -18], [10, -2], [2, 18], [-14, 30]]); c.fill(); c.strokeStyle = '#4fa39a'; c.lineWidth = 9; c.beginPath(); c.moveTo(-4, 14); c.quadraticCurveTo(-18, 26, -34, 18); c.stroke();
    fillEll(c, 4, -26, 11, 10, '#dcb27a'); fillEll(c, -3, -34, 3, 3, '#b98a50'); fillEll(c, 11, -22, 6, 4.6, '#efd3a4'); fillEll(c, 15, -24, 2, 1.7, '#5c3b22'); fillEll(c, 6, -28, 1.6, 1.8, '#5c3b22'); fillEll(c, 7, -19, 2.6, 1.5, 'rgba(226,110,90,.6)'); line(c, 6, -10, 22, -16, '#d3a566', 6);
    for (const [x, y] of [[-4, -35], [1, -37], [6, -36]]) fillEll(c, x, y, 2.6, 2.6, '#e8776a');
  }
}
function drawShip(c) {
  const st = shipStage(), n = sky.night * 0.5, m = (a, b = '#2b2c44') => mix(a, b, n), t = G.t, wet = S.flags.launched && ship.k > 0.6, pane = mix('#3b5870', '#ffdf92', clamp(sky.night * 1.6, 0, 1));
  c.save(); c.translate(ship.x, ship.y); c.rotate(ship.tilt); c.scale(Math.abs(ship.turn) < 0.1 ? 0.1 * Math.sign(ship.turn || 1) : ship.turn, 1); c.lineCap = c.lineJoin = 'round';
  if (!S.flags.launched) for (const x of [-120, -40, 40, 116]) { line(c, x - 16, 44, x, 22, m('#7c5535'), 7); line(c, x + 16, 44, x, 22, m('#7c5535'), 7); }
  if (st === 0) { // what the wave left behind
    line(c, -150, 32, 120, 34, m('#6d4c33'), 12); for (const [x, h, a] of [[-110, 58, -0.2], [-52, 74, 0.05], [30, 44, 0.35], [92, 62, 0.2]]) { c.strokeStyle = m('#86603f'); c.lineWidth = 8; c.beginPath(); c.moveTo(x, 32); c.quadraticCurveTo(x - 14, 32 - h * 0.5, x + a * 40, 32 - h); c.stroke(); }
    for (const [x, y, r] of [[-20, 28, 0.2], [14, 20, -0.35], [-76, 26, -0.1], [70, 26, 0.5]]) { c.save(); c.translate(x, y); c.rotate(r); rrect(c, -36, -5, 72, 10, 3); c.fillStyle = m('#a5764e'); c.fill(); c.restore(); }
    c.restore(); return;
  }
  // Ribs first, then every plank that has been nailed on
  c.save(); hullPath(c); c.clip(); c.fillStyle = m('#4d3524'); c.globalAlpha = st > 1 ? 1 : 0.28; c.fillRect(-190, -80, 380, 120); c.globalAlpha = 1;
  for (let i = 0; i < 10; i++) line(c, -164 + i * 36, -80, -150 + i * 33, 40, m('#86603f'), 7);
  for (let i = 0; i < 8; i++) if (plankIn(i)) {
    const x = -182 + i * 45.5; c.fillStyle = m('#b27b4a'); c.fillRect(x, -80, 46.5, 120); for (let j = 0; j < 7; j++) { c.fillStyle = m(['#bd8652', '#aa7344', '#b57e4c'][(j + i) % 3]); c.fillRect(x + (j % 2 ? 0 : 1), -76 + j * 16, 45, 14.4); }
    for (const y of [-42, -10, 20]) fillEll(c, x + 5, y, 1.7, 1.7, m('#6d4a2c'));
  }
  if (st > 1) { c.fillStyle = m('#c9493f'); c.fillRect(-190, 14, 380, 30); c.fillStyle = m('#f3e2b8'); c.fillRect(-190, 8, 380, 6); for (const x of [-96, -40, 16, 72]) { fillEll(c, x, -14, 11, 11, m('#e6bd57')); fillEll(c, x, -14, 7.6, 7.6, pane); } }
  if (wet) { c.fillStyle = css(sky.wt, 0.42); c.fillRect(-190, 2, 380, 44); }
  c.restore();
  if (nailing()) PLANKX.forEach((x, i) => { if (!plankIn(i)) { c.strokeStyle = css('#ffe9b8', 0.55 + Math.sin(t * 4 + i) * 0.3); c.lineWidth = 2.4; c.setLineDash([5, 6]); rrect(c, x - 18, -32, 36, 52, 5); c.stroke(); c.setLineDash([]); } });
  c.strokeStyle = m('#8f5f38'); c.lineWidth = 8; c.beginPath(); c.moveTo(-184, -71); c.quadraticCurveTo(-96, -46, 0, -44); c.quadraticCurveTo(104, -44, 186, -73); c.stroke();
  if (st > 1) { // the captain's cabin
    rrect(c, -182, -112, 74, 56, 6); c.fillStyle = m('#a8703f'); c.fill(); rrect(c, -190, -120, 90, 12, 5); c.fillStyle = m('#c9493f'); c.fill(); rrect(c, -160, -98, 28, 22, 6); c.fillStyle = m('#e6bd57'); c.fill(); rrect(c, -156, -94, 20, 14, 4); c.fillStyle = pane; c.fill(); line(c, 180, -72, 236, -98, m('#8f5f38'), 7);
  }
  const put = (id, x, y, s, r = 0) => { if (!hasPiece(id)) return; c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); drawPiece(c, id); c.restore(); };
  put('matilda', 196, -62, 0.86, 0.2); put('anchor', 128, -22, 0.74); put('bell', -118, -132, 0.62, Math.sin(t * 1.3) * 0.1);
  if (st > 2) { line(c, 4, -44, 4, -300, m('#8f5f38'), 11); line(c, 4, -298, 178, -76, m('#d9c49a'), 1.8); line(c, 4, -298, -172, -118, m('#d9c49a'), 1.8); rrect(c, -12, -268, 32, 20, 5); c.fillStyle = m('#a8703f'); c.fill(); }
  if (hasPiece('wheel')) { line(c, HELM + 26, -48, HELM + 26, -70, m('#7c5535'), 6); put('wheel', HELM + 26, -78, 0.72, ship.on ? ship.vx * 0.006 : 0); }
  if (st > 3) { // the sail, with the scariest thing the captain could think of
    const w = 16 + Math.min(26, Math.abs(ship.vx) * 0.1) + Math.sin(t * 1.4) * 4, k = Math.max(0.12, ship.sail), b = lerp(-226, -92, k); line(c, -76, -232, 88, -232, m('#8f5f38'), 7);
    c.fillStyle = m('#fbf1d9'); c.beginPath(); c.moveTo(-72, -230); c.lineTo(84, -230); c.quadraticCurveTo(84 + w, (b - 230) / 2, 90, b); c.quadraticCurveTo(10 + w * 0.6, b + 16, -66, b); c.quadraticCurveTo(-72 + w, (b - 230) / 2, -72, -230); c.fill();
    c.save(); c.clip(); c.fillStyle = m('#ef7f5f'); for (const x of [-72, 72]) c.fillRect(x - 12 + w * 0.5, -232, 24, 150);
    if (k > 0.6) {
      c.translate(8 + w * 0.6, -160); for (const s of [-1, 1]) { c.save(); c.scale(s, 1); c.rotate(0.55); line(c, -34, 24, 34, 24, m('#46505f'), 6); c.restore(); } fillEll(c, 0, -2, 25, 22, m('#46505f'));
      for (const s of [-1, 1]) { fillEll(c, s * 19, -20, 6, 6, m('#46505f')); fillEll(c, s * 9, -6, 5, 6, m('#fbf1d9')); for (const y of [4, 9]) line(c, s * 10, y, s * 28, y - 3 + (y - 4), m('#fbf1d9'), 1.6); } fillEll(c, 0, 4, 5, 3.6, m('#fbf1d9'));
    }
    c.restore();
    c.fillStyle = m('#c9493f'); c.beginPath(); c.moveTo(4, -302); c.quadraticCurveTo(-26, -310 + Math.sin(t * 5) * 5, -56, -296 + Math.sin(t * 5 + 1) * 7); c.quadraticCurveTo(-26, -290, 4, -284); c.fill();
    c.save(); c.translate(124 - ship.kick * 12, -58); c.rotate(ship.on ? -(shotAngle() - 0.1) * 0.7 : -0.12); rrect(c, -20, -9, 48, 18, 7); c.fillStyle = m('#414a5a'); c.fill(); rrect(c, 22, -11, 8, 22, 3); c.fillStyle = m('#59647a'); c.fill(); c.restore(); fillEll(c, 118, -49, 10, 10, m('#7c5535')); fillEll(c, 118, -49, 4, 4, m('#e6bd57'));
  }
  c.restore();
}
function drawTent(c, m) {
  c.save(); c.translate(CAMP + 122, groundY(CAMP + 122) + 4); c.fillStyle = m('#e9dcc0'); c.beginPath(); c.moveTo(-74, 0); c.quadraticCurveTo(-26, -40, -4, -102); c.quadraticCurveTo(26, -40, 78, 0); c.fill();
  c.fillStyle = m('#c9493f'); for (const [a, b] of [[-50, -28], [30, 54]]) { c.beginPath(); c.moveTo(-4, -102); c.quadraticCurveTo(a * 0.4, -40, a, 0); c.lineTo(b, 0); c.quadraticCurveTo(b * 0.4, -40, -4, -102); c.fill(); }
  c.fillStyle = m('#5e4634'); c.beginPath(); c.moveTo(-18, 0); c.quadraticCurveTo(-8, -34, -4, -62); c.quadraticCurveTo(4, -34, 18, 0); c.fill(); line(c, -4, -98, -4, -126, m('#8f6338'), 4);
  c.fillStyle = m('#3a4254'); c.beginPath(); c.moveTo(-4, -126); c.quadraticCurveTo(16, -130 + Math.sin(G.t * 4) * 3, 34, -122); c.lineTo(34, -106); c.quadraticCurveTo(16, -112, -4, -108); c.fill(); icon.heart(c, 15, -117, 0.3, m('#fbf1d9')); c.restore();
}
function drawBarrel(c, x, y, s, m) {
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = m('#9a683d'); c.beginPath(); c.moveTo(-15, -20); c.quadraticCurveTo(-22, 0, -15, 20); c.lineTo(15, 20); c.quadraticCurveTo(22, 0, 15, -20); c.fill();
  for (const d of [-7, 7]) { line(c, d, -19, d * 1.35, 0, m('#7c5231'), 1.6); line(c, d * 1.35, 0, d, 19, m('#7c5231'), 1.6); } for (const q of [-12, 12]) line(c, -17, q, 17, q, m('#59647a'), 4); fillEll(c, 0, -20, 15, 4, m('#b98a5c')); c.restore();
}
function drawCove(c, L, R) {
  if (R < SEAWEST - 200) return; const n = sky.night * 0.5, m = (a, b = '#2f3450') => mix(a, b, n), on = (x, w = 140) => x > L - w && x < R + w, t = G.t;
  if (salvaging()) for (const p of PIECES) if (!S.ship.parts.includes(p.id) && on(p.x)) { const y = groundY(p.x) - 20; c.globalAlpha = 0.55 + Math.sin(t * 3) * 0.2; c.drawImage(glow('#ffe2a0'), p.x - 80, y - 80, 160, 160); c.globalAlpha = 1; c.save(); c.translate(p.x, y); c.rotate(0.35); c.scale(1.15, 1.15); drawPiece(c, p.id); c.restore(); }
  if (on(CAMP + 122)) drawTent(c, m);
  if (on(CAMP + 42)) {
    const x = CAMP + 42, y = groundY(x); if (shipStage() < 5) { rrect(c, x - 66, y - 26, 30, 28, 4); c.fillStyle = m('#a5764e'); c.fill(); rrect(c, x - 70, y - 30, 38, 8, 3); c.fillStyle = m('#c08d5d'); c.fill(); }
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; fillEll(c, x + Math.cos(a) * 21, y + Math.sin(a) * 5, 7, 5, m(i % 2 ? '#a9a295' : '#8c857b')); } line(c, x - 13, y - 1, x + 11, y - 8, '#7c5535', 6); line(c, x + 13, y - 1, x - 11, y - 8, '#5d3d2a', 6); flame(c, x, y - 4, 0.95, t);
  }
  if (on(53660)) {
    const x = 53660, y = groundY(x); drawBarrel(c, x, y - 18, 0.95, m); drawBarrel(c, x + 38, y - 16, 0.85, m);
    if (shipStage() > 4) { rrect(c, x - 64, y - 24, 44, 24, 4); c.fillStyle = m('#8a5a38'); c.fill(); for (const d of [-56, -34]) { c.fillStyle = m('#d9a441'); c.fillRect(x + d, y - 24, 5, 24); } fillEll(c, x - 42, y - 25, 19, 5, '#4a2f22'); }
  }
  drawHarbour(c, L, R, m); if (on(ship.x, 330)) drawShip(c);
}
function drawShipFront(c, L, R) { // the rail in front of the crew, then everything that flies or floats
  if (R < SEAWEST - 200) return; const n = sky.night * 0.5, m = (a, b = '#2b2c44') => mix(a, b, n);
  if (S.flags.launched && ship.x > L - 330 && ship.x < R + 330) {
    c.save(); c.translate(ship.x, ship.y); c.rotate(ship.tilt); c.scale(ship.turn, 1); c.lineCap = 'round'; c.strokeStyle = m('#8f5f38'); c.lineWidth = 8; c.beginPath(); c.moveTo(-108, -54); c.quadraticCurveTo(-50, -44, 0, -44); c.quadraticCurveTo(52, -44, 102, -53); c.stroke();
    for (let i = 0; i < 6; i++) line(c, -90 + i * 34, -47, -90 + i * 34, -58, m('#a8703f'), 4.6); c.strokeStyle = m('#c08d5d'); c.lineWidth = 5; c.beginPath(); c.moveTo(-106, -68); c.quadraticCurveTo(-50, -58, 0, -58); c.quadraticCurveTo(52, -58, 100, -67); c.stroke(); c.restore();
  }
  if (S.flags.launched) for (const q of BARRELS) if (q.t <= 0 && q.x > L - 40 && q.x < R + 40) { const y = surfaceY(q.x); c.save(); c.translate(q.x, y - 8 + (1 - q.pop) * 40); c.rotate(Math.sin(G.t * 1.3 + q.i) * 0.14); drawBarrel(c, 0, 0, 1.05, m); c.restore(); c.fillStyle = css(sky.wt, 0.6); c.beginPath(); c.ellipse(q.x, y + 9, 27, 9, 0, 0, TAU); c.fill(); }
  for (const b of balls) { c.save(); c.translate(b.x, b.y); c.rotate(b.rot); b.cracker ? drawCracker(c, 0, 0, 11, 'salt') : drawCoconut(c, 0, 0, 9.5); c.restore(); }
  if (ship.on && ship.cd < 0.35 && !UI.talkState) { const [x, y] = muzzle(), a = shotAngle(); for (let i = 1; i < 9; i++) { const u = i * 0.085, px = x + ship.face * Math.cos(a) * SHOT * u, py = y - Math.sin(a) * SHOT * u + 450 * u * u; if (py > surfaceY(px)) break; fillEll(c, px, py, 3.2 - i * 0.18, 3.2 - i * 0.18, css('#fff6df', 0.7 - i * 0.05)); } }
}
function drawTusk(c, t, talk, eye, dozing) { // feet on 0,0, facing right
  const p = friendPos('tusk'), f = otter.x < p.x ? -1 : 1; if (ship.on) c.scale(f * ship.face, 1); // at sea he looks where the ship goes
  const b = Math.sin(t * 1.3) * 1.4, A = '#a07d68', D = '#7f5f4e', walk = S.flags.launched && ship.k < 1 ? Math.sin(t * 16) * 5 : 0; c.lineCap = c.lineJoin = 'round'; c.translate(0, walk > 0 ? -walk : 0);
  fillEll(c, -13, -4, 17, 6.5, D); fillEll(c, 14, -4, 17, 6.5, D); c.fillStyle = A; blob(c, [[-32, -8], [-36, -42 + b], [-20, -72 + b], [16, -74 + b], [34, -44 + b], [32, -8], [0, -2]]); c.fill();
  c.fillStyle = '#b23a3a'; blob(c, [[-34, -14], [-38, -44 + b], [-22, -72 + b], [2, -72 + b], [-2, -40 + b], [-6, -10]]); c.fill(); c.fillStyle = '#c84a44'; blob(c, [[35, -14], [37, -44 + b], [24, -70 + b], [16, -70 + b], [20, -40 + b], [22, -10]]); c.fill(); fillEll(c, 9, -36 + b, 12, 27, '#c4a48c');
  line(c, -5, -28 + b, 21, -28 + b, '#3f3127', 6); rrect(c, 3, -33 + b, 11, 10, 2); c.fillStyle = '#e8c04e'; c.fill(); for (const y of [-60, -48]) fillEll(c, -6, y + b, 2.3, 2.3, '#e8c04e');
  c.save(); c.translate(-27, -52 + b); c.rotate(talk ? -0.9 + talk * 0.3 : 0.25); fillEll(c, -4, 14, 9, 19, '#b23a3a', 0.2); fillEll(c, -8, 31, 8, 7, A); c.restore(); c.save(); c.translate(31, -54 + b); c.rotate(-0.35 + Math.sin(t * 1.1) * 0.08); fillEll(c, 5, 13, 8, 17, '#c84a44', -0.25); fillEll(c, 9, 29, 7.5, 6.5, A); c.restore();
  fillEll(c, 5, -90 + b, 27, 24, A); for (const [x, y] of [[4, -72], [24, -72]]) { c.fillStyle = '#fff8e8'; c.beginPath(); c.moveTo(x - 4, y + b); c.lineTo(x + 4, y + b); c.quadraticCurveTo(x + 2, y + 15 + b, x - 2, y + 24 + b); c.quadraticCurveTo(x - 5, y + 10 + b, x - 4, y + b); c.fill(); }
  if (talk > 0) fillEll(c, 14, -70 + b, 6, 4.4, '#7a3a34'); fillEll(c, 4, -79 + b, 13.5, 10.5, '#d8bda4'); fillEll(c, 24, -79 + b, 12.5, 10, '#d8bda4'); fillEll(c, 15, -88 + b, 6, 4.4, '#4a342b');
  for (const [x, y] of [[-1, -80], [4, -76], [8, -82], [22, -76], [27, -81], [31, -77]]) fillEll(c, x, y + b, 1.2, 1.2, '#8f6f5a'); for (const [x, d] of [[-6, -1], [34, 1]]) for (const k of [-4, 1, 6]) line(c, x, -79 + k * 0.6 + b, x + d * 12, -80 + k + b, 'rgba(255,248,232,.8)', 1.3);
  line(c, -20, -104 + b, 28, -96 + b, '#2f2a33', 3); fillEll(c, 24, -97 + b, 6.6, 6, '#2f2a33'); eye(5, -98 + b, 3); line(c, 0, -107 + b, 10, -106 + b, D, 3.4);
  c.save(); c.translate(3, -108 + b); c.rotate(-0.06); c.fillStyle = '#2f3346'; c.beginPath(); c.moveTo(-36, 4); c.quadraticCurveTo(-30, -20, -14, -21); c.quadraticCurveTo(0, -32, 14, -21); c.quadraticCurveTo(30, -20, 36, 4); c.quadraticCurveTo(0, -11, -36, 4); c.fill();
  c.strokeStyle = '#e8c04e'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-34, 3); c.quadraticCurveTo(0, -11, 34, 3); c.stroke(); icon.heart(c, 1, -15, 0.34, '#fbf1d9'); c.restore(); fillEll(c, -9, -84 + b, 5, 3.2, 'rgba(226,110,90,.38)');
}
function drawEyepatch(c) { line(c, -12.5, -5, 13, -7.5, '#2f2a33', 2.2); fillEll(c, 5.4, -4, 4.6, 4.8, '#2f2a33'); fillEll(c, 4.2, -5.4, 1.4, 1, 'rgba(255,255,255,.35)'); }
function coveLights(lights, L, R) {
  if (R < SEAWEST - 200) return; const add = (x, y, r, a, col, g) => { if (x > L - r && x < R + r) lights.push([x, y, r, a, col, g]); }, k = sky.night;
  add(CAMP + 42, groundY(CAMP + 42) - 20, 200 + Math.sin(G.t * 10) * 6, 0.9, '#ffb45e', 0.42 * k); if (salvaging()) for (const p of PIECES) if (!S.ship.parts.includes(p.id)) add(p.x, groundY(p.x) - 20, 160, 0.9, '#ffe2a0', 0.45);
  if (S.flags.launched) { const [x, y] = shipPt(-146, -88), [x2, y2] = shipPt(0, -30); add(x, y, 150, 0.9, '#ffd98a', 0.4 * k); add(x2, y2, 240, 0.65, '#ffd98a', 0.12 * k); }
}
