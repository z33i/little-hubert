'use strict';
// Draws one frame. World space is used for everything except the sky, hills and screen overlays.

const cv = document.getElementById('game');
const ctx = cv.getContext('2d', { alpha: false });
const lightCv = document.createElement('canvas'), lctx = lightCv.getContext('2d');
const LSCALE = 0.25;

// Soft round light used for every glow
function glowSprite(hex) {
  const s = document.createElement('canvas'); s.width = s.height = 128;
  const c = s.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, css(hex, 1)); g.addColorStop(0.35, css(hex, 0.5)); g.addColorStop(1, css(hex, 0));
  c.fillStyle = g; c.fillRect(0, 0, 128, 128); return s;
}
const glowCache = {};
const glow = hex => glowCache[hex] || (glowCache[hex] = glowSprite(hex));

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, G.maxDpr);
  G.dpr = dpr; G.sw = innerWidth; G.sh = innerHeight;
  cv.width = Math.round(G.sw * dpr); cv.height = Math.round(G.sh * dpr);
  lightCv.width = Math.ceil(G.sw * LSCALE); lightCv.height = Math.ceil(G.sh * LSCALE);
}

function updateCamera(dt, snap) {
  const cam = G.cam, inside = otter.x < -60 && !spy.on;
  G.inside = snap ? +inside : damp(G.inside, inside ? 1 : 0, 3.2, dt);
  const cave = inGrotto(otter.x) && otter.y > -400; G.grot = snap ? +cave : damp(G.grot, cave ? 1 : 0, 3.2, dt);
  const wide = flying() || ship.on; G.high = snap ? +wide : damp(G.high, wide ? 1 : 0, 1.5, dt);
  const viewH = lerp(700, 500, smooth(0, 1, G.inside)) + 200 * smooth(0, 1, G.high);
  G.scale = G.sh / viewH; G.view.h = viewH; G.view.w = G.sw / G.scale;
  let tx, ty;
  if (inside) {
    tx = clamp(otter.x + otter.vx * 0.25, hubertLeft() - 60 + G.view.w / 2, -90);
    if (hubertLeft() - 60 + G.view.w / 2 > -90) tx = (hubertLeft() - 40) / 2 - 20;
    ty = -142;
  } else {
    tx = Math.min(otter.x + otter.vx * 0.42, (underMount(otter.x) ? CAVERN.b : WORLD_R) + 60 - G.view.w / 2);
    tx = Math.max(tx, -140 + G.view.w / 2 - 260);
    const sea = Math.min(groundY(clamp(otter.x, 0, WORLD_R)) + 130, 1e5);
    ty = Math.min(otter.y - 46 + otter.vy * 0.12, Math.max(sea - viewH / 2, -60));
    ty = Math.min(ty, Math.max(otter.y + 40, -60));
    if (flying()) { tx = clamp(B.x + B.vx * 0.55, -400 + G.view.w / 2, WORLD_R - G.view.w / 2); ty = B.y - 130 + B.vy * 0.25; }
  }
  if (inHome2()) { const half = G.view.w / 2; tx = half > 920 ? H2.x : clamp(otter.x + otter.vx * 0.25, H2.x - 940 + half, H2.x + 940 - half); ty = H2.floor - 190; } // inside the shell house
  if (G.look && !inside && !flying()) { tx = G.look.x; ty = G.look.y; } // a moment to admire the dam
  if (launching()) { tx = ship.x + 70; ty = -110; } // watch her slide down the beach
  if (spy.on) { tx = spy.x; ty = spy.y; } // looking through a telescope
  if (snap) { cam.x = tx; cam.y = ty; } else { cam.x = damp(cam.x, tx, 3.4, dt); cam.y = damp(cam.y, ty, 3.6, dt); }
}

function hillLine(x, seed, amp) { return (Math.sin(x * 0.0021 + seed) * 0.6 + Math.sin(x * 0.0053 + seed * 2.3) * 0.3 + Math.sin(x * 0.0113 + seed * 4.1) * 0.12) * amp; }

function drawSky(c) {
  const { w, h } = G.view, L = G.cam.x - w / 2, T = G.cam.y - h / 2;
  const lift = Math.max(0, -G.cam.y - 160), hor = -lift * 0.85; // the horizon sits on the water line, and rises a little with the balloon
  const g = c.createLinearGradient(0, Math.min(T, hor - 420), 0, hor);
  g.addColorStop(0, css(sky.top)); g.addColorStop(1, css(sky.hor));
  c.fillStyle = g; c.fillRect(L, T, w, h);
  if (T > 10) return;
  c.save(); c.translate(0, -lift); // sun, moon and stars stay far away, however high you fly
  drawConstellation(c, L, w);
  if (sky.night > 0.1) {
    for (let i = 0; i < 90; i++) {
      const x = L + ((hash(i) * 1.4 * w - G.cam.x * 0.02) % w + w) % w, y = -120 - hash(i + 200) * 520;
      fillEll(c, x, y, 1 + hash(i + 50), 1 + hash(i + 50), css('#fffbe6', sky.night * (0.45 + 0.45 * Math.sin(G.t * 1.5 + i))));
    }
  }
  // Sun and moon travel along an arc
  const arc = (p, r, col, halo) => {
    if (p < 0 || p > 1) return;
    const x = L + w * (0.08 + 0.84 * p), y = -70 - Math.sin(p * Math.PI) * 290;
    c.globalAlpha = 0.5; c.drawImage(glow(halo), x - r * 4, y - r * 4, r * 8, r * 8); c.globalAlpha = 1;
    fillEll(c, x, y, r, r, col);
    if (col === '#f6f1dc') { fillEll(c, x - 8, y - 5, 6, 5, '#e2dcc4'); fillEll(c, x + 9, y + 8, 4, 4, '#e2dcc4'); }
  };
  arc((S.time - 0.24) / 0.55, 27, mix('#fff3c9', '#ffb46b', smooth(0.62, 0.78, S.time)), '#ffe3a1');
  const mp = ((S.time + 0.18) % 1) / 0.44;
  arc(mp, 23, '#f6f1dc', '#cfd8ff');
  G.moon = mp <= 1 ? [L + w * (0.08 + 0.84 * mp), -70 - Math.sin(mp * Math.PI) * 290 - lift] : null;
  // Clouds
  for (let i = 0; i < 8; i++) {
    const span = w + 700, x = L - 350 + (((hash(i + 3) * span + G.t * (4 + i) - G.cam.x * 0.06) % span) + span) % span, y = -270 - hash(i + 60) * 260, s = 0.7 + hash(i + 9) * 0.8;
    c.fillStyle = css(mixArr(sky.hor, '#ffffff', 0.55 * (1 - sky.night)), 0.5 + G.rain * 0.2);
    c.beginPath(); for (const [ox, oy, r] of [[-58, 6, 24], [-26, -8, 34], [14, -14, 38], [48, 2, 28], [76, 10, 18]]) { c.moveTo(x + (ox + r) * s, y + oy * s); c.ellipse(x + ox * s, y + oy * s, r * s, r * 0.72 * s, 0, 0, TAU); } c.fill();
  }
  c.restore();
  // Hills, which sink away towards the sea
  const bay = smooth(15700, 17100, G.cam.x), pink = smooth(10200, 10900, G.cam.x) * smooth(12700, 12000, G.cam.x);
  const hills = (par, base, amp, seed, col, trees) => {
    const off = G.cam.x * par; base *= 1 - bay * 0.8; amp *= 1 - bay * 0.9;
    c.fillStyle = css(col); c.beginPath(); c.moveTo(L - 10, 8);
    for (let x = -10; x <= w + 24; x += 18) c.lineTo(L + x, -base - hillLine(x + off, seed, amp));
    c.lineTo(L + w + 24, 8); c.fill();
    if (!trees || bay > 0.95) return;
    const step = trees.step, i0 = Math.floor(off / step) - 2, i1 = Math.ceil((off + w) / step) + 2;
    c.beginPath();
    for (let i = i0; i <= i1; i++) {
      const wx = i * step + hash(i + seed * 100) * step * 0.8, x = L + wx - off, y = -base - hillLine(wx, seed, amp) + 6, s = trees.s * (0.7 + hash(i * 3 + seed) * 0.7) * (1 - bay);
      if (hash(i * 7 + seed) > 0.55) { c.moveTo(x - 17 * s, y); c.lineTo(x, y - 76 * s); c.lineTo(x + 17 * s, y); } else { c.moveTo(x + 24 * s, y - 34 * s); c.ellipse(x, y - 34 * s, 24 * s, 30 * s, 0, 0, TAU); c.rect(x - 3 * s, y - 12 * s, 6 * s, 14 * s); }
    }
    c.fill();
  };
  hills(0.08, 120, 110, 1.3, sky.hf);
  hills(0.18, 62, 70, 4.2, sky.hm, { step: 58, s: 0.55 });
  hills(0.36, 24, 30, 7.7, mixArr(sky.tn, mixArr('#e3a3b4', sky.tn, sky.night * 0.75), pink * 0.75), { step: 84, s: 1 });
  drawSeaSky(c, L, w); drawIsleSky(c, L, w); drawDutchSky(c, L, w);
  // Meadow strip on the far bank
  c.fillStyle = css(mixArr(mixArr(sky.tn, '#8fae5c', 0.22 * (1 - sky.night)), mixArr(sky.wt, sky.hor, 0.25), bay)); c.beginPath(); c.moveTo(L, 8);
  for (let x = -10; x <= w + 24; x += 24) c.lineTo(L + x, -11 - hillLine(x + G.cam.x * 0.6, 2.2, 12 * (1 - bay))); c.lineTo(L + w, 8); c.fill();
}

function drawWaterBack(c) {
  const { w, h } = G.view, L = G.cam.x - w / 2, T = G.cam.y - h / 2, B = T + h;
  if (B < -10) return;
  const g = c.createLinearGradient(0, 0, 0, 900);
  g.addColorStop(0, css(sky.wt)); g.addColorStop(0.45, mix(sky.wt, sky.wd, 0.62)); g.addColorStop(1, css(sky.wd));
  c.fillStyle = g; c.beginPath(); c.moveTo(L, B);
  for (let x = L; x <= L + w + 20; x += 18) c.lineTo(x, surfaceY(x));
  c.lineTo(L + w + 20, B); c.fill();
  // Distant shapes under water give a sense of space
  for (const [par, base, amp, seed, a] of [[0.35, 300, 130, 3.1, 0.2], [0.6, 400, 150, 8.4, 0.3]]) {
    c.fillStyle = css(sky.wd, a); c.beginPath(); c.moveTo(L, B);
    for (let x = 0; x <= w + 24; x += 24) c.lineTo(L + x, Math.max(26, base + groundY(clamp(G.cam.x, 0, WORLD_R)) * 0.35 - hillLine(x + G.cam.x * par, seed, amp) * 1.4));
    c.lineTo(L + w + 24, B); c.fill();
  }
  // Light shafts
  const day = (1 - sky.night) * (1 - G.rain * 0.7);
  c.save(); c.globalCompositeOperation = 'lighter';
  const i0 = Math.floor(L / 190) - 1, i1 = Math.ceil((L + w) / 190) + 1, depth = 560;
  const lg = c.createLinearGradient(0, 0, 0, depth); lg.addColorStop(0, 'rgba(255,248,214,1)'); lg.addColorStop(1, 'rgba(255,248,214,0)'); c.fillStyle = lg;
  for (let i = i0; i <= i1; i++) {
    const x = i * 190 + hash(i) * 120 + Math.sin(G.t * 0.3 + i) * 26, wd = 30 + hash(i + 7) * 50;
    c.globalAlpha = (0.04 + 0.06 * (0.5 + 0.5 * Math.sin(G.t * 0.7 + i * 2.1))) * (day + sky.night * 0.25);
    c.beginPath(); c.moveTo(x, 2); c.lineTo(x + wd, 2); c.lineTo(x + wd * 2 - 170, depth); c.lineTo(x - 210, depth); c.fill();
  }
  c.restore();
}

const PLANTS = (() => {
  const out = [];
  for (let i = 0; i < 598; i++) {
    const x = 60 + i * 47 + hash(i) * 34, g = groundY(x);
    if (g < 55 || (x > 8850 && x < 9110) || (x > 17800 && x < 18640) || (x > 23650 && x < 26000) || x > 28250 || (x > 22680 && x < 22840)) continue;
    const r = hash(i + 33);
    out.push({ x, g, kind: r < 0.62 ? 'weed' : r < 0.85 ? 'rock' : 'fan', h: Math.min(g * 0.62, 50 + hash(i + 71) * 130), k: i });
  }
  return out;
})();

function drawPlants(c, L, R) {
  for (const p of PLANTS) {
    if (p.x < L - 60 || p.x > R + 60) continue;
    const deep = clamp(p.g / 900, 0, 1);
    if (p.kind === 'rock') {
      const s = 0.7 + hash(p.k + 5) * 0.9; fillEll(c, p.x, p.g + 3, 38 * s, 22 * s, mix('#8b8b7f', '#3d4b5a', deep)); fillEll(c, p.x - 6 * s, p.g - 4 * s, 25 * s, 11 * s, mix('#a6a592', '#4c5c6b', deep)); fillEll(c, p.x + 5 * s, p.g - 13 * s, 16 * s, 4 * s, mix('#7f9c62', '#48685f', deep));
      continue;
    }
    c.lineCap = 'round';
    for (let j = 0; j < 4; j++) {
      const bx = p.x + (j - 1.5) * 9, h = p.h * (0.6 + hash(p.k * 5 + j) * 0.5), sw = Math.sin(G.t * 0.9 + p.x * 0.02 + j) * 13;
      c.strokeStyle = p.kind === 'fan' ? mix(j % 2 ? '#c27f76' : '#a9606a', '#5a4468', deep) : mix(j % 2 ? '#6f9a52' : '#527f4d', '#2b5458', deep);
      c.lineWidth = p.kind === 'fan' ? 5 : 7 - j * 0.7; c.beginPath(); c.moveTo(bx, p.g + 4);
      c.bezierCurveTo(bx - 8, p.g - h * 0.35, bx + sw, p.g - h * 0.6, bx + sw * 1.5 + (p.kind === 'fan' ? (j - 1.5) * 10 : 0), p.g - h); c.stroke();
    }
  }
}

const bare = x => (x > 8900 && x < 10410) || (x > 17840 && x < 28470) || isleSand(x) || (x > 56560 && x < 57060) || x > 64600; // rock and sand grow no grass
function drawGround(c, L, R, B) {
  const a = Math.max(0, L - 20), b = Math.min(LAND_END - 10, R + 20);
  if (b <= a) return;
  const path = off => { c.beginPath(); c.moveTo(a, B + 20); for (let x = a; x <= b + 10; x += 10) c.lineTo(x, groundY(x) + off + (off ? Math.sin(x * 0.02 + off) * off * 0.16 : 0)); c.lineTo(b + 10, B + 20); c.closePath(); };
  const g = c.createLinearGradient(0, -40, 0, 1120);
  const warm = sunnyHere(); g.addColorStop(0, mix('#b08a5c', '#ecd49c', warm)); g.addColorStop(0.12, mix('#d3b57f', '#f3e2b2', warm)); g.addColorStop(0.45, mix('#a3916f', '#c9b98e', warm)); g.addColorStop(1, '#4b5866');
  c.fillStyle = g; path(0); c.fill();
  c.fillStyle = 'rgba(88,60,42,.22)'; path(26); c.fill(); path(74); c.fill(); path(150); c.fill();
  for (let i = Math.floor(a / 42); i < b / 42; i++) { // stones in the soil
    const x = i * 42 + hash(i) * 30, y = groundY(x) + 22 + hash(i + 90) * 130; fillEll(c, x, y, 4 + hash(i + 4) * 9, 3 + hash(i + 8) * 5, 'rgba(255,240,210,.16)', hash(i) * 2);
  }
  // Grass where the ground rises above the water
  c.strokeStyle = mix(warm > 0.5 ? '#79b84e' : leafy.grass, '#2f4a4a', sky.night * 0.5); c.lineWidth = 13; c.lineCap = 'round'; c.lineJoin = 'round';
  let on = false; c.beginPath();
  for (let x = a; x <= b; x += 10) { const y = groundY(x); if (y < -9 && !bare(x)) { on ? c.lineTo(x, y + 4) : c.moveTo(x, y + 4); on = true; } else on = false; }
  c.stroke();
  c.lineWidth = 2.4; c.strokeStyle = mix(warm > 0.5 ? '#9bd062' : leafy.blade, '#3d5c52', sky.night * 0.5); c.beginPath();
  for (let x = Math.floor(a / 9) * 9; x <= b; x += 9) { const y = groundY(x); if (y < -10 && !bare(x)) { const s = Math.sin(G.t * 1.4 + x * 0.05) * 2.5; c.moveTo(x, y); c.quadraticCurveTo(x, y - 7, x + s + (hash(x) - 0.5) * 7, y - 8 - hash(x + 1) * 9); } }
  c.stroke();
}

function drawIslandTrees(c, L, R) {
  for (const [x, s, k] of TREES) {
    if (x < L - 140 || x > R + 140) continue;
    const y = groundY(x), sw = Math.sin(G.t * 0.6 + k) * 3, n = sky.night * 0.5;
    c.save(); c.translate(x, y + 3); c.scale(s, s);
    c.fillStyle = mix('#7a5338', '#2d2c40', n); c.beginPath(); c.moveTo(-11, 2); c.quadraticCurveTo(-5, -50, -7 + sw * 0.3, -100); c.lineTo(7 + sw * 0.3, -100); c.quadraticCurveTo(6, -50, 13, 2); c.fill();
    const col = leafy.trees[k === 10 ? 2 : k % 2];
    [[-30, -112, 40], [30, -118, 42], [0, -150, 46]].forEach(([bx, by, r], i) => fillEll(c, bx + sw, by, r, r * 0.86, mix(col[0], '#25405a', n)));
    [[-34, -122, 25], [24, -130, 27], [-2, -164, 30]].forEach(([bx, by, r]) => fillEll(c, bx + sw, by, r, r * 0.8, mix(col[1], '#2c4c64', n)));
    fillEll(c, -8 + sw, -174, 15, 10, mix(col[2], '#35586d', n)); c.restore();
  }
}

function drawPlatform(c, p) {
  if (p.sky || ['dam', 'garden', 'market', 'raft', 'drum', 'farm', 'dutch', 'jetty'].includes(p.type) || String(p.id).startsWith('own')) return;
  const y = platY(p, p.x), n = sky.night * 0.4;
  c.save(); c.translate(p.x, y);
  if (p.type === 'log') {
    rrect(c, -p.w / 2, 0, p.w, 30, 14); c.fillStyle = mix('#8a5f3f', '#2c3048', n); c.fill(); rrect(c, -p.w / 2 + 6, 1, p.w - 14, 9, 5); c.fillStyle = mix('#a5764e', '#3c4159', n); c.fill();
    fillEll(c, p.w / 2 - 8, 15, 9, 14, mix('#d3a877', '#565a70', n)); c.strokeStyle = mix('#a5764e', '#3c4159', n); c.lineWidth = 1.6; ell(c, p.w / 2 - 8, 15, 5, 8); c.stroke(); fillEll(c, -p.w * 0.22, 2, 30, 5, mix(leafy.grass, '#2f4a4a', n));
  } else if (p.type === 'pad') {
    const w = p.w / 2; fillEll(c, 0, 5, w, 8, mix('#4f7f45', '#223e4a', n)); c.fillStyle = mix('#7fb05c', '#325a56', n); c.beginPath(); c.ellipse(0, 2, w, 7, 0, 0.12, TAU - 0.22); c.lineTo(0, 2); c.fill();
    c.strokeStyle = mix('#a3cc7a', '#47706a', n); c.lineWidth = 1.2; for (const a of [-2.6, -1.6, -0.7, 2.4, 1.4]) { c.beginPath(); c.moveTo(0, 2); c.lineTo(Math.cos(a) * w * 0.8, 2 + Math.sin(a) * 5); c.stroke(); }
  } else if (p.type === 'sheet') drawSheet(c, p); else if (p.type === 'pillar') drawPillarTop(c, p);
  else if (p.type === 'boat') drawBoat(c, p);
  else if (p.type === 'ice') drawIce(c, p);
  else if (p.type === 'rock') {
    const g = groundY(p.x), h = Math.min(g - p.y + 10, 1200), w = p.w / 2, tall = g > 250 ? 1 : 0;
    c.fillStyle = mix('#8f887c', '#2e3752', n); blob(c, [[-w - 6, 12], [-w + 4, -1], [0, -3], [w - 4, -1], [w + 6, 12], [w + 12 + tall * 6, h * 0.5], [w + 24 + tall * 22, h], [-w - 24 - tall * 22, h], [-w - 12 - tall * 6, h * 0.5]]); c.fill();
    c.save(); c.clip(); fillEll(c, w * 0.75, h * 0.5, w * 0.75, h * 0.62, 'rgba(40,40,56,.16)');
    for (let i = 0; i < h / 34; i++) fillEll(c, (hash(i + p.x) - 0.5) * p.w * 1.1, 34 + i * 34, 14 + hash(i + 3 + p.x) * 24, 7 + hash(i + 7) * 9, i % 3 === 0 ? 'rgba(110,145,84,.5)' : i % 3 === 1 ? 'rgba(255,245,220,.13)' : 'rgba(40,40,56,.14)', (hash(i) - 0.5) * 0.5);
    c.restore();
    c.fillStyle = mix('#aaa294', '#424c68', n); blob(c, [[-w, 8], [-w + 8, 0], [0, -2], [w - 8, 0], [w, 8], [0, 14]]); c.fill(); fillEll(c, -w * 0.3, 3, w * 0.5, 5, mix(leafy.grass, '#2f4a4a', n));
  } else {
    rrect(c, -p.w / 2, 0, p.w, 9, 4); c.fillStyle = mix('#a4754a', '#383c55', n); c.fill(); const h = groundY(p.x) - p.y; line(c, -p.w / 2 + 9, 8, -p.w / 2 + 9, h + 4, mix(WOODD, '#2a2d44', n), 7); line(c, p.w / 2 - 9, 8, p.w / 2 - 9, h + 4, mix(WOODD, '#2a2d44', n), 7);
  }
  c.restore();
}
function drawSlide(c) {
  c.lineCap = 'round'; c.lineJoin = 'round'; const n = sky.night * 0.4;
  for (const x of [6920, 6840]) line(c, x, slideY(x), x, groundY(x), mix(WOODD, '#2a2d44', n), 8);
  for (const [o, col, w] of [[4, WOODD, 14], [0, '#c9965f', 8], [-2, '#9fd8d4', 4]]) { c.strokeStyle = mix(col, '#2a2d44', n); c.lineWidth = w; c.beginPath(); for (let x = SLIDE.x0; x >= SLIDE.x1; x -= 10) x === SLIDE.x0 ? c.moveTo(x, slideY(x) + o) : c.lineTo(x, slideY(x) + o); c.stroke(); }
}

function drawNode(c, n) {
  if (n.season !== undefined && n.season !== seasonNow()) return;
  if (n.t > 0) { if (n.type === 'reed') for (let j = 0; j < 3; j++) line(c, n.x + (j - 1) * 7, n.y + 3, n.x + (j - 1) * 8, n.y - 10, '#7d8f4a', 4); if (n.type !== 'pearl') return; }
  const s = n.pop < 1 ? smooth(0, 1, n.pop) : 1, t = G.t;
  c.save(); c.translate(n.x, n.y); c.scale(s, s);
  if (n.type === 'seaweed' || n.type === 'wasabi') drawHerb(c, n.type, t + n.ph); else if (n.type === 'acorn') icon.acorn(c, 0, -6, 0.62); else if (n.type === 'pebble') { fillEll(c, 0, 0, 10, 7.5, '#b5b0a4'); fillEll(c, 8, 3, 6, 4.5, '#94a3a6'); fillEll(c, -3, -2.6, 3.6, 2, '#e4dfd0'); } else if (n.type === 'shell') icon.shell(c, 0, -3, 0.62); else if (n.type === 'crystal') icon.crystal(c, 0, -5, 0.72);
  else if (n.type === 'wood') { c.rotate(Math.sin(t * 1.2 + n.ph) * 0.12); rrect(c, -21, -5, 42, 10, 5); c.fillStyle = '#9c7350'; c.fill(); rrect(c, -17, -4, 32, 3.4, 2); c.fillStyle = '#bd9168'; c.fill(); line(c, 4, -3, 13, -13, '#9c7350', 4.5); fillEll(c, 14, -14, 4, 2.6, '#86ad5c', -0.6); } else if (n.type === 'reed') {
    const top = -n.y - 62; c.lineCap = 'round';
    for (let j = 0; j < 3; j++) { const x = (j - 1) * 8, sw = Math.sin(t * 1.1 + n.ph + j) * 6, h = top + (j % 2 ? -14 : 8); c.strokeStyle = j % 2 ? '#8aa24f' : '#74913f'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, 3); c.quadraticCurveTo(x, h * 0.5, x + sw, h); c.stroke(); if (j !== 0) { c.save(); c.translate(x + sw, h); c.rotate(sw * 0.02); rrect(c, -4, -20, 8, 23, 4); c.fillStyle = '#7a4f33'; c.fill(); line(c, 0, -20, 0, -28, '#8aa24f', 2); c.restore(); } }
  } else if (n.type === 'flower') { const sw = Math.sin(t * 1.5 + n.ph) * 2, col = ['#f4b9c6', '#fff0cf', '#f5c057', '#c9b1ea'][Math.floor(hash(n.x) * 4)]; line(c, 0, 1, sw, -14, '#6d9248', 2.6); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; fillEll(c, sw + Math.cos(a) * 5, -18 + Math.sin(a) * 5, 4.2, 4.2, col); } fillEll(c, sw, -18, 3.2, 3.2, '#d98e3a'); } else if (n.type === 'pearl') {
    const o = clamOpen(n); c.fillStyle = '#6c6488'; c.beginPath(); c.ellipse(0, 0, 25, 13, 0, 0, Math.PI); c.fill(); if (o > 0.05) { fillEll(c, 0, -1, 22, 5 * o + 1, '#e9c7cf'); if (n.t <= 0) { fillEll(c, 0, -5 * o, 6.5, 6.5, '#fbf4f6'); fillEll(c, -2, -5 * o - 2, 2, 2, '#fff'); } }
    c.save(); c.translate(-23, 0); c.rotate(-o * 0.75); c.fillStyle = '#8379a4'; c.beginPath(); c.ellipse(23, 0, 25, 15, 0, Math.PI, TAU); c.fill(); c.strokeStyle = '#a59bc4'; c.lineWidth = 1.5; for (const k of [-12, 0, 12]) { c.beginPath(); c.moveTo(23 + k * 0.3, -2); c.lineTo(23 + k, -11); c.stroke(); } c.restore();
  }
  c.restore();
}

function drawWreck(c, L, R) {
  if (R < 5300 || L > 5800) return;
  const x = 5540, y = groundY(x);
  c.save(); c.translate(x, y + 10); c.rotate(-0.16);
  c.fillStyle = '#4d4244'; c.beginPath(); c.moveTo(-140, -70); c.quadraticCurveTo(-110, 6, -40, 10); c.lineTo(80, 10); c.quadraticCurveTo(130, -10, 150, -84); c.lineTo(128, -80); c.lineTo(90, -62); c.lineTo(20, -58); c.lineTo(-100, -62); c.fill();
  for (let i = 0; i < 3; i++) { c.strokeStyle = '#6a5a56'; c.lineWidth = 4; c.beginPath(); c.moveTo(-122 + i * 9, -46 + i * 18); c.quadraticCurveTo(10, -34 + i * 16, 134 - i * 12, -54 + i * 18); c.stroke(); }
  line(c, -10, -55, -24, -190, '#5f5050', 9); line(c, -62, -150, 26, -164, '#5f5050', 5); fillEll(c, -60, -62, 24, 6, '#5d7a62'); fillEll(c, 70, -62, 30, 6, '#5d7a62'); c.restore();
  if (!S.flags.musicbox) { const m = MUSICBOX; c.save(); c.translate(m.x, m.y); rrect(c, -15, -8, 30, 20, 3); c.fillStyle = '#9a4a3c'; c.fill(); line(c, -15, 1, 15, 1, '#e8c675', 2); c.restore(); if (Math.random() < 0.03) part('note', m.x, m.y - 14, rand(-10, 10), -20, 2, 10, '#ffe2a0'); }
}

// ---- The cave, drawn as a cutaway in the river bank
function cavityPath(c) {
  const left = hubertLeft();
  c.moveTo(8, HUBERT.tunnelTop); c.lineTo(HUBERT.poolR + 14, HUBERT.tunnelTop); c.quadraticCurveTo(HUBERT.poolR, HUBERT.tunnelTop, HUBERT.poolR + 2, HUBERT.tunnelTop - 18);
  for (let x = -188; x >= left; x -= 8) c.lineTo(x, Math.min(ceilAt(x), HUBERT.floor - 138));
  c.lineTo(left, HUBERT.floor - 12); c.quadraticCurveTo(left, HUBERT.floor, left + 14, HUBERT.floor);
  c.lineTo(HUBERT.poolL - 10, HUBERT.floor); c.quadraticCurveTo(HUBERT.poolL, HUBERT.floor, HUBERT.poolL, HUBERT.floor + 12);
  c.lineTo(HUBERT.poolL, HUBERT.tunnelFloor - 40); c.quadraticCurveTo(HUBERT.poolL, HUBERT.tunnelFloor, HUBERT.poolL + 46, HUBERT.tunnelFloor); c.lineTo(8, HUBERT.tunnelFloor + 6); c.closePath();
}
function drawHubertInside(c, L) {
  if (L > 10) return;
  const left = hubertLeft(), t = G.t;
  c.save(); c.beginPath(); cavityPath(c); c.clip();
  const g = c.createLinearGradient(0, -370, 0, HUBERT.floor); g.addColorStop(0, '#62463a'); g.addColorStop(1, '#966d4e'); c.fillStyle = g; c.fillRect(left - 10, -380, -left + 30, 640);
  for (let i = 0; i < 130; i++) { const x = left + hash(i) * (-190 - left), y = -350 + hash(i + 40) * 320; c.strokeStyle = i % 2 ? 'rgba(40,24,18,.17)' : 'rgba(255,222,176,.07)'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 9 + hash(i + 8) * 13, 3.4, 5.6); c.stroke(); }
  // Roots from the meadow above
  c.lineCap = 'round';
  for (let i = 0; i < Math.floor(-left / 72); i++) { const x = -215 - i * 72 - hash(i) * 30, y = ceilAt(x) - 6, l = 20 + hash(i + 7) * 44, s = Math.sin(t * 0.6 + i) * 3; c.strokeStyle = '#8f6a4c'; c.lineWidth = 5 - hash(i) * 2; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 8, y + l * 0.4, x - 9, y + l * 0.7, x + s, y + l); c.stroke(); }
  c.fillStyle = 'rgba(50,30,22,.35)'; c.fillRect(left, HUBERT.floor - 9, HUBERT.poolL - left, 12);
  // Pool and tunnel water
  const wg = c.createLinearGradient(0, 0, 0, 230); wg.addColorStop(0, css(mixArr('#5fb3ac', sky.wt, 0.4), 0.94)); wg.addColorStop(1, css(mixArr('#1f5563', sky.wd, 0.4), 0.97));
  c.fillStyle = wg; c.beginPath(); c.moveTo(HUBERT.poolL - 4, 250); for (let x = HUBERT.poolL - 4; x <= 12; x += 12) c.lineTo(x, surfaceY(Math.min(-1, x))); c.lineTo(12, 250); c.fill();
  c.globalAlpha = 0.5; c.drawImage(glow('#bff0e0'), -190, 30, 260, 220); c.globalAlpha = 1;
  // Furniture: walls first, then floor
  const near = G.near && G.near.build;
  const order = BUILDS.filter(b => isBuilt(b.id) || (available(b) && G.inside > 0.5)).sort((a, b) => rankOf(a) - rankOf(b));
  for (const b of order) {
    const done = isBuilt(b.id);
    c.save(); c.translate(b.x, HUBERT.floor);
    if (done) b.draw(c, t, S.built[b.id], false);
    else { c.globalAlpha = near === b ? 0.5 + Math.sin(t * 4) * 0.08 : 0.17; b.draw(c, t, 0, true); c.globalAlpha = near === b ? 0.9 : 0.4; c.strokeStyle = '#ffe9b8'; c.lineWidth = 1.6; c.setLineDash([5, 6]); c.beginPath(); c.moveTo(-34, 4); c.lineTo(34, 4); c.stroke(); c.setLineDash([]); }
    c.restore();
  }
  if (G.party) for (let i = 0; i < 26; i++) { const x = left + 40 + i * (-left - 240) / 26, y = ceilAt(x) + 22 + Math.sin(i * 1.3) * 6; c.fillStyle = CONFETTI[i % 5]; c.beginPath(); c.moveTo(x - 10, y); c.lineTo(x + 10, y); c.lineTo(x + Math.sin(t * 2 + i) * 2, y + 18); c.fill(); }
  c.restore();
}
const rankOf = b => (b.wall ? 0 : b.hang ? 1 : b.flat ? 2 : 3);

function drawCliff(c, L, T) {
  if (L > 60) return;
  const n = sky.night * 0.5, left = -3200;
  const face = () => { c.moveTo(left, -430); c.lineTo(-420, -428); c.quadraticCurveTo(-120, -436, -44, -408); c.bezierCurveTo(10, -380, 18, -300, 2, -210); c.bezierCurveTo(-12, -130, 22, -70, 10, 4); c.lineTo(6, HUBERT.tunnelTop); c.lineTo(6, HUBERT.tunnelFloor + 4); c.quadraticCurveTo(0, 420, 40, 1500); c.lineTo(left, 1500); c.closePath(); };
  const g = c.createLinearGradient(0, -430, 0, 420); g.addColorStop(0, mix('#8a6040', '#2d2c44', n)); g.addColorStop(0.5, mix('#74503a', '#26263c', n)); g.addColorStop(1, mix('#54423a', '#1b2034', n));
  c.fillStyle = g; c.beginPath(); face(); cavityPath(c); c.fill('evenodd');
  // Soil details, kept off the cavity by clipping
  c.save(); c.beginPath(); face(); cavityPath(c); c.clip('evenodd');
  for (let i = 0; i < 170; i++) { const x = 10 - hash(i) * 2500, y = -400 + hash(i + 300) * 900; if (x < L - 30) continue; fillEll(c, x, y, 6 + hash(i + 1) * 15, 4 + hash(i + 2) * 8, i % 3 ? 'rgba(255,226,180,.10)' : 'rgba(30,18,16,.16)', hash(i) * 3); }
  c.globalAlpha = smooth(0.15, 0.85, G.inside); c.strokeStyle = 'rgba(40,24,18,.45)'; c.lineWidth = 12; c.beginPath(); cavityPath(c); c.stroke(); c.restore();
  c.globalAlpha = smooth(0.15, 0.85, G.inside); c.strokeStyle = 'rgba(255,214,160,.18)'; c.lineWidth = 3; c.beginPath(); cavityPath(c); c.stroke(); c.globalAlpha = 1;
  // From outside the rooms are hidden behind the bank
  const cover = 1 - smooth(0.15, 0.85, G.inside);
  if (cover > 0.01) {
    // a rounded opening that fades into the dark
    const mouth = () => { c.moveTo(12, 44); c.bezierCurveTo(-50, 30, -128, 70, -132, 140); c.bezierCurveTo(-128, 214, -50, 246, 12, 240); c.closePath(); };
    c.save(); c.globalAlpha = cover; c.fillStyle = g; c.beginPath(); cavityPath(c); mouth(); c.fill('evenodd'); c.strokeStyle = g; c.lineWidth = 3; c.beginPath(); cavityPath(c); c.stroke();
    const dg = c.createRadialGradient(20, 142, 30, 20, 142, 165); dg.addColorStop(0, 'rgba(14,38,44,0)'); dg.addColorStop(0.55, 'rgba(14,34,42,.62)'); dg.addColorStop(1, 'rgba(12,22,30,.96)');
    c.beginPath(); mouth(); c.fillStyle = dg; c.fill(); c.strokeStyle = 'rgba(40,24,18,.5)'; c.lineWidth = 7; c.beginPath(); c.moveTo(12, 44); c.bezierCurveTo(-50, 30, -128, 70, -132, 140); c.bezierCurveTo(-128, 214, -50, 246, 12, 240); c.stroke(); c.restore();
  }
  // Meadow and the old tree on top
  c.strokeStyle = mix(leafy.grass, '#2f4a4a', n); c.lineWidth = 22; c.lineCap = 'round'; c.beginPath(); c.moveTo(left, -432); c.lineTo(-420, -430); c.quadraticCurveTo(-120, -438, -44, -410); c.quadraticCurveTo(-8, -396, 2, -368); c.stroke();
  c.lineWidth = 3; c.strokeStyle = mix(leafy.blade, '#3d5c52', n); c.beginPath(); for (let i = 0; i < 100; i++) { const x = -20 - i * 13; if (x < L - 20) break; const y = x > -120 ? -418 : -438; c.moveTo(x, y); c.quadraticCurveTo(x, y - 9, x + Math.sin(G.t * 1.3 + i) * 3 + 2, y - 11 - hash(i) * 10); } c.stroke();
  c.save(); c.translate(-150, -434); const sw = Math.sin(G.t * 0.5) * 4; c.fillStyle = mix('#6d4a33', '#25243a', n); c.beginPath(); c.moveTo(-44, 8); c.bezierCurveTo(-14, -40, -24, -120, -34, -190); c.lineTo(26, -190); c.bezierCurveTo(20, -120, 20, -40, 60, 10); c.fill();
  for (const [x, y, r, k] of [[-80, -190, 74, 0], [70, -200, 80, 0], [0, -256, 92, 0], [-70, -214, 46, 1], [56, -230, 50, 1], [-10, -290, 54, 1], [-24, -306, 26, 2], [64, -250, 22, 2]]) fillEll(c, x + sw, y, r, r * 0.8, mix(leafy.trees[0][k], '#223a55', n)); c.restore();
  // Roots reaching down the bank point to the front door
  c.lineCap = 'round'; for (const [x, l, w] of [[4, 92, 8], [10, 60, 5], [-4, 120, 6]]) { c.strokeStyle = mix('#8a6346', '#2c2b42', n); c.lineWidth = w; c.beginPath(); c.moveTo(x - 6, -70); c.bezierCurveTo(x + 22, -44, x + 4, -10, x + 14 + Math.sin(G.t + x) * 3, -70 + l); c.stroke(); }
  if (G.inside < 0.5) { const b = Math.sin(G.t * 2.4) * 4, a = (1 - G.inside * 2) * 0.85 * smooth(700, 200, otter.x); c.globalAlpha = a; c.save(); c.translate(64, 138); icon.home(c, 0, b - 4, 0.9); c.restore(); c.globalAlpha = 1; }
}

function drawParticles(c) {
  for (const p of parts) {
    const a = clamp(p.life / p.max, 0, 1);
    switch (p.type) {
      case 'drop': fillEll(c, p.x, p.y, p.size, p.size, css('#e6f7f5', 0.85)); break;
      case 'bubble': c.strokeStyle = css('#e6fbf8', 0.75 * a); c.lineWidth = 1.2; ell(c, p.x, p.y, p.size, p.size); c.stroke(); break;
      case 'spark': c.globalAlpha = a; fillEll(c, p.x, p.y, p.size * a + 0.4, p.size * a + 0.4, p.col); c.globalAlpha = 1; break;
      case 'dust': case 'steam': c.globalAlpha = a * (p.type === 'dust' ? 0.7 : 0.22); { const s = p.size * (1.7 - a * 0.7); fillEll(c, p.x, p.y, s, s, p.col); } c.globalAlpha = 1; break;
      case 'ring': c.strokeStyle = css('#f2fffb', 0.65 * a); c.lineWidth = 2; ell(c, p.x, surfaceY(p.x), p.size * (1.25 - a) + 3, p.size * (1.25 - a) * 0.16 + 1); c.stroke(); break;
      case 'confetti': c.save(); c.globalAlpha = Math.min(1, a * 2); c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = p.col; c.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2 * Math.abs(Math.cos(p.rot * 1.7)) + 1); c.restore(); break;
      case 'heart': c.globalAlpha = Math.min(1, a * 1.8); icon.heart(c, p.x, p.y, p.size / 16, p.col); c.globalAlpha = 1; break;
      case 'note': c.globalAlpha = a; fillEll(c, p.x, p.y, p.size * 0.28, p.size * 0.21, p.col, -0.4); line(c, p.x + p.size * 0.24, p.y, p.x + p.size * 0.24, p.y - p.size * 0.8, p.col, 1.6); line(c, p.x + p.size * 0.24, p.y - p.size * 0.8, p.x + p.size * 0.6, p.y - p.size * 0.55, p.col, 2.4); c.globalAlpha = 1; break;
      case 'snow': c.globalAlpha = Math.min(0.9, (1 - a) * 9) * Math.min(1, a * 4); fillEll(c, p.x, p.y, p.size, p.size, '#ffffff'); c.globalAlpha = 1; break;
      case 'petal': c.globalAlpha = Math.min(1, (1 - a) * 9) * Math.min(1, a * 4) * (1 - sky.night * 0.5); fillEll(c, p.x, p.y, p.size * 1.3, p.size * (0.45 + 0.4 * Math.abs(Math.sin(p.rot * 1.3))), p.col, p.rot); c.globalAlpha = 1; break;
      case 'zzz': c.globalAlpha = a; c.fillStyle = p.col; c.font = `700 ${p.size * (1.8 - a)}px ui-rounded, system-ui`; c.fillText('z', p.x, p.y); c.globalAlpha = 1; break;
    }
  }
}

// Small pictures, shared by the world and the interface. 1 unit = roughly 32 px wide.
const icon = {
  fish(c, x, y, s) { c.save(); c.translate(x, y); drawFish(c, 'trout', 0.68 * s, 0); c.restore(); },
  pebble(c, x, y, s) { fillEll(c, x - 2 * s, y, 11 * s, 8.5 * s, '#a9a59a'); fillEll(c, x + 8 * s, y + 4 * s, 6.5 * s, 5 * s, '#8497a0'); fillEll(c, x - 5 * s, y - 3 * s, 4 * s, 2.3 * s, '#dcd7c8'); },
  wood(c, x, y, s) { c.save(); c.translate(x, y); c.rotate(-0.4); rrect(c, -14 * s, -4.5 * s, 28 * s, 9 * s, 4.5 * s); c.fillStyle = '#93663f'; c.fill(); rrect(c, -11 * s, -3.6 * s, 20 * s, 3 * s, 1.5 * s); c.fillStyle = '#bd9168'; c.fill(); fillEll(c, 12 * s, 0, 2.6 * s, 4 * s, '#d9b283'); c.restore(); },
  reed(c, x, y, s) { for (const [dx, h] of [[-6, 10], [1, 14], [7, 8]]) { line(c, x + dx * s * 0.6, y + 13 * s, x + dx * s, y - h * s, '#74913f', 2.6 * s); } rrect(c, x - 1.4 * s, y - 15 * s, 5 * s, 13 * s, 2.5 * s); c.fillStyle = '#7a4f33'; c.fill(); },
  flower(c, x, y, s) { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - 1.57; fillEll(c, x + Math.cos(a) * 7 * s, y + Math.sin(a) * 7 * s, 5.4 * s, 5.4 * s, '#eda3b4'); } fillEll(c, x, y, 4.6 * s, 4.6 * s, '#e0a13c'); },
  shell(c, x, y, s) { c.fillStyle = '#eec1a2'; c.beginPath(); c.moveTo(x, y + 11 * s); for (let i = 0; i <= 10; i++) { const a = Math.PI + i / 10 * Math.PI, r = (13 + (i % 2 ? 1.2 : 0)) * s; c.lineTo(x + Math.cos(a) * r, y + 1 * s + Math.sin(a) * r * 0.9); } c.closePath(); c.fill(); c.strokeStyle = '#cf8f72'; c.lineWidth = 1.5 * s; for (const k of [-8, -4, 0, 4, 8]) { c.beginPath(); c.moveTo(x, y + 9 * s); c.lineTo(x + k * s, y - (9.5 - Math.abs(k) * 0.42) * s); c.stroke(); } rrect(c, x - 4 * s, y + 8 * s, 8 * s, 4 * s, 2 * s); c.fillStyle = '#cf8f72'; c.fill(); },
  pearl(c, x, y, s) { fillEll(c, x, y, 10 * s, 10 * s, '#e3d3e2'); fillEll(c, x - 1.5 * s, y - 1.5 * s, 8 * s, 8 * s, '#f8f0f5'); fillEll(c, x - 4 * s, y - 4 * s, 2.6 * s, 2.6 * s, '#fff'); },
  firefly(c, x, y, s) { fillEll(c, x, y + 4 * s, 11 * s, 10 * s, 'rgba(250,205,84,.4)'); fillEll(c, x, y + 4 * s, 5.5 * s, 7 * s, '#f5c542'); fillEll(c, x, y - 5 * s, 4.6 * s, 4.6 * s, '#5c4334'); fillEll(c, x - 6 * s, y - 3 * s, 7 * s, 3 * s, 'rgba(150,170,180,.75)', 0.5); fillEll(c, x + 6 * s, y - 3 * s, 7 * s, 3 * s, 'rgba(150,170,180,.75)', -0.5); },
  heart(c, x, y, s, col = '#d9685b') { c.fillStyle = col; c.beginPath(); c.moveTo(x, y + 12 * s); c.bezierCurveTo(x - 20 * s, y - 2 * s, x - 11 * s, y - 16 * s, x, y - 6 * s); c.bezierCurveTo(x + 11 * s, y - 16 * s, x + 20 * s, y - 2 * s, x, y + 12 * s); c.fill(); },
  hubert(c, x, y, s) { this.home(c, x, y, s); },
  home(c, x, y, s) { c.fillStyle = '#8a6040'; c.beginPath(); c.moveTo(x - 15 * s, y + 12 * s); c.lineTo(x - 15 * s, y); c.arc(x, y, 15 * s, Math.PI, 0); c.lineTo(x + 15 * s, y + 12 * s); c.closePath(); c.fill(); c.fillStyle = '#ffd98a'; c.beginPath(); c.moveTo(x - 8 * s, y + 12 * s); c.lineTo(x - 8 * s, y + 2 * s); c.arc(x, y + 2 * s, 8 * s, Math.PI, 0); c.lineTo(x + 8 * s, y + 12 * s); c.fill(); fillEll(c, x, y - 13 * s, 12 * s, 4 * s, '#7fa650'); },
  coconut(c, x, y, s) { drawCoconut(c, x, y, 11 * s); },
  chicken(c, x, y, s) { drawDrumstick(c, x - s, y + 3 * s, 1.15 * s); },
  cherry(c, x, y, s) { c.lineCap = 'round'; line(c, x + 2 * s, y - 13 * s, x - 6 * s, y + 3 * s, '#6f8a45', 2 * s); line(c, x + 2 * s, y - 13 * s, x + 7 * s, y + 4 * s, '#6f8a45', 2 * s); fillEll(c, x - 6.5 * s, y + 6 * s, 7 * s, 7 * s, '#cf3f4c'); fillEll(c, x + 7.5 * s, y + 7.5 * s, 7 * s, 7 * s, '#b93042'); fillEll(c, x - 9 * s, y + 3.6 * s, 2 * s, 2 * s, '#ffd0cf'); fillEll(c, x + 8 * s, y - 12 * s, 6 * s, 3 * s, '#86ad5c', 0.3); },
  crystal(c, x, y, s) { for (const [dx, h, w, r, col] of [[-7, 17, 4.5, -0.35, '#8f7fe0'], [7, 18, 4.5, 0.35, '#74b3e0'], [0, 25, 6, 0, '#b3a0f5']]) { c.save(); c.translate(x + dx * s, y + 12 * s); c.rotate(r); c.fillStyle = col; c.beginPath(); c.moveTo(-w * s, 0); c.lineTo(-w * s, -h * 0.7 * s); c.lineTo(0, -h * s); c.lineTo(w * s, -h * 0.7 * s); c.lineTo(w * s, 0); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-w * 0.6 * s, -h * 0.66 * s, w * 0.5 * s, h * 0.6 * s); c.restore(); } },
  seed(c, x, y, s) { for (const [dx, dy, a] of [[-6, 5, -0.5], [6, 6, 0.5], [0, -5, 0.1]]) { fillEll(c, x + dx * s, y + dy * s, 5 * s, 7.4 * s, '#8a5f3f', a); fillEll(c, x + (dx - 1.4) * s, y + (dy - 1.6) * s, 1.7 * s, 3.2 * s, '#d9b283', a); } },
  acorn(c, x, y, s) { fillEll(c, x, y + 4 * s, 8.6 * s, 10 * s, '#c48a45'); fillEll(c, x - 3 * s, y + 3 * s, 2.2 * s, 5 * s, '#e3b577', 0.2); c.fillStyle = '#7a5338'; c.beginPath(); c.ellipse(x, y - 1.5 * s, 11 * s, 8.5 * s, 0, Math.PI, 0); c.fill(); line(c, x, y - 9 * s, x + 2 * s, y - 14 * s, '#7a5338', 2.8 * s); },
  berry(c, x, y, s) { c.fillStyle = '#d9414e'; c.beginPath(); c.moveTo(x, y + 14 * s); c.bezierCurveTo(x - 17 * s, y + 2 * s, x - 11 * s, y - 10 * s, x, y - 6 * s); c.bezierCurveTo(x + 11 * s, y - 10 * s, x + 17 * s, y + 2 * s, x, y + 14 * s); c.fill(); for (const [dx, dy] of [[-6, -1], [0, 2], [6, -1], [-3, 6], [3, 7]]) fillEll(c, x + dx * s, y + dy * s, 1 * s, 1.5 * s, '#ffe0a0'); for (const a of [-0.9, 0, 0.9]) fillEll(c, x + Math.sin(a) * 6 * s, y - 7.4 * s, 2.6 * s, 5 * s, '#6f9a44', a + 1.57 * Math.sign(a)); },
  pumpkin(c, x, y, s) { drawPumpkin(c, x, y + 3 * s, 0.86 * s, 0, false); },
  duck(c, x, y, s) { fillEll(c, x - 2 * s, y + 4 * s, 11 * s, 7.5 * s, '#f3cf5b'); fillEll(c, x + 6 * s, y - 6 * s, 6.5 * s, 6.3 * s, '#f6d76c'); c.fillStyle = '#e58a3a'; c.beginPath(); c.moveTo(x + 11.5 * s, y - 8 * s); c.lineTo(x + 17 * s, y - 5 * s); c.lineTo(x + 11.5 * s, y - 3 * s); c.fill(); fillEll(c, x + 8 * s, y - 7.5 * s, 1.3 * s, 1.3 * s, '#2a211c'); },
};

function drawLight(c) {
  const { w, h } = G.view, L = G.cam.x - w / 2, T = G.cam.y - h / 2, l = lctx, k = G.scale * LSCALE;
  const ins = smooth(0, 1, G.inside), grot = smooth(0, 1, G.grot);
  const caveDark = clamp(0.3 - (isBuilt('hearth') ? 0.04 : 0) - (isBuilt('lantern') ? 0.04 : 0) - (isBuilt('lights') ? 0.04 : 0), 0.1, 1);
  const amb = lerp(lerp(sky.night * 0.5 + G.rain * 0.1, 0.56, grot), caveDark + sky.night * 0.06, ins), deepest = T + h;
  const lights = [], R0 = L + w;
  if (amb > 0.02 || deepest > 480) {
    l.setTransform(1, 0, 0, 1, 0, 0); l.globalCompositeOperation = 'source-over'; l.globalAlpha = 1; l.clearRect(0, 0, lightCv.width, lightCv.height);
    l.setTransform(k, 0, 0, k, -L * k, -T * k);
    l.fillStyle = ins > 0.5 ? `rgba(30,16,16,${amb})` : `rgba(10,16,46,${amb})`; l.fillRect(L, T, w, h);
    if (deepest > 480 && ins < 0.5) { const g = l.createLinearGradient(0, 420, 0, 1080); g.addColorStop(0, 'rgba(4,10,30,0)'); g.addColorStop(1, `rgba(4,10,30,${0.86 - 0.4 * cityGlow(G.cam.x) * smooth(31400, 32200, G.cam.x) * smooth(1800, 2200, G.cam.y) - 0.1 * merHere()})`); l.fillStyle = g; l.fillRect(L, 420, w, Math.max(0, deepest - 420)); }
    if (grot > 0.05) { for (const q of crystals) lights.push([q.x, q.y + 8, 130 + clamp(q.lit / 4, 0, 1) * 120, 0.75 * grot, ['#b3a2ff', '#a2b8ff', '#9fdcff', '#c9a8ff', '#f0aef2'][q.i], (0.2 + clamp(q.lit / 4, 0, 1) * 0.4) * grot]); lights.push([friendPos('luma').x, -150, 190, 0.7 * grot, '#ffe0c0', 0.08 * grot], [9075, 0, 260, 0.9 * grot, '#d8f4ff', 0.18 * (1 - sky.night) * grot], [10395, 0, 260, 0.9 * grot, '#fff0d0', 0.2 * (1 - sky.night) * grot]); }
    if (R0 > 12500 && L < 14400) for (const x of LAMPS) lights.push([x, groundY(x) - 70, 150, 0.85, '#a8f0dc', 0.34]);
    if (S.flags.lighthouse) lights.push([LAMP.x, LAMP.y + 6, 210, 0.9, '#ffe9a8', 0.5 * sky.night]);
    if (R0 > 26000) { for (const j of jellies) if (j.x > L - 120 && j.x < R0 + 120) lights.push([j.x, j.y, j.r * 4.6, 0.8, j.col, 0.4 * Math.max(sky.night, smooth(300, 650, j.y))]); for (let i = 0; i < 44; i += 2) { const x = 26150 + i * 43 + hash(i) * 30, y = groundY(x); if (y > 480 && x > L - 80 && x < R0 + 80) lights.push([x, y, 62, 0.7, '#cfe0ff', 0.3]); } }
    for (const id in STONES) if (STONES[id].x > L - 80 && STONES[id].x < R0 + 80 && !S.stones.includes(id)) lights.push([STONES[id].x, stoneY(id), id === 'star' ? 190 : 90, 0.85, STONES[id].b, 0.4]);
    if (S.flags.mill) lights.push([14850, groundY(14850) - 115, 130, 0.8, '#ffd98a', 0.3 * sky.night]);
    for (const n of nodes) if (n.type === 'crystal' && n.t <= 0 && n.x > L - 80 && n.x < L + w + 80) lights.push([n.x, n.y, 62, 0.7, '#b3a2ff', 0.28 * Math.max(grot, sky.night, smooth(400, 700, n.y))]);
    if (G.moon && ins < 0.5 && grot < 0.5) lights.push([G.moon[0], G.moon[1], 120, 0.95, '#cfd8ff', 0]);
    const o = (isBuilt('lantern') ? 330 : 175) + dressed() * 130;
    festLights(lights, L, R0); itemLights(lights, L, R0); if (ROCCO.x > L - 200 && ROCCO.x < R0 + 200 && ins < 0.5) lights.push([ROCCO.x + 64, -62, 170, 0.85, '#ffd98a', 0.34 * sky.night]);
    deepLights(lights, L, R0, T, deepest); skyLights(lights, T); poleLights(lights, L, R0); catLights(lights, L, R0); birdLights(lights, L, R0); isleLights(lights, L, R0); coveLights(lights, L, R0); dutchLights(lights, L, R0); italyLights(lights, L, R0); ibizaLights(lights, L, R0); juniDenLights(lights, L, R0); lakeLights(lights, L, R0); harbourLights(lights, L, R0); farmLights(lights, L, R0); home2Lights(lights, L, R0); if (S.flags.dam && L < 7900 && R0 > 7600) lights.push([DAM.x + 48, DAM.top - 23, 120, 0.8, '#ffd98a', 0.32 * sky.night]); if (dressed() > 0) lights.push([otter.mx + Math.cos(otter.angle) * 190, otter.my + Math.sin(otter.angle) * 190, 250, 0.7 * dressed(), '#fff3c8', 0.1 * smooth(500, 1000, otter.y)]);
    if (S.outfit === 'angler') lights.push([otter.mx, otter.my - 20, 300, 0.85, '#ffe9a8', 0.22 * Math.max(sky.night, smooth(400, 900, otter.y))]);
    lights.push([otter.mx, otter.my, o, 0.9, '#ffe9b0', isBuilt('lantern') ? 0.08 : 0]);
    if (ins > 0.1) { lights.push([-250, 60, 230, 0.7, '#bff0e0', 0.1]); for (const b of BUILDS) if (b.light && isBuilt(b.id) && !(b.id === 'hearth' && G.doused > 0)) { const [bx, by, r, col, a] = b.light, f = b.id === 'hearth' ? 1 + Math.sin(G.t * 11) * 0.03 + Math.sin(G.t * 7) * 0.03 : 1; lights.push([b.x + bx, HUBERT.floor + by, r * f, 0.95, col, a * 0.55]); } }
    for (const f of fishes) if (SPECIES[f.sp].glow && f.x > L - 80 && f.x < L + w + 80) lights.push([f.x, f.y, 70, 0.75, SPECIES[f.sp].glow, 0.35 * Math.max(sky.night, smooth(400, 700, f.y))]);
    for (const n of nodes) if (n.type === 'pearl' && n.t <= 0 && n.x > L - 80 && n.x < L + w + 80) lights.push([n.x, n.y - 4, 95 * clamOpen(n) + 10, 0.8, '#f6dff0', 0.3 * clamOpen(n)]);
    if (!S.flags.musicbox && MUSICBOX.x > L - 80 && MUSICBOX.x < L + w + 80) lights.push([MUSICBOX.x, MUSICBOX.y, 100, 0.75, '#ffd98a', 0.3]);
    if (sky.night > 0.4) for (const f of fireflies) if (f.t <= 0) lights.push([f.x, f.y, 46 + Math.sin(G.t * 3 + f.ph) * 12, 0.4, '#ffdf70', 0.5 * sky.night * (1 - G.rain * 0.8)]);
    l.globalCompositeOperation = 'destination-out';
    for (const [x, y, r, a] of lights) { l.globalAlpha = a; l.drawImage(glow('#ffffff'), x - r, y - r, r * 2, r * 2); }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = true; c.drawImage(lightCv, 0, 0, lightCv.width, lightCv.height, 0, 0, G.sw * G.dpr * (lightCv.width / (G.sw * LSCALE)), G.sh * G.dpr * (lightCv.height / (G.sh * LSCALE))); c.restore();
    c.save(); c.globalCompositeOperation = 'lighter'; for (const [x, y, r, , col, a] of lights) if (a > 0.01) { c.globalAlpha = a; c.drawImage(glow(col), x - r * 0.8, y - r * 0.8, r * 1.6, r * 1.6); } c.restore();
  }
}

function drawOverhead(c) {
  if (photo.on) return;
  // Little speech bubbles over neighbours who want something
  for (const id in FRIENDS) {
    if (id === 'juni' && !juniHere()) continue; const p = friendPos(id); if (Math.abs(p.x - G.cam.x) > G.view.w / 2 + 60 || G.party || G.talking || (id === 'luma' && G.grot < 0.5)) continue;
    const tr = trackOf(id), q = questOf(tr), ready = questReady(tr); if (!q || (S.active[tr] && !ready)) continue;
    const top = { hector: 150, pip: 66, mabel: 94, tobias: 82, bruno: 110, luma: 62, hazel: 70, millie: 96, clement: 92, nori: 70, ollie: 108, percy: 106, wilma: 150, greta: 116, wolke: 96, edda: 124, juni: juni.mode === 'land' ? 92 : 52 }[id] ?? FRIENDS[id].top, y = p.y - top + Math.sin(G.t * 2.6) * 4, x = p.x + (id === 'tobias' ? 20 : 0);
    c.fillStyle = '#fff6df'; c.beginPath(); c.moveTo(x - 6, y + 10); c.lineTo(x, y + 23); c.lineTo(x + 7, y + 10); c.fill(); rrect(c, x - 18, y - 18, 36, 31, 13); c.fill();
    if (ready) icon.heart(c, x, y - 1, 0.62); else { c.fillStyle = '#4a3327'; for (let i = -1; i < 2; i++) fillEll(c, x + i * 8, y - 2 + Math.sin(G.t * 5 + i) * 1.6, 2.7, 2.7, '#4a3327'); }
  }
  // Breath, shown as bubbles above the otter only while diving
  if (S.opt.breath && otter.mode === 'swim' && otter.breath < (S.perks.scuba ? 0.5 : 0.985)) {
    const n = 6, full = otter.breath * n;
    for (let i = 0; i < n; i++) { const f = clamp(full - i, 0, 1), x = otter.x + (i - (n - 1) / 2) * 15, y = otter.y - 46; c.globalAlpha = 0.9; c.strokeStyle = otter.breath < 0.25 ? '#ffd1a1' : '#e8fbf8'; c.lineWidth = 1.5; ell(c, x, y, 5.6, 5.6); c.stroke(); if (f > 0) fillEll(c, x, y, 5.2 * f, 5.2 * f, otter.breath < 0.25 ? '#ffb976' : '#c9f1ee'); } c.globalAlpha = 1;
  }
  // Water in the cheeks, only shown on land
  if (otter.water < 0.995 && (otter.mode === 'land' || otter.mode === 'air')) for (let i = 0; i < 5; i++) { const x = otter.x + (i - 2) * 14, y = otter.y - 88 - (S.outfit === 'none' ? 0 : 12), f = clamp(otter.water * 5 - i, 0, 1); c.globalAlpha = 0.45; drop(c, x, y, 0.62, '#eefaf8'); c.globalAlpha = 1; if (f > 0) drop(c, x, y, 0.62 * f, '#6dbfd2'); }
  c.textAlign = 'center'; c.lineJoin = 'round';
  if (!placing.id && otter.idle > 0.9 && !UI.talkState) { // what X would pick up again
    const n = nearestPlaced(48); if (n) { const x = n[0].x, y = Math.min(otter.y - (otter.mode === 'land' ? 112 : 66), itemY(ITEMS[n[0].id].kind, x) - 74); c.globalAlpha = 0.9 * smooth(0.9, 1.4, otter.idle); c.font = '650 12.5px ui-rounded, "SF Pro Rounded", system-ui, sans-serif'; rrect(c, x - 46, y - 11, 92, 21, 9); c.fillStyle = 'rgba(22,38,48,.5)'; c.fill(); c.fillStyle = '#fff6df'; c.fillText('X  take it back', x, y + 4); c.globalAlpha = 1; }
  }
  c.save(); c.shadowColor = 'rgba(22,32,40,.85)'; c.shadowBlur = 9 * G.scale * G.dpr; c.shadowOffsetY = G.scale * G.dpr;
  for (const f of floats) { // small signs that drift up like bubbles
    const end = f.fish ? 2.8 : 1.9, pop = smooth(0, 0.22, f.t), a = smooth(end, end - 0.7, f.t) * pop, y = f.y - smooth(0, end, f.t) * 26, font = (w, s) => { c.font = `${w} ${s}px ui-rounded, "SF Pro Rounded", system-ui, sans-serif`; };
    c.globalAlpha = a;
    if (f.fish) {
      const s = Math.min(1.25, 62 / SPECIES[f.fish].len); c.save(); c.translate(f.x, y - 36); c.rotate(-0.12 + Math.sin(f.t * 5) * 0.05); c.scale(0.6 + pop * 0.4, 0.6 + pop * 0.4); drawFish(c, f.fish, s, f.t * 9, false); c.restore();
      font(650, 17); c.fillStyle = f.gold ? '#ffe3a0' : '#fff8e8'; c.fillText(f.text, f.x, y); font(550, 13); c.fillStyle = '#e4f1ee'; c.fillText(f.sub, f.x, y + 17);
      if (f.gold) for (let i = 0; i < 5; i++) { const q = f.t * 1.2 + i * 1.257, k = 1.2 + Math.sin(f.t * 7 + i * 2); fillEll(c, f.x + Math.cos(q) * 48, y - 36 + Math.sin(q) * 20, k, k, '#ffe9b0'); }
    } else { font(600, 14.5); const w = f.icon ? c.measureText(f.text).width : 0; c.fillStyle = f.col; c.fillText(f.text, f.x + (f.icon ? 11 : 0), y); if (f.icon) icon[f.icon](c, f.x - w / 2 - 3, y - 5, 0.55); }
  }
  c.restore();
  c.globalAlpha = 1; c.textAlign = 'left';
}

function render() {
  const c = ctx, s = G.scale * G.dpr, { w, h } = G.view;
  const L = G.cam.x - w / 2, T = G.cam.y - h / 2, R = L + w, B = T + h;
  c.setTransform(s, 0, 0, s, -L * s, -T * s);
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  drawSky(c);
  if (B < -700) { drawAloft(c, L, R, T, B); return drawSpyLens(c); }
  if (T < -620) drawHighBack(c, L, R, T, B);
  if (R > 17000) drawBeam(c, L, R);
  drawMountain(c, L, R);
  drawWaterBack(c);
  for (const p of platforms) if ((p.type === 'rock' || p.type === 'pillar') && p.x > L - 220 && p.x < R + 220) drawPlatform(c, p);
  drawDeepBack(c, L, R, T, B);
  drawPlants(c, L, R);
  drawWreck(c, L, R);
  drawKelp(c, L, R, false); drawReef(c, L, R); drawStars(c, L, R);
  drawIsleBack(c, L, R); drawDutchBack(c, L, R); drawItalyBack(c, L, R); drawIbizaBack(c, L, R);
  drawGarden(c, L, R); drawMill(c, L, R); drawBay(c, L, R);
  drawIslandTrees(c, L, R);
  for (const f of fruits) if (f.state === 'hang' && f.x > L - 20 && f.x < R + 20) drawFruit(c, f);
  drawGround(c, L, R, B); drawFrost(c, L, R);
  // A veil of water over everything behind the animals
  if (B > 0) { const g = c.createLinearGradient(0, 0, 0, 1100); g.addColorStop(0, css(sky.wt, 0)); g.addColorStop(0.12, css(sky.wt, 0.18)); g.addColorStop(1, css(sky.wd, 0.5 - 0.34 * merHere())); c.fillStyle = g; c.fillRect(Math.max(0, L), 0, w + 20, B); }
  { const k = deepTint(); if (k > 0) { c.fillStyle = css('#2a1c5e', 0.42 * k * (1 - cityGlow(G.cam.x) * 0.75)); c.fillRect(L, T, w, h); } }
  drawDeep(c, L, R); drawPartSpots(c, L, R); drawPlaced(c, L, R, 'bed');
  for (const p of livePlatforms()) if (p.type !== 'rock' && p.type !== 'pillar' && p.x + (p.w || 0) / 2 > L - 160 && p.x - (p.w || 0) / 2 < R + 160) drawPlatform(c, p); // by its edges: wide sheets of lake ice must not pop in and out at the screen edge
  drawSeasonThings(c, L, R); drawJuniDen(c, L, R); drawPlaced(c, L, R, 'land'); drawPlaced(c, L, R, 'float'); drawGardenRaft(c, L, R); drawFarm(c, L, R); drawMarket(c, L, R); drawFestival(c, L, R);
  if (S.perks.slide && R > 6700 && L < 7050) drawSlide(c);
  for (const n of nodes) if (n.x > L - 40 && n.x < R + 40) drawNode(c, n);
  for (const b of iceBlocks) if (b.x > L - 40 && b.x < R + 40) drawIceBlock(c, b);
  drawTropic(c, L, R); drawCove(c, L, R); drawDutch(c, L, R); drawItaly(c, L, R); drawIbiza(c, L, R); drawStoneSpots(c, L, R); drawGifts(c, L, R);
  for (const b of buds) if (b.x > L - 40 && b.x < R + 40) drawBud(c, b);
  for (const f of fruits) if (f.state !== 'hang' && f.x > L - 20 && f.x < R + 20) drawFruit(c, f);
  for (const id in FRIENDS) if (!atParty(id) && id !== 'juni' && !isGuest(id)) if (Math.abs(friendPos(id).x - G.cam.x) < w / 2 + (id === 'wilma' ? 360 : id === 'tula' ? 240 : 120)) drawFriend(c, id);
  for (const d of ducklings) if (S.met.mabel || d.state === 'lost') if (d.x > L - 30 && d.x < R + 30) drawDuckling(c, d);
  drawBalloonParts(c, L, R);
  for (const f of fishes) if (f.x > L - 60 && f.x < R + 60) { c.save(); c.translate(f.x, f.y); c.scale(f.face, 1); c.rotate(f.tilt); drawFish(c, f.sp, f.size, f.ph); c.restore(); if (f.dizzy > 0) drawDizzy(c, f); }
  drawDam(c, L, R);
  if (R > 9000 && L < 10460) for (const k of crystals) drawCrystal(c, k);
  for (const b of bubbles) { c.strokeStyle = 'rgba(235,255,252,.8)'; c.lineWidth = 1.6; ell(c, b.x, b.y, b.r, b.r); c.stroke(); fillEll(c, b.x, b.y, b.r, b.r, 'rgba(220,250,246,.16)'); fillEll(c, b.x - b.r * 0.35, b.y - b.r * 0.4, b.r * 0.24, b.r * 0.17, 'rgba(255,255,255,.9)', -0.6); }

  drawHubertInside(c, L); drawTin(c, L);
  for (const id in FRIENDS) if (atParty(id) || isGuest(id)) drawFriend(c, id);
  const behind = otter.x < -60;
  drawJuni(c, true); if (behind) drawOtter(c);
  drawCliff(c, L, T);
  drawBoard(c); if (!behind) drawOtterAndBalloon(c); else drawSleighAndOtter(c, () => {}); drawBottle(c, L, R); drawPlacingLine(c);
  if (R > 26000) for (const j of jellies) if (j.x > L - 60 && j.x < R + 60) drawJelly(c, j);
  drawJets(c); drawPlay(c); drawKelp(c, L, R, true);

  // Water surface in front
  if (T < 20 && B > -20) {
    const a = Math.max(L, 8);
    c.beginPath(); let wet = false; for (let x = a; x <= R + 14; x += 14) { const y = surfaceY(x); if (groundY(x) < -14) { wet = false; continue; } wet ? c.lineTo(x, y) : c.moveTo(x, y); wet = true; } // no line through the islands
    c.lineWidth = 3; c.lineJoin = 'round'; c.strokeStyle = css(mixArr('#f3fffa', sky.hor, 0.35), 0.75); c.stroke();
    c.lineCap = 'round'; for (let i = Math.floor(a / 130); i < R / 130; i++) { const x = i * 130 + hash(i) * 90 + Math.sin(G.t * 0.5 + i) * 20, y = surfaceY(x) + 8 + hash(i + 3) * 10; if (x > a && groundY(x) > 25) line(c, x, y, x + 20 + hash(i + 1) * 26, y, css('#ffffff', 0.16 + 0.12 * Math.sin(G.t * 1.6 + i)), 2.4); }
  }
  drawJuniDenFront(c, L, R); drawCrackFront(c, L, R); drawShipFront(c, L, R); drawIsleFront(c, L, R); drawDutchFront(c, L, R); drawItalyFront(c, L, R); drawIbizaFront(c, L, R); drawSeaMount(c, L, R, T, B);
  drawGrottoFront(c, L, R); drawFallsWater(c, L, R);
  if (sky.night > 0.4) for (const f of fireflies) if (f.t <= 0 && f.x > L && f.x < R) fillEll(c, f.x, f.y, 2.6, 2.6, css('#fff3a0', (0.55 + 0.45 * Math.sin(G.t * 3 + f.ph)) * sky.night * (1 - G.rain * 0.8)));
  if (G.rain > 0.03 && snowy() < 0.9 && G.inside < 0.9 && G.grot < 0.9) { // in winter it snows instead
    c.strokeStyle = css('#dcebf2', 0.3 * (1 - snowy()) * G.rain * (1 - G.inside) * (1 - G.grot)); c.lineWidth = 1.5; c.beginPath();
    for (let i = 0; i < 110; i++) { const x = L + hash(i) * (w + 60), y = T + ((G.t * 620 + hash(i + 5) * 900) % Math.max(60, -T + 4)); if (y < 0) { c.moveTo(x, y); c.lineTo(x - 4, y + 18); } } c.stroke();
    if (Math.random() < 0.35 * G.rain) part('ring', rand(Math.max(20, L), R), 0, 0, 0, 0.7, 11);
  }
  if (T < -620) drawHighFront(c, L, R, T, B);
  drawLight(c);
  drawParticles(c);
  drawOverhead(c);
  drawSpyLens(c);
}
