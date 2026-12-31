// „Die verstreuten Runen“ – Spielregeln ohne Bildschirm (testbar): welche Stationen es gibt, welche Wörter auf den
// Runensteinen stehen und was eine Station sagt, wenn ein Stein nicht zu ihr gehört.
import { fallSatz } from './aufgaben/themen.js';
import { ADV, ADV_KARTEN, ATTR, ATTR_SAETZE, ATTR_WIE } from './aufgaben/klasse7-saetze.js';
import { ADVERBIAL, ADV_SINN, GLIEDSATZ } from './aufgaben/oberstufe-saetze.js';

import { RUNEN_MORGEN } from './logic.js';
export const RUNEN_TAGE = RUNEN_MORGEN; // am Morgen von Tag 5 und Tag 8
export const RUNEN_ANZAHL = 8;

// Stationen je Art. figur: Platzhalter-Zeichnung (später Bild aus runen-stationen.png)
export const STATIONEN = {
  nomen: { name: 'Truhe', art: 'Nomen', figur: 'truhe', frage: 'Dinge, Lebewesen, Orte', eins: 'ein Nomen', hin: 'zu den Nomen' },
  verb: { name: 'Schmiede', art: 'Verben', figur: 'schmiede', frage: 'Was tut jemand?', eins: 'ein Verb', hin: 'zu den Verben' },
  adjektiv: { name: 'Farbenstand', art: 'Adjektive', figur: 'farben', frage: 'Wie ist etwas?', eins: 'ein Adjektiv', hin: 'zu den Adjektiven' },
  artikel: { name: 'Siegelstein', art: 'Artikel', figur: 'siegel', frage: 'Begleiter vor dem Nomen', eins: 'ein Artikel', hin: 'zu den Artikeln' },
  pronomen: { name: 'Wegweiser', art: 'Pronomen', figur: 'wegweiser', frage: 'Steht für ein Nomen', eins: 'ein Pronomen', hin: 'zu den Pronomen' },
  N: { name: 'Erster Fall', art: 'Nominativ', figur: 'truhe', frage: 'Wer oder was?', eins: 'der Nominativ', hin: 'zum ersten Fall' },
  G: { name: 'Zweiter Fall', art: 'Genitiv', figur: 'siegel', frage: 'Wessen?', eins: 'der Genitiv', hin: 'zum zweiten Fall' },
  D: { name: 'Dritter Fall', art: 'Dativ', figur: 'schmiede', frage: 'Wem?', eins: 'der Dativ', hin: 'zum dritten Fall' },
  A: { name: 'Vierter Fall', art: 'Akkusativ', figur: 'farben', frage: 'Wen oder was?', eins: 'der Akkusativ', hin: 'zum vierten Fall' },
  // Klasse 7 und 8: adverbiale Bestimmungen und Attribute
  advT: { art: 'Zeit', figur: 'siegel', frage: ADV.T.frage, eins: 'eine adverbiale Bestimmung der Zeit', hin: 'zur Zeit' },
  advL: { art: 'Ort', figur: 'wegweiser', frage: ADV.L.frage, eins: 'eine adverbiale Bestimmung des Ortes', hin: 'zum Ort' },
  advM: { art: 'Art und Weise', figur: 'farben', frage: 'Wie? Womit?', eins: 'eine adverbiale Bestimmung der Art und Weise', hin: 'zur Art und Weise' },
  advK: { art: 'Grund', figur: 'schmiede', frage: ADV.K.frage, eins: 'eine adverbiale Bestimmung des Grundes', hin: 'zum Grund' },
  attrA: { art: ATTR.A, figur: 'farben', frage: 'der alte Turm', eins: 'ein Adjektivattribut', hin: 'zum Adjektivattribut' },
  attrG: { art: ATTR.G, figur: 'truhe', frage: 'der Turm des Königs', eins: 'ein Genitivattribut', hin: 'zum Genitivattribut' },
  attrP: { art: 'Präpositionales Attribut', figur: 'wegweiser', frage: 'der Turm am Fluss', eins: 'ein präpositionales Attribut', hin: 'zum präpositionalen Attribut' },
  attrR: { art: ATTR.R, figur: 'schmiede', frage: 'der Turm, der brennt', eins: 'ein Relativsatz', hin: 'zum Relativsatz' },
  attrX: { art: ATTR.X, figur: 'siegel', frage: 'Borga, die Schmiedin, …', eins: 'eine Apposition', hin: 'zur Apposition' },
  // Oberstufe: Adverbialsätze, Gliedsätze und rhetorische Mittel
  Kausalsatz: { art: 'Kausalsatz', figur: 'schmiede', frage: 'Grund', eins: 'ein Kausalsatz', hin: 'zum Kausalsatz' },
  Konditionalsatz: { art: 'Konditionalsatz', figur: 'siegel', frage: 'Bedingung', eins: 'ein Konditionalsatz', hin: 'zum Konditionalsatz' },
  Konzessivsatz: { art: 'Konzessivsatz', figur: 'truhe', frage: 'Gegengrund', eins: 'ein Konzessivsatz', hin: 'zum Konzessivsatz' },
  Finalsatz: { art: 'Finalsatz', figur: 'wegweiser', frage: 'Absicht', eins: 'ein Finalsatz', hin: 'zum Finalsatz' },
  Temporalsatz: { art: 'Temporalsatz', figur: 'farben', frage: 'Zeit', eins: 'ein Temporalsatz', hin: 'zum Temporalsatz' },
  Subjektsatz: { art: 'Subjektsatz', figur: 'truhe', frage: 'Wer oder was?', eins: 'ein Subjektsatz', hin: 'zum Subjektsatz' },
  Objektsatz: { art: 'Objektsatz', figur: 'farben', frage: 'Wen oder was?', eins: 'ein Objektsatz', hin: 'zum Objektsatz' },
  Attributsatz: { art: 'Attributsatz', figur: 'siegel', frage: 'Was für ein …?', eins: 'ein Attributsatz', hin: 'zum Attributsatz' },
  Adverbialsatz: { art: 'Adverbialsatz', figur: 'schmiede', frage: 'Wann? Warum? Wie?', eins: 'ein Adverbialsatz', hin: 'zum Adverbialsatz' },
  Metapher: { art: 'Metapher', figur: 'farben', frage: 'Bild ohne „wie“', eins: 'eine Metapher', hin: 'zur Metapher' },
  Vergleich: { art: 'Vergleich', figur: 'siegel', frage: 'Bild mit „wie“', eins: 'ein Vergleich', hin: 'zum Vergleich' },
  Alliteration: { art: 'Alliteration', figur: 'schmiede', frage: 'gleicher Anlaut', eins: 'eine Alliteration', hin: 'zur Alliteration' },
  Personifikation: { art: 'Personifikation', figur: 'truhe', frage: 'handelt wie ein Mensch', eins: 'eine Personifikation', hin: 'zur Personifikation' },
  Frage: { art: 'Rhetorische Frage', figur: 'wegweiser', frage: 'Frage ohne Antwort', eins: 'eine rhetorische Frage', hin: 'zur rhetorischen Frage' },
};

// Stufen der höheren Klassen, in der Reihenfolge der Besuche. thema: muss eingeschaltet sein; satz: der Stein zeigt seinen Satz
export const OBERE_STUFEN = {
  7: [{ stufe: 'adv', thema: 'adverbiale' }, { stufe: 'attr', thema: 'attribute' }, { stufe: 3, thema: 'faelle' }],
  11: [{ stufe: 'advsatz', thema: 'satzgefuege' }, { stufe: 'mittel', thema: 'stilmittel' }, { stufe: 'gliedsatz', thema: 'satzgefuege' }],
};
// Namen für die Lehrkraft und die Einleitung im Spiel
export const STUFEN_NAMEN = {
  1: 'Stufe 1: Nomen, Verben, Adjektive', 2: 'Stufe 2: dazu Artikel und Pronomen', 3: 'Die vier Fälle',
  adv: 'Adverbiale Bestimmungen', attr: 'Arten von Attributen', advsatz: 'Arten von Adverbialsätzen', mittel: 'Rhetorische Mittel', gliedsatz: 'Arten von Gliedsätzen',
};
export const STUFEN_TEXT = {
  1: 'Die Runensteine tragen Wörter. Bring jedes zu seiner Station', 2: 'Die Runensteine tragen Wörter. Bring jedes zu seiner Station', 3: 'Auf den Runensteinen stehen Nomen. Bring jedes zu seinem Fall',
  adv: 'Die Runensteine tragen adverbiale Bestimmungen. Was geben sie an? Bring sie zur passenden Station', attr: 'Die Runensteine tragen Attribute. Welche Art ist es? Bring sie zur passenden Station',
  advsatz: 'Die Runensteine tragen Adverbialsätze. Bring jeden zur passenden Station', gliedsatz: 'Die Runensteine tragen Nebensätze. Welches Satzglied ersetzen sie? Bring jeden zur passenden Station',
  mittel: 'Die Runensteine tragen rhetorische Mittel. Bring jedes zur passenden Station',
};
export const stufenDer = (klasse) => (OBERE_STUFEN[klasse] ? OBERE_STUFEN[klasse].map((s) => s.stufe) : [1, 2, 3]);
const MITTEL_RUNEN = {
  Metapher: ['Herz aus Stein', 'Strom der Zeit', 'Berg von Sorgen', 'Meer aus Fackeln', 'Mauer des Schweigens'],
  Vergleich: ['hart wie Stein', 'kalt wie Eis', 'stark wie ein Bär', 'rot wie Blut', 'schlau wie ein Fuchs'],
  Alliteration: ['Nacht und Nebel', 'Haus und Hof', 'Wind und Wetter', 'Kind und Kegel', 'Mann und Maus'],
  Personifikation: ['Der Wind flüstert', 'Der Berg ruft', 'Die Sonne lacht', 'Das Glück lächelt'],
  Frage: ['Wer mag schon Regen?', 'Bin ich ein Esel?', 'Muss das sein?', 'Kennt das nicht jeder?'],
};
const MITTEL_WIE = {
  Metapher: 'Ein Bild ersetzt die eigentliche Aussage, ohne das Wort „wie“.', Vergleich: 'Zwei Dinge werden mit „wie“ verglichen.',
  Alliteration: 'Die betonten Wörter beginnen mit demselben Laut.',
  Personifikation: 'Ein Ding oder die Natur handelt wie ein Mensch.', Frage: 'Niemand erwartet eine Antwort, denn sie ist schon klar.',
};
const STATIONEN_OBEN = {
  adv: ['advT', 'advL', 'advM', 'advK'], attr: ['attrA', 'attrG', 'attrP', 'attrR', 'attrX'],
  advsatz: ['Kausalsatz', 'Konditionalsatz', 'Konzessivsatz', 'Finalsatz', 'Temporalsatz'], gliedsatz: ['Subjektsatz', 'Objektsatz', 'Attributsatz', 'Adverbialsatz'],
  mittel: ['Metapher', 'Vergleich', 'Alliteration', 'Personifikation', 'Frage'],
};
// Steine der höheren Klassen. {…} im Satz ist der Text auf dem Stein
function obereSteine(stufe) {
  const ausSatz = (s, ziel, hilfe) => ({ wort: s.match(/\{(.+)\}/)[1], ziel, satz: s.replace(/[{}]/g, ''), hilfe });
  if (stufe === 'adv') return Object.entries(ADV_KARTEN).flatMap(([a, l]) => l.map((wort) => ({ wort, ziel: 'adv' + a, hilfe: `Man fragt danach: „${ADV[a].frage}“` })));
  if (stufe === 'attr') return ATTR_SAETZE.map((z) => ausSatz(z.satz, 'attr' + z.art, `Es gehört zu „${z.nomen}“. ${ATTR_WIE[z.art].replace(/: [^:]+$/, '.')}`));
  if (stufe === 'advsatz') return ADVERBIAL.filter((z) => STATIONEN_OBEN.advsatz.includes(z.art)).map((z) => ausSatz(z.satz, z.art, `Der Nebensatz nennt ${ADV_SINN[z.art]}.`));
  if (stufe === 'gliedsatz') return GLIEDSATZ.map((z) => ausSatz(z.satz, z.art, `Frag so: „${z.probe}“`));
  return Object.entries(MITTEL_RUNEN).flatMap(([ziel, l]) => l.map((wort) => ({ wort, ziel, hilfe: MITTEL_WIE[ziel] })));
}

// Welche Stufe? 1: Nomen, Verben, Adjektive · 2: dazu Artikel und Pronomen · 3: die vier Fälle
// an(thema) – hat die Lehrkraft das Thema eingeschaltet; stufeVon(thema) – Lernstand 1–3
// klasse 7 und 11: eigene Stufen (OBERE_STUFEN), bei jedem Besuch die nächste, deren Thema eingeschaltet ist
export function runenStufe(tag, an, stufeVon, klasse = 5) {
  const oben = (OBERE_STUFEN[klasse] || []).filter((s) => an(s.thema));
  if (oben.length) return oben[RUNEN_TAGE.filter((t) => t < tag).length % oben.length].stufe;
  const wort = an('wortarten'), fall = an('faelle');
  if (!wort && !fall) return 0;
  if (tag >= RUNEN_TAGE[1] && fall && (stufeVon('faelle') >= 2 || !wort)) return 3;
  if (!wort) return 3;
  return tag >= RUNEN_TAGE[1] || stufeVon('wortarten') >= 2 ? 2 : 1;
}

export function stationenFuer(stufe) {
  if (STATIONEN_OBEN[stufe]) return STATIONEN_OBEN[stufe];
  if (stufe === 3) return ['N', 'G', 'D', 'A'];
  return stufe === 2 ? ['nomen', 'verb', 'adjektiv', 'artikel', 'pronomen'] : ['nomen', 'verb', 'adjektiv'];
}

const mische = (a, rng) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const leicht = (x) => (x.schwierigkeit || 1) <= 2;

// Runen: [{ wort, ziel, satz?, hilfe }] – ziel ist ein Schlüssel aus STATIONEN
export function runenWoerter(stufe, ws, rng = Math.random, anzahl = RUNEN_ANZAHL) {
  if (stufe === 3) return fallRunen(ws, rng, anzahl);
  const arten = stationenFuer(stufe);
  if (STATIONEN_OBEN[stufe]) { // reihum aus jeder Art, jeder Satz nur einmal
    const alle = mische(obereSteine(stufe), rng), reihe = mische(arten, rng), aus = [];
    for (let i = 0; aus.length < anzahl && i < 60; i++) {
      const j = alle.findIndex((r) => r.ziel === reihe[i % reihe.length]);
      if (j >= 0) aus.push(alle.splice(j, 1)[0]);
    }
    return mische(aus, rng);
  }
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
