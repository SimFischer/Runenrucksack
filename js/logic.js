// Spielregeln ohne Darstellung: Raster, Laden, Lauf-Zustand, Gebiete, Gegner.

import { TOR } from './raetsel.js';
import { glutWerte, glutVon, glutPreis, glutWuerfel, glutEinkommen } from './glut.js';

// Herzen zu Beginn (Glutstufe 5: eins weniger, js/glut.js)
export const herzenMax = (run) => Math.max(1, (run?.kapitel > 1 ? KAPITEL2.herzen : CFG.hearts) + glutWerte(glutVon(run)).herzen);

export const CFG = {
  bagCols: 4, bagRows: 3,
  storeCols: 4, storeRows: 3,
  startGold: 12,
  shopSlots: 5,
  hearts: 5,
  lastDay: 10,
};

// Kapitel der großen Reise (js/kapitel.js): je zehn Tage, Kapitel 2 beginnt intern mit Tag 11. Seine Tage fühlen sich an
// wie Kapitel 1 ab Tag 5: kraftTag bestimmt Einkommen, Leben, Seltenheiten im Laden und die Ausrüstung der Gegner.
export const KAPITEL_TAGE = 10;
export const kapitelVon = (day) => Math.floor((day - 1) / KAPITEL_TAGE) + 1;
export const kraftTag = (day) => (day > KAPITEL_TAGE ? day - 6 : day);

export const income = (day) => 8 + kraftTag(day);
// Botschaften lesen: An manchen Morgen kommt statt der Begegnung ein Brief – frühestens ab abTag, nie an zwei Tagen
// hintereinander. Mit chance 0,5 und dieser Sperre kommt im Schnitt etwa jeden dritten Tag ein Brief.
export const BRIEF = { abTag: 2, chance: 0.5 };
export const briefAmMorgen = (run, rng = Math.random) => run.day >= BRIEF.abTag && run.briefTag !== run.day - 1 && rng() < BRIEF.chance;

// Neu würfeln: die ersten Würfe pro Tag sind billig, jeder weitere teurer. Der Zähler beginnt jeden Tag neu.
export const WUERFEL = { billig: 3, preis: 1, teuer: 2 };
// Kostenlose Würfe (Begleiter Fuchs) kommen zuerst und zählen nicht zu den billigen.
export const wuerfelPreis = (run) => (run.freiWuerfe > 0 ? 0 : ((run.wuerfe || 0) < WUERFEL.billig ? WUERFEL.preis : WUERFEL.teuer) + glutWuerfel(run));
export const ARMOR_BONUS = 0.15; // Rüstungsfehler richtig verbessert: Gegner startet mit 15 % weniger Leben
export const baseHp = (day) => { const d = kraftTag(day) - 1; return Math.round(60 + 14 * d + 2.5 * d ** 2); };
// Sternstufen: Zwei gleiche Gegenstände verbinden sich sofort zu einem der nächsten Stufe.
// Jede Stufe ist deutlich stärker als zwei der Stufe darunter (man spart ja auch Platz):
// ★★ wirkt 2,2-fach, ★★★ 5-fach, ★★★★ (legendär) 11-fach – auch der Verkaufspreis steigt so.
export const STERN_FAKTOR = { 1: 1, 2: 2.2, 3: 5, 4: 11 };
export const MAX_STERN = 4;
export const sternOf = (p) => p?.stern || 1;
// Items, die man schon besitzt, kommen im Laden so viel häufiger, damit Sammeln sich lohnt.
export const SAMMEL_GEWICHT = 2.5;

// Wie viele gleiche ★-Items (Runen: Grundstufe) liegen schon in Rucksack und Lager?
export const ownedCount = (run, id) => run.items.filter((p) => p.id === id && sternOf(p) === 1).length;
// Rabatt vom Händler (Begegnung): die nächsten Käufe je 2 Gold billiger, mindestens 1 Gold.
export const RABATT = { kaeufe: 3, gold: 2 };
export const preisVon = (run, def) => (run?.rabatt > 0 && def.art !== 'tasche' ? Math.max(1, def.preis - RABATT.gold) : def.preis) + glutPreis(run);
export const sellValue = (def, stern = 1) => Math.max(1, Math.floor((def.preis * STERN_FAKTOR[stern]) / 2));

// Händler-Vertrauen (wie in Oaken Tower): 5 Stufen, jeder Lauf beginnt auf Stufe 1. Jede Stufe verschiebt die
// Seltenheiten im Laden nach oben – zusätzlich zum Tag. bonus wird zu den Gewichten des Tages addiert
// (gewöhnliche nie unter 5). kosten: Gold für die nächste Stufe; höchstens eine Stufe pro Tag.
// Die Erhöhung wirkt ab dem nächsten Neu-Würfeln bzw. dem nächsten Tag (der aktuelle Laden bleibt).
export const HAENDLER = {
  max: 5,
  kosten: { 2: 6, 3: 9, 4: 12, 5: 15 },
  bonus: {
    1: { gewoehnlich: 0, selten: 0, episch: 0, legendaer: 0 },
    2: { gewoehnlich: -15, selten: 18, episch: 4, legendaer: 0 },   // deutlich mehr seltene
    3: { gewoehnlich: -25, selten: 20, episch: 14, legendaer: 1 },  // epische regelmäßig
    4: { gewoehnlich: -32, selten: 18, episch: 18, legendaer: 5 },  // legendäre möglich, auch früh
    5: { gewoehnlich: -40, selten: 15, episch: 22, legendaer: 10 }, // legendäre häufiger
  },
  // In einfachen Worten für die Tafel am Händlerstand (statt Prozenttabellen)
  texte: {
    1: 'Der Händler zeigt dir vor allem gewöhnliche Gegenstände.',
    2: 'Mehr seltene Gegenstände.',
    3: 'Epische Gegenstände kommen regelmäßig.',
    4: 'Legendäre Gegenstände sind möglich – auch schon früh.',
    5: 'Legendäre Gegenstände kommen öfter.',
  },
};
export const haendlerStufe = (run) => run?.haendler || 1;
export const vertrauenKosten = (run) => HAENDLER.kosten[haendlerStufe(run) + 1] ?? null;
// Warum es gerade nicht geht: 'max' | 'heute' | 'gold' | null
export function vertrauenSperre(run) {
  if (haendlerStufe(run) >= HAENDLER.max) return 'max';
  if (run.haendlerTag === run.day) return 'heute';
  if (run.gold < vertrauenKosten(run)) return 'gold';
  return null;
}
export function vertrauenErhoehen(run) {
  if (vertrauenSperre(run)) return false;
  run.gold -= vertrauenKosten(run);
  run.haendler = haendlerStufe(run) + 1;
  run.haendlerTag = run.day;
  return true;
}
// Schmied: wertet einen Gegenstand aus Rucksack oder Lager für Gold um eine Sternstufe auf – ohne zweites Exemplar.
// Teuer: faktor × Grundpreis × Zielstufe (Preis 4 von ★ auf ★★: 3 × 4 × 2 = 24 Gold). Höchstens einmal
// pro Tag; höchstens bis maxZiel (★★★) – ★★★★ (legendär) gibt es nur durch Verbinden. Siegel und Taschen nie.
export const SCHMIED = { faktor: 3, maxZiel: 3 };
export const schmiedKosten = (grundpreis, ziel) => SCHMIED.faktor * grundpreis * ziel;

// Gegner kaufen intern bei einem Händler, dem sie mit den Tagen mehr vertrauen – etwa so wie ein Kind im Schnitt.
// So wie ein Kind im Schnitt (laut Simulation): Tag 1–3 Stufe 1, 4–5 Stufe 2, 6–8 Stufe 3, ab Tag 9 Stufe 4.
export const GEGNER_HAENDLER_PRO_TAG = 0.4;
export const gegnerHaendler = (day) => Math.min(HAENDLER.max, 1 + Math.floor((kraftTag(day) - 1) * GEGNER_HAENDLER_PRO_TAG));

// Gewichte der Seltenheiten im Laden, abhängig vom Tag und der Händler-Stufe.
export function rarityWeights(day, stufe = 1) {
  const d = kraftTag(day) - 1;
  const b = HAENDLER.bonus[stufe] || HAENDLER.bonus[1];
  return {
    gewoehnlich: Math.max(5, Math.max(20, 80 - 8 * d) + b.gewoehnlich),
    selten: Math.min(40, 18 + 4 * d) + b.selten,
    episch: Math.min(30, 2 + 3 * d) + b.episch,
    legendaer: Math.min(12, Math.max(0, (d - 3) * 2)) + b.legendaer,
  };
}

export function cumulativeGold(day) {
  let g = CFG.startGold;
  for (let d = 2; d <= day; d++) g += income(d);
  return g;
}

// ---------- Zufall ----------

export function pickWeighted(entries, rng = Math.random) {
  const total = entries.reduce((s, [, w]) => s + w, 0);
  if (total <= 0) return null;
  let r = rng() * total;
  for (const [v, w] of entries) {
    r -= w;
    if (r < 0) return v;
  }
  return entries[entries.length - 1][0];
}

export const pickOne = (list, rng = Math.random) => list[Math.floor(rng() * list.length)];

// Wiederholbarer Zufall für Tests und Simulationen.
// Zahl aus einem Text (FNV-1a) – für feste Startwerte
export function hashText(t) {
  let h = 2166136261;
  for (const c of String(t)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; }
  return h >>> 0;
}

// Zufall für einen Lauf: In der Rune der Woche (run.woche) fest – aus Startwert, Tag, Zweck und Zähler –, sonst Math.random.
// So bekommen alle in derselben Woche (und Klasse) dieselben Läden, Gegner, Kämpfe, Begegnungen und Briefe.
export function laufRng(run, zweck, n = 0) {
  return run?.woche ? seededRng(hashText(`${run.woche.seed}|${run.day}|${zweck}|${n}`)) : Math.random;
}

export function seededRng(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- Raster ----------
// Ein Raster ist { cols, rows, mask }. mask (Set "x,y") enthält die benutzbaren Felder;
// ohne mask ist das ganze Rechteck benutzbar.

export function sizeOf(def, rot) {
  return rot % 2 ? { w: def.h, h: def.w } : { w: def.w, h: def.h };
}

export const rectGrid = (cols, rows) => ({ cols, rows, mask: null });
export const STORE_GRID = rectGrid(CFG.storeCols, CFG.storeRows);

export function baseBagCells() {
  const cells = [];
  for (let y = 0; y < CFG.bagRows; y++) for (let x = 0; x < CFG.bagCols; x++) cells.push(`${x},${y}`);
  return cells;
}

export function bagGrid(run) {
  const mask = new Set(run.bagCells);
  const taschen = run.taschenFelder || {}; // "x,y" → id der Tasche
  let cols = 0, rows = 0;
  for (const c of mask) {
    const [x, y] = c.split(',').map(Number);
    cols = Math.max(cols, x + 1);
    rows = Math.max(rows, y + 1);
  }
  return { cols, rows, mask, taschen };
}

const usable = (grid, x, y) => x >= 0 && y >= 0 && x < grid.cols && y < grid.rows && (!grid.mask || grid.mask.has(`${x},${y}`));

// Prüft, ob ein Item an (x,y) passt. placed: Liste {uid,id,x,y,rot} desselben Bereichs.
export function canPlace(placed, defs, def, x, y, rot, grid, ignoreUids = []) {
  const { w, h } = sizeOf(def, rot);
  for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) if (!usable(grid, x + dx, y + dy)) return false;
  return overlapping(placed, defs, x, y, w, h, ignoreUids).length === 0;
}

export function overlapping(placed, defs, x, y, w, h, ignoreUids = []) {
  return placed.filter((p) => {
    if (ignoreUids.includes(p.uid)) return false;
    const s = sizeOf(defs[p.id], p.rot);
    return p.x < x + w && x < p.x + s.w && p.y < y + h && y < p.y + s.h;
  });
}

// Erster freier Platz (probiert beide Drehungen).
export function findSpot(placed, defs, def, grid, ignoreUids = []) {
  for (const rot of [0, 1]) {
    if (rot && def.w === def.h) continue;
    for (let y = 0; y < grid.rows; y++)
      for (let x = 0; x < grid.cols; x++)
        if (canPlace(placed, defs, def, x, y, rot, grid, ignoreUids)) return { x, y, rot };
  }
  return null;
}

// ---------- Gebiete ----------

export function regionOf(day, regions) {
  return regions.find((r) => day >= r.tage[0] && day <= r.tage[1]) || regions[regions.length - 1];
}

export const isRegionStart = (day, regions) => regions.some((r) => r.tage[0] === day);
export const isBossDay = (day, regions) => regionOf(day, regions).tage[1] === day;

// ---------- Lauf ----------

export function newRun(items, regions, opts = {}) {
  const rng = opts.rng || Math.random;
  const tag1 = regions[0].tage[0], kapitel = kapitelVon(tag1);
  const run = {
    version: 2,
    day: tag1,
    ...(kapitel > 1 ? { kapitel, mitgebracht: opts.mitgebracht || 0 } : {}), // mitgebracht: Wert der Lieblingsstücke (js/kapitel.js)
    gold: kapitel > 1 ? KAPITEL2.startGold : CFG.startGold,
    hearts: kapitel > 1 ? KAPITEL2.herzen : CFG.hearts,
    wins: 0,
    losses: 0,
    nextUid: 1,
    items: [],
    shop: [],
    history: [],
    over: null, // null | 'won' | 'lost'
    bagCells: baseBagCells(),
    queue: ['gebiet'], // Schritte am Morgen, bevor der Laden öffnet
    lernen: { richtig: 0, falsch: 0 },
    hero: opts.hero?.id || null,
    haendler: 1, // Händler-Vertrauen (1–5)
    mods: [], // dauerhafte Boni aus Begegnungen
    fate: null, // Schicksalsrune
    unterklasse: opts.unterklasse || null,
    freieItems: opts.freieItems || [], // freigeschaltete Items (Gegenstandspakete, Drachenfeuerschwert …)
    neuImLaden: opts.neuImLaden || [], // gerade freigeschaltet: mindestens eins davon kommt in diesem Lauf in den Laden
    ...(opts.wege ? { wege: opts.wege } : {}), // Wege auf der Reisekarte (js/wege.js); ohne: Begegnung oder Brief
    einstieg: opts.einstieg ?? 1, // leichtere Gegner in den ersten Läufen (EINSTIEG)
  };
  // Glutstufe (js/glut.js): weniger Startgold, weniger Herzen
  if (opts.glut > 0) { run.glut = opts.glut; run.gold = Math.max(0, run.gold + glutWerte(opts.glut).startGold); run.hearts = herzenMax(run); }
  if (regions[0].dunkel) run.dunkel = true; // Laternen (js/kapitel.js)
  if (regions[0].mauer) run.mauer = true;
  if (kapitel > 1) {
    if (!run.unterklasse) run.queue.push('unterklasse');
    run.queue.push('tor'); // Das Rätseltor öffnet den Eisenberg
  }
  if (opts.fates?.length) {
    const fate = pickOne(opts.fates, rng);
    run.fate = fate.id;
    if (fate.effekt.ladenPlaetze) run.shopSlots = fate.effekt.ladenPlaetze;
    if (fate.effekt.goldProTag) run.goldBonus = fate.effekt.goldProTag;
    run.queue.unshift('schicksal');
  }
  // Start-Items der Figur
  for (const s of opts.hero?.start || []) run.items.push({ uid: run.nextUid++, id: s.id, area: 'bag', x: s.x, y: s.y, rot: s.rot || 0 });
  // Lieblingsstücke aus dem vorigen Kapitel
  if (opts.lieblinge?.length) {
    const defs = opts.defs || Object.fromEntries(items.map((d) => [d.id, d]));
    for (const { id, ...extra } of opts.lieblinge) addItem(run, defs, id, structuredClone(extra));
  }
  // Begleiter (opts.begleiter: Gegenstands-Definition aus js/begleiter.js): 1×1 auf den ersten freien Platz im Rucksack
  if (opts.begleiter) {
    const b = opts.begleiter, w = b.wirkung || {};
    const defs = { ...(opts.defs || Object.fromEntries(items.map((d) => [d.id, d]))), [b.id]: b };
    for (const [area, grid] of [['bag', bagGrid(run)], ['store', STORE_GRID]]) {
      const spot = findSpot(run.items.filter((p) => p.area === area), defs, b, grid);
      if (spot) { run.items.push({ uid: run.nextUid++, id: b.id, area, ...spot, rot: 0 }); break; }
    }
    run.begleiter = b.begleiter;
    if (w.siegGold) run.siegGold = w.siegGold;
    if (w.freiWuerfeProTag) run.freiWuerfe = run.freiWuerfeProTag = w.freiWuerfeProTag;
  }
  rollShop(run, items, regions, true, rng);
  return run;
}

// Items, die im Laden des aktuellen Gebiets erscheinen dürfen.
export function shopPool(run, items, regions) {
  const region = regionOf(run.day, regions).id;
  return items.filter((d) => d.laden !== false && (!d.gebiete || d.gebiete.includes(region))
    && !(d.art === 'tasche' && run.taschen?.[d.id])
    && !(d.freischaltung && !run.freieItems?.includes(d.id))); // erst nach Freischaltung (js/fortschritt.js)
}

// Tasche kaufen: Der Rucksack bekommt ihre Felder dazu.
export function attachTasche(run, def) {
  run.taschen = { ...(run.taschen || {}), [def.id]: true };
  run.taschenFelder = { ...(run.taschenFelder || {}) };
  for (const [x, y] of def.tasche.felder) {
    const key = `${x},${y}`;
    if (!run.bagCells.includes(key)) run.bagCells.push(key);
    run.taschenFelder[key] = def.id;
  }
}

export function rollShop(run, items, regions, force = false, rng = Math.random) {
  const pool = shopPool(run, items, regions);
  const weights = rarityWeights(run.day, haendlerStufe(run));
  const slots = run.shopSlots || CFG.shopSlots;
  // Rune der Woche: Angebote hängen nur von Woche, Tag und Wurf ab – nicht davon, was jemand schon besitzt
  const sammeln = run.woche ? null : run;
  const next = [];
  for (let i = 0; i < slots; i++) {
    const old = run.shop[i];
    if (!force && old && old.locked) { next.push(old); continue; }
    next.push({ id: randomShopItem(pool, weights, rng, sammeln).id, locked: false });
  }
  // Gerade freigeschaltet: Mindestens einer der neuen Gegenstände erscheint in diesem Lauf im Laden
  const neu = (run.neuImLaden || []).filter((id) => pool.some((d) => d.id === id));
  const frei0 = next.map((s, i) => (s && !s.locked ? i : -1)).filter((i) => i >= 0);
  if (neu.length && !next.some((s) => neu.includes(s?.id)) && frei0.length) next[pickOne(frei0, rng)] = { id: pickOne(neu, rng), locked: false };
  if (next.some((s) => run.neuImLaden?.includes(s?.id))) run.neuImLaden = [];
  // Mindestens eine Waffe im Angebot, damit man nie ganz ohne Schaden dasteht.
  const hasWeapon = next.some((s) => s && pool.find((d) => d.id === s.id)?.schaden);
  const free = next.map((s, i) => (s && !s.locked ? i : -1)).filter((i) => i >= 0);
  if (!hasWeapon && free.length) {
    const weapons = pool.filter((d) => d.schaden);
    next[pickOne(free, rng)] = { id: randomShopItem(weapons, weights, rng, sammeln).id, locked: false };
  }
  run.shop = next;
}

export function randomShopItem(items, weights, rng = Math.random, run = null) {
  // Nur Seltenheiten, von denen es auch Items gibt.
  const rar = pickWeighted(Object.entries(weights).filter(([r]) => items.some((d) => d.seltenheit === r)), rng);
  const pool = items.filter((d) => d.seltenheit === rar);
  const list = pool.length ? pool : items;
  if (!run) return pickOne(list, rng);
  const owned = new Set(run.items.map((p) => p.id));
  return pickWeighted(list.map((d) => [d, owned.has(d.id) ? SAMMEL_GEWICHT : 1]), rng);
}

export function reroll(run, items, regions, rng = null) {
  const preis = wuerfelPreis(run);
  if (run.gold < preis) return false;
  run.ladenZug = (run.ladenZug || 0) + 1; // der wievielte Wurf im Lauf (für den festen Zufall der Rune der Woche)
  rng ||= laufRng(run, 'laden', run.ladenZug);
  if (run.freiWuerfe > 0) run.freiWuerfe--;
  else { run.gold -= preis; run.wuerfe = (run.wuerfe || 0) + 1; }
  rollShop(run, items, regions, false, rng);
  return true;
}

// Nach einem Kampf: Ergebnis buchen, nächsten Tag vorbereiten.
export function finishBattle(run, items, regions, won, enemyName, rng = null) {
  rng ||= laufRng({ ...run, day: run.day + 1 }, 'tag');
  run.history.push({ day: run.day, won, enemy: enemyName });
  for (const p of run.items) delete p.glanz; // Glanz gilt nur für einen Kampf
  if (won) { run.wins++; run.gold += run.siegGold || 0; } // Begleiter Rabe: Gold je Sieg
  else { run.hearts--; run.losses++; }
  // Endlos-Wacht (js/glut.js): Der Tag bleibt, die Nächte zählen weiter. Ohne Herzen ist die Wacht vorbei.
  const warBoss = run.wacht ? !!run.wacht.waechterHeute : isBossDay(run.day, regions); // danach: Artefakt (js/artefakte.js)
  if (run.wacht) {
    run.wacht.nacht++;
    if (won) run.wacht.siege++;
    if (won && run.wacht.waechterHeute) run.wacht.beutel = (run.wacht.beutel || 0) + 1;
    delete run.wacht.waechterHeute;
    if (run.hearts <= 0) { run.over = 'wacht'; return; }
  } else {
    if (run.hearts <= 0) { run.over = 'lost'; return; }
    if (run.day >= regions.at(-1).tage[1]) { run.over = 'won'; return; }
    run.day++;
  }
  // Artefakte (js/artefakte.js): Geldbeutel und Zinsstein
  run.gold += Math.max(1, income(run.day) + (run.goldBonus || 0) + glutEinkommen(run)) + (run.artGold || 0) + Math.min(run.zinsen || 0, Math.floor(Math.max(0, run.gold) / 10));
  run.wuerfe = 0;
  run.freiWuerfe = run.freiWuerfeProTag || 0;
  for (const art of ['dunkel', 'mauer']) if (regionOf(run.day, regions)[art]) run[art] = true; else delete run[art];
  if (run.kapitel > 1 && isRegionStart(run.day, regions)) run.hearts = KAPITEL2.herzen; // im nächsten Gebiet wird man gesund gepflegt
  rollShop(run, items, regions, false, rng);
  for (const s of run.shop) if (s) s.locked = false;
  run.queue = [];
  if (run.wacht) { if (won && warBoss && run.mitArtefakten) run.queue.push('artefakt-gross'); run.queue.push(briefAmMorgen(run, rng) ? 'brief' : 'begegnung'); return; }
  if (isRegionStart(run.day, regions)) run.queue.push('gebiet');
  // Ankunft im zweiten Gebiet: Unterklasse wählen
  if (regions[1] && run.day === regions[1].tage[0] && !run.unterklasse) run.queue.push('unterklasse');
  if (won && warBoss && run.mitArtefakten) run.queue.push('artefakt-gross'); // Schatz des Anführers (js/artefakte.js)
  // Minispiel „Die verstreuten Runen“ am Morgen nach Tag 4 und Tag 7 (MINISPIEL.md)
  if (runenTage(run).includes(run.day)) run.queue.push('runen');
  if (run.day === TOR.tag) run.queue.push('tor'); // Rätseltor der Zwergenmine (js/raetseltor.js)
  // Wege auf der Reisekarte: zuerst den Halt für heute wählen. Nach dem Sieg über einen starken Ork davor noch die Beute.
  const mitWahl = run.wege?.plan[run.day];
  if (mitWahl) run.queue.unshift('weg');
  if (won && run.elite?.tag === run.day - 1) run.queue.unshift('beute');
  if (mitWahl) return;
  if (briefAmMorgen(run, rng)) { run.queue.push('brief'); run.briefTag = run.day; } else run.queue.push('begegnung');
}

// ---------- Gegner ----------

// Die begehbaren Welten: je Reise genau eine, etwa in der Mitte. Kapitel 1 abwechselnd Kleinwurzel (Morgen von Tag 5)
// und Hrossmark (Tag 8), Kapitel 2 die Zwergenmine (Tag 13). RUNEN_MORGEN: alle möglichen Tage (Karte, Schwierigkeit).
export const RUNEN_MORGEN = [5, 8, 13];
export const RUNEN_ORT = { 5: 'kleinwurzel', 8: 'hrossmark', 13: 'zwergenmine' };
// reise: wie viele Reisen in Kapitel 1 das Kind schon begonnen hat (0 = die erste)
export const runenTageFuer = (kapitel, reise = 0) => (kapitel > 1 ? [13] : [reise % 2 ? 8 : 5]);
export const runenTage = (run) => run?.runenTage || runenTageFuer(run?.kapitel || 1);

export const COMPOUNDS_FROM_DAY = 4; // ab diesem Tag bringen Orks auch Komposita mit
// Gegnerstärke als durchgehende Kurve: Faktor auf das Gegner-Gold je Tag (1 = Grundformel). Boss-Tage sind eingerechnet,
// damit die Siegquote von Tag zu Tag gleichmäßig sinkt (Ziel und Prüfung: tests/balance.test.mjs).
export const GEGNER_KURVE = [0.98, 1.19, 1.36, 1.045, 0.8, 1.06, 0.93, 0.89, 0.88, 1.0];
// Dieselbe Kurve für einen Lauf nur mit dem Startpaket; dazwischen wird nach dem Anteil des Bestands gemischt.
export const GEGNER_KURVE_START = [0.98, 1.22, 1.43, 0.98, 0.56, 1.17, 0.98, 1.0, 1.01, 1.04];
// Einstieg: In den ersten Läufen eines Kindes bekommen die Gegner weniger Gold (Lauf 1, 2, 3), danach gilt die Kurve.
export const EINSTIEG = [0.65, 0.71, 0.79];
export const einstiegFaktor = (fertigeLaeufe = 0) => EINSTIEG[fertigeLaeufe] ?? 1;
export const gegnerKurve = (day, anteil = 1) => (GEGNER_KURVE_START[day - 1] ?? 1) * (1 - anteil) + (GEGNER_KURVE[day - 1] ?? 1) * anteil;
// Gegner-Gold nach Bestand: Mit kleinem Bestand (Neuling, nur Startpaket) findet man seltener Paare und gute
// Kombinationen – die Gegner bekommen dann etwas weniger Gold. anteil = freigeschaltete Gegenstände / alle mit Freischaltung.
export const bestandFaktor = (anteil) => GEGNER_KLUG.bestandMin + (1 - GEGNER_KLUG.bestandMin) * Math.max(0, Math.min(1, anteil));
// Kluge Gegner (ab abTag): mehr Gold, passende Siegel und Runen in den Sockeln, Verb-Rollen wirken voll.
// bossPlus / endbossPlus: Extra-Gold für die Bosse, tag1: Anteil des Golds am ersten Tag (gut schaffbar).
export const GEGNER_KLUG = { abTag: 3, budgetProTag: 0.03, sockelChance: 0.7, sockelProTag: 0.15, bossPlus: 0, endbossPlus: -4, tag1: 0.66, bestandMin: 0.94 };

// frei: freigeschaltete Items des Laufs (run.freieItems) – Gegner nutzen nur diesen Bestand; null = alles (Bosse)
// Gegenstände aus späteren Kapiteln (kapitel in items.json) haben Gegner erst dort (abTag: erst im zweiten Gebiet).
export function enemyPool(items, compounds, day, frei = null) {
  const erlaubt = (d) => (d.kapitel || 1) <= kapitelVon(day) && day >= (d.abTag || 1) && (frei === null || !d.freischaltung || frei.includes(d.id));
  const ok = (d) => (d.teile ? items.some((x) => x.id === d.teile.kraft && erlaubt(x)) && items.some((x) => x.id === d.teile.traeger && erlaubt(x)) : erlaubt(d));
  const base = items.filter((d) => d.art !== 'siegel' && d.art !== 'rune' && d.art !== 'tasche' && ok(d));
  return day >= COMPOUNDS_FROM_DAY ? base.concat(compounds.filter(ok)) : base;
}

export function pickEnemy(day, regions, enemies, rng = Math.random) {
  const region = regionOf(day, regions);
  const byId = (id) => enemies.find((e) => e.id === id);
  if (isBossDay(day, regions)) return byId(region.boss);
  return byId(pickOne(region.gegner, rng));
}

// Kapitel 2: Gegner-Gold = Startgold + Einkommen bis heute + Anteil am Wert der mitgebrachten Lieblingsstücke, mal Kurve je Tag.
// So bleiben starke Stücke ein Vorteil, aber ein schwacher Rucksack wird nicht abgehängt.
export const KAPITEL2 = { startGold: 34, herzen: 3, anteil: 0.7, kurve: [0.55, 0.61, 0.59, 0.65, 0.69, 0.42, 0.4, 0.36, 0.34, 0.39] };
export function kapitelBudget(day, mitgebracht = 0) {
  const tag1 = (kapitelVon(day) - 1) * KAPITEL_TAGE + 1;
  let gold = KAPITEL2.startGold;
  for (let d = tag1 + 1; d <= day; d++) gold += income(d);
  return Math.floor((gold + 8 + mitgebracht * KAPITEL2.anteil) * (KAPITEL2.kurve[day - tag1] ?? 1));
}

export function enemyBudget(day, boss) {
  // Gegner bekommen anfangs fast so viel Gold wie du (plus Start-Items), später anteilig weniger:
  // Du verbesserst deinen Rucksack mit Grammatik (Komposita, Siegel, Runen), die Orks nicht.
  const klug = day >= GEGNER_KLUG.abTag ? 1 + GEGNER_KLUG.budgetProTag * (day - GEGNER_KLUG.abTag + 1) : 1;
  const anfang = day === 1 ? GEGNER_KLUG.tag1 : 1; // Tag 1 bleibt gut schaffbar
  return Math.floor((cumulativeGold(day) + 8) * (0.92 - 0.035 * (day - 1)) * klug * anfang) + (boss ? (day >= CFG.lastDay ? GEGNER_KLUG.endbossPlus : GEGNER_KLUG.bossPlus) : 0);
}

// Ab diesen Tagen bringen Orks auch Gegenstände mit Sternstufe mit (★★ ab Tag 2, ★★★ ab Tag 6);
// der Boss am letzten Tag hat immer ein legendäres ★★★★-Item dabei.
export const GEGNER_STERNE_AB = { 2: 2, 3: 6 };
// Wie viele Gegenstände einer Sternstufe ein Gegner an einem Tag höchstens trägt: erst einer, dann allmählich mehr.
export const GEGNER_STERNE_PRO_TAG = { 2: 1, 3: 0.5 };
export const gegnerSterneMax = (day, stern) => (day < GEGNER_STERNE_AB[stern] ? 0 : 1 + Math.floor((day - GEGNER_STERNE_AB[stern]) * GEGNER_STERNE_PRO_TAG[stern]));
export const GEGNER_LEGENDAER_TAG = 10;
// Ein Item der Stufe s kostet den Gegner so viel wie 2^(s-1) einfache – wie beim Verbinden von zwei gleichen.
export const sternPreis = (preis, stern = 1) => preis * 2 ** (stern - 1);

// items: Angebot des Gegners (freigeschalteter Bestand); bossItems: woraus der Boss sein legendäres Item wählt (alles)
export function makeEnemy(day, enemy, items, defs, rng = Math.random, bossItems = items) {
  // Kurve je Tag (ohne Sprünge beim Gebietswechsel), Stärke des Gegnertyps (enemies.json) und Bestand des Laufs
  const kt = kraftTag(day), grund = kapitelVon(day) > 1 ? kapitelBudget(day, enemy.mitgebracht) : enemyBudget(day, enemy.boss) * gegnerKurve(day, enemy.anteil ?? 1);
  let budget = Math.floor(grund * (enemy.staerke || 1) * (enemy.budgetFaktor || 1) * (enemy.einstieg || 1));
  const weights = rarityWeights(day, gegnerHaendler(day));
  const grid = rectGrid(CFG.bagCols, CFG.bagRows);
  const placed = [];
  let uid = 1;

  const score = (d) => {
    let s = 1;
    for (const [k, v] of Object.entries(enemy.vorliebe || {})) if (d[k]) s += v;
    return s * (weights[d.seltenheit] || 0);
  };
  // Angebot des Gegners: jedes Item als ★, ab Tag 3 auch als ★★, ab Tag 6 auch als ★★★.
  const offers = [];
  for (const d of items) {
    offers.push({ d, stern: 1, preis: d.preis });
    for (const stern of [2, 3]) if (kt >= GEGNER_STERNE_AB[stern]) offers.push({ d, stern, preis: sternPreis(d.preis, stern) });
  }
  const priceOf = (p) => sternPreis(defs[p.id].preis, p.stern || 1);
  const add = (o, spot) => placed.push({ uid: uid++, id: o.d.id, ...spot, ...(o.stern > 1 ? { stern: o.stern } : {}) });

  // Boss am letzten Tag: zuerst ein legendäres ★★★★-Item
  if (enemy.boss && (kt >= GEGNER_LEGENDAER_TAG || day > KAPITEL_TAGE)) {
    const legendaer = bossItems.filter((d) => d.abklingzeit && sternPreis(d.preis, 4) <= budget)
      .map((d) => ({ d, stern: 4, preis: sternPreis(d.preis, 4) }));
    const o = pickWeighted(legendaer.map((x) => [x, score(x.d) || 1]), rng);
    const spot = o && randomSpot(placed, defs, o.d, grid, rng);
    if (spot) { add(o, spot); budget -= o.preis; }
  }

  for (let tries = 0; tries < 80 && budget > 0; tries++) {
    const cheapest = placed.length ? Math.min(...placed.map(priceOf)) : 0;
    const zahl = (s) => placed.filter((p) => (p.stern || 1) === s).length;
    const affordable = offers.filter((o) => o.preis <= budget + cheapest && (o.stern === 1 || zahl(o.stern) < gegnerSterneMax(kt, o.stern)));
    if (!affordable.length) break;
    const cand = pickWeighted(affordable.map((o) => [o, score(o.d) / o.stern]), rng);
    if (!cand) break;

    if (cand.preis <= budget) {
      const spot = randomSpot(placed, defs, cand.d, grid, rng);
      if (spot) {
        add(cand, spot);
        budget -= cand.preis;
        continue;
      }
    }
    // Kein Platz: ein billigeres Item gegen ein besseres tauschen.
    const sorted = [...placed].sort((a, b) => priceOf(a) - priceOf(b));
    for (const old of sorted) {
      const diff = cand.preis - priceOf(old);
      if (diff <= 0 || diff > budget) continue;
      const rest = placed.filter((p) => p !== old);
      const spot = randomSpot(rest, defs, cand.d, grid, rng);
      if (spot) {
        placed.splice(placed.indexOf(old), 1);
        add(cand, spot);
        budget -= diff;
        break;
      }
    }
  }
  const klug = day >= GEGNER_KLUG.abTag;
  if (klug) gegnerSockel(placed, defs, day, rng);
  return { ...enemy, items: placed, klug };
}

// Kluge Gegner setzen passende Siegel und Runen ein (ab Tag 7 auch gesteigerte Runen)
function gegnerSockel(placed, defs, day, rng) {
  const runen = Object.values(defs).filter((d) => d.art === 'rune' && !d.stufe);
  // Mit jedem Tag setzen sie mehr Sockel-Teile ein
  const chance = Math.min(GEGNER_KLUG.sockelChance, GEGNER_KLUG.sockelProTag * (day - GEGNER_KLUG.abTag + 1));
  for (const p of placed) {
    const d = defs[p.id];
    if (!d.artikel || ['siegel', 'rune', 'begleiter', 'spruch', 'verb'].includes(d.art)) continue;
    const sockel = { siegel: null, runen: [] };
    if (rng() < chance && defs[`siegel-${d.artikel}`]) sockel.siegel = `siegel-${d.artikel}`;
    const passt = runen.filter((r) => r.adjektiv.passt === 'nomen' || (r.adjektiv.passt === 'abklingzeit' ? d.abklingzeit > 0 : (d[r.adjektiv.passt] || 0) > 0));
    if (passt.length && rng() < chance) {
      const r = pickOne(passt, rng);
      sockel.runen.push(kraftTag(day) >= 7 && defs[`${r.id}@2`] ? `${r.id}@2` : r.id);
    }
    if (sockel.siegel || sockel.runen.length) p.sockel = sockel;
  }
}

function randomSpot(placed, defs, def, grid, rng) {
  const spots = [];
  for (const rot of def.w === def.h ? [0] : [0, 1])
    for (let y = 0; y < grid.rows; y++)
      for (let x = 0; x < grid.cols; x++)
        if (canPlace(placed, defs, def, x, y, rot, grid)) spots.push({ x, y, rot });
  return spots.length ? pickOne(spots, rng) : null;
}

// ---------- Begegnungen ----------

// Reihenfolge, in der der Rucksack durch die Eulenbibliothekarin wächst (bis 5×4).
export const GROW_ORDER = [[4, 0], [4, 1], [4, 2], [0, 3], [1, 3], [2, 3], [3, 3], [4, 3]];

export function growBag(run) {
  for (const [x, y] of GROW_ORDER) {
    const key = `${x},${y}`;
    if (!run.bagCells.includes(key)) {
      run.bagCells.push(key);
      return { x, y };
    }
  }
  return null;
}

export function shuffle(list, rng = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Legt ein neues Item in den Rucksack, sonst ins Lager. Gibt das platzierte Item zurück oder null.
export function addItem(run, defs, id, extra = {}) {
  for (const [area, grid] of [['bag', bagGrid(run)], ['store', STORE_GRID]]) {
    const placed = run.items.filter((p) => p.area === area);
    const spot = findSpot(placed, defs, defs[id], grid);
    if (spot) {
      const p = { uid: run.nextUid++, id, area, ...spot, ...extra };
      run.items.push(p);
      return p;
    }
  }
  return null;
}

// Wählt die Begegnungen für den Morgen (passend zum Gebiet, nicht dieselbe wie gestern zuerst).
// themaAn: Begegnungen mit eigenem Thema (Fundbüro: Fälle, Pferdehirtin: Satzglieder) nur, wenn die Lehrkraft das Thema nicht ausgeschaltet hat
export function pickEncounters(run, data, regions, rng = Math.random, themaAn = () => true) {
  const reg = regionOf(run.day, regions).id;
  const ok = data.begegnungen.filter((b) => (!b.gebiete || b.gebiete.includes(reg)) && (!b.thema || themaAn(b.thema)));
  const last = run.history.at(-1)?.begegnung;
  const fresh = shuffle(ok.filter((b) => b.id !== last), rng);
  return fresh.slice(0, data.auswahl || 3).map((b) => b.id);
}

