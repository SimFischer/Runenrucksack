// Gemeinsamer Zustand: geladene Inhalte (JSON-Dateien) und der laufende Lauf.
import { bagGrid, STORE_GRID, regionOf } from './logic.js';
import { tagImKapitel, tageImKapitel } from './kapitel.js';
import { buildCompounds, buildRuneLevels } from './grammar.js';
import { playerContext } from './mods.js';
import { placeWaiting } from './sterne.js';
import { baueBuch } from './buch.js';
import { neuesProfil } from './fortschritt.js';
import { begleiterDefs } from './begleiter.js';
import { FUNDSTUECKE } from './fundstuecke.js';
import { SPRUCH_DEF } from './satzschmiede.js';
import { paketeAnwenden } from './pakete.js';
import { ergaenzeWege } from './wege.js';
import { mitSkin, skinFuer } from './skins.js';

export const G = {
  ITEMS: [],      // Items im Laden (items.json)
  COMPOUNDS: [],  // Komposita aus recipes.json
  DEFS: {},       // alle Item-Definitionen nach id
  RAR: {},
  WORTFELDER: {},
  ENEMIES: [],
  RECIPES: null,
  KAPITEL: [],      // { nr, name, text, gebiete } je Kapitel der großen Reise
  get REGIONS() { return (G.KAPITEL[(G.run?.kapitel || 1) - 1] || G.KAPITEL[0])?.gebiete || []; }, // Gebiete des laufenden Kapitels
  HEROES: [],
  FATES: [],       // Schicksalsrunen
  ENCOUNTERS: null, // encounters.json
  EXERCISES: null,  // exercises.json
  TUTORIAL: null,   // tutorial.json
  ACH: null,        // achievements.json: Erfahrung, Ränge, Erfolge, Designs
  REGISTRY: null,   // registry.json: feste Nummern für alte, lange Codes und Klassen-Codes
  WORTSCHATZ: null, // wortschatz.json: Wörter für die Aufgaben
  THEMEN: null,     // themen.json: Themen und Stufen der Aufgaben
  LEHRKRAFT: null,  // lehrkraft.json: Code für den Bereich „Für Lehrkräfte“
  BILDER: { items: {}, gegner: {}, figuren: {}, bosse: {}, hintergruende: {} }, // assets/zuordnung.json
  BUCH: null,       // Buch der Wörter (aus items.json und recipes.json erzeugt)
  PROFIL: null,     // dauerhafter Fortschritt (js/fortschritt.js)
  run: null,
};

const SAVE_KEY = 'runenrucksack.lauf.v2';

export async function loadData() {
  const get = (f) => fetch(f).then((r) => r.json());
  const [itemData, enemyData, recipes, regions, heroes, encounters, exercises, tutorial, ach, registry, wortschatz, themen, lehrkraft, bilder, begleiterJson, botschaften, satzschmiede, pakete, geschichte, briefeOben, artefakteJson] = await Promise.all([
    get('items.json'), get('enemies.json'), get('recipes.json'), get('regions.json'), get('heroes.json'),
    get('encounters.json'), get('exercises.json'), get('tutorial.json'), get('achievements.json'), get('registry.json'), get('wortschatz.json'), get('themen.json'), get('lehrkraft.json').catch(() => ({})),
    get('assets/zuordnung.json').catch(() => null), get('begleiter.json').catch(() => ({ begleiter: [] })), get('botschaften.json').catch(() => ({ briefe: [] })),
    get('satzschmiede.json').catch(() => null),
    get('gegenstandspakete.json').catch(() => null), get('geschichte.json').catch(() => null), get('botschaften-oben.json').catch(() => ({ briefe: [] })),
    get('artefakte.json').catch(() => ({ artefakte: [] })),
  ]);
  G.ARTEFAKTE = artefakteJson.artefakte; // js/artefakte.js
  G.ITEMS = itemData.items;
  G.RAR = itemData.seltenheiten;
  G.WORTFELDER = itemData.wortfelder || {};
  G.RECIPES = recipes;
  // Gegenstandspakete: Paket-Items bekommen ihre Freischaltung (Erfahrungsschwelle)
  G.PAKETE = pakete;
  paketeAnwenden(G.ITEMS, pakete);
  for (const d of G.ITEMS) G.DEFS[d.id] = d;
  G.COMPOUNDS = buildCompounds(G.DEFS, G.RECIPES);
  for (const d of G.COMPOUNDS) G.DEFS[d.id] = d;
  for (const d of buildRuneLevels(G.DEFS)) G.DEFS[d.id] = d;
  G.BEGLEITER = begleiterJson.begleiter;
  G.BOTSCHAFTEN = [...botschaften.briefe, ...briefeOben.briefe];
  for (const d of begleiterDefs(G.BEGLEITER)) G.DEFS[d.id] = d;
  for (const d of FUNDSTUECKE) G.DEFS[d.id] = d;
  G.SATZSCHMIEDE = satzschmiede;
  G.GESCHICHTE = geschichte;
  G.DEFS[SPRUCH_DEF.id] = SPRUCH_DEF;
  G.ENEMIES = enemyData.gegner;
  G.KAPITEL = [{ ...regions.erstes, nr: 1, gebiete: regions.gebiete }, ...regions.kapitel];
  G.HEROES = heroes.helden;
  G.FATES = heroes.schicksalsrunen;
  G.ENCOUNTERS = encounters;
  G.EXERCISES = exercises;
  G.TUTORIAL = tutorial;
  G.ACH = ach;
  G.REGISTRY = registry;
  G.WORTSCHATZ = wortschatz;
  G.THEMEN = themen;
  G.LEHRKRAFT = lehrkraft;
  if (bilder) Object.assign(G.BILDER, bilder);
  G.BUCH = baueBuch(G.DEFS, G.ITEMS, G.RECIPES, G.WORTSCHATZ);
  G.PROFIL = loadProfil();
}

// ---------- Profil (dauerhafter Fortschritt; maßgeblich ist der Heldencode) ----------

const PROFIL_KEY = 'runenrucksack.profil.v1';
export function loadProfil() {
  try {
    const p = JSON.parse(localStorage.getItem(PROFIL_KEY));
    if (p && p.v === 1) {
      const profil = { ...neuesProfil(), ...p };
      if (profil.stats?.gewonnen && !profil.kapitel) profil.kapitel = 2; // schon vor Kapitel 2 gewonnen
      return profil;
    }
  } catch { /* privater Modus o. ä. */ }
  return neuesProfil();
}
export function saveProfil() {
  try { localStorage.setItem(PROFIL_KEY, JSON.stringify(G.PROFIL)); } catch { /* privater Modus */ }
}

// ---------- Speichern (Komfort, nur in diesem Browser) ----------

export function save() {
  if (G.run?.tutorial) return; // Das Tutorial zählt nicht und überschreibt keinen Lauf.
  try {
    if (G.run && !G.run.over) localStorage.setItem(SAVE_KEY, JSON.stringify(G.run));
    else localStorage.removeItem(SAVE_KEY);
  } catch { /* privater Modus o. ä. */ }
}

export function loadRun() {
  try {
    const r = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (!r || r.version !== 2 || r.over) return null;
    // Items, die es nicht mehr gibt, fallen weg.
    r.items = r.items.filter((p) => G.DEFS[p.id]);
    // Ein Item, das beim Schließen gerade aufs Verbinden wartete, kommt in Rucksack oder Lager.
    for (const p of r.items.filter((i) => i.area === 'neu')) if (!placeWaiting(r, G.DEFS, p)) r.items = r.items.filter((i) => i !== p);
    r.shop = r.shop.map((s) => (s && G.DEFS[s.id] ? s : null));
    ergaenzeWege(r);
    return r;
  } catch { return null; }
}

// ---------- Ereignisse (für das Tutorial und die Erste-Mal-Tipps) ----------

const listeners = [];
export const onEvent = (fn) => listeners.push(fn);
export const emit = (typ, data = {}) => { for (const fn of listeners) fn({ typ, ...data }); };

// ---------- Kleine Einstellungen auf diesem Gerät (immer mit try/catch) ----------

export function getPref(key, fallback = null) {
  try { return localStorage.getItem('runenrucksack.' + key) ?? fallback; } catch { return fallback; }
}
export function setPref(key, value) {
  try { localStorage.setItem('runenrucksack.' + key, value); } catch { /* privater Modus */ }
}

// ---------- Bilder (fehlt eines, steht das Emoji) ----------

// Komposita zeigen das Bild ihres Trägers, gesteigerte Runen das der Grundrune.
export function bildFuer(def) {
  if (def.begleiter) { // Begleiter, mit Skin aus dem Runenbeutel, wenn er gemalt ist (js/skins.js)
    const b = G.BILDER.ui?.begleiter || {}, n = mitSkin(G.PROFIL, def.begleiter, (x) => b[x]);
    if (n !== def.begleiter) return 'assets/' + b[n];
  }
  if (def.bild) return 'assets/' + def.bild; // Begleiter
  const it = G.BILDER.items || {};
  const p = it[def.id] || it[def.teile?.traeger] || it[def.basis];
  return p ? 'assets/' + p : null;
}
export const figurBild = (id) => { const f = G.BILDER.figuren || {}, n = id && mitSkin(G.PROFIL, id, (x) => f[x]); return f[n] ? 'assets/' + f[n] : null; };
// Getragene Skins (js/skins.js) stehen im Profil. Platzhalter für einen Skin aus dem Runenbeutel, solange noch kein Bild von ihm gemalt ist: die Figur leuchtet (CSS-Filter)
export function skinGlanz(ziel, s = skinFuer(G.PROFIL, ziel)) {
  if (!s) return '';
  const u = G.BILDER.ui || {}, gemalt = G.BILDER.figuren?.[s.id] || u.flaechen?.['laufen/' + s.id] || u.flaechen?.['laufen/tier-' + s.id] || u.begleiter?.[s.id];
  return gemalt ? '' : s.platzhalter;
}
export const gegnerBild = (id) => {
  const p = G.BILDER.bosse?.[id] || G.BILDER.gegner?.[id];
  return p ? 'assets/' + p : null;
};
export const hintergrundBild = (id) => (G.BILDER.hintergruende?.[id] ? 'assets/' + G.BILDER.hintergruende[id] : null);

// ---------- Abkürzungen ----------

export const placedOf = (uid) => G.run.items.find((p) => p.uid === uid);
export const itemsIn = (area, exceptUid) => G.run.items.filter((p) => p.area === area && p.uid !== exceptUid);
export const gridOf = (area) => (area === 'bag' ? bagGrid(G.run) : STORE_GRID);
export const region = () => regionOf(G.run.day, G.REGIONS);
// Tag zum Anzeigen: im Kapitel gezählt (intern beginnt Kapitel 2 mit Tag 11)
export const tagHeute = (day = G.run.day) => tagImKapitel(day);
export const tageGesamt = () => tageImKapitel(G.REGIONS);
export const hero = () => G.HEROES.find((h) => h.id === G.run.hero);
export const playerCtx = () => playerContext(G.run, { heroes: G.HEROES, fates: G.FATES, begleiter: G.BEGLEITER, artefakte: G.ARTEFAKTE });
