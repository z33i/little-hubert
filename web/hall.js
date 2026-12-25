'use strict';
// Guus' concert hall, the Meeuwenzaal, in an old warehouse at the end of the last quay in Amsterdam.
// After his first concert it rains, and Guus wants a roof. The neighbours all lend a hand: Hubert washes the windows,
// Captain Tusk plans the roof (a ship, upside down), Bram's sheep give wool for the cushions, Koos gives up the
// chandelier from his nest, and Femke sews a curtain from her old mill sails. Then everybody is invited to opening night.
// Afterwards Guus plays in the hall when it rains or snows, and on the stage on the Prinsengracht on fine evenings.
// Once the hall is finished, its front wall fades away while Hubert is inside, or while Guus plays there.

const ZAALX = 69300, ZAALW = 520, ZAALH = 236; // the middle of the front, its width, the height of the eaves above the quay
const ZAALSTAGE = ZAALX + 178, ZAALSTAGEY = QUAY - 34;
const ZAALB = QUESTS.guus.length, ZAALOPENING = ZAALB + 6; // his first hall favour, and opening night
const ZWIN = [-210, -126, -42, 42, 126, 210].map((dx, i) => ({ i, x: ZAALX + dx, y: QUAY - 152, hits: 0 })); // six tall windows upstairs
const ZAALAUDIENCE = { koos: [69330, QUAY], femke: [69090, QUAY], bram: [69160, QUAY], kees: [69230, QUAY], tineke: [69400, QUAY] };
const zaal = { fade: 0, vane: 0 };
const zaalBuilt = () => !!S.flags.zaalcurtain; // everything is in: roof, benches, chandelier and curtain
const zaalTonight = () => (S.quests.guus === ZAALOPENING && !!S.active.guus) || (!!S.flags.zaalopen && (G.raining || seasonNow() === 3 || !!guestTonight() || sailTonight()));
const ZAALSONG = [0.36, [62, 1, 66, 1, 69, 2, 71, 1, 69, 1, 66, 2, 64, 1, 66, 1, 67, 1, 69, 1, 66, 4, 62, 1, 66, 1, 69, 1, 74, 1, 73, 1, 71, 1, 69, 2, 67, 1, 66, 1, 64, 1, 66, 1, 62, 4],
  [[50, 54, 57], [47, 50, 54], [52, 55, 59], [45, 49, 52], [50, 54, 57], [45, 49, 52], [43, 47, 50], [50, 54, 57]],
  ['Rain on the roof and the lamps are all aglow', 'Wool on the benches, sitting row by row', 'Old sails for curtains, a chandelier that sings', 'A hall full of neighbours is the best of things']];

Object.assign(OUTFITS, { tophat: 'Little top hat' }); Object.assign(GIVER, { tophat: 'guus' });
QUESTS.guus.push(
  { title: 'Wash the windows of the old warehouse', need: { event: 'zaalwin', n: 6 }, onAsk: () => { S.active.guus.win = []; },
    ask: ['Last night it rained halfway through my second song. The lanterns went out, the sheep swam home, and my guitar is still drying.', 'So I have a new dream. A hall! With a roof! At the end of the last quay stands an old warehouse. Nobody has used it in a hundred years.', 'First, the windows. They are so dirty that inside it is always Tuesday. Hold ↑ and give them a good wash, all six.'],
    done: ['Look! Light, inside! I can see the dust dancing.', 'It is a good room. It has been waiting. Rooms do that.'], reward: { shell: 10, flag: 'zaalclean', text: 'The old warehouse can see again' } },
  { title: 'A roof plan from Captain Tusk', need: { visit: 'tusk', items: { wood: 12, reed: 8 } },
    ask: ['The roof is more hole than roof. I asked a pigeon about it. Pigeons know nothing about roofs. They only know about sitting on them.', 'Captain Tusk in Pirate Cove built a whole ship. A roof is just a ship upside down, no? Ask him how to do it.', 'He will want wood. Ships always want wood.'],
    visitLines: ['A hall for a singing gull? Har! Now that is a ship worth building.', 'Listen, matey. A roof is a hull turned over, with the rain on the outside. Twelve driftwood for the beams, eight reeds to fill the gaps, and lash it like you mean it.', 'Here, I drew it on a napkin. Take it to your gull.'],
    done: ['A napkin! With a ship on it! Upside down! It is perfect.', 'Let the rain come now. It will have to stay outside.'], reward: { shell: 12, crystal: 2, flag: 'zaalroof', text: 'The hall has a roof' } },
  { title: 'Wool cushions for the benches', need: { visit: 'bram', items: { wool: 4, wood: 6 } },
    ask: ['A hall needs seats. Benches are easy, driftwood will do. But I want people to sit for three songs, not one.', 'Bram knows everything about soft things. Ask him what makes a good cushion.'],
    visitLines: ['Cushions? For the concert? My sheep will be honoured. Well. They will not notice. But I will be honoured.', 'Brush them nice and slow and they give the best wool on the polder. Four tufts will stuff a lot of cushions. And six driftwood for the benches.'],
    done: ['Oh, sit here. No, sit HERE. This is the softest bench in the Netherlands.', 'I may sing my next concert lying down.'], reward: { shell: 12, pearl: 1, flag: 'zaalseats', text: 'Soft wool benches in the hall' } },
  { title: 'The chandelier in Koos’ nest', need: { visit: 'koos', items: { crystal: 4 } },
    ask: ['Every real concert hall has a chandelier. Big, glittery, a little bit dangerous.', 'Koos says he has one. In his nest. I did not ask why. Go and see him, will you?'],
    visitLines: ['The chandelier? MY chandelier? It fell in the canal a hundred years ago. It is the best part of my nest.', 'Fine. For Guus. But some of its drops are missing. Four crystals and it will sparkle like new.', 'And tell him I want a seat at the front.'],
    done: ['It sparkles! It sparkles and it smells a bit of canal. Perfect.', 'Koos gets the seat at the front. He insisted. Twice.'], reward: { shell: 12, crystal: 1, flag: 'zaalchand', text: 'A chandelier for the hall' } },
  { title: 'A curtain from old mill sails', need: { visit: 'femke', items: { flower: 8 } },
    ask: ['The stage is bare. A stage without a curtain is just a high floor.', 'Femke kept the old sails from her windmill. Ask her if she can spare them. A curtain from a windmill, imagine!'],
    visitLines: ['My old sails? Of course I kept them. A miller never throws away a sail.', 'They are a bit grey. Bring eight flowers and I will dye them orange, the colour of a good party. Then I will sew the biggest curtain you ever saw.'],
    done: ['Orange! Huge and orange, and it still smells of flour.', 'When it opens, the whole hall will gasp. I am practising my gasp face.'], reward: { shell: 12, pearl: 1, flag: 'zaalcurtain', text: 'A curtain made of mill sails' } },
  { title: 'Invite the neighbours to opening night', need: { visit: ['femke', 'bram', 'kees', 'tineke', 'koos'] },
    ask: ['It is ready. Roof, benches, chandelier, curtain. I keep walking in and out just to see it again.', 'Now the most important thing. An opening night needs neighbours. Will you invite them? Femke, Bram, Kees, Oma Tineke and Koos.'],
    visitLines: id => ({
      femke: ['An invitation? To the hall with my sails in it? I will wear my best apron.'],
      bram: ['We will come. I will bring the sheep. They will sit at the back and chew.'],
      kees: ['Opening night! I will bring a tin of stroopwafels for the break. Two tins. One is for me.'],
      tineke: ['Ach, a concert. I have not been out at night since the big storm. I will bake something.'],
      koos: ['I already have a seat. At the front. The FRONT. But thank you for the invitation.'],
    })[id],
    done: ['They are all coming? All of them? Oh, I am nervous. Gulls do not get nervous. I am nervous.'], reward: { shell: 10, text: 'Everybody is coming' } },
  { title: 'Opening night in the Meeuwenzaal', need: { event: 'zaalnight', n: 1 }, onAsk: () => { S.dutch.show = -1; },
    ask: ['Tonight we open the Meeuwenzaal. The Gull Hall. I named it after myself. Is that too much? It is a little bit too much.', 'Come to the hall when it gets dark. If you are early, press E by the stage and we will wait together.'],
    done: ['Did you hear them? The whole hall sang. Even the chandelier hummed.', 'This is for you. A gentleman of the stage wears a top hat. So does an otter of the stage.', 'From now on, when it rains or snows, I play in the hall. On fine evenings, on the Prinsengracht. Come and find me.'],
    reward: { shell: 25, pearl: 3, outfit: 'tophat', flag: 'zaalopen', text: 'Opening night in the Meeuwenzaal' } },
);
MORE_HINTS.push(
  { id: 'zaalwin', text: 'Stand on the quay in front of the old warehouse, hold ↑ and squirt with F to wash its windows.', when: () => !!S.active.guus && S.quests.guus === ZAALB && Math.abs(otter.x - ZAALX) < 700, done: () => !!S.flags.zaalclean },
  { id: 'zaaltusk', text: 'Captain Tusk is in Pirate Cove. Click it on the river map at the bottom of the screen to drift there.', when: () => !!S.active.guus && S.quests.guus === ZAALB + 1 && visitsLeft('guus') > 0, done: () => !!S.flags.zaalroof },
  { id: 'zaalnight', text: 'Opening night! The hall is at the very end of the last quay in Amsterdam.', when: () => !!S.active.guus && S.quests.guus === ZAALOPENING && Math.abs(otter.x - ZAALX) > 900, done: () => !!S.flags.zaalopen },
);

// ================================ Washing the windows
const zaalWashing = () => !!S.active.guus && S.quests.guus === ZAALB && !!S.active.guus.win;
const winClean = w => !!S.flags.zaalclean || (zaalWashing() && S.active.guus.win.includes(w.i));
function zaalTargets(add) {
  if (!zaalWashing()) return;
  for (const w of ZWIN) if (!winClean(w)) add(w.x, w.y, 30, () => {
    if (++w.hits % 4 === 0) burst('spark', w.x, w.y, 4, 50, 0.6, 3, '#fff6c0');
    if (w.hits >= 12 && !winClean(w)) { S.active.guus.win.push(w.i); sound.play('chime'); burst('spark', w.x, w.y, 20, 110, 1.2, 4, '#fff6c0'); floatText(w.x, w.y - 50, pick(['Squeaky clean!', 'You can see inside now', 'Sparkling'])); bus.emit('zaalwin'); UI.dirty = true; saveGame(); }
  }, false);
}
const zaalAims = up => (up && zaalWashing() ? ZWIN.filter(w => !winClean(w)).map(w => [w.x, w.y]) : []);

// ================================ Every moment
function updateZaal(dt) {
  const o = otter, inside = zaalBuilt() && Math.abs(o.x - ZAALX) < ZAALW / 2 - 10 && o.y > QUAY - ZAALH && !flying();
  const show = zaalBuilt() && ((venue() === 'zaal' && (conc.on || (concertDue() && evening()))) || dinnerOn()); updateNights(dt);
  zaal.fade = damp(zaal.fade, inside || show ? 1 : 0, 7, dt); zaal.vane = Math.sin(G.t * 0.4) * 0.5 + Math.sin(G.t * 1.7) * 0.1;
}

// ================================ Pictures
function drawZaal(c, L, R) {
  if (ZAALX + 320 < L || ZAALX - 320 > R) return; const n = sky.night * 0.5, m = col => mix(col, '#262a44', n), t = G.t;
  c.save(); c.translate(ZAALX, QUAY); c.lineCap = c.lineJoin = 'round';
  if (zaal.fade > 0.01) drawZaalInside(c, m, t);
  if (zaal.fade < 0.99) { c.globalAlpha = 1 - zaal.fade; drawZaalFront(c, m, t); c.globalAlpha = 1; }
  drawZaalRoof(c, m, t); c.restore();
}
function archPath(c, x, y, w, h) { const r = w / 2; c.beginPath(); c.moveTo(x - r, y); c.lineTo(x - r, y - h + r); c.arc(x, y - h + r, r, Math.PI, 0); c.lineTo(x + r, y); c.closePath(); }
function zaalGlass(c, m, clean, lit) { c.fillStyle = lit ? '#ffd98a' : clean ? m('#a9cfe0') : m('#6e6a58'); c.fill(); }
function drawZaalFront(c, m, t) {
  const H = ZAALH, built = zaalBuilt(), lit = !!S.flags.zaalchand && (sky.night > 0.2 || (conc.on && conc.at === 'zaal'));
  c.fillStyle = m('#8a4a32'); c.fillRect(-260, -H, 520, H);
  c.strokeStyle = m('#7a3e2a'); c.lineWidth = 1; c.beginPath(); for (let y = -9; y > -H; y -= 9) { c.moveTo(-260, y); c.lineTo(260, y); } c.stroke(); // brick courses
  for (const x of [-168, -84, 84, 168]) { c.fillStyle = m('#9a5a3a'); c.fillRect(x - 6, -H, 12, H); }
  c.fillStyle = m('#5a4a44'); c.fillRect(-262, -14, 524, 14); c.fillStyle = m('#e8dcc4'); c.fillRect(-266, -H - 8, 532, 10);
  for (const w of ZWIN) { // the six tall windows upstairs: grey with dirt until Hubert washes them
    const x = w.x - ZAALX, clean = winClean(w); archPath(c, x, -120, 52, 72); c.fillStyle = m('#efe6d2'); c.fill(); archPath(c, x, -124, 42, 64); zaalGlass(c, m, clean, lit);
    if (!clean) for (let k = 0; k < 4; k++) fillEll(c, x - 12 + hash(w.i * 7 + k) * 24, -170 + hash(w.i * 3 + k) * 40, 7 + hash(k + w.i) * 6, 4, 'rgba(70,64,48,.45)');
    else if (!lit) line(c, x - 12, -136, x + 2, -160, 'rgba(255,255,255,.45)', 3);
    line(c, x, -124, x, -184, m('#efe6d2'), 2.4); line(c, x - 21, -150, x + 21, -150, m('#efe6d2'), 2.4);
  }
  for (const x of [-210, -126, 126, 210]) { rrect(c, x - 22, -92, 44, 56, 3); c.fillStyle = m('#efe6d2'); c.fill(); rrect(c, x - 17, -87, 34, 46, 2); zaalGlass(c, m, !!S.flags.zaalclean, lit); line(c, x, -87, x, -41, m('#efe6d2'), 2); }
  archPath(c, 0, 0, 100, 112); c.fillStyle = m('#d9c7a8'); c.fill(); archPath(c, 0, 0, 86, 104); // the big door
  if (!S.flags.zaalroof) { c.fillStyle = m('#4a3226'); c.fill(); for (const a of [-36, 36]) line(c, a, -86, -a, -14, m('#8a6a44'), 7); line(c, 0, -104, 0, 0, m('#3a2620'), 2); }
  else { // the doors stand open: you can see the work going on inside
    c.fillStyle = S.flags.zaalchand ? m('#5a3a2a') : m('#2a1e1a'); c.fill(); c.save(); archPath(c, 0, 0, 86, 104); c.clip();
    if (S.flags.zaalchand) { const g = c.createRadialGradient(0, -80, 4, 0, -80, 70); g.addColorStop(0, 'rgba(255,220,150,.8)'); g.addColorStop(1, 'rgba(255,220,150,0)'); c.fillStyle = g; c.fillRect(-43, -104, 86, 104); }
    if (S.flags.zaalcurtain) { c.fillStyle = '#f07a1e'; c.fillRect(-43, -104, 17, 104); c.fillRect(26, -104, 17, 104); }
    if (S.flags.zaalseats) for (const x of [-30, 0, 30]) { rrect(c, x - 13, -24, 26, 12, 4); c.fillStyle = '#f6f1e4'; c.fill(); line(c, x - 12, -24, x - 12, -40, m('#6a4a32'), 3); }
    c.restore();
  }
  if (built) { // the name over the door, banners and lamps
    rrect(c, -74, -223, 148, 22, 5); c.fillStyle = '#24453a'; c.fill(); c.font = '700 13px ui-rounded, system-ui'; c.textAlign = 'center'; c.fillStyle = '#f2c84b'; c.fillText('Meeuwenzaal', 0, -207); c.textAlign = 'left';
    for (const x of [-168, 168]) { c.fillStyle = '#f07a1e'; c.beginPath(); c.moveTo(x - 12, -214); c.lineTo(x + 12, -214); c.lineTo(x + 12, -168); c.lineTo(x, -178); c.lineTo(x - 12, -168); c.closePath(); c.fill(); fillEll(c, x - 2, -190, 4, 3.2, '#fff6df'); line(c, x + 1.6, -190, x + 1.6, -204, '#fff6df', 1.6); }
    for (const x of [-64, 64]) { line(c, x, -60, x, -82, m('#2a2a2e'), 2.4); rrect(c, x - 6, -96, 12, 15, 3); c.fillStyle = sky.night > 0.15 ? '#ffe2a0' : m('#d8e0e0'); c.fill(); }
    for (let i = 0; i < 21; i++) fillEll(c, -250 + i * 25, -H + 6, 3, 3.6, sky.night > 0.15 ? ['#ffd98a', '#f59ac0', '#8fd0ea'][(i + Math.floor(t * 2)) % 3] : m('#cfc4a8'));
  } else { c.save(); c.translate(0, -212); c.rotate(-0.07); rrect(c, -46, -10, 92, 20, 3); c.fillStyle = m('#7a6a58'); c.fill(); c.font = '700 12px ui-rounded, system-ui'; c.textAlign = 'center'; c.fillStyle = m('#d8ccb0'); c.fillText('Pakhuis', 0, 4); c.textAlign = 'left'; c.restore(); }
  if (S.flags.zaalclean && !built) { // scaffolding while the neighbours build
    const wd = m('#a07a4c'); for (const x of [-300, -236]) line(c, x, 0, x, -H - 20, wd, 4); for (const y of [-80, -160, -H + 4]) { line(c, -306, y, -230, y, wd, 3); c.fillStyle = m('#c9a870'); c.fillRect(-304, y - 5, 72, 5); }
    for (const [a, b] of [[-80, -160], [-160, -H + 4]]) line(c, -300, a, -236, b, wd, 2); line(c, -268, -H + 4, -268, -H - 40, m('#3a3330'), 1.4); rrect(c, -276, -H - 40, 16, 14, 2); c.fillStyle = m('#7a8a90'); c.fill();
  }
}
function drawZaalRoof(c, m, t) {
  const B = -ZAALH - 8, fixed = !!S.flags.zaalroof;
  c.fillStyle = fixed ? m('#5f9e8a') : m('#4a4a52'); c.beginPath(); c.moveTo(-272, B); c.lineTo(-196, B - 66); c.lineTo(196, B - 66); c.lineTo(272, B); c.closePath(); c.fill();
  c.strokeStyle = fixed ? m('#4f8a76') : m('#3a3a42'); c.lineWidth = 1.2; c.beginPath(); for (let k = 1; k < 6; k++) { const y = B - k * 11, d = 76 * k / 6; c.moveTo(-272 + d, y); c.lineTo(272 - d, y); } c.stroke();
  if (!fixed) { // holes with the sky showing through, and a flapping tarp
    for (const [x, y, w] of [[-150, -22, 34], [40, -40, 26], [150, -16, 40]]) { c.fillStyle = m('#a9c0cc'); c.beginPath(); c.moveTo(x - w / 2, B + y); c.lineTo(x - w / 4, B + y - 12); c.lineTo(x + w / 2, B + y - 6); c.lineTo(x + w / 3, B + y + 6); c.closePath(); c.fill(); }
    const f = Math.sin(t * 3) * 4; c.fillStyle = m('#3a7ab5'); c.beginPath(); c.moveTo(-60, B - 50); c.lineTo(-10, B - 54 + f); c.lineTo(-4, B - 26 + f); c.lineTo(-64, B - 22); c.closePath(); c.fill();
  } else { // a little lantern on top with a golden gull for a weathervane
    rrect(c, -16, B - 96, 32, 32, 2); c.fillStyle = m('#e8dcc4'); c.fill(); rrect(c, -9, B - 90, 18, 20, 6); c.fillStyle = sky.night > 0.2 && S.flags.zaalchand ? '#ffd98a' : m('#7aa6b8'); c.fill();
    c.fillStyle = m('#4f8a76'); c.beginPath(); c.moveTo(-20, B - 96); c.quadraticCurveTo(0, B - 128, 20, B - 96); c.fill(); line(c, 0, B - 118, 0, B - 136, '#c9a24a', 2);
    c.save(); c.translate(0, B - 138); c.scale(Math.cos(zaal.vane), 1); c.fillStyle = '#e2b84a'; c.beginPath(); c.moveTo(-12, 0); c.quadraticCurveTo(-4, -8, 0, -2); c.quadraticCurveTo(4, -8, 12, 0); c.quadraticCurveTo(4, -4, 0, 2); c.quadraticCurveTo(-4, -4, -12, 0); c.fill(); c.restore();
  }
  rrect(c, -30, B - 62, 60, 58, 3); c.fillStyle = m('#8a4a32'); c.fill(); c.fillStyle = m('#e8dcc4'); c.beginPath(); c.moveTo(-36, B - 60); c.lineTo(0, B - 84); c.lineTo(36, B - 60); c.closePath(); c.fill(); // the dormer with the hoist beam
  fillEll(c, 0, B - 40, 11, 11, m('#efe6d2')); fillEll(c, 0, B - 40, 8, 8, S.flags.zaalclean ? m('#a9cfe0') : m('#6e6a58'));
  rrect(c, -6, B - 70, 12, 10, 2); c.fillStyle = m('#5a3a2a'); c.fill(); line(c, 0, B - 60, 0, B - 20, m('#3a3330'), 1.2); c.strokeStyle = m('#3a3330'); c.lineWidth = 2; c.beginPath(); c.arc(-3, B - 16, 4, -0.5, Math.PI); c.stroke();
  if (S.flags.zaalopen) { line(c, 6, B - 66, 6, B - 92, m('#5a3a2a'), 2); c.fillStyle = '#f07a1e'; c.beginPath(); c.moveTo(6, B - 92); c.lineTo(30 + Math.sin(t * 3) * 2, B - 86); c.lineTo(6, B - 80); c.fill(); }
}
function drawZaalInside(c, m, t) {
  const H = ZAALH, playing = conc.on && conc.at === 'zaal'; c.globalAlpha = zaal.fade;
  c.fillStyle = m('#ead9b4'); c.fillRect(-258, -H, 516, H); c.fillStyle = m('#8a5a3a'); c.fillRect(-258, -62, 516, 62); line(c, -258, -62, 258, -62, m('#6a4028'), 3);
  for (const [x, kind] of [[-200, 'mill'], [-110, 'light']]) { rrect(c, x - 22, -176, 44, 36, 2); c.fillStyle = m('#c9a24a'); c.fill(); c.fillStyle = m('#a9cfe0'); c.fillRect(x - 18, -172, 36, 28); // two little paintings
    if (kind === 'mill') { line(c, x, -146, x, -162, m('#6a4a32'), 3); for (let k = 0; k < 4; k++) { const a = t * 0.3 + k * Math.PI / 2; line(c, x, -162, x + Math.cos(a) * 12, -162 + Math.sin(a) * 12, m('#f6f1e4'), 2); } } else { c.fillStyle = m('#e0453a'); c.fillRect(x - 4, -164, 8, 18); fillEll(c, x, -166, 4, 3, '#ffd98a'); } }
  line(c, -258, -H + 8, 258, -H + 8, m('#6a4a32'), 8); // the ribs of Captain Tusk's upturned ship
  c.strokeStyle = m('#6a4a32'); c.lineWidth = 5; for (let x = -258; x < 250; x += 86) { c.beginPath(); c.moveTo(x, -H + 8); c.quadraticCurveTo(x + 43, -H + 44, x + 86, -H + 8); c.stroke(); }
  c.fillStyle = m('#2f2626'); c.fillRect(104, -206, 152, 172); c.fillStyle = m('#6a4a32'); c.fillRect(96, -34, 162, 34); line(c, 96, -34, 258, -34, m('#a07a4c'), 3); // the stage
  for (let k = 0; k < 3; k++) { c.fillStyle = m('#5a3a2a'); c.fillRect(84, -11 * (k + 1), 12, 11 * (k + 1)); }
  for (const [a, b] of [[100, 132], [226, 258]]) { c.fillStyle = '#f07a1e'; c.fillRect(a, -206, b - a, 172); for (let x = a + 6; x < b; x += 8) line(c, x, -204, x, -36, '#d0620e', 2); } // the curtain from Femke's sails
  drawStageProps(c, m, t);
  c.fillStyle = '#e06a12'; c.beginPath(); c.moveTo(100, -210); c.lineTo(258, -210); for (let x = 258; x > 100; x -= 20) c.quadraticCurveTo(x - 10, -180, x - 20, -192); c.closePath(); c.fill();
  line(c, -60, -H + 8, -60, -178, m('#3a3330'), 1.6); fillEll(c, -60, -172, 26, 6, '#c9a24a'); for (let k = 0; k < 9; k++) { const x = -84 + k * 6, s = 0.5 + 0.5 * Math.sin(t * 3 + k); fillEll(c, x, -162 + (k % 2) * 4, 2.6, 4, `rgba(220,240,255,${0.55 + s * 0.45})`); } // the chandelier from Koos' nest
  for (const x of [-80, -60, -40]) { line(c, x, -178, x, -186, '#f6f1e4', 2.4); fillEll(c, x, -190, 2, 3, '#ffd98a'); }
  for (let i = 0; i < 5; i++) { const x = -232 + i * 60; // benches facing the stage, with wool cushions
    line(c, x, -18, x, 0, m('#5a3a2a'), 3); line(c, x + 40, -18, x + 40, 0, m('#5a3a2a'), 3); line(c, x - 4, -18, x + 44, -18, m('#8a6a44'), 5); line(c, x - 2, -18, x - 6, -46, m('#8a6a44'), 5);
    for (let k = 0; k < 3; k++) fillEll(c, x + 6 + k * 14, -24, 9, 5, '#f6f1e4');
  }
  if (playing) { // the polder came to listen
    const bob = k => Math.abs(Math.sin(t * 4 + k)) * 2;
    for (const [i, kind] of [[0, 'sheep'], [1, 'hen'], [2, 'duck'], [3, 'hen2'], [4, 'sheep']]) { c.save(); c.translate(-212 + i * 60, -26 - bob(i)); c.scale(0.55, 0.55); if (kind === 'sheep') drawPolderSheep(c, t, i, {}); else if (kind === 'duck') drawDuck(c, t, BIRDCOL.duck2, { happy: true }); else drawHen(c, t, BIRDCOL[kind], { happy: true }); c.restore(); }
    c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 2; i++) { const x = 120 + i * 110, s = Math.sin(t * 1.3 + i * 2) * 30; c.globalAlpha = 0.07 * zaal.fade; c.fillStyle = ['#ffd98a', '#f59ac0'][i]; c.beginPath(); c.moveTo(x, -H + 10); c.lineTo(178 + s - 46, -34); c.lineTo(178 + s + 46, -34); c.closePath(); c.fill(); } c.restore();
  }
  c.globalAlpha = 1;
}
function zaalLights(add) {
  if (S.flags.zaalchand) for (const w of ZWIN) add(w.x, w.y, 60, 0.8, '#ffd98a', 0.2 * (1 - zaal.fade));
  if (zaalBuilt()) for (const x of [-64, 64]) add(ZAALX + x, QUAY - 90, 80, 0.85, '#ffd9a0', 0.3);
  if (zaal.fade > 0.05) { add(ZAALX - 60, QUAY - 170, 280, 0.8, '#ffe2a8', 0.22 * zaal.fade); if (conc.on && conc.at === 'zaal') add(ZAALSTAGE, QUAY - 120, 200, 0.7, '#ffd98a', 0.3 * zaal.fade); }
}
function drawTopHat(c) { // in head space: a small black top hat with an orange band
  c.save(); c.rotate(-0.12); fillEll(c, 0, -10, 15, 3.6, '#2f2a30'); rrect(c, -9, -33, 18, 23, 3); c.fillStyle = '#2f2a30'; c.fill(); fillEll(c, 0, -33, 9, 2.4, '#433c44');
  line(c, -9, -14, 9, -14, '#f07a1e', 3.2); line(c, -6, -30, -6, -18, 'rgba(255,255,255,.18)', 2); c.restore();
}
