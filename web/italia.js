'use strict';
// Portodolce, a little town on the Italian coast past the Alps. The night train runs there from the end of Amsterdam.
// Bar Pina sells pizza, panini and espresso, Lucia sells gelato (and rents sunbeds on the beach, see spiaggia.js),
// Eskil from up north finds the espresso far too dark and longs for a fruity V60, and Marco dreams of a tiramisù restaurant.

const TRAIN_AMS = 69640, TRAIN_ITA = 71010, PIZZAX = 71260, PANINOX = 71330, ESPRESSOX = 71470, ESKILT = 71600, GELATOX = 71910, TRATX = 72170, TRATKIT = 72292;
const COFFEE = [71690, 71750, 71810];
const ita = () => S.ita || (S.ita = { picked: {}, best: 0, castle: null, ate: {} });
const inItaly = () => otter.x > ITAX0 - 200;
const italyHere = () => smooth(70400, 71000, G.cam.x);
Object.assign(RES, { espresso: { name: 'espresso', many: 'espressos' }, coffee: { name: 'coffee cherry', many: 'coffee cherries' } });
const ITAICONS = { // handed to the icon list once it exists (render.js loads later)
  espresso(c, x, y, s) { fillEll(c, x, y + 9 * s, 12 * s, 3 * s, '#f6f1e8'); rrect(c, x - 7 * s, y - 3 * s, 14 * s, 11 * s, 3 * s); c.fillStyle = '#fff6df'; c.fill(); fillEll(c, x, y - 3 * s, 7 * s, 2.4 * s, '#3a2218'); c.strokeStyle = '#fff6df'; c.lineWidth = 2 * s; c.beginPath(); c.arc(x + 8 * s, y + 2 * s, 3 * s, -1.4, 1.4); c.stroke(); for (const k of [-2, 2]) line(c, x + k * s, y - 7 * s, x + (k + 1) * s, y - 12 * s, 'rgba(255,255,255,.6)', 1.2 * s); },
  coffee(c, x, y, s) { line(c, x, y - 10 * s, x + 4 * s, y - 4 * s, '#5a8a3a', 1.6 * s); fillEll(c, x + 5 * s, y - 11 * s, 5 * s, 2.4 * s, '#5fb35a', -0.5); for (const [dx, dy] of [[-4, 2], [4, 3], [0, 8]]) { fillEll(c, x + dx * s, y + dy * s, 5 * s, 5 * s, '#d8303a'); fillEll(c, x + (dx - 1.5) * s, y + (dy - 1.5) * s, 1.4 * s, 1.4 * s, 'rgba(255,255,255,.6)'); } },
};
Object.assign(FRIENDS, {
  pina: { name: 'Pina', kind: 'Pelican', x: 71400, y: groundY(71400), r: 90, pitch: 1.05, col: '#e0453a', top: 112, ita: true },
  eskil: { name: 'Eskil', kind: 'Moose', x: 71560, y: groundY(71560), r: 110, pitch: 0.75, col: '#b8302a', top: 156, ita: true },
  lucia: { name: 'Lucia', kind: 'Gecko', x: 71975, y: groundY(71975), r: 85, pitch: 1.6, col: '#5fb35a', top: 66, ita: true },
  marco: { name: 'Marco', kind: 'Wild boar', x: 72100, y: groundY(72100), r: 95, pitch: 0.9, col: '#6b4a3a', top: 84, ita: true },
});
Object.assign(SMALLTALK, {
  pina: ['Ciao, bello! A little espresso? Always a little espresso.', 'The secret of a good pizza? Hot oven, cold hands, warm heart.', 'Eskil sits at my table all day and makes faces at my coffee. I like him anyway.', 'In Portodolce we eat late, we sleep late, and we are never late. Well. Sometimes.'],
  eskil: ['At home the sea is grey and the coffee is light. Here it is the other way round.', 'I have been here a week and I am already the colour of a tomato.', 'Espresso is a fine drink. For painting fences.', 'The Italians talk with their hands. I am learning. Look: this means “coffee too dark”.'],
  lucia: ['Gelato for breakfast is allowed. I checked.', 'Pistachio is the best flavour. I will not discuss it.', 'Sunbeds on the beach! Lie down, I bring you everything.', 'I can climb walls, you know. I just prefer the sunbeds.'],
  marco: ['My nonna made tiramisù every Sunday. The whole street came.', 'Tiramisù means “pick me up”. It does what it says.', 'One dish, made perfectly. That is my whole plan.', 'Do you smell that? Cocoa. Or I am imagining it again.'],
});

// ================================ Favours
QUESTS.pina = [
  { title: 'Wood for the pizza oven', need: { items: { wood: 8 } },
    ask: ['Ciao, bello! Welcome to Bar Pina. Espresso, panini, and the best pizza in Portodolce. Well. Usually.', 'My oven went cold. No wood. Bring me eight driftwood and I will make you a pizza that makes you sing.'],
    done: ['Senti! Listen to the fire crackle. Pizza is back!', 'The first one is for you. Margherita, the queen of pizzas.'], reward: { shell: 8, text: 'Pizza is back at Bar Pina', flag: 'pizzaoven' } },
];
QUESTS.eskil = [
  { title: 'An espresso for Eskil', need: { items: { espresso: 1 } },
    ask: ['Hei! I am Eskil, from far up north. Everybody here says the espresso is the best in the world.', 'Would you bring me one from Bar Pina? I am too shy to order. My Italian is only “ciao” and “grazie”.'],
    done: ['*sip*', 'Uff.', 'That is not coffee. That is coal. Liquid coal, with a little hat of foam on top.', 'At home I brew a V60. Light and fruity, like blueberries and flowers. Ah, I miss it.'], reward: { shell: 6, text: 'Eskil tried an espresso' } },
  { title: 'A V60 for Eskil', need: { items: { crystal: 2, reed: 4 } },
    ask: ['A V60 is a little cone. You put a paper filter in it, then the coffee, then you pour hot water in slow circles.', 'I can make the cone from glass if I have two crystals. And four reeds make good paper filters. Almost good.'],
    done: ['Look at it. A perfect little cone. I could cry. Up north we do not cry. We look at the sea for a long time.'], reward: { shell: 8, flag: 'v60', text: 'Eskil has a V60' } },
  { title: 'Fruity coffee beans', need: { items: { coffee: 6 } },
    ask: ['Now the beans. Pina grows coffee in pots next to her bar. The cherries are ripe, but she roasts everything dark as night.', 'Pick six coffee cherries for me and I will roast the beans light. The way we do it at home.'],
    done: ['Six ripe cherries. I roasted them in a pan, very, very light. Smell! Like strawberry jam.'], reward: { shell: 8, flag: 'lightroast', text: 'Light roast beans' } },
  { title: 'Brew a V60 with Eskil', need: { event: 'v60', n: 1 },
    ask: ['Now the best part. Come to my table and press E. I will tell you every step.'],
    done: ['Mmm. Blueberry. Jasmine. A little bit of sunshine. THIS is coffee.', 'Thank you, my friend. Now this beach feels a little bit like home. Only warmer. Much warmer.', 'Come and brew with me whenever you like. Bring two coffee cherries.'], reward: { shell: 20, pearl: 2, text: 'A fruity V60 on the beach' } },
];
QUESTS.marco = [
  { title: 'Walls for Marco’s trattoria', need: { items: { wood: 12, pebble: 10 } },
    ask: ['Buongiorno! I am Marco. Look at this empty spot. You see nothing. I see a trattoria.', 'Tiramisù da Marco. Only one dish: tiramisù. The best in the world, from my nonna’s recipe.', 'But first, walls. Twelve driftwood and ten pebbles.'],
    done: ['Walls! A door! I keep opening it and closing it again.'], reward: { shell: 10, flag: 'trat1', text: 'The trattoria has walls' } },
  { title: 'A pergola with grapevines', need: { items: { reed: 8, flower: 6 } },
    ask: ['A trattoria needs shade. A pergola, with grapevines climbing over it.', 'Eight reeds for the frame and six flowers to make it pretty.'],
    done: ['Bellissimo. Now it looks like my nonna’s garden.'], reward: { shell: 10, flag: 'trat2', text: 'A pergola with grapevines' } },
  { title: 'Ingredients for tiramisù', need: { visit: ['henrietta', 'paco'], items: { flour: 2 } },
    ask: ['Tiramisù needs eggs, cocoa and ladyfingers. The eggs must be the very best. I hear the hens up in the clouds are very proud of theirs.', 'Cocoa grows on warm islands. Maybe the capybara on Coconut Island knows where.', 'And two bags of flour for the ladyfingers. They grind good flour in Holland, I hear.'],
    visitLines: id => (id === 'henrietta' ? ['Eggs? For a tiramisù? Darling, that is the most elegant thing that ever happened to an egg.', 'Take a dozen. Tell him they come from the royal coop.'] : ['Cocoa? Mmh. There is a cocoa tree behind the spring. I sit under it. It drops pods on my head.', 'Take these. My head says thank you.']),
    done: ['Eggs from royal hens and cocoa from an island. My nonna would faint.'], reward: { shell: 12, flag: 'trat3', text: 'Everything for the tiramisù' } },
  { title: 'Espresso for the tiramisù', need: { items: { espresso: 2 } },
    ask: ['The ladyfingers are dipped in espresso. Strong, dark espresso. Two cups from Bar Pina, please.'],
    done: ['Eskil says it tastes like coal. Perfetto! Coal is exactly right for tiramisù.', 'Now come into the kitchen. We make it together.'], reward: { shell: 6, text: 'Two espressos for the tiramisù' } },
  { title: 'Make the tiramisù', need: { event: 'tiramisu', n: 1 },
    ask: ['Press E at my counter. I will tell you what comes next. Layer by layer, like my nonna.'],
    done: ['The best night of my life. Tiramisù da Marco is open!', 'Take this hat. Every cook in my kitchen gets one, and you are my first cook.'], reward: { shell: 25, crystal: 2, outfit: 'chefhat', flag: 'trattoria', text: 'Tiramisù da Marco is open' } },
];
OUTFITS.chefhat = 'Chef’s hat'; GIVER.chefhat = 'marco';
MORE_HINTS.push(
  { id: 'nighttrain', text: 'At the end of the last quay in Amsterdam, a night train leaves for Italy.', when: () => !!S.zones.amsterdam && otter.x > 67500 && otter.x < AMSEND, done: () => !!S.zones.portodolce },
  { id: 'coffeepick', text: 'The coffee plants in pots next to Bar Pina have ripe cherries. Press E to pick them, once a day.', when: () => S.quests.eskil === 2 && !!S.active.eskil, done: () => !!S.flags.lightroast },
  { id: 'v60brew', text: 'Go to Eskil’s table and press E to brew the V60, step by step.', when: () => S.quests.eskil === 3 && !!S.active.eskil, done: () => S.quests.eskil > 3 },
  { id: 'tiramisu', text: 'Press E at Marco’s kitchen counter to make the tiramisù.', when: () => S.quests.marco === 4 && !!S.active.marco, done: () => !!S.flags.trattoria },
  { id: 'italyeggs', text: 'Henrietta lives in the hen kingdom up in the clouds, and Paco by the hot spring on Coconut Island.', when: () => S.quests.marco === 2 && !!S.active.marco && visitsLeft('marco') > 0, done: () => !!S.flags.trat3 },
);
{ const list = [
  { id: 'gelato', text: 'Eat a gelato in Portodolce', ev: 'gelato', n: 1, r: 2, when: () => !!S.zones.portodolce },
  { id: 'espressos', text: 'Drink 2 espressos at Bar Pina', ev: 'espresso', n: 2, r: 2, when: () => !!S.zones.portodolce },
]; TASKS.push(...list); for (const t of list) TASK[t.id] = t; }

// ================================ Food and drink
const snack = { id: null, t: 0 };
const SNACKS = {
  pizza: { cost: 3, label: 'Buy a pizza', lines: ['Pizza margherita! Hot, cheesy and happy. You swim faster for a while', 'A slice of pizza as big as your head'] },
  panino: { cost: 2, label: 'Buy a panino', lines: ['A panino with tomato, mozzarella and basil', 'Crunchy bread, soft mozzarella. Perfetto'] },
  espresso: { cost: 1, label: 'Drink an espresso', lines: ['Espresso zoomies!', 'Tiny cup, enormous zoomies'] },
  gelato: { cost: 2, label: 'Buy a gelato', lines: ['Pistachio gelato. Lucia was right', 'Stracciatella gelato, with chocolate flakes', 'Lemon gelato. Brain freeze!'] },
  tiramisu: { cost: 3, label: 'Eat a tiramisù', lines: ['Tiramisù. It really does pick you up', 'Coffee, cocoa and clouds of cream'] },
};
const payShells = n => { if ((S.inv.shell || 0) < n) { sound.play('no'); floatText(otter.x, otter.y - 90, 'Not enough shells'); return false; } S.inv.shell -= n; UI.dirty = true; return true; };
function eat(id) {
  const k = SNACKS[id]; if (!payShells(k.cost)) return; snack.id = id; snack.t = 3.2; otter.joy = 2.4; sound.play('pickup', 0.9); burst('heart', otter.x, otter.y - 70, 3, 40, 1.2, 7, '#e88d8d');
  floatText(otter.x, otter.y - 90, pick(k.lines)); ita().ate[id] = (ita().ate[id] || 0) + 1; bus.emit(id);
  if (id === 'pizza') G.warm = Math.max(G.warm, 240); else if (id === 'panino') G.warm = Math.max(G.warm, 120); else if (id === 'espresso') { zoom.t = 18; eskilGrumble(); } else if (id === 'tiramisu') zoom.t = 8;
}
function takeAway() { if (!payShells(1)) return; give('espresso', 1, ESPRESSOX, groundY(ESPRESSOX) - 60); sound.play('pickup'); }
const espressoWanted = () => (!S.quests.eskil && !!S.active.eskil && !S.inv.espresso) || (S.quests.marco === 3 && !!S.active.marco && (S.inv.espresso || 0) < 2);
let grumbleT = 0;
function eskilGrumble() {
  const f = FRIENDS.eskil; if (Math.abs(f.x - otter.x) > 420 || grumbleT > 0) return; grumbleT = 6;
  setTimeout(() => floatText(f.x, f.y - f.top - 20, pick(['How can you drink that? It is coal!', 'Uff. I can smell it from here. Like a chimney.', 'So dark. Like a winter afternoon up north.', 'You will be awake until next Tuesday.'])), 700);
}
// coffee cherries in Pina's pots, once a day each
const coffeeRipe = i => ita().picked[i] !== S.day;
function pickCoffee(i) { ita().picked[i] = S.day; give('coffee', 2, COFFEE[i], groundY(COFFEE[i]) - 40); sound.play('pickup'); bus.emit('coffee'); UI.dirty = true; saveGame(); }

// ================================ Eskil's V60
const V60STEPS = ['Rinse the paper filter', 'Add the light roast coffee', 'Pour a little water to bloom', 'Pour in slow circles', 'Serve the coffee'];
const v60 = { step: -1, t: 0, wait: 0 }, eskil = { enjoy: 0 };
const v60Open = () => S.quests.eskil > 3 || (S.quests.eskil === 3 && !!S.active.eskil);
const V60LINES = ['Hot water through the paper first. Then it tastes of coffee, not of paper.', 'Not too much. We want to taste the fruit, not the coal.', 'Look how it bubbles up! That is the coffee breathing. We wait a moment.', 'Slowly, in little circles, from the middle outwards. Like the northern lights.', 'Ahh. Now we drink it, slowly, looking at the sea.'];
function v60Step() {
  const f = FRIENDS.eskil;
  if (v60.step < 0) { if (S.quests.eskil > 3) { if ((S.inv.coffee || 0) < 2) { sound.play('no'); return floatText(otter.x, otter.y - 90, 'A V60 needs 2 coffee cherries'); } S.inv.coffee -= 2; } v60.step = 0; floatText(f.x, f.y - f.top - 20, 'Ja! Let us brew. First, the filter.'); sound.play('ui'); return UI.dirty = true; }
  if (v60.wait > 0) return;
  floatText(f.x, f.y - f.top - 20, V60LINES[v60.step]); sound.tone(700 + v60.step * 90, 0.12, { vol: 0.04 }); for (let i = 0; i < 3; i++) part('steam', ESKILT + rand(-6, 6), groundY(ESKILT) - 64, rand(-4, 4), -rand(16, 26), 1.6, rand(5, 8), '#ffffff');
  if (v60.step === 2) v60.wait = 2.2;
  if (++v60.step >= V60STEPS.length) { v60.step = -1; eskil.enjoy = 14; snack.id = 'v60'; snack.t = 5; otter.joy = 3; zoom.t = 6; sound.play('chime'); burst('heart', f.x, f.y - 120, 6, 50, 1.6, 8, '#e88d8d'); bus.emit('v60'); UI.dirty = true; saveGame(); }
}

// ================================ Marco's kitchen and the opening night
const TIRASTEPS = ['Dip the ladyfingers in espresso', 'Spread the mascarpone cream', 'Another layer of ladyfingers', 'More mascarpone cream', 'Dust it with cocoa'];
const TIRALINES = ['Quick! In and out. A ladyfinger should be wet, not drowned.', 'Smooth, smooth, like a lazy wave.', 'The second floor of our little house.', 'Now the roof. Generous, please. My nonna was generous.', 'Ahh, the cocoa snow. Finito!'];
const kitchen = { step: 0 }, opening = { on: false, t: 0, home: {} };
const OPENSEATS = { pina: 71940, lucia: 71995, eskil: 72350 };
const OPENLINES = [[2, 'pina', 'Marco, this is better than my pizza. Do not tell anybody.'], [5, 'lucia', 'I am putting it on the gelato menu. Tiramisù gelato!'], [8, 'eskil', 'Even with the coal coffee inside, it is wonderful.'], [11, 'marco', 'Nonna, we did it!']];
function tiraStep() {
  const f = FRIENDS.marco; floatText(f.x, f.y - f.top - 20, TIRALINES[kitchen.step]); sound.tone(520 + kitchen.step * 70, 0.1, { vol: 0.04 }); burst('spark', TRATKIT, groundY(TRATKIT) - 40, 6, 40, 0.8, 3, '#fff3d6');
  if (++kitchen.step < TIRASTEPS.length) return; kitchen.step = 0;
  Object.assign(opening, { on: true, t: 0, home: {} }); G.locked = true;
  for (const id in OPENSEATS) { const g = FRIENDS[id]; opening.home[id] = [g.x, g.y]; g.x = OPENSEATS[id]; g.y = groundY(g.x); }
  Object.assign(otter, { x: 72045, vx: 0, face: 1 }); otter.y = groundY(otter.x); sound.play('level');
}
function updateOpening(dt) {
  if (!opening.on) return; const t0 = opening.t; opening.t += dt;
  for (const [t, id, l] of OPENLINES) if (t0 < t && opening.t >= t) { const g = FRIENDS[id]; floatText(g.x, g.y - g.top - 24, l); }
  if (Math.random() < dt * 3) burst('confetti', TRATX + rand(-100, 100), groundY(TRATX) - 160, 3, 60, 1.6, 5, ['#e0453a', '#fff6df', '#5fb35a']);
  if (opening.t < 14) return; opening.on = false; G.locked = false;
  for (const id in opening.home) { const [x, y] = opening.home[id]; Object.assign(FRIENDS[id], { x, y }); } opening.home = {};
  UI.toast('Tiramisù da Marco is open', 'The whole street came, just like at his nonna’s.', 'heart'); bus.emit('tiramisu'); UI.dirty = true; saveGame();
}

// ================================ The night train through the Alps
function takeTrain(to) {
  drift(() => { const x = to === 'ita' ? TRAIN_ITA : TRAIN_AMS; Object.assign(otter, { x, y: groundY(x), mode: 'land', angle: 0, face: to === 'ita' ? 1 : -1 }); setMode('land');
    UI.banner(to === 'ita' ? 'Portodolce' : 'Amsterdam', to === 'ita' ? 'The night train rattled through the Alps' : 'Back through the Alps, past the sleeping cows'); bus.emit('train'); });
  sound.play('whee');
}

// ================================ Every moment
let alpsT = 0;
function italyNear() {
  const o = otter; if (o.mode !== 'land' && o.mode !== 'nap') return null; if (opening.on) return null; const near = (x, r) => Math.abs(o.x - x) < r, P = x => 20 + Math.abs(o.x - x) * 2; // a stall wins only close by, so its owner can still be talked to
  if (near(TRAIN_AMS, 60) && o.x < AMSEND + 10) return [18, { key: 'trainita', label: 'Take the night train to Italy', act: () => takeTrain('ita') }];
  if (!inItaly()) return null;
  { const b = beachNear(); if (b) return b; } if (o.mode !== 'land') return null;
  if (near(TRAIN_ITA, 60)) return [18, { key: 'trainams', label: 'Take the night train to Amsterdam', act: () => takeTrain('ams') }];
  if (near(PIZZAX, 28)) return [P(PIZZAX), S.flags.pizzaoven ? { key: 'pizza', label: `${SNACKS.pizza.label} (3 shells)`, act: () => eat('pizza') } : { key: 'pizzacold', label: 'The pizza oven is cold', act: () => sound.play('no') }];
  if (near(PANINOX, 28)) return [P(PANINOX), { key: 'panino', label: `${SNACKS.panino.label} (2 shells)`, act: () => eat('panino') }];
  if (near(ESPRESSOX, 28)) return [P(ESPRESSOX), espressoWanted() ? { key: 'espto', label: 'Buy an espresso to take along (1 shell)', act: takeAway } : { key: 'espresso', label: `${SNACKS.espresso.label} (1 shell)`, act: () => eat('espresso') }];
  for (let i = 0; i < COFFEE.length; i++) if (near(COFFEE[i], 24) && coffeeRipe(i)) return [P(COFFEE[i]), { key: 'coffee' + i, label: 'Pick coffee cherries', act: () => pickCoffee(i) }];
  if (near(GELATOX, 30)) return [P(GELATOX), { key: 'gelato', label: `${SNACKS.gelato.label} (2 shells)`, act: () => eat('gelato') }];
  if (v60Open() && near(ESKILT, 34) && eskil.enjoy <= 0) { const s = Math.max(0, v60.step); return [P(ESKILT), { key: 'v60' + s + (v60.wait > 0 ? 'w' : ''), label: v60.wait > 0 ? 'The coffee is blooming…' : v60.step < 0 ? 'Brew a V60 with Eskil' : V60STEPS[s], act: v60Step }]; }
  if (near(TRATKIT, 34)) { if (S.flags.trattoria) return [20, { key: 'tira', label: `${SNACKS.tiramisu.label} (3 shells)`, act: () => eat('tiramisu') }]; if (S.quests.marco === 4 && S.active.marco) return [20, { key: 'tira' + kitchen.step, label: TIRASTEPS[kitchen.step], act: tiraStep }]; }
  return null;
}
function updateItaly(dt) {
  if (!icon.espresso) Object.assign(icon, ITAICONS);
  if (G.title) return; const o = otter; snack.t -= dt; grumbleT -= dt; eskil.enjoy -= dt; alpsT -= dt; if (v60.wait > 0) v60.wait -= dt;
  if (o.x > AMSEND - 40 && o.x < AMSEND + 30 && input.x > 0.2 && alpsT < 0) { alpsT = 10; floatText(o.x - 40, o.y - 80, 'The Alps are far too steep. Take the night train!'); }
  if (v60.step >= 0 && Math.abs(o.x - ESKILT) > 300) v60.step = -1; // wandered off mid-brew
  updateOpening(dt); updateBeach(dt);
}

// ================================ Pictures: the neighbours
function drawItaFriend(c, id, t, talk, eye, dozing) {
  if (id === 'pina') return drawPelican(c, t, talk, eye); if (id === 'eskil') return drawMoose(c, t, talk, eye); if (id === 'lucia') return drawGecko(c, t, talk, eye); if (id === 'marco') return drawBoar(c, t, talk, eye);
}
function drawPelican(c, t, talk, eye) { // Pina, in a red apron. Feet on 0,0
  const b = Math.sin(t * 1.3) * 1.2; for (const x of [-6, 6]) { line(c, x, -16, x, 0, '#e8a13a', 3.4); line(c, x, 0, x + 8, 0, '#e8a13a', 3.4); }
  fillEll(c, 0, -40 + b, 22, 28, '#f6f1e8'); fillEll(c, -16, -44 + b, 12, 20, '#e3ddd2'); rrect(c, -14, -56 + b, 26, 40, 8); c.fillStyle = '#d8473a'; c.fill(); fillEll(c, -1, -56 + b, 13, 4, '#d8473a');
  line(c, 6, -64 + b, 10, -86 + b, '#f6f1e8', 12); fillEll(c, 12, -94 + b, 13, 12, '#f6f1e8'); fillEll(c, 9, -104 + b, 7, 3, '#ffe8c0');
  c.fillStyle = '#f2b34a'; c.beginPath(); c.moveTo(18, -98 + b); c.lineTo(56, -92 + b); c.lineTo(20, -90 + b); c.fill();
  c.fillStyle = '#f4c27a'; c.beginPath(); c.moveTo(20, -90 + b); c.quadraticCurveTo(38, -76 + b + talk * 3, 54, -91 + b); c.closePath(); c.fill(); eye(14, -97 + b, 2);
}
function drawMoose(c, t, talk, eye) { // Eskil, in a Nordic jumper. Feet on 0,0. With a cup when he enjoys his V60
  const b = Math.sin(t * 1.1) * 1.4, happy = eskil.enjoy > 0;
  for (const x of [-16, -6, 8, 18]) line(c, x, -40, x, 0, '#5a3a26', 6);
  fillEll(c, 0, -62 + b, 30, 26, '#7a5236'); rrect(c, -26, -84 + b, 52, 40, 14); c.fillStyle = '#b8302a'; c.fill();
  for (let i = 0; i < 5; i++) { const x = -18 + i * 9; c.fillStyle = '#fff6df'; c.beginPath(); c.moveTo(x, -70 + b); c.lineTo(x + 4, -76 + b); c.lineTo(x + 8, -70 + b); c.lineTo(x + 4, -64 + b); c.closePath(); c.fill(); }
  line(c, -24, -58 + b, 24, -58 + b, '#fff6df', 2); line(c, 14, -84 + b, 22, -108 + b, '#7a5236', 14);
  c.save(); c.translate(26, -116 + b); c.rotate(0.12); fillEll(c, 0, 0, 16, 13, '#7a5236'); fillEll(c, 18, 6, 13, 10, '#8a6244'); fillEll(c, 26, 6, 3, 2, '#3a2a22'); line(c, 6, 14, 6, 22, '#5a3a26', 4);
  for (const s of [-1, 1]) { c.save(); c.translate(-4, -10); c.rotate(s * 0.5 - 0.2); c.fillStyle = '#d8c59a'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-8, -24, -2, -36); for (let k = 0; k < 4; k++) c.lineTo(4 + k * 7, -36 - (k % 2) * 8); c.quadraticCurveTo(28, -18, 4, -2); c.closePath(); c.fill(); c.restore(); }
  if (happy) { line(c, 2, -2, 8, -2, '#2a211c', 1.6); line(c, 12, -2, 16, -3, '#2a211c', 1.4); } else eye(8, -2, 2.2); if (talk > 0) line(c, 18, 12, 24, 12, '#5a3020', 1.6);
  c.restore();
  if (happy) { c.save(); c.translate(34, -76 + b); rrect(c, -7, -10, 14, 12, 3); c.fillStyle = '#f3ecdf'; c.fill(); fillEll(c, 0, -10, 7, 2, '#a8643a'); for (let i = 0; i < 2; i++) { const u = (t * 0.6 + i / 2) % 1; fillEll(c, Math.sin(t * 2 + i) * 3, -14 - u * 20, 3 + u * 3, 3 + u * 3, `rgba(255,255,255,${0.5 * (1 - u)})`); } c.restore(); }
}
function drawGecko(c, t, talk, eye) { // Lucia, standing up in a straw sun hat. Feet on 0,0
  const b = Math.sin(t * 2) * 1.2; c.strokeStyle = '#4fa14a'; c.lineWidth = 7; c.beginPath(); c.moveTo(-4, -10); c.quadraticCurveTo(-26, -6, -30, 4 + Math.sin(t * 1.5) * 3); c.stroke();
  for (const x of [-4, 6]) { line(c, x, -12, x, 0, '#5fb35a', 4); fillEll(c, x + 3, 0, 4, 2, '#5fb35a'); }
  fillEll(c, 1, -24 + b, 10, 15, '#5fb35a'); fillEll(c, 3, -24 + b, 6, 11, '#c8e8a0'); line(c, 8, -30 + b, 16, -22 + b, '#5fb35a', 3.4);
  fillEll(c, 4, -44 + b, 11, 9, '#5fb35a'); fillEll(c, 9, -48 + b, 5.4, 5.4, '#f2d64b'); eye(10, -48 + b, 2.6); if (talk > 0) line(c, 8, -38 + b, 14, -38 + b, '#2f6a2a', 1.4);
  fillEll(c, 2, -52 + b, 17, 4, '#e8c878'); rrect(c, -6, -62 + b, 16, 10, 5); c.fillStyle = '#e8c878'; c.fill(); line(c, -6, -54 + b, 10, -54 + b, '#e0453a', 2);
}
function drawBoar(c, t, talk, eye) { // Marco, in a white apron with a curly moustache. Feet on 0,0
  const b = Math.sin(t * 1.2) * 1.2; for (const x of [-14, -4, 8, 16]) line(c, x, -14, x, 0, '#4a3428', 5);
  fillEll(c, 0, -30 + b, 26, 20, '#6b4a3a'); for (let i = 0; i < 6; i++) line(c, -16 + i * 6, -50 + b, -14 + i * 6, -44 + b, '#3a2a22', 2.4);
  rrect(c, -8, -44 + b, 22, 34, 6); c.fillStyle = '#f6f1e8'; c.fill(); line(c, -8, -38 + b, 14, -38 + b, '#e0453a', 2);
  fillEll(c, 20, -42 + b, 14, 13, '#7a5644'); fillEll(c, 33, -38 + b, 7, 6, '#c99a8a'); fillEll(c, 35, -39 + b, 1.4, 1.6, '#3a2a22'); fillEll(c, 32, -39 + b, 1.4, 1.6, '#3a2a22');
  c.strokeStyle = '#2a1e18'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(24, -33 + b); c.quadraticCurveTo(30, -28 + b + talk, 36, -32 + b); c.quadraticCurveTo(40, -26 + b, 34, -26 + b); c.stroke();
  line(c, 28, -31 + b, 30, -38 + b, '#fff6df', 2.4); fillEll(c, 12, -54 + b, 5, 7, '#5a3e30'); eye(22, -46 + b, 2);
}
function drawChefHat(c) { // in head space
  c.save(); c.rotate(-0.1); rrect(c, -9, -16, 18, 8, 2); c.fillStyle = '#ffffff'; c.fill(); for (const [x, y, r] of [[-7, -22, 7], [0, -26, 8], [7, -22, 7]]) fillEll(c, x, y, r, r, '#ffffff'); line(c, -9, -12, 9, -12, '#e6e0d4', 1.4); c.restore();
}

// ================================ Pictures: the place
function atI(c, L, R, x, w, fn) { if (x + w < L || x - w > R) return; c.save(); c.translate(x, groundY(x)); c.lineCap = c.lineJoin = 'round'; fn(c); c.restore(); }
const IHOUSES = Array.from({ length: 16 }, (_, i) => ({ x: 70980 + i * 92 + hash(i + 700) * 30, h: 120 + hash(i + 710) * 70, w: 70 + hash(i + 720) * 26, y: -32 - (i % 3) * 46 - hash(i + 730) * 30, col: ['#f2b8a0', '#f6d98a', '#e98f6f', '#f3e6c8', '#9cc7c4', '#e8a8b8'][i % 6] }));
function drawItalyBack(c, L, R) { // before the ground: the pastel houses on the hill behind the town, and cypresses
  if (R < ITAX0 - 100 || L > 74200) return; const n = sky.night * 0.5, m = a => mix(a, '#2c3048', n);
  c.fillStyle = m('#8cb07a'); c.beginPath(); c.moveTo(70880, 0); for (let x = 70880; x <= 72700; x += 40) c.lineTo(x, -150 - Math.sin((x - 70880) * 0.002) * 120 - Math.sin(x * 0.011) * 10 + smooth(72200, 72700, x) * 150); c.lineTo(72700, 0); c.closePath(); c.fill();
  for (const h of IHOUSES) { if (h.x < L - 100 || h.x > R + 100) continue; const top = h.y - h.h;
    c.fillStyle = m(h.col); c.fillRect(h.x - h.w / 2, top, h.w, h.h + 40); c.fillStyle = m('#c8644a'); c.fillRect(h.x - h.w / 2 - 4, top - 8, h.w + 8, 9);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 2; k++) { const wx = h.x - h.w / 4 + k * h.w / 2, wy = top + 22 + r * 34; if (wy > h.y + 10) continue; const lit = sky.night > 0.4 && hash(h.x + r * 3 + k) > 0.5;
      c.fillStyle = lit ? '#ffd98a' : m('#5a6a78'); c.fillRect(wx - 7, wy, 14, 18); c.fillStyle = m('#4f8a5a'); c.fillRect(wx - 12, wy, 4, 18); c.fillRect(wx + 8, wy, 4, 18); }
  }
  for (const x of [71130, 71620, 72330, 72520]) { if (x < L - 40 || x > R + 40) continue; c.fillStyle = m('#2f5a3a'); c.beginPath(); c.ellipse(x, -96, 12, 64, 0, 0, TAU); c.fill(); }
}
function drawAlps(c, L, R) {
  if (R < AMSEND - 100 || L > ITAX0 + 100) return; const n = sky.night * 0.5, m = a => mix(a, '#2c3048', n), a = Math.max(AMSEND, L - 20), b = Math.min(ITAX0, R + 20);
  if (b > a) { c.save(); c.beginPath(); c.moveTo(a, 0); for (let x = a; x <= b; x += 10) c.lineTo(x, groundY(x)); c.lineTo(b, 0); c.closePath(); c.fillStyle = m('#8a8e96'); c.fill();
    c.clip(); for (let i = 0; i < 9; i++) { c.strokeStyle = 'rgba(60,64,74,.3)'; c.lineWidth = 6; c.beginPath(); c.moveTo(69700 + i * 150, 0); c.lineTo(69820 + i * 150, -760); c.stroke(); }
    c.fillStyle = m('#f6f8fb'); c.beginPath(); c.moveTo(69900, -760); for (let x = 69900; x <= 70760; x += 20) c.lineTo(x, -500 + Math.sin(x * 0.05) * 14); c.lineTo(70760, -760); c.closePath(); c.fill(); c.restore(); }
  for (const x of [69790, 69850, 70760, 70830]) { if (x < L - 30 || x > R + 30) continue; const y = groundY(x); c.fillStyle = m('#3f6a4a'); c.beginPath(); c.moveTo(x - 14, y + 8); c.lineTo(x, y - 46); c.lineTo(x + 14, y + 8); c.closePath(); c.fill(); }
  for (const [x, d] of [[69735, 1], [70890, -1]]) { if (x < L - 200 || x > R + 200) continue; drawTrain(c, x - d * 70, d, m); // the tunnel mouths, with the train waiting
    c.save(); c.translate(x, -32); c.fillStyle = m('#6a6e78'); archPath(c, 0, 0, 74, 82); c.fill(); c.fillStyle = '#1e1c24'; archPath(c, 0, 0, 56, 70); c.fill(); c.restore(); }
}
function drawTrain(c, x, d, m) { // a night train carriage, its nose in the tunnel
  c.save(); c.translate(x, -32); c.scale(d, 1); line(c, -150, -2, 60, -2, m('#5a5048'), 3);
  rrect(c, -140, -60, 180, 54, 10); c.fillStyle = m('#26467a'); c.fill(); c.fillStyle = m('#f3ecdf'); c.fillRect(-140, -30, 180, 6);
  for (let i = 0; i < 5; i++) { rrect(c, -128 + i * 32, -52, 22, 16, 4); c.fillStyle = sky.night > 0.3 ? '#ffd98a' : m('#bcd6e8'); c.fill(); }
  for (const w of [-110, 10]) { fillEll(c, w, -4, 9, 9, m('#2f2a30')); fillEll(c, w, -4, 3, 3, m('#8a8e96')); } c.restore();
}
function drawItaly(c, L, R) { // after the ground: the Alps, the stations, Bar Pina, the coffee pots, the gelato cart, Marco's trattoria
  drawAlps(c, L, R); if (R < AMSEND - 200 || L > 74600) return; const n = sky.night * 0.45, m = a => mix(a, '#2c3048', n), t = G.t;
  atI(c, L, R, TRAIN_AMS, 80, c => { line(c, 30, 0, 30, -88, m('#3a3330'), 3); rrect(c, -14, -104, 86, 20, 4); c.fillStyle = m('#21468b'); c.fill(); c.font = '700 9px ui-rounded, system-ui'; c.textAlign = 'center'; c.fillStyle = '#fff6df'; c.fillText('NACHTTREIN', 29, -91); c.textAlign = 'left'; });
  if (R < ITAX0) return;
  c.fillStyle = m('#d8c9a8'); { const a = Math.max(ITAX0, L - 10), b = Math.min(72400, R + 10); if (b > a) c.fillRect(a, -36, b - a, 5); } // the promenade
  atI(c, L, R, TRAIN_ITA, 90, c => { line(c, 30, 0, 30, -90, m('#3a3330'), 3); rrect(c, -14, -108, 88, 20, 4); c.fillStyle = m('#1f6a4a'); c.fill(); c.font = '700 9px ui-rounded, system-ui'; c.textAlign = 'center'; c.fillStyle = '#fff6df'; c.fillText('PORTODOLCE', 30, -95); c.textAlign = 'left';
    fillEll(c, -40, -12, 26, 4, m('#7a5a3a')); line(c, -60, -12, -60, 0, m('#5a3a2a'), 3); line(c, -20, -12, -20, 0, m('#5a3a2a'), 3); });
  atI(c, L, R, 71360, 160, c => { // Bar Pina: oven, counter, espresso machine, awning
    c.fillStyle = m('#f3e6c8'); c.fillRect(-140, -150, 260, 150); c.fillStyle = m('#c8644a'); c.fillRect(-146, -158, 272, 10);
    for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? m('#fff6df') : m('#2f8a4a'); c.beginPath(); c.moveTo(-140 + i * 20, -120); c.lineTo(-120 + i * 20, -120); c.lineTo(-120 + i * 20, -106); c.quadraticCurveTo(-130 + i * 20, -98, -140 + i * 20, -106); c.closePath(); c.fill(); }
    rrect(c, -132, -64, 64, 64, 30); c.fillStyle = m('#b5523a'); c.fill(); rrect(c, -116, -36, 32, 26, 12); c.fillStyle = S.flags.pizzaoven ? '#ffb35c' : '#2a2226'; c.fill(); // the oven
    if (S.flags.pizzaoven && Math.random() < 0.04) part('steam', 71360 - 100, groundY(71360) - 70, rand(-3, 3), -rand(14, 24), 2, rand(6, 10), '#cfcfcf');
    rrect(c, -50, -46, 120, 46, 4); c.fillStyle = m('#8a5a38'); c.fill(); rrect(c, -54, -50, 128, 8, 3); c.fillStyle = m('#e8dcc4'); c.fill();
    rrect(c, 82, -70, 34, 30, 5); c.fillStyle = m('#c8ccd2'); c.fill(); line(c, 92, -40, 92, -32, m('#3a3330'), 3); line(c, 104, -40, 104, -32, m('#3a3330'), 3); fillEll(c, 99, -74, 8, 3, m('#e8b04a')); // the machine
    c.font = '700 13px ui-rounded, system-ui'; c.textAlign = 'center'; c.fillStyle = m('#2f8a4a'); c.fillText('BAR PINA', -10, -132); c.font = '700 9px ui-rounded, system-ui'; c.fillStyle = m('#5a3a2a'); c.fillText('PIZZA · PANINI · ESPRESSO', -62, -82); c.textAlign = 'left';
  });
  atI(c, L, R, ESKILT, 60, c => { // Eskil's table with a parasol and, once he has it, the V60
    line(c, 0, 0, 0, -30, m('#3a3330'), 3); fillEll(c, 0, -31, 20, 4, m('#f3ecdf')); line(c, 18, 0, 18, -120, m('#8a8a90'), 2.4); c.fillStyle = m('#e0453a'); c.beginPath(); c.moveTo(-30, -112); c.quadraticCurveTo(18, -150, 66, -112); c.closePath(); c.fill();
    if (S.flags.v60) { c.fillStyle = '#e8f4f8'; c.beginPath(); c.moveTo(-14, -52); c.lineTo(-2, -52); c.lineTo(-6, -40); c.lineTo(-10, -40); c.closePath(); c.fill(); rrect(c, -14, -40, 12, 8, 2); c.fillStyle = 'rgba(200,230,240,.8)'; c.fill(); if (v60.step >= 2) fillEll(c, -8, -36, 4, 2, '#a8643a'); }
  });
  COFFEE.forEach((x, i) => atI(c, L, R, x, 30, c => { c.fillStyle = m('#c8644a'); c.beginPath(); c.moveTo(-12, 0); c.lineTo(-15, -20); c.lineTo(15, -20); c.lineTo(12, 0); c.closePath(); c.fill(); fillEll(c, 0, -40, 16, 20, m('#3f7a4a')); if (coffeeRipe(i)) for (let k = 0; k < 5; k++) fillEll(c, -8 + (k * 7) % 16, -46 + k * 5, 2.6, 2.6, '#d8303a'); }));
  atI(c, L, R, GELATOX, 70, c => { // Lucia's gelato cart
    for (const w of [-26, 26]) { fillEll(c, w, -10, 10, 10, m('#3a3330')); fillEll(c, w, -10, 4, 4, m('#c8ccd2')); } rrect(c, -40, -54, 80, 40, 6); c.fillStyle = m('#f2c4cf'); c.fill();
    for (let i = 0; i < 4; i++) fillEll(c, -24 + i * 16, -56, 7, 5, ['#9fd28c', '#fff3d6', '#f6e06a', '#7a4a3a'][i]); line(c, 0, -54, 0, -120, m('#8a8a90'), 2.4);
    c.fillStyle = m('#fff6df'); c.beginPath(); c.moveTo(-44, -110); c.quadraticCurveTo(0, -140, 44, -110); c.closePath(); c.fill(); c.font = '700 10px ui-rounded, system-ui'; c.textAlign = 'center'; c.fillStyle = m('#b8406a'); c.fillText('GELATO', 0, -30); c.textAlign = 'left';
  });
  atI(c, L, R, TRATX, 190, c => drawTrattoria(c, m, t));
  drawBeach(c, L, R);
}
function drawTrattoria(c, m, t) { // in stages: an empty lot, walls, the pergola, then open with tables and lanterns
  if (!S.flags.trat1) { line(c, -40, 0, -40, -60, m('#6b4a30'), 4); rrect(c, -90, -86, 100, 30, 4); c.fillStyle = m('#f3ecdf'); c.fill(); c.font = '700 9px ui-rounded, system-ui'; c.textAlign = 'center'; c.fillStyle = m('#5a3a2a'); c.fillText('TIRAMISÙ DA MARCO', -40, -73); c.fillText('PRESTO!', -40, -62); c.textAlign = 'left'; return; }
  c.fillStyle = m('#e8b87a'); c.fillRect(-20, -140, 140, 140); c.fillStyle = m('#c8644a'); c.fillRect(-26, -148, 152, 10);
  rrect(c, 70, -64, 30, 64, 13); c.fillStyle = m('#6b4a30'); c.fill(); for (const x of [6, 40]) { c.fillStyle = sky.night > 0.3 ? '#ffd98a' : m('#5a6a78'); c.fillRect(x, -110, 20, 26); c.fillStyle = m('#4f8a5a'); c.fillRect(x - 6, -110, 5, 26); c.fillRect(x + 21, -110, 5, 26); }
  rrect(c, 102, -34, 40, 34, 3); c.fillStyle = m('#8a5a38'); c.fill(); rrect(c, 99, -38, 46, 6, 2); c.fillStyle = m('#e8dcc4'); c.fill(); // the kitchen counter by the door
  if (S.flags.trattoria || (S.quests.marco === 4 && S.active.marco)) { rrect(c, 111, -50, 22, 12, 2); c.fillStyle = '#f3ecdf'; c.fill(); fillEll(c, 122, -50, 10, 2.4, S.flags.trattoria || kitchen.step >= 4 ? '#7a4a3a' : '#f3ecdf'); }
  if (S.flags.trat2) { for (const x of [-170, -100, -30]) line(c, x, 0, x, -120, m('#7a5a3a'), 4); line(c, -176, -120, -20, -120, m('#7a5a3a'), 4);
    for (let i = 0; i < 12; i++) { const x = -168 + i * 13; fillEll(c, x, -120 + Math.sin(i) * 4, 9, 6, m('#5a9a3a')); if (i % 3 === 1) for (let k = 0; k < 3; k++) fillEll(c, x + (k - 1) * 3, -110 + k * 4, 2.6, 2.6, m('#6a3a7a')); }
    c.font = '700 11px ui-rounded, system-ui'; c.textAlign = 'center'; c.fillStyle = m('#7a3a2a'); c.fillText('TIRAMISÙ DA MARCO', 50, -124); c.textAlign = 'left'; }
  if (S.flags.trat3 || S.flags.trattoria) for (const x of [-140, -70]) { line(c, x, 0, x, -26, m('#3a3330'), 3); c.fillStyle = m('#e0453a'); c.fillRect(x - 22, -30, 44, 6); for (let k = 0; k < 4; k++) { c.fillStyle = m('#fff6df'); c.fillRect(x - 22 + k * 11, -30, 5, 6); } }
  if (S.flags.trattoria) for (let i = 0; i < 6; i++) { const x = -160 + i * 26; fillEll(c, x, -112 + Math.sin(i * 1.3) * 3, 4, 4, sky.night > 0.3 ? '#ffd98a' : '#f6e6b0'); }
}
function drawItalyFront(c, L, R) { // in front: the snack in Hubert's paw, the beach things
  if (snack.t > 0 && snack.id && !sun.on) { const o = otter, x = o.x + o.face * 22, y = o.y - 40; c.save(); c.translate(x, y); drawItaSnack(c, snack.id, G.t); c.restore(); }
  drawBeachFront(c, L, R);
}
function drawItaSnack(c, id, t) {
  if (id === 'pizza') { c.fillStyle = '#f2c46a'; c.beginPath(); c.moveTo(-10, -4); c.lineTo(10, -4); c.lineTo(0, 16); c.closePath(); c.fill(); fillEll(c, -2, 2, 3, 3, '#d8303a'); fillEll(c, 3, 6, 2.6, 2.6, '#d8303a'); fillEll(c, 0, -4, 11, 3, '#c8844a'); }
  else if (id === 'panino') { fillEll(c, 0, 0, 13, 6, '#d8a060'); line(c, -11, 1, 11, 1, '#e8f0d8', 2); line(c, -10, 3, 10, 3, '#d8303a', 2); fillEll(c, 0, -2, 12, 4, '#e8b878'); }
  else if (id === 'espresso' || id === 'v60') { rrect(c, -6, -6, 12, 10, 3); c.fillStyle = '#fff6df'; c.fill(); fillEll(c, 0, -6, 6, 2, id === 'v60' ? '#c87a4a' : '#3a2218'); line(c, 6, -3, 9, 0, '#fff6df', 2); if (Math.random() < 0.1) part('steam', otter.x + otter.face * 22, otter.y - 48, 0, -14, 1.2, 4, '#ffffff'); }
  else if (id === 'gelato') { c.fillStyle = '#d8a060'; c.beginPath(); c.moveTo(-6, 0); c.lineTo(6, 0); c.lineTo(0, 16); c.closePath(); c.fill(); fillEll(c, 0, -4, 7, 7, '#9fd28c'); fillEll(c, 0, -11, 6, 6, '#fff3d6'); }
  else if (id === 'smoothie') { c.fillStyle = 'rgba(240,250,255,.8)'; c.beginPath(); c.moveTo(-6, -10); c.lineTo(6, -10); c.lineTo(4, 8); c.lineTo(-4, 8); c.closePath(); c.fill(); c.fillStyle = '#f08aa8'; c.beginPath(); c.moveTo(-5, -6); c.lineTo(5, -6); c.lineTo(4, 7); c.lineTo(-4, 7); c.closePath(); c.fill(); line(c, 2, -10, 6, -18, '#5fe8ff', 1.6); }
  else if (id === 'tiramisu') { rrect(c, -9, -6, 18, 12, 2); c.fillStyle = '#f3ecdf'; c.fill(); c.fillStyle = '#c8a070'; c.fillRect(-9, -2, 18, 3); c.fillStyle = '#7a4a3a'; c.fillRect(-9, -6, 18, 2); }
}
function italyLights(lights, L, R) {
  if (R < ITAX0 - 300 || L > 74600) return; const add = (x, y, r, a, col, g) => { if (x > L - r && x < R + r) lights.push([x, y, r, a, col, g]); };
  add(71360 - 100, -60, 90, 0.8, '#ffb35c', S.flags.pizzaoven ? 0.3 : 0.1); add(ESKILT, -60, 70, 0.7, '#ffd98a', 0.18); add(GELATOX, -70, 70, 0.7, '#ffd98a', 0.15);
  if (S.flags.trattoria) add(TRATX - 80, -110, 160, 0.85, '#ffd98a', 0.32); beachLights(add);
}
