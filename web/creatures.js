'use strict';
// Fish, ducklings and the neighbours along the river.

// d: depth range, x: where they live, shy: how far away they notice you, when: 'night' or any time
const SPECIES = {
  minnow:  { name: 'Silver Minnow', len: 22, speed: 70, shy: 85, x: [60, 17600], d: [25, 190], n: 32, school: 4, body: '#b9cdd1', belly: '#eef4ee', fin: '#8fa9b3', note: 'Small, quick and always in company.', where: 'Anywhere near the surface' },
  roach:   { name: 'Rosy Roach', len: 31, speed: 75, shy: 105, x: [100, 4500], d: [60, 360], n: 8, school: 2, body: '#c98a7c', belly: '#f3d9c6', fin: '#d4553f', note: 'Blushes when somebody looks at it.', where: 'Home Pool to Lily Pond' },
  perch:   { name: 'Striped Perch', len: 36, speed: 85, shy: 120, x: [1400, 4600], d: [50, 380], n: 8, school: 2, body: '#8a9a4e', belly: '#e6dfae', fin: '#d9743a', stripes: '#4c5a30', note: 'Wears its best stripes every day.', where: 'Reed Shallows and Lily Pond' },
  trout:   { name: 'Speckled Trout', len: 45, speed: 105, shy: 150, x: [200, 16000], d: [80, 480], n: 14, school: 1, body: '#8d8a6a', belly: '#f0dcae', fin: '#b98a55', spots: '#7b3b2c', note: 'Likes a good current and a cool morning.', where: 'Most of the river' },
  eel:     { name: 'Ribbon Eel', len: 66, speed: 75, shy: 120, x: [1480, 2960], d: [90, 210], n: 3, school: 1, when: 'night', body: '#57604a', belly: '#c9c28c', fin: '#7a835c', eel: true, note: 'Only comes out when the reeds are dark.', where: 'Reed Shallows, at night' },
  carp:    { name: 'Old Carp', len: 56, speed: 55, shy: 120, x: [2980, 4400], d: [150, 400], n: 4, school: 1, body: '#a5783f', belly: '#ecd09a', fin: '#7d5527', scales: '#8a612f', note: 'Has been here longer than the lilies.', where: 'Lily Pond' },
  pike:    { name: 'Long Pike', len: 76, speed: 120, shy: 180, x: [4350, 7700], d: [120, 620], n: 4, school: 1, body: '#6d7d4b', belly: '#e3dfb6', fin: '#94703c', spots: '#b9c07d', long: true, note: 'Pretends to be a stick. Nobody is fooled.', where: 'The Deep and Beaver Bend' },
  catfish: { name: 'Whisker Catfish', len: 68, speed: 55, shy: 100, x: [4750, 6250], d: [640, 1080], n: 4, school: 1, body: '#5d5666', belly: '#c5b5b0', fin: '#474050', whiskers: true, note: 'You have whiskers in common.', where: 'At the bottom of The Deep' },
  glimmer: { name: 'Glimmerfin', len: 28, speed: 80, shy: 100, x: [4800, 6150], d: [520, 1040], n: 8, school: 3, body: '#3f6f8f', belly: '#a8f0e0', fin: '#7be0d8', glow: '#7ff0e0', note: 'Carries its own little light.', where: 'Far down in The Deep' },
  moon:    { name: 'Moon Bream', len: 42, speed: 85, shy: 130, x: [2980, 6600], d: [60, 420], n: 5, school: 2, when: 'night', body: '#c9d2f0', belly: '#ffffff', fin: '#9aa8e0', glow: '#cdd8ff', note: 'Looks like something the moon dropped.', where: 'Lily Pond and The Deep, at night' },
  salmon:  { name: 'Leaping Salmon', len: 60, speed: 125, shy: 155, x: [7350, 8980], d: [60, 430], n: 5, school: 1, body: '#c77d6d', belly: '#f3e2cc', fin: '#8f5a5a', spots: '#6d4a4a', leaps: true, note: 'Jumps for joy, mostly.', where: 'Near Singing Falls' },
  koi:     { name: 'Golden Koi', len: 54, speed: 135, shy: 210, x: [8050, 8980], d: [120, 480], n: 1, school: 1, rare: true, body: '#f0a63c', belly: '#fff0cf', fin: '#fbd27a', patches: '#e2603a', glow: '#ffd27a', note: 'They say it grants cozy wishes.', where: 'Singing Falls, if you are lucky' },
  glass:   { name: 'Glass Tetra', len: 26, speed: 80, shy: 95, x: [9110, 10390], d: [40, 320], n: 8, school: 4, body: '#9fb2ea', belly: '#eef6ff', fin: '#b79af0', glow: '#b9a8ff', note: 'You can almost see what it is thinking.', where: 'Behind the Singing Falls' },
  petal:   { name: 'Petal Goby', len: 34, speed: 75, shy: 110, x: [10480, 12400], d: [40, 250], n: 8, school: 2, body: '#e79db3', belly: '#fff0ee', fin: '#c9607f', spots: '#fbe3e6', note: 'Often mistaken for a blossom. Enjoys it.', where: 'Under the cherry trees' },
  sturgeon:{ name: 'Grand Sturgeon', len: 98, speed: 70, shy: 130, x: [12480, 14380], d: [300, 900], n: 3, school: 1, body: '#6f7f86', belly: '#dcd8c6', fin: '#55646c', spots: '#b5c0bd', long: true, whiskers: true, note: 'Remembers when the garden had a roof.', where: 'Deep in the Sunken Garden' },
  puffer:  { name: 'Round Puffer', len: 38, speed: 50, shy: 100, x: [16200, 17740], d: [70, 420], n: 5, school: 1, body: '#e0b75a', belly: '#fff6dc', fin: '#c98a3a', spots: '#9a6a34', round: true, note: 'Not cross. Just round.', where: 'Lantern Bay' },
  sail:    { name: 'Little Sailfish', len: 74, speed: 135, shy: 165, x: [16250, 17700], d: [60, 420], n: 3, school: 1, body: '#4f86b5', belly: '#e9f1ee', fin: '#33608f', stripes: '#3c6d9b', long: true, sail: true, leaps: true, note: 'Raises the sail when it feels like showing off.', where: 'Lantern Bay' },
  wrasse:  { name: 'Kelp Wrasse', len: 44, speed: 80, shy: 120, x: [18760, 20980], d: [80, 560], n: 8, school: 2, body: '#8f9a3f', belly: '#efe0a0', fin: '#c2703a', stripes: '#5f6c2c', note: 'Plays hide and seek in the kelp. Always hides.', where: 'Kelp Forest' },
  horse:   { name: 'Button Seahorse', len: 34, speed: 28, shy: 70, x: [18900, 23300], d: [90, 420], n: 7, school: 1, horse: true, body: '#f0b24f', belly: '#ffe8b8', fin: '#d98032', note: 'Bows politely before swimming off.', where: 'Kelp Forest and Coral Reef' },
  clown:   { name: 'Jester Clownfish', len: 28, speed: 85, shy: 90, x: [21050, 23500], d: [60, 280], n: 12, school: 3, body: '#f08a3c', belly: '#ffd9ae', fin: '#d9622c', stripes: '#fffaf0', note: 'Knows one joke. It is about an anemone.', where: 'Coral Reef' },
  ice:     { name: 'Frost Cod', len: 52, speed: 85, shy: 130, x: [23700, 25950], d: [80, 560], n: 6, school: 2, body: '#9cc3d9', belly: '#f6fcff', fin: '#6f9fbe', spots: '#e6f5fb', note: 'Has never once been warm. Recommends it.', where: 'Frost Bay' },
  ray:     { name: 'Starlight Ray', len: 72, speed: 70, shy: 120, x: [26150, 27950], d: [260, 1150], n: 4, school: 1, ray: true, body: '#4a5596', belly: '#c9d4ff', fin: '#39427c', spots: '#ffe9a0', glow: '#a9b8ff', note: 'Wears the night sky, even by day.', where: 'Starry Deep' },
  lantern: { name: 'Lanternfish', len: 30, speed: 80, shy: 95, x: [29500, 40300], d: [1200, 3200], n: 26, school: 4, body: '#4b5fa8', belly: '#b9d6ff', fin: '#35468a', spots: '#a8fff0', glow: '#9ff0e0', note: 'Never loses its way home. Keeps losing its keys.', where: 'Midnight Trench and Otterlantis' },
  blob:    { name: 'Sleepy Blobfish', len: 46, speed: 24, shy: 60, x: [29900, 40300], d: [1750, 3420], n: 10, school: 1, blob: true, body: '#e6a9b8', belly: '#f6d3da', fin: '#cf8a9f', note: 'Not sad. That is just the face.', where: 'Midnight Trench and Otterlantis' },
  gulper:  { name: 'Velvet Gulper', len: 84, speed: 70, shy: 125, x: [29700, 31500], d: [1300, 2700], n: 3, school: 1, body: '#51407c', belly: '#a58fd0', fin: '#ff9fd6', eel: true, glow: '#ff9fd6', note: 'Mostly mouth, and very good at yawning.', where: 'Midnight Trench' },
  coela:   { name: 'Grandfather Coelacanth', len: 96, speed: 62, shy: 130, x: [31800, 35400], d: [2300, 2960], n: 2, school: 1, body: '#47699c', belly: '#a9c3dd', fin: '#34507c', spots: '#dfeaf5', note: 'Remembers Otterlantis when it was still dry.', where: 'Otterlantis' },
  ribbon:  { name: 'Ribbon Angelfish', len: 42, speed: 66, shy: 110, x: [36100, 40300], d: [2350, 3400], n: 9, school: 3, ribbon: true, body: '#f2c7dc', belly: '#fff6ee', fin: '#8f7fe0', stripes: '#c65f93', glow: '#ffd6ea', note: 'Takes one dancing lesson a day. Also gives one.', where: 'Pearl Quarter and Coral Palace' },
  dragon:  { name: 'Pearl Seadragon', len: 40, speed: 34, shy: 85, x: [37300, 40300], d: [2500, 3420], n: 6, school: 1, horse: true, frills: true, body: '#7fb8c9', belly: '#f4ecff', fin: '#e0a2c8', glow: '#d6f2ff', note: 'Thirty-one frills. Nilo has counted.', where: 'Around the Coral Palace' },
  tench:   { name: 'Pond Tench', len: 46, speed: 48, shy: 90, x: [7910, 8860], d: [80, 430], n: 5, school: 2, need: 'dam', body: '#7c8442', belly: '#ecd08a', fin: '#545e30', scales: '#656d34', note: 'Likes it quiet. Moved in the same afternoon.', where: 'The pond behind a certain dam' },
  // The warm side of the mountain
  rainbow: { name: 'Rainbow Parrotfish', len: 48, speed: 72, shy: 110, x: [41900, 46200], d: [60, 460], n: 9, school: 2, body: '#35b6b0', belly: '#ffd08a', fin: '#ef6fae', scales: '#2a8f9c', note: 'Eats coral, makes sand. The whole beach was its idea.', where: 'Turtle Strait and Sunny Lagoon' },
  tang:    { name: 'Lemon Tang', len: 30, speed: 80, shy: 90, x: [43950, 46200], d: [40, 230], n: 15, school: 5, body: '#f7d53f', belly: '#fff3a8', fin: '#eeb01f', note: 'Tastes nothing like lemon. Do not ask how it knows.', where: 'Sunny Lagoon' },
  flying:  { name: 'Silver Flyingfish', len: 40, speed: 130, shy: 140, x: [49500, 50900], d: [30, 220], n: 7, school: 2, leaps: true, long: true, body: '#5f93d6', belly: '#f2f8ff', fin: '#a9d4f5', note: 'Technically it glides. It would like you not to mention that.', where: 'Sunset Waves' },
  dorado:  { name: 'Sunset Dorado', len: 88, speed: 118, shy: 160, x: [49900, 50900], d: [140, 720], n: 2, school: 1, body: '#e9b83c', belly: '#9fe6b4', fin: '#2f8fcb', spots: '#2f8fcb', long: true, note: 'Wears every colour of the evening at once.', where: 'Out past the Sunset Waves' },
  cutlass: { name: 'Silver Cutlassfish', len: 92, speed: 88, shy: 130, x: [51100, 54300], d: [120, 780], n: 5, school: 1, eel: true, body: '#b9c8d6', belly: '#f4fbff', fin: '#8fa6ba', note: 'Pirates keep trying to wear it on a belt.', where: 'Pirate Cove' },
  // One for each season
  dace:    { name: 'Primrose Dace', len: 33, speed: 88, shy: 110, x: [200, 16000], d: [30, 260], n: 9, school: 3, season: 0, body: '#e9cf6a', belly: '#fff8d8', fin: '#f0a7ba', spots: '#fff6df', note: 'Turns up with the first flowers and leaves with the last.', where: 'All along the river, in spring' },
  sunfish: { name: 'Little Sunfish', len: 40, speed: 62, shy: 105, x: [200, 16000], d: [24, 220], n: 7, school: 2, season: 1, round: true, body: '#f2a23c', belly: '#ffe9a8', fin: '#e2725b', spots: '#fff0b8', note: 'Stays close to the surface to keep its tan.', where: 'All along the river, in summer' },
  maple:   { name: 'Maple Char', len: 50, speed: 98, shy: 130, x: [200, 16000], d: [60, 420], n: 7, school: 2, season: 2, body: '#b8482f', belly: '#f6c98a', fin: '#e8963a', spots: '#ffd98a', note: 'Looks like a leaf until it looks at you.', where: 'All along the river, in autumn' },
  smelt:   { name: 'Icicle Smelt', len: 29, speed: 92, shy: 95, x: [200, 16000], d: [24, 300], n: 12, school: 4, season: 3, body: '#a9d8ee', belly: '#ffffff', fin: '#7fb4dd', glow: '#d6f2ff', note: 'Tinkles very softly when it swims.', where: 'All along the river, in winter' },
  // These swim in the sky, between sky[0] and sky[1]
  puffling:{ name: 'Cloud Puffling', len: 40, speed: 42, shy: 80, x: [4000, 8900], sky: [-2620, -1990], n: 10, school: 2, round: true, body: '#dfe8f8', belly: '#ffffff', fin: '#b4c6e8', note: 'Nine parts air, one part surprise.', where: 'Cloud Meadow' },
  kite:    { name: 'Kite Ray', len: 70, speed: 85, shy: 120, x: [3900, 9000], sky: [-3150, -2250], n: 4, school: 1, ray: true, body: '#e2725b', belly: '#fff0cf', fin: '#b9523f', spots: '#f7d98c', note: 'Nobody is holding the string. Somebody checked.', where: 'High above the Cloud Meadow' },
  comet:   { name: 'Comet Carp', len: 54, speed: 120, shy: 130, x: [3900, 9000], sky: [-3200, -2350], n: 2, school: 1, when: 'night', comet: true, body: '#f6cf6a', belly: '#fffbe6', fin: '#ffe9a8', spots: '#ffffff', glow: '#ffe9a8', note: 'Make a wish first, then catch it.', where: 'High above the Cloud Meadow, at night' },
};
const FISH_IDS = Object.keys(SPECIES);
const fishes = [];
let koiTimer = 40;

const roofAt = x => (underMount(x) ? cavernCeil(x) + 60 : 0); // the highest a fish may swim
function spawnFish(id, offscreen = true) {
  const s = SPECIES[id]; if (s.sky) return spawnSky(id);
  for (let tries = 0; tries < 24; tries++) {
    const x = rand(s.x[0], s.x[1]), g = groundY(x);
    if (g < s.d[0] + 30) continue;
    if (offscreen && Math.abs(x - G.cam.x) < G.view.w / 2 + 120) continue;
    const y = rand(Math.max(s.d[0], roofAt(x)), Math.min(s.d[1], g - 24));
    for (let i = 0; i < s.school; i++) {
      fishes.push({ sp: id, x: x + rand(-40, 40), y: clamp(y + rand(-24, 24), 20, g - 18), vx: rand(-30, 30), vy: 0, face: pick([-1, 1]), ph: rand(TAU), size: rand(0.82, 1.22), wt: 0, tx: x, ty: y, flee: 0, stam: 1.2, tired: 0, tilt: 0, air: false });
    }
    return true;
  }
  return false;
}
function fillRiver(offscreen) {
  for (const id of FISH_IDS) {
    const s = SPECIES[id];
    if (s.rare || (s.need && !S.flags[s.need]) || (s.season !== undefined && s.season !== seasonNow())) continue;
    if (s.when === 'night' && sky.night < 0.6) continue;
    let guard = 0;
    while (fishes.filter(f => f.sp === id).length < s.n && guard++ < 10) if (!spawnFish(id, offscreen)) break;
  }
}

function updateFish(dt) {
  G.spawnT = (G.spawnT || 0) - dt;
  if (G.spawnT < 0) { G.spawnT = 4; fillRiver(true); }
  koiTimer -= dt;
  if (koiTimer < 0 && !fishes.some(f => f.sp === 'koi')) { spawnFish('koi', true); koiTimer = 150; }

  const oSpeed = hypot(otter.vx, otter.vy), inWater = otter.mode === 'swim';
  for (let i = fishes.length - 1; i >= 0; i--) {
    const f = fishes[i], s = SPECIES[f.sp];
    const far = Math.abs(f.x - G.cam.x) > 1500;
    if (s.when === 'night' && sky.night < 0.3 && Math.abs(f.x - G.cam.x) > G.view.w / 2 + 100) { fishes.splice(i, 1); continue; }
    if (s.season !== undefined && s.season !== seasonNow() && Math.abs(f.x - G.cam.x) > G.view.w / 2 + 100) { fishes.splice(i, 1); continue; }
    if (s.sky) { updateSkyFish(f, s, dt); continue; }
    if (far && Math.random() > 0.25) { f.x += f.vx * dt; f.x = clamp(f.x, s.x[0], s.x[1]); continue; }
    f.ph += dt * (6 + hypot(f.vx, f.vy) * 0.06);

    if (f.air) {
      f.vy += 620 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.tilt = Math.atan2(f.vy, Math.abs(f.vx));
      if (f.y > surfaceY(f.x) + 6 && f.vy > 0) { f.air = false; splash(f.x, 0.35); f.vy *= 0.3; }
      continue;
    }
    f.wt -= dt;
    if (f.wt < 0) {
      f.wt = rand(1.4, 4.2);
      f.tx = clamp(f.x + rand(-260, 260), s.x[0], s.x[1]);
      const g = groundY(f.tx);
      const top = Math.max(s.d[0], roofAt(f.tx)); f.ty = rand(top, Math.max(top + 5, Math.min(s.d[1], g - 22)));
      if (s.leaps && Math.random() < 0.4 && f.flee <= 0) { f.air = true; f.y = surfaceY(f.x); f.vy = -rand(260, 390); f.vx = f.face * rand(80, 150); splash(f.x, 0.3); continue; }
    }
    const dx = f.tx - f.x, dy = f.ty - f.y, dl = hypot(dx, dy) || 1;
    let sp = s.speed * (dl < 30 ? 0.15 : 0.55), ax = dx / dl, ay = dy / dl;

    const ox = f.x - otter.mx, oy = f.y - otter.my, od = hypot(ox, oy) || 1;
    // Swim gently and they hardly notice you.
    const notice = s.shy * (S.perks.quiet ? 0.72 : 1) * (0.35 + 0.65 * clamp(oSpeed / 240, 0, 1));
    if (f.tired > 0) f.tired -= dt;
    const pal = inWater && od < 900 && buffed('sesame') && s.len < 64;
    if (pal) { // sesame crumbs make friends
      f.slot = f.slot ?? rand(TAU); f.flee = 0; const a = f.slot + G.t * 0.8, px = otter.x + Math.cos(a) * 105 - f.x, py = otter.y + 14 + Math.sin(a) * 62 - f.y, pl = hypot(px, py) || 1; ax = px / pl; ay = py / pl; sp = Math.min(330, 20 + pl * 2.4);
    } else if (inWater && od < notice && f.tired <= 0 && f.flee <= 0) f.flee = rand(0.6, 1.1);
    if (f.flee > 0) {
      f.flee -= dt; f.stam -= dt;
      ax = ox / od; ay = (oy / od) * 0.6; sp = Math.min(330, s.speed * 2.5);
      if (f.stam < 0) { f.flee = 0; f.tired = 2.4; f.stam = 1.2; }
    } else if (f.tired > 0) sp *= 0.7;
    if (f.dizzy > 0) { f.dizzy -= dt; f.flee = 0; f.tired = 0.4; sp *= 0.12; }

    f.vx = damp(f.vx, ax * sp, f.flee > 0 ? 7 : 1.8, dt);
    f.vy = damp(f.vy, ay * sp, f.flee > 0 ? 7 : 1.8, dt);
    const nx = f.x + f.vx * dt;
    if (nx < s.x[0] || nx > s.x[1] || groundY(nx) < 45 || roofAt(nx) - 24 > f.y) { f.vx *= -0.6; f.wt = 0; } else f.x = nx;
    f.y += f.vy * dt;
    const g = groundY(f.x) - 14;
    f.y = clamp(f.y, Math.max(16, roofAt(f.x) - 20), Math.max(17, g));
    if (Math.abs(f.vx) > 6) f.face = f.vx > 0 ? 1 : -1;
    f.tilt = damp(f.tilt, clamp(f.vy / 160, -0.5, 0.5), 5, dt);
  }
}

function drawFish(c, id, size, ph, glowOk = true) {
  // Drawn facing right, centred on 0,0
  const s = SPECIES[id], L = s.len * size, w = Math.sin(ph) * 0.16;
  if (s.eel) {
    for (const [col, lw, off] of [[s.body, 9 * size, 0], [s.belly, 3 * size, 2.2 * size]]) {
      c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath();
      for (let i = 0; i <= 10; i++) { const u = i / 10, x = L / 2 - u * L, y = Math.sin(ph * 0.8 - u * 5) * 6 * size * (0.3 + u) + off; i ? c.lineTo(x, y) : c.moveTo(x, y); }
      c.stroke();
    }
    const hy = Math.sin(ph * 0.8) * 1.8 * size;
    fillEll(c, L / 2 - 1, hy, 7 * size, 5 * size, s.body); fillEll(c, L / 2 + 2, hy - 1.6, 1.5, 1.5, '#1d1a18');
    return;
  }
  if (s.ribbon) { // tall fins, long ribbons
    c.save(); c.scale(size, size); c.lineCap = 'round'; for (const [d, y] of [[-1, -15], [1, 15]]) { c.strokeStyle = s.fin; c.lineWidth = 3; c.beginPath(); c.moveTo(-2, y); c.bezierCurveTo(-14, y + d * 15, -24, y + d * 9 + Math.sin(ph * 0.5) * 5, -42, y + d * 14 + Math.sin(ph * 0.5 + 1) * 7); c.stroke(); c.fillStyle = s.fin; c.beginPath(); c.moveTo(12, d * 8); c.quadraticCurveTo(-2, d * 30, -17, d * 28); c.quadraticCurveTo(-9, d * 14, -12, d * 5); c.fill(); }
    c.save(); c.translate(-14, 0); c.rotate(Math.sin(ph) * 0.25); c.fillStyle = s.fin; c.beginPath(); c.moveTo(3, 0); c.lineTo(-13, -10); c.quadraticCurveTo(-8, 0, -13, 10); c.fill(); c.restore(); c.fillStyle = s.body; c.beginPath(); c.moveTo(21, 1); c.quadraticCurveTo(6, -19, -15, -3); c.lineTo(-15, 3); c.quadraticCurveTo(6, 19, 21, 1); c.fill(); fillEll(c, 6, 5, 9, 4, s.belly); for (const x of [-6, 4]) { c.strokeStyle = s.stripes; c.lineWidth = 3; c.beginPath(); c.moveTo(x, -7); c.quadraticCurveTo(x - 3, 0, x, 7); c.stroke(); } fillEll(c, 12.5, -1.6, 2.3, 2.5, '#231d1a'); fillEll(c, 13.2, -2.4, 0.8, 0.8, '#fff'); c.restore(); return;
  }
  if (s.horse) { // upright, with a curly tail
    c.save(); c.translate(0, Math.sin(ph * 0.3) * 2); c.scale(size, size); c.lineCap = 'round'; if (s.frills) for (const [x, y, a, l] of [[-6, -6, -2.5, 15], [-8, 3, 2.9, 18], [-4, 11, 2.3, 14], [1, 19, 1.5, 11], [0, -19, -2, 13], [7, 4, 0.5, 10]]) { const q = a + Math.sin(ph * 0.4 + x) * 0.16, ex = x + Math.cos(q) * l, ey = y + Math.sin(q) * l; line(c, x, y, ex, ey, s.fin, 2); fillEll(c, ex, ey, 5.4, 3.4, s.fin, q); fillEll(c, (x + ex) / 2, (y + ey) / 2 - 2, 3.4, 2.2, s.fin, q + 0.6); } c.strokeStyle = s.body; c.lineWidth = 6; c.beginPath(); c.moveTo(-1, 6); c.quadraticCurveTo(-7, 17, 1, 19); c.arc(1, 15, 4, 1.57, -1.9, true); c.stroke(); fillEll(c, 0, 1, 8, 11, s.body); fillEll(c, 2.5, 2, 4.6, 8, s.belly);
    c.strokeStyle = s.fin; c.lineWidth = 1.4; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-1, -4 + i * 4); c.lineTo(6.4, -3 + i * 4); c.stroke(); } c.save(); c.translate(-7, 1); c.rotate(Math.sin(ph) * 0.4); fillEll(c, -4, 0, 5.5, 4, s.fin); c.restore();
    c.strokeStyle = s.body; c.lineWidth = 7; c.beginPath(); c.moveTo(0, -6); c.lineTo(2, -13); c.stroke(); fillEll(c, 4, -15, 6.6, 5.6, s.body); line(c, 9, -14, 16, -12, s.body, 4.6); for (const k of [-1, 2, 5]) line(c, k, -19, k - 1, -23, s.fin, 2); fillEll(c, 5.5, -16, 2, 2.2, '#231d1a'); fillEll(c, 6.2, -16.8, 0.7, 0.7, '#fff'); fillEll(c, 3, -12.6, 1.8, 1.1, 'rgba(226,100,90,.5)'); c.restore(); return;
  }
  if (s.blob) { // all nose and worry
    const w = Math.sin(ph * 0.5) * 1.2; c.scale(size, size); c.save(); c.translate(-20, 0); c.rotate(Math.sin(ph * 0.6) * 0.25); fillEll(c, -6, 0, 10, 8, s.fin); c.restore(); c.fillStyle = s.body; blob(c, [[-22, 4], [-16, -13], [4, -19 + w], [21, -11], [24, 6], [12, 16 - w], [-10, 14]]); c.fill(); fillEll(c, 2, 9, 15, 6, s.belly); fillEll(c, -6, 8 + w, 8, 5, s.fin, 0.5);
    fillEll(c, 19, 1, 6.4, 7.6, s.belly); for (const x of [8, 22]) { fillEll(c, x, -8, 3.6, 3.8, '#fffaf0'); fillEll(c, x + 0.7, -7.4, 2, 2.3, '#231d1a'); } c.strokeStyle = '#a8607a'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.arc(15, 16, 7, Math.PI + 0.5, -0.5); c.stroke(); return;
  }
  if (s.ray) {
    const f = Math.sin(ph * 0.55) * L * 0.13; line(c, -L * 0.3, 0, -L * 0.85, Math.sin(ph * 0.4) * 4, s.fin, 3); c.fillStyle = s.body; c.beginPath(); c.moveTo(L * 0.42, 0); c.quadraticCurveTo(L * 0.2, -L * 0.15, -L * 0.08, -L * 0.36 - f); c.quadraticCurveTo(-L * 0.1, -L * 0.1, -L * 0.36, 0); c.quadraticCurveTo(-L * 0.1, L * 0.1, -L * 0.08, L * 0.28 + f); c.quadraticCurveTo(L * 0.2, L * 0.15, L * 0.42, 0); c.fill();
    fillEll(c, L * 0.12, L * 0.05, L * 0.2, L * 0.06, s.belly); for (let i = 0; i < 8; i++) fillEll(c, L * (0.16 - hash(i) * 0.36), -L * (0.03 + hash(i + 9) * 0.12), 1.7, 1.7, s.spots); for (const k of [-1, 1]) line(c, L * 0.38, k * L * 0.04, L * 0.5, k * L * 0.07, s.fin, 4); fillEll(c, L * 0.29, -L * 0.04, 3, 3, '#fffaf0'); fillEll(c, L * 0.3, -L * 0.04, 1.9, 1.9, '#231d1a'); return;
  }
  const H = L * (s.round ? 0.4 : s.long ? 0.15 : 0.24);
  if (s.round) for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; line(c, Math.cos(a) * L * 0.3, Math.sin(a) * H * 0.8, Math.cos(a) * L * 0.46, Math.sin(a) * H * 1.06, s.fin, 1.4); }
  if (s.sail) { c.fillStyle = s.fin; c.beginPath(); c.moveTo(L * 0.22, -H * 0.6); c.quadraticCurveTo(L * 0.12, -H * 3.1, -L * 0.06, -H * 2.6); c.quadraticCurveTo(-L * 0.2, -H * 2.2, -L * 0.28, -H * 0.5); c.fill(); line(c, L * 0.48, 0, L * 0.66, -H * 0.1, s.body, 2.4); }
  // Tail
  c.save(); c.translate(-L * 0.36, 0); c.rotate(w * 2.2); c.fillStyle = s.fin;
  c.beginPath(); c.moveTo(3, 0); c.quadraticCurveTo(-L * 0.1, -H * 0.4, -L * 0.2, -H * 1.0); c.quadraticCurveTo(-L * 0.13, 0, -L * 0.2, H * 1.0); c.quadraticCurveTo(-L * 0.1, H * 0.4, 3, 0); c.fill(); c.restore();
  // Back and belly fins
  c.fillStyle = s.fin;
  const fx = s.long ? -L * 0.22 : L * 0.06;
  c.beginPath(); c.moveTo(fx + L * 0.1, -H * 0.75); c.quadraticCurveTo(fx - L * 0.04, -H * 1.75, fx - L * 0.14, -H * 1.25); c.lineTo(fx - L * 0.13, -H * 0.6); c.fill();
  c.beginPath(); c.moveTo(fx, H * 0.7); c.quadraticCurveTo(fx - L * 0.06, H * 1.45, fx - L * 0.14, H * 1.2); c.lineTo(fx - L * 0.1, H * 0.5); c.fill();
  const body = () => { c.beginPath(); c.moveTo(L * 0.5, H * 0.05); c.bezierCurveTo(L * 0.34, -H * 1.15, -L * 0.1, -H * 1.2, -L * 0.4, -H * 0.16); c.lineTo(-L * 0.4, H * 0.16); c.bezierCurveTo(-L * 0.1, H * 1.15, L * 0.34, H * 1.1, L * 0.5, H * 0.05); };
  c.fillStyle = s.body; body(); c.fill();
  c.save(); body(); c.clip();
  fillEll(c, L * 0.08, H * 0.95, L * 0.5, H * 0.75, s.belly);
  if (s.stripes) { c.fillStyle = s.stripes; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(L * (0.2 - i * 0.14), -H * 0.55, L * 0.028, H * 0.75, 0.12, 0, TAU); c.fill(); } }
  if (s.spots) for (let i = 0; i < 9; i++) fillEll(c, L * (0.25 - hash(i) * 0.6), -H * (0.1 + hash(i + 20) * 0.65), L * 0.018, L * 0.018, s.spots);
  if (s.patches) { fillEll(c, L * 0.22, -H * 0.5, L * 0.12, H * 0.5, s.patches); fillEll(c, -L * 0.14, -H * 0.35, L * 0.11, H * 0.55, s.patches); }
  if (s.scales) { c.strokeStyle = s.scales; c.lineWidth = 1; for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) { c.beginPath(); c.arc(L * (0.14 - i * 0.1), -H * (0.12 + j * 0.45), L * 0.045, -1.2, 1.2); c.stroke(); } }
  c.restore();
  // Side fin, eye, smile
  c.save(); c.translate(L * 0.14, H * 0.28); c.rotate(0.5 + Math.sin(ph * 0.7) * 0.25); fillEll(c, -L * 0.05, 0, L * 0.075, H * 0.22, s.fin); c.restore();
  const ex = L * (s.long ? 0.37 : 0.33), er = Math.max(1.7, H * 0.2);
  fillEll(c, ex, -H * 0.22, er * 1.35, er * 1.35, '#fffaf0'); fillEll(c, ex + er * 0.2, -H * 0.22, er * 0.85, er * 0.85, '#231d1a');
  fillEll(c, ex + er * 0.45, -H * 0.36, er * 0.28, er * 0.28, '#fff');
  if (s.whiskers) { c.strokeStyle = s.fin; c.lineWidth = 1.6; for (const k of [0.7, 1.5]) { c.beginPath(); c.moveTo(L * 0.46, H * 0.2); c.quadraticCurveTo(L * 0.56, H * k, L * 0.46 + Math.sin(ph * 0.4) * 3, H * (k + 0.9)); c.stroke(); } }
  if (s.glow && glowOk) { c.globalAlpha = 0.5; fillEll(c, 0, 0, L * 0.06, L * 0.06, s.glow); c.globalAlpha = 1; }
}

// ---- Ducklings
const DUCK_HOMES = [[1290, 'near the Home Pool'], [2480, 'in the Reed Shallows'], [3250, 'between the lilies'], [6500, 'past The Deep']];
const NEST_X = 3985;
const ducklings = DUCK_HOMES.map((h, i) => ({ i, x: h[0], y: 0, hx: h[0], state: 'lost', face: 1, ph: i * 1.3, peep: rand(3) }));
function scatterDucklings(ids) {
  ducklings.forEach((d, i) => {
    if (ids.includes(i)) { d.state = 'lost'; d.x = d.hx = DUCK_HOMES[i][0]; } else { d.state = 'home'; d.x = NEST_X - 40 + i * 28; }
  });
}
function updateDucklings(dt) {
  const trail = ducklings.filter(d => d.state === 'follow');
  for (const d of ducklings) {
    if (d.state === 'home') {
      d.x = NEST_X - 62 + d.i * 34 + Math.sin(G.t * 0.6 + d.ph) * 9; d.face = Math.cos(G.t * 0.6 + d.ph) > 0 ? 1 : -1; d.y = groundY(d.x); continue;
    }
    if (d.state === 'lost') {
      d.x = d.hx + Math.sin(G.t * 0.35 + d.ph) * 34; d.face = Math.cos(G.t * 0.35 + d.ph) > 0 ? 1 : -1;
      if (S.met.mabel && hypot(otter.x - d.x, otter.y) < 75) { d.state = 'follow'; sound.play('peep'); burst('heart', d.x, d.y - 24, 4, 40, 1.2, 7, '#e88d8d'); floatText(d.x, -40, 'A duckling follows you!'); bus.emit('ducklingFound'); }
    } else {
      const k = trail.indexOf(d), dir = otter.face || 1;
      const tx = Math.max(60, otter.x - dir * (52 + k * 30)), dx = tx - d.x;
      d.x += clamp(dx * 2.2, -330, 330) * dt; if (Math.abs(dx) > 4) d.face = Math.sign(dx);
      if (Math.abs(d.x - NEST_X) < 130) { d.state = 'home'; sound.play('peep'); sound.play('pickup'); burst('heart', d.x, d.y - 24, 6, 50, 1.3, 7, '#e88d8d'); floatText(d.x, d.y - 50, 'Safe at home'); bus.emit('duckling'); }
    }
    const g = groundY(d.x);
    d.y = damSolid() && Math.abs(d.x - DAM.x) < 84 ? DAM.top : g < 4 ? g : surfaceY(d.x) + 2;
    d.peep -= dt;
    if (d.peep < 0) { d.peep = rand(3, 7); if (Math.abs(d.x - otter.x) < 500) sound.play('peep'); }
  }
}
function drawDuckling(c, d) {
  const bob = Math.sin(G.t * 5 + d.ph) * 1.2;
  c.save(); c.translate(d.x, d.y + bob - 5); c.scale(d.face, 1);
  fillEll(c, 0, 0, 11, 7.5, '#f3cf5b'); fillEll(c, -10, -3, 4, 3, '#e9bf47', 0.5); fillEll(c, 8, -10, 6.5, 6.2, '#f6d76c');
  c.fillStyle = '#e58a3a'; c.beginPath(); c.moveTo(13.5, -11); c.lineTo(19, -9); c.lineTo(13.5, -7.6); c.fill();
  fillEll(c, 10, -11.4, 1.2, 1.2, '#2a211c'); fillEll(c, -2, 0, 6, 3.8, '#e4b840', 0.15);
  c.restore();
}

// ---- Neighbours
const FRIENDS = {
  hector: { name: 'Hector', kind: 'Heron', x: 2205, y: -34, r: 110, pitch: 0.8, col: '#7d97ab' },
  pip: { name: 'Pip', kind: 'Frog', x: PIP_PAD, y: -8, r: 95, pitch: 1.5, col: '#82a95a' },
  mabel: { name: 'Mabel', kind: 'Duck', x: NEST_X + 20, y: 0, r: 110, pitch: 1.15, col: '#b98a5e' },
  tobias: { name: 'Tobias', kind: 'Turtle', x: 4590, y: -26, r: 120, pitch: 0.55, col: '#6f8f5f' },
  bruno: { name: 'Bruno', kind: 'Beaver', x: 7150, y: 0, r: 110, pitch: 0.7, col: '#8d5d3b' },
  luma: { name: 'Luma', kind: 'Bat', x: 9780, y: -138, r: 130, pitch: 1.7, col: '#7a6a9c' },
  hazel: { name: 'Hazel', kind: 'Hedgehog', x: 10975, y: 0, r: 110, pitch: 1.25, col: '#a97c5a' },
  millie: { name: 'Millie', kind: 'Mouse', x: 15010, y: 0, r: 110, pitch: 1.6, col: '#a9a3a0' },
  clement: { name: 'Clement', kind: 'Crab', x: 18040, y: 0, r: 110, pitch: 0.9, col: '#d9694e' },
  nori: { name: 'Nori', kind: 'Sea otter', x: 19950, y: 0, r: 130, pitch: 1.3, col: '#8f7358' },
  ollie: { name: 'Ollie', kind: 'Octopus', x: 22190, y: 0, r: 120, pitch: 0.85, col: '#e0795f' },
  percy: { name: 'Percy', kind: 'Penguin', x: 24710, y: 0, r: 110, pitch: 1.1, col: '#3d4f6e' },
  wilma: { name: 'Wilma', kind: 'Whale', x: 27150, y: 0, r: 290, pitch: 0.38, col: '#5b7fa6' },
  greta: { name: 'Greta', kind: 'Anglerfish', x: 31960, y: 2900, r: 175, pitch: 0.7, col: '#8a6fa8' },
};
for (const id of ['mabel', 'bruno', 'hector', 'hazel', 'millie', 'clement', 'ollie', 'percy']) FRIENDS[id].y = groundY(FRIENDS[id].x);
FRIENDS.greta.y = groundY(FRIENDS.greta.x) - 150;
const PARTY_SPOTS = { hector: -705, pip: -560, mabel: -470, tobias: -935, bruno: -1050, luma: -640, hazel: -1130, millie: -1200, clement: -1270, nori: -1430, ollie: -1520, percy: -1600 };
const atParty = id => G.party && S.met[id] && PARTY_SPOTS[id] !== undefined; // Wilma does not fit through the door, and Greta prefers the dark
function friendPos(id) {
  const f = FRIENDS[id], w = where[id]; if (id === 'juni') return { x: juni.x, y: juni.y };
  if (atParty(id)) return { x: PARTY_SPOTS[id], y: HUBERT.floor - (id === 'luma' ? 130 : 0) };
  if (w) return { x: w.walk > 0 ? lerp(w.x, -395, w.walk) : w.x, y: w.y }; // out for a visit or a festival
  if (strolls[id]) return strollPos(id); // on the way to a cuddle
  return { x: f.x, y: id === 'pip' ? f.y + surfaceY(f.x) * 0.6 : f.y };
}

function drawFriend(c, id) {
  const p = friendPos(id), t = G.t, face = otter.x < p.x && id !== 'rudolph' ? -1 : 1, talk = G.talking === id ? Math.sin(t * 18) : 0;
  const dozing = asleep(id), blink = dozing || Math.sin(t * 0.9 + p.x) > 0.985; if (dozing && Math.random() < 0.012) part('zzz', p.x + face * 14, p.y - ({ hector: 118, bruno: 74, pip: 40, luma: 0, nori: 12 }[id] ?? 54), 8, -20, 2.6, 12, '#fff6df');
  const eye = (x, y, r = 2) => (blink ? line(c, x - r, y, x + r, y, '#2a211c', 1.5) : (fillEll(c, x, y, r, r, '#2a211c'), fillEll(c, x + r * 0.35, y - r * 0.4, r * 0.35, r * 0.35, '#fff')));
  c.save(); c.translate(p.x, p.y); if (atParty(id) || (atFest(id) && id !== 'nori' && id !== 'luma')) c.translate(0, -Math.abs(Math.sin(t * 4 + p.x)) * 6);
  if (id !== 'wilma') c.scale(face, 1); c.lineCap = 'round';
  if (id === 'osen') drawOsen(c, t, talk, eye); else if (id === 'tusk') drawTusk(c, t, talk, eye, dozing); else if (FRIENDS[id].isle) drawIsleFriend(c, id, t, talk, eye, dozing); else if (FRIENDS[id].dutch) drawDutchFriend(c, id, t, talk, eye, dozing); else if (FRIENDS[id].ita) drawItaFriend(c, id, t, talk, eye, dozing); else if (FRIENDS[id].ibiza) drawIbizaFriend(c, id, t, talk, eye, dozing); else if (FRIENDS[id].pole) drawPoleFriend(c, id, t, talk, eye); else if (FRIENDS[id].cats) drawCatFriend(c, id, t, talk); else if (FRIENDS[id].birds) drawBirdFriend(c, id, t, talk); else if (FRIENDS[id].x > MERX) drawMerFriend(c, id, t, talk, blink); else if (id === 'hector') {
    const b = Math.sin(t * 1.2) * 1.5;
    line(c, -3, -44, -5, 0, '#b79a63', 3); line(c, 7, -44, 9, 0, '#b79a63', 3); line(c, 9, 0, 17, 0, '#b79a63', 3); line(c, -5, 0, 4, 0, '#b79a63', 3);
    c.fillStyle = '#7d97ab'; blob(c, [[-34, -44], [-22, -66 + b], [6, -74 + b], [22, -62 + b], [14, -44 + b], [-10, -40 + b]]); c.fill();
    c.fillStyle = '#5c7589'; blob(c, [[-38, -42], [-18, -62 + b], [8, -62 + b], [2, -48 + b], [-16, -44 + b]]); c.fill();
    c.strokeStyle = '#dfe7ea'; c.lineWidth = 9; c.beginPath(); c.moveTo(14, -64 + b); c.bezierCurveTo(34, -78, 4, -96, 19, -112 + b); c.stroke();
    fillEll(c, 21, -114 + b, 10, 8, '#e9eff0');
    c.strokeStyle = '#34495a'; c.lineWidth = 3; c.beginPath(); c.moveTo(22, -120 + b); c.quadraticCurveTo(6, -124 + b, -6, -114 + b); c.stroke();
    c.fillStyle = '#e0a04a'; c.beginPath(); c.moveTo(29, -117 + b); c.lineTo(58, -110 + b + talk * 2); c.lineTo(29, -110 + b); c.fill();
    eye(24, -115 + b);
    c.strokeStyle = '#c9664f'; c.lineWidth = 5; c.beginPath(); c.moveTo(6, -93 + b); c.lineTo(20, -90 + b); c.stroke();
  } else if (id === 'pip') {
    const b = Math.sin(t * 2) * 1.4;
    fillEll(c, -14, -8, 12, 8, '#6b9148'); fillEll(c, 15, -8, 12, 8, '#6b9148');
    fillEll(c, 0, -15, 20, 15 + b, '#82a95a'); fillEll(c, 2, -10, 14, 10 + b, '#d7e0a4');
    fillEll(c, 0, -28 - b, 18, 11, '#8cb462'); fillEll(c, -9, -38 - b, 6.5, 6.5, '#8cb462'); fillEll(c, 10, -38 - b, 6.5, 6.5, '#8cb462');
    fillEll(c, -9, -39 - b, 4.3, 4.3, '#fffbe9'); fillEll(c, 10, -39 - b, 4.3, 4.3, '#fffbe9'); eye(-8, -39 - b, 2.3); eye(11, -39 - b, 2.3);
    c.strokeStyle = '#4d6b34'; c.lineWidth = 1.8; c.beginPath(); c.arc(1, -30 - b, 9, 0.25, Math.PI - 0.25); c.stroke();
    if (talk > 0) fillEll(c, 1, -23 - b, 4, 3, '#b9574e');
    fillEll(c, -13, -28 - b, 2.8, 1.8, '#e69a86'); fillEll(c, 15, -28 - b, 2.8, 1.8, '#e69a86');
    fillEll(c, -16, 0, 8, 3, '#6b9148'); fillEll(c, 17, 0, 8, 3, '#6b9148');
  } else if (id === 'mabel') {
    c.fillStyle = '#a98a5b'; blob(c, [[-40, 2], [-36, -11], [0, -8], [36, -11], [40, 2], [0, 7]]); c.fill();
    for (let i = 0; i < 9; i++) line(c, -34 + i * 8, -6 + (i % 3), -24 + i * 8, -1, i % 2 ? '#8d7043' : '#c7a870', 2);
    const b = Math.sin(t * 1.6) * 1.2;
    c.fillStyle = '#b98a5e'; blob(c, [[-38, -24 + b], [-22, -14], [14, -10], [27, -22 + b], [10, -36 + b], [-18, -34 + b]]); c.fill();
    fillEll(c, -6, -23 + b, 17, 9, '#97693f', -0.1); line(c, -14, -20 + b, 3, -19 + b, '#5f7fa6', 4);
    fillEll(c, 18, -39 + b, 8, 13, '#b98a5e', 0.3); fillEll(c, 21, -52 + b, 12, 11, '#a5764b');
    c.fillStyle = '#e0a04a'; c.beginPath(); c.ellipse(34, -49 + b + talk, 9, 3.6, 0.1, 0, TAU); c.fill(); eye(24, -55 + b, 2.2);
    c.fillStyle = '#e9dcc0'; c.beginPath(); c.moveTo(11, -60 + b); c.quadraticCurveTo(20, -72 + b, 30, -60 + b); c.fill(); fillEll(c, 20, -60.5 + b, 13, 2.6, '#d9c49c');
  } else if (id === 'tobias') {
    const b = Math.sin(t * 0.8) * 1.5;
    fillEll(c, -24, -5, 10, 6, '#8a9b68'); fillEll(c, 22, -5, 10, 6, '#8a9b68');
    c.fillStyle = '#8fa16c'; blob(c, [[26, -18], [42, -28 + b], [54, -38 + b], [60, -28 + b], [48, -16 + b], [28, -8]]); c.fill();
    fillEll(c, 54, -34 + b, 12, 10, '#97aa74');
    c.fillStyle = '#5f7a4c'; c.beginPath(); c.moveTo(-40, -8); c.bezierCurveTo(-38, -58, 34, -60, 38, -8); c.closePath(); c.fill();
    c.strokeStyle = '#4a6139'; c.lineWidth = 2.5; for (const x of [-18, 0, 18]) { c.beginPath(); c.moveTo(x, -10); c.quadraticCurveTo(x * 0.9, -34, x * 0.5, -44); c.stroke(); }
    rrect(c, -43, -12, 85, 8, 4); c.fillStyle = '#b5a468'; c.fill();
    eye(58, -37 + b, 2); c.strokeStyle = '#5b6b40'; c.lineWidth = 1.8; c.beginPath(); c.arc(60, -31 + b, 5, 0.3, 2.2); c.stroke();
    c.strokeStyle = '#3d3a33'; c.lineWidth = 1.3; ell(c, 58, -37 + b, 4.8, 4.8); c.stroke();
    fillEll(c, -10, -47, 12, 4, '#7fa35b'); fillEll(c, -15, -50, 4, 4, '#f0d7dd');
  } else if (id === 'bruno') {
    const b = Math.sin(t * 1.4) * 1.4;
    c.save(); c.translate(-24, -8); c.rotate(-0.35 + Math.sin(t * 1.4) * 0.08); fillEll(c, -18, 0, 22, 9, '#5a3d2a'); c.strokeStyle = '#74543c'; c.lineWidth = 1.2; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-34 + i * 9, -6); c.lineTo(-28 + i * 9, 6); c.stroke(); } c.restore();
    fillEll(c, -8, -3, 12, 5, '#5a3d2a'); fillEll(c, 13, -3, 12, 5, '#5a3d2a');
    fillEll(c, 0, -28, 25, 28 + b, '#8d5d3b'); fillEll(c, 5, -23, 16, 20 + b, '#c99c6d');
    fillEll(c, 2, -60 + b, 20, 17, '#8d5d3b'); fillEll(c, -11, -74 + b, 5, 5, '#744a2e'); fillEll(c, 14, -74 + b, 5, 5, '#744a2e');
    fillEll(c, 10, -54 + b, 12, 8.5, '#c99c6d'); fillEll(c, 15, -60 + b, 4.5, 3.2, '#32241d');
    c.fillStyle = '#fff8e6'; rrect(c, 9, -48 + b, 4.4, 6 + Math.max(0, talk) * 2, 1); c.fill(); rrect(c, 14, -48 + b, 4.4, 6 + Math.max(0, talk) * 2, 1); c.fill();
    eye(6, -64 + b, 2.3); line(c, 18, -30, 26, -18 + b, '#744a2e', 8); line(c, -14, -32, -18, -18 + b, '#744a2e', 8);
    c.fillStyle = '#d9a441'; c.beginPath(); c.moveTo(-17, -72 + b); c.quadraticCurveTo(2, -92 + b, 21, -72 + b); c.fill(); line(c, -20, -71 + b, 26, -71 + b, '#b98530', 4);
  } else if (['nori', 'ollie', 'percy', 'wilma'].includes(id)) drawSeaFriend(c, id, p, t, talk, eye);
  else if (id === 'rocco') drawRocco(c, t, talk, eye);
  else if (id === 'greta') drawGreta(c, p, t, talk, eye);
  else if (id === 'wolke') drawSheep(c, 0, 0, 1.12, 1, 0, talk, blink);
  else if (id === 'edda') drawEdda(c, t, talk, eye);
  else drawNewFriend(c, id, p, t, talk, eye);
  c.restore();
}
