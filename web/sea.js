'use strict';
// The open sea past the lighthouse: kelp forest, coral reef, frost bay and the starry deep.

const jellies = Array.from({ length: 16 }, (_, i) => ({ hx: 26250 + i * 122 + hash(i) * 60, hy: 130 + hash(i + 3) * 780, x: 0, y: 0, r: 17 + hash(i + 7) * 15, ph: i * 1.9, cd: 0, col: ['#8fd3ff', '#d7a6ff', '#ffb3d1', '#9ff0d8'][i % 4] }));
const iceBlocks = [24535, 24615, 24800, 24868].map((x, i) => ({ x, y: groundY(x), m: 1, t: 0, i, gift: ['flower', 'shell', 'cherry', 'shell'][i] }));
const CHEST = { x: 22760, y: groundY(22760), sand: 1 };
const WHALE = { spout: 0, t: 8 };
let duetT = 0;
const aurora = Object.assign(document.createElement('canvas'), { width: 120, height: 60 });

function seaTargets(add) {
  for (const b of iceBlocks) if (b.m > 0) add(b.x, b.y - 22, 28, () => {
    b.m -= 0.028; if (b.m > 0) return; b.m = 0; b.t = rand(150, 220); sound.play('chime'); give(b.gift, 1, b.x, b.y - 30); burst('drop', b.x, b.y - 24, 16, 150, 0.8, 3); burst('spark', b.x, b.y - 24, 12, 90, 1, 3, '#eafaff'); bus.emit('thaw');
  }, false);
  if (!S.flags.chest) add(CHEST.x, CHEST.y - 14, 44, () => {
    CHEST.sand -= 0.018; if (Math.random() < 0.4) part('dust', CHEST.x + rand(-34, 34), CHEST.y - 12, rand(-50, 50), -rand(10, 60), 0.8, rand(5, 9), '#e2cf9f'); if (CHEST.sand > 0) return;
    S.flags.chest = true; sound.play('level'); otter.joy = 3; give('pearl', 2, CHEST.x, CHEST.y - 60); give('crystal', 3, CHEST.x, CHEST.y - 60); burst('spark', CHEST.x, CHEST.y - 30, 26, 150, 1.4, 4, '#ffe2a0'); bus.emit('chest'); UI.dirty = true; saveGame();
  }, true);
}
function updateSea(dt) {
  for (const j of jellies) {
    j.cd -= dt; j.x = j.hx + Math.sin(G.t * 0.2 + j.ph) * 50; j.y = j.hy + Math.sin(G.t * 0.5 + j.ph * 2) * 46 + (j.cd > 0 ? j.cd * 16 : 0);
    if (j.cd <= 0 && otter.mode === 'swim' && hypot(j.x - otter.x, j.y - otter.y) < j.r + 15) { j.cd = 1.4; otter.vy = -430; otter.joy = 0.8; sound.play('boing', 24 / j.r); burst('spark', j.x, j.y, 9, 80, 0.9, 3, j.col); bus.emit('jelly'); }
  }
  for (const b of iceBlocks) if (b.m <= 0) { b.t -= dt; if (b.t < 0) b.m = 1; }
  WHALE.t -= dt; WHALE.spout -= dt;
  const near = Math.abs(otter.x - FRIENDS.wilma.x) < 620;
  if (near && squirt.on && otter.floating > 0.9) { WHALE.spout = Math.max(WHALE.spout, 1); duetT += dt; if (duetT > 1) { duetT -= 1; bus.emit('duet'); part('heart', FRIENDS.wilma.x + rand(-80, 80), -110, 0, -30, 1.6, 9, '#f3a6b4'); } }
  if (WHALE.t < 0) { WHALE.t = rand(11, 19); WHALE.spout = 2.2; if (near) sound.play('whale'); }
  if (WHALE.spout > 0 && Math.abs(G.cam.x - FRIENDS.wilma.x) < 1000 && Math.random() < dt * 40) part('drop', FRIENDS.wilma.x - 62 + rand(-34, 34), -rand(120, 190), rand(-70, 70), rand(-40, 40), 0.9, 2.6);
  if (G.cam.x > 23300 && G.cam.x < 26300 && Math.random() < dt * 26) part('snow', G.cam.x + rand(-0.6, 0.6) * G.view.w, -rand(240, 420), rand(-24, 4), rand(34, 60), 12, rand(1.6, 3.4), '#ffffff');
}

// ---- Behind the water
function drawSeaSky(c, L, w) {
  const x0 = G.cam.x, cold = smooth(22600, 24000, x0) * (1 - poleHere()) * (1 - smooth(WARM - 900, WARM + 200, x0)), n = sky.night;
  if (cold <= 0.01) return; // the North Pole has northern lights of its own
  const ice = cold * smooth(27000, 25600, x0);
  if (n > 0.35) { // northern lights
    // painted very small, then stretched, so the curtains stay soft
    const W = aurora.width, H = aurora.height, a = aurora.getContext('2d'); a.clearRect(0, 0, W, H); a.globalCompositeOperation = 'lighter';
    for (let b = 0; b < 3; b++) for (let i = 0; i < W; i++) { const q = i / W * 9 + x0 * 0.0006, y = H * (0.72 - b * 0.15) + Math.sin(q * 1.1 + G.t * 0.16 + b * 2) * 7 + Math.sin(q * 2.7 - G.t * 0.2) * 2.5, h = 20 + Math.sin(q * 2 + b) * 7, k = 0.16 + 0.2 * (0.5 + 0.5 * Math.sin(q * 3.1 + G.t * 0.5 + b * 1.7)), g = a.createLinearGradient(0, y - h, 0, y + 7), col = ['#5ff0b8', '#6fc8ff', '#b98cff'][b]; g.addColorStop(0, css(col, 0)); g.addColorStop(0.78, css(col, k)); g.addColorStop(1, css(col, 0)); a.fillStyle = g; a.fillRect(i, y - h, 1, h + 7); }
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = clamp(cold * (n - 0.35) * 1.5, 0, 1); c.drawImage(aurora, L - 20, -470, w + 40, 420); c.restore();
  }
  if (ice > 0.02) { c.globalAlpha = ice; for (const [par, h, st, a] of [[0.1, 70, 230, 0.45], [0.24, 46, 300, 0.8]]) { const off = x0 * par; for (let i = Math.floor(off / st) - 1; i < (off + w) / st + 1; i++) { const x = L + i * st + hash(i) * st * 0.6 - off, s = (0.6 + hash(i + 4) * 0.9) * h; c.fillStyle = css(mixArr(sky.hor, mixArr('#ffffff', '#31456e', n), a)); c.beginPath(); c.moveTo(x - s * 1.4, 6); c.lineTo(x - s * 0.8, -s * 0.8); c.lineTo(x - s * 0.1, -s * 1.5); c.lineTo(x + s * 0.4, -s * 0.9); c.lineTo(x + s * 0.9, -s * 1.05); c.lineTo(x + s * 1.5, 6); c.fill(); c.fillStyle = css(mixArr(sky.hor, mixArr('#a9d6ea', '#22365e', n), a)); c.beginPath(); c.moveTo(x - s * 0.1, -s * 1.5); c.lineTo(x + s * 0.4, -s * 0.9); c.lineTo(x + s * 0.1, 6); c.lineTo(x - s * 0.5, 6); c.fill(); } } c.globalAlpha = 1; }
}
function drawKelp(c, L, R, front) {
  if (R < 18700 || L > 21200) return;
  c.lineCap = 'round';
  for (let i = 0; i < 40; i++) {
    const x = 18770 + i * 57 + hash(i) * 36; if ((i % 6 === 2) !== front || x < L - 80 || x > R + 80) continue;
    const g = groundY(x) + 4, top = 16 + hash(i + 9) * 130, n = Math.floor((g - top) / 44), X = y => x + Math.sin(G.t * 0.7 + y * 0.008 + i) * 22 * (g - y) / g;
    c.globalAlpha = front ? 0.62 : 1; c.strokeStyle = front ? '#39552f' : mix('#7a8a3e', '#2f5a4e', hash(i + 2) * 0.7); c.lineWidth = front ? 9 : 6; c.beginPath(); for (let y = g; y >= top; y -= 24) y === g ? c.moveTo(X(y), y) : c.lineTo(X(y), y); c.stroke();
    for (let j = 1; j <= n; j++) { const y = g - j * 44, s = j % 2 ? 1 : -1, w = Math.sin(G.t * 1.1 + j + i) * 0.18, px = X(y); fillEll(c, px + s * 7, y, 5, 6.5, front ? '#4d6b38' : mix('#b7a94a', '#4c7a5c', hash(i + 2) * 0.6)); c.save(); c.translate(px + s * 9, y); c.rotate(s * (-0.45 + w)); c.fillStyle = front ? '#42603a' : mix(j % 3 ? '#8d9a44' : '#a0a94f', '#3a6a58', hash(i + 2) * 0.7); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(s * 16, -13, s * 40, -8, s * 56, 4); c.bezierCurveTo(s * 38, 8, s * 16, 8, 0, 0); c.fill(); c.restore(); }
  }
  c.globalAlpha = 1;
}
function drawReef(c, L, R) {
  if (R < 20900 || L > 23700) return;
  const pal = ['#e8735f', '#f2a65e', '#d9709c', '#9c7ad0', '#58b0a0', '#f0c766']; c.lineCap = 'round';
  for (let i = 0; i < 54; i++) {
    const x = 20980 + i * 49 + hash(i) * 34, g = groundY(x); if (x < L - 80 || x > R + 80 || g < 50 || Math.abs(x - CHEST.x) < 95) continue;
    const s = 0.7 + hash(i + 3) * 0.75, d = clamp(g / 1000, 0, 0.5), A = mix(pal[i % 6], '#27506e', d), B = mix(pal[i % 6], '#ffffff', 0.28), k = Math.floor(hash(i + 11) * 4), sw = Math.sin(G.t * 0.9 + i) * 5;
    c.save(); c.translate(x, g + 4); c.scale(s, s);
    if (k === 0) { const br = (px, py, a, l, w) => { const ex = px + Math.cos(a) * l, ey = py + Math.sin(a) * l; line(c, px, py, ex, ey, A, w); if (l > 13) { br(ex, ey, a - 0.5, l * 0.7, w * 0.75); br(ex, ey, a + 0.45, l * 0.72, w * 0.75); } else fillEll(c, ex, ey, 3, 3, B); }; br(0, 0, -1.57, 32, 10); } else if (k === 1) { fillEll(c, 0, -15, 33, 23, A); c.strokeStyle = B; c.lineWidth = 2; for (let j = 0; j < 4; j++) { c.beginPath(); c.arc(-18 + j * 12, -15, 9, 3.3, 5.9); c.stroke(); } } else if (k === 2) for (const [dx, h] of [[-18, 34], [0, 54], [17, 40]]) { rrect(c, dx - 8, -h, 16, h + 4, 7); c.fillStyle = A; c.fill(); fillEll(c, dx, -h + 2, 8, 4, B); fillEll(c, dx, -h + 2.5, 5, 2.4, '#5a3350'); } else { for (let j = -5; j <= 5; j++) { c.strokeStyle = j % 2 ? A : B; c.lineWidth = 4.5; c.beginPath(); c.moveTo(j * 1.6, 0); c.quadraticCurveTo(j * 4, -24, j * 7.4 + sw, -44 + Math.abs(j) * 3); c.stroke(); } }
    c.restore();
  }
  // The chest, half asleep in the sand
  { const { x, sand } = CHEST, y = CHEST.y + 4, open = S.flags.chest; c.save(); c.translate(x, y); c.rotate(-0.08); rrect(c, -30, -27, 60, 30, 4); c.fillStyle = '#8a5a38'; c.fill(); for (const k of [-19, 19]) { c.fillStyle = '#d9a441'; c.fillRect(k - 3, -27, 6, 30); } if (open) { fillEll(c, 0, -28, 25, 7, '#4a2f22'); for (let i = 0; i < 7; i++) fillEll(c, -18 + i * 6, -30 - (i % 3) * 2, 4, 4, i % 2 ? '#ffe08a' : '#f7eef2'); } c.save(); c.translate(-30, -27); c.rotate(open ? -1.1 : 0); c.fillStyle = '#a06c44'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -8); c.quadraticCurveTo(30, -27, 60, -8); c.lineTo(60, 0); c.fill(); c.fillStyle = '#d9a441'; c.fillRect(27, -17, 7, 17); c.restore(); c.restore(); if (!open) { const s = clamp(sand, 0, 1); fillEll(c, x, y + 2, 62, 8 + 26 * s, mix('#d8c08a', '#5c7480', 0.25)); if (Math.sin(G.t * 1.7) > 0.4) fillEll(c, x + 12, y - 14 - 12 * s, 2.4, 2.4, '#fff4c4'); } }
}
function drawFrost(c, L, R) {
  if (R < 23600 || L > 26100) return;
  const n = sky.night * 0.5, a = Math.max(23650, L - 20), b = Math.min(26000, R + 20);
  c.lineCap = c.lineJoin = 'round'; for (const [w, col, o] of [[26, mix('#bfe0ee', '#3a5078', n), 7], [17, mix('#ffffff', '#8ea6cf', n), 1]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); let on = false; for (let x = a; x <= b; x += 10) { const y = groundY(x); if (y < -4) { on ? c.lineTo(x, y + o) : c.moveTo(x, y + o); on = true; } else on = false; } c.stroke(); }
  for (const [x, s] of [[24465, 0.9], [24925, 1.15]]) { const y = groundY(x) + 4; c.fillStyle = mix('#7a5338', '#2d2c40', n); c.fillRect(x - 5 * s, y - 18 * s, 10 * s, 20 * s); for (let i = 0; i < 3; i++) { const t = y - (14 + i * 27) * s, w = (40 - i * 9) * s; c.fillStyle = mix('#4f7f6c', '#24405a', n); c.beginPath(); c.moveTo(x - w, t); c.lineTo(x, t - 44 * s); c.lineTo(x + w, t); c.fill(); c.fillStyle = mix('#ffffff', '#93aad0', n); c.beginPath(); c.moveTo(x - w * 0.55, t - 20 * s); c.lineTo(x, t - 45 * s); c.lineTo(x + w * 0.55, t - 20 * s); c.quadraticCurveTo(x + w * 0.2, t - 14 * s, x, t - 21 * s); c.quadraticCurveTo(x - w * 0.25, t - 13 * s, x - w * 0.55, t - 20 * s); c.fill(); } }
}
function drawIceBlock(c, b) {
  const m = b.m > 0 ? b.m : 0; if (!m) { fillEll(c, b.x, b.y + 1, 22, 3.5, 'rgba(150,205,225,.6)'); return; }
  const w = 23 * (0.6 + m * 0.4), h = 44 * (0.35 + m * 0.65), y = b.y + 2; c.save(); c.translate(b.x, y); c.save(); c.translate(0, -h * 0.45); c.scale(0.85, 0.85); icon[b.gift](c, 0, 0, 0.72); c.restore(); rrect(c, -w, -h, w * 2, h, 7); c.fillStyle = 'rgba(176,224,242,.62)'; c.fill(); c.strokeStyle = 'rgba(245,253,255,.95)'; c.lineWidth = 2.4; c.stroke(); line(c, -w + 8, -h + 9, -w + 8, -h * 0.45, 'rgba(255,255,255,.9)', 3); line(c, w - 12, -h + 8, w - 20, -h + 20, 'rgba(255,255,255,.6)', 2); c.restore();
}
function drawIce(c, p) {
  const n = sky.night * 0.45, w = p.w / 2, d = 90 + p.w * 0.5; c.fillStyle = mix('#8cc9e2', '#2b4670', n); c.beginPath(); c.moveTo(-w, 8); c.lineTo(w, 8); c.lineTo(w * 0.86, d * 0.5); c.lineTo(w * 0.3, d); c.lineTo(-w * 0.25, d * 0.8); c.lineTo(-w * 0.8, d * 0.42); c.fill(); c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.moveTo(-w * 0.7, 12); c.lineTo(-w * 0.1, 12); c.lineTo(-w * 0.2, d * 0.7); c.lineTo(-w * 0.6, d * 0.4); c.fill();
  rrect(c, -w - 3, 0, p.w + 6, -p.y + 8, 7); c.fillStyle = mix('#cdebf5', '#4d6793', n); c.fill(); rrect(c, -w - 4, -2, p.w + 8, 12, 6); c.fillStyle = mix('#ffffff', '#93aad0', n); c.fill();
}
function drawStars(c, L, R) {
  if (R < 26000 || L > 29400) return;
  for (let i = 0; i < 44; i++) { const x = 26150 + i * 43 + hash(i) * 30, g = groundY(x); if (x < L - 20 || x > R + 20 || g < 480) continue; const p = 0.5 + 0.5 * Math.sin(G.t * 1.4 + i * 1.7), y = g - 3; c.fillStyle = css(['#ffe9a0', '#a8e6ff', '#e6bdff'][i % 3], 0.5 + p * 0.5); c.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU + hash(i + 2), r = k % 2 ? 2.8 : 7; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.7); } c.fill(); }
  // Star Island
  if (R > 28300) { const n = sky.night * 0.45; for (const [x, s, l] of [[28540, 1, -1], [28700, 1.25, 1]]) { const y = groundY(x) + 4, sw = Math.sin(G.t * 0.7 + x) * 4, tx = x + l * 34 * s + sw, ty = y - 150 * s; c.strokeStyle = mix('#9a7048', '#2d2c40', n); c.lineWidth = 12 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - l * 6, y - 80 * s, tx, ty); c.stroke(); for (let i = 0; i < 6; i++) { const a = [-2.9, -0.25, -2.5, -0.65, -2.1, -1.05][i], q = 68 * s; c.fillStyle = mix(i % 2 ? '#6fa050' : '#83b65c', '#25405a', n); c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(tx + Math.cos(a) * q * 0.7, ty + Math.sin(a) * q * 0.9 - 14, tx + Math.cos(a) * q * 1.15, ty + Math.sin(a) * q * 0.4 + 26 * s); c.quadraticCurveTo(tx + Math.cos(a) * q * 0.55, ty + Math.sin(a) * q * 0.5 + 4, tx, ty); c.fill(); } for (const k of [-6, 5]) fillEll(c, tx + k, ty + 8, 6 * s, 6 * s, mix('#8a5a38', '#2a2940', n)); }
    const x = 28618, y = groundY(x) + 2; for (const k of [-14, 0, 14]) line(c, x, y - 40, x + k, y, mix('#7c5535', '#2a2940', n), 4); c.save(); c.translate(x, y - 46); c.rotate(-0.75); rrect(c, -22, -7, 50, 14, 5); c.fillStyle = mix('#d9a441', '#4a4660', n); c.fill(); rrect(c, 24, -9, 9, 18, 3); c.fillStyle = mix('#b9523f', '#3a2f4c', n); c.fill(); c.restore(); }
}
function drawJelly(c, j) {
  const p = Math.sin(G.t * 1.9 + j.ph), w = j.r * (1 + p * 0.1), h = j.r * (0.82 - p * 0.1) * (j.cd > 1 ? 0.6 : 1); c.save(); c.translate(j.x, j.y); c.lineCap = 'round';
  for (let i = -2; i <= 2; i++) { c.strokeStyle = css(j.col, 0.6); c.lineWidth = 2.4; c.beginPath(); c.moveTo(i * w * 0.34, 2); c.bezierCurveTo(i * w * 0.4 + Math.sin(G.t * 2 + i + j.ph) * 7, j.r * 0.8, i * w * 0.3 - Math.sin(G.t * 2 + i + j.ph) * 8, j.r * 1.5, i * w * 0.36, j.r * (2.1 + (i % 2) * 0.3)); c.stroke(); }
  c.fillStyle = css(j.col, 0.78); c.beginPath(); c.moveTo(-w, 3); c.bezierCurveTo(-w, -h * 1.6, w, -h * 1.6, w, 3); c.quadraticCurveTo(w * 0.5, 9, 0, 4); c.quadraticCurveTo(-w * 0.5, 9, -w, 3); c.fill(); fillEll(c, -w * 0.35, -h * 0.6, w * 0.24, h * 0.18, 'rgba(255,255,255,.7)', -0.5);
  fillEll(c, -w * 0.22, -h * 0.1, 1.8, 2.2, '#34406a'); fillEll(c, w * 0.22, -h * 0.1, 1.8, 2.2, '#34406a'); c.strokeStyle = '#34406a'; c.lineWidth = 1.2; c.beginPath(); c.arc(0, -h * 0.06, 2.6, 0.3, Math.PI - 0.3); c.stroke(); c.restore();
}

// ---- Neighbours at sea
function drawSeaFriend(c, id, p, t, talk, eye) {
  if (id === 'nori') { // a sea otter, wrapped in kelp so she does not drift off
    const party = p.x < 0, b = party ? -14 : surfaceY(p.x) + Math.sin(t * 1.3) * 2, F = '#8f7358', D = '#6b5441', P = '#f0e2c8'; c.save(); c.translate(0, b); c.rotate(Math.sin(t * 0.8) * 0.04);
    c.fillStyle = D; blob(c, [[-34, 0], [-52, 5 + Math.sin(t * 1.5) * 3], [-68, 2], [-50, -4]]); c.fill(); c.fillStyle = F; blob(c, [[-40, 2], [-24, 13], [6, 14], [30, 9], [36, -3], [20, -14], [-6, -17], [-30, -12]]); c.fill(); c.fillStyle = '#b79a7a'; blob(c, [[-28, -6], [-8, 1], [14, 2], [28, -4], [16, -12], [-6, -15], [-26, -11]]); c.fill();
    for (const [x, w] of [[-20, 8], [-8, 9], [6, 8]]) { c.strokeStyle = x === -8 ? '#8d9a44' : '#6f8040'; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 6, 13); c.quadraticCurveTo(x - 2, -8, x + 5, -14); c.stroke(); }
    const u = (t * 0.9) % 1, s = [8 + u * 12 * (Math.floor(t * 0.9) % 2 ? 1 : -1), -22 - 110 * u * (1 - u)]; drawStone(c, 'river', s[0], s[1], 0.85, t * 5); fillEll(c, 16, -15, 9, 4, D, -0.7); fillEll(c, 1, -16, 9, 4, D, 0.6);
    c.translate(42, -9); fillEll(c, -4, -11, 4, 4, D); fillEll(c, 8, -11, 4, 4, D); fillEll(c, 2, 0, 15, 13, P); fillEll(c, 8, 4, 8, 6, '#fff6e2'); fillEll(c, 9, 0.5, 4.4, 3.2, '#3a2a24'); eye(-1, -3, 2.2); eye(13, -4, 1.9); c.strokeStyle = '#6b5441'; c.lineWidth = 1.5; c.beginPath(); c.arc(8, 5, 3.6, 0.3, 2.7); c.stroke(); if (talk > 0) fillEll(c, 8, 8.5, 2.8, 2, '#b9574e'); fillEll(c, 0, 3, 3, 2, 'rgba(230,130,110,.5)'); c.restore();
  } else if (id === 'ollie') {
    const b = Math.sin(t * 1.5) * 1.5, A = '#e0795f', B = '#c4604d'; c.lineCap = 'round'; for (let i = 0; i < 6; i++) { const s = i < 3 ? -1 : 1, k = i % 3, w = Math.sin(t * 1.7 + i) * 4; c.strokeStyle = k === 1 ? A : B; c.lineWidth = 11 - k; c.beginPath(); c.moveTo(s * (6 + k * 4), -16); c.bezierCurveTo(s * (20 + k * 9), -8, s * (20 + k * 11), 2, s * (32 + k * 11), -2); c.quadraticCurveTo(s * (42 + k * 11), -5, s * (38 + k * 10), -14 + w); c.stroke(); }
    fillEll(c, 0, -20, 22, 17, A); c.fillStyle = A; blob(c, [[-20, -26], [-28, -54 + b], [-12, -78 + b], [14, -78 + b], [28, -54 + b], [20, -26]]); c.fill(); fillEll(c, -10, -66 + b, 5, 4, '#f0a48c'); fillEll(c, 10, -70 + b, 4, 3, '#f0a48c'); fillEll(c, 16, -56 + b, 3, 2.4, '#f0a48c');
    for (const s of [-1, 1]) { fillEll(c, s * 9, -36, 8, 8.6, '#fff6e6'); eye(s * 9 + 1.5, -35, 3.6); } c.strokeStyle = '#8d3a30'; c.lineWidth = 2; c.beginPath(); c.arc(1, -25, 5, 0.3, Math.PI - 0.3); c.stroke(); if (talk > 0) fillEll(c, 1, -20, 3.6, 2.6, '#8d3a30'); fillEll(c, -16, -27, 3.6, 2.2, 'rgba(255,190,170,.7)'); fillEll(c, 18, -27, 3.6, 2.2, 'rgba(255,190,170,.7)');
    c.strokeStyle = '#34507a'; c.lineWidth = 1.8; ell(c, 10.5, -36, 10.5, 10.5); c.stroke(); line(c, 20, -33, 24, -18, '#34507a', 1.4);
  } else if (id === 'percy') {
    const b = Math.sin(t * 2) * 1, w = Math.sin(t * 2.2) * 0.14; fillEll(c, -8, -2, 9, 4, '#e59a3d'); fillEll(c, 9, -2, 9, 4, '#e59a3d'); fillEll(c, 0, -30, 22, 29 + b, '#3d4f6e'); fillEll(c, 4, -26, 16, 24 + b, '#fbf8ee');
    for (const s of [-1, 1]) { c.save(); c.translate(s * 19, -42); c.rotate(s * (-0.25) + (s > 0 ? -w : w)); fillEll(c, 0, 14, 5.6, 17, '#33445f'); c.restore(); } fillEll(c, 2, -64 + b, 17, 16, '#3d4f6e'); fillEll(c, 8, -62 + b, 11, 11, '#fbf8ee'); eye(7, -66 + b, 2.4);
    c.fillStyle = '#e59a3d'; c.beginPath(); c.moveTo(16, -65 + b); c.lineTo(30, -60 + b + talk * 1.5); c.lineTo(15, -56 + b); c.fill(); fillEll(c, 4, -58 + b, 3.2, 2.2, 'rgba(236,140,140,.6)'); line(c, -13, -50 + b, 16, -49 + b, '#b9523f', 8); c.strokeStyle = '#a24434'; c.lineWidth = 8; c.beginPath(); c.moveTo(-9, -48 + b); c.quadraticCurveTo(-17, -42, -16 + Math.sin(t * 2) * 2, -28); c.stroke(); fillEll(c, 14, -25, 5.5, 4.4, '#8fd0ea'); fillEll(c, 12.8, -26.4, 1.8, 1.2, '#f2fcff');
  } else { // Wilma is far too big to turn around for everybody
    const b = surfaceY(p.x) + Math.sin(t * 0.7) * 5, A = '#5b7fa6', B = '#466788', tl = Math.sin(t * 0.8) * 8; c.save(); c.translate(0, b);
    c.fillStyle = B; c.beginPath(); c.moveTo(170, 14); c.bezierCurveTo(220, 10, 236, -8 + tl, 250, -36 + tl); c.bezierCurveTo(262, -60 + tl, 296, -62 + tl, 306, -50 + tl); c.bezierCurveTo(288, -42 + tl, 280, -34 + tl, 276, -24 + tl); c.bezierCurveTo(292, -30 + tl, 312, -24 + tl, 318, -10 + tl); c.bezierCurveTo(290, -8 + tl, 262, -2 + tl, 250, 20); c.bezierCurveTo(230, 52, 190, 62, 160, 60); c.fill();
    c.fillStyle = A; c.beginPath(); c.moveTo(-212, 20); c.bezierCurveTo(-214, -52, -120, -78, -20, -72); c.bezierCurveTo(70, -66, 150, -34, 214, 14); c.bezierCurveTo(170, 78, 40, 112, -70, 102); c.bezierCurveTo(-160, 94, -210, 70, -212, 20); c.fill();
    c.save(); c.clip(); c.fillStyle = '#e6edf0'; c.beginPath(); c.moveTo(-216, 34); c.bezierCurveTo(-150, 52, -60, 50, 60, 84); c.lineTo(40, 130); c.lineTo(-230, 130); c.fill(); for (let i = 0; i < 6; i++) { c.strokeStyle = '#b9cad6'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-206 + i * 4, 48 + i * 10); c.quadraticCurveTo(-110, 58 + i * 11, -10 + i * 8, 76 + i * 9); c.stroke(); } for (let i = 0; i < 13; i++) fillEll(c, -90 + hash(i) * 210, -60 + hash(i + 4) * 54, 3 + hash(i + 8) * 4, 2.4 + hash(i + 8) * 3, 'rgba(255,255,255,.22)'); c.restore();
    c.strokeStyle = B; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-210, 32); c.bezierCurveTo(-176, 46, -140, 44, -116, 28); c.stroke(); if (talk > 0) fillEll(c, -186, 42, 13, 5, '#7d4a58'); fillEll(c, -108, 8, 7, 7.6, '#fffaf0'); eye(-109, 9, 5); fillEll(c, -122, 28, 9, 5, 'rgba(240,160,170,.45)'); c.fillStyle = B; c.save(); c.translate(-52, 70); c.rotate(0.5 + Math.sin(t) * 0.12); fillEll(c, 34, 8, 44, 13, B); c.restore();
    if (WHALE.spout > 0) { const k = Math.min(1, WHALE.spout * 2), h = 120 * k; for (const [w, col] of [[9, 'rgba(122,196,206,.75)'], [4.5, 'rgba(240,253,252,.95)']]) for (const s of [-1, -0.45, 0.45, 1]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-62, -74); c.bezierCurveTo(-62 + s * 5, -74 - h, -62 + s * 34, -84 - h * 1.1, -62 + s * 46, -74 - h * 0.45 + Math.sin(t * 16 + s) * 3); c.stroke(); } }
    c.restore();
  }
}
