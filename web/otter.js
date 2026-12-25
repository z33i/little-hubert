'use strict';
// The otter: swims, leaps, walks on its hind legs, floats, naps and slides.

const input = { x: 0, y: 0, jump: false, act: false, mouse: null };

const otter = {
  x: -600, y: -28, vx: 0, vy: 0, face: 1, mode: 'land', // land | swim | air | slide | nap | fly
  angle: 0, roll: 0, mx: -600, my: -60, breath: 1, sinceBreath: 0,
  dashT: 0, dashCd: 0, idle: 0, floating: 0, walk: 0, stepT: 0, hop: 0,
  fishT: 0, fishId: null, joy: 0, leapTop: 0, coyote: 0, padHops: 0, lastPad: -1, landedPlat: null, winded: 0, squash: 0,
  chain: Array.from({ length: 10 }, (_, i) => ({ x: -600 - i * 10, y: -40 })),
};

const breathTime = () => (S.perks.scuba ? 600 : [24, 42, 75, 120][S.perks.lungs || 0]) * (buffed('seaweed') ? 4 : 1);
const swimSpeed = () => 250 * (G.warm > 0 ? 1.15 : 1) * (S.perks.paddle ? 1.12 : 1) * (S.perks.fins && otter.y > 60 ? 1.12 : 1) * (tow.log ? 0.82 : 1) * zoomies();

function resetChain() {
  const o = otter;
  o.chain.forEach((n, i) => { n.x = o.x - Math.cos(o.angle) * i * 10; n.y = o.y - Math.sin(o.angle) * i * 10; });
}
function setMode(m) {
  const o = otter;
  if (o.mode === m) return;
  if (m === 'swim' || m === 'air' || m === 'slide') { if (o.mode === 'land' || o.mode === 'nap') { o.angle = o.face > 0 ? -0.3 : Math.PI + 0.3; resetChain(); } }
  if (m !== 'land') o.landedPlat = null;
  if (m === 'air') o.fallTop = o.y;
  o.mode = m; o.idle = 0; o.floating = 0;
}

function blockedAt(x, y) {
  return floorAt(x) < y - 48 || (y > SKYLINE && ceilAt(x) > y - 10) || damBlocks(x, y); // high up in the sky rooms there is no rock roof
}
function moveX(dx) {
  const o = otter, nx = o.x + dx;
  if (nx < WORLD_R && !blockedAt(nx, o.y)) { o.x = nx; return true; }
  // Help the otter duck into the tunnel instead of bumping against the rock.
  if (o.mode === 'swim' && dx && nx < 30 && nx > HUBERT.poolL) {
    const c = ceilAt(nx) + 12;
    if (o.y < c && Math.abs(input.x) > 0.2) o.vy = Math.max(o.vy, 190);
  }
  damGuide(nx);
  o.vx = 0;
  return false;
}

function updateOtter(dt) {
  const o = otter, still = G.locked || nibble.on, ix = still ? 0 : input.x, iy = still ? 0 : input.y;
  const jump = input.jump && !still;
  const plats = livePlatforms();
  o.dashCd -= dt; o.fishT -= dt; o.joy -= dt; o.hop = damp(o.hop, 0, 14, dt); o.squash = damp(o.squash, 0, 9, dt);
  const prevY = o.y;

  if (o.mode === 'nap') { o.vx = o.vy = 0; updateMouth(); return; }
  o.glide = damp(o.glide || 0, o.mode === 'air' && gliding(iy) ? 1 : 0, 9, dt);
  if (o.mode === 'ride') { updateRide(dt); updateMouth(); return; }
  if (o.mode === 'fly') { updateFlight(dt, ix, iy, jump); updateMouth(); touchThings(); return; }

  if (o.mode === 'swim') {
    const atTop = o.y < surfaceY(o.x) + 16, mag = Math.min(1, hypot(ix, iy)), sp = swimSpeed();
    o.dashT -= dt;
    if (mag > 0.1 && o.winded <= 0) {
      const r = o.dashT > 0 ? 1.4 : 4.2;
      o.vx = damp(o.vx, ix * sp, r, dt); o.vy = damp(o.vy, iy * sp, r, dt);
    } else {
      o.vx = damp(o.vx, 0, o.dashT > 0 ? 1.2 : 2.2, dt);
      o.vy = damp(o.vy, o.y > 20 ? (o.winded > 0 ? -290 : -24) : 0, o.winded > 0 ? 3 : 2, dt);
    }
    if (jump && o.winded <= 0) {
      if (atTop && iy < 0.3) {
        o.vy = -(S.perks.hop ? 520 : 430) * springy(); o.vx = clamp(o.vx + ix * 120, -340, 340);
        leaveWater();
      } else if (o.dashCd <= 0) {
        const dx = mag > 0.1 ? ix : Math.cos(o.angle), dy = mag > 0.1 ? iy : Math.sin(o.angle), l = hypot(dx, dy) || 1;
        o.vx = dx / l * 590; o.vy = dy / l * 590; o.dashT = 0.32; o.dashCd = 0.7;
        sound.play('dash');
        for (let i = 0; i < 9; i++) part('bubble', o.x + rand(-14, 14), o.y + rand(-10, 10), -o.vx * 0.15 + rand(-40, 40), -o.vy * 0.15 + rand(-40, 40), rand(0.5, 1.2), rand(2, 5));
      }
    }
    if (o.mode === 'swim') {
      moveX(o.vx * dt);
      o.y += o.vy * dt;
      const s = surfaceY(o.x) + 7;
      if (o.y < s) {
        if (o.vy < -300 && ceilAt(o.x) < -100) leaveWater();
        else { o.y = s; o.vy = Math.max(0, o.vy); }
      }
      damKeepOut(prevY, dt);
      const c = ceilAt(o.x) + 12; if (o.y < c) { o.y = c; o.vy = Math.max(0, o.vy); }
      const f = floorAt(o.x);
      if (o.y + 13 > f) {
        if (f <= 9) { o.hop += o.y - f; o.y = f; o.vy = 0; setMode('land'); } else { o.y = f - 13; o.vy = Math.min(0, o.vy); }
      }
    }
    const spd = hypot(o.vx, o.vy);
    if (spd > 22) {
      const want = Math.atan2(o.vy, o.vx); let d = want - o.angle; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU;
      o.angle += d * (1 - Math.exp(-9 * dt));
    } else {
      const flat = Math.cos(o.angle) >= 0 ? 0 : Math.PI; let d = flat - o.angle; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU;
      o.angle += d * (1 - Math.exp(-3 * dt));
    }
    if (Math.abs(o.vx) > 12) o.face = o.vx > 0 ? 1 : -1;

    // Breath. Running out only means bobbing up for air.
    const under = o.y > surfaceY(o.x) + 24;
    if (under && S.opt.breath) {
      o.breath -= dt / breathTime(); o.sinceBreath = 0;
      if (Math.random() < dt * 2.2) part('bubble', o.mx, o.my, rand(-8, 8), -30, 1.6, rand(1.5, 4));
      if (o.breath <= 0 && o.winded <= 0) { o.winded = 9; burst('bubble', o.x, o.y, 14, 80, 1.4, 5); floatText(o.x, o.y - 30, 'Up for a breath!'); if (underMount(o.x)) carriedUp(); }
    } else { o.breath = Math.min(1, o.breath + dt * 1.4); o.winded = 0; o.sinceBreath += dt; }
    if (o.winded > 0) { o.winded -= dt; if (o.x < 0) o.vx = damp(o.vx, o.x > -200 ? -260 : 0, 4, dt); }

    // Rest at the surface and the otter rolls onto its back.
    if (!under && mag < 0.1 && spd < 30) { o.idle += dt; if (o.idle > 1.3) { o.floating = Math.min(1, o.floating + dt * 2.2); if (o.floating >= 1) bus.emit('floating', { dt }); } } else { o.idle = 0; o.floating = Math.max(0, o.floating - dt * 5); }
    const depth = Math.max(0, o.y / 100);
    if (depth > G.deepest + 0.1) { G.deepest = depth; bus.emit('depth', { m: depth }); }
    if (depth < 1) G.deepest = 0;
  } else if (o.mode === 'land') {
    const bow = o.landedPlat && o.landedPlat.type === 'rainbow' && iy > 0.5;
    if (bow) { o.vx = damp(o.vx, -480, 2.2, dt); bowRide(dt); } else { const icy = o.landedPlat && o.landedPlat.type === 'sheet'; o.vx = damp(o.vx, ix * (icy ? 330 : 185) * zoomies(), icy ? (Math.abs(ix) > 0.1 ? 1.7 : 0.5) : 11, dt); slid = 0; }
    moveX(o.vx * dt);
    if (bow) o.face = -1; else if (Math.abs(ix) > 0.1) o.face = ix > 0 ? 1 : -1;
    const p = supportAt(plats, o.x, o.y), f = floorAt(o.x);
    if (!p || p.sky) o.landedPlat = p;
    o.breath = 1;
    if (jump) {
      o.vy = -(S.perks.hop ? 540 : 470) * springy(); o.y -= 2; sound.play('jump'); o.squash = -0.25; o.leapTop = o.y; o.leapFrom = o.y; o.fromWater = false; setMode('air');
    } else if (iy > 0.5 && p && !p.sky && f > o.y + 20) { o.y += 8; o.vy = 60; setMode('air'); o.leapFrom = -1e9; }
    else if (p) { o.y = platY(p, o.x); }
    else if (Math.abs(f - o.y) < 50 && f < surfaceY(o.x) + 12) { if (f < o.y - 12) o.hop += o.y - f; o.y = f; }
    else if (f > surfaceY(o.x) + 8 && o.y > surfaceY(o.x) - 8) { setMode('swim'); o.vy = 40; splash(o.x, 0.25); }
    else { setMode('air'); o.vy = 20; o.leapFrom = -1e9; o.fromWater = false; }
    const moving = Math.abs(o.vx) > 14;
    o.walk += Math.abs(o.vx) * dt * 0.085;
    if (moving) { o.idle = 0; o.stepT -= dt; if (o.stepT < 0) { o.stepT = 0.2; sound.play('step'); } } else o.idle += dt;
    // Walking ashore ends a lily pad streak; jumping off a pad does not.
    if (o.mode === 'land' && !(o.landedPlat && o.landedPlat.type === 'pad')) o.padHops = 0;
  } else if (o.mode === 'air') {
    o.vy += 1080 * dt * airy();
    if (gliding(iy)) o.vy = damp(o.vy, -8, 7, dt); else longFall(dt); // together with gravity: a slow, steady fall
    o.vx = damp(o.vx, ix * lerp(230, 300, o.glide), Math.abs(ix) > 0.1 ? 3.2 : 1.3, dt);
    moveX(o.vx * dt);
    o.y += o.vy * dt;
    o.leapTop = Math.min(o.leapTop, o.y); o.fallTop = Math.min(o.fallTop, o.y);
    const c = o.y < SKYLINE ? -1e9 : ceilAt(o.x); if (c > -1e8 && o.y - 62 < c) { o.y = c + 62; o.vy = Math.max(0, o.vy); }
    if (Math.abs(o.vx) > 12) o.face = o.vx > 0 ? 1 : -1;
    o.angle = o.glide > 0.5 ? Math.atan2(-0.5, o.face) : Math.atan2(o.vy * 0.8, o.vx || o.face * 20) + happyRoll(dt);
    if (S.perks.slide && o.vy > 0 && o.x < SLIDE.x0 - 22 && o.x > SLIDE.x1 && prevY <= slideY(o.x) + 4 && o.y >= slideY(o.x)) startSlide();
    else if (o.vy > 0) {
      const f = floorAt(o.x), p = plats.find(q => Math.abs(o.x - q.x) < q.w / 2 + 5 && prevY <= platY(q, o.x) + 3 && o.y >= platY(q, o.x));
      if (p) land(platY(p, o.x), p);
      else if (o.y >= f && f < surfaceY(o.x) + 10) land(f, null);
      else if (o.y > surfaceY(o.x) + 8) {
        const h = Math.round((o.leapFrom - o.leapTop));
        splash(o.x, clamp(o.vy / 620, 0.2, 1)); splashdown();
        if (o.fromWater || h > 150) bus.emit('leap', { h });
        o.padHops = 0; o.lastPad = -1;
        o.vy *= 0.62; setMode('swim');
      }
    }
  } else if (o.mode === 'slide') {
    o.vx = Math.max(-620, o.vx - 520 * dt); o.x += o.vx * dt; o.face = -1;
    if (o.x <= SLIDE.x1) { o.y = SLIDE.y1; o.vy = -170; o.leapTop = o.leapFrom = o.y; o.fromWater = false; setMode('air'); bus.emit('slide'); }
    else { o.y = slideY(o.x); o.angle = Math.atan2(slideY(o.x - 4) - o.y, -4); if (Math.random() < dt * 40) part('drop', o.x + 20, o.y - 4, rand(20, 120), -rand(20, 120), 0.5, 2.5); }
  }

  // Walk off the top of the slide
  if (o.mode === 'land' && S.perks.slide && o.landedPlat === slideTop && o.x < slideTop.x - slideTop.w / 2 + 12) startSlide();

  updateChain(dt);
  updateMouth();
  touchThings();
}

const platY = (p, x) => (p.sky ? skyY(p, x) : p.y) + (p.type === 'pad' ? surfaceY(x) * 0.6 : ['raft', 'drum', 'garden', 'market', 'farm'].includes(p.type) ? surfaceY(p.x) * 0.6 : p.type === 'log' ? surfaceY(p.x) * 0.5 : 0);
function supportAt(plats, x, y) { return plats.find(p => Math.abs(x - p.x) < p.w / 2 + 5 && Math.abs(platY(p, x) - y) < 9) || null; }
function startSlide() { const o = otter; setMode('slide'); o.vx = Math.min(o.vx, -120); o.x = Math.min(o.x, SLIDE.x0 - 24); sound.play('whee'); o.joy = 2.5; }
function leaveWater() {
  const o = otter;
  splash(o.x, clamp(-o.vy / 600, 0.25, 0.9)); o.leapFrom = 0; o.leapTop = o.y; o.fromWater = true;
  o.y = Math.min(o.y, surfaceY(o.x)); setMode('air');
}
function land(y, p) {
  const o = otter; if (p && p.type === 'spring') return springUp(p); if (p && p.type === 'drum') return drumUp(p);
  o.y = y; o.vy = 0; o.squash = 0.25; o.landedPlat = p; setMode('land'); sound.play('step');
  if (p && p.type === 'pad') {
    if (p.id !== o.lastPad) { o.padHops++; bus.emit('pad', { streak: o.padHops }); if (o.padHops > 1) floatText(o.x, y - 78, `${o.padHops} pads in a row`); }
    o.lastPad = p.id;
    for (let i = 0; i < 4; i++) part('drop', o.x + rand(-30, 30), 0, rand(-60, 60), -rand(40, 110), 0.5, 2);
  } else { o.padHops = 0; o.lastPad = -1; }
}

function updateMouth() {
  const o = otter;
  if (o.mode === 'land' || o.mode === 'nap' || o.mode === 'fly' || o.mode === 'ride') { o.mx = o.x + o.face * 10; o.my = o.y - 40; }
  else { o.mx = o.x + Math.cos(o.angle) * 26; o.my = o.y + Math.sin(o.angle) * 26; }
}
function updateChain(dt, o = otter) {
  const ch = o.chain, spd = hypot(o.vx, o.vy);
  ch[0].x = o.x + Math.cos(o.angle) * 18; ch[0].y = o.y + Math.sin(o.angle) * 18;
  o.roll += dt * (4 + spd * 0.035);
  const amp = o.mode === 'swim' ? clamp(spd / 250, 0.12, 1.1) * 90 : 0;
  const px = -Math.sin(o.angle), py = Math.cos(o.angle);
  for (let i = 1; i < ch.length; i++) {
    const a = ch[i - 1], b = ch[i], w = Math.sin(o.roll - i * 0.62) * amp * dt * (0.3 + i * 0.11);
    b.x += px * w; b.y += py * w;
    const dx = b.x - a.x, dy = b.y - a.y, d = hypot(dx, dy) || 1, gap = i < 7 ? 10.5 : 12;
    b.x = a.x + dx / d * gap; b.y = a.y + dy / d * gap;
  }
}

// Everything the otter gathers simply by touching it.
function touchThings() {
  const o = otter, ox = o.mx, oy = o.my;
  const bx = o.x, by = o.mode === 'land' || o.mode === 'fly' ? o.y - 26 : o.y;
  if (o.x < 0) return;
  touchPole(bx, by);
  for (const n of nodes) {
    if (n.t > 0 || Math.abs(n.x - bx) > 60 || (n.season !== undefined && n.season !== seasonNow())) continue;
    let ny = n.y;
    if (n.type === 'reed') ny = clamp(by, Math.min(-40, n.y - 60), n.y);
    if (n.type === 'flower') ny -= 12;
    if (n.type === 'pearl' && clamOpen(n) < 0.35) continue;
    if (hypot(n.x - bx, ny - by) < 34 || hypot(n.x - ox, ny - oy) < 26) gather(n, ny);
  }
  touchFruits(bx, by, ox, oy); touchStones(bx, by); touchParts(bx, by); touchMer(bx, by); touchIsle(bx, by); touchBalloonParts(bx, by);
  for (let i = bubbles.length - 1; i >= 0; i--) {
    const b = bubbles[i];
    if (hypot(b.x - ox, b.y - oy) < b.r + 15 || hypot(b.x - bx, b.y - by) < b.r + 14) {
      bubbles.splice(i, 1); sound.play('pop', 14 / (b.r + 4)); burst('bubble', b.x, b.y, 6, 70, 0.5, 2.5); bus.emit('pop');
    }
  }
  if (sky.night > 0.5 && G.rain < 0.6) for (const f of fireflies) {
    if (f.t <= 0 && (hypot(f.x - ox, f.y - oy) < 34 || hypot(f.x - bx, f.y - by) < 34)) {
      f.t = 60; give('firefly', 1, f.x, f.y); burst('spark', f.x, f.y, 8, 60, 0.9, 3, '#ffe58a'); sound.play('pickup', 1.3); bus.emit('firefly');
    }
  }
  if (S.quests.tobias === 2 && S.active.tobias && !S.flags.musicbox && hypot(MUSICBOX.x - bx, MUSICBOX.y - by) < 48) {
    S.flags.musicbox = true; sound.play('chime'); burst('spark', MUSICBOX.x, MUSICBOX.y, 16, 90, 1.2, 4, '#ffe2a0'); floatText(o.x, o.y - 40, 'You found the old music box!');
  }
  if (o.mode === 'swim' || o.mode === 'air' || o.mode === 'fly' || otter.y < SKYLINE) {
    const reach = o.mode === 'fly' ? 34 : o.mode === 'land' ? 22 : o.dashT > 0 ? 15 : 8;
    for (let i = fishes.length - 1; i >= 0; i--) {
      const f = fishes[i];
      if (Math.abs(f.x - ox) > 70) continue;
      if (hypot(f.x - ox, f.y - oy) < reach + SPECIES[f.sp].len * f.size * 0.38) { fishes.splice(i, 1); catchFish(f); }
    }
  }
}
function gather(n, y) {
  n.t = REGROW[n.type] * rand(0.85, 1.25);
  if (n.type === 'wood') n.x = clamp(n.home + rand(-200, 400), n.lo || (n.sea ? 18700 : 200), n.hi || (n.sea ? 28100 : 17500));
  give(n.type, 1, n.x, y);
  sound.play('pickup', { pebble: 0.8, wood: 0.7, reed: 1, flower: 1.2, shell: 1.1, pearl: 1.5, crystal: 1.6, acorn: 0.9 }[n.type]);
  burst('spark', otter.x, y, 5, 50, 0.7, 2.6, '#ffe9b0');
  bus.emit('gather', { res: n.type });
}
function give(res, n, x, y) {
  S.inv[res] = (S.inv[res] || 0) + n;
  if (x !== undefined) floatText(x, y - 26, n > 1 ? `${n} ${RES[res].many}` : RES[res].name[0].toUpperCase() + RES[res].name.slice(1), undefined, { icon: res });
  UI.dirty = true;
}
function catchFish(f) {
  const s = SPECIES[f.sp], o = otter, cm = Math.round(s.len * f.size * 0.9), isNew = !S.fish[f.sp];
  const e = S.fish[f.sp] = S.fish[f.sp] || { have: 0, total: 0, best: 0 };
  const record = !isNew && cm > e.best;
  e.have++; e.total++; e.best = Math.max(e.best, cm);
  o.fishT = 1.4; o.fishId = f.sp; o.joy = 1.2;
  if (f.sp === 'koi') koiTimer = 260;
  burst('spark', f.x, f.y, 10, 90, 0.8, 3, '#fff0c0'); burst('bubble', f.x, f.y, 6, 60, 0.8, 3);
  floatText(o.x, o.y - 58, s.name, undefined, { fish: f.sp, sub: `${cm} cm${isNew ? ', your first one' : record ? ', your biggest yet' : ''}`, gold: isNew || record });
  sound.play(isNew ? 'newfish' : 'catch');
  bus.emit('catch', { sp: f.sp, cm });
  if (isNew) bus.emit('newSpecies', { sp: f.sp });
  UI.dirty = true;
}
const fishTotal = () => FISH_IDS.reduce((n, id) => n + (S.fish[id] ? S.fish[id].have : 0), 0);
function spendFish(n) { // uses the most common catch first, keeps rare ones
  while (n-- > 0) {
    const id = FISH_IDS.filter(k => S.fish[k] && S.fish[k].have > 0).sort((a, b) => S.fish[b].have - S.fish[a].have)[0];
    if (!id) return; S.fish[id].have--;
  }
}

// ---- Drawing
const FUR = { body: '#7d553b', dark: '#5f3f2b', belly: '#dcbc92', nose: '#2c211d', paw: '#6c4731' };
const OUTFITS = {
  none: 'Just fur', scarf: 'Red scarf', crown: 'Flower crown', straw: 'Straw hat', feather: 'Heron feather', captain: 'Party hat', blossom: 'Blossom garland', sailor: 'Sailor hat', kelp: 'Kelp wreath', goggles: 'Diving goggles', wool: 'Woolly hat', star: 'Star clip', angler: 'Little angler light', raincloud: 'Little rain cloud', helmet: 'Builder’s helmet',
  lampion: 'Paper lantern', shades: 'Sunglasses', bowtie: 'Bow tie', pirate: 'Captain’s hat', mertail: 'Merotter tail', santahat: 'Santa hat', rednose: 'Red nose',
};

function drawHead(c, t, happy) {
  // Head centred on 0,0 facing right
  fillEll(c, -8, -9.5, 4, 4, FUR.dark, -0.4); fillEll(c, -8.3, -9, 2, 2, '#a5745a');
  fillEll(c, 0, 0, 14, 12, FUR.body);
  fillEll(c, 7, 4, 9, 7, FUR.belly);
  fillEll(c, 1, 8, 8, 4, FUR.belly);
  fillEll(c, 13.6, 0.2, 3.5, 2.7, FUR.nose); fillEll(c, 14.2, -0.7, 1, 0.6, '#8b7a72');
  const blink = Math.sin(t * 1.1) > 0.985;
  c.strokeStyle = FUR.nose; c.lineWidth = 1.7; c.lineCap = 'round';
  if (blink || happy) { c.beginPath(); c.arc(5, -2.5, 2.8, Math.PI + 0.3, -0.3); c.stroke(); } else { fillEll(c, 5, -3.5, 2.3, 2.7, FUR.nose); fillEll(c, 5.8, -4.5, 0.9, 0.9, '#fff'); }
  if (squirt.on) { // cheeks full of water
    const p = Math.sin(t * 40) * 0.4; fillEll(c, 5, 5.2, 8.4 + p, 6.6 + p, '#e8cda6'); fillEll(c, 14, 5.6, 2.6, 2.9, '#8a4a44'); fillEll(c, 14.6, 5.6, 1.5, 1.9, '#cdeeee'); fillEll(c, 3.4, 4, 3.2, 2.2, 'rgba(226,120,100,.5)');
  } else { c.lineWidth = 1.3; c.beginPath(); c.arc(9.5, 4.6, 3.2, 0.3, 2.4); c.stroke(); fillEll(c, 1.5, 2.6, 2.5, 1.6, 'rgba(226,120,100,.45)'); }
  c.strokeStyle = 'rgba(255,246,225,.75)'; c.lineWidth = 0.8;
  for (const k of [-1, 1, 3]) { c.beginPath(); c.moveTo(9, 3 + k); c.quadraticCurveTo(4, 3.5 + k * 2, -2, 3 + k * 3.2); c.stroke(); }
}
const GIVER = { scarf: 'hector', feather: 'hector', crown: 'pip', straw: 'bruno', blossom: 'hazel', sailor: 'clement', kelp: 'nori', goggles: 'ollie', wool: 'percy', star: 'wilma', angler: 'greta', raincloud: 'wolke', helmet: 'bruno', shades: 'rocco', bowtie: 'rocco', pirate: 'rocco', mertail: 'perla', santahat: 'santa', rednose: 'rudolph' };
function drawHat(c, w = S.outfit) {
  if (w === 'mertail' || w.startsWith('mer:')) return drawMerHat(c, w === 'mertail' ? 'tiara' : w.slice(4));
  if (w === 'santahat' || w === 'rednose') return drawPoleHat(c, w);
  if (w === 'catears') return drawCatEars(c);
  if (w === 'eggshell') return drawEggHat(c);
  if (w === 'oranje') return drawOranjeHat(c);
  if (w === 'tophat') return drawTopHat(c); if (w === 'muts') return drawMuts(c); if (w === 'sunnies') return drawSunnies(c); if (w === 'chefhat') return drawChefHat(c); if (w === 'glowband') return drawGlowband(c);
  if (w === 'lei') return drawLei(c);
  if (w === 'eyepatch') return drawEyepatch(c);
  if (w === 'headband') return drawHeadband(c);
  if (w === 'crown') {
    for (let i = 0; i < 6; i++) { const a = -2.75 + i * 0.36, x = Math.cos(a) * 12.5, y = Math.sin(a) * 11.5; fillEll(c, x, y, 3.4, 3.4, ['#f4c5cf', '#fff3d6', '#f2b84b'][i % 3]); fillEll(c, x, y, 1.2, 1.2, '#c9664f'); }
  } else if (w === 'straw') {
    c.save(); c.rotate(-0.18); fillEll(c, -2, -10, 19, 4, '#d9b25e'); c.fillStyle = '#e8c675'; c.beginPath(); c.moveTo(-12, -11); c.quadraticCurveTo(-10, -24, -1, -24); c.quadraticCurveTo(8, -24, 9, -11); c.fill(); c.fillStyle = '#b9574e'; c.fillRect(-12, -14, 21, 3.4); c.restore();
  } else if (w === 'feather') {
    c.save(); c.translate(-6, -9); c.rotate(-0.5); c.fillStyle = '#7d97ab'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-8, -16, 1, -28); c.quadraticCurveTo(8, -14, 0, 0); c.fill(); line(c, 0, 0, 0, -24, '#dfe7ea', 1.2); c.restore();
  } else if (w === 'blossom') {
    for (let i = 0; i < 5; i++) { const a = -2.6 + i * 0.4, x = Math.cos(a) * 12.5, y = Math.sin(a) * 11.5; for (let k = 0; k < 5; k++) fillEll(c, x + Math.cos(k * 1.257 + i) * 2.8, y + Math.sin(k * 1.257 + i) * 2.8, 2.3, 2.3, i % 2 ? '#fbe0e6' : '#f3a9bc'); fillEll(c, x, y, 1.4, 1.4, '#f2b84b'); }
  } else if (w === 'kelp') {
    for (let i = 0; i < 8; i++) { const a = -2.75 + i * 0.27; c.save(); c.translate(Math.cos(a) * 12.5, Math.sin(a) * 11.5); c.rotate(a + (i % 2 ? 0.5 : 1.1)); fillEll(c, 3, 0, 5.6, 2.3, i % 2 ? '#8d9a44' : '#6b7d3a'); c.restore(); } fillEll(c, -3, -12.5, 2.6, 2.6, '#c9b24e'); fillEll(c, 4, -12, 2.2, 2.2, '#c9b24e');
  } else if (w === 'goggles') {
    line(c, -12, -6, 4, -9, '#34507a', 3.4); c.save(); c.translate(6, -8); c.rotate(-0.25); rrect(c, -7, -4.6, 14, 8.4, 3.6); c.fillStyle = '#e9ae45'; c.fill(); rrect(c, -5, -3, 10, 5.4, 2.4); c.fillStyle = '#a9e2ee'; c.fill(); line(c, -2, 1, 1, -2, '#ffffff', 1.3); c.restore();
  } else if (w === 'wool') {
    c.save(); c.translate(-2, -9); c.rotate(-0.22); c.fillStyle = '#3f7f94'; c.beginPath(); c.moveTo(-12, 0); c.bezierCurveTo(-12, -20, 12, -20, 12, 0); c.fill(); c.strokeStyle = '#f2ead6'; c.lineWidth = 1.8; c.beginPath(); for (let i = 0; i < 7; i++) c.lineTo(-9 + i * 3, i % 2 ? -9 : -6); c.stroke(); rrect(c, -13.5, -3.4, 27, 6.4, 3.2); c.fillStyle = '#f2ead6'; c.fill(); fillEll(c, 0, -17, 4.6, 4.6, '#f2ead6'); c.restore();
  } else if (w === 'angler') {
    const sx = 13 + Math.sin(G.t * 1.6) * 1.6, sy = -27 + Math.sin(G.t * 2.1) * 1.2; line(c, -11, -7, 4, -10.5, '#6c5489', 3.4); c.strokeStyle = '#6c5489'; c.lineWidth = 2; c.beginPath(); c.moveTo(-3, -10); c.bezierCurveTo(-6, -26, 4, -36, sx, sy - 4); c.stroke(); c.globalAlpha = 0.75; c.drawImage(glow('#ffe9a8'), sx - 15, sy - 15, 30, 30); c.globalAlpha = 1; fillEll(c, sx, sy, 4.2, 4.2, '#fff3c4');
  } else if (w === 'helmet') {
    c.save(); c.translate(-2, -8.5); c.rotate(-0.16); c.fillStyle = '#f2b84b'; c.beginPath(); c.moveTo(-13, 0); c.bezierCurveTo(-13, -19, 12, -19, 12, 0); c.fill(); fillEll(c, 2, 0.4, 17, 3, '#e0a13e'); c.fillStyle = '#ffd98a'; c.beginPath(); c.moveTo(-3.4, -13.4); c.quadraticCurveTo(-0.5, -16, 2.6, -13.4); c.lineTo(3.4, -1); c.lineTo(-4, -1); c.fill(); icon.heart(c, 7.4, -6, 0.2, '#b9523f'); c.restore();
  } else if (w === 'raincloud') {
    const cx = -1 + Math.sin(G.t * 1.2) * 1.6, cy = -27 + Math.sin(G.t * 1.9); for (let i = 0; i < 4; i++) { const u = (G.t * 1.1 + i * 0.27) % 1; line(c, cx - 9 + i * 6, cy + 5 + u * 9, cx - 9.6 + i * 6, cy + 8 + u * 9, css('#7fb4dd', 1 - u), 1.5); } for (const [dx, dy, r] of [[-10, 2, 6], [10, 2, 6], [0, 2, 8]]) fillEll(c, cx + dx, cy + dy, r, r * 0.62, '#a9c3e6'); for (const [dx, dy, r] of [[-9, 0, 6.5], [-2, -4, 8], [7, -2, 7]]) fillEll(c, cx + dx, cy + dy, r, r * 0.78, '#f3f8ff');
  } else if (w === 'lampion') {
    const a = Math.sin(G.t * 2.2) * 0.12; line(c, -10, -8, 6, -10, '#b9523f', 3); c.strokeStyle = '#7c5535'; c.lineWidth = 2; c.beginPath(); c.moveTo(-5, -10); c.quadraticCurveTo(-4, -32, 12, -33); c.stroke(); c.save(); c.translate(12, -33); c.rotate(a); paperLantern(c, 0, 12, 0.74, '#ffb98a'); c.restore();
  } else if (w === 'shades') {
    line(c, -11, -6, 2, -5, '#2b2a33', 2.4); rrect(c, 0, -8, 9.6, 7, 3); c.fillStyle = '#2b2a33'; c.fill(); rrect(c, 10.4, -7.4, 6, 6, 2.6); c.fill(); line(c, 9, -5.6, 11, -5.6, '#2b2a33', 1.8); line(c, 2.4, -5.4, 5.4, -7, '#8fd0e0', 1.5);
  } else if (w === 'bowtie') {
    c.save(); c.translate(0, 14); c.rotate(0.06); c.fillStyle = '#b9523f'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-11, -6.5); c.quadraticCurveTo(-13, 0, -11, 6.5); c.closePath(); c.fill(); c.beginPath(); c.moveTo(0, 0); c.lineTo(11, -6.5); c.quadraticCurveTo(13, 0, 11, 6.5); c.closePath(); c.fill(); fillEll(c, -7.4, 0, 1.3, 1.3, '#ffe3b0'); fillEll(c, 7.4, 0, 1.3, 1.3, '#ffe3b0'); fillEll(c, 0, 0, 3, 3.4, '#8f3a2d'); c.restore();
  } else if (w === 'pirate') {
    c.save(); c.translate(-1, -9); c.rotate(-0.14); c.fillStyle = '#2f3346'; c.beginPath(); c.moveTo(-18, 1); c.quadraticCurveTo(-15, -13, -7, -14); c.quadraticCurveTo(0, -20, 7, -14); c.quadraticCurveTo(15, -13, 18, 1); c.quadraticCurveTo(0, -6, -18, 1); c.fill(); c.strokeStyle = '#e8c675'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(-17, 0.4); c.quadraticCurveTo(0, -6.6, 17, 0.4); c.stroke(); c.save(); c.translate(0, -10); drawFish(c, 'minnow', 0.5, 0, false); c.restore(); c.restore();
  } else if (w === 'juni') { // the flower behind Juni's ear
    c.save(); c.translate(-7, -12); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; fillEll(c, Math.cos(a) * 3.6, Math.sin(a) * 3.6, 3, 3, '#f7f0ff'); } fillEll(c, 0, 0, 2.2, 2.2, '#a994e0'); c.restore();
  } else if (w === 'star') {
    c.save(); c.translate(-3, -13); c.rotate(-0.3 + Math.sin(G.t * 1.5) * 0.08); c.fillStyle = '#ffd95e'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - 1.57, r = i % 2 ? 3.6 : 8; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); fillEll(c, -1, -1, 1.6, 1.3, '#fff7d0'); c.restore();
  } else if (w === 'sailor') {
    c.save(); c.translate(-2, -10); c.rotate(-0.2); rrect(c, -10, -9, 20, 9, 3); c.fillStyle = '#34507a'; c.fill(); fillEll(c, 0, -10, 13, 4.4, '#fbf5e6'); fillEll(c, 0, -12, 8, 3, '#fffdf6'); line(c, -10, -3, -17, 2, '#34507a', 2.6); fillEll(c, 5, -4.5, 2, 2, '#e0b04e'); c.restore();
  } else if (w === 'captain') {
    c.save(); c.translate(-2, -10); c.rotate(-0.15); c.fillStyle = '#7fb6a4'; c.beginPath(); c.moveTo(-9, 2); c.lineTo(0, -24); c.lineTo(9, 2); c.fill(); line(c, -5.6, -6, 5, -3, '#f7e3b5', 2.4); line(c, -2.8, -14, 3, -12, '#f7e3b5', 2); fillEll(c, 0, -25, 4, 4, '#f2b84b'); c.restore();
  }
}

function drawOtter(c, o = otter) {
  const t = G.t;
  if (o.mode === 'land' || o.mode === 'fly' || o.mode === 'ride' || (o.mode === 'air' && o.glide > 0.5)) return drawUpright(c, o, t);
  if (o.mode === 'nap') return o.lap ? drawLap(c, o, t) : o.sauna ? drawSaunaOtter(c, o, t) : o.sunbed ? drawSunOtter(c, o, t) : o.floaty ? drawFloatyOtter(c, o, t) : drawNap(c, o, t);
  if (o.floating > 0.02) return drawFloat(c, o, t);
  const ch = o.chain, W = [10, 12.5, 13.5, 14, 14, 13, 11, 7, 5, 2.4];
  const flip = Math.cos(o.angle) < 0 ? -1 : 1, mer = o.mer || (o === otter && S.outfit === 'mertail' ? HUBTAIL : null);
  const nrm = ch.map((p, i) => { const a = ch[Math.max(0, i - 1)], b = ch[Math.min(ch.length - 1, i + 1)], dx = a.x - b.x, dy = a.y - b.y, l = hypot(dx, dy) || 1; return [-dy / l, dx / l]; });
  const at = (i, k) => [ch[i].x + nrm[i][0] * W[i] * k * flip, ch[i].y + nrm[i][1] * W[i] * k * flip];
  // Paws (behind)
  const pad = o.mode === 'swim' ? Math.sin(o.roll) : 0.4;
  const paw = (i, k, sw, len, col) => {
    const [x, y] = at(i, k), a = Math.atan2(nrm[i][1] * flip, nrm[i][0] * flip) + sw * flip;
    c.save(); c.translate(x, y); c.rotate(a); fillEll(c, len * 0.45, 0, len * 0.62, 4.4, col); c.restore();
  };
  paw(2, 0.5, 0.9 + pad * 0.5, 15, FUR.dark); if (!mer) paw(6, 0.4, 1.1 - pad * 0.5, 17, FUR.dark);
  drawTank(c, ch, nrm, flip);
  const L = [], R = [];
  for (let i = 0; i < ch.length; i++) { L.push(at(i, -1)); R.push(at(i, 1)); }
  c.fillStyle = FUR.body; blob(c, L.concat(R.reverse())); c.fill();
  // Lighter belly
  const B1 = [], B2 = []; for (let i = 0; i < 7; i++) { B1.push(at(i, 0.25)); B2.push(at(i, 0.86)); }
  c.fillStyle = FUR.belly; blob(c, B1.concat(B2.reverse())); c.fill();
  drawStraps(c, at);
  paw(2, 0.6, 0.7 - pad * 0.6, 15, FUR.paw); if (mer) drawSwimTail(c, at, ch, flip, mer, o); else paw(6, 0.6, 0.9 + pad * 0.6, 17, FUR.paw);
  if (S.outfit === 'scarf') {
    const a = at(1, -1.05), b = at(1, 1.05); line(c, a[0], a[1], b[0], b[1], '#c9503f', 8);
    c.strokeStyle = '#c9503f'; c.lineWidth = 7; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(ch[3].x + nrm[3][0] * -22 * flip, ch[3].y + nrm[3][1] * -22 * flip + Math.sin(t * 8) * 4, ch[4].x + nrm[4][0] * -24 * flip, ch[4].y + nrm[4][1] * -24 * flip + Math.sin(t * 8 + 1) * 6); c.stroke();
  }
  c.save();
  c.translate(ch[0].x + Math.cos(o.angle) * 6, ch[0].y + Math.sin(o.angle) * 6); c.rotate(headAngle(o)); c.scale(1, flip);
  if (o.fishT > 0) { c.save(); c.translate(17, 5); c.rotate(1.3); drawFish(c, o.fishId, 0.72, t * 22); c.restore(); }
  drawHead(c, t, o.joy > 0); if (o === otter) drawCraze(c, t); drawHat(c); drawRider(c, t, o); drawMask(c); c.restore();
}

function drawUpright(c, o, t) {
  const moving = Math.abs(o.vx) > 14, ph = o.walk * 3.2, sway = moving ? Math.sin(ph) : 0, breath = Math.sin(t * 2) * 0.7;
  const bob = moving ? Math.abs(Math.cos(ph)) * 3 : breath;
  c.save(); c.translate(o.x, o.y + o.hop); c.scale(o.face * (1 + o.squash * 0.5), 1 - o.squash * 0.6); c.lineCap = 'round';
  // Tail
  const mer = o === otter && S.outfit === 'mertail'; c.fillStyle = mer ? HUBTAIL.tail : FUR.dark; const tw = Math.sin(t * 2.2 + ph) * 4;
  if (mer) { c.save(); c.translate(-38, -8 + tw * 0.8); c.rotate(Math.PI + 0.25 + tw * 0.03); drawFluke(c, HUBTAIL, 0.62, tw / 4); c.restore(); c.fillStyle = HUBTAIL.tail; }
  blob(c, [[-6, -22], [-18, -14], [-32, -6 + tw * 0.5], [-46, -9 + tw], [-34, -1 + tw * 0.4], [-14, -3], [-2, -8]]); c.fill();
  // Feet
  const step = k => { const s = moving ? Math.sin(ph + k) : 0; return [s * 8, moving ? -Math.max(0, Math.cos(ph + k)) * 7 : 0]; };
  const a = step(0), b = step(Math.PI);
  fillEll(c, -3 + a[0], -4 + a[1], 9.5, 4.6, FUR.dark); fillEll(c, 5 + b[0], -4 + b[1], 9.5, 4.6, FUR.paw);
  c.translate(0, -bob); c.rotate(sway * 0.05 + (moving ? 0.05 : 0));
  // Far arm
  const happy = o.joy > 0, wave = o.mode === 'air' ? -2.3 : happy ? -2.4 + Math.sin(t * 14) * 0.3 : 0;
  const juggling = play.on, arm = (x, y, ang, col) => { c.save(); c.translate(x, y); c.rotate(ang); fillEll(c, 0, 8, 4.4, 10, col); c.restore(); };
  const up = juggling ? Math.sin(Math.min(1, play.u) * Math.PI) * 0.35 : 0;
  arm(8, -39, juggling ? -1.75 + up : -0.5 - sway * 0.5 + wave, FUR.dark);
  // Body
  c.fillStyle = FUR.body; blob(c, [[-14, -8], [-16, -22], [-11, -40], [-5, -50], [6, -50], [11, -40], [15, -22], [13, -7], [0, -3]]); c.fill();
  c.fillStyle = FUR.belly; blob(c, [[-3, -8], [-2, -24], [1, -42], [8, -44], [11, -34], [13, -20], [11, -8]]); c.fill();
  if (mer) { c.fillStyle = HUBTAIL.tail; blob(c, [[-16, -23], [-17, -10], [-9, -3], [6, -3], [14, -9], [15, -22], [0, -18]]); c.fill(); for (let i = 0; i < 5; i++) fillEll(c, -14 + i * 7, -22 + Math.sin(i / 4 * Math.PI) * 3, 4.6, 4.6, i % 2 ? HUBTAIL.scale : HUBTAIL.fin); }
  arm(juggling ? 3 : -4, -39, juggling ? -1.3 - up : 0.25 + sway * 0.6 - wave, FUR.paw);
  if (S.outfit === 'scarf') { line(c, -7, -47, 10, -46, '#c9503f', 8); c.strokeStyle = '#b54434'; c.lineWidth = 7; c.beginPath(); c.moveTo(-5, -45); c.quadraticCurveTo(-16, -40, -15 + Math.sin(t * 3) * 2, -28); c.stroke(); }
  c.save(); c.translate(3, -58 + (moving ? 0 : breath * 0.5)); c.rotate(juggling ? -0.16 - up * 0.7 : squirt.on ? -clamp(-Math.sin(squirt.aim), -0.4, 1) * 0.6 : moving ? sway * 0.05 : Math.sin(t * 0.7) * 0.05); drawHead(c, t, happy); if (o === otter) drawCraze(c, t); drawHat(c); drawRider(c, t, o); c.restore(); if (o === otter && nibble.on) drawSnack(c, 21, -47, t);
  if (o.fishT > 0) { c.save(); c.translate(14, -36); c.rotate(-0.3); drawFish(c, o.fishId, 0.7, t * 20); c.restore(); }
  c.restore();
}

function drawFloat(c, o, t) {
  const k = smooth(0, 1, o.floating), bob = Math.sin(t * 1.4) * 2;
  c.save(); c.translate(o.x, surfaceY(o.x) + lerp(7, 3, k) + bob); c.scale(-o.face, 1); c.rotate(Math.sin(t * 0.9) * 0.04);
  const mer = o === otter && S.outfit === 'mertail', fl = Math.sin(t * 1.6);
  if (mer) { c.save(); c.translate(-70, 1 + fl * 5); c.rotate(Math.PI - fl * 0.12); drawFluke(c, HUBTAIL, 0.8, fl); c.restore(); }
  c.fillStyle = mer ? HUBTAIL.tail : FUR.dark; blob(c, [[-30, -2], [-44, 4], [-62, 5 + fl * 3], [-76, 2 + fl * 5], [-58, -1], [-40, -7]]); c.fill();
  c.fillStyle = FUR.body; blob(c, [[-36, 2], [-22, 11], [4, 12], [26, 8], [32, -2], [20, -12], [-4, -14 * k - 2], [-26, -11]]); c.fill();
  c.fillStyle = FUR.belly; blob(c, [[-28, -5], [-10, 1], [12, 2], [26, -3], [18, -11], [-4, -13 * k - 2], [-24, -10]]); c.fill();
  if (mer) { c.fillStyle = HUBTAIL.tail; blob(c, [[-62, 1 + fl * 2], [-36, -11], [-18, -12], [-14, 0], [-18, 11], [-38, 9], [-62, 7 + fl * 2]]); c.fill(); for (let i = 0; i < 4; i++) fillEll(c, -16, -10 + i * 6.4, 4.4, 4.4, i % 2 ? HUBTAIL.scale : HUBTAIL.fin); } else { fillEll(c, -32, -11 + Math.sin(t * 2) * 1.5, 5, 8, FUR.paw, 0.2); fillEll(c, -23, -13 + Math.sin(t * 2 + 1) * 1.5, 5, 8, FUR.paw, 0.1); }
  // A favourite pebble resting on the belly
  const toss = Math.max(0, Math.sin(t * 1.9)) * 13 * k;
  if (o === otter && nibble.on) drawSnack(c, 27, -19, t); else if (!play.on && !o.lap && !o.sauna && !o.sunbed && !o.floaty) drawStone(c, S.stone, 5, -20 - toss, 0.8, toss * 0.1);
  fillEll(c, 13, -13, 8, 3.8, FUR.paw, -0.5); fillEll(c, -3, -13, 8, 3.8, FUR.paw, 0.5);
  if (S.outfit === 'scarf') line(c, 27, -11, 29, 6, '#c9503f', 8);
  c.save(); c.translate(39, -6); c.rotate(-1.05); drawHead(c, t, true); if (o === otter) drawCraze(c, t); drawHat(c); drawRider(c, t, o); c.restore();
  c.restore();
}

function drawNap(c, o, t) {
  const br = Math.sin(t * 1.6) * 1.5;
  c.save(); c.translate(o.x, o.y - 20);
  c.fillStyle = FUR.body; blob(c, [[-30, 2], [-34, -12], [-16, -24 - br], [8, -25 - br], [28, -14], [30, 2], [0, 6]]); c.fill();
  c.strokeStyle = FUR.dark; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(-26, 0); c.quadraticCurveTo(-6, 8, 18, 2); c.stroke();
  c.save(); c.translate(20, -7 - br * 0.4); c.rotate(0.35); drawHead(c, t, true); drawHat(c); drawRider(c, t, o); c.restore();
  c.restore();
  if (Math.random() < 0.02) part('zzz', o.x + 26, o.y - 50, 8, -22, 2.4, 13, '#fff6df');
}
