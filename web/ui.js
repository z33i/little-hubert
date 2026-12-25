'use strict';
// Interface on top of the river: HUD, conversations, build list, journal, menu.

const $ = s => document.querySelector(s);
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };

const picCache = {};
function pic(key, w, h, draw) {
  if (picCache[key]) return picCache[key];
  const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2;
  const x = c.getContext('2d'); x.scale(2, 2); draw(x); return (picCache[key] = c.toDataURL());
}
const ic = (name, cls = 'ic') => `<img class="${cls}" alt="" src="${pic('i-' + name, 36, 36, c => icon[name](c, 18, 18, 1))}">`;
const fishPic = (id, known) => pic(`f-${id}-${known}`, 150, 62, c => {
  c.translate(75, 31); const s = SPECIES[id].horse ? 1.25 : SPECIES[id].ray ? 1.1 : SPECIES[id].round ? 1.3 : Math.min(1.9, 118 / SPECIES[id].len); drawFish(c, id, s, 0.6, false);
  if (!known) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#dcc79c'; c.fillRect(0, 0, 400, 200); }
});
const stonePic = id => pic('s-' + id, 44, 44, c => drawStone(c, id, 22, 22, 2));
const wearPic = id => pic('w-' + id, 64, 64, c => { c.translate(28, 44); c.scale(1.2, 1.2); const on = squirt.on; squirt.on = false; drawHead(c, 0.5, false); if (id === 'scarf') { line(c, -9, 11.5, 8, 12.5, '#c9503f', 6); line(c, -7, 12, -11, 18, '#b54434', 5); } drawHat(c, id); squirt.on = on; });
const giverOf = id => (id === 'none' ? 'and nothing else' : id === 'captain' ? 'from the housewarming' : id === 'lampion' ? 'from the river festival' : `from ${FRIENDS[GIVER[id]].name}`);
const PERKS = { fins: ['perla', 'Merotter strokes: you swim faster under water'], quiet: ['hector', 'Quiet paws: fish notice you later'], hop: ['pip', 'Frog legs: you leap higher'], slide: ['bruno', 'The slide at Beaver Bend'], paddle: ['bruno', 'Beaver tail: you swim faster'], balloon: ['bruno', 'Hot air balloon: it waits at the dock on Beaver Bend'], glide: ['wolke', 'Dandelion umbrella: hold ↑ while you fall'], cheeks: ['hazel', 'Big cheeks: you squirt further'], steady: ['nori', 'Soft paws: more time to catch your stone'], scuba: ['ollie', 'Diving gear: ten minutes under water'] };
const BOX = { bed: [0, -18, 130], hearth: [0, -70, 190], shelf: [0, -155, 90], rug: [0, 0, 140], lantern: [0, -190, 170], painting: [0, -145, 74], chair: [0, -42, 104], lights: [10, -220, 240], window: [0, -150, 108], bath: [0, -24, 136], chimes: [0, -222, 96], bowl: [0, -50, 116], musicbox: [0, -44, 100], skylight: [0, -222, 130], garden: [0, -40, 126], dig1: [0, -44, 110], dig2: [0, -44, 110], dig3: [0, -44, 110], crystals: [0, -198, 106], fountain: [0, -48, 130], cherrytree: [0, -88, 186], oven: [0, -68, 150], pictures: [0, -168, 156], tank: [0, -46, 108], nest: [0, -14, 98], globe: [0, -42, 92], clock: [0, -80, 168], scope: [0, -50, 100] };
const buildPic = b => pic('b-' + b.id, 76, 76, c => { const [x, y, sz] = BOX[b.id], k = 76 / sz; c.scale(k, k); c.translate(sz / 2 - x, sz / 2 - y); b.draw(c, 1, 0, true); });

const costHtml = cost => `<div class="cost">${Object.entries(cost).map(([r, n]) => `<span class="${haveRes(r) >= n ? 'ok' : 'no'}" title="${RES[r].many}">${ic(r, '')}${Math.min(haveRes(r), n)}/${n}</span>`).join('')}</div>`;

const UI = {
  dirty: true, open: null, talkState: null, promptKey: '', hintKey: '',

  toast(title, text, iconName = 'heart') {
    const [kind, what] = iconName.split(':'), img = kind === 'fish' && what ? `<img alt="" class="wide" src="${fishPic(what, true)}">` : kind === 'stone' ? `<img alt="" src="${stonePic(what)}">` : ic(iconName, '');
    const t = el(`<div class="toast">${img}<div><b>${title}</b><small>${text}</small></div></div>`);
    $('#toasts').append(t);
    while ($('#toasts').children.length > 3) $('#toasts').firstElementChild.remove();
    setTimeout(() => t.classList.add('out'), 4600); setTimeout(() => t.remove(), 5100);
  },
  banner(h, p) {
    const b = $('#banner'); b.querySelector('h2').textContent = h; b.querySelector('p').textContent = p || '';
    b.classList.add('on'); clearTimeout(this.bt); this.bt = setTimeout(() => b.classList.remove('on'), 3400);
  },
  fade(on) { $('#fade').classList.toggle('on', on); },

  // ---- Conversation
  talk(id, lines, after) {
    this.talkState = { id, lines: lines.map(tr), i: 0, after }; G.locked = true; G.talking = id; // German is swapped in here, before the letters type out
    $('#talk .who').textContent = FRIENDS[id].kind === FRIENDS[id].name ? FRIENDS[id].name : trWho(FRIENDS[id].name, FRIENDS[id].kind); $('#talk').hidden = false; this.sayLine();
  },
  sayLine() {
    const s = this.talkState; s.shown = 0; $('#talk .line').textContent = ''; sound.play('talk', FRIENDS[s.id].pitch);
  },
  nextLine() {
    const s = this.talkState; if (!s) return;
    if (s.shown < s.lines[s.i].length) { s.shown = s.lines[s.i].length; $('#talk .line').textContent = s.lines[s.i]; G.talking = null; return; }
    if (++s.i < s.lines.length) { G.talking = s.id; return this.sayLine(); }
    this.talkState = null; G.talking = null; G.locked = false; $('#talk').hidden = true; if (s.after) s.after();
  },

  // ---- Panels
  show(name) {
    if (this.talkState || (G.locked && !this.open)) return;
    if (this.open === name) return this.hide();
    this.open = name; G.paused = true; input.x = input.y = 0; keys.clear();
    if (name === 'build') S.flags.sawBuild = true;
    this.paint(); $('#panel').hidden = false; $('#panel .sheet').scrollTop = 0; sound.play('ui');
  },
  hide() { this.open = null; G.paused = false; $('#panel').hidden = true; sound.play('ui'); saveGame(); },
  paint() {
    const s = $('#panel .sheet'), close = `<button class="close" data-close><kbd>Esc</kbd> Close</button>`; s.className = 'sheet' + (this.open === 'menu' ? ' menu' : '');
    if (UI_PANELS[this.open]) {
      const p = UI_PANELS[this.open](); s.className = 'sheet ' + p.cls; s.innerHTML = `<header><h2>${p.head[0]}</h2><p>${p.head[1]}</p>${close}</header>${p.body}`;
    } else if (this.open === 'build') {
      const lv = cozyLevel(), next = COZY[lv + 1], cz = coziness(), home = otter.x < -60;
      const rows = BUILDS.map(b => {
        const done = isBuilt(b.id), room = b.room >= S.rooms, lock = room || !needMet(b);
        const foot = done ? `<span class="built">Built</span>` : room ? `<span class="built">Needs ${['', 'the parlour', 'the moon room', 'the spring room'][b.room]} first</span>` : !needMet(b) ? `<span class="built">${b.needText}</span>` : `${costHtml(b.cost)}${home ? `<button class="go" data-build="${b.id}" ${canAfford(b.cost) ? '' : 'disabled'}>Build</button>` : ''}`;
        return `<div class="bitem ${lock ? 'locked' : ''}"><img alt="" src="${buildPic(b)}"><div><b>${b.name}</b><p>${b.text}</p><div class="foot">${foot}</div></div></div>`;
      }).join('');
      s.innerHTML = `<header><h2>${COZY[lv][1]}</h2><p>${home ? 'Pick something to build.' : 'Swim home to build. Here is what you need.'}</p>${close}</header>
        <div class="meter"><i style="width:${next ? (cz - COZY[lv][0]) / (next[0] - COZY[lv][0]) * 100 : 100}%"></i></div>
        ${next ? `<p>${next[0] - cz} more cosiness until “${next[1]}”.</p>` : '<p>It cannot get any cosier. Host a housewarming at the hearth!</p>'}<div class="builds" style="margin-top:14px">${rows}</div>`;
    } else if (this.open === 'journal') {
      const known = FISH_IDS.filter(id => S.fish[id]).length;
      s.innerHTML = `<header><h2>Otter’s journal</h2><p>Day ${S.day}. ${S.stats.tasks} little thing${S.stats.tasks === 1 ? '' : 's'} done, ${S.stats.favours} favour${S.stats.favours === 1 ? '' : 's'} for friends.</p>${close}</header>
        <p class="note">It is ${SEASONS[seasonNow()].name.toLowerCase()}. ${SEASONS[(seasonNow() + 1) % 4].name} comes in ${SEASON_DAYS - dayOfYear(S.day) % SEASON_DAYS} day${SEASON_DAYS - dayOfYear(S.day) % SEASON_DAYS === 1 ? '' : 's'}.</p><div class="chips"><button data-show="album">Photo album (${S.photos.length})</button><button data-show="craft">Workshop</button>${tinOpen() ? '<button data-show="crackers">Cracker tin</button>' : ''}${S.treasure ? '<button data-show="letter">Treasure map</button>' : ''}</div>
        <h3>Presents to wear</h3><p class="note">Press C any time to put on the next one.</p><div class="gifts">${S.outfits.map(o => `<button data-outfit="${o}" aria-pressed="${S.outfit === o}"><img alt="" src="${wearPic(o)}"><b>${OUTFITS[o]}</b><small>${giverOf(o)}</small></button>`).join('')}</div>
        <h3>Favourite stone, ${S.stones.length} of ${Object.keys(STONES).length} found</h3><p class="note">Press R to play with it. Your best: ${S.stats.juggle || 0} in a row.</p><div class="gifts">${Object.keys(STONES).map(id => (S.stones.includes(id) ? `<button data-stone="${id}" aria-pressed="${S.stone === id}"><img alt="" src="${stonePic(id)}"><b>${STONES[id].name}</b><small>${STONES[id].note}</small></button>` : `<span><i>?</i><b>Not found yet</b><small>${STONES[id].where}</small></span>`)).join('')}</div>
        ${Object.keys(PERKS).some(k => S.perks[k]) ? `<h3>What your friends taught you</h3><p class="note">${Object.keys(PERKS).filter(k => S.perks[k]).map(k => `${PERKS[k][1]} (${FRIENDS[PERKS[k][0]].name})`).join('. ')}.</p>` : ''}
        <h3>Fish, ${known} of ${FISH_IDS.length} kinds</h3><div class="fishes">${FISH_IDS.map(id => { const f = S.fish[id], k = SPECIES[id]; return `<div><img alt="" src="${fishPic(id, !!f)}"><b>${f ? k.name : 'Not met yet'}</b><small>${f ? `${k.note}<br>Caught ${f.total}, biggest ${f.best} cm, ${f.have} in your bag` : k.where}</small></div>`; }).join('')}</div>
        <h3>Neighbours</h3><div class="friends">${Object.keys(FRIENDS).filter(id => id !== 'juni' || juniHere()).map(id => { const f = FRIENDS[id]; if (id === 'rocco') return `<div><b>${S.met.rocco ? 'Rocco' : 'Somebody'}</b><small>${S.met.rocco ? 'Raccoon' : 'A market boat'}, moored at ${placeOf(f).name} until it moves on.</small></div>`; const n = tracksOf(id).reduce((a, t) => a + (S.quests[t] || 0), 0), all = tracksOf(id).reduce((a, t) => a + QUESTS[t].length, 0), m = S.met[id]; return `<div><b>${m ? f.name : 'Somebody'}</b><small>${m ? `${f.kind} at ${placeOf(f).name}. ${n >= all ? 'A dear friend.' : `${n} of ${all} favours done.`}` : `Lives at ${placeOf(f).name}.`}</small></div>`; }).join('')}</div>`;
    } else {
      s.innerHTML = `<header><h2>Menu</h2><p></p>${close}</header>
        <label>Music<input type="range" min="0" max="1" step="0.05" value="${S.opt.music}" data-opt="music"></label>
        <label>Sounds<input type="range" min="0" max="1" step="0.05" value="${S.opt.sfx}" data-opt="sfx"></label>
        <label>Come up for air<input type="checkbox" ${S.opt.breath ? 'checked' : ''} data-opt="breath"></label>
        <label>Save power (30 pictures a second)<input type="checkbox" ${S.opt.saver ? 'checked' : ''} data-opt="saver"></label>
        <div class="langrow"><span>Language</span><span class="chips" data-notr><button data-lang="en" aria-pressed="${LANG === 'en'}">English</button><button data-lang="de" aria-pressed="${LANG === 'de'}">Deutsch</button></span></div>
        <h3>How to play</h3><div class="keys"><span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or arrows</span><span>Swim and walk. Holding the mouse button works too.</span><span><kbd>Space</kbd></span><span>Pounce under water, leap at the surface, jump on land</span><span><kbd>F</kbd></span><span>Squirt water, aim with the arrows. Or hold the right mouse button.</span><span><kbd>R</kbd></span><span>Play with your favourite stone. Press again just before it lands.</span><span><kbd>C</kbd></span><span>Put on the next present</span><span><kbd>T</kbd></span><span>Workshop: make things and place them in the river</span><span><kbd>X</kbd></span><span>Take something you placed back</span><span><kbd>N</kbd></span><span>Your rice crackers. Press it again to eat the marked one.</span><span><kbd>P</kbd></span><span>Take a picture</span><span><kbd>G</kbd></span><span>End a party at home</span><span><kbd>E</kbd></span><span>Talk, build, use things</span><span><kbd>B</kbd><kbd>J</kbd></span><span>Build list and journal</span><span><kbd>H</kbd></span><span>Follow the current straight home</span><span>Map</span><span>Click a place you know to drift there</span><span><kbd>M</kbd></span><span>Sound on or off</span></div>
        <h3>Your river</h3><p>The game saves by itself.</p><div class="chips" style="margin-top:10px"><button data-reset>${this.sure ? 'Really delete this river and start over?' : 'Start a new river'}</button></div>`;
    }
  },

  // ---- HUD
  paintHud() {
    const tasks = S.tasks.map(t => { const k = TASK[t.id]; return `<li class="${t.done ? 'done' : ''}" style="--p:${t.p / k.n * 100}"><i></i><span>${k.text}</span>${t.done ? `<b>+${k.r}</b>${ic('shell', '')}` : k.n > 1 ? `<b>${Math.floor(t.p)}/${k.n}</b>` : ''}</li>`; }).join('');
    const fav = Object.keys(S.active).filter(questOf).map(id => { const [p, n] = questProgress(id); return `<li class="fav ${questReady(id) ? 'done' : ''}" style="--p:${p / n * 100}"><i></i><span>${questReady(id) ? `Visit ${FRIENDS[hostOf(id)].name}` : questOf(id).title}</span>${n > 1 && !questReady(id) ? `<b>${p}/${n}</b>` : ''}</li>`; }).join('');
    const html = `<h3>Little things</h3><ul>${tasks}</ul>${fav ? `<h3>Favours</h3><ul>${fav}</ul>` : ''}`;
    if (html !== this.taskHtml) { // speak up when something changes, then fade into the background
      this.taskHtml = html; const box = $('#tasks'); box.innerHTML = html; box.querySelectorAll('li img').forEach(i => { i.style.width = i.style.height = '18px'; }); box.classList.remove('calm'); clearTimeout(this.calm); this.calm = setTimeout(() => box.classList.add('calm'), 9000);
    }
    $('#bag').innerHTML = Object.keys(RES).filter(r => haveRes(r) > 0).map(r => `<span title="${RES[r].many}">${ic(r)}${haveRes(r)}</span>`).join('') + `<span class="day">${SEASONS[seasonNow()].name}, day ${S.day}</span>`;
  },
  updateHud() {
    if (this.dirty) { this.dirty = false; this.paintHud(); }
    const n = G.near, key = n ? n.key + JSON.stringify(S.inv) + fishTotal() : '';
    if (key !== this.promptKey) {
      this.promptKey = key; const p = $('#prompt'); p.hidden = !n;
      if (n) p.innerHTML = `<kbd>${n.kbd || 'E'}</kbd><span>${n.label}</span>${n.cost ? costHtml(n.cost) : ''}`;
    }
    let h = ''; if (S.hint < HINTS.length) { const k = HINTS[S.hint]; if (k.done()) S.hint++; else if ((!k.when || k.when()) && !atPole()) h = k.text; }
    const now = performance.now(), gone = Math.min(0.1, (now - (this.hintAt || now)) / 1000); this.hintAt = now; S.seen = S.seen || {};
    if (!h && !this.open) for (const k of MORE_HINTS) { if ((S.seen[k.id] || 0) > 22 || k.done() || (k.when && !k.when())) continue; h = k.text; if (!G.locked && !this.talkState) S.seen[k.id] = (S.seen[k.id] || 0) + gone; break; }
    if (this.talkState || G.locked || !$('#wear').hidden) h = '';
    if (h !== this.hintKey) { this.hintKey = h; const e = $('#hint'); e.style.opacity = h ? 1 : 0; if (h) e.textContent = h; }
    $('#endparty').hidden = !G.party || G.locked || !!this.talkState;
    $('#strip').style.visibility = $('#tools').style.visibility = this.talkState ? 'hidden' : '';
    $('#hud').classList.toggle('bright', otter.y < -1100 && sky.night < 0.5);
    this.drawMap();
  },
  // The row of presents above the map
  wear(step) {
    if (S.outfits.length < 2) return this.toast('No presents yet', 'Do a favour for a neighbour and you will get one.', 'heart');
    const n = S.outfits.length; S.outfit = S.outfits[(S.outfits.indexOf(S.outfit) + step + n) % n]; S.flags.wore = true; otter.joy = 0.8; sound.play('pickup', 1.1); this.showWear();
  },
  showWear(ms = 3200) {
    const w = $('#wear'); w.hidden = false; w.innerHTML = `<div>${S.outfits.map(o => `<button data-put="${o}" aria-pressed="${S.outfit === o}" title="${OUTFITS[o]}"><img alt="" src="${wearPic(o)}"></button>`).join('')}</div><p><b>${OUTFITS[S.outfit]}</b> ${giverOf(S.outfit)}</p>`;
    clearTimeout(this.wearT); this.wearT = setTimeout(() => { w.hidden = true; }, ms);
  },
  mapAt: 0, mapY: 99, cloudX: 0, poleX: 56, catX: 0, birdX: 0,
  mapZone(px) { const W = $('#map').clientWidth; if (S.zones.clouds && this.mapY < 14 && Math.abs(px - this.cloudX) < 16) return CLOUDZ; if (S.zones.pole && this.mapY < 14 && Math.abs(px - this.poleX) < 16) return POLEZ; if (S.zones.cats && this.mapY < 14 && Math.abs(px - this.catX) < 16) return CATZ; if (S.zones.birds && this.mapY < 14 && Math.abs(px - this.birdX) < 16) return BIRDZ; return px < 25 ? { id: 'hubert' } : zoneAt(clamp((px - 26) / (W - 48), 0, 0.9999) * G.mapEnd); },
  drawMap() {
    const cvm = $('#map'), W = cvm.clientWidth, H = 34, d = 2; if (!W) return;
    if (cvm.width !== W * d) { cvm.width = W * d; cvm.height = H * d; }
    const c = cvm.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H);
    // The map only shows what you have reached: river, far river, sea, deep sea
    const want = S.zones.portodolce ? WORLD_R : S.zones.northsea ? AMSEND : S.zones.strait ? 55300 : S.zones.trench ? CAVERN.b : S.zones.kelp ? 28950 : S.zones.grotto ? 18620 : 9060; G.mapEnd = G.mapEnd ? lerp(G.mapEnd, want, 0.04) : want;
    const X = x => 26 + clamp(x, 0, G.mapEnd) / G.mapEnd * (W - 48);
    c.lineCap = 'round'; line(c, 24, 20, W - 14, 20, 'rgba(255,248,230,.5)', 14); line(c, 26, 20, W - 16, 20, '#5ea9a4', 10); if (G.mapEnd > 18700) line(c, X(18700), 20, W - 16, 20, '#4a93bd', 10); if (G.mapEnd > 29000) line(c, X(29000), 20, W - 16, 20, '#4a4a96', 10); if (G.mapEnd > WARM) { line(c, X(WARM), 20, W - 16, 20, '#3fc4c0', 10); line(c, X(46450), 19, X(49200), 19, '#f0d9a0', 6); line(c, X(52850), 19, X(53750), 19, '#f0d9a0', 6); } if (G.mapEnd > 55400) { line(c, X(55300), 20, W - 16, 20, '#6f9aa0', 10); line(c, X(57800), 19, X(58400), 19, '#8fc06a', 6); line(c, X(60380), 19, X(62700), 19, '#8fc06a', 6); line(c, X(64630), 19, W - 16, 19, '#b5654a', 6); }
    c.strokeStyle = '#8acac0'; c.lineWidth = 1.6; c.beginPath(); for (let x = 28; x < W - 18; x += 3) c.lineTo(x, 20 + Math.sin(x * 0.2 + G.t) * 1.5); c.stroke();
    for (const z of ZONES) if (z.a > 0 && z.a < G.mapEnd) line(c, X(z.a), 16, X(z.a), 24, 'rgba(255,246,223,.75)', 1.4);
    if (this.mapAt) { const z = this.mapZone(this.mapAt), known = z && (z.id === 'hubert' || S.zones[z.id]); cvm.style.cursor = known ? 'pointer' : 'default'; if (z && z.id !== 'hubert' && z !== CLOUDZ && z !== POLEZ && z !== CATZ && z !== BIRDZ) { c.globalAlpha = known ? 0.35 : 0.15; line(c, X(z.a) + 5, 20, X(Math.min(z.b, G.mapEnd)) - 5, 20, '#fff6df', 9); c.globalAlpha = 1; } }
    icon.home(c, 15, 18, 0.72);
    this.birdX = X(16600); this.catX = Math.min(X(12500), this.birdX - 20); this.cloudX = Math.min(X(8350), this.catX - 20); // the sky places keep apart while the map is still short
    if (S.zones.clouds) { const on = this.mapAt && this.mapZone(this.mapAt) === CLOUDZ; drawPuff(c, this.cloudX - 2, 8, on ? 0.2 : 0.17, '#ffffff', '#b9cbe8'); if (questReady('wolke') || questReady('edda')) icon.heart(c, this.cloudX + 17, 6, 0.36); }
    if (S.zones.pole) { const x = this.poleX, on = this.mapAt && this.mapZone(this.mapAt) === POLEZ; drawFir(c, x, 16, on ? 18 : 15, 1, '#3f8f6f'); fillEll(c, x, 0.5, 1.8, 1.8, '#ffe08a'); if (['santa', 'rudolph', 'nutmeg', 'tinsel', 'jingles'].some(questReady)) icon.heart(c, x + 11, 6, 0.36); }
    if (S.zones.cats) { drawMapCat(c, this.catX, this.mapAt && this.mapZone(this.mapAt) === CATZ); if (['bambi', 'nemo', 'purrcival', 'saffron'].some(questReady)) icon.heart(c, this.catX + 11, 6, 0.36); }
    if (S.zones.birds) { drawMapHen(c, this.birdX, this.mapAt && this.mapZone(this.mapAt) === BIRDZ); if (BIRDIDS.some(questReady)) icon.heart(c, this.birdX + 11, 6, 0.36); }
    if (giftsOut()) for (const q of GIFTS) if (!S.gifts.includes(q.i) && q.x < G.mapEnd) drawGiftBox(c, X(q.x), 25, 0.36, q.col);
    if (fest.on) { const x = X(fest.on.x); c.globalAlpha = 0.8; c.drawImage(glow('#ffd98a'), x - 15, 5, 30, 30); c.globalAlpha = 1; paperLantern(c, x, 5, 0.42, '#ffb98a'); }
    for (const id in FRIENDS) { if (FRIENDS[id].sky || (id === 'juni' && (!juniHere() || along()))) continue; const fx = friendPos(id).x; if (fx < 0 || fx > G.mapEnd || !(S.met[id] || S.zones[zoneAt(fx).id])) continue; const x = X(fx); if (id === 'rocco') { icon.shell(c, x, 20, 0.5); continue; } fillEll(c, x, 20, 5.2, 5.2, '#fff6df'); fillEll(c, x, 20, 3.9, 3.9, FRIENDS[id].col); if (tracksOf(id).some(questReady)) icon.heart(c, x, 6, 0.4); }
    if (logging()) for (const l of LOGS) if (!S.logs.includes(l.i)) line(c, X(l.x) - 2.5, 20, X(l.x) + 2.5, 20, '#8a5f3f', 5);
    { const q = treasure(); if (q && q.x < G.mapEnd) { const x = X(q.x); line(c, x - 4, 16, x + 4, 24, '#c23b2e', 2.8); line(c, x + 4, 16, x - 4, 24, '#c23b2e', 2.8); } }
    for (const k of ducklings) if (k.state === 'lost' && S.met.mabel) { fillEll(c, X(k.x), 20, 3.4, 3.4, '#f6d76c'); }
    $('#place').textContent = this.mapAt ? (z => (!z ? '' : z.id === 'hubert' ? 'Drift home' : S.zones[z.id] ? `Drift to ${z.name}` : 'Not found yet'))(this.mapZone(this.mapAt)) : '';
    const ox = atPole() ? this.poleX : atCats() ? this.catX : atBirds() ? this.birdX : otter.x < 0 ? 15 : (inHome2() ? X(HOME2.x) : X(otter.x)), oy = otter.x < 0 ? 18 : lerp(20, 8, smooth(-300, -1600, inHome2() ? 3000 : otter.y)); fillEll(c, ox, oy, 6.6, 6.6, '#fff6df'); fillEll(c, ox, oy, 5, 5, FUR.body); fillEll(c, ox + 1.4 * otter.face, oy + 1, 2.4, 2, FUR.belly);
  },
};

// ---- What can E do right now?
function findNear() {
  if (spy.on) return { key: 'spy', label: 'Put the telescope away', act: endSpy };
  if (UI.talkState || G.locked) return null;
  if (ship.on) return shipNear();
  if (flying()) return restY(B.x, B.y) - B.y < 170 && !overRock(B.x) ? { key: 'hop', label: 'Hop out', act: leaveBalloon } : null;
  let best = null, bd = 1e9;
  for (const n of [itemNear(), poleNear(), catNear(), birdNear(), dutchNear(), isleNear(), pirateNear(), crackNear(), home2Near(), juniNear(), juniDenNear(), italyNear(), ibizaNear(), gardenNear(), digNear(), festNear(), snowNear()]) if (n && n[0] < bd) { bd = n[0]; best = n[1]; }
  for (const id in FRIENDS) { if (id === 'juni') continue; const p = friendPos(id), d = hypot(p.x - otter.x, (p.y - otter.y) * 0.7), e = isGuest(id) ? d * 0.2 : d; if (d < FRIENDS[id].r && e < bd) { bd = e; best = { key: 't' + id, label: id === 'rocco' && S.met.rocco ? 'Trade with Rocco' : S.met[id] ? `Talk to ${FRIENDS[id].name}` : 'Say hello', act: () => talkTo(id) }; } }
  { const d = damNear(); if (d && d[0] < bd) { bd = d[0]; best = d[1]; } }
  if (S.perks.balloon && B.k >= 1) { const d = hypot(B.x - otter.x, (B.y - otter.y) * 0.8); if (d < 118 && d < bd) { bd = d; best = { key: 'balloon', label: 'Climb into the balloon', act: boardBalloon }; } }
  if (otter.x < HUBERT.poolL && otter.mode === 'land') for (const b of BUILDS) {
    const d = Math.abs(b.x - otter.x); if (d > 46 || d >= bd) continue;
    if (available(b)) { bd = d; best = needMet(b) ? { key: 'b' + b.id, build: b, label: canAfford(b.cost) ? (b.dig ? b.name : `Build ${b.id === 'nest' ? b.name : b.name.toLowerCase()}`) : b.name, cost: b.cost, act: () => build(b) } : { key: 'n' + b.id, build: b, label: b.needText, act: () => sound.play('no') }; } else if (isBuilt(b.id) && b.use) {
      bd = d; const label = b.id === 'hearth' && partyReady() && !G.party ? 'Host a housewarming' : b.use.label(); best = { key: 'u' + b.id + label, label, act: () => (b.id === 'hearth' && partyReady() && !G.party ? startParty() : b.use.fn(b)) };
    }
  }
  return best;
}

$('#panel').addEventListener('click', e => {
  const t = e.target.closest('button'); if (e.target.id === 'panel' || (t && t.hasAttribute('data-close'))) return UI.hide();
  if (!t) return; const d = t.dataset;
  if (d.show) { UI.open = d.show; UI.paint(); $('#panel .sheet').scrollTop = 0; return sound.play('ui'); }
  if (d.place) { UI.hide(); return startPlacing(d.place); }
  if (d.lang) { S.opt.lang = d.lang; setLang(d.lang); keepScroll(); return sound.play('ui'); }
  for (const [k, fn] of [['sell', v => sellTo(v)], ['sellall', v => sellTo(v, true)], ['buy', buyFrom], ['craft', craft], ['eat', eatCracker], ['treat', treatFriend], ['toast', startToast], ['hang', v => hangPhoto(+v)], ['drop', v => dropPhoto(+v)], ['tankin', tankIn], ['tankout', v => tankOut(+v)]]) if (d[k] !== undefined) { fn(d[k]); return keepScroll(); }
  if (t.dataset.build) { UI.hide(); build(BUILD[t.dataset.build]); } else if (t.dataset.outfit) { S.outfit = t.dataset.outfit; S.flags.wore = true; sound.play('pickup'); keepScroll(); } else if (t.dataset.stone) { S.stone = t.dataset.stone; sound.play('toc'); keepScroll(); } else if (t.hasAttribute('data-reset')) { if (!UI.sure) { UI.sure = true; UI.paint(); } else { UI.sure = false; UI.hide(); newRiver(); } }
});
function keepScroll() { const s = $('#panel .sheet'), y = s.scrollTop; UI.paint(); s.scrollTop = y; }
$('#wear').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { b.blur(); S.outfit = b.dataset.put; S.flags.wore = true; sound.play('pickup', 1.1); UI.showWear(); } });
$('#panel').addEventListener('input', e => { const o = e.target.dataset.opt; if (!o) return; S.opt[o] = e.target.type === 'checkbox' ? e.target.checked : +e.target.value; applyOptions(); });
$('#tools').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { b.blur(); if (b.hasAttribute('data-wear')) UI.wear(1); else if (b.hasAttribute('data-photo')) startPhoto(); else UI.show(b.dataset.open); } });
$('#map').addEventListener('pointermove', e => { UI.mapAt = e.offsetX; UI.mapY = e.offsetY; });
$('#map').addEventListener('pointerleave', () => { UI.mapAt = 0; });
$('#map').addEventListener('click', e => { UI.mapY = e.offsetY; const z = UI.mapZone(e.offsetX); if (z.id === 'hubert' || S.zones[z.id]) travel(z.id); else sound.play('no'); });
$('#prompt').addEventListener('click', () => { $('#prompt').blur(); if (G.near) G.near.act(); });
$('#talk').addEventListener('click', () => UI.nextLine());
$('#endparty').addEventListener('click', () => { $('#endparty').blur(); endParty(); });
