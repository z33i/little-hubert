# How Little Hubert is put together

This is the map for anyone who wants to change the game. The README has a table of what each file holds; this page explains how the pieces talk to each other.

## The folders

```
web/            the whole game: plain JavaScript on one canvas, no libraries
  index.html    loads every script in order, holds the title screen, menu and HUD markup
  style.css     the HUD, dialogs and menus
  *.js          one file per system or region (see the README table)
app/main.swift  the Mac window: a WKWebView that shows web/ and stores the save
build.sh        compiles main.swift and packs web/ into Little Hubert.app
windows/        the Windows version: Electron around the same web/ folder
  build.sh      copies web/ into windows/web, swaps the Mac font for Nunito, builds the installer and zip
  main.js       the Electron window and the save file on Windows
  preload.js    hands the save bridge to the page
For Windows/    where the Windows builds land (only the read-me is in git)
docs/           this page and the screenshot
```

Built files (`Little Hubert.app`, `windows/out`, `windows/web`, the exe and zip) stay out of git and go on the Releases page.

## Load order

There is no bundler and no modules. `index.html` loads the scripts one after another as ordinary global scripts, so every top-level `function` and `const` is visible to every later file:

1. `util.js`: maths and drawing helpers (`clamp`, `lerp`, `smooth`, `mix`, `rrect`, `fillEll`, `line`, `glow` …)
2. `lang.js` and `de.js`: the language switch and the German words (see Languages below)
3. `audio.js`: all sound is generated, nothing is a file
4. `world.js`: the river's shape, zones, gatherable things, platforms, sky, `updateWorld`
5. `creatures.js`, `otter.js`, `hubert.js`, `quests.js`, `squirt.js`
6. the places, from the cave outwards: `beyond.js`, `stone.js`, `sea.js`, `deep.js`, `clouds.js`, `dam.js`, `seasons.js`, `visits.js`, `juni.js`, `market.js`, `garden.js`, `craft.js`, `photo.js`, `merotters.js`, `northpole.js`, `cats.js`, `island.js`, `pirate.js`, `crackers.js`, `shellhome.js`, `birds.js`, `ijssel.js`, `amsterdam.js`, `hall.js`, `hallnights.js`, `harbour.js`, `buurt.js`, `juniden.js`, `italia.js`, `spiaggia.js`, `ibiza.js`
7. `render.js`: draws a frame, in layers
8. `ui.js`: HUD, dialogs, map, the E prompt (`findNear`)
9. `main.js`: the save, input, and the frame loop

Two consequences:

- **Names are shared.** Two files that both declare `const POND` break the whole game. Run this from `web/` after adding names:
  ```
  grep -o 'src="[a-z]*\.js"' index.html | sed 's/src="//;s/"//' | xargs cat > /tmp/all.js && node --check /tmp/all.js
  ```
  It reports a repeated `const`. For repeated functions, which JavaScript silently allows (the later one wins), also run
  ```
  grep -o 'src="[a-z]*\.js"' index.html | sed 's/src="//;s/"//' | xargs grep -ho "^function [A-Za-z0-9_]*" | sort | uniq -d
  ```
  which must print nothing.
- **A file can only use what came before it at load time.** Calls made later, inside functions, can reach anything. `render.js` defines `icon` after the region files, so regions add their item icons at runtime: `if (!icon.flour) Object.assign(icon, DUTCHICONS)` at the top of their update function.

## The frame

`main.js` runs `frame()` on every `requestAnimationFrame`. It advances the game in steps of at most 1/60 s (`step`, which runs the otter and `updateWorld(dt)`), then calls `render()` once. Each region has its own `update…(dt)` that `updateWorld` calls in a chain, for example `updateCats(dt); updateBirds(dt); updateDutch(dt);`.

`render()` in `render.js` draws back to front:

1. sky and far scenery (`drawSeaSky`, `drawIsleSky`, `drawDutchSky` …)
2. buildings that stand in the ground (`draw…Back`)
3. the ground, water, plants and platforms
4. the middle layer: props, neighbours, gatherable things (`drawCove`, `drawDutch` …)
5. the otter
6. the front layer: things in front of the otter, beams, rain (`draw…Front`)
7. lights at night, collected from every region's `…Lights(lights, L, R)`

`L` and `R` are the left and right edge of what is on screen. Every drawing function returns early when its region is out of view, which keeps the game light.

## Coordinates

- x grows to the right. The cave is around x 0, and the world ends at `WORLD_R` in `world.js` (about 82 600, in the sea past Ibiza). Amsterdam ends at `AMSEND` (69 700). Between it and `ITAX0` (70 920) stand the Alps: `floorAt` gives -9999 there, so only the night train in `italia.js` goes through.
- y grows **downwards**. 0 is the water surface, negative y is above it. `SKYLINE = -1550` is where the sky regions (clouds, North Pole, Cat and Duck Kingdom) start.
- The ground is a list of points, `GROUND_PTS` in `world.js`, read by `groundY(x)`. A point with negative y is land above the water; positive is a riverbed. The otter walks on land and climbs out where the ground is close to the surface.
- `ZONES` names stretches of x. Swimming into one discovers it, and the map can then drift you there (`ARRIVE` says where you land; it must be in water).
- `platforms` are one-way floors (logs, bridges, decks). The otter can swim up through them and stand on them. A region with its own look gives them its own `type` and draws them itself; `drawPlatform` skips the types listed at its top.

## The save

All progress lives in one object, `S`. `freshState()` in `main.js` lists every key with its default. On load the saved JSON is merged over it, roughly `S = { ...freshState(), ...saved }`. That merge is shallow, so:

- a new top-level key gets its default in old saves automatically, as long as it is in `freshState()`;
- a new field inside an existing object does not. Add a new top-level key instead, or fill the field in on load.

On the Mac the save goes through the WKWebView bridge to `~/Library/Application Support/LittleHubert/save.json`, on Windows to `%APPDATA%\Little Hubert\save.json`, and in a plain browser to localStorage. "New river" in the menu starts from `freshState()` again.

Useful parts of `S`: `S.inv` (items), `S.flags` (one-off facts like `stage: true`), `S.quests[id]` (how many favours of a neighbour are done), `S.active[id]` (a favour has been asked), `S.met`, `S.zones`, `S.outfits`, `S.day`, `S.time` (0 to 1 through the day).

## How a region plugs in

Every region since the Cat Kingdom is one file that adds itself to shared tables and offers a few functions that the core files call. Holland (`ijssel.js` and `amsterdam.js`) is a complete example. A new region needs:

**In its own file**
- Neighbours: `Object.assign(FRIENDS, { id: { name, kind, x, y, r, pitch, col, top, myregion: true } })`, and a `drawMyFriend(c, id, t, talk, eye, dozing)`.
- Favours: `QUESTS[id] = [{ title, need, ask: [...], done: [...], reward: { shell, pearl, crystal, flag, outfit, text } }]`, where `need` is `{ items: {...} }` or `{ event, n }`. Event favours count `bus.emit('event')` calls. Add `visit: 'id'` (or a list of ids) to send Hubert to other neighbours first; what each one says goes in `visitLines` (an array, or a function of the id). `hall.js` uses this for its favours. Add `wait: () => true or false` to hold a favour back until something else is done (Tusk's ferry waits for the hall to open); until then the neighbour just chats. Platforms that only exist once something is built go in `PLATS_IF` with a `when` function (the jetty).
- Little tasks (`TASKS`), hints (`MORE_HINTS`), chatter (`SMALLTALK`), what neighbours say when squirted (`SOAK`), new items (`RES`), outfits (`OUTFITS`, `GIVER`).
- Things to gather: push onto `nodes`; currents onto `vents`; floors onto `platforms`.
- `updateMine(dt)`, `drawMine…(c, L, R)` for the layers it uses, `mineLights(lights, L, R)`.
- `mineNear()` for E prompts: return `[priority, { key, label, act }]` or null. The lowest priority wins. Talking to a neighbour competes by distance, so keep your prompts' ranges small or their priorities high.
- `mineTargets(add)` and `mineAims(up)` if squirting does something there.

**In the core files**
- `index.html`: the script tag, before `render.js`.
- `world.js`: ground points, `ZONES`, `ARRIVE`, `WORLD_R` if the world grows, and the `update…` call in `updateWorld`.
- `render.js`: the draw calls in their layers, and the lights.
- `creatures.js`: one `else if (FRIENDS[id].myregion)` in the neighbour drawing.
- `squirt.js`, `ui.js` (`findNear` list, map colours), `otter.js` (`drawHat` for a new hat), `main.js` (`freshState`).

## Languages

The game is written in English, and the code only ever deals in English: quests, saves and checks such as `G.near.label === 'Talk to Hector'` stay the same in every language. When the player picks German, `lang.js` swaps the words on their way to the screen:

- text in the page (panels, toasts, the HUD, buttons, tooltips), through a `MutationObserver`;
- text drawn on the canvas, by wrapping `fillText`, `strokeText` and `measureText`;
- what friends say, translated whole in `UI.talk` before it is typed out letter by letter. The name above it comes from `trWho(name, kind)`, which gives "Bruno, der Biber" using the articles in `DE_ART`.

`S.opt.lang` remembers the choice: `''` follows the computer's language, `'en'` or `'de'` is the player's pick. `setLang()` switches at once, without a reload.

The German lives in `de.js` as one big table, `"English text": "German text"`. The English must match what the game shows letter for letter, including the full stop. Parts that change are written `{0}`, `{1}`:

```js
"Visit {0}": "{0} besuchen",                    // "Visit Hector" → "Hector besuchen"
"{0} shell{1}": "{0} {1:Muschel|Muscheln}",     // from `${n} shell${n === 1 ? '' : 's'}`
```

`{1:one|many}` picks the first word when that part is empty or "1", so it follows the English plural `s`. A part that is itself in the table is translated too, so "Visit Coral Reef" becomes "Korallenriff besuchen". Longer sentences are also tried piece by piece, so a toast that joins two known sentences needs no entry of its own.

To add German for new text: play the new part in German, then type `[...trMissed]` in the browser console. It lists everything that reached the screen still in English. Add those lines to `de.js` under the file they came from. Names stay as they are and need no entry. Players are called "du".

Things to watch:

- Build text from whole sentences where you can. `'You found ' + n + ' shells'` translates; a sentence glued together from many small bits often does not.
- German is longer. Leave room in fixed-width boxes, both in the page and on the canvas.
- Elements with a `data-notr` attribute are never translated (the language buttons use it, so "English" and "Deutsch" always read as themselves).

## Testing

There are no automated tests in the repository. While working, open `web/index.html` in a browser, play the new part, and keep the browser's console open: any error there is a bug. Before sending a change:

- play every new favour from start to finish, in a fresh game (menu, New river) and in an old save;
- switch to German in the menu, play the new part again and check `[...trMissed]` in the console;
- run the name checks above;
- build the Mac app (`./build.sh`) and, if you can, the Windows version (`windows/build.sh`).

## Writing for the game

See "What fits the game" in [CONTRIBUTING.md](../CONTRIBUTING.md). In short: cozy, no losing, small rewards, short and warm dialogue. Real people only appear as friendly animal cameos with original words and music, and the README says so.
