'use strict';
// Languages. The game is written in English. When the player picks German, words are swapped on their way to the screen:
// text in the page (panels, toasts, the HUD), text drawn on the canvas, and what friends say. The game itself never sees
// the German, so saves and quests work the same in every language. The German words live in de.js.
//
// A key may hold parts that change, written {0}, {1}: "Visit {0}" matches "Visit Hector". In the German text
// {0} is that part, translated too if it is a word the dictionary knows. {0:Ding|Dinge} picks a word by number: the first
// when the part is "1" or empty (the English singular, as in thing${n === 1 ? '' : 's'}), else the second.

const DE = {}, DE_ART = {}; // DE_ART: a kind of animal with its German article, for name labels like "Bruno, der Biber"
let LANG = 'en';
const trMemo = new Map(), trMissed = new Set();
let trPats = null;

function trCompile() {
  trPats = [];
  for (const k in DE) {
    if (!/\{\d+\}/.test(k)) continue;
    const parts = k.split(/\{\d+\}/), lits = parts.join('');
    if (!/[A-Za-z]/.test(lits)) continue; // "{0} {1}" would match anything at all
    const re = new RegExp('^' + parts.map(p => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('(.*?)') + '$', 's');
    trPats.push({ re, de: DE[k], hook: parts.reduce((a, b) => (b.length > a.length ? b : a), ''), len: lits.length });
  }
  trPats.sort((a, b) => b.len - a.len); // the most specific pattern wins
}
// A part that changes is fine when it was translated, or when it is a name, a number or a tiny bit like the plural "s".
// If one is not, the pattern does not fit after all, so half-German nonsense never reaches the screen.
const trFine = (en, de) => de !== en || en.length <= 2 || !/[a-z]/.test(en) || en.split(' ').every(w => /^[A-Z0-9“"(]/.test(w));
function trFill(de, caps) {
  let fine = true;
  const out = de.replace(/\{(\d+)(?::([^|}]*)\|([^}]*))?\}/g, (_, i, one, many) => {
    const v = caps[+i] === undefined ? '' : caps[+i];
    if (one !== undefined) return v === '' || v === '1' ? one : many;
    const t = trList(v); if (!trFine(v, t)) fine = false; return t;
  });
  return fine ? out : undefined;
}
// A list, such as "8 shells, 2 pearls and a scarf": each item on its own
function trSplit(v) {
  if (!/, | and /.test(v)) return undefined;
  const en = v.split(/, | and /), de = en.map(trCore);
  if (!de.every((t, i) => trFine(en[i], t)) || de.every((t, i) => t === en[i])) return undefined;
  return de.slice(0, -1).join(', ') + ' und ' + de[de.length - 1];
}
function trList(v) { const w = trCore(v); return w !== v ? w : trSplit(v) || v; }
// When nothing matches: text the code glued together from pieces the dictionary does know
function trPieces(core) {
  let m = /^“([^“”]+)”$/.exec(core); // a clue in quotation marks
  if (m) { const t = trCore(m[1]); return t === m[1] ? undefined : `„${t}“`; }
  const parts = core.split(/(?<=[.!?…]) +(?=\S)/); // sentence after sentence
  if (parts.length > 1) { const de = parts.map(trCore); return de.every((t, i) => trFine(parts[i], t)) && de.some((t, i) => t !== parts[i]) ? de.join(' ') : undefined; }
  const l = trSplit(core); if (l) return l;
  m = /^(\d+(?:\.| ×)?) (.+)$/.exec(core); // "3 seeds", "2 × honey cracker"
  if (m) { const t = trCore(m[2]); return t === m[2] ? undefined : `${m[1]} ${t}`; }
  m = /^(.+) \(([^()]+)\)([.!?]?)$/.exec(core); // "Beaver tail: you swim faster (Bruno)"
  if (m) { const t = trCore(m[1]); return t === m[1] ? undefined : `${t} (${trCore(m[2])})${m[3]}`; }
  return undefined;
}

function trCore(s) {
  const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s), core = m[2].replace(/\s+/g, ' ');
  if (!/[A-Za-z]{2}/.test(core)) return s;
  let r = DE[core];
  if (r === undefined) {
    if (!trPats) trCompile();
    for (const p of trPats) { if (!core.includes(p.hook)) continue; const mm = p.re.exec(core); if (mm && (r = trFill(p.de, mm.slice(1))) !== undefined) break; }
  }
  if (r === undefined && /^[a-z]/.test(core)) r = DE[core[0].toUpperCase() + core.slice(1)]; // "summer" in the middle of a sentence
  if (r === undefined && /^[A-Z][a-z]/.test(core)) { const low = DE[core[0].toLowerCase() + core.slice(1)]; if (low !== undefined) r = low[0].toUpperCase() + low.slice(1); }
  if (r === undefined) r = trPieces(core);
  return r === undefined ? s : m[1] + r + m[3];
}
function tr(s) {
  if (LANG === 'en' || typeof s !== 'string') return s;
  let r = trMemo.get(s); if (r !== undefined) return r;
  r = trCore(s); if (r === s && /[A-Za-z]{2}/.test(s)) trMissed.add(s.trim()); // what is still English, for whoever adds words
  if (trMemo.size > 5000) trMemo.clear();
  trMemo.set(s, r); return r;
}
// The name above a conversation: "Bruno the beaver", or "Bruno, der Biber"
function trWho(name, kind) {
  const en = `${name} the ${kind.toLowerCase()}`; if (LANG === 'en') return en;
  return DE[en] || `${tr(name)}, ${DE_ART[kind.toLowerCase()] || tr(kind)}`;
}

// ---- Text in the page
const trOrig = new WeakMap(); // node -> [english, german], so English can come back
const TR_ATTRS = ['title', 'aria-label', 'alt'];
const trSkip = n => { const p = n.nodeType === 3 ? n.parentNode : n; return !p || !p.closest || !!p.closest('#talk .line, script, style, [data-notr]'); };
function trNode(n) {
  const v = n.nodeValue, o = trOrig.get(n);
  if ((o && v === o[1]) || !/[A-Za-z]/.test(v) || trSkip(n)) return;
  const d = tr(v); if (d !== v) { trOrig.set(n, [v, d]); n.nodeValue = d; }
}
function trAttrs(e) {
  if (trSkip(e)) return; let o = trOrig.get(e);
  for (const a of TR_ATTRS) {
    const v = e.getAttribute(a); if (!v || (o && o[a] && o[a][1] === v)) continue;
    const d = tr(v); if (d !== v) { if (!o) trOrig.set(e, (o = {})); o[a] = [v, d]; e.setAttribute(a, d); }
  }
}
function trTree(root) {
  if (root.nodeType === 3) return trNode(root);
  if (root.nodeType !== 1) return; trAttrs(root);
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  for (let n = w.nextNode(); n; n = w.nextNode()) n.nodeType === 3 ? trNode(n) : trAttrs(n);
}
const trObs = new MutationObserver(list => {
  for (const m of list) {
    if (m.type === 'characterData') trNode(m.target);
    else if (m.type === 'attributes') trAttrs(m.target);
    else for (const n of m.addedNodes) trTree(n);
  }
});
function trUndo(root) { // puts the English back wherever German was written
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  for (let n = root; n; n = w.nextNode()) {
    const o = trOrig.get(n); if (!o) continue; trOrig.delete(n);
    if (n.nodeType === 3) { if (n.nodeValue === o[1]) n.nodeValue = o[0]; } else for (const a in o) if (n.getAttribute(a) === o[a][1]) n.setAttribute(a, o[a][0]);
  }
}

// ---- Text on the canvas: signs, floating words, little labels
for (const f of ['fillText', 'strokeText', 'measureText']) {
  const P = CanvasRenderingContext2D.prototype, orig = P[f];
  P[f] = function (t, ...a) { return orig.call(this, LANG === 'en' ? t : tr(String(t)), ...a); };
}

const systemLang = () => (/^de\b/i.test(navigator.language || '') ? 'de' : 'en');
function setLang(l) {
  l = l === 'de' ? 'de' : 'en'; if (l === LANG) return;
  trObs.disconnect(); trUndo(document.body);
  LANG = l; trMemo.clear(); document.documentElement.lang = l;
  if (l === 'de') { trTree(document.body); trObs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: TR_ATTRS }); }
  if (typeof UI !== 'undefined') { UI.taskHtml = UI.promptKey = UI.hintKey = ''; UI.dirty = true; }
}
