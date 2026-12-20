'use strict';
// Four seasons, three days each. They colour the land and bring their own fish, fun and weather.

const SEASONS = [
  { name: 'Spring', text: 'Everything is in a hurry to bloom' }, { name: 'Summer', text: 'Warm stones and long evenings' },
  { name: 'Autumn', text: 'The trees have changed their minds about green' }, { name: 'Winter', text: 'The river is wearing white' },
];
const SEASON_DAYS = 3;
const dayOfYear = day => (((day - S.season0) % 12) + 12) % 12;
const seasonNow = () => Math.floor(dayOfYear(S.day) / SEASON_DAYS);
const season = { w: null, now: null }; // w: how much of each season is showing
const leafy = { grass: rgb('#7fa650'), blade: rgb('#96bd62'), trees: null };
const snowy = () => (season.w ? season.w[3] : 0);

const blend4 = list => [0, 1, 2].map(i => season.w.reduce((n, w, k) => n + w * toArr(list[k])[i], 0));
const GRASS = ['#86b552', '#7fa650', '#b39a4c', '#e6eef2'], BLADE = ['#a2cf68', '#96bd62', '#cbb463', '#ffffff'];
// Three kinds of trees, each with a dark, a middle and a light green (or whatever the season prefers)
const LEAVES = [
  [['#79a955', '#95c168', '#bfdc8c'], ['#6f9a55', '#86b164', '#a0c777'], ['#b45a38', '#d07b42', '#e8a35a'], ['#bccdd8', '#dce7ee', '#ffffff']],
  [['#8aab58', '#a7c46c', '#d0e09a'], ['#8c9c4c', '#a6b45c', '#c6cd7c'], ['#c98a4e', '#dba35c', '#ecc07a'], ['#c3d0d8', '#e0e9ee', '#ffffff']],
  [['#dc8fa6', '#eeb0c1', '#fad6de'], ['#d486a0', '#e7a5b9', '#f5cbd6'], ['#b5525f', '#cc6b74', '#e59a92'], ['#cbc3d6', '#e5deeb', '#fbf8ff']],
];
// The seasons tint the sky and the hills after the time of day has had its say
function seasonSky() {
  if (!season.w) season.w = [0, 1, 2, 3].map(i => +(i === seasonNow()));
  const w = season.w, d = 1 - sky.night * 0.85, dw = 1 - sky.night * 0.62, t = (k, c, a) => { if (a > 0.004) sky[k] = mixArr(sky[k], c, a); };
  t('hf', '#c4e2b0', 0.35 * w[0] * d); t('hm', '#9fcf86', 0.42 * w[0] * d); t('tn', '#74b35a', 0.42 * w[0] * d); t('hor', '#fdeee6', 0.3 * w[0] * d);
  t('hf', '#e2b98e', 0.5 * w[2] * d); t('hm', '#cf8f55', 0.56 * w[2] * d); t('tn', '#b4763d', 0.56 * w[2] * d); t('hor', '#ffe2ba', 0.4 * w[2] * d);
  t('hf', '#e6eef3', 0.72 * w[3] * dw); t('hm', '#d2dfe7', 0.74 * w[3] * dw); t('tn', '#b5c8d3', 0.72 * w[3] * dw); t('top', '#a9c6d9', 0.45 * w[3] * d); t('hor', '#eef3f6', 0.55 * w[3] * d); t('wt', '#93cbd3', 0.35 * w[3] * d);
  leafy.grass = blend4(GRASS); leafy.blade = blend4(BLADE); leafy.trees = LEAVES.map(kind => [0, 1, 2].map(i => blend4(kind.map(s => s[i]))));
}

// ---- Winter: sheets of ice to slide on
const SHEETS = [[1240, 190], [2545, 170], [4800, 210], [5630, 250], [6230, 190], [12420, 230], [14210, 240], [16480, 270]].map(([x, w]) => ({ x, w, y: -5, type: 'sheet' }));
const iceOut = () => snowy() > 0.6;
const onIce = () => otter.mode === 'land' && otter.landedPlat && otter.landedPlat.type === 'sheet';

// ---- Autumn: heaps of leaves. Winter: snow for building otters. Summer: sunflowers.
const PILES = [2150, 3960, 7060, 10915, 11965, 14905, 15100].map((x, i) => ({ x, k: 1, t: 0, i }));
const SNOWSPOTS = [2125, 3950, 7010, 11085, 12000, 15120, 18230];
const SUNFLOWERS = [2075, 2320, 3925, 6960, 7215, 10850, 11105, 11915, 14960, 15140];
const snowNear = () => {
  if (seasonNow() !== 3 || otter.mode !== 'land') return null;
  for (let i = 0; i < SNOWSPOTS.length; i++) { const d = Math.abs(SNOWSPOTS[i] - otter.x); if (d < 44 && !S.snowmen.includes(i)) return [d + 12, { key: 'snow' + i, label: 'Build a snow otter', act: () => buildSnow(i) }]; }
  return null;
};
function buildSnow(i) {
  S.snowmen.push(i); sound.play('build'); otter.joy = 2.4; const x = SNOWSPOTS[i], y = groundY(x); burst('dust', x, y - 26, 20, 110, 1, 8, '#ffffff'); bus.emit('snowotter'); UI.dirty = true; saveGame();
}

function updateSeasons(dt) {
  const now = seasonNow();
  if (!season.w || G.title) { season.w = [0, 1, 2, 3].map(i => +(i === now)); season.now = now; } else season.w = season.w.map((w, i) => damp(w, +(i === now), 0.55, dt));
  if (G.title) return;
  if (S.season !== now) {
    const first = S.season === -1; S.season = now; if (now !== 3) S.snowmen = [];
    setTimeout(() => { UI.banner(SEASONS[now].name, SEASONS[now].text); sound.play('chime'); if (first) UI.toast('The river has seasons now', 'Each one lasts three days and brings its own fish.', 'flower'); }, first ? 4200 : 3900); bus.emit('season', { id: now }); UI.dirty = true;
  }
  const o = otter, w = season.w, out = G.inside < 0.5 && G.grot < 0.5 && G.cam.y > -900 && G.cam.x < 17900;
  if (out && w[2] > 0.5) for (const p of PILES) {
    if (p.k < 1) { p.t -= dt; if (p.t < 0) p.k = Math.min(1, p.k + dt * 0.4); } else if (Math.abs(p.x - o.x) < 26 && Math.abs(groundY(p.x) - o.y) < 40 && (Math.abs(o.vx) > 60 || o.vy > 60)) {
      p.k = 0; p.t = 80; o.joy = 1.4; sound.hiss(0.4, 2600, 0.3); bus.emit('leaves'); for (let i = 0; i < 26; i++) part('petal', p.x + rand(-24, 24), groundY(p.x) - rand(4, 20), rand(-90, 90), -rand(30, 130), rand(1.4, 2.8), rand(4, 6.5), pick(['#d07b42', '#b45a38', '#ecc07a', '#c9503f']));
    }
  }
  if (onIce() && Math.abs(o.vx) > 140) { bus.emit('skate', { dt }); if (Math.random() < dt * 14) part('spark', o.x - o.face * 10, o.y, -o.vx * 0.2, -rand(10, 50), 0.5, 2, '#ffffff'); }
  if (now === 1 && o.mode === 'land' && o.x > 0 && o.idle > 2 && sky.night < 0.2 && G.rain < 0.2 && G.grot < 0.5) bus.emit('sunbathe', { dt });
  if (!out) return;
  const { w: vw, h } = G.view, L = G.cam.x - vw / 2, T = G.cam.y - h / 2, fly = (rate, type, size, cols, vx, vy) => { if (T < -40 && Math.random() < dt * rate) { const x = rand(L, L + vw + 200); if (x > 20) part(type, x, Math.max(T, -620) - 5, rand(...vx), rand(...vy), 11, rand(...size), pick(cols)); } };
  if (w[0] > 0.3) fly(2.4 * w[0], 'petal', [3, 4.6], ['#fbe0e6', '#f3a9bc', '#fff6ea'], [-50, -10], [34, 60]);
  if (w[1] > 0.3) fly(1.1 * w[1], 'snow', [1.6, 2.4], ['#ffffff'], [-34, 10], [12, 24]);
  if (w[2] > 0.3) fly(3.6 * w[2], 'petal', [4.4, 6.8], ['#d07b42', '#b45a38', '#ecc07a', '#c9503f'], [-70, -14], [40, 74]);
  if (w[3] > 0.3) fly(20 * w[3] * (1 + G.rain * 2), 'snow', [1.8, 3.8], ['#ffffff'], [-40, 6], [44, 78]);
}

// ================================ Pictures
function drawSheet(c, p) {
  const k = smooth(0.6, 0.95, snowy()), w = p.w / 2 * k, n = sky.night * 0.4; c.globalAlpha = k;
  c.fillStyle = mix('#a9d3e4', '#2f4d72', n, 0.85); blob(c, [[-w, 6], [-w * 0.7, 18], [-w * 0.1, 22], [w * 0.6, 17], [w, 6], [w * 0.5, 3], [-w * 0.5, 3]]); c.fill();
  c.fillStyle = mix('#eef8fc', '#7f95bb', n); blob(c, [[-w - 4, 3], [-w * 0.6, -2], [0, -1], [w * 0.6, -2], [w + 4, 3], [w * 0.6, 8], [0, 10], [-w * 0.6, 8]]); c.fill();
  c.lineCap = 'round'; for (let i = 0; i < 4; i++) { const x = (hash(i + p.x) - 0.5) * p.w * 0.7 * k; line(c, x, 2, x + 22, 4, 'rgba(140,190,215,.7)', 1.5); } c.globalAlpha = 1;
}
function drawSnowOtter(c, x, y, n) {
  const a = mix('#ffffff', '#93a3cf', n), b = mix('#dbe8f0', '#6d7eae', n); c.save(); c.translate(x, y); c.lineCap = 'round';
  fillEll(c, -19, -5, 17, 5, b, 0.1); fillEll(c, 0, -13, 20, 16, b); fillEll(c, 1, -15, 18, 15, a); fillEll(c, 1, -39, 14, 14, a); fillEll(c, 2, -60, 12.5, 11, a); fillEll(c, -6, -69, 3.6, 3.6, a); fillEll(c, 9, -69, 3.6, 3.6, a);
  line(c, -10, -42, -25, -54, '#7a5338', 2.6); line(c, 13, -42, 27, -50, '#7a5338', 2.6); line(c, 27, -50, 31, -57, '#7a5338', 2);
  fillEll(c, 13, -58, 2.8, 2.2, '#2c211d'); fillEll(c, 5, -62, 1.7, 2, '#2c211d'); for (const k of [-34, -40, -46]) fillEll(c, 7, k + 3, 1.6, 1.6, '#4a3a34'); line(c, -10, -49, 13, -49, '#c9503f', 5); line(c, -7, -48, -11, -35, '#b54434', 4.6); c.restore();
}
function drawSeasonThings(c, L, R) {
  if (!season.w || L > 18700) return; const w = season.w, n = sky.night * 0.5;
  for (const p of PILES) if (w[2] > 0.05 && p.k > 0 && p.x > L - 50 && p.x < R + 50) {
    const y = groundY(p.x) + 2, k = p.k * smooth(0.05, 0.6, w[2]); for (let i = 0; i < 34; i++) { const u = hash(i + p.i * 40), q = hash(i * 3 + p.i), dx = (u - 0.5) * 64, h = (1 - Math.pow(Math.abs(u - 0.5) * 2, 1.6)) * 27 * k; fillEll(c, p.x + dx, y - q * h, 6.4 * k, 3.6 * k, mix(['#d07b42', '#b45a38', '#ecc07a', '#c9503f', '#a8772f'][i % 5], '#2a2f50', n), hash(i + 7) * 3); }
  }
  if (w[1] > 0.05) for (let i = 0; i < SUNFLOWERS.length; i++) { const x = SUNFLOWERS[i]; if (x < L - 30 || x > R + 30) continue; const y = groundY(x) + 2, h = (50 + hash(i) * 22) * smooth(0.05, 0.8, w[1]), sw = Math.sin(G.t + i) * 2.4; c.lineCap = 'round'; line(c, x, y, x + sw, y - h, mix('#6d9444', '#28424a', n), 3.4); fillEll(c, x + 7, y - h * 0.45, 8, 3.4, mix('#7fa650', '#2f4a4a', n), -0.5); fillEll(c, x - 6, y - h * 0.3, 8, 3.4, mix('#7fa650', '#2f4a4a', n), 0.5); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; fillEll(c, x + sw + Math.cos(a) * 9, y - h + Math.sin(a) * 9, 5.4, 2.8, mix('#f5c03e', '#6a6384', n), a); } fillEll(c, x + sw, y - h, 6.4, 6.4, mix('#7a4f2c', '#2a2740', n)); }
  if (w[3] > 0.05) {
    const k = smooth(0.05, 0.8, w[3]); c.globalAlpha = k; const white = mix('#ffffff', '#8d9dca', n);
    for (const p of platforms) if (['rock', 'log', 'pillar', 'boat'].includes(p.type) && p.x > L - 160 && p.x < R + 160 && p.x < 17900) { const y = platY(p, p.x), hw = p.w / 2; c.fillStyle = white; blob(c, [[p.x - hw - 2, y + 5], [p.x - hw * 0.7, y - 5], [p.x, y - 7], [p.x + hw * 0.7, y - 5], [p.x + hw + 2, y + 5], [p.x + hw * 0.4, y + 8], [p.x - hw * 0.3, y + 6]]); c.fill(); }
    SNOWSPOTS.forEach((x, i) => { if (x < L - 60 || x > R + 60) return; const y = groundY(x) + 2; if (S.snowmen.includes(i)) return drawSnowOtter(c, x, y, n); fillEll(c, x - 12, y - 4, 20, 11, mix('#dbe8f0', '#6d7eae', n)); fillEll(c, x + 9, y - 5, 17, 12, white); fillEll(c, x - 9, y - 9, 13, 8, white); }); c.globalAlpha = 1;
  }
}
