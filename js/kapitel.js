// Kapitel der großen Reise (ohne Darstellung, testbar). Kapitel 1: Kleinwurzel und Hrossmark (Tage 1–10), Kapitel 2: ab dem
// Eisenberg Duramar. Intern zählen die Tage weiter (Kapitel 2 beginnt mit Tag 11, Aldamar mit Tag 16); angezeigt wird der Tag im Kapitel.
// Gebiete: regions.json („gebiete“ = Kapitel 1, „kapitel“ = alle weiteren).
import { sternPreis, sternOf, kapitelVon, KAPITEL_TAGE } from './logic.js';

export const kapitelFrei = (profil, nr) => nr <= 1 || (profil.kapitel || 1) >= nr || (profil.klasse?.kapitel || 1) >= nr;

export const ersterTag = (kapitel) => (kapitel - 1) * KAPITEL_TAGE + 1;
// Tag im Kapitel (1, 2, 3 …) und wie viele Tage das Kapitel hat
export const tagImKapitel = (day) => day - ersterTag(kapitelVon(day)) + 1;
export const tageImKapitel = (regions) => tagImKapitel(regions.at(-1).tage[1]);

// ---------- Lieblingsstücke: drei Gegenstände aus dem Rucksack der letzten geschafften Reise ----------
export const LIEBLINGE = { anzahl: 3, leihgaben: 8 };
const darfMit = (d) => !!d && !['begleiter', 'tasche', 'spruch', 'siegel', 'rune'].includes(d.art);

// Am Ende eines geschafften Kapitels: den Rucksack merken (nur auf dem Gerät)
export function merkeRucksack(run, defs) {
  const items = run.items.filter((p) => p.area === 'bag' && darfMit(defs[p.id])).map((p) => ({ id: p.id, ...(p.stern > 1 ? { stern: p.stern } : {}), ...(p.sockel ? { sockel: p.sockel } : {}) }));
  return { hero: run.hero, unterklasse: run.unterklasse, begleiter: run.begleiter || null, items };
}
export const wertVon = (stuecke, defs) => stuecke.reduce((s, p) => s + sternPreis(defs[p.id]?.preis || 4, sternOf(p)), 0);

// Auswahl vor dem Aufbruch: die Stücke aus dem gemerkten Rucksack, wertvolle zuerst. Ist keiner da (anderes iPad,
// Freigabe durch die Lehrkraft), leihen die Zwerge Stücke der Stufe ★★ – auch solche, die im Laden noch nicht frei sind.
export function lieblingsAuswahl(profil, defs, items, rng = Math.random) {
  const da = (profil.rucksack?.items || []).filter((p) => darfMit(defs[p.id]));
  if (da.length >= LIEBLINGE.anzahl) return { leihe: false, stuecke: [...da].sort((a, b) => wertVon([b], defs) - wertVon([a], defs)) };
  const pool = items.filter((d) => ['traeger', 'nomen'].includes(d.art) && d.abklingzeit && !d.gebiete && ['gewoehnlich', 'selten'].includes(d.seltenheit));
  const aus = [], nimm = (g, bis) => { while (aus.length < bis && g.length) aus.push({ id: g.splice(Math.floor(rng() * g.length), 1)[0].id, stern: 2 }); };
  nimm(pool.filter((d) => !d.schaden), LIEBLINGE.leihgaben / 2); // Schutz und Heilung …
  nimm(pool.filter((d) => d.schaden), LIEBLINGE.leihgaben); // … der Rest sind Waffen
  return { leihe: true, stuecke: aus };
}

// ---------- Licht in der Mine: Jede richtig gelöste Aufgabe zündet am selben Tag eine Laterne an ----------
export const LICHT = { max: 4, schwaeche: 0.04 }; // je Laterne startet der Gegner mit 4 % weniger Leben
export const hatLicht = (region) => !!region?.dunkel;
export const lichtHeute = (run) => (run.licht?.tag === run.day ? Math.min(LICHT.max, run.licht.zahl) : 0);
export function zuendeAn(run) {
  const vorher = lichtHeute(run);
  run.licht = { tag: run.day, zahl: Math.min(LICHT.max, vorher + 1) };
  return run.licht.zahl > vorher;
}
// ---------- Die Stadtmauer von Aldamar: Jede richtig gelöste Aufgabe setzt einen Stein ein, am nächsten Morgen fehlen wieder welche ----------
export const MAUER = { max: 4, block: 0.04 }; // je Stein beginnt der Kampf mit Block in Höhe von 4 % der Leben
export const steineHeute = (run) => (run.steine?.tag === run.day ? Math.min(MAUER.max, run.steine.zahl) : 0);
export const setzeStein = (run) => { run.steine = { tag: run.day, zahl: Math.min(MAUER.max, steineHeute(run) + 1) }; };
export const mauerBlock = (run, maxHp) => (run.mauer ? Math.round(maxHp * MAUER.block * steineHeute(run)) : 0);

export const lichtFaktor = (run) => 1 - LICHT.schwaeche * lichtHeute(run);
