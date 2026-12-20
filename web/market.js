'use strict';
// Rocco the raccoon and the market boat. It moors somewhere else every two days.

const STOPS = [['home', 1140], ['reeds', 2690], ['lily', 4345], ['deep', 5350], ['blossom', 11390], ['mill', 15850], ['bay', 17330]];

const ROCCO = { x: 1140, day: null, w: 170 };
FRIENDS.rocco = { name: 'Rocco', kind: 'Raccoon', x: ROCCO.x, y: -14, r: 150, pitch: 0.75, col: '#7d7f8a' };
QUESTS.rocco = [];
SOAK.rocco = ['Wet goods are half price! No, they are not!', 'Hey! Not the cushions!'];
SMALLTALK.rocco = ['Everything here fell off another boat. Mine, usually.', 'I never haggle. I only sigh loudly.', 'Best prices on the river! I am also the only shop on the river.', 'In two days I will be somewhere else. Probably.'];
const MARKETDECK = { x: ROCCO.x, w: 172, y: -14, type: 'market' };
const stopOfDay = () => { const open = STOPS.filter(s => S.zones[s[0]]), list = open.length ? open : STOPS.slice(0, 1); return list[Math.floor(S.day / 2) % list.length]; };
// What Rocco takes: [how many, for how many shells]
const BUYS = { reed: [5, 1], flower: [4, 1], pebble: [4, 1], wood: [3, 1], cherry: [3, 1], firefly: [3, 1], acorn: [2, 1], fish: [2, 1], berry: [2, 1], pumpkin: [1, 4], pearl: [1, 5], crystal: [1, 5] };
const wishOfDay = () => Object.keys(BUYS)[Math.floor(hash(S.day * 3 + 1) * 8)]; // pays double for this today
const priceOf = r => [BUYS[r][0], BUYS[r][1] * (wishOfDay() === r ? 2 : 1)];
// What Rocco has. Seeds always, and three odd things a day.
const WARES = {
  seeds: { name: 'Three seeds', text: 'For the floating garden. What they become depends on the season.', cost: 6, always: true, get: () => give('seed', 3), icon: 'seed' },
  bounce: { name: 'Plans for a bouncy drum', text: 'You can build it under “For the river”.', cost: 30, flag: 'recBounce', item: 'bounce' },
  bell: { name: 'Plans for a singing shell', text: 'Swim past and it plays a note. Place a few and it is a song.', cost: 24, flag: 'recBell', item: 'bell' },
  wheel: { name: 'Plans for a pinwheel', text: 'Does nothing. Beautifully.', cost: 16, flag: 'recWheel', item: 'wheel' },
  shades: { name: 'Sunglasses', text: 'For looking relaxed while being relaxed.', cost: 36, outfit: 'shades' },
  bowtie: { name: 'Bow tie', text: 'For festivals, visits and important naps.', cost: 28, outfit: 'bowtie' },
  pirate: { name: 'Captain’s hat', text: 'The boat it came with is not for sale.', cost: 55, outfit: 'pirate' },
  globe: { name: 'Snow globe', text: 'For the moon room. A whole winter on one table.', cost: 45, flag: 'buyGlobe', build: 'globe' },
  clock: { name: 'Grandfather clock', text: 'For the moon room. Always right, twice a day at least.', cost: 60, flag: 'buyClock', build: 'clock' },
  scope: { name: 'Telescope', text: 'For the spring room. You can see Wilma from here.', cost: 80, flag: 'buyScope', build: 'scope' },
};
const hasWare = k => { const w = WARES[k]; return w.flag ? !!S.flags[w.flag] : w.outfit ? S.outfits.includes(w.outfit) : false; };
const waresToday = () => ['seeds', ...Object.keys(WARES).filter(k => !WARES[k].always && !S.bought.some(b => b[0] === k && b[1] !== S.day)).sort((a, b) => hash(S.day * 17 + a.length * 5 + a.charCodeAt(1)) - hash(S.day * 17 + b.length * 5 + b.charCodeAt(1))).slice(0, 3)];
// “All” keeps one fish of every kind, and is not offered for pearls and other treasures
const RARE = ['pearl', 'crystal', 'pumpkin'], spareOf = r => (r === 'fish' ? fishTotal() - FISH_IDS.filter(id => S.fish[id] && S.fish[id].have > 0).length : haveRes(r));
function sellTo(r, all) {
  const [n, p] = priceOf(r), k = all ? Math.floor(spareOf(r) / n) : 1; if (haveRes(r) < n || !k) return sound.play('no');
  pay({ [r]: n * k }); S.inv.shell = (S.inv.shell || 0) + p * k; sound.play('pickup', 1.2); bus.emit('trade', { res: r }); UI.dirty = true;
}
function buyFrom(k) {
  const w = WARES[k]; if (!w || hasWare(k) || haveRes('shell') < w.cost) return sound.play('no');
  S.inv.shell -= w.cost; if (w.get) w.get(); if (w.flag) S.flags[w.flag] = true; if (w.outfit) { S.outfits.push(w.outfit); S.outfit = w.outfit; } if (!w.always) S.bought.push([k, S.day]);
  sound.play('task'); otter.joy = 2; bus.emit('buy', { id: k }); UI.dirty = true; saveGame();
}
function meetRocco() {
  const first = !S.met.rocco; S.met.rocco = true; S.stats.friends = Object.keys(S.met).length; bus.emit('talk', { who: 'rocco' });
  const w = wishOfDay(), deal = `Today I pay double for ${RES[w].many}. Do not ask why.`;
  UI.talk('rocco', first ? ['Ahoy! Rocco. Trader, sailor, very trustworthy raccoon.', 'You bring me things. I give you shells. You give the shells back and get other things. It is called business!', deal] : [pick(SMALLTALK.rocco), deal], () => UI.show('market'));
}
function updateMarket(dt) {
  const [zone, x] = stopOfDay();
  if (ROCCO.x !== x && (ROCCO.day === null || (!onScreen(ROCCO.x, 0) && !onScreen(x, 0) && UI.open !== 'market' && !(UI.talkState && UI.talkState.id === 'rocco')))) {
    const move = ROCCO.day !== null; ROCCO.x = MARKETDECK.x = FRIENDS.rocco.x = x; if (move && S.met.rocco && !G.title) UI.toast('The market boat has moved on', `Rocco is now at ${ZONES.find(z => z.id === zone).name}.`, 'shell');
  }
  ROCCO.day = S.day; FRIENDS.rocco.y = -14 + surfaceY(ROCCO.x) * 0.6;
}
UI_PANELS.market = () => ({
  head: ['Rocco’s market boat', `You have ${haveRes('shell')} shells.`], cls: 'market',
  body: `<div class="trade"><section><h3>Rocco takes</h3>${Object.keys(BUYS).filter(r => haveRes(r) > 0 || ['reed', 'pebble', 'wood'].includes(r)).map(r => { const [n, p] = priceOf(r), k = Math.floor(haveRes(r) / n), m = RARE.includes(r) ? 0 : Math.floor(spareOf(r) / n); return `<div class="deal">${ic(r)}<div><b>${n} ${RES[r].many === 'fish' || n > 1 ? RES[r].many : RES[r].name}</b><small>You have ${haveRes(r)}${wishOfDay() === r ? '. Double today!' : ''}</small></div><button class="go" data-sell="${r}" ${k ? '' : 'disabled'}>${p} ${ic('shell', 'tiny')}</button>${m > 1 ? `<button class="go soft" data-sellall="${r}">${r === 'fish' ? 'Spare' : 'All'}: ${p * m}</button>` : ''}</div>`; }).join('')}</section>
    <section><h3>On the boat today</h3>${waresToday().map(k => { const w = WARES[k], got = hasWare(k); return `<div class="deal ware"><img alt="" src="${warePic(k)}"><div><b>${w.name}</b><small>${w.text}</small></div>${got ? '<span class="built">Yours</span>' : `<button class="go" data-buy="${k}" ${haveRes('shell') >= w.cost ? '' : 'disabled'}>${w.cost} ${ic('shell', 'tiny')}</button>`}</div>`; }).join('')}<p class="note" style="margin-top:12px">Three other things tomorrow. The boat moves on every two days.</p></section></div>`,
});
const warePic = k => { const w = WARES[k]; return w.outfit ? wearPic(w.outfit) : w.build ? buildPic(BUILD[w.build]) : w.item ? itemPic(w.item) : pic('i-' + w.icon, 36, 36, c => icon[w.icon](c, 18, 18, 1)); };

// ================================ Pictures
function drawMarket(c, L, R) {
  const x = ROCCO.x; if (x < L - 170 || x > R + 170) return;
  const t = G.t, n = sky.night * 0.45, y = surfaceY(x) * 0.6, tilt = Math.sin(t * 0.9) * 0.015; c.save(); c.translate(x, y); c.rotate(tilt); c.lineCap = 'round';
  c.fillStyle = mix('#8a4f3a', '#2c2a44', n); c.beginPath(); c.moveTo(-96, -16); c.quadraticCurveTo(-84, 26, -54, 27); c.lineTo(60, 27); c.quadraticCurveTo(92, 24, 108, -22); c.lineTo(90, -14); c.closePath(); c.fill();
  c.fillStyle = mix('#f2e3c2', '#6b6f8e', n); c.beginPath(); c.moveTo(-96, -16); c.lineTo(-92, -7); c.lineTo(93, -8); c.lineTo(104, -20); c.lineTo(90, -14); c.closePath(); c.fill(); for (let i = 0; i < 4; i++) fillEll(c, -54 + i * 36, 8, 5, 5, mix('#f2b84b', '#6d6488', n));
  for (const px of [-74, 46]) line(c, px, -14, px, -112, mix('#a5764e', '#3c4159', n), 5);
  for (let i = 0; i < 8; i++) { const a = -86 + i * 18; c.fillStyle = mix(i % 2 ? '#fff1d4' : '#4f9a94', i % 2 ? '#8b8fae' : '#2b4c66', n); c.beginPath(); c.moveTo(a + 8, -130); c.lineTo(a + 24, -130); c.lineTo(a + 19, -104); c.arc(a + 10, -104, 9, 0, Math.PI); c.closePath(); c.fill(); }
  // crates, jars and bunches of reeds
  rrect(c, -70, -38, 34, 24, 3); c.fillStyle = mix('#b98a5c', '#454764', n); c.fill(); line(c, -66, -30, -40, -30, mix('#8f643d', '#34375a', n), 2); for (let i = 0; i < 4; i++) fillEll(c, -63 + i * 7, -41, 5, 5, mix(['#e2725b', '#f2b84b', '#8fb35a', '#e2725b'][i], '#4a4a70', n));
  rrect(c, 12, -32, 26, 18, 3); c.fillStyle = mix('#a5764e', '#3c4159', n); c.fill(); rrect(c, 17, -50, 11, 18, 4); c.fillStyle = mix('#a9d6cf', '#4a6484', n, 0.9); c.fill(); fillEll(c, 33, -38, 5, 6, mix('#f3d9c6', '#6f6f92', n)); paperLantern(c, 64, -56 + Math.sin(t * 1.3) * 1.5, 1.1, '#ffd98a'); line(c, 46, -76, 64, -70, mix('#a5764e', '#3c4159', n), 3.4);
  c.restore();
}
function drawRocco(c, t, talk, eye) { // facing right, feet at 0,0
  const b = Math.sin(t * 1.5) * 1.2, g = '#8b8d98', d = '#4d4f5e';
  c.save(); c.translate(-14, -9); c.rotate(-0.7 + Math.sin(t * 1.3) * 0.12); for (let i = 0; i < 5; i++) fillEll(c, -6 - i * 7, 0, 7.5 - i * 0.5, 7.4 - i * 0.6, i % 2 ? d : g); c.restore();
  fillEll(c, -6, -3, 8, 4, d); fillEll(c, 9, -3, 8, 4, d); fillEll(c, 0, -22, 17, 21 + b, g); fillEll(c, 4, -19, 11, 15 + b, '#d9d7d2'); c.fillStyle = '#b9523f'; c.beginPath(); c.moveTo(-14, -34 + b); c.quadraticCurveTo(2, -26 + b, 17, -35 + b); c.lineTo(15, -26); c.lineTo(8, -14); c.lineTo(5, -29 + b); c.lineTo(-14, -25); c.fill();
  fillEll(c, -9, -62 + b, 5, 6, d); fillEll(c, 13, -62 + b, 5, 6, d); fillEll(c, 2, -50 + b, 17, 14, g); fillEll(c, 9, -46 + b, 11, 7, '#eceae4'); fillEll(c, 6, -52 + b, 11.5, 5, d, 0.1); fillEll(c, 4, -59 + b, 9, 2.6, '#eceae4'); eye(8, -52 + b, 2.3); fillEll(c, 18.5, -47 + b, 3.2, 2.5, '#26242c'); c.strokeStyle = '#4d4f5e'; c.lineWidth = 1.5; c.beginPath(); c.arc(13, -43 + b, 3.6, 0.3, 2.4); c.stroke(); if (talk > 0) fillEll(c, 13, -40 + b, 2.6, 2, '#8a4a44');
  line(c, 12, -30 + b, 23, -22 + b + talk, d, 6); line(c, -11, -30 + b, -17, -18 + b, d, 6); c.fillStyle = '#34507a'; c.beginPath(); c.moveTo(-12, -60 + b); c.quadraticCurveTo(0, -78 + b, 15, -62 + b); c.fill(); line(c, -13, -60 + b, 22, -61 + b, '#2a3f61', 3.6);
}
