// „Die verstreuten Runen“ – Spielregeln ohne Bildschirm (testbar): welche Stationen es gibt, welche Wörter auf den
// Runensteinen stehen und was eine Station sagt, wenn ein Stein nicht zu ihr gehört.
import { fallSatz } from './aufgaben/themen.js';

import { RUNEN_MORGEN } from './logic.js';
export const RUNEN_TAGE = RUNEN_MORGEN; // am Morgen nach Tag 3 und nach Tag 7
export const RUNEN_ANZAHL = 8;

// Stationen je Art. figur: Platzhalter-Zeichnung (später Bild aus runen-stationen.png)
export const STATIONEN = {
  nomen: { name: 'Truhe', art: 'Nomen', figur: 'truhe', frage: 'Dinge, Lebewesen, Orte', eins: 'ein Nomen', hin: 'in die Truhe' },
  verb: { name: 'Schmiede', art: 'Verben', figur: 'schmiede', frage: 'Was tut jemand?', eins: 'ein Verb', hin: 'in die Schmiede' },
  adjektiv: { name: 'Farbenstand', art: 'Adjektive', figur: 'farben', frage: 'Wie ist etwas?', eins: 'ein Adjektiv', hin: 'an den Farbenstand' },
  artikel: { name: 'Siegelstein', art: 'Artikel', figur: 'siegel', frage: 'Begleiter vor dem Nomen', eins: 'ein Artikel', hin: 'zum Siegelstein' },
  pronomen: { name: 'Wegweiser', art: 'Pronomen', figur: 'wegweiser', frage: 'Steht für ein Nomen', eins: 'ein Pronomen', hin: 'zum Wegweiser' },
  N: { name: 'Erster Fall', art: 'Nominativ', figur: 'truhe', frage: 'Wer oder was?', eins: 'der Nominativ', hin: 'zum ersten Fall' },
  G: { name: 'Zweiter Fall', art: 'Genitiv', figur: 'siegel', frage: 'Wessen?', eins: 'der Genitiv', hin: 'zum zweiten Fall' },
  D: { name: 'Dritter Fall', art: 'Dativ', figur: 'schmiede', frage: 'Wem?', eins: 'der Dativ', hin: 'zum dritten Fall' },
  A: { name: 'Vierter Fall', art: 'Akkusativ', figur: 'farben', frage: 'Wen oder was?', eins: 'der Akkusativ', hin: 'zum vierten Fall' },
};

// Welche Stufe? 1: Nomen, Verben, Adjektive · 2: dazu Artikel und Pronomen · 3: die vier Fälle
// an(thema) – hat die Lehrkraft das Thema eingeschaltet; stufeVon(thema) – Lernstand 1–3
export function runenStufe(tag, an, stufeVon) {
  const wort = an('wortarten'), fall = an('faelle');
  if (!wort && !fall) return 0;
  if (tag >= RUNEN_TAGE[1] && fall && (stufeVon('faelle') >= 2 || !wort)) return 3;
  if (!wort) return 3;
  return tag >= RUNEN_TAGE[1] || stufeVon('wortarten') >= 2 ? 2 : 1;
}

export function stationenFuer(stufe) {
  if (stufe === 3) return ['N', 'G', 'D', 'A'];
  return stufe === 2 ? ['nomen', 'verb', 'adjektiv', 'artikel', 'pronomen'] : ['nomen', 'verb', 'adjektiv'];
}

const mische = (a, rng) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const leicht = (x) => (x.schwierigkeit || 1) <= 2;

// Runen: [{ wort, ziel, satz?, hilfe }] – ziel ist ein Schlüssel aus STATIONEN
export function runenWoerter(stufe, ws, rng = Math.random, anzahl = RUNEN_ANZAHL) {
  if (stufe === 3) return fallRunen(ws, rng, anzahl);
  const arten = stationenFuer(stufe);
  const quelle = {
    nomen: () => mische(ws.nomen.filter(leicht), rng).map((n) => ({ wort: n.wort, ziel: 'nomen', hilfe: `Man kann „${n.artikel}“ davorsetzen: ${n.artikel} ${n.wort}.` })),
    verb: () => mische(ws.verben.filter((v) => leicht(v) && v.infinitiv !== 'sein'), rng).map((v) => ({ wort: v.infinitiv, ziel: 'verb', hilfe: `Es sagt, was jemand tut: ich ${v.praesens.ich}.` })),
    adjektiv: () => mische(ws.adjektive.filter(leicht), rng).map((a) => ({ wort: a.positiv, ziel: 'adjektiv', hilfe: `Es sagt, wie etwas ist. Man kann es steigern: ${a.positiv}, ${a.komparativ}.` })),
    artikel: () => mische(['der', 'die', 'das', 'ein', 'eine'], rng).map((w) => ({ wort: w, ziel: 'artikel', hilfe: `„${w}“ begleitet ein Nomen: ${w} ${w.startsWith('d') ? { der: 'Zwerg', die: 'Elfe', das: 'Pferd' }[w] : w === 'ein' ? 'Helm' : 'Krone'}.` })),
    pronomen: () => mische(ws.kleinwoerter.pronomen, rng).map((w) => ({ wort: w, ziel: 'pronomen', hilfe: `„${w}“ steht für eine Person oder ein Nomen.` })),
  };
  const toepfe = Object.fromEntries(arten.map((a) => [a, quelle[a]()]));
  const aus = [];
  // erst jede Art einmal, dann reihum (Nomen, Verben, Adjektive kommen öfter als Artikel und Pronomen)
  const reihe = stufe === 2 ? ['nomen', 'verb', 'adjektiv', 'artikel', 'pronomen', 'nomen', 'verb', 'adjektiv', 'nomen', 'verb'] : ['nomen', 'verb', 'adjektiv'];
  for (let i = 0; aus.length < anzahl && i < 50; i++) {
    const r = toepfe[reihe[i % reihe.length]]?.shift();
    if (r && !aus.some((x) => x.wort.toLowerCase() === r.wort.toLowerCase())) aus.push(r);
  }
  return mische(aus, rng);
}

// Fälle: Jeder Stein trägt ein Satzglied, angezeigt im ganzen Satz („Der Zwerg gibt [dem Kind] einen Apfel.“)
function fallRunen(ws, rng, anzahl) {
  const teile = [];
  for (const roh of mische(ws.faelle, rng)) {
    const s = fallSatz(roh);
    const fragen = { N: 'Wer oder was', G: 'Wessen', D: 'Wem', A: 'Wen oder was' };
    for (const t of s.teile.filter((x) => x.fall)) teile.push({ wort: t.text, ziel: t.fall, satz: s.text, hilfe: `Frag so: „${fragen[t.fall]} …?“ – die Antwort ist „${t.text}“.` });
  }
  // jeden Fall möglichst gleich oft (Genitiv ist selten im Wortschatz)
  const aus = [];
  const frei = (t) => !aus.some((x) => x.satz === t.satz || x.wort.toLowerCase() === t.wort.toLowerCase());
  for (let runde = 0; aus.length < anzahl && runde < 10; runde++) {
    for (const f of ['N', 'D', 'A', 'G']) {
      const i = teile.findIndex((t) => t.ziel === f && frei(t));
      if (i >= 0 && aus.length < anzahl) aus.push(teile.splice(i, 1)[0]);
    }
  }
  for (const t of teile) if (aus.length < anzahl && frei(t)) aus.push(t);
  return mische(aus, rng);
}

// Was sagt eine Station zu einem falschen Stein?
export function falschText(rune, station) {
  return `„${rune.wort}“ gehört nicht ${STATIONEN[station].hin}. ${rune.hilfe} Es ist ${STATIONEN[rune.ziel].eins}.`;
}

// Bewertung am Ende: Gold je Stein, der beim ersten Versuch richtig abgegeben wurde. Ein besiegter Ork bringt nichts –
// er macht nur den Weg frei (absichtlich in Orks laufen soll sich nicht lohnen).
export const GOLD_JE_RUNE = 1, GOLD_JE_ORK = 0;
export function runenLohn(ersterVersuch, orksBesiegt) {
  return ersterVersuch * GOLD_JE_RUNE + orksBesiegt * GOLD_JE_ORK;
}
