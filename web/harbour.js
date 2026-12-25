'use strict';
// A harbour for Pirate Cove, once the Salty Biscuit sails again: a jetty to moor her at and a little lighthouse
// Guus helps with. Then Captain Tusk sails the island folk to the Meeuwenzaal on hall nights. His ship lies
// moored on the lake by Amsterdam, and Shelby, Paco and Mango sit in the hall.

const JETTY = { x: 52625, w: 310, y: -30, type: 'jetty', when: () => !!S.flags.jetty }, COVELH = 53830, FERRYX = 64280;
PLATS_IF.push(JETTY);
const sailTonight = () => !!S.active.tusk && S.quests.tusk === 7;

QUESTS.tusk.push(
  { title: 'A jetty for the Salty Biscuit', need: { items: { wood: 14, pebble: 6 } },
    ask: ['Every night I tie the Salty Biscuit to a palm tree. Every morning the palm tree is a bit more bent.', 'A proper ship needs a proper jetty. Fourteen driftwood for the planks and six pebbles to hold the posts down.'],
    done: ['A jetty! Now I can walk to my ship without getting wet. I will miss getting wet a little.', 'Matilda says thank you. She is very polite for a piece of wood.'], reward: { shell: 10, crystal: 1, flag: 'jetty', text: 'Pirate Cove has a jetty' } },
  { title: 'A lighthouse for Pirate Cove', need: { visit: 'guus', items: { pebble: 12, crystal: 3 } },
    ask: ['At night I cannot find my own cove. Last week I parked the ship on a sleeping whale. She was nice about it.', 'I need a lighthouse. A small one. I know nothing about lighthouses, but your gull friend in the north lives next to one.', 'Ask him how they work. I have a feeling it involves pebbles.'],
    visitLines: ['A lighthouse for a pirate? Ha! Of course.', 'You need a round tower of pebbles, twelve should do for a little one, and crystals at the top so the light goes far. Three crystals, and every ship on the sea will see it.', 'Tell the captain to wave when he sails past. I will wave back.'],
    done: ['Look at it shine! Now every ship can find Pirate Cove. Well, mine. There is only mine.', 'You know what, matey? Now I could sail anywhere. Even all the way to that city with the canals.'], reward: { shell: 12, pearl: 2, flag: 'covelight', text: 'A lighthouse shines over Pirate Cove' } },
  { title: 'Sail the island folk to the Meeuwenzaal', need: { event: 'zaalnight', n: 1 }, wait: () => !!S.flags.zaalopen, onAsk: () => { S.dutch.show = -1; },
    ask: ['Guus has a concert hall now, I hear. With a roof and everything!', 'Shelby, Paco and Mango have never been to a concert. Tonight I sail them all to Amsterdam on the Salty Biscuit.', 'Meet us in the Meeuwenzaal when it gets dark. I will be the one singing too loud.'],
    done: ['What a night! Paco fell asleep in the second song. Mango sang every word, including the ones that were not there.', 'From now on, whenever the hall is open, the Salty Biscuit sails. A ferry with cannons. The best kind.'], reward: { shell: 20, pearl: 2, crystal: 2, flag: 'ferry', text: 'The Salty Biscuit sails to Amsterdam' } },
);
MORE_HINTS.push(
  { id: 'sailtonight', text: 'Captain Tusk sails the island folk to Amsterdam tonight. Be in the Meeuwenzaal when it gets dark.', when: () => sailTonight() && !conc.on, done: () => !!S.flags.ferry },
  { id: 'coveguus', text: 'Guus lives by the lighthouse on the IJsselmeer. Ask him how lighthouses work.', when: () => !!S.active.tusk && S.quests.tusk === 6 && visitsLeft('tusk') > 0, done: () => !!S.flags.covelight },
);

// ================================ Pictures
function drawHarbour(c, L, R, m) {
  const on = (x, w) => x > L - w && x < R + w, t = G.t;
  if (S.flags.jetty && on(JETTY.x, 220)) { // planks on posts, from the beach out to where the ship lies
    const a = JETTY.x - JETTY.w / 2, b = JETTY.x + JETTY.w / 2, y = JETTY.y;
    for (let x = a + 14; x < b; x += 58) { const g = Math.max(groundY(x), y + 20); rrect(c, x - 6, y, 12, g - y + 6, 3); c.fillStyle = m('#6b4a30'); c.fill(); fillEll(c, x, y + 2, 7, 3, m('#8a6242')); }
    rrect(c, a, y - 4, b - a, 12, 3); c.fillStyle = m('#a5764e'); c.fill(); for (let x = a + 22; x < b; x += 22) line(c, x, y - 3, x, y + 7, m('#80583a'), 1.4);
    rrect(c, a, y + 6, b - a, 5, 2); c.fillStyle = m('#7c5535'); c.fill();
    for (const x of [a + 8, a + 52]) { rrect(c, x - 7, y - 22, 14, 20, 4); c.fillStyle = m('#6b4a30'); c.fill(); line(c, x - 7, y - 14, x + 7, y - 14, m('#e8d9b8'), 2); } // bollards, a rope round one
    c.strokeStyle = m('#d9c49a'); c.lineWidth = 2.4; c.beginPath(); c.moveTo(a + 8, y - 16); c.quadraticCurveTo(a - 30, y - 4 + Math.sin(t) * 3, ship.x + 150 * ship.face, ship.y - 40); c.stroke();
  }
  if (S.flags.covelight && on(COVELH, 140)) { // a little striped lighthouse on a heap of pebbles
    const x = COVELH, g = groundY(x), top = g - 168, n = sky.night;
    for (let i = 0; i < 9; i++) fillEll(c, x - 44 + (i % 5) * 22, g - 4 - Math.floor(i / 5) * 12, 14, 9, m(['#a9a295', '#8c857b', '#b8b0a2'][i % 3]));
    c.beginPath(); c.moveTo(x - 24, g - 14); c.lineTo(x - 15, top + 30); c.lineTo(x + 15, top + 30); c.lineTo(x + 24, g - 14); c.closePath(); c.fillStyle = m('#f3ecdf'); c.fill();
    c.save(); c.clip(); for (let k = 0; k < 3; k++) { c.fillStyle = m('#c8463a'); c.fillRect(x - 30, g - 52 - k * 40, 60, 20); } c.restore();
    rrect(c, x - 6, g - 40, 12, 24, 6); c.fillStyle = m('#6b4a30'); c.fill();
    rrect(c, x - 22, top + 24, 44, 8, 3); c.fillStyle = m('#3a3d52'); c.fill();
    rrect(c, x - 14, top + 2, 28, 24, 4); c.fillStyle = mix('#cfe8f0', '#ffe9a0', clamp(n * 1.5, 0, 1)); c.fill(); c.strokeStyle = m('#3a3d52'); c.lineWidth = 2; c.stroke();
    for (const d of [-5, 5]) fillEll(c, x + d, top + 14, 3, 3, '#bfe8ff');
    c.fillStyle = m('#c8463a'); c.beginPath(); c.moveTo(x - 18, top + 3); c.lineTo(x, top - 16); c.lineTo(x + 18, top + 3); c.closePath(); c.fill(); fillEll(c, x, top - 17, 3, 3, m('#3a3d52'));
    if (n > 0.3) { const a = t * 0.8, d = Math.cos(a) > 0 ? 1 : -1; c.save(); c.globalAlpha = 0.18 * smooth(0.3, 0.7, n) * (0.5 + 0.5 * Math.abs(Math.cos(a))); c.fillStyle = '#fff2b0'; c.beginPath(); c.moveTo(x, top + 14); c.lineTo(x + d * 520, top - 20 + Math.sin(a) * 40); c.lineTo(x + d * 520, top + 40 + Math.sin(a) * 40); c.closePath(); c.fill(); c.restore(); }
  }
}
function harbourLights(lights, L, R) {
  if (S.flags.covelight && COVELH > L - 200 && COVELH < R + 200) lights.push([COVELH, groundY(COVELH) - 154, 130, 0.9, '#fff2b0', 0.45]);
  if (ferryHere() && FERRYX > L - 300 && FERRYX < R + 300) lights.push([FERRYX + 60, surfaceY(FERRYX) - 70, 90, 0.8, '#ffd98a', 0.3]);
}
const ferryHere = () => sailTonight() || (!!S.flags.ferry && zaalTonight() && (conc.on || evening()));
function drawFerry(c, L, R) { // the Salty Biscuit moored on the lake by Amsterdam: the same ship, drawn somewhere else for the night
  if (!ferryHere() || FERRYX < L - 400 || FERRYX > R + 400) return;
  const keep = { x: ship.x, y: ship.y, face: ship.face, turn: ship.turn, tilt: ship.tilt };
  Object.assign(ship, { x: FERRYX, y: surfaceY(FERRYX) * 0.9, face: 1, turn: 1, tilt: Math.sin(G.t * 0.9) * 0.012 }); drawShip(c); Object.assign(ship, keep);
}
