'use strict';
// Neighbours have a life of their own: they sleep, visit each other, drop by Hubert's home and throw festivals.

const where = {}; // who is not at home right now: id -> { x, y, kind: 'trip' | 'guest' | 'fest' }

const onScreen = (x, y) => Math.abs(x - G.cam.x) < G.view.w / 2 + 130 && Math.abs(y - G.cam.y) < G.view.h / 2 + 170 && (x < -60 ? G.inside > 0.3 : G.inside < 0.7);
const wishes = []; // paper lanterns on their way up
const fest = { on: null, k: 0, boom: 1, here: false, music: 0 };

// ---- Festivals, once everybody in an area has been helped
const FESTS = [
  { id: 'river', name: 'River festival', place: 'the Lily Pond', x: 4030, a: 3902, b: 4158, who: ['hector', 'pip', 'mabel', 'tobias', 'bruno'], spots: { hector: 3922, pip: 3962, mabel: 4005, tobias: 4066, bruno: 4128 }, table: 4036,
    gift: () => { S.outfits.includes('lampion') || S.outfits.push('lampion'); S.outfit = 'lampion'; UI.showWear(6000); return 'A paper lantern to wear, made by everybody together.'; } },
  { id: 'blossom', name: 'Blossom festival', place: 'Blossom Bank', x: 10985, a: 10815, b: 11140, who: ['luma', 'hazel', 'millie', 'clement'], spots: { luma: 10880, hazel: 10975, millie: 11040, clement: 11100 }, table: 11008,
    gift: () => { give('crystal', 4); give('seed', 4); return 'Four crystals and four seeds, wrapped in petals.'; } },
  { id: 'sea', name: 'Festival of the sea', place: 'the Coral Reef', x: 22205, a: 22105, b: 22315, who: ['nori', 'ollie', 'percy', 'wilma'], spots: { nori: 22440, ollie: 22190, percy: 22262 }, table: 22226,
    gift: () => { give('pearl', 5); S.flags.recStatue = true; return 'Five pearls, and Percy’s plans for a stone otter.'; } },
];
const helped = id => (S.quests[id] || 0) >= Math.min(3, QUESTS[id].length);
const festTime = () => S.time > 0.72 || S.time < 0.2;
function festTonight() { // somebody new first; later each season starts with a festival
  const open = FESTS.filter(f => f.who.every(helped)), fresh = open.find(f => !S.fests.includes(f.id));
  if (fresh) return fresh;
  const day = S.time < 0.2 ? S.day - 1 : S.day, d = dayOfYear(day); return open.length && d % SEASON_DAYS === 0 ? open[Math.floor(d / SEASON_DAYS) % open.length] : null;
}
const isGuest = id => !!where[id] && where[id].kind === 'guest' && !atParty(id);
const atFest = id => where[id] && where[id].kind === 'fest';
const FEST_LINES = ['Is this not lovely? Look at all the lights!', 'I was going to stay for five minutes. That was two hours ago.', 'None of us would be here without you.', 'I danced! Did you see? Nobody is allowed to mention it.', 'Let a lantern go. And make a wish, quick.', 'Same time next season? Same time next season.'];
function letGo() {
  if (fest.cd > 0) return; fest.cd = 0.9; const f = fest.on; wishes.push({ x: f.table, y: groundY(f.table) - 56, vx: rand(-5, 9), ph: rand(TAU), t: 0, col: pick(['#ffd98a', '#ffc27a', '#ffb3a0', '#fff0b8']) });
  if (wishes.length > 40) wishes.shift(); sound.play('chime'); otter.joy = 2; bus.emit('wish');
}
function festNear() { if (!fest.on || !fest.here || otter.mode !== 'land') return null; const d = Math.abs(fest.on.table - otter.x); return d < 34 ? [d * 0.4, { key: 'wish', label: 'Let a lantern go', act: letGo }] : null; }

// ---- Where everybody is today
const TRIPS = {
  hector: [[3920, 'Mabel']], pip: [[2120, 'Hector'], [3945, 'Mabel']], bruno: [[4112, 'Mabel'], [2125, 'Hector']], hazel: [[15095, 'Millie']], millie: [[10900, 'Hazel'], [11060, 'Hazel']],
  percy: [[22262, 'Ollie']], nori: [[22440, 'Ollie']], edda: [[6905, 'Wolke']],
};
const GUESTS = ['hector', 'pip', 'bruno', 'hazel', 'millie', 'clement', 'percy', 'ollie', 'tobias'], GUEST_X = -545;
const tripLine = id => `I am visiting ${where[id].host} today. You should come by more often, too!`;
const asksYou = id => tracksOf(id).some(t => questOf(t)); // an open favour: then they stay at home, where you can find them
const hasNews = id => tracksOf(id).some(questReady);
function guestToday() {
  const list = GUESTS.filter(id => S.met[id] && !asksYou(id)); if (!list.length || hash(S.day * 7 + 3) > 0.8) return null;
  return list[Math.floor(hash(S.day * 13 + 5) * list.length)];
}
function planFor(id) {
  if (fest.on && fest.on.spots[id] !== undefined && !hasNews(id)) { const x = fest.on.spots[id]; return { x, y: id === 'luma' ? groundY(x) - 128 : Math.min(0, groundY(x)), kind: 'fest' }; }
  if (!S.met[id]) return null;
  if (S.time > 0.44 && S.time < 0.7 && guestToday() === id) return { x: GUEST_X, y: HUBERT.floor, kind: 'guest' };
  if (TRIPS[id] && S.time > 0.4 && S.time < 0.68 && !asksYou(id) && hash(S.day * 5 + FRIENDS[id].x) < 0.45) {
    const [x, host] = TRIPS[id][S.day % TRIPS[id].length]; return { x, host, y: id === 'edda' ? cloudTop(x) : Math.min(0, groundY(x)), kind: 'trip' };
  }
  return null;
}
const SMALL_HOURS = ['luma', 'edda', 'greta', 'wilma', 'rocco']; // these are awake at night anyway
const asleep = id => (S.time > 0.9 || S.time < 0.22) && !SMALL_HOURS.includes(id) && !where[id] && !G.party && G.talking !== id && Math.abs(friendPos(id).x - otter.x) > 70;
const GUEST_LINES = { hector: 'I stood outside for an hour. Then I remembered doors.', pip: 'I hopped ALL the way! Can I see EVERYTHING?', bruno: 'Only checking the ceiling. And the biscuits.', hazel: 'I wiped my feet. All of the spikes, too.', millie: 'It smells so nice in here. Like roots and fish.', clement: 'Came in sideways. Hope you do not mind.', percy: 'It is boiling in here! I love it. I will melt. It is fine.', ollie: 'I shook hands with your door. Firm grip.', tobias: 'I set off this morning. Yesterday morning.' };
function greetGuest(id) { // a little something for the host, once a day
  if (S.guestDay === S.day) return UI.talk(id, [GUEST_LINES[id], `What a ${COZY[cozyLevel()][1].toLowerCase()} you have made of this.`]);
  S.guestDay = S.day; const [r, n] = pick([['shell', 4], ['seed', 2], ['cherry', 3], ['flower', 3]]);
  UI.talk(id, ['Hello! I was just passing by.', GUEST_LINES[id], 'One does not visit with empty paws. Here!'], () => { give(r, n, otter.x, otter.y - 70); sound.play('task'); otter.joy = 2; burst('heart', GUEST_X, HUBERT.floor - 70, 6, 50, 1.6, 8, '#e88d8d'); bus.emit('guest'); saveGame(); });
}

function updateVisits(dt) {
  if (G.title) return; fest.cd = (fest.cd || 0) - dt;
  const tonight = fest.on ? fest.on : festTonight();
  if (!fest.on && festTime() && tonight) { fest.on = tonight; if (zoneAt(otter.x).id !== zoneAt(tonight.x).id) UI.toast(`Tonight: ${tonight.name}`, `Follow the lanterns to ${tonight.place}. Everybody is coming.`, 'heart'); UI.dirty = true; }
  if (fest.on && !festTime()) { fest.on = null; UI.dirty = true; }
  fest.k = damp(fest.k, fest.on ? 1 : 0, 0.9, dt); if (fest.on) fest.last = fest.on;
  // Friends only come and go while nobody is looking, except for guests, who use the front door
  for (const id in FRIENDS) {
    if (id === 'juni' || id === 'rocco') continue;
    const plan = planFor(id), now = where[id]; if (plan && now ? plan.x === now.x && plan.kind === now.kind : !plan && !now) { if (now && now.walk > 0) now.walk = Math.max(0, now.walk - dt / 2.6); continue; }
    if (G.talking === id || (UI.talkState && UI.talkState.id === id)) continue;
    const from = friendPos(id), to = plan || FRIENDS[id]; if (onScreen(from.x, from.y)) continue;
    const seen = onScreen(to.x, to.y); if (seen && (plan ? plan.kind === 'trip' : !asksYou(id))) continue;
    if (plan) { where[id] = plan; if (plan.kind === 'guest' && seen) { plan.walk = 1; splash(-320, 0.5); sound.play('peep'); setTimeout(() => UI.toast('Somebody is here', `${FRIENDS[id].name} has come to visit.`, 'home'), 700); } else if (seen) burst('confetti', to.x, to.y - 40, 16, 130, 1.5, 5, CONFETTI); } else { delete where[id]; if (seen) { burst('dust', to.x, to.y - 20, 8, 60, 0.9, 7, '#e9dfc4'); sound.play('peep'); } }
  }
  for (let i = wishes.length - 1; i >= 0; i--) { const q = wishes[i]; q.t += dt; q.y -= dt * lerp(16, 46, smooth(0, 4, q.t)); q.x += (q.vx + Math.sin(G.t * 0.7 + q.ph) * 9) * dt; if (q.t > 40) wishes.splice(i, 1); }
  const f = fest.on, d = f ? Math.abs(otter.x - f.x) : 1e9, was = fest.here; fest.here = !!f && d < 360 && otter.y > -700; sound.fest = f ? smooth(1700, 300, d) * smooth(-900, -200, otter.y) : 0;
  if (!f) return;
  if (fest.here && !was && fest.seen !== S.day) {
    fest.seen = S.day; UI.banner(f.name, 'Everybody came'); sound.play('level'); otter.joy = 3; bus.emit('festival');
    if (!S.fests.includes(f.id)) { S.fests.push(f.id); setTimeout(() => { UI.toast('For you, from all of us', f.gift(), 'heart'); sound.play('task'); UI.dirty = true; saveGame(); }, 4600); }
  }
  fest.boom -= dt;
  if (fest.boom < 0 && d < 1500) { fest.boom = rand(1.1, 3.2); const x = f.x + rand(-460, 460), y = -rand(330, 520), col = pick([['#ffd98a', '#fff3c4'], ['#f3a9bc', '#ffffff'], ['#9fe0d4', '#e8fffa'], ['#c3b2ff', '#f0eaff']]), soft = 1 - smooth(400, 1500, d); burst('spark', x, y, 46, 330, 1.9, 4.4, col); sound.hiss(0.7, 500, 0.16 * soft); sound.tone(320, 0.5, { slide: 0.4, vol: 0.05 * soft }); }
}

// ================================ Pictures
const LAMPCOLS = ['#ffd98a', '#f7a58a', '#9fd8c8', '#f3b6c8', '#ffe9b0'];
function paperLantern(c, x, y, s, col) { c.globalAlpha = 0.6; c.drawImage(glow(col), x - 30 * s, y - 30 * s, 60 * s, 60 * s); c.globalAlpha = 1; fillEll(c, x, y, 9 * s, 10.5 * s, col); fillEll(c, x, y, 4.4 * s, 10 * s, 'rgba(255,255,255,.35)'); c.fillStyle = '#7a4f33'; c.fillRect(x - 4 * s, y - 12 * s, 8 * s, 2.6 * s); c.fillRect(x - 4 * s, y + 9.4 * s, 8 * s, 2.4 * s); }
function drawFestival(c, L, R) {
  for (const q of wishes) if (q.x > L - 60 && q.x < R + 60) { const a = smooth(40, 30, q.t); c.globalAlpha = a; c.drawImage(glow(q.col), q.x - 46, q.y - 46, 92, 92); c.globalAlpha = a; c.fillStyle = q.col; c.beginPath(); c.moveTo(q.x - 9, q.y + 11); c.bezierCurveTo(q.x - 17, q.y - 8, q.x - 10, q.y - 18, q.x, q.y - 18); c.bezierCurveTo(q.x + 10, q.y - 18, q.x + 17, q.y - 8, q.x + 9, q.y + 11); c.fill(); fillEll(c, q.x, q.y + 8, 4, 4, '#fff8dc'); c.globalAlpha = 1; }
  const f = fest.on || fest.last; if (!f || fest.k < 0.02 || R < f.x - 1200 || L > f.x + 1200) return;
  c.globalAlpha = fest.k; c.lineCap = 'round'; const poles = [f.a, f.x, f.b], top = x => groundY(x) - 176;
  for (const x of poles) { line(c, x, groundY(x) + 4, x, top(x), mix('#8a5f3f', '#2c3048', 0.3), 5); fillEll(c, x, top(x), 5, 5, '#f2b84b'); }
  for (let i = 0; i < 2; i++) { const [a, b] = [poles[i], poles[i + 1]], ya = top(a), yb = top(b), n = Math.round((b - a) / 24), at = u => [lerp(a, b, u), lerp(ya, yb, u) + Math.sin(u * Math.PI) * 34]; c.strokeStyle = '#e8d9b8'; c.lineWidth = 1.6; c.beginPath(); for (let k = 0; k <= 12; k++) c.lineTo(...at(k / 12)); c.stroke(); for (let k = 1; k < n; k++) { const [x, y] = at(k / n); if (k % 2) paperLantern(c, x, y + 14 + Math.sin(G.t * 1.6 + k) * 1.4, 1, LAMPCOLS[(k >> 1) % 5]); else { c.fillStyle = CONFETTI[k % 5]; c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x + 6, y); c.lineTo(x + Math.sin(G.t * 2 + k) * 2, y + 13); c.fill(); } c.globalAlpha = fest.k; } }
  { const x = f.table, y = groundY(x) + 2; rrect(c, x - 20, y - 26, 40, 5, 2); c.fillStyle = '#a5764e'; c.fill(); line(c, x - 15, y - 22, x - 17, y, '#7c5535', 4); line(c, x + 15, y - 22, x + 17, y, '#7c5535', 4); for (const dx of [-11, 0, 11]) paperLantern(c, x + dx, y - 37, 0.8, LAMPCOLS[(dx + 11) / 11]); }
  c.globalAlpha = fest.k; for (let i = 0; i < 34; i++) { const x = f.x - 1000 + ((hash(i + 4) * 2000 + G.t * (5 + hash(i) * 5) * -1) % 2000 + 2000) % 2000; if (groundY(x) < 34 || x < L - 40 || x > R + 40) continue; const y = surfaceY(x); c.globalAlpha = fest.k * smooth(f.x - 1000, f.x - 900, x) * smooth(f.x + 1000, f.x + 900, x); const g = c.globalAlpha; fillEll(c, x, y + 1, 13, 3.4, '#8a5f3f'); paperLantern(c, x, y - 10, 0.82, LAMPCOLS[i % 5]); c.globalAlpha = g * 0.35; fillEll(c, x, y + 15, 8, 12, LAMPCOLS[i % 5]); } c.globalAlpha = 1;
}
function festLights(lights, L, R) {
  for (const q of wishes) if (q.x > L - 90 && q.x < R + 90) lights.push([q.x, q.y, 80, 0.7, q.col, 0.4 * smooth(40, 30, q.t)]);
  const f = fest.on || fest.last; if (!f || fest.k < 0.05 || R < f.x - 1200 || L > f.x + 1200) return;
  for (const x of [f.a + 50, f.x - 10, f.b - 50]) lights.push([x, groundY(x) - 110, 190, 0.85 * fest.k, '#ffd98a', 0.16 * fest.k * Math.max(0.2, sky.night)]);
  for (let i = -4; i < 5; i++) { const x = f.x + i * 210; if (groundY(x) > 34) lights.push([x, -8, 140, 0.6 * fest.k, '#ffcf8a', 0.12 * fest.k * Math.max(0.2, sky.night)]); }
}
