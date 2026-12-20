'use strict';
// Pictures for everything past the Singing Falls: the mountain and its grotto, ruins, mill, bay and the new neighbours.

const night = k => sky.night * k;
const RIDGE = [[8735, 30], [8770, -150], [8830, -330], [8890, -470], [9060, -540], [9500, -585], [9850, -640], [10120, -560], [10300, -400], [10400, -220], [10450, -70], [10485, 30]];
function ridgeY(x) {
  let i = 0; while (i < RIDGE.length - 2 && x > RIDGE[i + 1][0]) i++;
  const [x0, y0] = RIDGE[i], [x1, y1] = RIDGE[i + 1]; return lerp(y0, y1, clamp((x - x0) / (x1 - x0), 0, 1)) + Math.sin(x * 0.06) * 5 + Math.sin(x * 0.023) * 7;
}
function rockPaint(c) {
  const n = night(0.55), g = c.createLinearGradient(0, -600, 0, 440);
  g.addColorStop(0, mix('#988d80', '#333c5a', n)); g.addColorStop(0.5, mix('#7d7369', '#272f4b', n)); g.addColorStop(0.58, mix('#5d6468', '#1f2a44', n)); g.addColorStop(1, mix('#3d4c56', '#16203a', n)); return g;
}
function rockSpots(c, a, b, top, bottom, seed) {
  for (let i = Math.floor(a / 58); i < b / 58; i++) for (let j = 0; j < 12; j++) {
    const k = i * 13 + j * 7 + seed, x = i * 58 + hash(k) * 58, y = top + hash(k + 3) * (bottom - top);
    fillEll(c, x, y, 12 + hash(k + 5) * 30, 7 + hash(k + 6) * 15, j % 3 ? 'rgba(255,244,222,.055)' : 'rgba(24,22,40,.09)', hash(k) * 2);
  }
}
// The mountain behind the water, with the dim inside of the grotto
function drawMountain(c, L, R) {
  if (R < 8500 || L > 10700) return;
  const n = night(0.55), a = 8735, b = 10485;
  c.fillStyle = rockPaint(c); c.beginPath(); c.moveTo(a, 60); for (let x = a; x <= b; x += 12) c.lineTo(x, ridgeY(x)); c.lineTo(b, 60); c.fill();
  c.save(); c.clip(); rockSpots(c, Math.max(a, L), Math.min(b, R), -620, 20, 1); c.restore();
  for (const [x, w] of [[8940, 90], [9150, 150], [9420, 170], [9700, 180], [9930, 150], [10150, 110], [10310, 60]]) fillEll(c, x, ridgeY(x) + 4, w, 20, mix(leafy.grass, '#2f4a4a', n));
  for (const [x, s] of [[9170, 1], [9390, 1.3], [9560, 0.9], [9800, 1.2], [10050, 1]]) { const y = ridgeY(x); c.fillStyle = mix('#55803f', '#223a48', n); for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(x - (34 - i * 8) * s, y - i * 26 * s); c.lineTo(x, y - (58 + i * 26) * s); c.lineTo(x + (34 - i * 8) * s, y - i * 26 * s); c.fill(); } }
  const g = c.createLinearGradient(0, -250, 0, 10); g.addColorStop(0, '#2b2549'); g.addColorStop(1, '#4a4678'); c.fillStyle = g;
  c.beginPath(); c.moveTo(GROTTO.a, 14); for (let x = GROTTO.a; x <= GROTTO.b; x += 14) c.lineTo(x, grottoCeil(x) - 6); c.lineTo(GROTTO.b, 14); c.fill();
  for (let i = 0; i < 46; i++) { const x = 9080 + i * 28.5, y = -10 - hash(i + 2) * 190; if (y < grottoCeil(x) + 12) continue; fillEll(c, x, y, 20 + hash(i) * 30, 9 + hash(i + 4) * 14, i % 2 ? 'rgba(150,140,210,.10)' : 'rgba(12,10,34,.16)', hash(i) * 2); }
  const day = (1 - sky.night) * (1 - G.rain); if (day > 0.2) { c.globalAlpha = day * 0.28; ['#e2725b', '#f2b84b', '#f5e08a', '#8cc08a', '#78aacb', '#a58cc4'].forEach((col, i) => { c.strokeStyle = col; c.lineWidth = 7; c.beginPath(); c.arc(8790, 10, 230 - i * 7, Math.PI * 1.06, Math.PI * 1.8); c.stroke(); }); c.globalAlpha = 1; }
}
function drawCrystal(c, k) {
  const l = clamp(k.lit / 4, 0, 1), p = 0.5 + 0.5 * Math.sin(G.t * 2 + k.i), cols = ['#8f7fe0', '#7f9cea', '#74c3e0', '#a98ae6', '#d08ad6'], col = mix2(cols[k.i], '#ffffff', l * 0.45);
  c.save(); c.translate(k.x, k.y - 26 + (k.cd > 0 ? Math.sin(G.t * 50) * k.cd * 2 : 0));
  for (const [dx, h, w, r] of [[-13, 34, 7, 0.22], [12, 38, 7, -0.2], [0, 58, 10, 0]]) { c.save(); c.translate(dx, 0); c.rotate(r); c.fillStyle = col; c.beginPath(); c.moveTo(-w, -8); c.lineTo(w, -8); c.lineTo(w * 0.8, h * 0.72); c.lineTo(0, h); c.lineTo(-w * 0.8, h * 0.72); c.fill(); c.fillStyle = css('#ffffff', 0.22 + l * 0.3 + p * 0.06); c.beginPath(); c.moveTo(-w * 0.55, -6); c.lineTo(-w * 0.05, -6); c.lineTo(-w * 0.1, h * 0.72); c.lineTo(-w * 0.6, h * 0.66); c.fill(); c.restore(); }
  c.restore();
}
// Rock above the grotto, and the closed mountainside seen from outside
function drawGrottoFront(c, L, R) {
  if (R < 9000 || L > 10460) return;
  const { a, b } = GROTTO, paint = rockPaint(c);
  const top = () => { for (let x = b; x >= a; x -= 12) c.lineTo(x, ridgeY(x) + 8); };
  c.fillStyle = paint; c.beginPath(); c.moveTo(a, ridgeY(a) + 8); c.lineTo(a - 4, grottoCeil(a)); for (let x = a; x <= b; x += 10) c.lineTo(x, grottoCeil(x) + Math.abs(Math.sin(x * 0.09)) * 9); c.lineTo(b + 4, grottoCeil(b)); top(); c.fill();
  c.save(); c.clip(); rockSpots(c, Math.max(a, L), Math.min(b, R), -600, -130, 5); c.restore();
  c.fillStyle = paint; for (let i = 0; i < 24; i++) { const x = a + 30 + i * 55 + hash(i) * 20, h = 14 + hash(i + 6) * 34, y = grottoCeil(x); if (crystals.some(k => Math.abs(k.x - x) < 34)) continue; c.beginPath(); c.moveTo(x - 10, y); c.lineTo(x + 1, y + h); c.lineTo(x + 11, y); c.fill(); }
  const cover = 1 - smooth(0.15, 0.85, G.grot); if (cover < 0.01) return;
  const ga = groundY(a), gb = groundY(b);
  const left = () => { c.moveTo(a - 6, -112); c.bezierCurveTo(a + 70, -96, a + 104, -20, a + 100, 90); c.bezierCurveTo(a + 96, 220, a + 60, 310, a - 6, ga + 20); c.closePath(); };
  const right = () => { c.moveTo(b + 6, -112); c.bezierCurveTo(b - 70, -96, b - 104, -20, b - 100, 90); c.bezierCurveTo(b - 96, 220, b - 60, 300, b + 6, gb + 20); c.closePath(); };
  c.save(); c.globalAlpha = cover; c.fillStyle = paint;
  const wall = () => { c.moveTo(a, ridgeY(a) + 8); c.lineTo(a, ga + 4); for (let x = a; x <= b; x += 20) c.lineTo(x, Math.max(groundY(x), 6) + 4); c.lineTo(b, gb + 4); top(); c.closePath(); };
  c.beginPath(); wall(); left(); right(); c.fill('evenodd');
  c.save(); c.beginPath(); wall(); left(); right(); c.clip('evenodd'); rockSpots(c, Math.max(a, L), Math.min(b, R), -600, 400, 5); c.restore();
  for (const [f, x, d] of [[left, a, 1], [right, b, -1]]) { const g = c.createRadialGradient(x - d * 10, 60, 30, x - d * 10, 60, 230); g.addColorStop(0, 'rgba(24,22,56,.1)'); g.addColorStop(0.5, 'rgba(22,20,50,.75)'); g.addColorStop(1, 'rgba(18,16,42,.97)'); c.fillStyle = g; c.beginPath(); f(); c.fill(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = cover * (0.25 + 0.1 * Math.sin(G.t * 1.4)); c.drawImage(glow('#a796ff'), x + d * 5, -90, d * 110, 190); c.globalCompositeOperation = 'source-over'; c.globalAlpha = cover; }
  c.restore();
}
function drawFallsWater(c, L, R) {
  if (R < 8700 || L > 9300) return;
  const n = night(0.55), x0 = 8880, x1 = 9048, top = -480, hide = 1 - 0.45 * smooth(220, 60, Math.abs(otter.x - 8965)), g = c.createLinearGradient(0, top, 0, 20);
  g.addColorStop(0, css(mixArr('#a8dde0', sky.wt, 0.3 + n * 0.5), 1)); g.addColorStop(0.5, css(mixArr('#c4e8e8', sky.wt, 0.15 + n * 0.7), hide)); g.addColorStop(1, css(mixArr('#e3f6f2', sky.wt, n), hide));
  c.fillStyle = g; c.beginPath(); c.moveTo(x0 + 14, top - 20); c.lineTo(x1, top - 40); c.lineTo(x1 + 4, 8); c.lineTo(x0 - 6, 8); c.quadraticCurveTo(x0 + 2, -260, x0 + 14, top - 20); c.fill(); c.lineCap = 'round';
  for (let i = 0; i < 26; i++) { const x = x0 + 8 + hash(i) * 154, sp = 300 + hash(i + 5) * 260, y = top + ((G.t * sp + hash(i + 9) * 600) % 500), l = 30 + hash(i + 2) * 70; line(c, x, y, x - 2, Math.min(6, y + l), css('#ffffff', 0.35 + hash(i) * 0.3), 2 + hash(i + 6) * 4); }
  for (let i = 0; i < 11; i++) fillEll(c, x0 - 14 + i * 18, 2 + Math.sin(G.t * 5 + i * 2) * 4, 20, 12, 'rgba(255,255,255,.75)');
}

// ---- Sunken Garden
const COLUMNS = [[12560, 170, 0], [12860, 250, 1], [13040, 330, 0], [13400, 300, 2], [13560, 300, 2], [13800, 190, 1], [13990, 260, 0], [14210, 150, 1]];
const LAMPS = [12700, 13230, 13480, 13890, 14120];
function drawGarden(c, L, R) {
  if (R < 12400 || L > 14500) return;
  const tint = (a, y) => mix(a, '#31506a', clamp(y / 1250, 0.2, 0.75));
  const column = (x, h, broken) => {
    const y = groundY(x) + 8, t = y - h, A = tint('#d9d2bd', y), B = tint('#b3ab95', y);
    rrect(c, x - 30, y - 18, 60, 22, 4); c.fillStyle = B; c.fill(); c.fillStyle = A; c.beginPath(); c.moveTo(x - 20, y - 16); c.lineTo(x - 17, t + (broken ? 14 : 0)); if (broken) { c.lineTo(x - 6, t - 4); c.lineTo(x + 4, t + 12); } c.lineTo(x + 17, t); c.lineTo(x + 20, y - 16); c.fill();
    for (const k of [-9, 0, 9]) line(c, x + k, y - 22, x + k * 0.9, t + 18, B, 2.4); if (!broken) { rrect(c, x - 28, t - 14, 56, 16, 4); c.fillStyle = B; c.fill(); }
    fillEll(c, x - 8, y - 14, 26, 8, tint('#6f9a5a', y)); fillEll(c, x + 6, t + 2, 17, 6, tint('#6f9a5a', y));
  };
  for (const [x, h, k] of COLUMNS) if (x > L - 160 && x < R + 160) column(x, h, k === 1);
  { const y = groundY(13480) - 300; c.strokeStyle = tint('#cdc5ae', 800); c.lineWidth = 26; c.beginPath(); c.arc(13480, y + 4, 80, Math.PI, 0); c.stroke(); c.strokeStyle = tint('#a9a18b', 800); c.lineWidth = 3; for (let i = 1; i < 8; i++) { const a = Math.PI + i * Math.PI / 8; line(c, 13480 + Math.cos(a) * 68, y + 4 + Math.sin(a) * 68, 13480 + Math.cos(a) * 92, y + 4 + Math.sin(a) * 92, tint('#a9a18b', 800), 3); } }
  // An old stone otter. Nobody remembers who it was.
  { const x = 13690, y = groundY(x) + 6, A = tint('#c9c3b2', 700), B = tint('#a19a87', 700); rrect(c, x - 46, y - 44, 92, 50, 5); c.fillStyle = B; c.fill(); rrect(c, x - 54, y - 52, 108, 14, 4); c.fillStyle = A; c.fill();
    c.save(); c.translate(x, y - 52); c.scale(1.9, 1.9); c.fillStyle = A; blob(c, [[-14, -4], [-16, -22], [-11, -40], [-5, -50], [6, -50], [11, -40], [15, -22], [13, -3], [0, 2]]); c.fill(); fillEll(c, 3, -58, 14, 12, A); fillEll(c, -5, -68, 4, 4, B); fillEll(c, 10, -55, 7, 5.5, B); fillEll(c, 7, -61, 1.8, 2, tint('#6d6758', 700)); line(c, 2, -38, 16, -30, B, 6); fillEll(c, 18, -31, 6, 5, B); blob(c, [[-12, -8], [-30, -4], [-42, -8], [-30, 2], [-8, 2]]); c.fillStyle = A; c.fill(); c.restore(); fillEll(c, x - 20, y - 52, 30, 7, tint('#6f9a5a', 700)); }
  for (const x of LAMPS) if (x > L - 60 && x < R + 60) { const y = groundY(x) + 4; line(c, x, y, x, y - 54, tint('#8d8672', y), 7); rrect(c, x - 14, y - 60, 28, 8, 3); c.fillStyle = tint('#b3ab95', y); c.fill(); fillEll(c, x, y - 74, 12, 13, mix2('#9fe9d2', '#ffffff', 0.3 + 0.2 * Math.sin(G.t * 1.6 + x))); }
}
function drawPillarTop(c, p) {
  const n = night(0.4), h = groundY(p.x) - p.y + 10, w = p.w / 2, A = mix('#d3cbb6', '#3a4560', n), B = mix('#aea692', '#2e3752', n);
  const g = c.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, A); g.addColorStop(0.12, mix('#a9b9ad', '#2c4058', n)); g.addColorStop(1, mix('#33566b', '#182a44', n));
  c.fillStyle = g; c.beginPath(); c.moveTo(-w + 12, 12); c.lineTo(w - 12, 12); c.lineTo(w - 6, h); c.lineTo(-w + 6, h); c.fill(); for (let k = -2; k <= 2; k++) line(c, k * 11, 18, k * 12.4, h, 'rgba(40,60,70,.22)', 2.6);
  rrect(c, -w, 0, p.w, 15, 4); c.fillStyle = A; c.fill(); rrect(c, -w + 5, 12, p.w - 10, 8, 3); c.fillStyle = B; c.fill(); fillEll(c, -w * 0.35, 1, w * 0.5, 4.5, mix(leafy.grass, '#2f4a4a', n)); line(c, w - 16, 10, w - 13, 42, mix(leafy.grass, '#2f4a4a', n), 3);
}
function drawBoat(c, p) {
  const n = night(0.4), w = p.w / 2, sw = Math.sin(G.t * 0.9) * 5; line(c, -8, 4, -8, -150, mix('#8a6346', '#2c3048', n), 6);
  c.fillStyle = mix('#fbf0d8', '#5a6488', n); c.beginPath(); c.moveTo(-3, -146); c.quadraticCurveTo(58 + sw, -92, 62 + sw, -30); c.lineTo(-3, -26); c.fill(); c.fillStyle = mix('#e28a6b', '#4c4a6e', n); c.beginPath(); c.moveTo(-13, -134); c.quadraticCurveTo(-42 + sw * 0.5, -84, -50 + sw * 0.5, -32); c.lineTo(-13, -28); c.fill();
  c.fillStyle = mix('#b9574e', '#33304e', n); c.beginPath(); c.moveTo(-w, 0); c.quadraticCurveTo(-w + 16, 34, -w * 0.45, 36); c.lineTo(w * 0.55, 36); c.quadraticCurveTo(w - 8, 32, w + 4, -4); c.closePath(); c.fill(); rrect(c, -w, -2, p.w, 8, 4); c.fillStyle = mix('#f4e3bf', '#4c5678', n); c.fill();
}

// ---- Old Mill
function drawMill(c, L, R) {
  if (R < 14500 || L > 15250) return;
  const n = night(0.5), x = 14850, y = groundY(x) + 6, col = (a, b = '#262a44') => mix(a, b, n);
  c.save(); c.translate(x, y);
  rrect(c, -86, -70, 172, 74, 6); c.fillStyle = col('#a59c8d'); c.fill(); for (let i = 0; i < 22; i++) { rrect(c, -82 + (i % 8) * 21 + (Math.floor(i / 8) % 2) * 8, -66 + Math.floor(i / 8) * 23, 18, 17, 5); c.fillStyle = col(i % 3 ? '#b3aa9b' : '#948b7d'); c.fill(); }
  c.fillStyle = col('#f0e2c2'); c.fillRect(-78, -150, 156, 82); for (const k of [-76, -26, 26, 74]) line(c, k, -150, k, -70, col('#7c5535'), 7); line(c, -78, -110, 78, -110, col('#7c5535'), 6); line(c, -26, -72, 26, -108, col('#7c5535'), 5);
  c.fillStyle = col('#c08a4e'); blob(c, [[-112, -140], [-70, -196], [-14, -240], [20, -240], [74, -196], [112, -140], [0, -150]]); c.fill(); for (let i = 0; i < 13; i++) line(c, -78 + i * 13, -152 + (i % 2) * 6, (-78 + i * 13) * 0.55, -206, col('#a67440'), 2.6);
  rrect(c, 10, -232, 24, 30, 4); c.fillStyle = col('#948b7d'); c.fill();
  rrect(c, 22, -58, 42, 62, 18); c.fillStyle = col('#7c5535'); c.fill(); fillEll(c, 54, -26, 3, 3, col('#e0b04e')); const lit = S.flags.mill ? 1 : 0;
  for (const [wx, wy] of [[-52, -130], [0, -92], [50, -130]]) { fillEll(c, wx, wy, 13, 13, col('#7c5535')); fillEll(c, wx, wy, 10, 10, lit ? mix('#ffe2a0', '#ffcf6e', n) : col('#6f8f97')); line(c, wx - 10, wy, wx + 10, wy, col('#7c5535'), 2); line(c, wx, wy - 10, wx, wy + 10, col('#7c5535'), 2); }
  for (const [sx, s] of [[-62, 1], [-40, 0.8]]) { fillEll(c, sx, -11 * s, 14 * s, 14 * s, col('#e8d9b5')); fillEll(c, sx, -25 * s, 7 * s, 4 * s, col('#cdb98b')); }
  c.restore();
  // Wheel
  c.save(); c.translate(MILL.x, MILL.y); line(c, 0, 0, 90, 0, col('#6d4a33'), 10); c.rotate(-MILL.a); c.strokeStyle = col('#8a5f3f'); c.lineWidth = 8; ell(c, 0, 0, MILL.r - 8, MILL.r - 8); c.stroke(); c.lineWidth = 4; ell(c, 0, 0, MILL.r - 28, MILL.r - 28); c.stroke();
  for (let i = 0; i < 10; i++) { c.save(); c.rotate(i * TAU / 10); line(c, 0, 0, MILL.r - 8, 0, col('#8a5f3f'), 5); rrect(c, MILL.r - 22, -15, 26, 8, 2); c.fillStyle = col('#a5764e'); c.fill(); c.restore(); } fillEll(c, 0, 0, 11, 11, col('#6d4a33')); fillEll(c, 0, 0, 5, 5, col('#c9a06a')); c.restore();
  if (MILL.spin > 1 && Math.random() < 0.3) part('drop', MILL.x + rand(-60, 60), MILL.y + rand(-50, 60), rand(-60, 60), -rand(20, 120), 0.6, 2.2);
}

// ---- Lantern Bay
function drawBay(c, L, R) {
  if (R < 17700 || L > 18700) return;
  const n = night(0.45), x = LAMP.x, y = groundY(x) + 6, t = LAMP.y, col = a => mix(a, '#2a3050', n), w = k => lerp(50, 30, k), at = k => lerp(y, t + 46, k);
  for (let i = 0; i < 6; i++) { const a = i / 6, b = (i + 1) / 6; c.fillStyle = col(i % 2 ? '#d9604e' : '#fbf2e0'); c.beginPath(); c.moveTo(x - w(a), at(a)); c.lineTo(x - w(b), at(b)); c.lineTo(x + w(b), at(b)); c.lineTo(x + w(a), at(a)); c.fill(); }
  c.fillStyle = 'rgba(40,30,50,.1)'; c.beginPath(); c.moveTo(x + 14, y); c.lineTo(x + 8, t + 46); c.lineTo(x + 30, t + 46); c.lineTo(x + 50, y); c.fill();
  rrect(c, x - 17, y - 56, 34, 58, 16); c.fillStyle = col('#7c5535'); c.fill(); for (const k of [0.42, 0.72]) { rrect(c, x - 8, at(k) - 11, 16, 22, 8); c.fillStyle = mix('#6f8f97', '#ffd98a', n * 1.6); c.fill(); }
  rrect(c, x - 46, t + 38, 92, 10, 4); c.fillStyle = col('#5d5a66'); c.fill(); for (let i = 0; i < 6; i++) line(c, x - 42 + i * 17, t + 39, x - 42 + i * 17, t + 20, col('#5d5a66'), 2.4); line(c, x - 44, t + 20, x + 44, t + 20, col('#5d5a66'), 2.6);
  rrect(c, x - 27, t - 28, 54, 67, 6); c.fillStyle = S.flags.lighthouse ? mix('#fff3c4', '#ffe28a', n) : col('#b9cfd0'); c.fill(); fillEll(c, x, t + 6, 11, 15, S.flags.lighthouse ? '#fffbe6' : col('#e2d9b8')); for (const k of [-9, 9]) line(c, x + k * 1.5, t - 28, x + k * 1.5, t + 38, col('#5d5a66'), 2.4);
  if (!S.flags.lighthouse) LAMP.dirt.forEach((d, i) => { if (d > 0) { c.globalAlpha = 0.9 * Math.sqrt(d); const dx = x - 18 + i * 12, dy = t - 6 + (i % 2) * 22; for (const [ex, ey, r] of [[0, 0, 12], [-5, 9, 8], [6, -10, 8]]) fillEll(c, dx + ex, dy + ey, r, r * 0.9, col('#8b7553')); c.globalAlpha = 1; } });
  c.fillStyle = col('#c34f42'); c.beginPath(); c.moveTo(x - 36, t - 26); c.quadraticCurveTo(x - 20, t - 62, x, t - 66); c.quadraticCurveTo(x + 20, t - 62, x + 36, t - 26); c.fill(); line(c, x, t - 66, x, t - 80, col('#5d5a66'), 3); fillEll(c, x, t - 82, 4.5, 4.5, col('#e0b04e'));
  // Beach things
  const star = (sx, r, sc) => { c.save(); c.translate(sx, groundY(sx) - 3); c.rotate(r); c.fillStyle = col(sc); c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, q = i % 2 ? 4.5 : 11; c.lineTo(Math.cos(a) * q, Math.sin(a) * q * 0.6); } c.fill(); c.restore(); };
  star(17945, 0.4, '#e98a5a'); star(18095, 1, '#e7a05e'); star(18300, 0.2, '#d9698a');
  { const sx = 18262, sy = groundY(sx) + 3, s = col('#e2c48a'), d = col('#c9a869'); for (const [dx, h, k] of [[-20, 26, 18], [20, 26, 18], [0, 40, 24]]) { c.fillStyle = dx ? d : s; c.fillRect(sx + dx - k / 2, sy - h, k, h); for (let i = 0; i < 3; i++) c.fillRect(sx + dx - k / 2 + i * k * 0.38, sy - h - 5, k * 0.24, 6); } line(c, sx, sy - 44, sx, sy - 62, col('#7c5535'), 2); c.fillStyle = col('#7fb6a4'); c.beginPath(); c.moveTo(sx, sy - 62); c.lineTo(sx + 14, sy - 57); c.lineTo(sx, sy - 52); c.fill(); }
}
function drawBeam(c, L, R) {
  if (!S.flags.lighthouse || R < 17000 || L > 19500 || sky.night < 0.2) return;
  const a = G.t * 0.5, s = Math.cos(a), len = 1150 * s; if (Math.abs(s) < 0.08) return;
  c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(LAMP.x, 0, LAMP.x + len, 0); g.addColorStop(0, css('#ffe9a8', 0.5 * sky.night)); g.addColorStop(1, css('#ffe9a8', 0)); c.fillStyle = g; c.beginPath(); c.moveTo(LAMP.x, LAMP.y - 6); c.lineTo(LAMP.x + len, LAMP.y - 100); c.lineTo(LAMP.x + len, LAMP.y + 110); c.lineTo(LAMP.x, LAMP.y + 14); c.fill(); c.restore();
}

// ---- New neighbours
function drawNewFriend(c, id, p, t, talk, eye) {
  if (id === 'luma') {
    const roof = p.x < 0 ? ceilAt(p.x) : grottoCeil(p.x), b = Math.sin(t * 1.3) * 2, fl = Math.max(0, Math.sin(t * 0.8)) * 0.1; line(c, 0, roof - p.y - 4, 0, -34, '#6d5a78', 4);
    c.save(); c.rotate(Math.sin(t * 1.1) * 0.06); line(c, -5, -34, -4, -22, '#5a4a78', 3); line(c, 5, -34, 4, -22, '#5a4a78', 3);
    for (const s of [-1, 1]) { c.fillStyle = '#5f5088'; c.beginPath(); c.moveTo(s * 5, -20); c.quadraticCurveTo(s * (30 + fl * 60), -18, s * (25 + fl * 40), 16); c.quadraticCurveTo(s * 19, 8, s * 14, 17); c.quadraticCurveTo(s * 9, 10, s * 4, 14); c.fill(); }
    fillEll(c, 0, -4, 13, 19, '#8877b4'); fillEll(c, 0, -2, 8, 13, '#b8a9dc');
    c.translate(0, 22 + b * 0.4); for (const s of [-1, 1]) { c.fillStyle = '#7a69a6'; c.beginPath(); c.moveTo(s * 3, 8); c.quadraticCurveTo(s * 10, 32, s * 17, 27); c.quadraticCurveTo(s * 20, 10, s * 12, 0); c.fill(); c.fillStyle = '#e6b4c6'; c.beginPath(); c.moveTo(s * 7, 10); c.quadraticCurveTo(s * 11, 25, s * 15, 22); c.quadraticCurveTo(s * 16, 12, s * 12, 5); c.fill(); }
    fillEll(c, 0, 0, 16, 14, '#8877b4'); eye(-6, 2, 3); eye(6, 2, 3); fillEll(c, 0, -3, 2.6, 2, '#4a3a5c'); fillEll(c, 0, -8, 3.4, 1.4 + Math.max(0, talk) * 2, '#4a3a5c'); fillEll(c, -11, -3, 3, 2, 'rgba(240,150,170,.6)'); fillEll(c, 11, -3, 3, 2, 'rgba(240,150,170,.6)'); c.restore();
  } else if (id === 'hazel') {
    const b = Math.sin(t * 1.5); c.fillStyle = '#6f4e3a'; c.beginPath(); for (let i = 0; i <= 22; i++) { const a = Math.PI * 1.02 + i / 22 * Math.PI * 0.94, r = i % 2 ? 37 : 28; c.lineTo(-5 + Math.cos(a) * r, -8 + Math.sin(a) * (r - 1 + b * 0.5)); } c.lineTo(24, -3); c.lineTo(-34, -3); c.fill();
    fillEll(c, -5, -15, 27, 19, '#8a6348'); for (let i = 0; i < 9; i++) line(c, -24 + i * 4.6, -16 - (i % 3) * 5, -28 + i * 4.6, -23 - (i % 3) * 5, '#c9a37d', 2);
    c.fillStyle = '#eccfa8'; blob(c, [[12, -28 + b], [24, -24 + b], [39, -13 + b], [25, -4], [10, -5], [7, -17]]); c.fill(); fillEll(c, 39, -14 + b, 3.6, 3.2, '#3a2721'); fillEll(c, 13, -29 + b, 5.5, 5.5, '#b98763'); eye(24, -18 + b, 2.3); c.strokeStyle = '#7a5640'; c.lineWidth = 1.6; c.beginPath(); c.arc(29, -10 + b, 4, 0.3, 2.2); c.stroke(); if (talk > 0) fillEll(c, 30, -7 + b, 3, 2, '#b9574e'); fillEll(c, 19, -11 + b, 3, 2, 'rgba(226,120,100,.5)');
    fillEll(c, -16, -2, 7, 3.4, '#b98763'); fillEll(c, 10, -2, 7, 3.4, '#b98763'); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; fillEll(c, 3 + Math.cos(a) * 4, -35 + b + Math.sin(a) * 4, 3.2, 3.2, '#f4a9bb'); } fillEll(c, 3, -35 + b, 2.2, 2.2, '#f2b84b');
  } else if (id === 'millie') {
    const b = Math.sin(t * 2) * 1.1; c.strokeStyle = '#d8a7a0'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(-12, -6); c.bezierCurveTo(-34, 2, -30, -24, -44 + Math.sin(t * 2) * 3, -20); c.stroke();
    fillEll(c, -5, -2, 8, 3.6, '#d8a7a0'); fillEll(c, 9, -2, 8, 3.6, '#d8a7a0'); fillEll(c, 0, -19, 15, 18 + b, '#aba4a2'); rrect(c, -7, -29 + b, 19, 24, 7); c.fillStyle = '#f6ecd6'; c.fill(); line(c, -5, -29 + b, -9, -36 + b, '#f6ecd6', 3);
    fillEll(c, -10, -55 + b, 10.5, 11, '#aba4a2'); fillEll(c, -10, -54 + b, 6.5, 7, '#e8b9b4'); fillEll(c, 14, -56 + b, 9.5, 10.5, '#b8b1af'); fillEll(c, 14, -55 + b, 6, 6.5, '#e8b9b4'); fillEll(c, 4, -42 + b, 15, 13, '#b8b1af'); fillEll(c, 14, -37 + b, 8, 6, '#dcd6d2'); fillEll(c, 21, -39 + b, 2.8, 2.4, '#c9747a'); eye(9, -44 + b, 2.4);
    c.strokeStyle = 'rgba(90,80,80,.6)'; c.lineWidth = 0.9; for (const k of [-2, 1, 4]) { c.beginPath(); c.moveTo(16, -36 + k + b); c.lineTo(31, -38 + k * 2 + b); c.stroke(); } if (talk > 0) fillEll(c, 17, -32 + b, 2.6, 2, '#8d4a4a'); line(c, 11, -22, 20, -16 + b, '#aba4a2', 5); fillEll(c, 2, -24 + b, 2, 2, '#e0cfa4');
  } else {
    const b = Math.sin(t * 1.8) * 1.2; c.lineCap = 'round'; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { c.strokeStyle = '#b5503a'; c.lineWidth = 4; c.beginPath(); c.moveTo(s * 14, -11); c.quadraticCurveTo(s * (28 + i * 3), -18 + i * 5, s * (26 + i * 7), 0); c.stroke(); }
    for (const s of [-1, 1]) { const w = s > 0 ? Math.sin(t * 2.4) * 3 : 0; line(c, s * 18, -18, s * 32, -28 + w, '#c95c43', 6); c.save(); c.translate(s * 36, -37 + w); fillEll(c, 0, 0, 10, 11, '#e07a5c'); c.fillStyle = '#b5503a'; c.beginPath(); c.moveTo(0, -1); c.lineTo(-4, -14); c.lineTo(4 + Math.sin(t * 3) * 1.4, -14); c.fill(); c.restore(); }
    fillEll(c, 0, -16 + b, 26, 16, '#e07a5c'); fillEll(c, 0, -10 + b, 19, 8, '#f3c9a4'); for (const s of [-1, 1]) { line(c, s * 8, -28 + b, s * 9, -38 + b, '#c95c43', 4); fillEll(c, s * 9, -41 + b, 5.6, 5.6, '#fffbe9'); eye(s * 9 + 1, -41 + b, 2.6); } c.strokeStyle = '#9a3f2e'; c.lineWidth = 2; c.beginPath(); c.arc(0, -16 + b, 7, 0.3, Math.PI - 0.3); c.stroke(); if (talk > 0) fillEll(c, 0, -10 + b, 4, 3, '#8d3a30');
    c.fillStyle = '#34507a'; c.beginPath(); c.ellipse(0, -51 + b, 15, 4, 0, 0, TAU); c.fill(); rrect(c, -12, -65 + b, 24, 14, 5); c.fillStyle = '#f7f0df'; c.fill(); fillEll(c, 0, -57 + b, 3, 3, '#e0b04e');
  }
}
