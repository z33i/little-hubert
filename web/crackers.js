'use strict';
// Rice crackers. Hubert is crazy about them: he smells them from far away, eats them on his back and gets the zoomies.
// Osen the tanuki has a floating rice farm on The Deep. Rice is grown there, ground at the Old Mill and toasted on the grill.

const FLAVOURS = {
  salt: { name: 'Salty cracker', text: 'The classic. Pure zoomies.', cost: {}, taste: 'plain and salty', col: '#e2b063' },
  sesame: { name: 'Sesame cracker', text: 'Little fish follow you around.', cost: { seed: 2 }, secs: 50, taste: 'nutty', where: 'Seeds hide between reeds and flowers.', col: '#dba457' },
  seaweed: { name: 'Seaweed cracker', text: 'You can hold your breath four times as long.', cost: { seaweed: 2 }, secs: 120, taste: 'that tastes of the sea', where: 'Broad green leaves on the floor of the Kelp Forest.', col: '#dfae62' },
  wasabi: { name: 'Wasabi cracker', text: 'An enormous squirt, and a very red face.', cost: { wasabi: 1 }, secs: 50, taste: 'that bites back', where: 'Wasabi grows under water by the Singing Falls.', col: '#bfc66c' },
  honey: { name: 'Honey cracker', text: 'Neighbours come over for a cuddle.', cost: { honey: 1 }, secs: 60, taste: 'sweet', where: 'There is a beehive on the right-hand island of Blossom Bank.', col: '#e79a32' },
  coconut: { name: 'Coconut cracker', text: 'Slow, high, floaty jumps.', cost: { coconut: 1 }, secs: 50, taste: 'from somewhere warm', where: 'Coconuts grow on the far side of the mountain.', col: '#f0dcb0' },
  burnt: { name: 'Burnt cracker', text: 'Tastes of campfire. He eats it anyway.', secs: 16, taste: 'a little darker', where: 'Leave some on the grill for too long.', col: '#3d2f2b' },
};
const FLAVIDS = Object.keys(FLAVOURS);
const freshCrack = () => ({ have: {}, known: [], baked: [], loves: {}, given: {}, paddies: [null, null, null], ate: 0, last: 'salt', thief: null, thiefDay: 0, free: 0, ammo: 0 });
const nibble = { on: false, id: 'salt', t: 0, bites: 0, crumbT: 0 }, zoom = { t: 0 }, buff = { id: null, t: 0, max: 1 }, craze = { k: 0, on: false, sniff: 0, src: null };
const grill = { on: false, id: 'salt', t: 0, sizzle: 0 }, bag = { on: false, x: 0, t: 45, id: 'salt', life: 0 }, milling = { t: 0, n: 0, x: 0 };
function resetCrackers() { Object.assign(nibble, { on: false, t: 0 }); zoom.t = 0; Object.assign(buff, { id: null, t: 0 }); Object.assign(craze, { k: 0, on: false, src: null }); grill.on = false; Object.assign(bag, { on: false, t: 45 }); milling.n = 0; for (const id in strolls) delete strolls[id]; }
const buffed = id => buff.id === id && buff.t > 0;
const zoomies = () => (zoom.t > 0 ? 1.35 : 1), springy = () => (zoom.t > 0 ? 1.15 : 1), airy = () => (buffed('coconut') ? 0.42 : 1);
const cookies = id => S.crack.have[id] || 0, cookieJar = () => FLAVIDS.reduce((n, id) => n + cookies(id), 0), tinOpen = () => S.crack.known.length > 0;
function crumbs(x, y, n = 6) { burst('spark', x, y, n, 70, 0.9, 2.8, '#e9b968'); }
function gain(id, n, x, y) {
  if (!S.crack.known.includes(id)) { S.crack.known.push(id); if (S.crack.known.length > 1) UI.toast(`New in the tin: ${FLAVOURS[id].name.toLowerCase()}`, FLAVOURS[id].text, 'cracker'); }
  S.crack.have[id] = cookies(id) + n; floatText(x, y, n > 1 ? `${n} × ${FLAVOURS[id].name.toLowerCase()}` : FLAVOURS[id].name, '#ffe9b0', { icon: 'cracker' }); UI.dirty = true;
}

// ================================ Eating
function crunch() { sound.hiss(0.07, 3600, 0.42); sound.hiss(0.05, 2100, 0.34, 0.045); sound.tone(520, 0.05, { type: 'triangle', vol: 0.07, slide: 0.6 }); }
function eatCracker(id) {
  if (!cookies(id) || nibble.on) return sound.play('no'); if (UI.open) UI.hide(); const o = otter;
  if (o.mode === 'swim' && o.y > surfaceY(o.x) + 34) { floatText(o.x, o.y - 40, 'Crackers go soggy down here. Up first!'); return sound.play('no'); }
  if (!['swim', 'land'].includes(o.mode) || G.locked || G.party) { floatText(o.x, o.y - 84, 'Not right now!'); return sound.play('no'); }
  stopPlay(); placing.id = null; S.crack.have[id]--; S.crack.last = id; Object.assign(nibble, { on: true, id, t: 0, bites: 0 }); sound.play('pickup', 1.2); UI.dirty = true;
}
const eatNumber = n => { const id = FLAVIDS[n - 1]; if (id) eatCracker(id); };
function crackerKey() {
  if (UI.open === 'crackers') { const id = cookies(S.crack.last) ? S.crack.last : FLAVIDS.find(cookies); return id ? eatCracker(id) : sound.play('no'); }
  if (UI.open) return; if (!tinOpen()) { UI.toast('No rice crackers yet', 'Something smells wonderful out on The Deep.', 'cracker'); return; } UI.show('crackers');
}
function updateNibble(dt) {
  if (!nibble.on) return; const o = otter; nibble.t += dt; if (o.mode === 'swim') { o.idle = Math.max(o.idle, 1.4); o.floating = Math.min(1, o.floating + dt * 2); } else if (o.mode !== 'land') { nibble.t = 9; }
  const [mx, my] = o.mode === 'swim' ? [o.x - o.face * 30, surfaceY(o.x) - 16] : [o.x + o.face * 18, o.y - 50];
  if (nibble.t > 0.6 + nibble.bites * 0.42 && nibble.bites < 5) { nibble.bites++; crunch(); crumbs(mx, my, 5); o.squash = 0.06; if (nibble.bites === 1 || nibble.bites === 4) floatText(o.x, o.y - (o.mode === 'swim' ? 46 : 88), pick(['Crunch!', 'Krrrck!', 'Crunch crunch!', 'Mmmmh!'])); }
  if (nibble.t > 2.9) { nibble.on = false; nibble.crumbT = 7; swallowed(nibble.id); }
}
function swallowed(id) {
  const o = otter, k = FLAVOURS[id]; S.crack.ate++; o.joy = 2.4; o.idle = 0; zoom.t = 15; Object.assign(buff, { id: k.secs ? id : null, t: k.secs || 0, max: k.secs || 1 }); sound.play('whee'); burst('heart', o.x, o.y - 40, 4, 50, 1.4, 8, '#e88d8d');
  floatText(o.x, o.y - (o.mode === 'swim' ? 58 : 100), { salt: 'ZOOMIES!', sesame: 'The little fish can smell it!', seaweed: 'Deep breath... and dive!', wasabi: 'HOT! HOT! HOT!', honey: 'Everybody wants a cuddle!', coconut: 'So... light...', burnt: 'Tastes of campfire. More!' }[id], '#ffe9b0');
  if (id === 'seaweed') o.breath = 1; if (id === 'wasabi') { o.water = 1; for (let i = 0; i < 12; i++) part('steam', o.x + rand(-10, 10), o.y - 50, rand(-40, 40), -rand(30, 80), 1.6, rand(8, 14), '#ffffff'); }
  bus.emit('crunch', { id }); UI.dirty = true; saveGame();
}
let spinAt = 0; // a happy somersault on every leap
function happyRoll(dt) { const o = otter; if (!(zoom.t > 0) || !o.fromWater) return 0; if (G.t - spinAt > 0.12) o.spin = 0; spinAt = G.t; o.spin += o.face * dt * 9; return o.spin; }

// ================================ The nose
function crackSources() {
  const out = []; if (bag.on) out.push(bag.x); if (!S.met.osen || S.crack.free !== S.day || grill.on) out.push(FARM.x + 60); return out;
}
function updateNose(dt) {
  const o = otter; craze.src = null; if (o.x > 0 && o.y > -600 && o.y < 90 && !nibble.on && !G.party && o.mode !== 'ride') { let bd = S.met.osen ? 1700 : 2600; for (const x of crackSources()) { const d = Math.abs(x - o.x); if (d < bd && d > 70) { bd = d; craze.src = x; } } }
  const on = craze.src !== null; if (on && !craze.on && craze.sniff <= 0) { craze.sniff = 50; sound.hiss(0.12, 1500, 0.2); sound.hiss(0.12, 1700, 0.24, 0.22); floatText(o.x, o.y - (o.mode === 'swim' ? 44 : 88), pick(['Sniff... sniff! CRACKERS!', 'Sniff sniff... is that...?', 'His nose knows!'])); }
  craze.on = on; craze.sniff -= dt; craze.k = damp(craze.k, on ? 1 : 0, 2.2, dt);
}

// Now and then a little bag drifts by that fell off Osen's farm
function updateBag(dt) {
  const o = otter; if (!S.met.osen) return;
  if (!bag.on) { bag.t -= dt; if (bag.t < 0) { bag.t = 6; const d = pick([-1, 1]), x = [d, -d].map(k => o.x + k * rand(900, 1450)).find(x => x > 200 && x < 28000 && groundY(x) > 60 && !inGrotto(x) && !damBlocks(x, 20)); if (x && o.mode === 'swim' && o.y < 400) Object.assign(bag, { on: true, x, life: 170, id: pick(S.crack.known.filter(id => id !== 'burnt').concat('salt')) }); } return; }
  bag.life -= dt; const nx = bag.x - dt * 7; if (groundY(nx) > 40 && !damBlocks(nx, 20) && !inGrotto(nx) && nx > 140) bag.x = nx;
  if (bag.life < 0 || Math.abs(bag.x - o.x) > 2600) { bag.on = false; bag.t = rand(60, 120); return; }
  if (o.mode !== 'fly' && hypot(bag.x - o.x, surfaceY(bag.x) - 8 - o.y) < 46) { bag.on = false; bag.t = rand(140, 240); sound.play('catch'); otter.joy = 2; crumbs(bag.x, -10, 12); gain(bag.id, 2, bag.x, -50); bus.emit('bagfound'); saveGame(); }
}

// ================================ Osen's floating farm
const FARM = { x: 6240, w: 400, y: -16, type: 'farm' }; platforms.push(FARM);
const farmY = () => FARM.y + surfaceY(FARM.x) * 0.6, BEDS = [-162, -106, -50].map((dx, i) => ({ i, x: FARM.x + dx })), HANDMILL = FARM.x - 4, GRILL = FARM.x + 36, STALLX = FARM.x + 128;
function clearFarm() { const r = FARM.w / 2 + 60; for (const p of S.placed.filter(p => ITEMS[p.id].kind === 'float' && Math.abs(p.x - FARM.x) < r)) { S.placed.splice(S.placed.indexOf(p), 1); S.bag[p.id] = (S.bag[p.id] || 0) + 1; } }
const RIPE = 3, thirsty = q => { const p = S.crack.paddies[q.i]; return !!p && p.g < RIPE && p.w < 0.8; };
function updatePaddies(dt) {
  for (const q of BEDS) {
    const p = S.crack.paddies[q.i]; if (!p || p.g >= RIPE) continue; if (G.rain > 0.7) p.w = 1; if (p.w <= 0) continue; p.g += dt / 36; p.w = Math.max(0, p.w - dt / 50);
    if (p.g >= RIPE) { p.g = RIPE; if (S.crack.paddies.every(k => !k || k.g >= RIPE)) UI.toast('The rice is ripe', 'It is waiting on Osen’s farm, all golden.', 'rice'); }
  }
}
bus.on('dawn', () => { for (const p of S.crack.paddies) if (p && p.g < RIPE) p.g = Math.min(RIPE, p.g + 1); });
function wetPaddy(q) { const p = S.crack.paddies[q.i], dry = p.w <= 0; p.w = Math.min(1, p.w + 0.045); if (dry) sound.play('pickup', 1.3); if (p.w >= 1) { burst('spark', q.x, farmY() - 16, 8, 60, 0.8, 3, '#bfeaf0'); bus.emit('paddyfull'); } }
function plantRice(q) { S.crack.paddies[q.i] = { g: 0, w: 0.25 }; sound.play('pickup', 0.8); burst('drop', q.x, farmY() - 12, 8, 70, 0.6, 2.4); bus.emit('riceplant'); UI.dirty = true; }
function reapRice(q) { S.crack.paddies[q.i] = null; give('rice', 3, q.x, farmY() - 50); sound.play('catch'); otter.joy = 1.6; burst('spark', q.x, farmY() - 36, 16, 100, 1, 3.4, '#f0cf6a'); bus.emit('riceharvest'); UI.dirty = true; saveGame(); }
function crackTargets(add) { for (const q of BEDS) if (thirsty(q)) add(q.x, farmY() - 14, 27, () => wetPaddy(q), false); }
const crackAims = up => (up ? [] : BEDS.filter(thirsty).map(q => [q.x, farmY() - 14]));

// ---- Grinding: at the Old Mill, and later with the little hand mill Millie sends
const MILLDOOR = 14812, handmill = () => (S.quests.osen || 0) >= 3;
function grindRice(x) { if (milling.n || !haveRes('rice')) return sound.play('no'); Object.assign(milling, { n: haveRes('rice'), t: 0, x }); S.inv.rice = 0; if (x === MILLDOOR) MILL.spin = Math.max(MILL.spin, 4); sound.play('build'); UI.dirty = true; }
function updateMilling(dt) {
  if (!milling.n) return; milling.t += dt; const y = milling.x === MILLDOOR ? groundY(MILLDOOR) : farmY();
  if (Math.random() < dt * 26) part('dust', milling.x + rand(-26, 26), y - rand(8, 40), rand(-30, 30), -rand(5, 30), 1, rand(5, 11), '#fbf6ea'); if (Math.random() < dt * 9) sound.hiss(0.09, 700, 0.12);
  if (milling.t > 2) { const n = milling.n; milling.n = 0; give('flour', n, milling.x, y - 60); sound.play('catch'); otter.joy = 1.4; for (let i = 0; i < n; i++) bus.emit('grind'); saveGame(); }
}

// ---- Toasting. Take them off while the needle is in the golden part.
const TOAST = 5.6, costOf = id => ({ flour: 2, ...FLAVOURS[id].cost }), GOLD = [0.56, 0.74], FINE = [0.42, 0.88];
function startToast(id) { if (grill.on || !canAfford(costOf(id))) return sound.play('no'); pay(costOf(id)); UI.hide(); Object.assign(grill, { on: true, id, t: 0, sizzle: 0 }); sound.hiss(0.8, 2600, 0.2); UI.dirty = true; }
function takeOff() {
  const t = grill.t, id = grill.id, y = farmY() - 84, res = t >= FINE[1] ? 'burnt' : t >= GOLD[0] && t <= GOLD[1] ? 'golden' : t >= FINE[0] ? 'good' : 'pale'; grill.on = false;
  if (res === 'burnt') { gain('burnt', 3, GRILL, y); sound.play('no'); for (let i = 0; i < 12; i++) part('dust', GRILL + rand(-20, 20), y + 30, rand(-20, 20), -rand(20, 60), 1.8, rand(8, 15), '#57504e'); floatText(GRILL, y - 34, 'Oh. Very dark. He wants them anyway!'); }
  else {
    gain(id, { golden: 4, good: 3, pale: 2 }[res], GRILL, y); sound.play(res === 'golden' ? 'level' : 'catch'); otter.joy = 2; if (res === 'golden') burst('spark', GRILL, y + 20, 26, 150, 1.3, 4, '#ffe08a');
    floatText(GRILL, y - 34, { golden: 'Golden! Perfect!', good: 'Nice and crisp!', pale: 'A bit pale, a bit chewy' }[res]); if (!S.crack.baked.includes(id)) { S.crack.baked.push(id); if (id !== 'salt') bus.emit('newflavour'); }
  }
  bus.emit('toast', { res, id }); saveGame();
}
function updateGrill(dt) {
  if (!grill.on) return; grill.t += dt / TOAST; if ((grill.sizzle -= dt) < 0) { grill.sizzle = rand(0.12, 0.4); if (Math.abs(otter.x - GRILL) < 700) sound.hiss(0.14, rand(2200, 4200), 0.08); }
  if (Math.random() < dt * 9) part('steam', GRILL + rand(-20, 20), farmY() - 48, rand(-6, 6), -rand(18, 34), 1.8, rand(6, 11), grill.t > 0.85 ? '#6b6361' : '#ffffff'); if (grill.t > 1.15) takeOff();
}

// ---- The bees on Blossom Bank
const HIVE = 11978;
function askBees() { if (!canAfford({ flower: 2 })) return sound.play('no'); pay({ flower: 2 }); give('honey', 2, HIVE, groundY(HIVE) - 60); sound.play('chime'); burst('spark', HIVE, groundY(HIVE) - 40, 12, 80, 1, 3, '#f7c948'); bus.emit('honey'); saveGame(); }

// ================================ What E can do here
function crackNear() {
  const o = otter; if (o.mode === 'ride' || nibble.on) return null;
  const out = [], put = (x, r, key, label, act, extra = {}) => { const d = Math.abs(x - o.x); if (d < r) out.push([d * 0.4, { key, label, act, ...extra }]); };
  if (o.x < 0) { if (o.mode === 'land' && tinOpen()) put(TINX, 20, 'tin', 'Open the cracker tin', () => UI.show('crackers')); return out[0] || null; }
  if (grill.on && Math.abs(o.x - GRILL) < 150 && o.y > -160) return [-60, { key: 'takeoff', label: 'Take them off the grill!', act: takeOff }];
  if (o.mode !== 'land') return null;
  if (Math.abs(o.x - FARM.x) < FARM.w / 2) {
    if (S.flags.paddy) for (const q of BEDS) {
      const p = S.crack.paddies[q.i]; if (!p) put(q.x, 27, 'rp' + q.i, 'Plant rice', () => plantRice(q)); else if (p.g >= RIPE) put(q.x, 27, 'rr' + q.i, 'Harvest the rice', () => reapRice(q));
      else if (p.w < 0.35) put(q.x, 27, 'rw' + q.i, 'Rice likes wet feet. Step back and squirt it', () => sound.play('no'), { kbd: 'F' });
    }
    if (handmill() && haveRes('rice') && !milling.n) put(HANDMILL, 24, 'hm', 'Grind the rice', () => grindRice(HANDMILL)); if (handmill() && !grill.on) put(GRILL, 28, 'grill', 'Toast rice crackers', () => UI.show('grill'));
  }
  if (haveRes('rice') && !milling.n) { if (S.flags.mill || MILL.spin > 1) put(MILLDOOR, 60, 'mill', `Grind the rice (${haveRes('rice')})`, () => grindRice(MILLDOOR)); else put(MILLDOOR, 60, 'millw', 'Squirt the wheel to make it turn', () => sound.play('no'), { kbd: 'F' }); }
  put(HIVE, 34, 'hive', 'Swap flowers for honey', askBees, { cost: { flower: 2 } }); return out.sort((a, b) => a[0] - b[0])[0] || null;
}

// ================================ Crackers as presents
const LOVES = {
  hector: 'salt', pip: 'honey', mabel: 'sesame', tobias: 'seaweed', bruno: 'burnt', luma: 'honey', hazel: 'sesame', millie: 'salt', clement: 'seaweed', nori: 'seaweed', ollie: 'coconut', percy: 'wasabi', wilma: 'seaweed', greta: 'wasabi', rocco: 'honey', wolke: 'coconut', edda: 'sesame', juni: 'honey',
  tula: 'seaweed', shelby: 'salt', paco: 'coconut', mango: 'wasabi', marin: 'coconut', lotte: 'honey', coralie: 'sesame', tam: 'wasabi', nilo: 'salt', perla: 'honey', santa: 'honey', rudolph: 'salt', nutmeg: 'sesame', tinsel: 'coconut', jingles: 'honey', bambi: 'burnt', nemo: 'honey', purrcival: 'seaweed', saffron: 'sesame', tusk: 'wasabi', osen: 'salt',
};
const LOVELINES = {
  salt: 'Salt! Just salt! Nobody understands how good that is. You do.', sesame: 'Sesame! I will be finding little seeds everywhere until Thursday. Worth it.', seaweed: 'Seaweed! It tastes like a very good day at the beach.', wasabi: 'WASABI! Ha! I can feel my ears! I did not even know I could feel my ears!',
  honey: 'Honey! Sticky paws, happy heart. Come here, you.', coconut: 'Coconut! I closed my eyes and heard waves. Or was that you chewing?', burnt: 'Burnt! Properly burnt! Everybody else always takes them off too early.',
};
const loveOf = id => LOVES[id] || 'salt', lovedN = () => Object.keys(S.crack.loves).length;
function treatee() {
  let best = null, bd = 1e9;
  for (const id in FRIENDS) { if (!S.met[id] || (id === 'juni' && !juniHere()) || atParty(id) || S.crack.given[id] === S.day) continue; const p = friendPos(id), d = hypot(p.x - otter.x, (p.y - otter.y) * 0.7); if (d < FRIENDS[id].r + 25 && d < bd) { bd = d; best = id; } }
  return best;
}
function treatFriend(fl) {
  const id = treatee(); if (!id || !cookies(fl)) return sound.play('no'); UI.hide(); S.crack.have[fl]--; S.crack.given[id] = S.day; const p = friendPos(id), love = loveOf(id) === fl, first = love && !S.crack.loves[id]; crunch(); crumbs(p.x, p.y - 44, 10); UI.dirty = true;
  let lines = love ? [LOVELINES[fl]] : fl === 'burnt' ? ['It is... crunchy. And black. How kind of you.', `Perhaps next time one ${FLAVOURS[loveOf(id)].taste}?`] : ['Crunch. Oh, thank you! That is good.', `Between us: what I really dream of is a cracker ${FLAVOURS[loveOf(id)].taste}.`];
  if (id === 'tusk') { S.crack.ammo += 6; lines = [love ? 'Arrr! It burns! It is WONDERFUL!' : 'Arrr, a fine biscuit! Round. Hard. Flies well, I bet.', 'Do you know what I am thinking? CANNON! I will load six of them. They make three times the mess!']; }
  UI.talk(id, lines, () => {
    give('shell', first ? 5 : love ? 2 : 1, p.x, p.y - 60); if (love) { S.crack.loves[id] = true; sound.play('chime'); burst('heart', p.x, p.y - 60, 9, 70, 1.8, 9, '#e88d8d'); otter.joy = 2; }
    if (first) UI.toast(`${FRIENDS[id].name} loves these`, `That is ${lovedN()} favourite${lovedN() > 1 ? 's' : ''} found. They are listed in the cracker tin.`, 'cracker');
    if (first && lovedN() === 10) { give('shell', 30); give('pearl', 5); UI.toast('Cracker friends', 'Ten neighbours, ten favourites. They all put together: 30 shells and 5 pearls.', 'heart'); }
    bus.emit('treat', { id, love }); saveGame();
  });
}
const crackerShot = () => S.crack.ammo > 0 && !!S.crack.ammo--;

// ================================ Who took a cracker? Follow the crumbs.
const TINX = -808, THIEVES = {
  hector: 'I was guarding it. From the inside. Of my beak.', pip: 'It was on a shelf! I can JUMP to shelves! What was I supposed to do?', mabel: 'Oh dear. The little ones were hungry. I mean, I was hungry. The little ones told me not to.', tobias: 'I only wanted to look at it. That was yesterday. Then it was gone. Very fast, for me.',
  bruno: 'I tested whether it was structurally sound. It was not. It is now inside me.', hazel: 'I rolled past, and it got stuck on my spikes. Then it got stuck in my mouth.', millie: 'I am a mouse. It was a snack. In a cave. In the dark. Be honest, what did you expect?', rocco: 'Borrowed. I borrowed it. You can have the crumbs back.',
};
function crackThief() {
  const list = Object.keys(THIEVES).filter(id => S.met[id] && friendPos(id).x > 900 && friendPos(id).x < 16000), fl = FLAVIDS.filter(id => cookies(id) && id !== 'burnt'); if (S.crack.thief || !list.length || !fl.length || cookieJar() < 2 || S.day - S.crack.thiefDay < 2) return false;
  const id = pick(list), f = pick(fl); S.crack.have[f]--; S.crack.thief = { id, f, n: 0 }; S.crack.thiefDay = S.day; UI.toast('The tin is open!', `One ${FLAVOURS[f].name.toLowerCase()} is missing. There are crumbs, and they lead out of the cave.`, 'cracker'); UI.dirty = true; return true;
}
bus.on('dawn', () => { if (Math.random() < 0.6) crackThief(); });
const CRUMBGAP = 260, crumbAt = i => { const x = 170 + i * CRUMBGAP + hash(i + 70) * 60; return [x, groundY(x) < 0 ? groundY(x) - 3 : surfaceY(x) - 2]; };
const trailEnd = () => Math.max(0, Math.floor((friendPos(S.crack.thief.id).x - 200) / CRUMBGAP));
function updateTrail() {
  const q = S.crack.thief, o = otter; if (!q || o.x < 60) return; const end = trailEnd(), i = clamp(Math.round((o.x - 200) / CRUMBGAP), 0, end - 1); if (end < 1 || i < q.n) return;
  const [x, y] = crumbAt(i); if (hypot(x - o.x, y - o.y) < 60) { q.n = i + 1; sound.play('pickup', 1 + (i % 6) * 0.1); crumbs(x, y - 4, 7); if (i % 5 === 1) floatText(o.x, o.y - 50, pick(['More crumbs!', 'Aha!', 'Getting warmer...', 'This way!'])); bus.emit('crumb'); }
}
function crackTalk(id, news) { // true when crackers were the topic
  const q = S.crack.thief, p = friendPos(id);
  if (q && q.id === id) {
    UI.talk(id, ['Cracker? What cracker? I have never seen a cracker in my... are those crumbs on me?', THIEVES[id], `Sorry. Here, take this. And if you ever want to bring me one: I love a cracker ${FLAVOURS[loveOf(id)].taste}.`], () => { S.crack.thief = null; give('shell', 6, p.x, p.y - 60); gain(q.f, 2, otter.x, otter.y - 90); otter.joy = 2; burst('heart', p.x, p.y - 60, 6, 60, 1.6, 8, '#e88d8d'); sound.play('level'); bus.emit('thief'); saveGame(); });
    return true;
  }
  if (!news && id === 'osen' && S.crack.free !== S.day && S.quests.osen) {
    S.crack.free = S.day; const f = pick(S.crack.known.filter(k => k !== 'burnt').concat('salt'));
    UI.talk(id, [pick(['There you are! I heard your nose before I saw you.', 'One is left over. It is always one. How strange.', 'Careful, it is still warm. Never mind, you have eaten it.'])], () => { gain(f, 1, otter.x, otter.y - 90); sound.play('catch'); saveGame(); }); return true;
  }
  return false;
}

// ================================ Honey crackers: everybody comes over for a cuddle
const strolls = {}, hugged = {}, CUDDLY = ['hector', 'bruno', 'hazel', 'millie', 'clement', 'nori', 'ollie', 'percy', 'osen'];
const canStroll = (id, x) => (id === 'osen' ? Math.abs(x - FARM.x) < FARM.w / 2 - 14 : groundY(FRIENDS[id].x) < 0 ? groundY(x) < -14 : groundY(x) > 60);
function strollPos(id) { const f = FRIENDS[id], x = f.x + strolls[id]; return { x, y: id === 'osen' || groundY(f.x) >= 0 ? f.y : groundY(x) }; }
function updateCuddles(dt) {
  const o = otter, on = buffed('honey'); if (!on) for (const id in hugged) delete hugged[id];
  for (const id of CUDDLY) {
    const f = FRIENDS[id]; if (where[id] || G.party || !S.met[id]) { delete strolls[id]; continue; }
    const off = strolls[id] || 0, call = on && !UI.talkState && Math.abs(o.x - f.x) < 640 && Math.abs(o.y - f.y) < 260; if (!call && !off) continue;
    const side = o.x > f.x + off ? -1 : 1, want = call ? o.x + side * 42 - f.x : 0, to = off + clamp(want - off, -dt * 120, dt * 120); if (canStroll(id, f.x + to)) strolls[id] = Math.abs(to) < 1 && !call ? 0 : to; if (!strolls[id]) { delete strolls[id]; if (!call) continue; }
    const p = friendPos(id); if (call && !hugged[id] && hypot(p.x - o.x, p.y - o.y) < 74) { hugged[id] = true; o.joy = 2; sound.play('chime'); burst('heart', (p.x + o.x) / 2, p.y - 56, 9, 70, 1.8, 9, '#e88d8d'); floatText(p.x, p.y - 104, pick(['Come here, you!', 'Mmh. Honey.', 'Cuddle!', 'You smell delicious.'])); give('shell', 1, o.x, o.y - 70); bus.emit('hug', { id }); }
  }
}

// ================================ Osen
Object.assign(RES, { rice: { name: 'rice', many: 'rice' }, flour: { name: 'rice flour', many: 'rice flour' }, seaweed: { name: 'seaweed', many: 'seaweed' }, wasabi: { name: 'wasabi', many: 'wasabi' }, honey: { name: 'honey', many: 'honey' } }); Object.assign(REGROW, { seaweed: 90, wasabi: 100 });
Object.assign(FRIENDS, { osen: { name: 'Osen', kind: 'Tanuki', x: STALLX - 8, y: FARM.y, r: 64, pitch: 0.95, col: '#8a6a4f', top: 112, h: 50 } }); Object.assign(OUTFITS, { headband: 'Baker’s headband' }); Object.assign(GIVER, { headband: 'osen' });
SOAK.osen = ['Ah! Good for the rice, bad for the crackers!', 'My belly makes a lovely sound when it is wet. Pon!'];
SMALLTALK.osen = ['Listen to the cracker, not to the clock. It tells you when it is done.', 'A tanuki’s belly is a drum. Pon, poko, pon. Mine is mostly full of crackers.', 'Rice is easy. It wants wet feet and a bit of patience. Just like you.', 'I burnt one once. A long time ago. I still think about it.', 'Every few days a bag falls off the farm. I do not tie them very well. On purpose.'];
QUESTS.osen = [
  { title: 'Eat one of Osen’s rice crackers', need: { event: 'crunch', n: 1 }, onAsk: () => gain('salt', 3, otter.x, otter.y - 90),
    ask: ['Stop! Do not move. That nose. Those eyes. You are an otter who loves rice crackers.', 'I am Osen. I have been toasting crackers since before this river had fish in it.', 'Here, three of them. Press N to open your cracker tin, and N again to eat one. On your back, please. That is the proper way.'],
    done: ['Ha! Look at you go! I have not seen zoomies like that in years.', 'You have a gift. We should make more of these. Many more.'], reward: { shell: 4, flag: 'paddy', text: 'Osen’s paddies are yours to use' } },
  { title: 'Harvest rice from 3 paddies', need: { event: 'riceharvest', n: 3 },
    ask: ['No crackers without rice. My three little paddies are empty, and my back is old.', 'Plant them, then squirt water on them with F. Rice likes wet feet. When it is golden, it is ready.'],
    done: ['Smell that! Sun and rain in one handful.', 'I used to do this by myself. It is much nicer with somebody who squirts.'], reward: { shell: 6, text: 'A basket full of rice' } },
  { title: 'Grind 6 rice into flour at the Old Mill', need: { event: 'grind', n: 6 }, onAsk: () => { const n = 6 - haveRes('rice'); if (n > 0) give('rice', n); },
    ask: ['Now it has to become flour. For that we need stones. Big ones, that turn.', 'Take the rice to the Old Mill, far down the river behind the falls. The mill stands left of Millie the mouse.', 'And do not eat it raw. I can see you thinking about it.'],
    done: ['Fine as snow! Millie sent a message. She says you left paw prints in the flour.', 'And she sent this: a little hand mill, for the farm. No more long trips. Now, to the grill!'], reward: { shell: 8, text: 'A hand mill for the farm' } },
  { title: 'Take a batch off the grill when it is golden', need: { event: 'toast', n: 1, test: d => d.res === 'golden' }, onAsk: () => { const n = 4 - haveRes('flour'); if (n > 0) give('flour', n); },
    ask: ['The grill is hot. This is the part where people cry.', 'Too early, and they are chewy. Too late, and they are coal. Watch the needle, and press E when it is in the golden part.'],
    done: ['Golden! And only a little bit eaten already.', 'You have earned this headband. It stops the sweat. It also looks very serious.'], reward: { shell: 10, outfit: 'headband', text: 'You are a cracker baker now' } },
  { title: 'Bake 3 new flavours', need: { event: 'newflavour', n: 3 }, onAsk: () => { S.active.osen.p = S.crack.baked.filter(id => id !== 'salt').length; },
    ask: ['Salt is where it begins. But I have dreams. Sesame! Seaweed! Things that bite back!', 'There are seeds between the reeds, seaweed in the Kelp Forest, wasabi by the Singing Falls, honey on Blossom Bank and coconuts on a warm island far away.', 'Bring me three flavours I have not smelled before. I will hold the fan.'],
    done: ['I had to sit down. I have been doing this for a hundred years, and I had to sit down.', 'Take them to your friends. Everybody has a favourite. Most of them do not know it yet.'], reward: { shell: 20, pearl: 3, text: 'Master of the grill' } },
];
{ const list = [
  { id: 'eatcracker', text: 'Eat 2 rice crackers', ev: 'crunch', n: 2, r: 2, when: () => S.quests.osen },
  { id: 'reaprice', text: 'Harvest 3 paddies of rice', ev: 'riceharvest', n: 3, r: 2, when: () => S.quests.osen > 1 },
  { id: 'goldtoast', text: 'Toast a golden batch of crackers', ev: 'toast', n: 1, r: 3, test: d => d.res === 'golden', when: () => S.quests.osen > 3 },
  { id: 'treat', text: 'Give 2 neighbours a rice cracker', ev: 'treat', n: 2, r: 3, when: () => S.quests.osen },
  { id: 'cuddle', text: 'Get a cuddle with a honey cracker', ev: 'hug', n: 1, r: 3, when: () => S.crack.known.includes('honey') },
]; TASKS.push(...list); for (const t of list) TASK[t.id] = t; }
MORE_HINTS.push(
  { id: 'osen', text: 'What is that smell? Follow the scent along the surface.', when: () => craze.src !== null && !S.met.osen, done: () => S.met.osen },
  { id: 'eat', text: 'Press N to open your cracker tin. Press N again to eat the marked cracker.', when: () => tinOpen(), done: () => S.crack.ate > 0 },
  { id: 'paddy', text: 'Stand next to a paddy, face it and hold F to fill it with water.', when: () => S.active.osen && S.quests.osen === 1 && Math.abs(otter.x - FARM.x) < 260, done: () => S.quests.osen > 1 || S.crack.paddies.some(p => p && p.g > 1) },
  { id: 'treat', text: 'Neighbours like crackers, too. Stand next to somebody and press N to give them one.', when: () => S.crack.ate > 1 && cookieJar() > 0 && !!treatee(), done: () => Object.keys(S.crack.given).length > 0 },
);
KEEP.push([FARM.x - FARM.w / 2 - 50, FARM.x + FARM.w / 2 + 50, 'float'], [HIVE - 40, HIVE + 40, 'land']);
for (const [type, xs] of [['seaweed', [18960, 19130, 19330, 19560, 19790, 20090, 20290, 20520]], ['wasabi', [8090, 8255, 8430, 8600, 8740]]]) for (const x of xs) nodes.push({ type, x, y: groundY(x) - 2, t: 0, ph: hash(x) * TAU, pop: 1 });

// ================================ Every moment
function updateCrackers(dt) {
  if (!icon.cracker) Object.assign(icon, CRACKICONS);
  FRIENDS.osen.y = farmY(); const btn = $('#crackbtn'); if (btn.hidden === tinOpen()) btn.hidden = !tinOpen(); if (G.title) return; const o = otter;
  zoom.t = Math.max(0, zoom.t - dt); if (buff.t > 0 && (buff.t -= dt) <= 0) { floatText(o.x, o.y - 60, 'And... back to normal'); buff.id = null; } nibble.crumbT = Math.max(0, nibble.crumbT - dt);
  updateNibble(dt); updateNose(dt); updateBag(dt); updatePaddies(dt); updateMilling(dt); updateGrill(dt); updateTrail(); updateCuddles(dt);
  if (zoom.t > 0 && hypot(o.vx, o.vy) > 120 && Math.random() < dt * 22) part('spark', o.x - o.vx * 0.1 + rand(-10, 10), o.y + rand(-14, 6), -o.vx * 0.1, rand(-20, 20), 0.7, rand(2, 3.6), '#ffe9a8');
  if (buffed('wasabi') && Math.random() < dt * 5) part('steam', o.x + rand(-8, 8), o.y - (o.mode === 'land' ? 74 : 20), rand(-20, 20), -rand(20, 46), 1.1, rand(5, 9), '#ffffff');
}

// ================================ The panels: the tin and the grill
const crackerPic = id => pic('crk-' + id, 84, 84, c => drawCracker(c, 42, 42, 31, id));
UI_PANELS.crackers = () => {
  const who = treatee(), loved = Object.keys(S.crack.loves).filter(id => FRIENDS[id]);
  return { head: ['Cracker tin', who ? `${FRIENDS[who].name} is looking at your crackers.` : 'N eats the marked one. The numbers work, too.'], cls: '',
    body: `<div class="crafts">${FLAVIDS.map((id, i) => {
      const k = FLAVOURS[id], n = cookies(id); if (!S.crack.known.includes(id)) return `<div class="craft locked"><img alt="" src="${crackerPic(id)}"><div><b>Not tasted yet</b><p>${k.where || 'Osen has some.'}</p></div></div>`;
      return `<div class="craft ${n && id === S.crack.last ? 'marked' : ''}"><img alt="" src="${crackerPic(id)}"><div><b>${i + 1}. ${k.name}</b><p>${k.text}</p><div class="acts">${n ? `<button class="go" data-eat="${id}">Eat (${n} left)</button>${who ? `<button class="go soft" data-treat="${id}">Give to ${FRIENDS[who].name}</button>` : ''}` : '<span class="built">All eaten</span>'}</div></div></div>`;
    }).join('')}</div><h3>Favourites, ${loved.length} found</h3><p class="note">${loved.length ? loved.map(id => `${FRIENDS[id].name}: ${loveOf(id)}`).join(', ') + '.' : 'Every neighbour has a favourite flavour. Stand next to somebody and open the tin to give them one.'}</p>` };
};
UI_PANELS.grill = () => ({ head: ['Osen’s grill', `You have ${haveRes('flour')} rice flour. Golden is best.`], cls: '', body: `<div class="crafts">${FLAVIDS.filter(id => id !== 'burnt').map(id => {
  const k = FLAVOURS[id], ok = canAfford(costOf(id)); return `<div class="craft"><img alt="" src="${crackerPic(id)}"><div><b>${k.name}</b><p>${k.text}${k.where && !Object.keys(k.cost).every(r => haveRes(r)) ? ` ${k.where}` : ''}</p>${costHtml(costOf(id))}<div class="acts"><button class="go" data-toast="${id}" ${ok ? '' : 'disabled'}>Toast</button></div></div></div>`;
}).join('')}</div>` });

// ================================ Pictures
function drawCracker(c, x, y, r, id, bitten = 0, col = null) {
  const k = col || FLAVOURS[id].col, a = bitten * 0.52; c.save(); c.translate(x, y); c.beginPath();
  if (bitten) { c.arc(0, 0, r, a, TAU - a); const X = Math.cos(a) * r, Y = Math.sin(a) * r; for (let i = 1; i < 4; i++) { const y0 = lerp(-Y, Y, (i - 1) / 3), y1 = lerp(-Y, Y, i / 3); c.quadraticCurveTo(X - r * 0.34, (y0 + y1) / 2, X, y1); } c.closePath(); } else c.arc(0, 0, r, 0, TAU);
  c.fillStyle = mix(k, '#7a4418', 0.38); c.fill(); c.save(); c.clip(); fillEll(c, 0, -r * 0.05, r * 0.88, r * 0.86, k);
  for (let i = 0; i < 6; i++) { const q = r * (0.2 + hash(i + 3) * 0.5); fillEll(c, Math.cos(i * 2.4 + 1) * q, Math.sin(i * 2.4 + 1) * q, r * 0.2, r * 0.14, mix(k, '#8a4a16', 0.24), i); } fillEll(c, -r * 0.3, -r * 0.38, r * 0.34, r * 0.16, 'rgba(255,250,225,.42)', -0.5);
  const dots = (n, w, h, cols) => { for (let i = 0; i < n; i++) { const q = Math.sqrt(hash(i + 21)) * r * 0.76, b = i * 2.4; fillEll(c, Math.cos(b) * q, Math.sin(b) * q, w * r, h * r, cols[i % cols.length], i * 1.3); } };
  if (col) { /* still on the grill */ } else if (id === 'salt') dots(11, 0.05, 0.05, ['#fffdf2']); else if (id === 'sesame') dots(20, 0.085, 0.045, ['#2f2723', '#fdf3d6']); else if (id === 'wasabi') dots(13, 0.1, 0.08, ['#6f9a3a', '#8fbc4c']); else if (id === 'coconut') dots(18, 0.13, 0.045, ['#ffffff', '#fff8e6']);
  else if (id === 'seaweed') { rrect(c, -r * 0.4, -r, r * 0.8, r * 2, 2); c.fillStyle = '#27452f'; c.fill(); for (let i = 0; i < 5; i++) line(c, -r * 0.3, -r * 0.7 + i * r * 0.36, r * 0.28, -r * 0.62 + i * r * 0.36, '#3b6244', r * 0.05); }
  else if (id === 'honey') { fillEll(c, 0, r * 0.1, r * 0.72, r * 0.6, 'rgba(255,190,60,.55)'); fillEll(c, -r * 0.26, -r * 0.24, r * 0.26, r * 0.13, 'rgba(255,255,235,.8)', -0.5); }
  else if (id === 'burnt') { line(c, -r * 0.5, -r * 0.2, r * 0.1, r * 0.1, '#e2723a', r * 0.06); line(c, r * 0.1, r * 0.1, r * 0.2, r * 0.6, '#e2723a', r * 0.05); }
  c.restore(); c.restore();
}
const CRACKICONS = { // handed to the icon list once it exists (render.js loads later)
  cracker(c, x, y, s) { drawCracker(c, x, y, 12 * s, 'salt'); },
  rice(c, x, y, s) { for (let i = -1; i < 2; i++) { c.strokeStyle = '#b99a3f'; c.lineWidth = 2 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y + 13 * s); c.quadraticCurveTo(x + i * 4 * s, y - 4 * s, x + i * 10 * s, y - 8 * s); c.stroke(); for (let j = 0; j < 3; j++) fillEll(c, x + i * (6 + j * 2) * s, y + (-7 + j * 4) * s, 2.4 * s, 3.8 * s, '#f0cf6a', i * 0.5); } },
  flour(c, x, y, s) { c.fillStyle = '#eee2c4'; blob(c, [[x - 11 * s, y + 12 * s], [x - 12 * s, y - 2 * s], [x - 6 * s, y - 8 * s], [x + 6 * s, y - 8 * s], [x + 12 * s, y - 2 * s], [x + 11 * s, y + 12 * s]]); c.fill(); fillEll(c, x, y - 9 * s, 8 * s, 3.6 * s, '#ffffff'); line(c, x - 6 * s, y - 5 * s, x + 6 * s, y - 5 * s, '#b98a5c', 2 * s); },
  seaweed(c, x, y, s) { for (const [a, k] of [[-0.45, '#4f8a5a'], [0.4, '#3d734a'], [0, '#64a16b']]) fillEll(c, x + Math.sin(a) * 8 * s, y, 4 * s, 13 * s, k, a); },
  wasabi(c, x, y, s) { fillEll(c, x, y + 4 * s, 5.4 * s, 9.5 * s, '#8fae5a', 0.2); for (let i = 0; i < 3; i++) line(c, x - 4 * s, y + (i * 4) * s, x + 4 * s, y + (1 + i * 4) * s, '#6f8d42', 1.2 * s); fillEll(c, x - 5 * s, y - 8 * s, 6 * s, 4.6 * s, '#5f9a4a', 0.5); fillEll(c, x + 5 * s, y - 9 * s, 6 * s, 4.6 * s, '#73b058', -0.5); },
  honey(c, x, y, s) { rrect(c, x - 9 * s, y - 7 * s, 18 * s, 20 * s, 5 * s); c.fillStyle = '#eda52c'; c.fill(); rrect(c, x - 10 * s, y - 12 * s, 20 * s, 6 * s, 2.5 * s); c.fillStyle = '#b9574e'; c.fill(); rrect(c, x - 6 * s, y - 1 * s, 12 * s, 8 * s, 2 * s); c.fillStyle = '#fff3d6'; c.fill(); fillEll(c, x, y + 3 * s, 2.4 * s, 2 * s, '#eda52c'); },
};
function drawHerb(c, type, t) { // y = 0 on the ground
  c.lineCap = 'round';
  if (type === 'seaweed') { c.globalAlpha = 0.3; c.drawImage(glow('#a8f0b8'), -46, -76, 92, 92); c.globalAlpha = 1; for (let i = -2; i < 3; i++) { const sw = Math.sin(t * 1.3 + i) * 7, h = 52 - Math.abs(i) * 9; c.fillStyle = i % 2 ? '#3f8454' : '#5aa86c'; c.beginPath(); c.moveTo(i * 4 - 2, 2); c.quadraticCurveTo(i * 9 - 9 + sw * 0.4, -h * 0.5, i * 11 + sw, -h); c.quadraticCurveTo(i * 9 + 9 + sw * 0.4, -h * 0.5, i * 4 + 3, 2); c.fill(); } return; }
  c.globalAlpha = 0.28; c.drawImage(glow('#d8f59a'), -36, -54, 72, 72); c.globalAlpha = 1;
  for (const [x, h, r] of [[-11, 21, 9], [10, 25, 10], [0, 32, 11]]) { const sw = Math.sin(t * 1.4 + x) * 2.5; line(c, x * 0.3, 0, x + sw, -h, '#7fae55', 2.6); fillEll(c, x + sw - r * 0.4, -h, r * 0.72, r * 0.6, '#5f9a4a', 0.5); fillEll(c, x + sw + r * 0.4, -h, r * 0.72, r * 0.6, '#73b058', -0.5); } fillEll(c, 0, 0, 7, 6, '#9dbb66');
}
function drawRice(c, x, y, p, n) { // 0 shoots, 3 golden
  const g = p.g, h = 9 + g * 13, ripe = smooth(1.9, 3, g), dry = p.w <= 0 && g < RIPE ? 0.5 : 0; c.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const sw = Math.sin(G.t * 1.3 + i + x) * (1 + g), bx = x - 20 + i * 5.7, hh = h * (0.82 + hash(i + x) * 0.3); c.strokeStyle = mix(mixArr(mixArr(i % 2 ? '#79b04e' : '#8fc25c', '#dcb24a', ripe), '#b8a878', dry), '#2c4a4e', n); c.lineWidth = 2.5; c.beginPath(); c.moveTo(bx, y); c.quadraticCurveTo(bx, y - hh * 0.7, bx + sw + ripe * 6, y - hh); c.stroke();
    if (g > 1.8) for (let j = 0; j < 4; j++) fillEll(c, bx + sw + ripe * (6 + j * 2.4), y - hh + j * 4, 1.9, 2.7, mix(mixArr('#b5cc6a', '#f3cf62', ripe), '#4c4a5e', n), 0.4);
  }
}
function drawFarm(c, L, R) {
  if (HIVE > L - 60 && HIVE < R + 60) drawHive(c); if (FARM.x < L - 280 || FARM.x > R + 280) return;
  const n = sky.night * 0.5, y = farmY(), t = G.t, m = (a, b = '#2f3450') => mix(a, b, n), x0 = FARM.x - FARM.w / 2; c.save(); c.lineCap = 'round';
  for (let i = 0; i < 17; i++) { fillEll(c, x0 + 12 + i * 23.5, y + 13, 11, 8, m(i % 2 ? '#b9a25a' : '#a48f4c')); fillEll(c, x0 + 12 + i * 23.5, y + 13, 5, 3.6, m('#7d6c38')); } rrect(c, x0, y, FARM.w, 9, 4); c.fillStyle = m('#c9a86a'); c.fill(); for (let i = 1; i < 14; i++) line(c, x0 + i * 28.6, y + 1.5, x0 + i * 28.6, y + 7.5, m('#a5854c'), 1.6);
  for (const q of BEDS) {
    const p = S.crack.paddies[q.i], w = p ? p.w : 0; rrect(c, q.x - 26, y - 13, 52, 14, 4); c.fillStyle = m('#8a6440'); c.fill(); rrect(c, q.x - 23, y - 12, 46, 9, 3); c.fillStyle = m('#5b4330'); c.fill();
    if (w > 0) { rrect(c, q.x - 23, y - 4 - w * 7, 46, w * 7 + 2, 2); c.fillStyle = m('#7fd0d2', '#33567a'); c.fill(); line(c, q.x - 17, y - 3.4 - w * 7, q.x - 6, y - 3.4 - w * 7, 'rgba(255,255,255,.7)', 1.3); } if (p) drawRice(c, q.x, y - 5, p, n);
    if (p && p.g < RIPE && p.w <= 0.02) { const b = Math.sin(t * 3 + q.i) * 2; rrect(c, q.x - 10, y - 70 + b, 20, 20, 9); c.fillStyle = 'rgba(255,246,223,.92)'; c.fill(); c.fillStyle = '#5aa9bd'; c.beginPath(); c.moveTo(q.x, y - 67 + b); c.quadraticCurveTo(q.x + 8, y - 56 + b, q.x, y - 54 + b); c.quadraticCurveTo(q.x - 8, y - 56 + b, q.x, y - 67 + b); c.fill(); }
  }
  if (handmill()) { const x = HANDMILL, a = milling.n && milling.x === HANDMILL ? t * 12 : 0.6; fillEll(c, x, y - 6, 18, 8, m('#8c8a86')); rrect(c, x - 15, y - 21, 30, 13, 4); c.fillStyle = m('#b3b0a8'); c.fill(); fillEll(c, x, y - 21, 15, 4.6, m('#cbc8bf')); line(c, x + Math.cos(a) * 10, y - 22 + Math.sin(a) * 3, x + Math.cos(a) * 10, y - 34 + Math.sin(a) * 3, m('#8f6338'), 4); }
  // The stall: two posts, a striped curtain with a cracker on the roof, a shelf with jars
  const X = STALLX; for (const d of [-62, 58]) line(c, X + d, y, X + d, y - 124, m('#8f6338'), 6); rrect(c, X - 56, y - 76, 108, 7, 3); c.fillStyle = m('#a5764e'); c.fill();
  for (let i = 0; i < 5; i++) { rrect(c, X - 48 + i * 21, y - 92, 14, 17, 4); c.fillStyle = m(['#e9d3a0', '#6f9a5e', '#d9a45a', '#f2e6cf', '#c9713e'][i]); c.fill(); rrect(c, X - 49 + i * 21, y - 96, 16, 5, 2); c.fillStyle = m('#8a5a38'); c.fill(); }
  c.fillStyle = m('#5a4436'); c.beginPath(); c.moveTo(X - 84, y - 120); c.lineTo(X - 54, y - 152); c.lineTo(X + 50, y - 152); c.lineTo(X + 80, y - 120); c.fill(); line(c, X - 84, y - 120, X + 80, y - 120, m('#7c5f49'), 5);
  for (let i = 0; i < 4; i++) { const cx = X - 58 + i * 29, sw = Math.sin(t * 1.6 + i) * 2; c.fillStyle = m(i % 2 ? '#fbf1d9' : '#3f6f8f'); c.beginPath(); c.moveTo(cx, y - 118); c.lineTo(cx + 28, y - 118); c.lineTo(cx + 27 + sw, y - 98); c.lineTo(cx + 1 + sw, y - 98); c.fill(); } drawCracker(c, X - 2, y - 135, 12, 'seaweed');
  rrect(c, X + 6, y - 34, 50, 34, 4); c.fillStyle = m('#a5764e'); c.fill(); rrect(c, X + 1, y - 40, 60, 8, 3); c.fillStyle = m('#c9a06a'); c.fill(); fillEll(c, X + 30, y - 41, 19, 5, m('#6f9c8d')); if (S.crack.free !== S.day) for (let i = 0; i < 3; i++) drawCracker(c, X + 20 + i * 10, y - 46 - (i % 2) * 3, 7.5, 'salt'); paperLantern(c, X + 70, y - 96 + Math.sin(t * 1.3) * 1.5, 0.9, '#ffb98a');
  { // the grill
    const x = GRILL; for (const d of [-20, 20]) line(c, x + d, y, x + d * 0.8, y - 20, m('#4c4a52'), 5); rrect(c, x - 28, y - 34, 56, 18, 6); c.fillStyle = m('#5b5962'); c.fill(); c.globalAlpha = 0.6 + Math.sin(t * 5) * 0.2; rrect(c, x - 23, y - 33, 46, 6, 3); c.fillStyle = '#ff8a3c'; c.fill(); c.globalAlpha = 1; line(c, x - 30, y - 37, x + 30, y - 37, m('#8b8993'), 3);
    if (grill.on) { const u = grill.t, k = u < 0.65 ? mix2('#fbf2dc', '#e2a853', smooth(0.1, 0.65, u)) : mix2('#e2a853', '#33272a', smooth(0.76, 0.98, u)); for (let i = 0; i < 4; i++) { c.save(); c.translate(x - 21 + i * 14, y - 41 - Math.abs(Math.sin(t * 7 + i * 2)) * 1.4); c.scale(1, 0.5); drawCracker(c, 0, 0, 8, 'salt', 0, k); c.restore(); } }
  }
  c.restore();
}
function drawHive(c) {
  const x = HIVE, y = groundY(x) + 2, n = sky.night * 0.5, m = a => mix(a, '#3a3a55', n); c.lineCap = 'round'; line(c, x - 14, y, x - 11, y - 16, m('#8f6338'), 4); line(c, x + 14, y, x + 11, y - 16, m('#8f6338'), 4); rrect(c, x - 20, y - 20, 40, 6, 3); c.fillStyle = m('#a5764e'); c.fill();
  for (let i = 0; i < 5; i++) { rrect(c, x - 17 + i * i * 0.8, y - 28 - i * 7.4, 34 - i * i * 1.6, 9, 4.5); c.fillStyle = m(i % 2 ? '#e0b24c' : '#ecc565'); c.fill(); } fillEll(c, x, y - 26, 4.6, 5, '#4a3423');
  if (sky.night < 0.5 && G.rain < 0.5) for (let i = 0; i < 4; i++) { const a = G.t * (1.1 + i * 0.2) + i * 1.7, bx = x + Math.cos(a) * (24 + i * 8), by = y - 44 + Math.sin(a * 1.7) * 18; fillEll(c, bx, by, 3.4, 2.5, '#f2bd3a'); line(c, bx, by - 2, bx, by + 2, '#3d2c20', 1.3); fillEll(c, bx, by - 3.4, 2.6, 1.7, 'rgba(255,255,255,.75)', Math.sin(G.t * 40)); }
}
function drawOsen(c, t, talk, eye) { // feet on 0,0, facing right
  const b = Math.sin(t * 1.4) * 1.2, A = '#8a6a4f', D = '#4c3a30', F = '#e9d3ae'; c.lineCap = 'round'; c.save(); c.translate(-20, -10); c.rotate(-0.5 + Math.sin(t * 1.1) * 0.1); fillEll(c, -12, 0, 17, 9, A); fillEll(c, -24, 0, 7, 6.5, D); c.restore();
  fillEll(c, -9, -4, 10, 5, D); fillEll(c, 10, -4, 10, 5, D); fillEll(c, 0, -26, 23, 24 + b * 0.5, A); fillEll(c, 5, -22, 16, 18 + b * 0.5, F); c.fillStyle = '#3f6f8f'; blob(c, [[-20, -12], [-19, -30 + b], [2, -33 + b], [22, -30 + b], [22, -12], [2, -5]]); c.fill(); line(c, -20, -31 + b, 22, -31 + b, '#2f556f', 3.6); drawCracker(c, 6, -19 + b, 6.5, 'salt');
  c.save(); c.translate(17, -38 + b); c.rotate(grill.on ? -0.9 + Math.sin(t * 13) * 0.35 : talk ? -0.7 + talk * 0.2 : 0.1); fillEll(c, 2, 9, 5, 11, D); if (grill.on) { line(c, 2, 18, 3, 28, '#a5764e', 3); fillEll(c, 4, 32, 12, 12, '#f6ead0'); fillEll(c, 4, 32, 5, 5, '#c9493f'); } c.restore(); c.save(); c.translate(-16, -38 + b); c.rotate(0.25); fillEll(c, -1, 9, 5, 11, D); c.restore();
  fillEll(c, -11, -71 + b, 6.4, 6.4, D); fillEll(c, 13, -72 + b, 6.4, 6.4, D); fillEll(c, -11, -70 + b, 3.2, 3.2, '#b08a6c'); fillEll(c, 13, -71 + b, 3.2, 3.2, '#b08a6c'); fillEll(c, 1, -57 + b, 20, 16.5, A); fillEll(c, 6, -51 + b, 14, 9.5, F); fillEll(c, -3, -58 + b, 7.4, 5.6, D, 0.5); fillEll(c, 14, -58 + b, 6.4, 5.4, D, -0.5);
  fillEll(c, -1, -59.5 + b, 3.1, 3.1, '#fff8ea'); fillEll(c, 13, -59.5 + b, 3.1, 3.1, '#fff8ea'); eye(0, -59 + b, 2); eye(14, -59 + b, 2); fillEll(c, 9, -53 + b, 3.8, 2.9, '#2a211c'); c.strokeStyle = '#6b4a38'; c.lineWidth = 1.5; c.beginPath(); c.arc(9, -49 + b, 4, 0.3, 2.8); c.stroke(); if (talk > 0) fillEll(c, 9, -45 + b, 3.6, 2.6, '#9a4a40'); fillEll(c, -4, -50 + b, 3.2, 2, 'rgba(226,110,90,.45)');
  line(c, -17, -67 + b, 19, -68 + b, '#f7efdc', 5); fillEll(c, 1, -68 + b, 3, 3, '#c9493f'); c.fillStyle = '#6fa04c'; c.beginPath(); c.moveTo(-1, -71 + b); c.quadraticCurveTo(-7, -84 + b, 7, -88 + b); c.quadraticCurveTo(12, -76 + b, -1, -71 + b); c.fill();
}
function drawHeadband(c) { line(c, -11.5, -6.5, 10, -9.6, '#f7efdc', 4.4); fillEll(c, 1, -9.4, 2.6, 2.6, '#c9493f'); c.strokeStyle = '#f7efdc'; c.lineWidth = 3; c.beginPath(); c.moveTo(-11.5, -6); c.quadraticCurveTo(-19, -7 + Math.sin(G.t * 4) * 2, -21, -1); c.stroke(); }
function drawCraze(c, t) { // on top of the head: big eyes, a busy nose, a red face, crumbs
  if (buffed('wasabi')) { c.globalAlpha = 0.36 + Math.sin(t * 9) * 0.05; fillEll(c, 1, 1, 14, 12, '#e8402c'); c.globalAlpha = 1; } if (buffed('burnt')) { fillEll(c, 11, 5.5, 4.4, 2.6, 'rgba(45,36,34,.6)'); fillEll(c, 2, 5, 2.6, 1.8, 'rgba(45,36,34,.45)', 0.4); }
  if (craze.k > 0.25 && !nibble.on) {
    const k = smooth(0.25, 1, craze.k), s = Math.sin(t * 17), up = Math.abs(s) * 0.9; fillEll(c, 5, -3.8, 2.4 + 1.9 * k, 2.8 + 2 * k, FUR.nose); fillEll(c, 6.4, -5.4, 0.9 + 0.8 * k, 0.9 + 0.8 * k, '#fff'); fillEll(c, 3.6, -2, 0.8 * k, 0.8 * k, '#fff');
    fillEll(c, 13.9 + s * 0.5, -0.2 - up, 3.7, 2.9, FUR.nose); fillEll(c, 14.6 + s * 0.5, -1.2 - up, 1, 0.6, '#8b7a72'); fillEll(c, 11, 8.6 + (t * 1.4 % 1) * 3.4, 1.1, 1.7, 'rgba(205,238,240,.9)');
  }
  if (nibble.on && nibble.bites) { const p = Math.sin(t * 22) * 0.8; fillEll(c, 4, 5, 6 + p, 5 + p * 0.6, '#e8cda6'); } if (nibble.on || nibble.crumbT > 0) for (const [x, y] of [[9, 7], [6, 8.5], [12, 5.5], [3, 7]]) fillEll(c, x, y, 0.9, 0.8, '#d99a42');
}
function drawSnack(c, x, y, t) { c.save(); c.translate(x, y + (nibble.bites ? Math.sin(t * 22) * 0.7 : 0)); c.rotate(-0.6); drawCracker(c, 0, 0, 10, nibble.id, Math.min(4, nibble.bites)); c.restore(); }
function drawTin(c, L) {
  if (!tinOpen() || L > -380) return; const x = TINX, y = HUBERT.floor - 116, open = !!S.crack.thief; c.save(); c.lineCap = 'round';
  for (const [yy, w] of [[y, 82], [y - 46, 74]]) { rrect(c, x - w / 2, yy, w, 6, 3); c.fillStyle = WOODC; c.fill(); for (const d of [-1, 1]) line(c, x + d * w * 0.34, yy + 6, x + d * w * 0.24, yy + 13, WOODD, 3.4); }
  rrect(c, x - 21, y - 27, 42, 27, 6); c.fillStyle = '#3f6f8f'; c.fill(); c.fillStyle = '#e8c675'; c.fillRect(x - 21, y - 8, 42, 3); drawCracker(c, x, y - 16, 7.4, 'salt');
  if (open) { c.save(); c.translate(x + 30, y - 7); c.rotate(1.1); rrect(c, -22, -4, 44, 7, 3); c.fillStyle = '#2f556f'; c.fill(); c.restore(); } else { rrect(c, x - 23, y - 33, 46, 8, 3.5); c.fillStyle = '#2f556f'; c.fill(); fillEll(c, x, y - 34, 4, 2.6, '#e8c675'); }
  FLAVIDS.forEach((id, i) => { const px = x - 31 + i * 10.3; if (S.crack.known.includes(id)) { if (cookies(id) > 1) drawCracker(c, px + 1.4, y - 53.5, 5.6, id); drawCracker(c, px, y - 52, 5.8, id); } else { c.strokeStyle = 'rgba(255,236,196,.28)'; c.lineWidth = 1.2; c.setLineDash([2, 2.4]); ell(c, px, y - 52, 5, 5); c.stroke(); c.setLineDash([]); } });
  if (open) for (let i = 0; i < 16; i++) { const px = x + 14 + i * 26 + hash(i) * 12; if (px < HUBERT.poolL - 6) for (let j = 0; j < 3; j++) fillEll(c, px + j * 4 - 4, HUBERT.floor - 2 - hash(i + j) * 2, 2, 1.5, j % 2 ? '#e9b968' : '#c98f42'); }
  c.restore();
}
function drawCrackFront(c, L, R) { // scent, the drifting bag, the trail, the needle, and how long a flavour still lasts
  const o = otter, t = G.t; drawHome2Front(c, L, R);
  if (bag.on && bag.x > L - 40 && bag.x < R + 40) { c.save(); c.translate(bag.x, surfaceY(bag.x) - 6); c.rotate(Math.sin(t * 1.4) * 0.12); c.globalAlpha = 0.4; c.drawImage(glow('#ffdf9a'), -44, -54, 88, 88); c.globalAlpha = 1; drawCracker(c, -3, -20, 6, bag.id); drawCracker(c, 5, -19, 6, bag.id); c.fillStyle = '#e9d3a0'; blob(c, [[-14, 9], [-15, -8], [-7, -17], [7, -17], [15, -8], [14, 9]]); c.fill(); line(c, -7, -15, 7, -15, '#c9493f', 3); drawCracker(c, 0, -4, 7, bag.id); c.restore(); }
  if (S.crack.thief && o.x > 0) { const end = trailEnd(); for (let i = Math.max(S.crack.thief.n, Math.floor((L - 300) / CRUMBGAP)); i < end; i++) { const [x, y] = crumbAt(i); if (x > R + 40) break; c.globalAlpha = 0.35 + Math.sin(t * 3 + i) * 0.12; c.drawImage(glow('#ffdf9a'), x - 34, y - 36, 68, 68); c.globalAlpha = 1; for (let j = 0; j < 5; j++) fillEll(c, x - 11 + j * 5.4, y - hash(i + j) * 4, 2.8, 2.1, j % 2 ? '#e9b968' : '#c98f42', j); } }
  if (craze.k > 0.05 && craze.src !== null) {
    const d = craze.src > o.x ? 1 : -1, len = Math.min(470, Math.abs(craze.src - o.x) - 20), y0 = Math.min(o.my, -14) - 8, at = (q, k) => [o.mx + d * (26 + q * len), y0 - q * 34 - k * 9 + Math.sin(q * 11 + t * 3.2 + k * 1.4) * (5 + q * 11)]; c.lineCap = 'round';
    for (let k = 0; k < 3; k++) for (let i = 0; i < 26; i++) { const u = i / 26, [ax, ay] = at(u, k), [bx, by] = at((i + 1) / 26, k); line(c, ax, ay, bx, by, css(k % 2 ? '#ffe7b0' : '#ffd08a', craze.k * 0.5 * Math.sin(Math.PI * Math.min(1, u + 0.04)) * (0.6 + 0.4 * Math.sin(u * 16 + t * 5))), 3.4 - k * 0.6); }
  }
  if (grill.on) {
    const x = GRILL, y = farmY() - 84, W = 104, at = u => x - W / 2 + clamp(u, 0, 1) * W, nx = at(grill.t); rrect(c, x - W / 2 - 5, y - 9, W + 10, 18, 9); c.fillStyle = 'rgba(38,32,36,.82)'; c.fill();
    for (const [a, b, col] of [[0, FINE[0], '#f3e6c6'], [FINE[0], GOLD[0], '#edc678'], [GOLD[0], GOLD[1], '#ffb52e'], [GOLD[1], FINE[1], '#b9743a'], [FINE[1], 1, '#4a3634']]) { c.fillStyle = col; c.fillRect(at(a), y - 4, at(b) - at(a), 8); } c.fillStyle = '#fffaf0'; c.beginPath(); c.moveTo(nx, y + 5); c.lineTo(nx - 6, y - 13); c.lineTo(nx + 6, y - 13); c.fill();
  }
  if (buff.t > 0 && buff.id && !photo.on && !UI.talkState && !nibble.on) { const x = o.x - 40, y = o.y - (o.mode === 'swim' ? 40 : 84); c.globalAlpha = 0.92; c.strokeStyle = 'rgba(30,40,46,.45)'; c.lineWidth = 3.4; ell(c, x, y, 12, 12); c.stroke(); c.strokeStyle = '#ffe08a'; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, 12, -Math.PI / 2, -Math.PI / 2 + TAU * buff.t / buff.max); c.stroke(); drawCracker(c, x, y, 8, buff.id); c.globalAlpha = 1; }
}
function farmLights(lights, L, R) { if (FARM.x < L - 400 || FARM.x > R + 400) return; const k = sky.night; lights.push([STALLX + 70, farmY() - 92, 170, 0.85, '#ffb98a', 0.34 * k], [GRILL, farmY() - 36, 120 + Math.sin(G.t * 9) * 4, 0.8, '#ff9a4c', 0.4 * k]); }
