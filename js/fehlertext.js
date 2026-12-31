// Fehlertexte (Transfer): Pip, Fenwicks Lehrling, hat Sätze in sein Schreibheft geschrieben. In jedem Satz steckt ein Fehler
// aus einem anderen Thema (Rechtschreibung, Groß/klein, Fälle, das/dass, Stil …). Das Kind tippt die Fehler an und verbessert sie.
// Ohne Darstellung und testbar; die Sätze kommen aus den Aufgaben-Erzeugern im Format „fehler“ (modus „verbessern“).

import { erzeugeInhalt } from './aufgaben/themen.js';
import { themaAn, maxStufe, stufeFuer } from './aufgaben/wahl.js';

export const FEHLERTEXT = { saetze: 3, goldJeFehler: 1, goldFehlerlos: 2 };

const mische = (a, rng) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

// Ein Satz mit genau einem Fehler zu diesem Thema (oder null)
function satzZu(themen, t, { ws, rng, profil, einst, benutzt }) {
  const min = einst?.min?.[t.id] || 1, max = Math.max(1, maxStufe(einst, t.id));
  const ziel = stufeFuer(profil, einst, t.id, [1, 3]);
  const stufen = [1, 2, 3].filter((s) => s >= min && s <= max && t.stufen[s - 1]?.formate.includes('fehler')).sort((a, b) => Math.abs(a - ziel) - Math.abs(b - ziel));
  for (const s of stufen) {
    for (let v = 0; v < 3; v++) {
      try {
        const x = erzeugeInhalt(themen, t.id, s, { ws, rng, klasse: einst?.klassenstufe, felder: [], benutzt: new Set(benutzt[t.id] || []) }, 'fehler');
        if (x.format === 'fehler' && x.modus === 'verbessern' && x.woerter?.length && x.ziele?.length === 1 && x.optionen?.length >= 2) return x;
      } catch { /* dieses Wort passt nicht – nächster Versuch */ }
    }
  }
  return null;
}

// opts: { themen (themen.json), ws, rng, profil, einst, benutzt (run.aufgaben.benutzt), anzahl }
// Ergebnis: { saetze: [{ thema, stufe, regel, merke, wort, woerter, ziel, richtig, optionen, satzEnde }] } oder null
export function erzeugeFehlertext(opts) {
  const { themen, rng = Math.random, einst } = opts;
  const anzahl = opts.anzahl || FEHLERTEXT.saetze;
  const kandidaten = mische(themen.themen.filter((t) => !t.spiel && themaAn(einst, t.id) && t.stufen.some((s) => s.formate.includes('fehler'))), rng);
  // Oberstufe: In jedem Fehlertext steckt ein Satz mit „das“ oder „dass“ (häufigster Fehler)
  if (einst?.klassenstufe >= 11) kandidaten.sort((a, b) => (b.id === 'dass') - (a.id === 'dass'));
  const saetze = [];
  // erst jedes Thema einmal, dann notfalls ein Thema doppelt
  for (const runde of [0, 1]) {
    for (const t of kandidaten) {
      if (saetze.length >= anzahl) break;
      if (runde === 0 && saetze.some((s) => s.thema === t.id)) continue;
      const x = satzZu(themen, t, { ...opts, rng, benutzt: opts.benutzt || {} });
      if (!x || saetze.some((s) => s.wort === x.wort)) continue;
      const i = x.ziele[0], richtig = x.korrektur[i], w = x.woerter[i];
      // Satzzeichen am falschen Wort (z. B. „anscheinend.“) bleibt stehen, verbessert wird nur das Wort
      const falsch = x.optionen.find((o) => o === w) || x.optionen.find((o) => o !== richtig && w.includes(o)) || w, k = w.indexOf(falsch);
      const woerter = [...x.woerter]; woerter[i] = falsch;
      saetze.push({ thema: x.thema, stufe: x.stufe, regel: x.regel, merke: x.merke, wort: x.wort, woerter, ziel: i, richtig, optionen: x.optionen,
        vor: k > 0 ? w.slice(0, k) : '', nach: k >= 0 ? w.slice(k + falsch.length) : '', satzEnde: x.satzEnde || '.' });
    }
  }
  return saetze.length >= 2 ? { saetze: mische(saetze, rng) } : null;
}

// Gold für einen fertigen Fehlertext: je Fehler, der gleich beim ersten Versuch verbessert wurde, und alles fehlerlos
export const fehlertextGold = (ersteVersuche, anzahl, fehlerlos) => ersteVersuche * FEHLERTEXT.goldJeFehler + (fehlerlos && ersteVersuche === anzahl ? FEHLERTEXT.goldFehlerlos : 0);
