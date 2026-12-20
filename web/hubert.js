'use strict';
// Everything you can build in Hubert's cave. Each item has a fixed spot; its ghost shows until built.
// draw() works at the item's spot with y = 0 on the floor and negative y going up.

const WOODC = '#a4754a', WOODD = '#7c5535', STONE = '#9c958a', STONED = '#7a746b';
const RUGS = [['#b9574e', '#f0d9a8', '#6f9c8d'], ['#4f7f86', '#f4e3bf', '#d98e4a'], ['#8a6a94', '#f3d5c8', '#e0b04e'], ['#7c9457', '#f5ecd0', '#c9664f']];

function flame(c, x, y, s, t, k = 0) {
  const f = Math.sin(t * 9 + k) * 2 + Math.sin(t * 14 + k * 2);
  for (const [col, m] of [['#e8743b', 1], ['#f6a945', 0.68], ['#ffe39a', 0.38]]) {
    c.fillStyle = col; c.beginPath(); c.moveTo(x - 9 * s * m, y); c.quadraticCurveTo(x - 11 * s * m, y - 14 * s * m, x + f * 0.5 * m, y - (28 + f) * s * m); c.quadraticCurveTo(x + 11 * s * m, y - 13 * s * m, x + 9 * s * m, y); c.fill();
  }
}

const BUILDS = [
  { id: 'bed', room: 0, x: -775, name: 'Reed bed', cost: { reed: 6, flower: 2 }, cozy: 2, text: 'Soft, rustly and just your size. Nap until morning or nightfall.',
    draw(c, t, v) {
      rrect(c, -50, -15, 100, 15, 7); c.fillStyle = '#8a7440'; c.fill();
      for (let i = 0; i < 16; i++) line(c, -48 + i * 6.2, -3, -44 + i * 6.2 + Math.sin(i * 9) * 4, -19 - hash(i) * 5, i % 2 ? '#c9ae66' : '#a8904f', 3);
      rrect(c, -44, -21, 82, 10, 5); c.fillStyle = RUGS[v % 4][0]; c.fill(); for (let i = 0; i < 5; i++) fillEll(c, -34 + i * 16, -16, 3, 3, RUGS[v % 4][1]);
      fillEll(c, 36, -24, 15, 8, '#f3e8cf', -0.2); fillEll(c, -54, -14, 4, 4, '#f4c5cf'); fillEll(c, 53, -12, 4, 4, '#f2b84b');
    }, use: { label: () => (sky.night > 0.5 ? 'Sleep until morning' : 'Nap until nightfall'), fn: () => nap() } },
  { id: 'hearth', room: 0, x: -610, name: 'Stone hearth', cost: { pebble: 8, wood: 4 }, cozy: 3, light: [0, -30, 330, '#ffb35c', 0.3], text: 'Warms the whole burrow. Cook a fish here to swim faster for a while.',
    draw(c, t, v, ghost) {
      c.fillStyle = STONED; c.beginPath(); c.moveTo(-22, -70); c.lineTo(-15, -340); c.lineTo(15, -340); c.lineTo(22, -70); c.fill();
      for (let i = 0; i < 17; i++) { rrect(c, -20 + (i % 2) * 16 + i * 0.4, -86 - i * 15, 17, 11, 4); c.fillStyle = i % 3 ? '#8c857b' : STONE; c.fill(); }
      rrect(c, -44, -76, 88, 76, 14); c.fillStyle = STONE; c.fill();
      for (let i = 0; i < 11; i++) { const a = Math.PI + i * Math.PI / 10; fillEll(c, Math.cos(a) * 36, -30 + Math.sin(a) * 36, 8, 7, i % 2 ? '#b1aa9d' : '#8c857b'); }
      c.fillStyle = '#2d211d'; c.beginPath(); c.moveTo(-27, -3); c.lineTo(-27, -32); c.arc(0, -32, 27, Math.PI, 0); c.lineTo(27, -3); c.fill();
      line(c, -16, -5, 14, -9, WOODD, 7); line(c, -13, -10, 16, -5, '#5d3d2a', 7);
      if (!ghost && !(G.doused > 0)) { flame(c, -8, -9, 0.8, t, 1); flame(c, 8, -9, 0.75, t, 4); flame(c, 0, -8, 1.1, t); if (Math.random() < 0.06) part('spark', this.x + rand(-10, 10), HUBERT.floor - 34, rand(-8, 8), -rand(20, 50), 0.9, 1.6, '#ffcf7a'); }
      rrect(c, -50, -84, 100, 10, 4); c.fillStyle = WOODC; c.fill();
      fillEll(c, -30, -91, 6, 7, '#6f9c8d'); fillEll(c, 24, -89, 8, 5, '#d8c7a5');
    }, use: { label: () => (fishTotal() > 0 ? 'Cook a fish (uses 1)' : 'Warm your paws'), fn: () => cook() } },
  { id: 'shelf', room: 0, x: -695, name: 'Driftwood shelf', cost: { wood: 5 }, cozy: 1, wall: true, text: 'Shows off your very best finds.',
    draw(c) {
      for (const y of [-122, -166]) { rrect(c, -34, y, 66, 7, 3); c.fillStyle = WOODC; c.fill(); line(c, -26, y + 7, -20, y + 16, WOODD, 3); line(c, 24, y + 7, 18, y + 16, WOODD, 3); }
      const st = S.inv; fillEll(c, -22, -127, 7, 5, '#a9a59b'); fillEll(c, -9, -126, 5, 4, '#c9c4b6');
      if ((st.shell || 0) + S.stats.shells > 0) { fillEll(c, 6, -127, 6, 5, '#f0cdb4'); line(c, 6, -123, 6, -131, '#d49f85', 1.2); line(c, 6, -123, 2, -130, '#d49f85', 1.2); line(c, 6, -123, 10, -130, '#d49f85', 1.2); }
      if (S.stats.pearls > 0) { fillEll(c, 22, -127, 5, 5, '#f7eef2'); fillEll(c, 20.5, -128.5, 1.6, 1.6, '#fff'); }
      rrect(c, -26, -184, 13, 18, 4); c.fillStyle = '#7fb6a4'; c.fill(); fillEll(c, -19, -190, 5, 5, '#f4c5cf'); fillEll(c, -24, -193, 4, 4, '#fff3d6'); rrect(c, 0, -180, 24, 14, 3); c.fillStyle = '#d98e4a'; c.fill(); c.fillStyle = '#f4e3bf'; c.fillRect(3, -176, 18, 2);
    } },
  { id: 'rug', room: 0, x: -510, name: 'Woven rug', cost: { reed: 8, flower: 3 }, cozy: 2, flat: true, text: 'No more cold paws. Press again to change its colours.',
    draw(c, t, v) {
      const [a, b, d] = RUGS[v % 4];
      fillEll(c, 0, 2, 58, 7.5, a); fillEll(c, 0, 1.6, 45, 5.4, b); fillEll(c, 0, 1.4, 31, 3.6, d); fillEll(c, 0, 1.2, 14, 1.8, b);
      for (let i = 0; i < 6; i++) { line(c, -58 - 1, 1 + i - 2, -66, i * 2 - 4, b, 1.4); line(c, 58, 1 + i - 2, 66, i * 2 - 4, b, 1.4); }
    }, use: { label: () => 'Change the colours', fn: b => recolour(b) } },
  { id: 'lantern', room: 0, x: -425, name: 'Firefly lantern', cost: { firefly: 3, wood: 2, flower: 2 }, cozy: 2, hang: true, light: [0, -168, 230, '#ffe28a', 0.4], text: 'You also carry a small one with you, so The Deep is no longer dark.',
    draw(c, t, v, ghost) {
      const s = Math.sin(t * 1.1) * 0.05; c.save(); c.translate(0, -262); c.rotate(s);
      line(c, 0, -70, 0, 70, WOODD, 2.5); rrect(c, -15, 72, 30, 38, 9); c.fillStyle = 'rgba(255,236,170,.4)'; c.fill(); c.strokeStyle = WOODD; c.lineWidth = 3; c.stroke(); rrect(c, -11, 66, 22, 8, 3); c.fillStyle = WOODD; c.fill();
      if (!ghost) for (let i = 0; i < 4; i++) fillEll(c, Math.sin(t * 1.3 + i * 2) * 8, 91 + Math.cos(t * 1.7 + i * 3) * 11, 2.6, 2.6, '#ffef9e'); c.restore();
    } },
  { id: 'dig1', room: 0, x: -836, name: 'Dig the parlour', cost: { pebble: 8, wood: 6, shell: 6 }, cozy: 1, dig: 1, text: 'A whole second room to fill with nice things.', draw: drawDig },

  { id: 'painting', room: 1, x: -912, name: 'River painting', cost: { wood: 3, flower: 5 }, cozy: 2, wall: true, text: 'Petal paint on driftwood. You were very proud of the sun.',
    draw(c) {
      rrect(c, -30, -168, 60, 46, 3); c.fillStyle = WOODD; c.fill(); c.save(); rrect(c, -25, -163, 50, 36, 1); c.clip();
      c.fillStyle = '#f5d9a8'; c.fillRect(-25, -163, 50, 36); fillEll(c, 10, -150, 7, 7, '#e8743b'); c.fillStyle = '#83b89d'; blob(c, [[-30, -140], [-12, -152], [6, -142], [28, -148], [30, -125], [-30, -125]]); c.fill(); c.fillStyle = '#4f9a98'; c.fillRect(-25, -139, 50, 14);
      fillEll(c, -6, -138, 8, 3.4, FUR.body); fillEll(c, 2, -141, 4, 3.6, FUR.body); c.restore();
    } },
  { id: 'chair', room: 1, x: -995, name: 'Mossy armchair', cost: { wood: 8, reed: 8 }, cozy: 3, text: 'Sink in. Press again to pick another cushion.',
    draw(c, t, v) {
      const col = ['#7c9457', '#4f7f86', '#b9574e', '#8a6a94'][v % 4], dk = ['#627642', '#3c656b', '#94433c', '#6d5276'][v % 4];
      line(c, -30, -8, -32, 0, WOODD, 6); line(c, 30, -8, 32, 0, WOODD, 6);
      rrect(c, -34, -84, 68, 78, 24); c.fillStyle = dk; c.fill(); rrect(c, -26, -76, 52, 46, 18); c.fillStyle = col; c.fill();
      rrect(c, -30, -36, 60, 20, 9); c.fillStyle = col; c.fill(); rrect(c, -44, -46, 20, 42, 10); c.fillStyle = dk; c.fill(); rrect(c, 24, -46, 20, 42, 10); c.fill(); fillEll(c, 4, -48, 13, 11, '#f0d9a8', 0.2);
    }, use: { label: () => 'Change the colours', fn: b => recolour(b) } },
  { id: 'lights', room: 1, x: -1070, name: 'Fairy lights', cost: { flower: 6, shell: 5, firefly: 3 }, cozy: 3, hang: true, light: [0, -215, 320, '#ffd9a0', 0.35], text: 'Glowing seed pods strung from root to root.',
    draw(c, t, v, ghost) {
      c.strokeStyle = '#c9ab7c'; c.lineWidth = 1.8;
      const P = i => { const u = i / 16, x = -190 + u * 400; return [x, -238 + Math.abs(Math.sin(u * Math.PI * 3)) * 34 + Math.sin(t + i) * 0.8]; };
      c.beginPath(); for (let i = 0; i <= 16; i++) { const p = P(i); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.stroke();
      for (let i = 0; i <= 16; i++) { const p = P(i), on = ghost ? 0.5 : 0.65 + 0.35 * Math.sin(t * 2 + i * 1.9); fillEll(c, p[0], p[1] + 6, 4.5, 6, css(['#ffd27a', '#f7a98b', '#bfe3c9'][i % 3], on)); }
    } },
  { id: 'window', room: 1, x: -1145, name: 'Round window', cost: { pebble: 8, wood: 5 }, cozy: 3, wall: true, text: 'Watch the sky change without leaving home.',
    draw(c, t) {
      fillEll(c, 0, -150, 47, 47, WOODD); fillEll(c, 0, -150, 40, 40, css(sky.hor)); c.save(); ell(c, 0, -150, 40, 40); c.clip();
      const g = c.createLinearGradient(0, -190, 0, -110); g.addColorStop(0, css(sky.top)); g.addColorStop(1, css(sky.hor)); c.fillStyle = g; c.fillRect(-40, -190, 80, 80);
      if (sky.night > 0.5) { fillEll(c, 12, -165, 9, 9, '#f5f0d8'); for (let i = 0; i < 9; i++) fillEll(c, -36 + hash(i) * 70, -186 + hash(i + 7) * 44, 1.1, 1.1, '#fff'); } else fillEll(c, 12, -164, 10, 10, '#fff2c4');
      c.fillStyle = css(sky.hm); blob(c, [[-50, -128], [-20, -140], [8, -130], [34, -138], [50, -126], [50, -100], [-50, -100]]); c.fill();
      if (G.rain > 0.2) for (let i = 0; i < 8; i++) { const y = ((t * 160 + i * 23) % 90) - 195; line(c, -35 + i * 10, y, -37 + i * 10, y + 9, 'rgba(230,240,250,.5)', 1.2); } c.restore();
      line(c, -40, -150, 40, -150, WOODC, 4); line(c, 0, -190, 0, -110, WOODC, 4); c.strokeStyle = WOODC; c.lineWidth = 7; ell(c, 0, -150, 43, 43); c.stroke(); rrect(c, -36, -106, 72, 7, 3); c.fillStyle = WOODC; c.fill();
      fillEll(c, -18, -112, 8, 6, '#c9664f'); fillEll(c, -18, -121, 7, 6, '#7c9457');
    } },
  { id: 'bath', room: 1, x: -1232, name: 'Warm spring bath', cost: { pebble: 12, shell: 6 }, cozy: 4, text: 'Bubbly, steamy and always the right temperature.',
    draw(c, t, v, ghost) {
      fillEll(c, 0, -17, 60, 17, STONED); fillEll(c, 0, -25, 52, 10, '#6fb9b4'); fillEll(c, 0, -24, 46, 7, '#9ad8cd');
      for (let i = 0; i < 9; i++) fillEll(c, -54 + i * 13.5, -8 - Math.sin(i / 8 * Math.PI) * -3, 9, 7.5, i % 2 ? STONE : '#b1aa9d');
      for (let i = 0; i < 5; i++) fillEll(c, -28 + i * 14, -25 + Math.sin(t * 3 + i * 2) * 2, 3, 2, '#e4f7f0'); fillEll(c, 30, -29, 7, 5, '#f3cf5b'); fillEll(c, 35, -35, 4, 4, '#f6d76c');
      if (!ghost && Math.random() < 0.05) part('steam', this.x + rand(-35, 35), HUBERT.floor - 34, 0, -rand(14, 26), 2.4, rand(8, 15), '#ffffff');
    }, use: { label: () => 'Splash about', fn: () => { burst('bubble', -1232, HUBERT.floor - 40, 18, 90, 1.6, 5); sound.play('splash', 0.4); otter.joy = 3; burst('heart', -1232, HUBERT.floor - 60, 4, 40, 1.4, 7, '#e88d8d'); bus.emit('bath'); } } },
  { id: 'dig2', room: 1, x: -1318, name: 'Dig the moon room', cost: { pebble: 12, wood: 10, shell: 12 }, cozy: 1, dig: 2, text: 'The quietest room, right under the meadow.', draw: drawDig },

  { id: 'chimes', room: 2, x: -1385, name: 'Pearl chimes', cost: { pearl: 2, wood: 3, shell: 4 }, cozy: 3, hang: true, text: 'They ring softly when you walk by.',
    draw(c, t) {
      const k = G.chime > 0 ? G.chime * 0.35 : 0.03; line(c, 0, -300, 0, -222, WOODD, 2); rrect(c, -24, -224, 48, 6, 3); c.fillStyle = WOODC; c.fill();
      for (let i = 0; i < 5; i++) { const s = Math.sin(t * 4 + i) * k; c.save(); c.translate(-20 + i * 10, -218); c.rotate(s); line(c, 0, 0, 0, 24 + (i % 3) * 8, '#d8c7a5', 1.2); fillEll(c, 0, 28 + (i % 3) * 8, 4.6, 4.6, i % 2 ? '#f7eef2' : '#f0cdb4'); c.restore(); }
    }, use: { label: () => 'Ring the chimes', fn: () => { G.chime = 1; sound.play('chime'); } } },
  { id: 'bowl', room: 2, x: -1455, name: 'Friends’ pool', cost: { pebble: 10, pearl: 1, shell: 5 }, cozy: 3, text: 'Every kind of fish you have met likes to visit.',
    draw(c, t, v, ghost) {
      rrect(c, -42, -22, 84, 22, 8); c.fillStyle = WOODD; c.fill(); c.save(); rrect(c, -44, -98, 88, 78, 26); c.fillStyle = 'rgba(126,200,200,.75)'; c.fill(); c.clip();
      fillEll(c, 0, -20, 50, 9, '#d8c08c'); for (let i = 0; i < 3; i++) { c.strokeStyle = '#5f9a6a'; c.lineWidth = 4; c.beginPath(); c.moveTo(-28 + i * 26, -22); c.quadraticCurveTo(-28 + i * 26 + Math.sin(t + i) * 8, -40, -26 + i * 26 + Math.sin(t * 1.2 + i) * 10, -56 - i * 5); c.stroke(); }
      if (!ghost) FISH_IDS.filter(id => S.fish[id]).slice(0, 12).forEach((id, i) => { const p = t * (0.35 + hash(i) * 0.3) + i * 1.7, x = Math.sin(p) * 30; c.save(); c.translate(x, -32 - hash(i + 3) * 52); c.scale(Math.cos(p) > 0 ? 1 : -1, 1); const s = 15 / SPECIES[id].len; drawFish(c, id, s, t * 8 + i); c.restore(); });
      c.restore(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2.5; rrect(c, -44, -98, 88, 78, 26); c.stroke();
    } },
  { id: 'musicbox', room: 2, x: -1535, name: 'Music box table', cost: { wood: 4, shell: 4 }, cozy: 3, needs: 'musicbox', needText: 'Tobias knows where a music box lies', text: 'From the old boat. It still remembers its tune.',
    draw(c, t, v, ghost) {
      rrect(c, -30, -46, 60, 7, 3); c.fillStyle = WOODC; c.fill(); line(c, 0, -40, 0, -6, WOODD, 8); line(c, -18, -2, 18, -2, WOODD, 7);
      rrect(c, -17, -66, 34, 20, 3); c.fillStyle = '#9a4a3c'; c.fill(); line(c, -17, -56, 17, -56, '#e8c675', 2); c.save(); c.translate(0, -66); c.rotate(-0.5); rrect(c, -17, -5, 34, 5, 2); c.fillStyle = '#b55c4b'; c.fill(); c.restore();
      c.save(); c.translate(4, -70); c.scale(Math.cos(t * 2), 1); fillEll(c, 0, -5, 3.4, 6, '#f7e3b5'); fillEll(c, 0, -13, 3, 3, '#f7e3b5'); c.restore();
      if (!ghost && Math.random() < 0.02) part('note', this.x, HUBERT.floor - 76, rand(-12, 12), -24, 2, 12, '#ffe2a0');
    }, use: { label: () => 'Wind it up', fn: () => { [523, 659, 784, 659, 880, 784, 659, 587, 523, 587, 659, 784, 1047].forEach((f, i) => sound.pluck(f, 0.13, i * 0.24)); for (let i = 0; i < 6; i++) part('note', -1535 + rand(-20, 20), HUBERT.floor - 80, rand(-20, 20), -30, 2.2, 13, '#ffe2a0'); otter.joy = 3; } } },
  { id: 'skylight', room: 2, x: -1620, name: 'Star skylight', cost: { pearl: 2, pebble: 10, firefly: 4 }, cozy: 4, wall: true, light: [0, -215, 260, '#cfd8ff', 0.3], text: 'A little window to the stars, even at noon.',
    draw(c, t) {
      fillEll(c, 0, -222, 62, 30, WOODD); fillEll(c, 0, -222, 55, 24, '#1b2552'); c.save(); ell(c, 0, -222, 55, 24); c.clip();
      for (let i = 0; i < 26; i++) fillEll(c, -52 + hash(i) * 104, -244 + hash(i + 11) * 44, 1 + hash(i + 3), 1 + hash(i + 3), css('#ffffff', 0.5 + 0.5 * Math.sin(t * 2 + i * 2)));
      fillEll(c, 22, -228, 8, 8, '#f5f0d8'); fillEll(c, 25.5, -230, 7, 7, '#1b2552'); const m = (t * 0.25) % 1; line(c, -50 + m * 130, -242 + m * 30, -62 + m * 130, -245 + m * 30, css('#ffffff', Math.sin(m * Math.PI)), 1.6); c.restore();
      c.strokeStyle = WOODC; c.lineWidth = 5; ell(c, 0, -222, 57, 26); c.stroke();
    } },
  { id: 'garden', room: 2, x: -1725, name: 'Mushroom garden', cost: { wood: 6, flower: 6, shell: 6 }, cozy: 4, light: [0, -40, 210, '#a6f0d0', 0.32], text: 'Glows gently and grows a flower for you each morning.',
    draw(c, t) {
      rrect(c, -52, -18, 104, 18, 5); c.fillStyle = WOODC; c.fill(); fillEll(c, 0, -19, 49, 6, '#4d3a2b');
      for (const [x, h, r, col] of [[-34, 26, 13, '#e8907d'], [-12, 46, 18, '#8fdcc0'], [14, 30, 14, '#f2c879'], [36, 40, 15, '#b9a6e6']]) { const s = Math.sin(t * 1.2 + x) * 1.2; line(c, x, -19, x + s, -19 - h, '#f3e8cf', 7); c.fillStyle = col; c.beginPath(); c.ellipse(x + s, -19 - h, r, r * 0.8, 0, Math.PI, 0); c.fill(); fillEll(c, x + s - 4, -24 - h, 2.4, 2, '#fff8e6'); fillEll(c, x + s + 5, -22 - h, 1.8, 1.5, '#fff8e6'); }
    } },
  { id: 'dig3', room: 2, x: -1780, name: 'Dig the spring room', cost: { pebble: 12, wood: 8, crystal: 3 }, cozy: 1, dig: 3, text: 'You can hear water behind this wall. Good water.', draw: drawDig },
  { id: 'crystals', room: 3, x: -1880, name: 'Crystal lamp', cost: { crystal: 4, wood: 2 }, cozy: 3, hang: true, light: [0, -190, 300, '#c3b2ff', 0.4], text: 'Grotto light for the cave. It hums when nobody listens.',
    draw(c, t) {
      line(c, 0, -330, 0, -226, WOODD, 3); fillEll(c, 0, -226, 12, 5, WOODC); const g = 0.5 + 0.5 * Math.sin(t * 1.4);
      for (const [dx, h, r, col] of [[-17, 38, 0.35, '#8f7fe0'], [17, 40, -0.35, '#74c3e0'], [-8, 52, 0.14, '#a98ae6'], [9, 50, -0.14, '#7f9cea'], [0, 64, 0, '#c9b8ff']]) { c.save(); c.translate(dx, -224); c.rotate(r); c.fillStyle = col; c.beginPath(); c.moveTo(-6, 0); c.lineTo(6, 0); c.lineTo(5, h * 0.7); c.lineTo(0, h); c.lineTo(-5, h * 0.7); c.fill(); c.fillStyle = `rgba(255,255,255,${0.25 + g * 0.15})`; c.fillRect(-4, 2, 3, h * 0.6); c.restore(); }
    } },
  { id: 'fountain', room: 3, x: -1970, name: 'Spring fountain', cost: { pebble: 14, crystal: 2, shell: 8 }, cozy: 4, text: 'Fresh water indoors. Take a sip and squirt away.',
    draw(c, t, v, ghost) {
      rrect(c, -58, -22, 116, 24, 10); c.fillStyle = STONED; c.fill(); for (let i = 0; i < 8; i++) { rrect(c, -56 + i * 14.4, -21, 12, 10, 4); c.fillStyle = i % 2 ? '#b1aa9d' : STONE; c.fill(); } fillEll(c, 0, -23, 50, 6, '#7fc4c0');
      c.fillStyle = STONE; c.beginPath(); c.moveTo(-9, -22); c.lineTo(-6, -62); c.lineTo(6, -62); c.lineTo(9, -22); c.fill(); fillEll(c, 0, -62, 26, 7, STONED); fillEll(c, 0, -64, 22, 4.5, '#a7dcd8');
      if (ghost) return; c.lineCap = 'round'; for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, w = 12 + (i >> 1) * 11, k = Math.sin(t * 9 + i) * 1.5; c.strokeStyle = 'rgba(226,248,246,.8)'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(0, -66); c.quadraticCurveTo(s * w * 0.6, -98 + (i >> 1) * 8 + k, s * w, -26 - (w < 24 ? 36 : 0)); c.stroke(); }
      if (Math.random() < 0.08) part('drop', this.x + rand(-34, 34), HUBERT.floor - 28, rand(-20, 20), -rand(30, 80), 0.4, 1.6);
    }, use: { label: () => 'Take a big sip', fn: b => { otter.water = 1; otter.joy = 1; sound.play('splash', 0.2); burst('drop', b.x, HUBERT.floor - 60, 12, 140, 0.6, 2.4); } } },
  { id: 'cherrytree', room: 3, x: -2075, name: 'Little cherry tree', cost: { cherry: 6, wood: 4, pebble: 4 }, cozy: 4, text: 'Grows three cherries for you every morning.',
    draw(c, t) {
      c.fillStyle = '#b9674a'; c.beginPath(); c.moveTo(-30, -34); c.lineTo(30, -34); c.lineTo(22, 0); c.lineTo(-22, 0); c.fill(); rrect(c, -34, -40, 68, 10, 4); c.fillStyle = '#cc7c5b'; c.fill();
      const s = Math.sin(t * 0.8) * 2; c.strokeStyle = WOODD; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -38); c.quadraticCurveTo(-12, -72, 4 + s * 0.4, -106); c.stroke(); line(c, -3, -78, 24, -102, WOODD, 6);
      for (const [x, y, r, k] of [[-26, -116, 27, 0], [28, -118, 29, 0], [2, -144, 33, 0], [-20, -128, 17, 1], [22, -132, 18, 1], [2, -160, 18, 1]]) fillEll(c, x + s, y, r, r * 0.86, k ? '#f7cdd6' : '#e79db3');
      for (const [x, y] of [[-30, -102], [6, -116], [34, -104]]) { fillEll(c, x + s - 3, y, 4.4, 4.4, '#cf3f4c'); fillEll(c, x + s + 4, y + 2, 4.4, 4.4, '#b93042'); }
    } },
  { id: 'oven', room: 3, x: -2185, name: 'Pie oven', cost: { pebble: 16, wood: 6, crystal: 1 }, cozy: 4, light: [0, -30, 240, '#ffb35c', 0.28], text: 'For cherry pie. One slice and you swim faster for a good while.',
    draw(c, t, v, ghost) {
      c.fillStyle = '#c98e6a'; c.beginPath(); c.moveTo(-52, 0); c.lineTo(-52, -40); c.bezierCurveTo(-50, -112, 50, -112, 52, -40); c.lineTo(52, 0); c.fill(); rrect(c, 14, -134, 22, 48, 4); c.fillStyle = '#b57b59'; c.fill(); rrect(c, 10, -140, 30, 9, 3); c.fillStyle = '#d9a37f'; c.fill();
      for (let i = 0; i < 9; i++) { const a = Math.PI + i * Math.PI / 8; fillEll(c, Math.cos(a) * 31, -30 + Math.sin(a) * 31, 7, 6, i % 2 ? '#e3b28f' : '#b57b59'); }
      c.fillStyle = '#2d211d'; c.beginPath(); c.moveTo(-24, -8); c.lineTo(-24, -30); c.arc(0, -30, 24, Math.PI, 0); c.lineTo(24, -8); c.fill(); if (!ghost) { flame(c, -10, -10, 0.55, t, 2); flame(c, 11, -10, 0.6, t, 5); }
      fillEll(c, 0, -13, 17, 4, '#d3a877'); fillEll(c, 0, -16, 15, 5, '#e6b768'); for (const x of [-7, 0, 7]) fillEll(c, x, -18, 2.6, 2, '#b93042'); rrect(c, -58, -6, 116, 8, 3); c.fillStyle = STONE; c.fill();
    }, use: { label: () => ((S.inv.cherry || 0) >= 3 ? 'Bake a cherry pie (uses 3 cherries)' : 'A pie needs 3 cherries'), fn: () => bakePie() } },
];
const BUILD = Object.fromEntries(BUILDS.map(b => [b.id, b]));

function drawDig(c, t, v, ghost) {
  if (!ghost) return;
  c.fillStyle = '#4a3327'; c.beginPath(); c.arc(0, -52, 42, 0, TAU); c.fill();
  line(c, -16, -2, 12, -66, WOODC, 6); c.strokeStyle = '#b9b4a8'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(-10, -70); c.quadraticCurveTo(14, -84, 34, -56); c.stroke();
}

const isBuilt = id => S.built[id] !== undefined;
const available = b => !isBuilt(b.id) && b.room < S.rooms && !(b.dig && S.rooms > b.dig) && !hiddenBuild(b);
const needMet = b => !b.needs || S.flags[b.needs];
const haveRes = r => (r === 'fish' ? fishTotal() : S.inv[r] || 0);
const canAfford = cost => Object.entries(cost).every(([r, n]) => haveRes(r) >= n);
function pay(cost) { for (const [r, n] of Object.entries(cost)) r === 'fish' ? spendFish(n) : (S.inv[r] -= n); }

const COZY = [[0, 'Bare burrow'], [4, 'Snug nook'], [10, 'Warm den'], [18, 'Happy home'], [28, 'Riverside dream'], [40, 'The cosiest cave on the river']];
const coziness = () => BUILDS.reduce((n, b) => n + (isBuilt(b.id) ? b.cozy : 0), 0);
const cozyLevel = () => { let l = 0; COZY.forEach((c, i) => { if (coziness() >= c[0]) l = i; }); return l; };

function build(b) {
  if (!available(b) || !needMet(b) || !canAfford(b.cost)) { sound.play('no'); return false; }
  const before = cozyLevel();
  pay(b.cost); S.built[b.id] = 0;
  if (b.dig) S.rooms = b.dig + 1;
  sound.play('build'); otter.joy = 2;
  const y = HUBERT.floor - (b.wall || b.hang ? 160 : 40);
  burst('dust', b.x, y, 18, 130, 0.9, 9, '#d8c3a0'); burst('confetti', b.x, y, 22, 170, 1.8, 5, CONFETTI); burst('heart', b.x, y, 5, 50, 1.5, 8, '#e88d8d');
  UI.toast(b.dig ? 'Hubert’s home has a new room' : `${b.name} is finished`, b.text, 'hubert');
  bus.emit('build', { id: b.id });
  const lv = cozyLevel();
  if (lv > before) setTimeout(() => {
    const r = lv * 3; give('shell', r); sound.play('level');
    UI.toast(`Hubert’s home is now: ${COZY[lv][1]}`, `A little gift of ${r} shells${lv === 5 ? ', and time for a party at the hearth' : ''}.`, 'heart');
  }, 1800);
  UI.dirty = true; saveGame();
  return true;
}
function recolour(b) { S.built[b.id] = (S.built[b.id] + 1) % 4; sound.play('pickup', 1.1); burst('spark', b.x, HUBERT.floor - 20, 8, 60, 0.7, 3, '#ffe9b0'); }

function nap() {
  if (G.locked) return;
  G.locked = true; G.party = false;
  otter.x = BUILD.bed.x; otter.y = HUBERT.floor; otter.face = 1; setMode('nap'); sound.play('sleep');
  const toNight = sky.night <= 0.5;
  setTimeout(() => { UI.fade(true); }, 1400);
  setTimeout(() => {
    if (toNight) S.time = 0.87; else { if (S.time > 0.5) S.day++; S.time = 0.3; bus.emit('dawn'); }
    G.prevTime = S.time; updateSky(); fishes.length = 0; fillRiver(false); G.raining = false;
    nodes.forEach(n => { n.t = Math.min(n.t, rand(1, 20)); });
    UI.banner(toNight ? 'Nightfall' : `Day ${S.day}`, toNight ? 'The fireflies are out' : 'Good morning');
  }, 2900);
  setTimeout(() => { UI.fade(false); setMode('land'); otter.y = HUBERT.floor; G.locked = false; bus.emit('nap'); saveGame(); }, 4200);
}
function bakePie() {
  if ((S.inv.cherry || 0) < 3) return sound.play('no');
  const b = BUILD.oven; S.inv.cherry -= 3; G.warm = 320; otter.joy = 3; sound.play('build'); bus.emit('pie'); UI.dirty = true;
  for (let i = 0; i < 9; i++) part('steam', b.x + rand(-14, 14), HUBERT.floor - 60, rand(-6, 6), -rand(20, 40), 2.2, rand(7, 13), '#ffffff');
  burst('heart', otter.x, otter.y - 70, 6, 50, 1.6, 8, '#e88d8d'); floatText(otter.x, otter.y - 84, 'Cherry pie! You swim faster for a good while');
}
function cook() {
  const h = BUILD.hearth;
  if (fishTotal() < 1) { otter.joy = 2; burst('heart', h.x, HUBERT.floor - 80, 3, 30, 1.3, 7, '#e88d8d'); return; }
  spendFish(1); G.warm = 180; otter.joy = 2.5; sound.play('pickup', 0.8); sound.hiss(0.9, 2400, 0.14);
  for (let i = 0; i < 8; i++) part('steam', h.x + rand(-14, 14), HUBERT.floor - 60, rand(-6, 6), -rand(20, 40), 2, rand(7, 13), '#ffffff');
  floatText(otter.x, otter.y - 84, 'Warm belly! You swim faster for a while'); bus.emit('cook'); UI.dirty = true;
}
const partyReady = () => cozyLevel() >= 5 && ['hector', 'pip', 'mabel', 'tobias', 'bruno'].every(id => S.met[id]);
function startParty() {
  G.party = true; G.partyT = 0; sound.play('level'); S.flags.party = true;
  if (!S.outfits.includes('captain')) S.outfits.push('captain');
  S.outfit = 'captain';
  UI.banner('Housewarming!', 'Everybody came. Thank you for making the river a kinder place.');
  bus.emit('party'); saveGame();
}

const partyOver = () => { G.party = false; UI.toast('What a party', 'Everyone has gone home happy. Host another whenever you like.', 'heart'); };
function endParty() { // the guests leave while the screen is dark
  if (!G.party || G.locked || UI.talkState || UI.open) return;
  G.locked = true; sound.play('sleep'); UI.fade(true);
  setTimeout(() => { partyOver(); UI.fade(false); G.locked = false; saveGame(); }, 1250);
}

bus.on('dawn', () => {
  if (isBuilt('garden')) { give('flower', 2); UI.toast('Good morning', 'The mushroom garden grew 2 flowers for you.', 'flower'); }
  if (isBuilt('cherrytree')) { give('cherry', 3); UI.toast('Breakfast', 'Three cherries fell off your little tree.', 'cherry'); }
  // Once the ducklings have been rescued, a couple wander off again each day.
  if (S.quests.mabel > 0 && !ducklings.some(d => d.state !== 'home')) {
    const a = Math.floor(rand(4)), b = (a + 1 + Math.floor(rand(3))) % 4;
    scatterDucklings([a, b]); S.strays = 2; UI.toast('Two ducklings wandered off', 'Bring them back to Mabel for some shells.', 'duck');
  }
});
