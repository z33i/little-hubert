'use strict';
// The camera, the photo album, and the new furniture: picture wall, aquarium, Juni's nest and Rocco's finds.

const MAX_PHOTOS = 12, MAX_TANK = 6;
const photo = { on: false, x: 0, y: 0, cd: 0 }; // x, y: where the frame sits on the screen, away from the middle
const frameSize = () => { const w = Math.min(G.sw * 0.5, G.sh * 0.95); return [w, w * 0.625]; };

function startPhoto() {
  if (G.locked || UI.open || UI.talkState || G.title) return;
  photo.on = true; photo.x = 0; photo.y = 0; placing.id = null; keys.clear(); $('#hud').hidden = true; $('#finder').hidden = false; moveFinder(); sound.play('ui');
}
function stopPhoto() { photo.on = false; keys.clear(); $('#hud').hidden = false; $('#finder').hidden = true; }
function moveFinder() { const [w, h] = frameSize(), f = $('#finder .frame'); f.style.width = `${w}px`; f.style.height = `${h}px`; f.style.transform = `translate(-50%, -50%) translate(${photo.x}px, ${photo.y}px)`; }
function updatePhoto(dt) { // the arrow keys move the frame while the river goes on
  updateSpy(dt); photo.cd -= dt; if (!photo.on) return; const [w, h] = frameSize();
  photo.x = clamp(photo.x + input.x * 420 * dt, -(G.sw - w) / 2, (G.sw - w) / 2); photo.y = clamp(photo.y + input.y * 420 * dt, -(G.sh - h) / 2, (G.sh - h) / 2);
  input.x = input.y = 0; input.jump = input.act = input.toss = false; moveFinder();
}
// Who and what is in the picture?
function inFrame() {
  const [w, h] = frameSize(), cx = G.cam.x + photo.x / G.scale, cy = G.cam.y + photo.y / G.scale, hw = w / 2 / G.scale, hh = h / 2 / G.scale, home = G.inside > 0.5;
  const sees = (x, y, m = 10) => Math.abs(x - cx) < hw - m && Math.abs(y - cy) < hh - m && (x < -60) === home;
  const friends = Object.keys(FRIENDS).filter(id => (id !== 'juni' || juniHere()) && (id !== 'luma' || G.grot > 0.5 || where.luma)).filter(id => { const p = friendPos(id); return sees(p.x, p.y - 30); });
  const fish = home ? [] : [...new Set(fishes.filter(f => sees(f.x, f.y)).map(f => f.sp))].sort((a, b) => SPECIES[a].n - SPECIES[b].n);
  return { friends, fish, otter: sees(otter.x, otter.y - 20), fest: !!fest.on && sees(fest.on.x, groundY(fest.on.x) - 90, -150), own: S.placed.filter(p => sees(p.x, itemY(ITEMS[p.id].kind, p.x) - 20)).map(p => p.id), snow: S.snowmen.some(i => sees(SNOWSPOTS[i], groundY(SNOWSPOTS[i]) - 30)) };
}
const andList = l => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}`);
function photoTitle(q) {
  const names = q.friends.map(id => (S.met[id] ? FRIENDS[id].name : 'somebody new')); if (q.otter && names.length) names.push('me');
  if (q.fest) return FESTS.find(f => f === fest.on).name;
  if (names.length) return names.length > 4 ? 'All of us' : andList(names)[0].toUpperCase() + andList(names).slice(1);
  if (q.fish.length && q.fish.length < 3) return SPECIES[q.fish[0]].name; if (q.snow) return 'A snow otter'; if (q.own.length) return ITEMS[q.own[0]].name;
  return q.otter ? 'Me' : q.fish.length ? 'Busy water' : hereZone().name;
}
function snap() {
  if (!photo.on || photo.cd > 0) return; photo.cd = 0.6; render();
  const [w, h] = frameSize(), d = G.dpr, c = document.createElement('canvas'); c.width = 416; c.height = 260;
  c.getContext('2d').drawImage(cv, (G.sw / 2 + photo.x - w / 2) * d, (G.sh / 2 + photo.y - h / 2) * d, w * d, h * d, 0, 0, 416, 260);
  const q = inFrame(), when = S.time < 0.24 || S.time > 0.82 ? 'night' : S.time < 0.36 ? 'morning' : S.time > 0.7 ? 'evening' : 'day', p = { n: (S.photoN = (S.photoN || 0) + 1), src: c.toDataURL('image/jpeg', 0.82), title: photoTitle(q), note: `${hereZone().name}, ${SEASONS[seasonNow()].name.toLowerCase()} ${when}, day ${S.day}`, day: S.day };
  S.photos.unshift(p); while (S.photos.length > MAX_PHOTOS) { const i = S.photos.map(k => S.hung.includes(k.n)).lastIndexOf(false); S.photos.splice(i < 0 ? S.photos.length - 1 : i, 1); }
  sound.hiss(0.06, 5200, 0.4); sound.hiss(0.08, 3000, 0.3, 0.09); stopPhoto(); bus.emit('photo', { friends: q.friends, fish: q.fish, fest: q.fest, night: sky.night > 0.5, above: G.inside < 0.5 && otter.y < 40 }); saveGame();
  const e = $('#polaroid'); e.innerHTML = `<img alt="" src="${p.src}"><b>${p.title}</b><small>${p.note}</small>`; e.hidden = false; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); clearTimeout(photo.t); photo.t = setTimeout(() => { e.hidden = true; }, 3600);
}
const photoOf = n => S.photos.find(p => p.n === n);
function hangPhoto(n) { if (S.hung.includes(n)) S.hung = S.hung.filter(k => k !== n); else { S.hung.push(n); if (S.hung.length > 3) S.hung.shift(); bus.emit('hang'); } sound.play('pickup'); saveGame(); }
function dropPhoto(n) { S.photos = S.photos.filter(p => p.n !== n); S.hung = S.hung.filter(k => k !== n); sound.play('ui'); saveGame(); }
UI_PANELS.album = () => ({
  head: ['Photo album', S.photos.length ? `${S.photos.length} of ${MAX_PHOTOS}. The oldest one makes room for a new one.` : 'Press P while you play to take a picture.'], cls: '',
  body: `${isBuilt('pictures') || !S.photos.length ? '' : '<p class="note">Build the picture wall at home and you can hang up three of them.</p>'}<div class="album">${S.photos.map(p => `<figure><img alt="${p.title}" src="${p.src}"><figcaption><b>${p.title}</b><small>${p.note}</small><div class="chips">${isBuilt('pictures') ? `<button data-hang="${p.n}" aria-pressed="${S.hung.includes(p.n)}">${S.hung.includes(p.n) ? 'On the wall' : 'Hang up'}</button>` : ''}<button data-drop="${p.n}">Throw away</button></div></figcaption></figure>`).join('')}</div>`,
});
const photoImgs = {};
function photoImg(p) { let i = photoImgs[p.n]; if (!i || i.from !== p.src) { i = photoImgs[p.n] = new Image(); i.from = p.src; i.src = p.src; } return i.complete && i.naturalWidth ? i : null; }

// ---- The aquarium
function tankIn(id) { if (S.tank.length >= MAX_TANK || !S.fish[id] || S.fish[id].have < 1) return sound.play('no'); S.fish[id].have--; S.tank.push(id); sound.play('splash', 0.2); bus.emit('tank', { sp: id }); UI.dirty = true; saveGame(); }
function tankOut(i) { const id = S.tank[i]; if (!id) return; S.tank.splice(i, 1); S.fish[id].have++; sound.play('splash', 0.2); UI.dirty = true; saveGame(); }
UI_PANELS.tank = () => {
  const bag = FISH_IDS.filter(id => S.fish[id] && S.fish[id].have > 0);
  return { head: ['Aquarium', `${S.tank.length} of ${MAX_TANK} fish live here.`], cls: '',
    body: `<h3>In the water</h3>${S.tank.length ? `<div class="fishes pickfish">${S.tank.map((id, i) => `<button data-tankout="${i}"><img alt="" src="${fishPic(id, true)}"><b>${SPECIES[id].name}</b><small>Put back in the bag</small></button>`).join('')}</div>` : '<p class="note">Still empty. Pick somebody from your bag.</p>'}
      <h3>In your bag</h3>${bag.length ? `<div class="fishes pickfish">${bag.map(id => `<button data-tankin="${id}" ${S.tank.length >= MAX_TANK ? 'disabled' : ''}><img alt="" src="${fishPic(id, true)}"><b>${SPECIES[id].name}</b><small>${S.fish[id].have} in your bag</small></button>`).join('')}</div>` : '<p class="note">No fish in your bag right now.</p>'}` };
};

// ---- New things to build at home. quiet: no ghost in the room until you know about it.
BUILDS.push(
  { id: 'pictures', room: 0, x: -470, name: 'Picture wall', cost: { wood: 4, reed: 3 }, cozy: 2, wall: true, text: 'Three frames for your own photos. Press P anywhere to take one.',
    draw(c, t, v, ghost) {
      for (let i = 0; i < 3; i++) {
        const y = -216 + i * 48, x = [3, -4, 2][i], p = !ghost && S.hung[i] !== undefined ? photoOf(S.hung[i]) : null, im = p && photoImg(p);
        c.save(); c.translate(x, y); c.rotate([-0.03, 0.04, -0.02][i]); rrect(c, -34, -21, 68, 43, 3); c.fillStyle = WOODD; c.fill(); rrect(c, -31, -18, 62, 37, 2); c.fillStyle = '#fff6df'; c.fill();
        if (im) c.drawImage(im, -28, -15.5, 56, 32); else { c.fillStyle = ['#a9d6cf', '#f3d9b0', '#d9cbe8'][i]; c.fillRect(-28, -15.5, 56, 32); fillEll(c, 14, -6, 4.5, 4.5, '#fff3c9'); c.fillStyle = 'rgba(80,120,110,.4)'; blob(c, [[-30, 8], [-12, -2], [4, 6], [18, 0], [28, 8], [28, 16], [-30, 16]]); c.fill(); } c.restore();
      }
    }, use: { label: () => 'Change the pictures', fn: () => UI.show('album') } },
  { id: 'tank', room: 1, x: -1112, name: 'Aquarium', cost: { pebble: 8, shell: 8, crystal: 1 }, cozy: 4, light: [0, -56, 170, '#a8e6ea', 0.3], text: 'Room for six of the fish you caught. You choose who moves in.',
    draw(c, t, v, ghost) {
      for (const x of [-34, 34]) line(c, x, 0, x, -18, WOODD, 7); rrect(c, -44, -24, 88, 9, 3); c.fillStyle = WOODC; c.fill();
      c.save(); rrect(c, -42, -88, 84, 64, 5); c.clip(); const g = c.createLinearGradient(0, -88, 0, -24); g.addColorStop(0, '#a5dedd'); g.addColorStop(1, '#4b98a6'); c.fillStyle = g; c.fillRect(-42, -84, 84, 60); fillEll(c, -10, -22, 60, 8, '#e0c68f'); fillEll(c, 24, -28, 9, 7, '#a6a592');
      c.lineCap = 'round'; for (const [x, h] of [[-32, 34], [-26, 24], [34, 30]]) { c.strokeStyle = '#5f9a5c'; c.lineWidth = 3.6; c.beginPath(); c.moveTo(x, -25); c.quadraticCurveTo(x + Math.sin(t + x) * 6, -25 - h * 0.5, x + Math.sin(t * 1.2 + x) * 7, -25 - h); c.stroke(); }
      for (let i = 0; i < 4; i++) { const u = (t * 0.35 + i * 0.25) % 1; c.strokeStyle = 'rgba(240,255,255,.7)'; c.lineWidth = 1; ell(c, 24 + Math.sin(u * 9 + i) * 3, -32 - u * 50, 1.6 + i % 2, 1.6 + i % 2); c.stroke(); }
      if (!ghost) S.tank.forEach((id, i) => { const k = t * (0.28 + hash(i) * 0.22) + i * 1.9, s = SPECIES[id], z = Math.min(0.62, 23 / s.len); c.save(); c.translate(Math.sin(k) * 25, -38 - ((i * 17) % 40) + Math.sin(t + i) * 2); c.scale(Math.cos(k) > 0 ? 1 : -1, 1); drawFish(c, id, z, t * 8 + i); c.restore(); });
      c.restore(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.4; rrect(c, -42, -88, 84, 64, 5); c.stroke(); rrect(c, -45, -93, 90, 7, 3); c.fillStyle = WOODC; c.fill();
    }, use: { label: () => 'Look after the fish', fn: () => UI.show('tank') } },
  { id: 'nest', room: 1, x: JUNI_NEST, name: 'Juni’s nest', cost: { reed: 10, flower: 4 }, cozy: 4, needs: 'nestPlan', quiet: true, needText: 'For a friend you have not met yet', text: 'A round reed nest, right under the river painting.',
    draw(c) {
      fillEll(c, 0, -8, 44, 10, '#7d6738'); for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; line(c, Math.cos(a) * 41, -9 + Math.sin(a) * 8, Math.cos(a + 0.5) * 41, -12 + Math.sin(a + 0.5) * 8 - hash(i) * 5, i % 2 ? '#c9ae66' : '#a8904f', 4); }
      fillEll(c, 0, -11, 31, 5.5, '#f3e3be'); fillEll(c, -20, -14, 12, 5, '#e7a5b9', -0.1); for (const [x, k] of [[-40, '#f4c5cf'], [-33, '#fff3d6'], [38, '#f2b84b'], [31, '#f4c5cf']]) fillEll(c, x, -11, 3.6, 3.6, k);
    } },
  { id: 'globe', room: 2, x: -1625, name: 'Snow globe', cost: { wood: 2 }, cozy: 3, needs: 'buyGlobe', quiet: true, needText: 'Rocco sells one on the market boat', text: 'A whole winter on one small table. Give it a shake.',
    draw(c, t, v, ghost) {
      rrect(c, -20, -34, 40, 6, 3); c.fillStyle = WOODC; c.fill(); for (const x of [-14, 14]) line(c, x, -30, x * 1.2, 0, WOODD, 5); rrect(c, -15, -44, 30, 11, 4); c.fillStyle = '#9a4a3c'; c.fill(); c.save(); ell(c, 0, -62, 21, 21); c.clip(); c.fillStyle = '#b9dcea'; c.fillRect(-22, -84, 44, 44); fillEll(c, 0, -44, 26, 9, '#ffffff'); c.fillStyle = '#6f9a82'; c.beginPath(); c.moveTo(-14, -50); c.lineTo(-7, -70); c.lineTo(0, -50); c.fill(); c.save(); c.translate(7, -51); c.scale(0.22, 0.22); drawSnowOtter(c, 0, 0, 0); c.restore();
      const k = globe.shake; for (let i = 0; i < 24; i++) { const y = ((hash(i) * 40 + t * (5 + k * 24)) % 40); fillEll(c, (hash(i + 9) - 0.5) * 40 + Math.sin(t * 2 + i) * (2 + k * 5), -82 + y, 1.3, 1.3, '#ffffff'); } c.restore(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; ell(c, 0, -62, 21, 21); c.stroke(); fillEll(c, -8, -71, 4, 6, 'rgba(255,255,255,.55)', 0.6);
    }, use: { label: () => 'Shake the snow globe', fn: () => { globe.shake = 1; otter.joy = 1.5; sound.play('chime'); } } },
  { id: 'clock', room: 2, x: -1364, name: 'Grandfather clock', cost: { wood: 2 }, cozy: 4, needs: 'buyClock', quiet: true, needText: 'Rocco sells one on the market boat', text: 'Tells river time. The little sun and moon are always right.',
    draw(c, t) {
      rrect(c, -21, -10, 42, 10, 3); c.fillStyle = WOODD; c.fill(); rrect(c, -16, -100, 32, 92, 3); c.fillStyle = '#93593a'; c.fill(); rrect(c, -10, -88, 20, 70, 3); c.fillStyle = '#3a2820'; c.fill(); const a = Math.sin(t * 2.6) * 0.14; c.save(); c.translate(0, -90); c.rotate(a); line(c, 0, 0, 0, 52, '#d9b25e', 2); fillEll(c, 0, 54, 7, 7, '#e8c675'); c.restore();
      c.fillStyle = '#93593a'; c.beginPath(); c.moveTo(-24, -100); c.lineTo(-24, -140); c.quadraticCurveTo(0, -166, 24, -140); c.lineTo(24, -100); c.fill(); fillEll(c, 0, -124, 18, 18, '#e8c675'); fillEll(c, 0, -124, 15.5, 15.5, '#fff6df'); const h = S.time * TAU * 2 - Math.PI / 2, m = S.time * 24 % 1 * TAU - Math.PI / 2; line(c, 0, -124, Math.cos(h) * 8, -124 + Math.sin(h) * 8, '#47312a', 2.6); line(c, 0, -124, Math.cos(m) * 12, -124 + Math.sin(m) * 12, '#47312a', 1.6); fillEll(c, 0, -145, 4, 4, sky.night > 0.5 ? '#dfe5ff' : '#f2b84b');
    } },
  { id: 'scope', room: 3, x: -1838, name: 'Telescope', cost: { wood: 2 }, cozy: 4, needs: 'buyScope', quiet: true, needText: 'Rocco sells one on the market boat', text: 'Looks out over the river and tells you what is going on today.',
    draw(c) { for (const x of [-20, 20, 2]) line(c, 0, -50, x, 0, WOODD, 5); c.save(); c.translate(0, -56); c.rotate(-0.55); rrect(c, -34, -7, 44, 14, 4); c.fillStyle = '#4f7f86'; c.fill(); rrect(c, 8, -9, 26, 18, 4); c.fillStyle = '#3c656b'; c.fill(); rrect(c, 32, -10.5, 6, 21, 2); c.fillStyle = '#e8c675'; c.fill(); rrect(c, -40, -5, 8, 10, 2); c.fill(); c.restore(); fillEll(c, 0, -52, 5, 5, '#e8c675'); },
    use: { label: () => 'Look through the telescope', fn: () => startSpy('home') } },
);
for (const b of BUILDS) BUILD[b.id] = b;
const hiddenBuild = b => b.quiet && !S.flags[b.needs]; // not even a ghost yet
const globe = { shake: 0 };
function lookAround() {
  const list = [], guest = Object.keys(where).find(id => where[id].kind === 'trip'), q = treasure(), f = festTonight(), left = SEASON_DAYS - dayOfYear(S.day) % SEASON_DAYS;
  list.push(`The market boat lies at ${zoneAt(ROCCO.x).name}`); if (f) list.push(`they are hanging up lanterns at ${f.place}`); if (guest) list.push(`${FRIENDS[guest].name} is visiting ${where[guest].host}`); if (q) list.push(`something is buried in ${q.zone.name}`);
  UI.toast(`${SEASONS[seasonNow()].name}, ${left} more day${left > 1 ? 's' : ''}`, `${andList(list.slice(0, 3))}.`, 'home'); sound.play('ui');
}
// ---- Looking through a telescope: the view slides away through a round brass lens, the arrows steer it
const spy = { on: false, kind: '', x: 0, y: 0, vx: 0, vy: 0, k: 0, t: 0 };
const SPYRANGE = () => ({ home: { x: [150, 30000], y: [-520, 380] }, cats: { x: [LOOKOUT.x - 2600, LOOKOUT.x + 2600], y: [-1300, 300] } });
function startSpy(kind) {
  if (spy.on) return; Object.assign(spy, { on: true, kind, vx: 0, vy: 0, k: 0, t: 0 });
  if (kind === 'home') { spy.x = 900; spy.y = -110; lookAround(); } else { spy.x = LOOKOUT.x + 280; spy.y = -90; UI.toast('The lookout', 'Is that the river down there? It looks so small from up here.', 'heart'); sound.play('ui'); }
  G.locked = true; otter.vx = otter.vy = 0; updateCamera(0, true); bus.emit('telescope', { kind });
}
function endSpy() { if (!spy.on) return; spy.on = false; spy.k = 0; G.locked = false; input.jump = false; keys.clear(); input.x = input.y = 0; updateCamera(0, true); sound.play('ui'); }
function updateSpy(dt) {
  if (!spy.on) return; spy.t += dt; spy.k = Math.min(1, spy.k + dt * 2.6);
  if ((spy.kind === 'home' && otter.x > -60) || (spy.kind === 'cats' && !atCats()) || UI.open) return endSpy();
  if (input.jump && spy.t > 0.3) return endSpy();
  const r = SPYRANGE()[spy.kind], held = Math.min(1, spy.t / 0.1), fast = (a, v) => a ? Math.min(2600, Math.max(500, Math.abs(v) + 1500 * dt)) * Math.sign(a) : 0;
  spy.vx = damp(spy.vx, fast(input.x, spy.vx), input.x ? 30 : 6, dt) * held; spy.vy = damp(spy.vy, input.y * 420, 6, dt);
  spy.x = clamp(spy.x + spy.vx * dt, r.x[0], r.x[1]); spy.y = clamp(spy.y + spy.vy * dt, r.y[0], r.y[1]);
}
function drawSpyLens(c) {
  if (!spy.on) return; const w = G.sw, h = G.sh, cx = w / 2, cy = h / 2, k = 1 - Math.pow(1 - spy.k, 3), R = Math.min(w, h) * 0.44 * (0.25 + 0.75 * k);
  c.save(); c.setTransform(G.dpr, 0, 0, G.dpr, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  c.fillStyle = '#16100c'; c.beginPath(); c.rect(0, 0, w, h); c.arc(cx, cy, R, 0, TAU); c.fill('evenodd');
  const g = c.createRadialGradient(cx, cy, R * 0.72, cx, cy, R); g.addColorStop(0, 'rgba(20,14,10,0)'); g.addColorStop(1, 'rgba(20,14,10,.55)'); c.fillStyle = g; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fill();
  c.lineWidth = 16; c.strokeStyle = '#a87a36'; c.beginPath(); c.arc(cx, cy, R + 7, 0, TAU); c.stroke();
  c.lineWidth = 3; c.strokeStyle = '#e8c675'; c.beginPath(); c.arc(cx, cy, R + 1, 0, TAU); c.stroke(); c.strokeStyle = 'rgba(255,240,200,.35)'; c.beginPath(); c.arc(cx, cy, R + 13, Math.PI * 1.1, Math.PI * 1.45); c.stroke();
  c.lineWidth = 10; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.arc(cx, cy, R * 0.82, Math.PI * 1.15, Math.PI * 1.38); c.stroke();
  c.globalAlpha = k * Math.max(0.55, smooth(6, 3, spy.t)); c.font = '600 14px ui-rounded, system-ui'; c.textAlign = 'center'; const s = '← → ↑ ↓ look around', tw = c.measureText(s).width, ty = cy + R - 84;
  rrect(c, cx - tw / 2 - 14, ty - 17, tw + 28, 26, 13); c.fillStyle = 'rgba(30,22,16,.55)'; c.fill(); c.fillStyle = '#fff3dc'; c.fillText(s, cx, ty + 1); c.restore();
}
bus.on('build', d => { if (d.id === 'nest') bus.emit('nest'); });
