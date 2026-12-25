'use strict';
// Juni's own little house, built on her old log right outside Hubert's home. When she moves in, every neighbour
// brings one thing: a bed from Bruno, a quilt from Mabel, a firefly lamp from Luma, a reed rug from Hector and a
// shell wind chime from Pip. Then Hubert can sleep over. Step onto the log by the door and the front opens up.

const DENX = 446, DENW = 130, DENH = 92, DENGIFTS = ['bruno', 'mabel', 'luma', 'hector', 'pip'];
const den = { fade: 0, sleep: false };
const denLog = platforms.find(p => p.type === 'log' && p.x === JUNI_LOG.x - 42);
const denY = () => platY(denLog, denLog.x); // the top of the log, which bobs on the water
const denGift = id => S.quests.juni > 4 || (S.quests.juni === 4 && !!S.active.juni && (S.active.juni.met || []).includes(id));

QUESTS.juni.push(
  { title: 'A house for Juni on her old log', need: { items: { wood: 10, reed: 8, pebble: 6 } },
    ask: ['I love my nest by your chair. I really do.', 'But sometimes I miss my old log. The way it rocks. The frogs saying goodnight.', 'Could we build a little house on it? Right next door, so I can wave to you from my window. Ten driftwood for the walls, eight reeds for the roof and six pebbles for a chimney.'],
    done: ['My own house! With a door! I am going to knock on it all day.', 'It is a bit empty inside. But that is the fun part, right?'], reward: { shell: 10, flag: 'junihut', text: 'Juni has a house of her own' } },
  { title: 'Every neighbour brings something', need: { visit: DENGIFTS },
    ask: ['Mabel says that when somebody moves into a new house, every neighbour brings one thing. That is the rule here.', 'Could you tell them I moved in? Bruno, Mabel, Luma, Hector and Pip.', 'I will put the kettle on. I do not have a kettle. I will put a pebble on.'],
    visitLines: id => ({
      bruno: ['Juni has a house? Then she needs a bed. A beaver bed, gnawed by hand.', 'Here, I had one ready. I always have one ready. You never know.'],
      mabel: ['A new house! Oh, she needs a quilt. I sewed one from my own fluff and a few flowers. Very warm. Slightly ducky.'],
      luma: ['A house on the water? It will be dark in there at night. Take this lamp. Three fireflies live in it, and they said yes. I asked.'],
      hector: ['Hm. A floor on a log is a cold floor. Give her this reed rug. I wove it standing on one leg.'],
      pip: ['Ribbit! I made her a wind chime from shells. When the wind blows, it sounds like frogs singing. Almost as good as real frogs.'],
    })[id],
    done: ['A bed, a quilt, a lamp, a rug AND a wind chime? I have the best neighbours on the whole river.', 'Will you sleep over one night? Like a real visit. Bring your favourite stone.'], reward: { shell: 12, pearl: 1, text: 'Juni’s house is all furnished' } },
  { title: 'A sleepover at Juni’s house', need: { event: 'sleepover', n: 1 },
    ask: ['Come over tonight! We can listen to the frogs from my bed. Well, from the rug for you. The bed is small.', 'When it is dark, step into my house and press E.'],
    done: ['You snore! Only a little. Like a happy kettle.', 'Come back any night you like. The rug is yours.'], reward: { shell: 15, crystal: 2, text: 'A night at Juni’s house' } },
);
MORE_HINTS.push(
  { id: 'denvisit', text: 'Tell the neighbours that Juni moved in: Bruno, Mabel, Luma, Hector and Pip.', when: () => S.quests.juni === 4 && !!S.active.juni, done: () => S.quests.juni > 4 },
  { id: 'densleep', text: 'When it is dark, step into Juni’s house on the log and press E to sleep over.', when: () => S.quests.juni === 5 && !!S.active.juni, done: () => S.quests.juni > 5 },
);

const inDen = () => S.flags.junihut && otter.mode === 'land' && Math.abs(otter.x - DENX) < DENW / 2 - 6 && Math.abs(otter.y - denY()) < 30;
const sleepoverOk = () => S.quests.juni > 5 || (S.quests.juni === 5 && !!S.active.juni);
function juniDenNear() {
  if (!inDen() || !sleepoverOk() || den.sleep) return null;
  if (!(S.time > 0.8 || S.time < 0.22)) return null; // only at night
  const news = questReady('juni') || (!!questOf('juni') && !S.active.juni); // Juni comes first when she has something to say
  return [news ? 400 : 20, { key: 'densleep', label: 'Sleep over at Juni’s', act: sleepover }];
}
function sleepover() {
  if (G.locked) return; G.locked = true; den.sleep = true; S.buddy = false;
  settleJuni(JUNI_LOG.x, denY()); juni.mode = 'land'; juni.spot = 'home'; juni.face = -1;
  Object.assign(otter, { x: DENX - 30, y: denY(), face: 1 }); setMode('nap'); sound.play('sleep');
  setTimeout(() => UI.fade(true), 1600);
  setTimeout(() => {
    if (S.time > 0.5) S.day++; S.time = 0.3; bus.emit('dawn'); G.prevTime = S.time; updateSky(); fishes.length = 0; fillRiver(false); G.raining = false;
    UI.banner(`Day ${S.day}`, 'Juni was up first and made seaweed toast');
  }, 3100);
  setTimeout(() => { UI.fade(false); setMode('land'); otter.y = denY(); G.locked = false; den.sleep = false; juni.joy = 2; bus.emit('sleepover'); bus.emit('nap'); saveGame(); }, 4400);
}
function updateJuniDen(dt) {
  if (!S.flags.junihut) return; den.fade = damp(den.fade, inDen() || den.sleep ? 1 : 0, 7, dt);
  if (den.sleep) otter.y = denY();
}

// ================================ Pictures
function drawJuniDen(c, L, R) { // behind the animals: the inside of the house
  if (!S.flags.junihut || DENX < L - 120 || DENX > R + 120) return; const y = denY(), n = sky.night * 0.45, m = a => mix(a, '#2c3048', n), lit = denGift('luma') && sky.night > 0.3, t = G.t;
  c.save(); c.translate(DENX, y); const a = -DENW / 2, b = DENW / 2;
  c.fillStyle = m('#9a6e48'); c.fillRect(a, -DENH, DENW, DENH); for (let x = a + 16; x < b; x += 16) line(c, x, -DENH, x, 0, m('#87603e'), 1.4); // plank walls
  fillEll(c, -30, -58, 13, 13, lit ? '#ffe2a0' : m('#8fb6c9')); c.strokeStyle = m('#6b4a30'); c.lineWidth = 3; ell(c, -30, -58, 13, 13); c.stroke(); line(c, -43, -58, -17, -58, m('#6b4a30'), 2); line(c, -30, -71, -30, -45, m('#6b4a30'), 2);
  if (lit) { c.globalAlpha = 0.5; c.drawImage(glow('#ffd98a'), -60, -110, 120, 120); c.globalAlpha = 1; }
  if (denGift('hector')) { fillEll(c, -18, -2, 38, 5, m('#c9b27a')); for (let i = -3; i <= 3; i++) line(c, -18 + i * 10, -6, -18 + i * 10, 2, m('#a89260'), 1.2); }
  if (denGift('bruno')) { // a gnawed bed on the right, where Juni sleeps
    rrect(c, 2, -22, 58, 16, 4); c.fillStyle = m('#8a5a38'); c.fill(); rrect(c, 52, -38, 10, 36, 4); c.fill(); rrect(c, 0, -30, 8, 28, 4); c.fill();
    for (const x of [6, 30, 54]) line(c, x, -6, x + 2, 0, m('#6b4a30'), 3);
    fillEll(c, 46, -26, 10, 6, m('#f3ecdf'));
    if (denGift('mabel')) { rrect(c, 4, -28, 46, 10, 4); c.fillStyle = m('#f2c4cf'); c.fill(); for (let i = 0; i < 4; i++) fillEll(c, 10 + i * 12, -23, 3, 3, m(['#f2b84b', '#8fc7e8', '#fff3d6', '#9fd28c'][i])); }
  }
  if (denGift('luma')) { line(c, 0, -DENH, 0, -70, m('#3a3330'), 1.4); rrect(c, -7, -72, 14, 18, 5); c.fillStyle = 'rgba(255,240,190,.5)'; c.fill(); c.strokeStyle = m('#6b4a30'); c.lineWidth = 1.6; c.stroke(); for (let i = 0; i < 3; i++) fillEll(c, Math.sin(t * 2 + i * 2) * 4, -63 + Math.cos(t * 1.7 + i) * 5, 1.8, 1.8, '#fff3a0'); }
  c.restore();
}
function drawJuniDenFront(c, L, R) { // in front of the animals: the front wall (it fades when Hubert steps in), roof, chimney, wind chime
  if (!S.flags.junihut || DENX < L - 120 || DENX > R + 120) return; const y = denY(), n = sky.night * 0.45, m = a => mix(a, '#2c3048', n), t = G.t, lit = denGift('luma') && sky.night > 0.3;
  c.save(); c.translate(DENX, y); const a = -DENW / 2, b = DENW / 2;
  if (den.fade < 0.99) { c.save(); c.globalAlpha = 1 - den.fade;
    c.fillStyle = m('#b5845a'); c.fillRect(a, -DENH, DENW, DENH); for (let x = a + 13; x < b; x += 13) line(c, x, -DENH, x, 0, m('#9a6e48'), 1.6);
    rrect(c, -46, -60, 30, 60, 13); c.fillStyle = m('#6b4a30'); c.fill(); fillEll(c, -22, -30, 2.4, 2.4, m('#e2b84a')); // the door
    fillEll(c, 26, -56, 16, 16, lit ? '#ffd98a' : m('#8fb6c9')); c.strokeStyle = m('#6b4a30'); c.lineWidth = 4; ell(c, 26, -56, 16, 16); c.stroke(); line(c, 10, -56, 42, -56, m('#6b4a30'), 2.4);
    for (const x of [14, 38]) fillEll(c, x, -36, 6, 4, m('#e86f8a')); rrect(c, 8, -38, 36, 8, 3); c.fillStyle = m('#7c5535'); c.fill(); // a flower box
    c.restore(); }
  c.fillStyle = m('#6b5a8a'); c.fillRect(36, -DENH - 44, 18, 36); for (let i = 0; i < 4; i++) fillEll(c, 45, -DENH - 12 - i * 10, 9, 5, m(['#a9a295', '#8c857b'][i % 2])); // pebble chimney
  if (Math.random() < 0.04) part('steam', DENX + 45, y - DENH - 48, rand(-4, 4), -rand(14, 26), 2.4, rand(6, 10), '#ffffff');
  c.fillStyle = m('#d8b15a'); c.beginPath(); c.moveTo(a - 16, -DENH + 4); c.quadraticCurveTo(0, -DENH - 70, b + 16, -DENH + 4); c.closePath(); c.fill(); // reed thatch
  c.strokeStyle = m('#b8913f'); c.lineWidth = 1.6; for (let i = 0; i < 12; i++) { const x = a - 10 + i * (DENW + 20) / 11; c.beginPath(); c.moveTo(x, -DENH + 3); c.lineTo(x * 0.6, -DENH - 24 - (1 - Math.abs(x) / 80) * 20); c.stroke(); }
  if (denGift('pip')) { const sw = Math.sin(t * 1.3) * 0.15; c.save(); c.translate(b + 6, -DENH + 2); c.rotate(sw); line(c, -8, 0, 8, 0, m('#7c5535'), 2); for (let i = 0; i < 3; i++) { line(c, -6 + i * 6, 0, -6 + i * 6, 12 + i * 3, m('#3a3330'), 1); c.fillStyle = ['#f4c5cf', '#fff3d6', '#f2b84b'][i]; c.beginPath(); c.moveTo(-10 + i * 6, 18 + i * 3); c.quadraticCurveTo(-6 + i * 6, 8 + i * 3, -2 + i * 6, 18 + i * 3); c.closePath(); c.fill(); } c.restore(); }
  c.restore();
}
function juniDenLights(lights, L, R) { if (S.flags.junihut && denGift('luma') && DENX > L - 200 && DENX < R + 200) lights.push([DENX, denY() - 60, 110, 0.85, '#ffd98a', 0.32]); }
