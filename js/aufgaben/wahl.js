// Welche Aufgabe kommt? (ohne Darstellung, testbar)
// - Das Item bestimmt das Thema (nicht das Wort): siehe ITEM_THEMEN. Nomen → Fälle, Plural, Pronomen, Verben → Zeitformen,
//   Satzglieder, Satzbau, Runen → Adjektive, Ork-Rüstung → Rechtschreibung oder ein Artikel im falschen Fall.
// - Die Item-Stufe bestimmt die Mindeststufe der Aufgabe: ★★ ab 1, ★★★ ab 2, ★★★★ = 3 (oder zwei Aufgaben).
// - Der Lernstand des Kindes (pro Thema) bestimmt die Stufe – auch über den Bereich des Items hinaus, damit
//   sichere Kinder nicht mit leichten Aufgaben unterfordert werden; die Lehrkraft kann begrenzen.
import { erzeugeInhalt, zufall } from './themen.js';
import { FORMATE } from './formate/index.js';

import { merkeWiederholung, faelligeWiederholung } from './wiederholung.js';
export const ITEM_THEMEN = {
  nomen: ['faelle', 'mehrzahl', 'grossklein', 'pronomen'],
  kompositum: ['komposita', 'wortbildung', 'artikel', 'strategien'],
  verb: ['zeitformen', 'personalformen', 'satzglieder', 'satzbau'],
  rune: ['steigerung', 'wortbildung', 'wortarten', 'wortfelder'],
  siegel: ['faelle', 'pronomen', 'artikel', 'dass'],
  ork: ['verlaengerung', 'ableitung', 'doppel', 'ie', 'tzck', 'slaute', 'dehnung', 'laute', 'dass', 'faelle'],
};
// Tutorial: leichte Aufgaben zum Einstieg, immer Stufe 1
export const ITEM_THEMEN_TUTORIAL = { nomen: ['mehrzahl', 'artikel'], kompositum: ['komposita'], verb: ['personalformen'], rune: ['steigerung'], siegel: ['artikel'] };

// Klasse 7 und 8: dieselben Gegenstände, andere Themen
export const ITEM_THEMEN_7 = {
  nomen: ['attribute', 'faelle'],
  kompositum: ['attribute', 'getrennt', 'grossfaelle'],
  verb: ['passiv', 'zeiten', 'konjunktiv'],
  rune: ['adverbiale', 'attribute'],
  siegel: ['faelle', 'dass'],
  ork: ['dass', 'faelle', 'grossklein', 'grossfaelle', 'schwierig'],
};

// Oberstufe
export const ITEM_THEMEN_11 = {
  nomen: ['fremdwort', 'stilmittel'],
  kompositum: ['nominalstil', 'fremdwort', 'getrennt'],
  verb: ['indirekt', 'satzgefuege', 'dass'],
  rune: ['stilmittel', 'stil'],
  siegel: ['satzgefuege', 'nominalstil', 'dass'],
  ork: ['dass', 'komma', 'dass', 'stil', 'grossklein', 'grossfaelle', 'schwierig'], // „dass“ zweimal: häufigster Fehler der Oberstufe
};
const itemThemen = (klasse) => (klasse >= 11 ? ITEM_THEMEN_11 : klasse >= 7 ? ITEM_THEMEN_7 : ITEM_THEMEN);

// Klassenstufen, wählbar beim ersten Start (js/klassenwahl.js). In themen.json steht je Thema, ab welcher Stufe es in
// welcher Klassenstufe vorkommt: klassen { "5": 1, "7": 2 }. Ohne Angabe gehört es nur zu Klasse 5 und 6.
export const KLASSENSTUFEN = [
  { id: 5, name: 'Klasse 5 und 6', text: 'Fälle, Satzglieder, Satzgefüge, Zeitformen, Pronomen, Rechtschreibung' },
  { id: 7, name: 'Klasse 7 und 8', text: 'Aktiv und Passiv, Zeitformen, Konjunktiv, Kommas, Rechtschreibung' },
  { id: 11, name: 'Oberstufe', text: 'das oder dass, Rhetorische Mittel, Satzgefüge, Nominalstil, indirekte Rede' },
];
export const STANDARD_KLASSE = 5;
export const minStufe = (thema, klasse = STANDARD_KLASSE) => (thema.klassen || { 5: 1 })[klasse] || 0;
export const themenDer = (themen, klasse = STANDARD_KLASSE) => themen.themen.filter((t) => minStufe(t, klasse));

// Einstellungen der Lehrkraft und Klassenstufe zusammen: Themen anderer Klassenstufen sind aus, min nennt die unterste Stufe
export function einstellungenFuer(themen, klasse, klassenstufe = STANDARD_KLASSE) {
  const min = {}, max = {};
  for (const t of themen.themen) { min[t.id] = minStufe(t, klassenstufe); max[t.id] = min[t.id] ? klasse?.themen?.[t.id] ?? STANDARD_MAX : 0; }
  return { ...klasse, klassenstufe, min, themen: max };
}

// Stufen-Bereich für die Ziel-Stufe eines Items (★★ … ★★★★); Komposita entstehen mit Bereich 1–2.
export const stufenBereich = (stern) => ({ 2: [1, 2], 3: [2, 3], 4: [3, 3] }[stern] || [1, 2]);

// Belohnung für „gleich beim ersten Versuch richtig“: Stufe 2 → 1 Gold, Stufe 3 → 2 Gold (und Glanz beim Verbinden).
export const GOLD_FUER_STUFE = { 2: 1, 3: 2 };

// Standard ohne Klassen-Code: alle Themen bis Stufe 3 (die Lehrkraft kann begrenzen).
export const STANDARD_MAX = 3;

// Einstellungen der Lehrkraft: { themen: { id: max 0–3 } } – 0 = aus. Ohne Eintrag gilt STANDARD_MAX.
export const maxStufe = (einst, thema) => einst?.themen?.[thema] ?? STANDARD_MAX;
export const themaAn = (einst, thema) => maxStufe(einst, thema) > 0;

// Lernstand eines Themas: { stufe 1–3, sicher (richtige beim ersten Versuch auf dieser Stufe), fehler }
export const lernstandVon = (profil, thema) => profil?.lernstand?.[thema] || { stufe: 1, sicher: 0 };

// Lernstand beim Laufstart kurz neu einschätzen: Er liegt nur auf dem Gerät. Fehlt er für ein Thema (z. B. nach dem
// Heldencode auf einem neuen iPad), beginnt das Thema auf einer Stufe passend zum Rang – als „geschätzt“ markiert.
// Der erste Fehler senkt eine geschätzte Stufe sofort, der erste Treffer bestätigt sie (verbucheAufgabe).
export function schaetzeLernstand(profil, rangNr, themenIds) {
  const start = rangNr >= 4 ? 3 : rangNr >= 2 ? 2 : 1;
  if (start === 1) return;
  profil.lernstand ||= {};
  for (const t of themenIds) if (!profil.lernstand[t]) profil.lernstand[t] = { stufe: start, sicher: 0, geschaetzt: true };
}

// Stufe für eine Aufgabe: der Lernstand, mindestens die Untergrenze des Items, höchstens die Höchststufe der Lehrkraft.
export function stufeFuer(profil, einst, thema, bereich) {
  const lern = lernstandVon(profil, thema).stufe;
  const s = Math.max(bereich[0], lern, einst?.min?.[thema] || 1);
  return Math.max(1, Math.min(s, maxStufe(einst, thema)));
}

// Themen eines Item-Typs, die angeschaltet sind; sonst irgendein angeschaltetes Thema.
export function themenFuer(art, einst, alle) {
  const an = (itemThemen(einst?.klassenstufe)[art] || []).filter((t) => themaAn(einst, t));
  if (an.length) return an;
  return alle.filter((t) => themaAn(einst, t));
}

// Laufzustand der Aufgaben: Zähler, benutzte Wörter je Thema, fällige Wiederholungen.
export function aufgabenStand(run) {
  run.aufgaben ||= { zaehler: 0, benutzt: {}, wiederholen: [] };
  run.aufgaben.benutzt ||= {};
  run.aufgaben.ergebnis ||= {}; // je Thema [richtig beim ersten Versuch, mit Fehler] – für den Lernbericht
  return run.aufgaben;
}

// Eine Aufgabe auswählen und erzeugen. opts: { themen (themen.json), ws, profil, einst, run, art | kandidaten,
// bereich, rng, felder, itemNomen, format (erzwingen), nurThemen (z. B. für Begegnungen),
// stufe (feste Stufe), nichtFormat (anderes Format als …), keineWiederholung (z. B. Ersatz nach einem Fehlversuch) }
export function waehleAufgabe(opts) {
  const { themen, ws, profil, run, rng } = opts;
  const einst = run?.tutorial && opts.einst ? { ...opts.einst, min: {} } : opts.einst; // im Tutorial auch die leichteste Stufe
  let { format } = opts;
  const stand = aufgabenStand(run);
  // Themen mit eigenem Spiel (Briefe, Satzschmiede) haben keine Aufgaben-Erzeuger
  const alle = themen.themen.filter((t) => !t.spiel).map((t) => t.id);
  let kandidaten = opts.kandidaten || (run?.tutorial && !(einst?.klassenstufe >= 7) && ITEM_THEMEN_TUTORIAL[opts.art]) || themenFuer(opts.art, einst, alle);
  kandidaten = kandidaten.filter((t) => themaAn(einst, t));
  if (!kandidaten.length) kandidaten = alle.filter((t) => themaAn(einst, t));
  if (!kandidaten.length) kandidaten = ['artikel'];
  // Fällige Wiederholung eines Fehlers: anderes Format, anderes Wort (nicht bei erzwungenem Format)
  let wiederholung = null;
  if (!format && !opts.keineWiederholung) {
    wiederholung = stand.wiederholen.find((w) => w.faellig <= stand.zaehler && themaAn(einst, w.thema)) || null;
  }
  // Erzwungenes Format (Begegnungen): nur Themen, die es auf einer erlaubten Stufe haben
  const mitFormat = (t, s) => themen.themen.find((x) => x.id === t).stufen[s - 1].formate.includes(format);
  const stufeMitFormat = (t) => {
    const ziel = stufeFuer(profil, einst, t, opts.bereich || [1, 3]);
    const moeglich = [1, 2, 3].filter((s) => s >= (einst?.min?.[t] || 1) && s <= Math.max(1, maxStufe(einst, t)) && mitFormat(t, s));
    return moeglich.sort((a, b) => Math.abs(a - ziel) - Math.abs(b - ziel))[0];
  };
  if (format) {
    // sonst ein anderes eingeschaltetes Thema mit diesem Format; ab Klasse 7 notfalls lieber ein anderes Format
    const passend = [kandidaten, alle.filter((t) => themaAn(einst, t))].map((l) => l.filter(stufeMitFormat)).find((l) => l.length);
    if (passend) kandidaten = passend;
    else if (einst?.klassenstufe >= 7) format = null;
    else kandidaten = alle.filter((t) => (einst?.min?.[t] ?? 1) && [1, 2, 3].some((s) => mitFormat(t, s)));
  }
  // Wiederholung mit Abstand (Tage, js/aufgaben/wiederholung.js): ein früherer Fehler zu einem dieser Themen ist wieder dran
  const frueher = !wiederholung && !format && !opts.keineWiederholung && !run?.tutorial ? faelligeWiederholung(profil, kandidaten, opts.jetzt) : null;
  if (frueher) wiederholung = { thema: frueher.thema, stufe: frueher.stufe, wort: frueher.wort, tage: true };
  const thema = wiederholung ? wiederholung.thema : zufall(kandidaten, rng);
  const stufe = wiederholung ? Math.min(wiederholung.stufe, maxStufe(einst, thema)) || 1
    : opts.stufe ? Math.min(opts.stufe, Math.max(1, maxStufe(einst, thema)))
    : format ? stufeMitFormat(thema) || [1, 2, 3].find((s) => mitFormat(thema, s)) : stufeFuer(profil, einst, thema, opts.bereich || [1, 3]);
  const benutzt = new Set(stand.benutzt[thema] || []);
  if (wiederholung) benutzt.add(wiederholung.wort);
  // Dasselbe Format höchstens zweimal hintereinander
  const zuletzt = stand.formate || [];
  const ohneFormat = zuletzt.length >= 2 && zuletzt.at(-1) === zuletzt.at(-2) ? zuletzt.at(-1) : null;
  const ctx = { klasse: einst?.klassenstufe, ws, rng, felder: opts.felder || [], benutzt, itemNomen: opts.itemNomen, nichtFormat: wiederholung?.format || opts.nichtFormat, ohneFormat };
  let inhalt = erzeugeInhalt(themen, thema, stufe, ctx, format);
  for (let i = 0; i < 4 && !format && ohneFormat && inhalt.format === ohneFormat; i++) inhalt = erzeugeInhalt(themen, thema, stufe, ctx);
  stand.formate = [...zuletzt, inhalt.format].slice(-4);
  const aufgabe = FORMATE[inhalt.format].erzeuge(inhalt, rng);
  if (wiederholung) stand.wiederholen = stand.wiederholen.filter((w) => w !== wiederholung);
  if (wiederholung?.tage) aufgabe.ausFrueher = true;
  return aufgabe;
}

// Nach einer Antwort: Zähler, benutztes Wort, Lernstand, Wiederholung nach einem Fehler.
// min: unterste Stufe des Themas in dieser Klassenstufe. ergebnis: { richtig, ersterVersuch }. Gibt { aufgestiegen } zurück.
export function verbucheAufgabe({ run, profil, aufgabe, ergebnis, rng, min = 1, jetzt }) {
  const stand = aufgabenStand(run);
  if (!run.tutorial) merkeWiederholung(profil, aufgabe, !!(ergebnis.richtig && ergebnis.ersterVersuch), jetzt); // nach 1, 3, 7 Tagen wieder
  stand.zaehler++;
  (stand.benutzt[aufgabe.thema] ||= []).push(aufgabe.wort);
  profil.lernstand ||= {};
  const l = (profil.lernstand[aufgabe.thema] ||= { stufe: 1, sicher: 0 });
  if (l.stufe < min) { l.stufe = min; l.sicher = 0; }
  let aufgestiegen = false;
  const e = (stand.ergebnis[aufgabe.thema] ||= [0, 0]);
  e[ergebnis.richtig && ergebnis.ersterVersuch ? 0 : 1]++;
  // Geschätzte Stufe: ein Treffer auf dieser Stufe bestätigt sie, ein Fehler senkt sie gleich um eins
  if (l.geschaetzt && aufgabe.stufe >= l.stufe) {
    if (ergebnis.richtig && ergebnis.ersterVersuch) delete l.geschaetzt;
    else { l.stufe = Math.max(min || 1, l.stufe - 1); if (l.stufe === (min || 1)) delete l.geschaetzt; }
  }
  if (ergebnis.richtig && ergebnis.ersterVersuch) {
    // Zwei richtige in Folge (beim ersten Versuch) → nächste Stufe, auch wenn das Item eine niedrigere Stufe fragte
    l.sicher++;
    if (l.sicher >= 2 && l.stufe < 3) { l.stufe++; l.sicher = 0; aufgestiegen = true; } else if (l.stufe === 3) l.sicher = Math.min(l.sicher, 3);
  } else {
    l.sicher = 0;
    // Ein Fehler: kommt als zweite, dritte oder vierte Aufgabe danach zurück – in anderer Form und mit anderem Wort
    stand.wiederholen.push({ thema: aufgabe.thema, stufe: aufgabe.stufe, format: aufgabe.format, wort: aufgabe.wort, faellig: stand.zaehler + 1 + Math.floor((rng || Math.random)() * 3) });
  }
  return { aufgestiegen, stufe: l.stufe };
}

// Lernbericht nach dem Lauf: je geübtem Thema die Sterne des Lernstands (keine Prozente, keine Noten).
// Ergebnis: [{ id, name, emoji, stufe, richtig, fehler, tipp }] – zuerst die Themen mit Fehlern.
export function themenBericht(run, profil, themen) {
  const ergebnis = run.aufgaben?.ergebnis || {};
  return Object.entries(ergebnis).map(([id, [richtig, fehler]]) => {
    const t = themen.themen.find((x) => x.id === id);
    if (!t) return null;
    const stufe = lernstandVon(profil, id).stufe;
    return { id, name: t.name, stufe, richtig, fehler, tipp: t.regeln[Math.min(stufe, t.regeln.length) - 1]?.text || '' };
  }).filter(Boolean).sort((a, b) => b.fehler - a.fehler || a.name.localeCompare(b.name));
}
