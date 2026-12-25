'use strict';
// State, saving, input and the main loop.

// G: things that only matter while playing. S: everything that gets saved.
const G = {
  t: 0, cam: { x: 300, y: -60 }, view: { w: 1200, h: 700 }, scale: 1, dpr: 1, maxDpr: 2, sw: 0, sh: 0, inside: 0, locked: false, paused: false, title: true, near: null, talking: null,
  grot: 0, high: 0, mapEnd: 0, rain: 0, raining: false, rainTimer: 220, prevTime: 0.32, warm: 0, deepest: 0, party: false, partyT: 0, chime: 0, zone: null, saveT: 0, slow: 0, weak: false, away: false,
};
function freshState() {
  return {
    v: 1, homeName: 'Hubert’s home', day: 1, time: 0.32, rooms: 1, inv: {}, fish: {}, built: {}, quests: {}, active: {}, met: {}, zones: {}, flags: {}, perks: {}, strays: 0, hint: 0,
    outfits: ['none'], outfit: 'none', stones: ['river'], stone: 'river', parts: [], city: [], pups: [], tablets: [], gifts: [], given: [], bells: [], advent: 0, cats: { fed: 0, spots: [] }, home2: { air: 0, built: {}, visited: false }, birds: { fed: {}, beds: [0.6, 0.2, 0, 0.4], peek: 0, back: 0 }, dutch: { fold: 0, brush: { day: 0, n: 0 }, sheets: [], bikes: [], show: 0, strayDay: 0 }, ship: { planks: [], parts: [] }, crack: freshCrack(), isle: { barn: [], eggs: [], homes: [], words: [] }, bparts: [], puffs: [], lambs: [], stars: [], logs: [], leaks: [], tasks: [{ id: 'swimout', p: 0 }, { id: 'firstfish', p: 0 }, { id: 'firstpebble', p: 0 }], recent: [],
    
    season0: 1, season: -1, snowmen: [], fests: [], guestDay: 0, buddy: true, bought: [], garden: null, treasure: null, lastSpot: -1, dug: 0, bag: {}, placed: [], photos: [], hung: [], photoN: 0, tank: [],
    stats: { tasks: 0, favours: 0, friends: 0, shells: 0, pearls: 0, out: false }, opt: { music: 0.6, sfx: 0.8, breath: true, saver: false, lang: '' },
  };
}
let S = freshState();

// ---- Saving: a file when running as the Mac app, localStorage in a browser
const bridge = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.save;
function saveGame() {
  if (G.title) return;
  S.ducks = ducklings.map(d => d.state === 'home');
  const json = JSON.stringify(S);
  if (bridge) bridge.postMessage(json); else try { localStorage.setItem('littlehubert', json); } catch (e) { /* private window */ }
  return true;
}
function loadGame() {
  let raw = window.__SAVE__ || null;
  if (!raw && !bridge) try { raw = localStorage.getItem('littlehubert'); } catch (e) { /* private window */ }
  if (!raw) return false;
  try {
    const d = typeof raw === 'string' ? JSON.parse(raw) : raw, f = freshState();
    S = { ...f, ...d, stats: { ...f.stats, ...d.stats }, opt: { ...f.opt, ...d.opt } };
    if (d.season0 === undefined) S.season0 = S.day - 6; // rivers from before the seasons wake up in autumn
    S.placed = S.placed.filter(p => ITEMS[p.id]); clearFarm(); refreshPlaced();
    S.tasks = S.tasks.map(t => (t.done || !TASK[t.id] ? newTask() : t));
    if (S.ducks) ducklings.forEach((k, i) => { k.state = S.ducks[i] ? 'home' : 'lost'; });
    return true;
  } catch (e) { console.error('Could not read the save', e); S = freshState(); return false; }
}
function applyOptions() { sound.music = S.opt.music; sound.sfx = S.opt.sfx; sound.apply(); }

function placeAtHome() { Object.assign(otter, { x: -600, y: HUBERT.floor, vx: 0, vy: 0, face: 1, mode: 'land', breath: 1, winded: 0, idle: 0, floating: 0, fishT: 0, joy: 0 }); resetChain(); updateMouth(); updateCamera(0, true); }
function newRiver() {
  const lang = S.opt.lang; S = freshState(); S.opt.lang = lang; resetCrackers(); refreshPlaced(); for (const id in where) delete where[id]; wishes.length = 0; Object.assign(fest, { on: null, last: null, k: 0, here: false, seen: 0 }); Object.assign(bottle, { on: false, t: 50 }); placing.id = null; ROCCO.day = null; season.w = null; Object.assign(juni, { mode: 'land', spot: null, floating: 0 }); settleJuni(JUNI_LOG.x, JUNI_LOG.y); ducklings.forEach((d, i) => { d.state = 'lost'; d.x = d.hx = DUCK_HOMES[i][0]; }); nodes.forEach(n => { n.t = 0; n.pop = 1; }); buds.forEach(b => { b.open = b.w = 0; }); fruits.forEach(f => Object.assign(f, { state: 'gone', t: 0 })); LAMP.dirt.fill(1); G.mapEnd = 0;
  Object.assign(G, { party: false, warm: 0, zone: null, locked: false, raining: false, rain: 0, prevTime: S.time }); updateSky(); fishes.length = 0; fillRiver(false); placeAtHome(); applyOptions(); UI.dirty = true; saveGame();
}

// ---- Input
const keys = new Set();
const MOVE = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] };
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey) return;
  if (e.target.tagName === 'INPUT' && e.code !== 'Escape') return;
  const onButton = e.target.tagName === 'BUTTON' && (e.code === 'Enter' || e.code === 'Space');
  if (onButton && (G.title || UI.open)) return;
  if (e.code !== 'Tab') e.preventDefault();
  if (G.title) { if (e.code === 'Enter' || e.code === 'Space') begin(); return; }
  if (e.repeat) return;
  if (photo.on) { if (['Space', 'Enter', 'KeyE'].includes(e.code)) snap(); else if (e.code === 'Escape' || e.code === 'KeyP') stopPhoto(); else if (MOVE[e.code]) keys.add(e.code); return; }
  if (UI.talkState) { if (['KeyE', 'Enter', 'Space', 'Escape'].includes(e.code)) UI.nextLine(); return; }
  if (spy.on && e.code === 'Escape') return endSpy();
  if (e.code === 'Escape' && placing.id && !UI.open) return stopPlacing();
  if (e.code === 'KeyP' && !UI.open) return startPhoto();
  if (e.code === 'KeyT') return UI.show('craft');
  if (e.code === 'Escape') return UI.open ? UI.hide() : UI.show('menu');
  if (e.code === 'KeyC' && !UI.open) return UI.wear(e.shiftKey ? -1 : 1);
  if (e.code === 'KeyB') return UI.show(inHome2() ? 'home2' : 'build');
  if (e.code === 'KeyJ') return UI.show('journal');
  if (e.code === 'KeyN') return crackerKey();
  if (UI.open === 'crackers' && /^(Digit|Numpad)[1-9]$/.test(e.code)) return eatNumber(+e.code.slice(-1));
  if (e.code === 'KeyM') { sound.muted = !sound.muted; sound.apply(); UI.toast(sound.muted ? 'Sound off' : 'Sound on', 'Press M to change it back.', 'heart'); return; }
  if (UI.open) return;
  if (MOVE[e.code] || e.code === 'KeyF') keys.add(e.code);
  if (e.code === 'Space') input.jump = true;
  if (e.code === 'KeyE' || e.code === 'Enter') input.act = true;
  if (e.code === 'KeyR') input.toss = true;
  if (e.code === 'KeyX' && !G.locked) takeBack();
  if (e.code === 'KeyG') endParty();
  if (e.code === 'KeyH') goHome();
});
addEventListener('keyup', e => keys.delete(e.code));
for (const ev of ['focus', 'keydown', 'pointerdown']) addEventListener(ev, () => { G.away = false; }, true);
addEventListener('blur', () => { G.away = true; keys.clear(); input.mouse = input.spray = null; G.pointer = false; saveGame(); });
cv.addEventListener('pointerdown', e => {
  if (G.title) return; if (photo.on) return snap(); if (UI.talkState) return UI.nextLine();
  G.pointer = true; if (e.button === 0) { const now = performance.now(); if (now - (G.lastClick || 0) < 300) input.jump = true; G.lastClick = now; } point(e);
});
// Left button leads the otter, right button squirts towards the pointer
function point(e) { if (photo.on && e.type === 'pointermove') { photo.x = e.clientX - G.sw / 2; photo.y = e.clientY - G.sh / 2; return; } if (!G.pointer) return; const at = [e.clientX, e.clientY]; input.mouse = e.buttons & 1 ? at : null; input.spray = e.buttons & 2 ? at : null; if (!e.buttons) G.pointer = false; }
addEventListener('pointermove', point);
addEventListener('pointerup', point);
addEventListener('pointercancel', () => { input.mouse = input.spray = null; G.pointer = false; });
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('resize', () => { resize(); updateCamera(0, true); if (G.paused) render(); });

function readInput() {
  let x = 0, y = 0;
  for (const k of keys) if (MOVE[k]) { x += MOVE[k][0]; y += MOVE[k][1]; }
  if (input.mouse) {
    const ox = (otter.x - G.cam.x) * G.scale + G.sw / 2, oy = (otter.y - 20 - G.cam.y) * G.scale + G.sh / 2, dx = input.mouse[0] - ox, dy = input.mouse[1] - oy, d = hypot(dx, dy);
    if (d > 16) { const m = Math.min(1, d / 130); x = dx / d * m; y = dy / d * m; }
  } else { const m = hypot(x, y); if (m > 1) { x /= m; y /= m; } }
  input.x = x; input.y = y;
}
function goHome() {
  if (otter.x < 0) return;
  drift(() => { placeAtHome(); otter.x = -480; });
}
// Let the current carry you to a place you already know
function travel(id) {
  if (id === 'hubert') return goHome();
  if (id === 'cats') return drift(() => { placeAtHome(); arriveAtCats(); });
  if (id === 'birds') return drift(() => { placeAtHome(); arriveAtBirds(); });
  if (id === 'pole') return drift(() => { placeAtHome(); arriveAtPole(); });
  if (id === 'portodolce' || id === 'spiaggia' || id === 'ibiza') return drift(() => { placeAtHome(); const x = ARRIVE[id]; Object.assign(otter, { x, y: groundY(x), mode: 'land', angle: 0, face: 1 }); }); // on the land in Italy
  if (id === 'clouds') return drift(() => { placeAtHome(); Object.assign(otter, { x: 7290, y: cloudTop(7290), mode: 'land', face: 1 }); Object.assign(B, { x: 7420, y: cloudTop(7420), vx: 0, vy: 0 }); });
  drift(() => { placeAtHome(); Object.assign(otter, { x: ARRIVE[id], y: id === 'city' ? 2680 : id === 'pearls' ? 3040 : id === 'palace' ? 3140 : id === 'trench' && S.perks.scuba ? 1150 : 8, mode: 'swim', angle: 0 }); });
}
function drift(arrive) {
  if (G.locked || G.party || UI.talkState || UI.open || G.title) return;
  G.locked = true; UI.fade(true);
  setTimeout(() => { const from = otter.x; arrive(); otter.vx = otter.vy = 0; resetChain(); updateCamera(0, true); UI.fade(false); G.locked = false; ducklings.forEach(d => { if (d.state === 'follow') { d.state = 'lost'; d.hx = from < 0 ? DUCK_HOMES[d.i][0] : d.x; } }); }, 1250);
}

// ---- One step of the world
function step(dt) {
  G.t += dt;
  updateWorld(dt); updateFish(dt); updateDucklings(dt);
  if (G.title) {
    otter.x = 300; otter.y = 7; otter.mode = 'swim'; otter.floating = 1; otter.face = -1; otter.vx = otter.vy = 0;
    G.inside = 0; G.scale = G.sh / 620; G.view.h = 620; G.view.w = G.sw / G.scale; G.cam.x = 330; G.cam.y = -78;
  } else {
    readInput(); updatePhoto(dt); updateOtter(dt); updateJuni(dt); updateSquirt(dt); updatePlay(dt); updateCamera(dt);
    G.near = photo.on ? null : findNear(); globe.shake = Math.max(0, globe.shake - dt * 0.3);
    if (input.act && G.near) G.near.act();
    const z = hereZone();
    if (z.id !== G.zone) {
      G.zone = z.id; bus.emit('zone', { id: z.id });
      if (z.id !== 'hubert') { S.stats.out = true; if (!S.zones[z.id]) { S.zones[z.id] = true; UI.banner(z.name, 'A new place'); sound.play('chime'); UI.dirty = true; if (z.id === 'grotto' || z.id === 'kelp' || z.id === 'trench' || z.id === 'strait') setTimeout(() => UI.toast(z.id === 'kelp' ? 'The open sea' : z.id === 'trench' ? 'Far below the sea' : z.id === 'strait' ? 'The warm side of the mountain' : 'The river goes on', 'Your map just got longer. Click a place you know to drift there.', 'home'), 3600); } }
    }
    G.warm -= dt; G.chime = Math.max(0, G.chime - dt * 0.3);
    if (isBuilt('chimes') && Math.abs(otter.x - BUILD.chimes.x) < 26 && Math.abs(otter.vx) > 60 && G.chime <= 0) { G.chime = 1; sound.play('chime'); }
    if (G.party) { G.partyT += dt; if (Math.random() < dt * 5 && G.partyT < 60) part('confetti', rand(hubertLeft(), -400), -300, rand(-30, 30), rand(0, 40), 3.5, 6, pick(CONFETTI)); if (otter.x > 100) partyOver(); }
    G.saveT += dt; if (G.saveT > 20) { G.saveT = 0; saveGame(); }
    const ts = UI.talkState;
    if (ts && ts.shown < ts.lines[ts.i].length) { ts.shown = Math.min(ts.lines[ts.i].length, ts.shown + dt * 46); $('#talk .line').textContent = ts.lines[ts.i].slice(0, Math.floor(ts.shown)); if (ts.shown >= ts.lines[ts.i].length) G.talking = null; }
  }
  input.jump = input.act = input.toss = false;
  sound.under = otter.mode === 'swim' && otter.y > 40; sound.rain = G.rain * (1 - snowy() * 0.85) * (1 - Math.max(G.inside, G.grot) * 0.75) * smooth(-1400, -500, otter.y); sound.night = sky.night; sound.fall = smooth(1900, 100, Math.abs(8960 - otter.x)) * smooth(-900, -300, otter.y);
}
bus.on('gather', d => { if (d.res === 'shell') S.stats.shells++; if (d.res === 'pearl') S.stats.pearls++; });
bus.on('newSpecies', d => UI.toast(`New in your journal: ${SPECIES[d.sp].name}`, SPECIES[d.sp].note, 'fish:' + d.sp));

// Painting is nearly all the work, so paint no more often than needed. A 144 Hz screen gets every second picture,
// "Save power" about 30 a second, and a window in the background about 15.
const frameGap = () => (G.away ? 60 : S.opt.saver || G.weak ? 26 : 9.5); // at least this many ms between two pictures
let last = 0, hudT = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const gap = frameGap(); if (now - last < gap) return;
  const raw = (now - last) / 1000; last = now;
  const dt = clamp(raw, 0, 0.1);
  if (raw < 0.2 && !G.paused && !G.away) keepUp(raw > (gap > 20 ? 0.045 : 0.024));
  if (!G.paused) { for (let left = dt; left > 0.0005; left -= 1 / 60) step(Math.min(left, 1 / 60)); render(); }
  sound.update(dt);
  if (!G.title && now - hudT > 80) { hudT = now; UI.updateHud(); }
}
// A computer that cannot keep up gets a coarser picture, and if even that is too much, fewer of them
function keepUp(late) {
  G.slow = lerp(G.slow, late ? 1 : 0, 0.03); if (G.slow < 0.75) return; G.slow = 0;
  if (G.dpr > 0.61) { G.maxDpr = G.dpr > 1 ? Math.max(1, G.dpr - 0.5) : Math.max(0.6, G.dpr - 0.2); resize(); } else G.weak = true;
}

function begin() {
  if (!G.title) return;
  sound.start(); applyOptions(); G.title = false; otter.floating = 0;
  $('#title').classList.add('gone'); setTimeout(() => { $('#title').hidden = true; }, 900); $('#hud').hidden = false; placeAtHome(); UI.dirty = true;
  UI.banner(hasSave ? `Day ${S.day}` : 'Little Hubert', hasSave ? 'Welcome home' : 'Home, sort of');
}
// Without a working graphics card the processor has to fill every pixel itself, so start gently right away
function noGraphicsCard() {
  try { const gl = document.createElement('canvas').getContext('webgl', { failIfMajorPerformanceCaveat: true }); if (!gl) return true; const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) { /* then keepUp will find out */ }
  return false;
}
if (noGraphicsCard()) { G.weak = true; G.maxDpr = 0.8; }
const hasSave = loadGame();
setLang(S.opt.lang || systemLang()); // '' means: follow the language of the computer
resize(); G.prevTime = S.time; updateSky(); fillRiver(false); updateCamera(0, true);
(() => {
  const row = $('#title .row'); const b = el(`<button>${hasSave ? 'Back to the river' : 'Wake up'}</button>`); b.onclick = begin; row.append(b); b.focus({ preventScroll: true });
  const langs = $('#title .langs'), mark = () => langs.querySelectorAll('button').forEach(l => l.setAttribute('aria-pressed', l.dataset.lang === LANG));
  langs.addEventListener('click', e => { const l = e.target.closest('button'); if (!l) return; S.opt.lang = l.dataset.lang; setLang(l.dataset.lang); mark(); b.focus({ preventScroll: true }); });
  mark();
})();
requestAnimationFrame(t => { last = t; frame(t); });
