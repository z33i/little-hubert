'use strict';
// The river: shape of the ground, water, platforms, things to gather, time and weather.
// Units: y grows downward and 0 is the water surface. 100 units = 1 metre.

const WORLD_R = 82600, LAND_END = 83200, AMSEND = 69700, ITAX0 = 70920; // Amsterdam ends at AMSEND; the Alps stand between it and Italy, which begins at ITAX0
const GROUND_PTS = [
  [0, 236], [200, 330], [700, 390], [1200, 330], [1500, 190], [1800, 150], [2000, 44], [2080, -30], [2260, -34], [2345, 44],
  [2600, 170], [2950, 210], [3300, 430], [3700, 400], [3850, 70], [3930, -28], [4130, -32], [4210, 60], [4450, 300], [4750, 700],
  [5100, 1050], [5600, 1120], [6000, 980], [6350, 520], [6650, 300], [6850, 60], [6935, -32], [7200, -36], [7290, 60], [7550, 330],
  [8000, 420], [8500, 560], [8850, 520], [9040, 420],
  // Beyond the falls: grotto, blossom bank, sunken garden, old mill, lantern bay
  [9300, 330], [9480, 230], [9620, 60], [9690, -24], [9870, -26], [9940, 60], [10060, 330], [10250, 420], [10400, 360],
  [10600, 260], [10750, 60], [10830, -34], [11120, -38], [11210, 60], [11450, 240], [11700, 200], [11820, 50], [11900, -30], [12060, -32], [12140, 50], [12300, 260],
  [12600, 520], [13000, 860], [13600, 930], [14000, 840], [14300, 520], [14500, 260], [14690, 60], [14770, -34], [15150, -36], [15240, 60], [15500, 300], [15900, 260], [16200, 330],
  [16700, 460], [17200, 420], [17600, 240], [17820, 60], [17920, -30], [18300, -48], [18420, -50], [18560, 60],
  // The open sea: kelp forest, coral reef, frost bay, starry deep, star island
  [18900, 330], [19400, 620], [20000, 700], [20600, 640], [21000, 420], [21300, 250], [21700, 200], [22060, 50], [22120, -24], [22300, -26], [22370, 50], [22600, 220], [23000, 310], [23400, 270],
  [23700, 420], [24100, 380], [24380, 60], [24450, -34], [24950, -44], [25040, 60], [25300, 420], [25800, 640],
  [26300, 1000], [27000, 1350], [27600, 1300], [28000, 800], [28320, 180], [28420, -20], [28560, -46], [28800, -56], [28920, -46], [29060, 60],
  // Where the sea falls away: midnight trench, then the sunken city in a cave under a mountain
  [29300, 560], [29750, 1350], [30150, 1820], [30550, 2300], [31000, 2780], [31450, 3010], [32000, 3060], [32700, 3030], [33400, 3080], [34100, 3040], [34800, 3070], [35500, 3030],
  // Past the statue: the pearl quarter and the coral palace
  [36000, 3080], [36500, 3330], [37200, 3420], [38000, 3390], [38700, 3480], [39400, 3520], [40000, 3500], [40700, 3480], [41300, 3480],
  // The warm side of the mountain: turtle strait, sunny lagoon, coconut island, sunset drop
  [41620, 420], [42300, 520], [42900, 430], [43250, 180], [43400, 50], [43470, -20], [43700, -27], [43780, 50], [43980, 170], [44600, 240], [45200, 200], [45700, 260], [46150, 120], [46300, 44], [46400, -14],
  [46750, -32], [47050, -46], [47250, -36], [47400, -24], [47480, 40], [47560, 96], [47700, 96], [47780, 40], [47860, -26], [48100, -80], [48360, -132], [48620, -112], [48860, -62], [49060, -34], [49260, -14], [49350, 44],
  [49600, 160], [50000, 300], [50400, 520], [50700, 760], [51000, 900], [51500, 940], [52000, 640], [52400, 260], [52620, 44], [52720, -18], [53000, -38], [53400, -46], [53700, -30], [53840, -14], [53930, 50], [54100, 220], [54700, 420], [55300, 540], // and the pirate cove
  // Holland: the North Sea and its sandbank, the long dike, the IJsselmeer with the polder of Marken, then Amsterdam and its canals
  [55900, 620], [56300, 540], [56480, 240], [56580, 60], [56650, -12], [56700, -18], [56960, -20], [57020, -12], [57090, 60], [57200, 260], [57400, 420], [57560, 330], [57660, 140], [57740, -20], [57820, -110], [57880, -134], [58320, -134], [58380, -110], [58460, -20], [58540, 60], [58660, 180], [58900, 240],
  [59300, 270], [59800, 260], [60100, 200], [60250, 60], [60330, -20], [60380, -34], [61000, -36], [61700, -34], [62300, -36], [62660, -34], [62740, -20], [62820, 60], [62960, 200], [63300, 250], [63700, 270], [64100, 250], [64400, 160], [64520, 50], [64590, -20], [64630, -32],
  [65700, -32], [65724, 14], [65744, 210], [66056, 210], [66076, 14], [66100, -32], [66900, -32], [66924, 14], [66944, 220], [67576, 220], [67596, 14], [67620, -32], [68400, -32], [68424, 14], [68444, 210], [68756, 210], [68776, 14], [68800, -32], [69700, -32],
  // The Alps (only the night train goes through), then Portodolce on the Italian coast: the town, the beach and the warm sea
  [69740, -90], [69820, -330], [69980, -560], [70200, -700], [70420, -740], [70640, -600], [70800, -330], [70880, -90], [70920, -32], [72380, -32],
  [72460, -26], [72900, -20], [73400, -14], [73800, -8], [74050, -2], [74200, 30], [74450, 120], [74800, 240], [75300, 330], [75900, 380], [76600, 420], [77200, 360], [77600, 210], [77900, 70], [78100, -2], [78250, -22], [78400, -30],
  // Ibiza: a white island with Club Pulpo on its beach, then the open sea to the end of the world
  [80600, -30], [80760, -8], [80900, 60], [81200, 210], [81800, 330], [82400, 360], [83200, 340],
];
const GSTEP = 10;
const groundArr = (() => {
  const out = [];
  let k = 0;
  for (let x = 0; x <= LAND_END; x += GSTEP) {
    while (k < GROUND_PTS.length - 2 && x > GROUND_PTS[k + 1][0]) k++;
    const [x0, y0] = GROUND_PTS[k], [x1, y1] = GROUND_PTS[k + 1];
    const t = clamp((x - x0) / (x1 - x0), 0, 1), y = lerp(y0, y1, t * t * (3 - 2 * t));
    const rough = smooth(30, 160, y);
    out.push(y + rough * (Math.sin(x * 0.013) * 9 + Math.sin(x * 0.037 + 2) * 5));
  }
  return out;
})();
function groundY(x) {
  const f = clamp(x / GSTEP, 0, groundArr.length - 1.001), i = Math.floor(f);
  return lerp(groundArr[i], groundArr[i + 1], f - i);
}

// ---- The grotto behind the falls, inside the mountain
const GROTTO = { a: 9060, b: 10400 };
const inGrotto = x => x > GROTTO.a && x < GROTTO.b;
const grottoCeil = x => -118 - 122 * Math.sqrt(Math.sin(Math.PI * clamp((x - GROTTO.a) / (GROTTO.b - GROTTO.a), 0, 1))) + Math.sin(x * 0.02) * 9 + Math.sin(x * 0.051) * 6;

// ---- The cave of the sunken city, far below the sea
const CAVERN = { a: 31600, b: 40600 };
const WARM = 41700; // where the rock ends and the warm sea begins
const underMount = x => x > CAVERN.a && x < WARM;
function cavernCeil(x) {
  const e = smooth(CAVERN.b - 336, CAVERN.b, x);
  return lerp(2330, 2080, smooth(0, 546, x - CAVERN.a)) - 160 * smooth(36000, 37000, x) + Math.sin(x * 0.004) * 46 + Math.sin(x * 0.013) * 16 + e * e * 1100;
}

// ---- Hubert's cave. Four rooms; room 0 exists from the start, the others are dug.
const HUBERT = { floor: -28, tunnelTop: 48, tunnelFloor: 230, poolL: -380, poolR: -200 };
const ROOMS = [{ a: -860, b: -185 }, { a: -1340, b: -852 }, { a: -1810, b: -1332 }, { a: -2330, b: -1802 }];
const hubertLeft = () => ROOMS[S.rooms - 1].a;
function roomCeil(r, x) {
  const t = clamp((x - r.a) / (r.b - r.a), 0, 1);
  return HUBERT.floor - 138 - 190 * Math.pow(Math.sin(Math.PI * t), 0.38);
}
function floorAt(x) {
  if (x >= 0) return x > WORLD_R || (x > CAVERN.b && x < WARM + 36) || (x > AMSEND && x < ITAX0) ? -9999 : groundY(x);
  if (x > HUBERT.poolL) return HUBERT.tunnelFloor;
  return x > hubertLeft() + 14 ? HUBERT.floor : -9999;
}
function ceilAt(x) {
  if (x > 0) return inGrotto(x) ? grottoCeil(x) : underMount(x) ? cavernCeil(x) : -1e9;
  if (x > HUBERT.poolR) return HUBERT.tunnelTop;
  let c = 1e9;
  for (let i = 0; i < S.rooms; i++) if (x >= ROOMS[i].a && x <= ROOMS[i].b) c = Math.min(c, roomCeil(ROOMS[i], x));
  return c === 1e9 ? HUBERT.floor - 138 : c;
}

function surfaceY(x) {
  if (x < 0) return Math.sin(x * 0.05 + G.t * 1.6) * 0.9;
  const fall = smooth(8300, 8900, x) * smooth(9500, 9060, x) * 3;
  return Math.sin(x * 0.012 + G.t * 1.1) * 2.6 + Math.sin(x * 0.031 - G.t * 1.7) * (1.3 + fall) - (x > 49000 ? swellY(x) : 0);
}

// ---- Places
const ZONES = [
  { id: 'home', name: 'Home Pool', a: 0, b: 1450 },
  { id: 'reeds', name: 'Reed Shallows', a: 1450, b: 2950 },
  { id: 'lily', name: 'Lily Pond', a: 2950, b: 4450 },
  { id: 'deep', name: 'The Deep', a: 4450, b: 6500 },
  { id: 'bend', name: 'Beaver Bend', a: 6500, b: 7800 },
  { id: 'falls', name: 'Singing Falls', a: 7800, b: 9060 },
  { id: 'grotto', name: 'Echo Grotto', a: 9060, b: 10430 },
  { id: 'blossom', name: 'Blossom Bank', a: 10430, b: 12300 },
  { id: 'garden', name: 'Sunken Garden', a: 12300, b: 14500 },
  { id: 'mill', name: 'Old Mill', a: 14500, b: 16200 },
  { id: 'bay', name: 'Lantern Bay', a: 16200, b: 18620 },
  { id: 'kelp', name: 'Kelp Forest', a: 18620, b: 21000 },
  { id: 'reef', name: 'Coral Reef', a: 21000, b: 23600 },
  { id: 'frost', name: 'Frost Bay', a: 23600, b: 26000 },
  { id: 'stars', name: 'Starry Deep', a: 26000, b: 28950 },
  { id: 'trench', name: 'Midnight Trench', a: 28950, b: 31600 },
  { id: 'city', name: 'Otterlantis', a: 31600, b: 35900 },
  { id: 'pearls', name: 'Pearl Quarter', a: 35900, b: 38500 },
  { id: 'palace', name: 'Coral Palace', a: 38500, b: 41200 },
  { id: 'strait', name: 'Turtle Strait', a: 41200, b: 43900 },
  { id: 'lagoon', name: 'Sunny Lagoon', a: 43900, b: 46300 },
  { id: 'isle', name: 'Coconut Island', a: 46300, b: 49350 },
  { id: 'drop', name: 'Sunset Waves', a: 49350, b: 51700 },
  { id: 'cove', name: 'Pirate Cove', a: 51700, b: 55300 },
  { id: 'northsea', name: 'North Sea', a: 55300, b: 57600 },
  { id: 'dike', name: 'Afsluitdijk', a: 57600, b: 58800 },
  { id: 'ijssel', name: 'IJsselmeer', a: 58800, b: 64500 },
  { id: 'amsterdam', name: 'Amsterdam', a: 64500, b: 69800 },
  { id: 'portodolce', name: 'Portodolce', a: 69800, b: 72400 },
  { id: 'spiaggia', name: 'Spiaggia del Sole', a: 72400, b: 74300 },
  { id: 'mare', name: 'Mare Azzurro', a: 74300, b: 77900 },
  { id: 'ibiza', name: 'Ibiza', a: 77900, b: 83200 },
];
const zoneAt = x => (x < 0 ? { id: 'hubert', name: S.homeName } : ZONES.find(z => x >= z.a && x < z.b) || ZONES[ZONES.length - 1]);
// Where you arrive when you drift to a place on the map
const ARRIVE = { home: 300, reeds: 1620, lily: 3000, deep: 4900, bend: 6560, falls: 8050, grotto: 9210, blossom: 10560, garden: 12480, mill: 14570, bay: 16500, kelp: 18800, reef: 21150, frost: 23850, stars: 26300, trench: 29800, city: 31850, pearls: 36300, palace: 39180, strait: 42350, lagoon: 44150, isle: 46260, drop: 49900, cove: 51960, northsea: 55700, dike: 57500, ijssel: 59600, amsterdam: 64400, portodolce: 71100, spiaggia: 72600, mare: 75000, ibiza: 78600 };

// ---- One-way platforms: land on top, swim up through them.
const PADS = [3070, 3190, 3315, 3430, 3700, 3790];
const PIP_PAD = 3560;
const platforms = [
  { x: 420, w: 210, y: -13, type: 'log' },
  { x: 985, w: 120, y: -28, type: 'rock' },
  ...PADS.map((x, i) => ({ x, w: 84, y: -5, type: 'pad', id: i })),
  { x: PIP_PAD, w: 110, y: -6, type: 'pad', id: 99 },
  { x: 4570, w: 170, y: -24, type: 'rock' },
  { x: 5880, w: 220, y: -13, type: 'log' },
  { x: 8180, w: 120, y: -30, type: 'rock' },
  { x: 8350, w: 110, y: -92, type: 'rock' },
  { x: 8510, w: 120, y: -156, type: 'rock' },
  { x: 11560, w: 200, y: -13, type: 'log' },
  { x: 12760, w: 84, y: -30, type: 'pillar' }, { x: 12950, w: 76, y: -84, type: 'pillar' }, { x: 13140, w: 84, y: -38, type: 'pillar' },
  { x: 15640, w: 190, y: -13, type: 'log' },
  { x: 16960, w: 170, y: -15, type: 'boat' },
  { x: 24060, w: 150, y: -26, type: 'ice' }, { x: 25230, w: 160, y: -32, type: 'ice' }, { x: 25430, w: 110, y: -74, type: 'ice' }, { x: 25640, w: 180, y: -34, type: 'ice' },
];
// Built by the beaver: two steps up, then a long slide into the water.
const SLIDE = { x0: 6990, y0: -196, x1: 6740, y1: -40 };
const slideSteps = [{ x: 7075, w: 90, y: -86, type: 'deck' }, { x: 6990, w: 90, y: -150, type: 'deck' }];
const slideTop = { x: 6975, w: 70, y: -196, type: 'deck' };
const PLATS_IF = []; // platforms that are only there once something is built: { ...platform, when: () => true or false }
const livePlatforms = () => {
  let p = platforms.concat(PLATS_IF.filter(q => q.when()), POLEPLATS, CATPLATS, S.perks.slide ? [...slideSteps, slideTop] : []); if (damSolid()) p = p.concat(DAMTOP);
  p = p.concat(MARKETDECK, ownPlats, S.garden ? GARDEN : [], iceOut() ? SHEETS.filter(q => !ownPlats.some(k => Math.abs(k.x - q.x) < (k.w + q.w) / 2) && Math.abs(q.x - ROCCO.x) > 220) : []);
  return S.perks.balloon ? p.concat(DOCK, S.flags.rainbow ? BOW : [], CLOUDS) : p;
};
const slideY = x => lerp(SLIDE.y0, SLIDE.y1, Math.pow((SLIDE.x0 - x) / (SLIDE.x0 - SLIDE.x1), 0.8));

// ---- Things to gather
const RES = {
  fish: { name: 'fish', many: 'fish' }, pebble: { name: 'pebble', many: 'pebbles' }, wood: { name: 'driftwood', many: 'driftwood' },
  reed: { name: 'reed', many: 'reeds' }, flower: { name: 'flower', many: 'flowers' }, shell: { name: 'shell', many: 'shells' },
  pearl: { name: 'pearl', many: 'pearls' }, firefly: { name: 'firefly', many: 'fireflies' },
  cherry: { name: 'cherry', many: 'cherries' }, crystal: { name: 'crystal', many: 'crystals' },
  seed: { name: 'seed', many: 'seeds' }, acorn: { name: 'acorn', many: 'acorns' }, berry: { name: 'strawberry', many: 'strawberries' }, pumpkin: { name: 'pumpkin', many: 'pumpkins' },
};
const REGROW = { pebble: 110, wood: 70, reed: 80, flower: 110, shell: 200, pearl: 160, crystal: 150, acorn: 140 };
const nodes = [];
(() => {
  const add = (type, x, y, extra) => nodes.push({ type, x, y, t: 0, ph: hash(x) * TAU, pop: 1, ...extra });
  const open = x => x < 8900 || (x > 9120 && x < 17800) || (x > 18680 && x < 28150); // nothing hides under the falls
  for (let i = 0; i < 146; i++) {
    const x = 120 + i * 192 + hash(i + 5) * 110, g = groundY(x);
    if (g > 60 && open(x)) add('pebble', x, g - 5);
  }
  for (let i = 0; i < 59; i++) {
    const x = 260 + i * 480 + hash(i + 40) * 260, g = groundY(x);
    if (g > 60 && open(x)) add('shell', x, g - 5);
  }
  for (let i = 0; i < 40; i++) {
    const x = i < 4 ? 1230 + i * 60 : i < 32 ? 1500 + (i - 4) * 51 + hash(i) * 22 : 7330 + (i - 32) * 40;
    const g = groundY(x);
    if (g > 20) add('reed', x, g);
  }
  for (let i = 0; i < 16; i++) { const x = i < 6 ? 11300 + i * 46 : 15330 + (i - 6) * 50; add('reed', x, groundY(x)); }
  [9170, 9350, 9520, 10090, 10220, 10340, 13080, 13720, 30700, 31780, 33130, 34560, 35300, 36980, 38440, 40320].forEach(x => add('crystal', x, groundY(x) - 6));
  [29260, 29620, 30540, 31420, 32480, 33560, 34150, 34980, 35560, 36240, 37180, 38060, 38640, 39960].forEach(x => add('shell', x, groundY(x) - 5)); [29380, 29900, 30800, 31560, 32050, 32900, 33850, 34680, 36520, 37980, 39840].forEach(x => add('pebble', x, groundY(x) - 5));
  for (let i = 0; i < 12; i++) add('wood', 18900 + i * 760, 0, { home: 18900 + i * 760, sea: true });
  for (let i = 0; i < 26; i++) add('wood', 300 + i * 660 + hash(i + 80) * 300, 0, { home: 300 + i * 660 });
  [2100, 2150, 2235, 3950, 3985, 4065, 4110, 6960, 7165, 7190, 10850, 10905, 11025, 11095, 11925, 11990, 12045, 15070, 15130, 22250, 28580, 28660, 28745].forEach(x => add('flower', x, groundY(x)));
  [2125, 2272, 3962, 4092, 7135, 7212, 10880, 10938, 11102, 11922, 12050, 15108].forEach(x => add('acorn', x, groundY(x), { season: 2 }));
  PADS.forEach((x, i) => { if (i % 2 === 0) add('flower', x + 24, -6); });
  [1010, 8370, 8545].forEach(x => { const p = platforms.find(q => x > q.x - q.w / 2 && x < q.x + q.w / 2); add('flower', x, p ? p.y : groundY(x)); });
  [4860, 5080, 5290, 5440, 5720, 5910, 6090, 12660, 12900, 13260, 13560, 13890, 19650, 20350, 21560, 22880, 26550, 26980, 27610, 30080, 31240, 32150, 33480, 34250, 35420, 36330, 37250, 38240, 40260].forEach(x => add('pearl', x, groundY(x) - 4));
})();
const clamOpen = n => Math.max(smooth(0, 0.3, n.force || 0), smooth(0.1, 0.6, Math.sin(G.t * 0.7 + n.ph)));

const MUSICBOX = { x: 5585, y: 0 };
MUSICBOX.y = groundY(MUSICBOX.x) - 16;

const fireflies = [];
for (let i = 0; i < 28; i++) {
  const x = i < 5 ? 2010 + i * 75 : i < 13 ? 3100 + (i - 5) * 135 : i < 16 ? 6950 + (i - 13) * 110 : i < 23 ? 10800 + (i - 16) * 200 : 14850 + (i - 23) * 95;
  fireflies.push({ x, y: -60 - hash(i + 9) * 70, hx: x, hy: -60 - hash(i + 9) * 70, ph: i * 1.7, t: 0 });
}

const vents = [330, 860, 1330, 2700, 3380, 4380, 5200, 6250, 7650, 8120, 8700, 9420, 10150, 11420, 12500, 13350, 13950, 15500, 16600, 17300, 19200, 20200, 21800, 23100, 23900, 25700, 26700, 27400].map((x, i) => ({ x, t: i * 0.6 }));
const bubbles = [];

// ---- Effects
const parts = [];
function part(type, x, y, vx, vy, life, size, col) {
  if (parts.length < 640) parts.push({ type, x, y, vx, vy, life, max: life, size, col, rot: rand(TAU) });
}
function burst(type, x, y, n, speed, life, size, cols) {
  for (let i = 0; i < n; i++) { const a = rand(TAU), v = rand(0.3, 1) * speed; part(type, x, y, Math.cos(a) * v, Math.sin(a) * v, life * rand(0.6, 1.2), size * rand(0.6, 1.2), Array.isArray(cols) ? pick(cols) : cols); }
}
function splash(x, power) {
  const n = Math.floor(6 + power * 16);
  for (let i = 0; i < n; i++) part('drop', x + rand(-12, 12), surfaceY(x) - 2, rand(-130, 130) * power, -rand(80, 320) * power, rand(0.5, 1), rand(1.5, 4));
  part('ring', x, surfaceY(x), 0, 0, 1.3, 46 * power + 14);
  sound.play('splash', clamp(power, 0.15, 1));
}
const CONFETTI = ['#f2b84b', '#e2725b', '#7fb6a4', '#f7e3b5', '#c98ba6'];
const floats = [];
// o: { icon, fish, sub, gold } for a small picture and a second line
function floatText(x, y, text, col = '#fff6df', o = {}) {
  // Stack messages that appear together so they stay readable.
  const near = floats.filter(f => f.t < 0.5 && Math.abs(f.x - x) < 120).length;
  floats.push({ x, y: y - near * 24 - (floats.some(f => f.fish && f.t < 2.2 && Math.abs(f.x - x) < 120) ? 74 : 0), text, col, t: 0, ...o });
}

// ---- Sky colours through the day
const SKY = [
  [0.00, '#10183c', '#2f3f72', '#24506e', '#0b1a33', '#293763', '#1e2c52', '#16233f', 1],
  [0.20, '#10183c', '#33406f', '#24506e', '#0b1a33', '#293763', '#1e2c52', '#16233f', 1],
  [0.27, '#7287b9', '#ffd3b4', '#79aaa8', '#1c4b5c', '#c9aab9', '#9492a4', '#5c7478', 0.22],
  [0.35, '#86c6de', '#f8f0d6', '#66bcb3', '#16505f', '#aed2c6', '#83b89d', '#52916f', 0],
  [0.66, '#86c6de', '#f8f0d6', '#66bcb3', '#16505f', '#aed2c6', '#83b89d', '#52916f', 0],
  [0.75, '#7a70ab', '#ffb581', '#7396a0', '#1d4059', '#cf979a', '#93708a', '#5a5372', 0.18],
  [0.83, '#1a2350', '#5c5a8c', '#2a5674', '#0c1d38', '#37406f', '#27315a', '#1a2745', 0.85],
  [0.88, '#10183c', '#2f3f72', '#24506e', '#0b1a33', '#293763', '#1e2c52', '#16233f', 1],
  [1.00, '#10183c', '#2f3f72', '#24506e', '#0b1a33', '#293763', '#1e2c52', '#16233f', 1],
];
const sky = { top: null, hor: null, wt: null, wd: null, hf: null, hm: null, tn: null, night: 0 };
function updateSky() {
  let i = 0;
  while (i < SKY.length - 2 && S.time > SKY[i + 1][0]) i++;
  const a = SKY[i], b = SKY[i + 1], t = clamp((S.time - a[0]) / (b[0] - a[0]), 0, 1);
  ['top', 'hor', 'wt', 'wd', 'hf', 'hm', 'tn'].forEach((k, j) => {
    sky[k] = mixArr(a[j + 1], b[j + 1], t);
    if (G.rain > 0) sky[k] = mixArr(sky[k], '#5d7280', G.rain * 0.32);
  });
  sky.night = lerp(a[8], b[8], t);
  seasonSky();
  // The sea is bluer than the river, and frosty water is pale
  const sea = smooth(18300, 19700, G.cam.x), cold = smooth(22700, 24000, G.cam.x) * smooth(26600, 25600, G.cam.x), day = 1 - sky.night * 0.85;
  if (sea > 0) { sky.wt = mixArr(mixArr(sky.wt, '#45a5cc', sea * 0.75 * day), '#a5dbe8', cold * 0.55 * day); sky.wd = mixArr(sky.wd, '#15487a', sea * 0.7 * day); sky.hor = mixArr(sky.hor, '#e9f3f7', cold * 0.5 * day); }
  poleSky(); warmSky(); dutchSky();
}

const DAY_LENGTH = 600; // seconds
function updateWorld(dt) {
  S.time += dt / DAY_LENGTH;
  if (S.time >= 1) { S.time -= 1; S.day++; }
  if (G.prevTime < 0.27 && S.time >= 0.27) bus.emit('dawn');
  G.prevTime = S.time;

  G.rainTimer -= dt;
  if (G.rainTimer < 0) { G.raining = !G.raining; G.rainTimer = G.raining ? rand(50, 80) : rand(200, 340); }
  G.rain = damp(G.rain, G.raining ? 1 : 0, 0.5, dt);
  updateSky();

  for (const n of nodes) {
    if (n.force > 0) n.force -= dt;
    if (n.t > 0) { n.t -= dt; if (n.t <= 0) n.pop = 0; }
    n.pop = Math.min(1, n.pop + dt * 1.5);
    if (n.type === 'wood') {
      n.x -= dt * 9; damCatch(n);
      if (n.x < (n.lo || (n.sea ? 18640 : 120))) n.x = n.hi || (n.sea ? 28100 : 17500);
      if (groundY(n.x) < 25) n.x -= dt * 400; // slips past the islands
      n.y = surfaceY(n.x) + 1;
    }
  }
  for (const f of fireflies) {
    if (f.t > 0) f.t -= dt;
    f.x = f.hx + Math.sin(G.t * 0.5 + f.ph) * 55 + Math.sin(G.t * 1.3 + f.ph * 2) * 14;
    f.y = f.hy + Math.sin(G.t * 0.8 + f.ph * 3) * 24;
  }
  for (const v of vents) {
    v.t -= dt;
    if (v.t < 0) { v.t = rand(1.2, 3.4); if (Math.abs(v.x - G.cam.x) < 1400) bubbles.push({ x: v.x + rand(-14, 14), y: groundY(v.x) - 4, r: rand(5, 13), ph: rand(TAU) }); }
  }
  for (let i = bubbles.length - 1; i >= 0; i--) {
    const b = bubbles[i];
    b.y -= (34 + b.r * 2.4) * dt; b.x += Math.sin(G.t * 2 + b.ph) * 12 * dt;
    if (underMount(b.x) && b.y < cavernCeil(b.x) + 4) bubbles.splice(i, 1); else if (b.y < surfaceY(b.x) + 3) { bubbles.splice(i, 1); part('ring', b.x, 0, 0, 0, 0.7, b.r * 1.6); }
  }

  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.life -= dt;
    if (p.life <= 0) { parts.splice(i, 1); continue; }
    p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.type === 'drop') { p.vy += 900 * dt; if (p.y > surfaceY(p.x) + 2 && p.vy > 0) p.life = 0; }
    else if (p.type === 'confetti') { p.vy += 190 * dt; p.vx *= 1 - dt; p.rot += dt * 5; }
    else if (p.type === 'bubble') { p.vy -= 60 * dt; p.vx *= 1 - 2 * dt; if (p.y < 4 && p.x > -380) p.life = 0; }
    else if (p.type === 'heart' || p.type === 'steam') { p.vx += Math.sin(G.t * 3 + p.rot) * 20 * dt; }
    else if (p.type === 'spark' || p.type === 'dust') { p.vx *= 1 - 2.5 * dt; p.vy *= 1 - 2.5 * dt; }
    else if (p.type === 'snow') { p.vx += Math.sin(G.t + p.rot) * 14 * dt; if (p.y > Math.min(surfaceY(p.x), groundY(p.x))) p.life = 0; }
    else if (p.type === 'petal') { p.vx += Math.sin(G.t * 1.6 + p.rot) * 26 * dt; p.rot += dt; if (p.y > Math.min(surfaceY(p.x), groundY(p.x))) p.life = 0; }
    else if (p.type === 'note') { p.vx += Math.sin(G.t * 4 + p.rot) * 30 * dt; }
  }
  for (let i = floats.length - 1; i >= 0; i--) { floats[i].t += dt; if (floats[i].t > (floats[i].fish ? 2.8 : 1.9)) floats.splice(i, 1); }

  updateBeyond(dt); updateSea(dt); updateDeep(dt); updateClouds(dt); updateDam(dt); updateSeasons(dt); updateVisits(dt); updateMarket(dt); updateGarden(dt); updateItems(dt); updatePole(dt); updateCats(dt); updateBirds(dt); updateDutch(dt); updateItaly(dt); updateIbiza(dt); updateIsle(dt); updatePirate(dt); updateCrackers(dt); updateHome2(dt);
  // Ambience near the falls
  if (Math.abs(8960 - G.cam.x) < 1100 && Math.random() < dt * 30) {
    part('spark', rand(8880, 9030), rand(-10, 6), rand(-90, 20), -rand(20, 130), rand(0.6, 1.3), rand(2, 6), '#ffffff');
  }
}
