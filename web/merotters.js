'use strict';
// The part of Otterlantis that never fell asleep: the Pearl Quarter, the Coral Palace, and the merotters.
// Otters on top, fish below.

const MERX = 35900;
const merGlow = x => smooth(MERX - 300, MERX + 600, x); // here the lights are always on
const merHere = () => merGlow(G.cam.x) * smooth(1800, 2200, G.cam.y);
const cityGlow = x => Math.max(cityLit(), merGlow(x));

// ================================ Coats and tails
const coat = (body, dark, belly, paw, tail, scale, fin, hat, ph) => ({ body, dark, belly, nose: '#2c211d', paw, tail, scale, fin, hat, ph });
const MER = {
  marin: coat('#6f5140', '#523a2d', '#d9bd98', '#5f4536', '#2f8f96', '#7fd6cf', '#4cb8b4', 'conch', 0.4),
  coralie: coat('#a8754e', '#835637', '#f5dfbb', '#946241', '#e0697c', '#ffb3b0', '#f49a8f', 'coral', 1.9),
  tam: coat('#8f6646', '#6d4a32', '#ecd0a4', '#7d573c', '#f0a13c', '#ffdc8c', '#f7bf5e', 'starfish', 3.1),
  perla: coat('#b9aca2', '#93867e', '#f6eee0', '#a4978d', '#8a74c9', '#d6c6ff', '#b39ce6', 'pearls', 4.6),
};
const HUBTAIL = { tail: '#2f9c8f', scale: '#9be8cf', fin: '#5cc7b0' };
const FOLK_COATS = [
  coat('#7d553b', '#5f3f2b', '#dcbc92', '#6c4731', '#4f7fd0', '#a9ccff', '#7ba6ea', 'none', 0), coat('#96694a', '#714c34', '#efd6ad', '#845a3e', '#d0609a', '#ffb0d4', '#ea8cba', 'coral', 1),
  coat('#5f4638', '#46332a', '#cdb08c', '#523c30', '#58a65c', '#bfeca0', '#86cb7c', 'kelp', 2), coat('#b08a66', '#8a694b', '#f8e6c6', '#9c7857', '#e0843c', '#ffcf94', '#f2a866', 'none', 3),
  coat('#8a8078', '#6a615a', '#e8ddcc', '#776d65', '#3aa0b8', '#a4ecf2', '#6ac8d8', 'pearls', 4), coat('#a06a44', '#7a4d30', '#f2d6a8', '#8c5b3a', '#9a62c4', '#dcb4ff', '#bb8ae0', 'starfish', 5),
  coat('#6c4c3a', '#50372a', '#d6b892', '#5d4132', '#d94f52', '#ffaea0', '#ee8078', 'none', 6),
];
let gearOff = false; // merotters need no diving gear
function inMerCoat(k, fn) { // Hubert's drawing code, in another coat
  const f = { ...FUR }, o = S.outfit, p = play.on, s = squirt.on; for (const q of ['body', 'dark', 'belly', 'nose', 'paw']) FUR[q] = k[q]; S.outfit = 'mer:' + k.hat; play.on = false; squirt.on = false; gearOff = true;
  try { fn(); } finally { Object.assign(FUR, f); S.outfit = o; play.on = p; squirt.on = s; gearOff = false; }
}
function drawMerHat(c, h) { // in head space, like all hats
  const star = (x, y, r, col, rot) => { c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = c.strokeStyle = col; c.lineJoin = 'round'; c.lineWidth = r * 0.45; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - 1.57, q = i % 2 ? r * 0.42 : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.fill(); c.stroke(); c.restore(); };
  if (h === 'starfish') star(-5, -11, 5.4, '#f2725e', -0.3);
  else if (h === 'kelp') for (let i = 0; i < 5; i++) { c.strokeStyle = i % 2 ? '#4f8a5a' : '#6fae6c'; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-2 - i * 1.6, -11 + i * 0.6); c.quadraticCurveTo(-14 - i * 2, -15 + i * 3, -20 - i, -6 + i * 4 + Math.sin(G.t * 2 + i) * 2); c.stroke(); }
  else if (h === 'coral') { c.strokeStyle = '#ff7f7a'; c.lineCap = 'round'; for (const [x, a, l] of [[-9, -2.2, 10], [-3, -1.75, 14], [4, -1.35, 10]]) { c.lineWidth = 3.4; const ex = x + Math.cos(a) * l, ey = -11 + Math.sin(a) * l; c.beginPath(); c.moveTo(x, -10); c.lineTo(ex, ey); c.stroke(); c.lineWidth = 2.6; c.beginPath(); c.moveTo((x + ex) / 2, (ey - 10) / 2); c.lineTo((x + ex) / 2 + 4, (ey - 10) / 2 - 4); c.stroke(); } }
  else if (h === 'conch') { c.save(); c.rotate(-0.2); c.fillStyle = '#f0c9a0'; c.beginPath(); c.moveTo(-14, -7); c.quadraticCurveTo(-12, -20, 0, -22); c.lineTo(5, -31); c.quadraticCurveTo(11, -20, 10, -9); c.quadraticCurveTo(-2, -13, -14, -7); c.fill(); c.strokeStyle = '#d4936c'; c.lineWidth = 1.8; for (const q of [0, 5]) { c.beginPath(); c.moveTo(-9 + q, -14 - q); c.quadraticCurveTo(1, -16 - q, 10 - q * 0.6, -14 - q * 1.3); c.stroke(); } c.restore(); }
  else if (h === 'pearls' || h === 'tiara') {
    c.strokeStyle = h === 'tiara' ? '#7fe0cc' : '#ffd98a'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.arc(-1, 0, 13, -2.5, -0.75); c.stroke();
    for (let i = 0; i < 5; i++) { const a = -2.4 + i * 0.4; fillEll(c, -1 + Math.cos(a) * 15.5, Math.sin(a) * 15.5, i === 2 ? 4 : 2.6, i === 2 ? 4 : 2.6, '#fff6f0'); fillEll(c, -2 + Math.cos(a) * 15.5, Math.sin(a) * 15.5 - 1, 1, 1, '#ffffff'); }
    if (h === 'tiara') star(-1, -17, 3.6, '#f2a25e', 0);
  }
}
// The tail fin: two lobes, pointing along +x
function drawFluke(c, k, s, flap = 0) {
  c.save(); c.scale(s, s); c.globalAlpha *= 0.94;
  for (const d of [-1, 1]) {
    c.fillStyle = d < 0 ? k.fin : mix(k.fin, k.tail, 0.28); c.beginPath(); c.moveTo(-5, 0); c.bezierCurveTo(6, d * 5, 14, d * (21 + flap * d * 4), 34, d * (25 + flap * d * 5)); c.bezierCurveTo(27, d * 13, 27, d * 7, 18, 0); c.closePath(); c.fill();
    c.strokeStyle = css(k.scale, 0.7); c.lineWidth = 1.2; for (const q of [0.35, 0.65]) { c.beginPath(); c.moveTo(3, d * 1.5); c.quadraticCurveTo(15, d * 10 * (q + 0.4), 26, d * 24 * q); c.stroke(); }
  }
  c.restore();
}
// Swimming: the back half of the body becomes a tail. at(i, k) comes from drawOtter
const TAILW = [0, 0, 0, 0, 13.6, 13.4, 12, 9.6, 7.2, 4.6], CHAINW = [10, 12.5, 13.5, 14, 14, 13, 11, 7, 5, 2.4];
function drawSwimTail(c, at, ch, flip, k, o) {
  const p = (i, q) => at(i, q * TAILW[i] / CHAINW[i]), A = [], B = []; for (let i = 4; i < 10; i++) { A.push(p(i, -1.05)); B.push(p(i, 1.05)); }
  const e = ch[9], a = Math.atan2(e.y - ch[8].y, e.x - ch[8].x); c.save(); c.translate(e.x, e.y); c.rotate(a); drawFluke(c, k, 1, Math.sin(o.roll - 6)); c.restore();
  c.fillStyle = k.tail; blob(c, A.concat(B.reverse())); c.fill();
  c.strokeStyle = k.scale; c.lineWidth = 1.5; c.lineCap = 'round';
  for (let i = 5; i < 9; i++) for (const q of i % 2 ? [-0.62, 0, 0.62] : [-0.32, 0.32]) { const [x, y] = p(i, q), f = Math.atan2(ch[i].y - ch[i - 1].y, ch[i].x - ch[i - 1].x); c.beginPath(); c.arc(x, y, TAILW[i] * 0.36, f - 1.15, f + 1.15); c.stroke(); }
  for (const q of [-0.85, -0.3, 0.3, 0.85]) { const [x, y] = p(4, q); fillEll(c, x, y, 5, 5, k.fin); } // a frill where fur meets scales
  const [x, y] = p(6, -0.9), f = Math.atan2(ch[7].y - ch[5].y, ch[7].x - ch[5].x); c.save(); c.translate(x, y); c.rotate(f - 0.45 * flip); fillEll(c, 8, 0, 11, 4.4, k.fin); c.restore();
}

// Upright in the water, for talking. 0,0 is the waist; faces right
function drawMer(c, k, t, talk, happy) {
  const sw = Math.sin(t * 1.8 + k.ph), wave = happy ? -2.4 + Math.sin(t * 10) * 0.35 : 0;
  inMerCoat(k, () => {
    c.save(); c.translate(0, Math.sin(t * 1.4 + k.ph) * 4); c.lineCap = 'round';
    const mid = u => [-38 * u * u + sw * 9 * u * u + 4 * Math.sin(u * 3), 2 + 70 * u - 18 * u * u], N = 7, A = [], B = [], C = [];
    for (let i = 0; i <= N; i++) { const u = i / N, [x, y] = mid(u), [x2, y2] = mid(u + 0.02), l = hypot(x2 - x, y2 - y), nx = -(y2 - y) / l, ny = (x2 - x) / l, w = lerp(15.5, 4.6, Math.pow(u, 0.85)); A.push([x + nx * w, y + ny * w]); B.push([x - nx * w, y - ny * w]); C.push([x, y, nx, ny, w, Math.atan2(y2 - y, x2 - x)]); }
    const e = C[N]; c.save(); c.translate(e[0], e[1]); c.rotate(e[5] + sw * 0.25); drawFluke(c, k, 1.02, sw); c.restore();
    c.fillStyle = k.tail; blob(c, A.concat(B.reverse())); c.fill();
    c.strokeStyle = k.scale; c.lineWidth = 1.5; for (let i = 1; i < N; i++) for (const q of i % 2 ? [-0.6, 0, 0.6] : [-0.3, 0.3]) { const [x, y, nx, ny, w, a] = C[i]; c.beginPath(); c.arc(x + nx * w * q, y + ny * w * q, w * 0.36, a - 1.15, a + 1.15); c.stroke(); }
    const arm = (x, y, a, col) => { c.save(); c.translate(x, y); c.rotate(a); fillEll(c, 0, 9, 4.4, 11, col); c.restore(); };
    arm(9, -30, -0.6 + sw * 0.12 + wave, k.dark);
    c.fillStyle = k.body; blob(c, [[-14, 10], [-15, -8], [-11, -28], [-5, -38], [6, -38], [11, -28], [14.5, -8], [14, 10], [0, 14]]); c.fill();
    c.fillStyle = k.belly; blob(c, [[-3, 9], [-2, -10], [1, -30], [8, -32], [11, -22], [12.5, -6], [12, 9]]); c.fill();
    for (let i = 0; i < 5; i++) fillEll(c, -13 + i * 6.6, 8 + Math.sin(i / 4 * Math.PI) * 3, 4.8, 5.6, i % 2 ? k.fin : mix(k.fin, k.tail, 0.3));
    arm(-4, -29, 0.35 - sw * 0.12 - wave * (k.hat === 'conch' ? 0 : 1), k.paw);
    c.save(); c.translate(3, -46); c.rotate(Math.sin(t * 0.8 + k.ph) * 0.05); drawHead(c, t + k.ph, happy); if (talk > 0) fillEll(c, 10.5, 6.6, 3.2, 2.6, '#8a4a44'); drawHat(c); c.restore();
    c.restore();
  });
}

// ================================ The people of the quarter
const CLAMS = [36440, 37330, 38160, 39030, 40170].map((x, i) => ({ x, y: groundY(x), m: 1, t: 0, k: 0, i }));
const ORGAN = [0, 1, 2, 3, 4].map(i => ({ x: 37640 + i * 56, y: groundY(37640 + i * 56), h: [104, 138, 168, 146, 112][i], col: ['#f2725e', '#f2a25e', '#f0cf62', '#6fc7a4', '#7fa4ea'][i], f: [261.6, 329.6, 392, 440, 523.3][i], k: 0, cd: 0, wet: 0, i }));
const TUNE = [0, 2, 4, 3, 1], tune = { step: 0, done: 0 };
const RINGS = [[36420, 560], [36800, 760], [37200, 560], [37480, 330], [38000, 620], [38400, 380]].map(([x, h], i) => ({ x, y: groundY(x) - h, r: 58, on: 0, k: 0, i }));
let ringRest = 0;
const PUPSPOTS = [[36620, 'jar'], [37430, 'coral'], [39140, 'jar']].map(([x, kind], i) => ({ x, y: groundY(x), kind, i, t: i }));
const TABLETS = [32180, 33420, 35250].map((x, i) => ({ x, y: groundY(x) - 14, i }));
const LORE = ['“When our island sank, most otters swam off to look for a river.”', '“A few stayed behind, because the tea was still warm.”', '“They held their breath and held their breath. One morning they had tails.”'];

const floatY = (x, h = 112) => groundY(x) - h;
Object.assign(FRIENDS, {
  marin: { name: 'Marin', kind: 'Merotter', x: 36130, y: floatY(36130), r: 150, pitch: 0.75, col: '#2f8f96', top: 112, h: 20 },
  lotte: { name: 'Lotte', kind: 'Lobster', x: 36790, y: groundY(36790), r: 135, pitch: 1.2, col: '#d9503f', top: 106, h: 30 },
  coralie: { name: 'Coralie', kind: 'Merotter', x: 37545, y: floatY(37545), r: 135, pitch: 1.45, col: '#e0697c', top: 112, h: 20 },
  tam: { name: 'Tam', kind: 'Merotter pup', x: 38300, y: floatY(38300, 88), r: 135, pitch: 1.8, col: '#f0a13c', top: 88, h: 14 },
  nilo: { name: 'Nilo', kind: 'Nautilus', x: 38790, y: floatY(38790, 96), r: 135, pitch: 0.6, col: '#c98a5e', top: 92, h: 0 },
  perla: { name: 'Perla', kind: 'Merotter queen', x: 39480, y: floatY(39480, 128), r: 160, pitch: 1, col: '#8a74c9', top: 122, h: 20 },
});
SMALL_HOURS.push('marin', 'lotte', 'coralie', 'tam', 'nilo', 'perla'); // down here it is never really night
Object.assign(SOAK, {
  marin: ['Is that how you say hello up there?', 'No splashing at the gate! Oh, go on then.'], lotte: ['Not into the soup!', 'More bubbles! It needs more bubbles!'], coralie: ['Ooh! In tune, even!', 'That was a B flat.'],
  tam: ['AGAIN! Do my nose!', 'Hihihi! Feet AND bubbles!'], nilo: ['My books! Ah. They were wet already.', 'Hm. Eleven seconds. I shall note that down.'], perla: ['My dear! In front of the pearls!', 'A royal rinse. Thank you.'],
});
Object.assign(SMALLTALK, {
  marin: ['A thousand years at this gate and not one visitor. Now you, twice in a week. I need a bigger notebook.', 'What are feet like? Do they get lonely, being two?', 'The left half of the gate is the important one. Nobody asks why.'],
  lotte: ['Soup of the day is warm. That is all I know about it.', 'I have two big scissors and no paper. Life is like that.', 'Everybody says it needs salt. We live in the SEA.'],
  coralie: ['Wilma sings the low notes. She does not know we are a band.', 'Every bubble is a tiny bell if you are patient.', 'I wrote a song about you. It goes: feet, feet, feet.'],
  tam: ['When I am big I want to have KNEES.', 'Is it true that up there you fall DOWN?', 'I can hold my breath for my whole life so far!'],
  nilo: ['I read every evening. The same book. I am a slow reader with ninety arms.', 'My house grows one room every year. I have never tidied the first one.', 'Otters with legs. I had filed you under legends.'],
  perla: ['Being a queen is mostly waving. Fortunately I like waving.', 'My great-grandmother sat on that statue’s head once. We do not talk about it.', 'You are family, dear. The branch with the feet.'],
});
Object.assign(QUESTS, {
  marin: [
    { title: 'Find 3 hiding merotter pups', need: { event: 'pup', n: 3 }, onAsk: () => { S.active.marin.p = S.pups.length; },
      ask: ['Halt! Who goes... oh. You have FEET. All the way down there!', 'I am Marin. I guard this gate. Nobody has come through it in a thousand years, so I am very well rested.', 'Since you are here: three pups are playing hide and seek, and I have been seeking since Tuesday. They giggle, and giggling makes bubbles.'], done: ['All three! Very good. Now it is my turn to hide.', 'The gate is open, by the way. It always was. We just never told anybody.'], reward: { shell: 10, crystal: 2 } },
    { title: 'Two Lanternfish for the gate', need: { items: { 'fish:lantern': 2 } },
      ask: ['The lamps on my gate have gone out. They were lanternfish, and they moved away.', 'Two new ones would do. They get a window each, and breakfast.'], done: ['Look at them glow. They have already started arguing about the curtains.', 'This stone has been in the guardhouse forever. You look like somebody who would toss it.'], reward: { shell: 9, stone: 'tide' } },
  ],
  lotte: [
    { title: 'Reeds and shells for Lotte’s noodles', need: { items: { reed: 8, shell: 4 } },
      ask: ['Customers! Well, customer. I am Lotte. I cook for the whole quarter.', 'I want to make river noodles, from an old recipe. It says: eight reeds, four shells, stir with something pointy. I have the pointy.'], done: ['Mmh! Crunchy! Are they supposed to be crunchy?', 'Everybody wants seconds. Here, from the tip jar.'], reward: { pearl: 2, crystal: 2 } },
    { title: 'Six cherries for Lotte’s cake', need: { items: { cherry: 6 } },
      ask: ['Tam told me about cherries. Round, red, and they grow in the AIR?', 'Bring me six and I will bake the first cherry cake in the history of the sea floor.'], done: ['It came out wonderfully. Then it floated off. We are eating it on the ceiling.', 'I saved you the plate. And these.'], reward: { shell: 8, pearl: 3 } },
  ],
  coralie: [
    { title: 'Play the coral organ', need: { event: 'melody', n: 1 }, onAsk: () => { tune.step = 0; },
      ask: ['Shh. Listen. No, there is nothing to hear. That is the problem!', 'I am Coralie, and that is the coral organ. It needs somebody with strong cheeks.', 'Blow bubbles into the pipe that glows, then into the next one. Five notes and you have played the old island song.'], done: ['That was it! My grandmother used to hum that!', 'Every note was right. I would know. I have very good ears for somebody under water.'], reward: { shell: 8, pearl: 2 } },
    { title: 'Two Ribbon Angelfish for Coralie', need: { items: { 'fish:ribbon': 2 } },
      ask: ['I am looking for dancers. Ribbon Angelfish have the right sort of fins.', 'Two of them, please. They live all around the towers.'], done: ['One, two, and turn! Oh, they are naturals.', 'The first row is always free for you.'], reward: { shell: 9, crystal: 4 } },
  ],
  tam: [
    { title: 'Swim through 6 bubble rings', need: { event: 'ring', n: 6 }, onAsk: () => { RINGS.forEach(r => { r.on = 0; }); ringRest = 0; },
      ask: ['Wow! WOW! What are THOSE? Feet? Can I see? Do they come off?', 'I am Tam! I made six bubble rings, all the way through the quarter. They make you go WHOOSH!', 'Can you get through all of them? Even without a tail?'], done: ['You did it! With FEET!', 'I am going to tell everybody. I already told everybody.'], reward: { shell: 8, pearl: 1 } },
    { title: 'A picture from above the water for Tam', need: { event: 'photo', n: 1, test: d => d.above },
      ask: ['Nilo says that up there the water just STOPS. And then there is nothing, and the nothing is BLUE.', 'Can you show me? You have that clicky thing. Take a picture up there, anywhere above the water. Press P!'], done: ['There is so much nothing! And it is so BLUE! And what is that green stuff?', 'This is going over my bed. Here, swap you.'], reward: { shell: 8, crystal: 3 } },
  ],
  nilo: [
    { title: 'Find 3 stone tablets in the old town', need: { event: 'tablet', n: 3 }, onAsk: () => { S.active.nilo.p = S.tablets.length; },
      ask: ['Ah. A reader? Nilo, librarian. These are my books. They are mostly stones.', 'Our oldest story is missing three pages. They must be lying somewhere in the old town, left of the gate, between here and Greta.', 'They are flat, they glitter a little, and they are very heavy reading.'], done: ['So that is how it was. The tea was still warm. Of course.', 'Then you and the merotters are cousins. I will need a bigger family tree.'], reward: { shell: 10, crystal: 3 } },
    { title: 'Two Pearl Seadragons for Nilo’s atlas', need: { items: { 'fish:dragon': 2 } },
      ask: ['I am writing an atlas of everything that lives here. I have reached the letter D.', 'Would you bring me two Pearl Seadragons? I only want to count their frills.'], done: ['Thirty-one frills. And thirty-one frills. How very satisfying.', 'You are in there as well, under O.'], reward: { shell: 12, pearl: 3 } },
  ],
  perla: [
    { title: 'Open 4 giant clams', need: { event: 'clam', n: 4 },
      ask: ['Come closer, dear. My eyes are old. Oh! A cousin! A cousin with feet!', 'I am Perla. Queen, if anybody asks. Nobody ever asks.', 'The giant clams have been sulking for weeks. They only open when somebody tickles them. Water works best.'], done: ['They are smiling again. With clams that is hard to tell, but I can.', 'You should look the part when you visit. My old festival tail. It always fits.'], reward: { shell: 10, outfit: 'mertail' } },
    { title: 'Light the great pearl', need: { items: { pearl: 5, crystal: 3 } },
      ask: ['Up there on the roof sits the great pearl. It used to light the whole palace.', 'Five pearls and three crystals would wake it up. The recipe is older than I am, and that is saying something.'], done: ['There. Now they can see us all the way from the gate.', 'And now I will show you how we swim. From the hips, dear. Yes, you do have hips.'], reward: { shell: 16, flag: 'bigpearl', perk: 'fins', text: 'Merotter strokes: you swim faster under water' } },
  ],
});

// Families out for a swim. They move just like Hubert does
const swimmer = (x, y, s, k, speed) => ({ x, y, vx: 0, vy: 0, angle: 0, roll: hash(x) * 6, face: 1, mode: 'swim', mx: 0, my: 0, walk: 0, hop: 0, squash: 0, joy: 0, fishT: 0, fishId: null, idle: 0, floating: 0, glide: 0, water: 1, s, coat: k, mer: k, speed, tx: x, ty: y, wt: 0, shy: 0, chain: Array.from({ length: 10 }, (_, i) => ({ x: x - i * 10, y })) });
const FOLK = FOLK_COATS.map((k, i) => swimmer(36350 + i * 610, groundY(36350 + i * 610) - 330 - (i % 3) * 170, 0.92 + hash(i) * 0.16, k, 78 + hash(i + 4) * 50));
const PUPS = PUPSPOTS.map((p, i) => swimmer(p.x, p.y - 60, 0.62, { ...FOLK_COATS[(i * 2 + 1) % 7], hat: ['starfish', 'none', 'coral'][i] }, 150));
const GREET = ['Hello, feet!', 'Is that a visitor?', 'Lovely bubbles today!', 'Wave, everybody!', 'Nice whiskers!'];
function steer(m, dt) { // always along the nose, so that turning is an arc and nobody folds up
  const dx = m.tx - m.x, dy = m.ty - m.y, d = hypot(dx, dy), b = Math.atan2(dy, dx) - m.angle, off = Math.atan2(Math.sin(b), Math.cos(b));
  m.sp = damp(m.sp || 0, m.shy > 0 ? 0 : m.speed * clamp(d / 90, 0.25, 1), 1.8, dt); m.angle += clamp(off, -1, 1) * dt * m.sp / (44 * m.s);
  m.vx = Math.cos(m.angle) * m.sp; m.vy = Math.sin(m.angle) * m.sp; m.x += m.vx * dt; m.y = clamp(m.y + m.vy * dt, cavernCeil(m.x) + 70, groundY(m.x) - 40); m.joy -= dt; updateChain(dt, m);
}
function updateMer(dt) {
  for (const q of CLAMS) { if (q.m <= 0) { q.t -= dt; if (q.t < 0) q.m = 1; } q.k = damp(q.k, q.m <= 0 ? 1 : 0.1 + (1 - q.m) * 0.3 + Math.sin(G.t * 1.4 + q.i) * 0.05, 4, dt); }
  for (const p of ORGAN) { p.cd -= dt; p.k = Math.max(0, p.k - dt * 0.8); p.wet = Math.max(0, p.wet - dt); }
  tune.done -= dt; ringRest -= dt; if (RINGS.every(r => r.on) && ringRest < 0) RINGS.forEach(r => { r.on = 0; }); for (const r of RINGS) r.k = Math.max(0, r.k - dt * 1.6);
  if (G.title || G.cam.x < 34300 || G.cam.y < 1500) return; const o = otter;
  for (const m of FOLK) {
    if ((m.wt -= dt) < 0) { m.wt = rand(4, 9); m.tx = clamp(m.x + rand(-620, 620), 36150, CAVERN.b - 260); m.ty = rand(cavernCeil(m.tx) + 260, groundY(m.tx) - 150); }
    m.shy -= dt; m.greet = (m.greet || 0) - dt; // a short stop to wave
    if (m.greet < 0 && hypot(o.x - m.x, o.y - m.y) < 190) {
      m.greet = rand(40, 70); m.shy = 2.2; m.joy = 2.6; m.wt = Math.max(m.wt, 2.4); part('heart', m.x, m.y - 40, 0, -26, 1.6, 8, '#f3a6b4');
      if (Math.random() < 0.6) { floatText(m.x, m.y - 56, pick(GREET)); sound.play('talk', rand(0.9, 1.5)); } bus.emit('merwave');
    }
    steer(m, dt);
  }
  PUPS.forEach((m, i) => {
    const q = PUPSPOTS[i]; if (!S.pups.includes(i)) { m.x = q.x; m.y = q.y - 40; q.t -= dt; if (q.t < 0) { q.t = rand(0.5, 1.6); bubbles.push({ x: q.x + rand(-12, 12), y: q.y - 70, r: rand(3, 6), ph: rand(TAU) }); } return; }
    if ((m.wt -= dt) < 0) { m.wt = rand(0.8, 2.2); const a = G.t * 0.5 + i * 2.1; m.tx = 36620 + Math.cos(a) * 330; m.ty = groundY(36620) - 330 + Math.sin(a * 1.7) * 150; } steer(m, dt); // tag, round and round
  });
  if (o.mode !== 'swim') return;
  for (const r of RINGS) if (Math.abs(o.x - r.x) < 22 && Math.abs(o.y - r.y) < r.r - 4 && r.k <= 0) {
    r.k = 1; const v = hypot(o.vx, o.vy) || 1, b = Math.max(v, Math.min(560, v * 1.5)); o.vx *= b / v; o.vy *= b / v; burst('bubble', r.x, r.y, 12, 130, 1, 5); sound.play('pop', 1 + r.i * 0.08); sound.pluck(sound.SCALE[r.i + 2] * 2, 0.12);
    if (r.on) continue;
    r.on = 1; bus.emit('ring'); const n = RINGS.filter(q => q.on).length; if (n < 6) { floatText(r.x, r.y - 76, `${n} of 6 rings`); continue; }
    ringRest = 8; sound.play('task'); otter.joy = 2; burst('spark', r.x, r.y, 24, 170, 1.4, 4, '#bff5ec'); floatText(r.x, r.y - 76, 'All six! Whoosh!', '#ffe9b0');
  }
}
function touchMer(bx, by) {
  if (bx < 31900) return;
  for (const q of TABLETS) if (!S.tablets.includes(q.i) && Math.abs(q.x - bx) < 44 && Math.abs(q.y - by) < 52) { const n = S.tablets.push(q.i); sound.play('newfish'); otter.joy = 2; burst('spark', q.x, q.y, 18, 110, 1.2, 4, '#ffe2a0'); bus.emit('tablet'); UI.toast(`Stone tablet, ${n} of 3`, LORE[q.i], 'pebble'); saveGame(); }
  for (const q of PUPSPOTS) {
    if (S.pups.includes(q.i) || Math.abs(q.x - bx) > 62 || Math.abs(q.y - 46 - by) > 70) continue;
    const m = PUPS[q.i]; S.pups.push(q.i); m.x = q.x; m.y = q.y - 70; m.joy = 3; m.wt = 0; m.chain.forEach((p, i) => { p.x = m.x - i * 8; p.y = m.y + i * 3; });
    sound.play('peep'); sound.play('task'); burst('bubble', q.x, q.y - 50, 22, 150, 1.4, 6); burst('heart', q.x, q.y - 70, 5, 60, 1.5, 8, '#f3a6b4'); floatText(q.x, q.y - 110, pick(['Found me!', 'Hihi! How did you know?', 'Aww! I was so quiet!'])); bus.emit('pup'); saveGame();
  }
}
function ringPipe(p) {
  if (p.cd > 0) return; p.cd = 0.8; p.k = 1; sound.pluck(p.f, 0.2); sound.pluck(p.f * 2, 0.08, 0.02); burst('bubble', p.x, p.y - p.h - 6, 8, 80, 1.6, 6);
  if (tune.done > 0 || p.i !== TUNE[tune.step]) return; tune.step++; burst('spark', p.x, p.y - p.h - 10, 12, 100, 1, 3.4, p.col);
  if (tune.step < 5) return; tune.step = 0; tune.done = 5; otter.joy = 3; bus.emit('melody'); floatText(ORGAN[2].x, ORGAN[2].y - 232, 'The old island song!', '#ffe9b0');
  TUNE.concat(4, 2, 0).forEach((n, i) => setTimeout(() => { const q = ORGAN[n]; q.k = 1; sound.pluck(q.f * 2, 0.13); burst('bubble', q.x, q.y - q.h - 6, 5, 70, 1.6, 6); }, 900 + i * 230));
}
function tickle(q) {
  if (q.m <= 0) return; q.m -= 0.035; if (Math.random() < 0.25) part('bubble', q.x + rand(-24, 24), q.y - 30, rand(-20, 20), -rand(30, 70), 1.2, rand(2, 5)); if (q.m > 0) return;
  q.m = 0; q.t = rand(200, 300); sound.play('pop', 0.6); sound.play('chime'); give(q.i % 2 ? 'shell' : 'pearl', q.i % 2 ? 3 : 1, q.x, q.y - 70); burst('bubble', q.x, q.y - 40, 18, 130, 1.4, 6); floatText(q.x, q.y - 104, 'Hahaha! Stop it!'); bus.emit('clam');
}
function merTargets(add) {
  if (otter.x < MERX - 300) return;
  for (const q of CLAMS) if (q.m > 0) add(q.x, q.y - 26, 46, () => tickle(q), true);
  for (const p of ORGAN) add(p.x, p.y - p.h + 22, 25, () => { p.wet += 0.12; if (p.wet > 0.3) { p.wet = 0; ringPipe(p); } }, true);
}
function merAims(see) { if (otter.x < MERX - 300) return; for (const q of CLAMS) if (q.m > 0) see(q.x, q.y - 26); if (tune.done <= 0) { const p = ORGAN[TUNE[tune.step]]; see(p.x, p.y - p.h + 22); } }

// ================================ The town, behind everything
const MHUES = [['#e88f8a', '#c46a72', '#ffd0bd'], ['#eeb074', '#c9844e', '#ffe2b0'], ['#7cc4b4', '#4f9a92', '#c8f0de'], ['#b79ae0', '#8a6cbc', '#e6d4ff'], ['#82aee6', '#587fbe', '#cfe4ff']];
const MHOUSES = [];
for (let i = 0; i < 31; i++) { const x = 36250 + i * 138 + hash(i + 60) * 44; if (Math.abs(x - 39480) > 360 && x < CAVERN.b - 120) MHOUSES.push({ x, kind: ['conch', 'scallop', 'spire', 'pearl', 'scallop', 'spire', 'conch'][i % 7], s: 0.92 + hash(i + 90) * 0.45, hue: MHUES[Math.floor(hash(i + 17) * 5)], i }); }
const ISLES = [[36720, 640, 120], [37880, 720, 150], [38620, 560, 105], [40120, 660, 130]].map(([x, h, w], i) => ({ x, y: groundY(x) - h, w, i }));
const STRINGS = []; for (let i = 1; i < 13; i++) { const x = 36160 + i * 330, x2 = x + 330; if ((x2 > 39150 && x < 39800) || x2 > CAVERN.b) continue; const y = groundY(x) - 262 - hash(i) * 30, y2 = groundY(x2) - 262 - hash(i + 1) * 30; STRINGS.push([x, y, x2, y2, Math.max(y, y2) + 84, i]); }
const bulb = (x, y, x2, y2, my, j) => { const u = (j + 0.5) / 8; return [lerp(x, x2, u), (1 - u) * (1 - u) * y + 2 * u * (1 - u) * my + u * u * y2 + 7]; };
const WIN = '#ffe6a4', WINDOWS = { conch: [[28, -34], [8, -84]], scallop: [[-40, -26], [40, -26]], spire: [[0, -46], [0, -102], [0, -164]], pearl: [[0, -84]] }; // where they are, for the light
function drawShellHouse(c, h) { // 0,0 is the doorstep
  const [A, D, B] = h.hue, W = h.win || WIN, win = (x, y, r) => { fillEll(c, x, y, r + 2.8, r + 2.8, D); fillEll(c, x, y, r, r, W); line(c, x - r, y, x + r, y, D, 1.5); line(c, x, y - r, x, y + r, D, 1.5); };
  const door = (x, w, hh) => { for (const [q, col] of [[4, D], [0, W]]) { c.fillStyle = col; c.beginPath(); c.moveTo(x - w - q, 6); c.lineTo(x - w - q, -hh); c.arc(x, -hh, w + q, Math.PI, 0); c.lineTo(x + w + q, 6); c.fill(); } };
  if (h.kind === 'conch') {
    let x = 0, y = -34, r = 58; for (let i = 0; i < 6; i++) { fillEll(c, x, y, r, r * 0.8, i % 2 ? B : A, -0.18); c.strokeStyle = D; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, r * 0.96, r * 0.76, -0.18, 0.35, Math.PI - 0.35); c.stroke(); x += r * 0.17; y -= r * 0.62; r *= 0.72; }
    c.fillStyle = B; c.beginPath(); c.moveTo(x - r, y + 5); c.lineTo(x + r * 0.9, y - r * 1.9); c.lineTo(x + r, y + 6); c.fill(); door(-14, 13, 22); win(28, -34, 8.5); win(8, -84, 7);
  } else if (h.kind === 'scallop') {
    for (let i = 0; i < 7; i++) { const a = Math.PI + (i + 0.5) / 7 * Math.PI; fillEll(c, Math.cos(a) * 62, Math.sin(a) * 78 - 6, 17, 17, i % 2 ? B : A); } c.fillStyle = A; c.beginPath(); c.moveTo(-70, 6); c.bezierCurveTo(-78, -100, 78, -100, 70, 6); c.fill();
    c.strokeStyle = D; c.lineWidth = 2.6; for (let i = 1; i < 7; i++) { const a = Math.PI + i / 7 * Math.PI; c.beginPath(); c.moveTo(Math.cos(a) * 22, Math.sin(a) * 26 - 8); c.lineTo(Math.cos(a) * 66, Math.sin(a) * 84 - 4); c.stroke(); } door(0, 15, 22); win(-40, -26, 8); win(40, -26, 8);
  } else if (h.kind === 'spire') {
    c.fillStyle = A; c.beginPath(); c.moveTo(-36, 6); c.bezierCurveTo(-24, -60, -28, -120, -20, -196); c.lineTo(20, -196); c.bezierCurveTo(28, -120, 24, -60, 36, 6); c.fill(); for (const y of [-70, -134]) { rrect(c, -34, y, 68, 8, 4); c.fillStyle = D; c.fill(); for (let i = 0; i < 5; i++) fillEll(c, -28 + i * 14, y - 3, 3.4, 3.4, B); }
    c.fillStyle = D; c.beginPath(); c.moveTo(-31, -190); c.bezierCurveTo(-30, -226, -8, -236, 0, -268); c.bezierCurveTo(8, -236, 30, -226, 31, -190); c.closePath(); c.fill(); c.strokeStyle = B; c.lineWidth = 2; for (const y of [-204, -220, -236]) { const w = (y + 272) * 0.42; c.beginPath(); c.moveTo(-w, y); c.quadraticCurveTo(0, y + 9, w, y); c.stroke(); }
    line(c, 0, -266, 0, -292, D, 3); c.fillStyle = B; c.beginPath(); c.moveTo(0, -292); c.quadraticCurveTo(16, -294 + Math.sin(G.t * 2 + h.i) * 4, 30, -284 + Math.sin(G.t * 2 + h.i) * 6); c.lineTo(0, -276); c.fill(); door(0, 11, 18); win(0, -46, 7); win(0, -102, 8.5); win(0, -164, 8);
  } else {
    c.fillStyle = D; c.beginPath(); c.moveTo(-50, 8); c.quadraticCurveTo(-30, -20, -44, -42); c.lineTo(44, -42); c.quadraticCurveTo(30, -20, 50, 8); c.fill(); fillEll(c, 0, -84, 55, 55, A); fillEll(c, -16, -102, 22, 15, 'rgba(255,255,255,.26)', -0.5); for (let i = 0; i < 9; i++) fillEll(c, -46 + i * 11.5, -42, 6.6, 6.6, i % 2 ? B : A); win(0, -84, 17); door(0, 9, 10);
  }
}
function drawIsle(c, q) { // a hanging garden under bubbles
  c.save(); c.translate(q.x, q.y + Math.sin(G.t * 0.5 + q.i * 2) * 9);
  for (const [dx, dy, r] of [[-q.w * 0.7, -190, 26], [q.w * 0.7, -176, 23]]) { line(c, dx, 0, dx * 1.02, dy + r, 'rgba(190,225,240,.35)', 2); fillEll(c, dx * 1.02, dy, r, r, 'rgba(190,235,255,.2)'); c.strokeStyle = 'rgba(225,250,255,.55)'; c.lineWidth = 2; ell(c, dx * 1.02, dy, r, r); c.stroke(); fillEll(c, dx * 1.02 - r * 0.35, dy - r * 0.4, r * 0.22, r * 0.15, 'rgba(255,255,255,.8)', -0.6); }
  c.save(); c.scale(0.78, 0.78); drawShellHouse(c, { kind: ['pearl', 'scallop', 'conch', 'spire'][q.i], hue: MHUES[(q.i * 2 + 1) % 5], i: q.i }); c.restore();
  c.fillStyle = '#4d4a86'; c.beginPath(); c.moveTo(-q.w, 0); c.bezierCurveTo(-q.w * 0.7, 62, -q.w * 0.2, 56, 0, 104); c.bezierCurveTo(q.w * 0.25, 56, q.w * 0.7, 66, q.w, 0); c.closePath(); c.fill(); rrect(c, -q.w - 5, -7, q.w * 2 + 10, 15, 7); c.fillStyle = '#57a08e'; c.fill();
  for (let i = 0; i < 9; i++) { const x = -q.w + (i + 0.5) * q.w / 4.5, l = 26 + hash(i + q.i * 9) * 54; c.strokeStyle = i % 2 ? '#57a08e' : '#7cc4a2'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, 5); c.quadraticCurveTo(x + Math.sin(G.t + i) * 8, l * 0.6, x + Math.sin(G.t * 0.9 + i) * 11, l); c.stroke(); fillEll(c, x, -8, 5, 5, MHUES[i % 5][2]); }
  c.restore();
}
const PALACE = { x: 39480, y: Math.max(...[-260, -130, 0, 130, 260].map(d => groundY(39480 + d))) + 10 };
function drawPalace(c) {
  const lit = !!S.flags.bigpearl, A = '#eba99f', D = '#b9707c', B = '#ffdccb', T = '#8a74c9', T2 = '#b9a4ee'; c.save(); c.translate(PALACE.x, PALACE.y);
  const win = (x, y, r) => { fillEll(c, x, y, r + 3, r * 1.4 + 3, D); fillEll(c, x, y, r, r * 1.4, WIN); line(c, x, y - r * 1.4, x, y + r * 1.4, D, 1.6); };
  const tower = (x, w, h) => {
    c.fillStyle = A; c.beginPath(); c.moveTo(x - w * 1.12, 20); c.lineTo(x - w, -h); c.lineTo(x + w, -h); c.lineTo(x + w * 1.12, 20); c.fill(); c.fillStyle = 'rgba(120,50,90,.14)'; c.fillRect(x + w * 0.42, -h, w * 0.58, h + 14); for (let i = 0; i < 5; i++) fillEll(c, x - w + i * w / 2, -h, w * 0.3, w * 0.3, B);
    c.fillStyle = T; c.beginPath(); c.moveTo(x - w * 1.2, -h); c.bezierCurveTo(x - w * 1.35, -h - w * 1.5, x - w * 0.2, -h - w * 1.4, x, -h - w * 2.6); c.bezierCurveTo(x + w * 0.2, -h - w * 1.4, x + w * 1.35, -h - w * 1.5, x + w * 1.2, -h); c.closePath(); c.fill();
    c.strokeStyle = T2; c.lineWidth = 2.6; for (const q of [-0.55, 0, 0.55]) { c.beginPath(); c.moveTo(x + w * q * 1.6, -h - 3); c.quadraticCurveTo(x + w * q * 1.9, -h - w * 1.1, x, -h - w * 2.4); c.stroke(); } fillEll(c, x, -h - w * 2.66, 7, 7, '#fff6f0');
  };
  for (const s of [-1, 1]) { tower(s * 232, 30, 250); tower(s * 142, 40, 372); win(s * 232, -196, 9); win(s * 232, -116, 9); win(s * 142, -318, 11); win(s * 142, -236, 11); }
  c.fillStyle = A; c.beginPath(); c.moveTo(-196, 20); c.lineTo(-186, -150); c.bezierCurveTo(-120, -196, 120, -196, 186, -150); c.lineTo(196, 20); c.fill(); for (let i = 0; i < 15; i++) { const u = i / 14; fillEll(c, lerp(-186, 186, u), -152 - Math.sin(u * Math.PI) * 34, 13, 13, i % 2 ? B : '#f6c3b4'); } for (const s of [-1, 1]) win(s * 156, -78, 11);
  c.fillStyle = A; c.beginPath(); c.moveTo(-78, -150); c.lineTo(-66, -440); c.lineTo(66, -440); c.lineTo(78, -150); c.fill(); for (const y of [-250, -350]) { rrect(c, -80, y, 160, 10, 5); c.fillStyle = D; c.fill(); for (let i = 0; i < 9; i++) fillEll(c, -72 + i * 18, y - 4, 4.6, 4.6, '#fff0e6'); } win(0, -300, 17); for (const s of [-34, 34]) { win(s, -394, 11); win(s, -206, 11); }
  for (const s of [-1, 1]) { const w = Math.sin(G.t + s) * 5; c.fillStyle = T; c.beginPath(); c.moveTo(s * 94, -146); c.lineTo(s * 124, -146); c.lineTo(s * 124 + w, -52); c.lineTo(s * 109 + w, -66); c.lineTo(s * 94 + w, -52); c.fill(); fillEll(c, s * 109, -112, 8, 8, '#ffe6a4'); }
  for (const [q, col] of [[10, D], [0, '#ffefc0']]) { c.fillStyle = col; c.beginPath(); c.moveTo(-46 - q, 20); c.lineTo(-46 - q, -66); c.arc(0, -66, 46 + q, Math.PI, 0); c.lineTo(46 + q, 20); c.fill(); } c.strokeStyle = '#e9b96a'; c.lineWidth = 3; for (let i = 1; i < 6; i++) { const a = Math.PI + i / 6 * Math.PI; c.beginPath(); c.moveTo(0, -60); c.lineTo(Math.cos(a) * 44, -66 + Math.sin(a) * 44); c.stroke(); } line(c, 0, -62, 0, 16, '#e9b96a', 3);
  // The great pearl in its shell
  c.lineCap = 'round'; for (let i = 0; i < 9; i++) { const a = Math.PI + (i + 0.5) / 9 * Math.PI; line(c, 0, -436, Math.cos(a) * 84, -440 + Math.sin(a) * 92, i % 2 ? T2 : T, 24); } if (lit) { c.globalAlpha = 0.75 + Math.sin(G.t * 1.6) * 0.15; c.drawImage(glow('#ffeecb'), -190, -680, 380, 380); c.globalAlpha = 1; }
  fillEll(c, 0, -484, 36, 36, lit ? '#fff7ea' : '#b8aecb'); fillEll(c, 6, -474, 26, 24, lit ? '#ffe9d2' : '#a79cbf'); fillEll(c, -12, -498, 11, 7, 'rgba(255,255,255,.85)', -0.6); rrect(c, -78, -452, 156, 16, 8); c.fillStyle = B; c.fill(); c.restore();
}
function drawGate(c) { // between the old town and the new one
  const x = 35950, g = groundY(x), on = (S.quests.marin || 0) > 1;
  for (const s of [-1, 1]) {
    const px = x + s * 104; c.fillStyle = '#b79ae0'; c.beginPath(); c.moveTo(px - 25, g + 26); c.lineTo(px - 18, g - 260); c.lineTo(px + 18, g - 260); c.lineTo(px + 25, g + 26); c.fill(); for (const y of [-60, -150, -240]) { rrect(c, px - 26, g + y, 52, 10, 5); c.fillStyle = '#e6d4ff'; c.fill(); }
    fillEll(c, px, g - 290, 25, 29, '#8a6cbc'); fillEll(c, px, g - 290, 19, 23, on ? '#c9fff0' : '#3b3f78'); if (on) { c.save(); c.translate(px, g - 288); drawFish(c, 'lantern', 0.72, G.t * 5 + s); c.restore(); }
  }
  c.strokeStyle = '#b79ae0'; c.lineWidth = 24; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 104, g - 322); c.quadraticCurveTo(x, g - 420, x + 104, g - 322); c.stroke(); for (let i = 0; i < 7; i++) { const a = Math.PI + (i + 0.5) / 7 * Math.PI; line(c, x, g - 376, x + Math.cos(a) * 62, g - 376 + Math.sin(a) * 66, i % 2 ? '#ffd0bd' : '#e88f8a', 19); } fillEll(c, x, g - 380, 17, 17, '#fff6f0'); fillEll(c, x - 5, g - 386, 5, 3.6, '#ffffff');
}
function drawMerCity(c, L, R) {
  if (R < MERX - 400) return;
  for (const q of ISLES) if (q.x > L - 200 && q.x < R + 200) drawIsle(c, q);
  for (const h of MHOUSES) if (h.x > L - 130 && h.x < R + 130) { c.save(); c.translate(h.x, groundY(h.x) + 16); c.scale(h.s, h.s); if (h.mine) drawHome2Out(c, h); else drawShellHouse(c, h); c.restore(); }
  if (R > PALACE.x - 320 && L < PALACE.x + 320) drawPalace(c);
  for (const [x, y, x2, y2, my, i] of STRINGS) { // lights from pole to pole
    if (x2 < L || x > R) continue; line(c, x, y - 6, x, groundY(x) + 6, '#8a6cbc', 5); line(c, x2, y2 - 6, x2, groundY(x2) + 6, '#8a6cbc', 5); c.strokeStyle = 'rgba(255,235,200,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo((x + x2) / 2, my, x2, y2); c.stroke();
    for (let j = 0; j < 8; j++) { const [lx, ly] = bulb(x, y, x2, y2, my, j); c.globalAlpha = 0.3 + 0.2 * Math.sin(G.t * 1.5 + i + j * 2); c.drawImage(glow('#ffe2a0'), lx - 22, ly - 22, 44, 44); c.globalAlpha = 1; fillEll(c, lx, ly, 5, 6, ['#ffe6a4', '#ffc2b4', '#c8f0de'][j % 3]); }
  }
  if (L < 36120 && R > 35780) drawGate(c);
}

// ---- On the ground, behind the animals
function drawClam(c, q) {
  const k = q.k, wob = q.m > 0 && q.m < 1 ? Math.sin(G.t * 34) * 2 : 0; c.save(); c.translate(q.x + wob, q.y + 6);
  const half = (d, col, edge) => { c.fillStyle = col; c.beginPath(); c.moveTo(-50, 0); for (let i = 0; i <= 10; i++) { const u = i / 10; c.lineTo(lerp(-52, 52, u), -Math.sin(u * Math.PI) * 36 * d - (i % 2 ? 6 : 0) * Math.sign(d)); } c.lineTo(50, 0); c.closePath(); c.fill(); c.strokeStyle = edge; c.lineWidth = 2.4; for (const x of [-26, 0, 26]) { c.beginPath(); c.moveTo(x * 0.4, 0); c.lineTo(x, -Math.cos(x / 34) * 32 * d); c.stroke(); } };
  c.save(); c.translate(0, -22 - k * 16); c.rotate(-k * 0.3); half(1, '#8f7cc4', '#b9a8e6'); c.restore();
  if (k > 0.12) { fillEll(c, 0, -22 - k * 8, 44, 5 + k * 13, '#e88fa6'); if (q.m <= 0) { eyeDot(c, -10, -33); eyeDot(c, 10, -33); c.strokeStyle = '#7d3f5c'; c.lineWidth = 2; c.beginPath(); c.arc(0, -30, 5, 0.3, Math.PI - 0.3); c.stroke(); } }
  c.translate(0, -20); half(-0.66, '#7463a8', '#a594d6'); c.restore();
  if (q.m >= 1) { c.globalAlpha = 0.5 + 0.2 * Math.sin(G.t * 2.4 + q.i); drop(c, q.x, q.y - 84, 0.8, '#bfeef0'); c.globalAlpha = 1; }
}
function drawOrgan(c) {
  rrect(c, 37604, groundY(37750) - 8, 296, 26, 10); c.fillStyle = '#6a5aa0'; c.fill();
  for (const p of ORGAN) {
    const next = tune.done <= 0 && TUNE[tune.step] === p.i, q = next ? 0.5 + 0.5 * Math.sin(G.t * 4) : 0, w = 17 + p.k * 4, top = p.y - p.h;
    c.fillStyle = p.col; c.beginPath(); c.moveTo(p.x - 19, p.y + 8); c.quadraticCurveTo(p.x - 11, p.y - p.h * 0.5, p.x - w, top); c.lineTo(p.x + w, top); c.quadraticCurveTo(p.x + 11, p.y - p.h * 0.5, p.x + 19, p.y + 8); c.fill();
    for (let i = 1; i < 4; i++) { const y = p.y - p.h * i / 4; c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 3; c.beginPath(); c.moveTo(p.x - 12, y); c.quadraticCurveTo(p.x, y + 6, p.x + 12, y); c.stroke(); } fillEll(c, p.x, top, w + 5, 8, mix(p.col, '#ffffff', 0.35)); fillEll(c, p.x, top, w - 2, 5, '#3a2c5c');
    if (q || p.k > 0) { c.globalAlpha = Math.max(q * 0.8, p.k); c.drawImage(glow(p.col), p.x - 60, top - 60, 120, 120); c.globalAlpha = 1; } if (next) drop(c, p.x, top - 26 - q * 6, 0.9, '#e4fbff');
  }
}
function drawPupSpot(c, q) {
  if (!S.pups.includes(q.i)) { c.save(); c.translate(q.x, q.y - 34 + Math.max(-0.2, Math.sin(G.t * 1.1 + q.i * 2)) * -16); c.scale(0.62, 0.62); drawMer(c, PUPS[q.i].coat, G.t, 0, true); c.restore(); }
  c.save(); c.translate(q.x, q.y + 6);
  if (q.kind === 'jar') { c.fillStyle = '#c98a5e'; c.beginPath(); c.moveTo(-17, 0); c.bezierCurveTo(-52, -20, -40, -56, -24, -62); c.lineTo(24, -62); c.bezierCurveTo(40, -56, 52, -20, 17, 0); c.fill(); rrect(c, -28, -68, 56, 10, 5); c.fillStyle = '#e2b184'; c.fill(); c.strokeStyle = '#ffe2b0'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 9; i++) c.lineTo(-34 + i * 8.5, i % 2 ? -28 : -36); c.stroke(); } else { c.strokeStyle = '#e0697c'; c.lineCap = 'round'; for (const [a, l, w] of [[-2.5, 52, 13], [-2, 66, 14], [-1.57, 58, 15], [-1.1, 68, 14], [-0.65, 50, 13]]) { line(c, 0, 0, Math.cos(a) * l, Math.sin(a) * l, '#e0697c', w); fillEll(c, Math.cos(a) * l, Math.sin(a) * l, w * 0.62, w * 0.62, '#ffb3b0'); } } c.restore();
}
function drawMerThings(c, L, R) {
  for (const q of TABLETS) if (!S.tablets.includes(q.i) && q.x > L - 60 && q.x < R + 60) { c.globalAlpha = 0.5 + 0.15 * Math.sin(G.t * 2.6 + q.i); c.drawImage(glow('#ffe2a0'), q.x - 56, q.y - 56, 112, 112); c.globalAlpha = 1; c.save(); c.translate(q.x, q.y); c.rotate(-0.16); rrect(c, -22, -15, 44, 30, 6); c.fillStyle = '#a8a0bd'; c.fill(); rrect(c, -22, -15, 44, 25, 6); c.fillStyle = '#cfc6de'; c.fill(); for (const y of [-9, -3, 3]) line(c, -15, y, 4 + hash(y + q.i) * 12, y, '#7d7398', 2.2); c.restore(); }
  if (R < MERX - 200) return;
  if (R > 37560 && L < 37960) drawOrgan(c); if (R > 36700 && L < 37020) drawStall(c, 36900); if (R > 38620 && L < 39000) drawShelf(c, 38892);
  for (const q of CLAMS) if (q.x > L - 90 && q.x < R + 90) drawClam(c, q); for (const q of PUPSPOTS) if (q.x > L - 80 && q.x < R + 80) drawPupSpot(c, q);
  for (const r of RINGS) if (r.x > L - 80 && r.x < R + 80) { const s = 1 + r.k * 0.35; c.save(); c.translate(r.x, r.y + Math.sin(G.t * 1.2 + r.i) * 5); c.scale(s, s); c.strokeStyle = r.on ? 'rgba(255,226,160,.9)' : 'rgba(205,245,255,.8)'; c.lineWidth = 5; ell(c, 0, 0, 20, r.r); c.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + G.t * 0.7, q = 5 + (i % 3) * 1.6; fillEll(c, Math.cos(a) * 20, Math.sin(a) * r.r, q, q, r.on ? 'rgba(255,232,180,.75)' : 'rgba(225,250,255,.6)'); } c.restore(); }
  const swim = m => { if (m.x > L - 140 && m.x < R + 140) inMerCoat(m.coat, () => { c.save(); c.translate(m.x, m.y); c.scale(m.s, m.s); c.translate(-m.x, -m.y); drawOtter(c, m); c.restore(); }); };
  FOLK.forEach(swim); PUPS.forEach((m, i) => { if (S.pups.includes(i)) swim(m); });
}
const eyeDot = (c, x, y) => { fillEll(c, x, y, 3, 3.4, '#2a211c'); fillEll(c, x + 1, y - 1.2, 1, 1, '#ffffff'); };
function drawStall(c, x) { // Lotte's kitchen
  c.save(); c.translate(x, groundY(x) + 6); for (const s of [-1, 1]) line(c, s * 62, 0, s * 62, -128, '#8a5a4a', 7); rrect(c, -70, -48, 140, 50, 8); c.fillStyle = '#c9785e'; c.fill(); rrect(c, -76, -56, 152, 12, 6); c.fillStyle = '#f0c9a0'; c.fill();
  for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fff0dc' : '#e2725b'; c.beginPath(); c.moveTo(-78 + i * 26, -140); c.lineTo(-52 + i * 26, -140); c.lineTo(-50 + i * 26, -112); c.arc(-63 + i * 26, -112, 13, 0, Math.PI); c.closePath(); c.fill(); }
  c.fillStyle = '#4d4a6e'; c.beginPath(); c.moveTo(-34, -90); c.lineTo(34, -90); c.quadraticCurveTo(34, -56, 0, -54); c.quadraticCurveTo(-34, -56, -34, -90); c.fill(); fillEll(c, 0, -90, 35, 8, '#6a6790'); fillEll(c, 0, -90, 29, 5.6, '#a8d08a');
  for (let i = 0; i < 4; i++) { const u = (G.t * 0.45 + i / 4) % 1; c.globalAlpha = (1 - u) * 0.8; c.strokeStyle = '#e4f8ff'; c.lineWidth = 1.6; ell(c, -16 + i * 11 + Math.sin(G.t * 2 + i) * 3, -94 - u * 54, 3 + u * 5, 3 + u * 5); c.stroke(); } c.globalAlpha = 1; for (const [q, col] of [[-56, '#ffb3a0'], [52, '#c8f0de']]) { fillEll(c, q, -61, 11, 5, '#ffffff'); fillEll(c, q, -64, 8, 5, col); } c.restore();
}
function drawShelf(c, x) { // Nilo's library
  c.save(); c.translate(x, groundY(x) + 6); rrect(c, -50, -136, 100, 140, 9); c.fillStyle = '#6a4f8f'; c.fill();
  for (let r = 0; r < 3; r++) { const y = -8 - r * 43; c.fillStyle = '#3c2f62'; c.fillRect(-43, y - 34, 86, 34); for (let i = 0; i < 8; i++) { const h = 20 + hash(r * 8 + i) * 11; c.fillStyle = ['#e2725b', '#f0cf8a', '#7cc4b4', '#a8c4ee', '#e8a0c0', '#cfc6de'][Math.floor(hash(r * 9 + i + 3) * 6)]; c.fillRect(-41 + i * 10.4, y - h, 8.6, h); } } rrect(c, -56, -144, 112, 11, 5); c.fillStyle = '#8f72b8'; c.fill(); c.restore();
}
function merLights(add) {
  for (const q of TABLETS) if (!S.tablets.includes(q.i)) add(q.x, q.y, 80, 0.7, '#ffe2a0', 0.2);
  for (const h of MHOUSES) { if (h.mine && !S.flags.shellfull) continue; add(h.x, groundY(h.x) - 60 * h.s, 190, 0.62, '#ffd9a0', 0.07); add(h.x + (h.kind === 'conch' ? -14 * h.s : 0), groundY(h.x) + 2, 46, 0.8, '#ffd98a', 0.4); for (const [x, y] of WINDOWS[h.kind]) add(h.x + x * h.s, groundY(h.x) + 16 + y * h.s, (h.kind === 'pearl' ? 54 : 36) * h.s, 0.8, '#ffc766', 0.6); }
  for (const [x, y, x2, y2, my, i] of STRINGS) for (let j = 0; j < 8; j++) { const [lx, ly] = bulb(x, y, x2, y2, my, j); add(lx, ly, 26, 0.6, ['#ffd98a', '#ffa893', '#a8f0dc'][j % 3], 0.34 + 0.14 * Math.sin(G.t * 1.5 + i + j * 2)); }
  for (const s of [-1, 1]) for (const [x, y] of [[232, -196], [232, -116], [142, -318], [142, -236], [156, -78], [34, -394], [34, -206]]) add(PALACE.x + s * x, PALACE.y + y, 46, 0.8, '#ffc766', 0.6); add(PALACE.x, PALACE.y - 300, 66, 0.8, '#ffc766', 0.6); add(PALACE.x, PALACE.y - 40, 120, 0.85, '#ffd98a', 0.5); for (const q of ISLES) add(q.x, q.y - 46, 190, 0.7, '#ffd9a0', 0.1);
  for (const q of CLAMS) add(q.x, q.y - 26, 80, 0.6, '#d6c6ff', 0.14); for (const p of ORGAN) add(p.x, p.y - p.h * 0.7, 90 + p.k * 60, 0.65, p.col, 0.1 + p.k * 0.3); for (const r of RINGS) add(r.x, r.y, 92, 0.6, '#c8f4ff', 0.14);
  for (const m of FOLK.concat(PUPS)) add(m.x, m.y, 105, 0.72, '#fff0d8', 0.05); for (const id of ['marin', 'lotte', 'coralie', 'tam', 'nilo', 'perla']) add(FRIENDS[id].x, FRIENDS[id].y - 20, 165, 0.85, '#fff0d8', 0.06);
  for (const [dx, dy, r] of [[0, -60, 250], [-190, -170, 230], [190, -170, 230], [0, -330, 260]]) add(PALACE.x + dx, PALACE.y + dy, r, 0.75, '#ffe0c0', 0.08); const big = !!S.flags.bigpearl; add(PALACE.x, PALACE.y - 484, big ? 560 : 150, big ? 0.8 : 0.6, '#ffe6b8', big ? 0.15 : 0.1);
  for (const s of [-1, 1]) add(35950 + s * 104, groundY(35950) - 290, (S.quests.marin || 0) > 1 ? 180 : 70, 0.7, '#b8fff0', 0.16);
}

// ---- The neighbours themselves. drawFriend has already moved and turned the canvas
function drawMerFriend(c, id, t, talk, blink) {
  if (id === 'lotte') return drawLotte(c, t, talk, blink); if (id === 'nilo') return drawNilo(c, t, talk, blink);
  const k = MER[id], happy = G.talking !== id && Math.sin(t * 0.35 + FRIENDS[id].x) > 0.82, b = Math.sin(t * 1.4 + k.ph) * 4; c.save(); if (id === 'tam') c.scale(0.76, 0.76); if (id === 'perla') c.scale(1.16, 1.16);
  if (id === 'marin') { line(c, 24, -84 + b, 20, 46 + b, '#c98f35', 5); for (const d of [-9, 0, 9]) line(c, 24 + d, -88 + b, 24 + d * 1.1, -106 + b - (d ? 0 : 7), '#f0c35e', 4); line(c, 14, -87 + b, 34, -87 + b, '#f0c35e', 5); }
  if (id === 'perla') { const s = Math.sin(t * 1.5) * 6; c.fillStyle = '#6d58ac'; blob(c, [[-8, -32], [-24, -10], [-40 + s, 34], [-30 + s, 46], [-8, 22], [4, -20]]); c.fill(); }
  drawMer(c, k, t, talk, happy);
  if (id === 'coralie') { c.save(); c.translate(21, -14 + b); c.rotate(0.15); c.strokeStyle = '#f0c35e'; c.lineWidth = 4.4; c.beginPath(); c.moveTo(-9, 12); c.bezierCurveTo(-19, -8, -8, -18, -12, -26); c.moveTo(-9, 12); c.quadraticCurveTo(0, 18, 9, 12); c.bezierCurveTo(19, -8, 8, -18, 12, -26); c.stroke(); line(c, -12, -20, 12, -20, '#f0c35e', 3); for (const x of [-5, 0, 5]) line(c, x, -19, x * 0.9, 13, '#fff6df', 1.2); c.restore(); }
  if (id === 'perla') for (let i = 0; i < 6; i++) fillEll(c, -7 + i * 3.6, -32 + b + Math.sin(i / 5 * Math.PI) * 5, 2.5, 2.5, '#fff6f0');
  c.restore();
}
function drawLotte(c, t, talk, blink) {
  const b = Math.sin(t * 1.7) * 1.6, A = '#d9503f', D = '#b03a31', B = '#f08a6c'; c.lineCap = 'round'; c.lineJoin = 'round';
  for (let i = 0; i < 4; i++) fillEll(c, -20 - i * 9, -10 + i * 1.6, 12 - i, 9 - i, i % 2 ? A : D); for (const a of [-0.5, 0, 0.5]) fillEll(c, -58, -5 + a * 10, 10, 4.4, A, a); for (let i = 0; i < 3; i++) { line(c, -8 + i * 9, -10, -14 + i * 12, -2, D, 4); line(c, -14 + i * 12, -2, -16 + i * 13, 2, D, 3.4); }
  fillEll(c, 2, -24 + b, 21, 24, A); fillEll(c, 7, -20 + b, 13, 18, '#fff0dc'); line(c, -4, -36 + b, 20, -34 + b, '#fff0dc', 4); fillEll(c, 7, -50 + b, 17, 14, A);
  const claw = (x, y, a, s) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); line(c, 0, 0, 13, 0, D, 7); fillEll(c, 25, -2, 14, 10, A); c.fillStyle = B; c.beginPath(); c.moveTo(27, -5); c.quadraticCurveTo(44, -13, 45, -1); c.lineTo(30, 0); c.fill(); fillEll(c, 33, 5 + Math.abs(Math.sin(t * 3)) * 2.4, 10, 4, A, 0.12); c.restore(); }; claw(17, -30 + b, -0.5 + Math.sin(t * 1.7) * 0.16, 0.95); claw(-13, -30 + b, -2.5 - Math.sin(t * 1.7) * 0.16, 0.8);
  for (const [x, q] of [[3, -1], [17, 1]]) { line(c, x, -58 + b, x + q, -66 + b, D, 4); fillEll(c, x + q, -68 + b, 5.6, 5.6, '#fffaf0'); if (blink) line(c, x + q - 3, -68 + b, x + q + 3, -68 + b, '#2a211c', 1.6); else eyeDot(c, x + q + 1.4, -68 + b); } for (const q of [0, 1]) { c.strokeStyle = D; c.lineWidth = 2; c.beginPath(); c.moveTo(15, -60 + b); c.quadraticCurveTo(34 + q * 8, -90 + b, 46 + q * 10 + Math.sin(t * 2 + q) * 4, -74 + b + q * 8); c.stroke(); }
  c.strokeStyle = '#6d2420'; c.lineWidth = 2; c.beginPath(); c.arc(13, -47 + b, 5, 0.2, 2.4); c.stroke(); if (talk > 0) fillEll(c, 13, -43 + b, 4, 3, '#6d2420'); fillEll(c, 3, -46 + b, 3.4, 2, 'rgba(255,190,160,.8)'); for (const [x, y, r] of [[-1, -84, 8], [10, -89, 10], [20, -83, 8]]) fillEll(c, x, y + b, r, r, '#fffaf0'); rrect(c, -4, -82 + b, 27, 9, 3); c.fillStyle = '#fffaf0'; c.fill(); line(c, -4, -73.5 + b, 23, -73.5 + b, '#e4d8c6', 1.6);
}
function drawNilo(c, t, talk, blink) {
  c.save(); c.translate(0, Math.sin(t * 1.1) * 5); c.lineCap = 'round'; for (let i = 0; i < 7; i++) { const a = 0.1 + i * 0.2, q = Math.sin(t * 2 + i) * 5; c.strokeStyle = i % 2 ? '#f0b9a0' : '#e09a86'; c.lineWidth = 5.4; c.beginPath(); c.moveTo(22, 4 + i * 3); c.quadraticCurveTo(40, 10 + i * 5 + q, 48 - i * 3 + q, 20 + a * 24 + q * 0.5); c.stroke(); }
  fillEll(c, 22, 4, 20, 18, '#f3c7ae'); fillEll(c, -10, -12, 43, 43, '#f6e4c8'); c.save(); ell(c, -10, -12, 43, 43); c.clip(); for (let i = 0; i < 9; i++) { const a = -3.6 + i * 0.42; c.strokeStyle = '#c9744e'; c.lineWidth = 8 - i * 0.4; c.beginPath(); c.moveTo(-6, -6); c.quadraticCurveTo(-6 + Math.cos(a + 0.4) * 30, -6 + Math.sin(a + 0.4) * 30, -10 + Math.cos(a) * 48, -12 + Math.sin(a) * 48); c.stroke(); } c.restore();
  c.strokeStyle = '#a85a3c'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 40; i++) { const a = 0.6 - i * 0.2, r = 20 - i * 0.48; c.lineTo(-4 + Math.cos(a) * r, -8 + Math.sin(a) * r); } c.stroke(); fillEll(c, -24, -36, 12, 6, 'rgba(255,255,255,.5)', -0.6);
  fillEll(c, 24, -3, 9, 9.6, '#fffaf0'); if (blink) line(c, 18, -3, 30, -3, '#2a211c', 2); else eyeDot(c, 26, -2); c.strokeStyle = '#e9ae45'; c.lineWidth = 2.6; ell(c, 24, -3, 11, 11.4); c.stroke(); line(c, 15, 4, 4, 16, '#e9ae45', 1.4); c.strokeStyle = '#8a4a44'; c.lineWidth = 2; c.beginPath(); c.arc(31, 9, 4.6, 0.2, 2.3); c.stroke(); if (talk > 0) fillEll(c, 31, 12, 3.6, 2.8, '#8a4a44'); c.restore();
}
