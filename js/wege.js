// Wege auf der Reisekarte (WEGE.md), ohne Darstellung und testbar: Jeden Morgen wählt man den nächsten Halt.
// Fest bleiben Tag 1 und die Tage der Anführer (5 und 10); dazwischen gibt es drei Bahnen (0 oben, 1 Mitte, 2 unten).
// Der Halt ersetzt die Begegnung am Morgen, der Kampf am Abend bleibt.

import { kapitelVon } from './logic.js';

export const ABSCHNITTE = [[2, 3, 4], [6, 7, 8, 9], [12, 13, 14], [17, 18, 19]]; // ab Tag 11: Kapitel 2, ab Tag 16: Aldamar

// name, text: auf der Reisekarte; lohn: was man bekommen kann
export const HALTE = {
  begegnung: { name: 'Begegnung', text: 'Am Wegesrand braucht jemand deine Hilfe.', lohn: 'Du suchst dir aus, wem du hilfst.' },
  brief: { name: 'Brief', text: 'Ein Brief ist für dich angekommen. Lies genau!', lohn: 'Jede richtige Antwort bringt etwas.' },
  haendler: { name: 'Händler', text: 'Ein fahrender Händler lässt mit sich feilschen.', lohn: 'Ein guter Gegenstand zum halben Preis.' },
  feuer: { name: 'Lagerfeuer', text: 'Hier kannst du dich ausruhen.', lohn: 'Ein verlorenes Herz zurück oder Glanz für deinen Rucksack.' },
  schatz: { name: 'Schatztruhe', text: 'Eine Truhe mit drei Schlössern. Jedes Schloss ist eine Aufgabe.', lohn: 'Gold und ein seltener Gegenstand.' },
  elite: { name: 'Starker Ork', text: 'Vorsicht! Heute Abend wartet ein besonders starker Ork.', lohn: 'Nach dem Sieg suchst du dir einen von drei besonderen Gegenständen aus.' },
};

export const ELITE = { staerke: 1.3, mitFalle: 1.15, auswahl: 3 }; // Faktor auf das Gegner-Gold; mitFalle: die Aufgabe am Morgen ist gelöst
export const ELITE_NAME = { kleinwurzel: 'Kesselräuber', hrossmark: 'Wolfspelz-Krieger', duramar: 'Stollen-Hauptmann', aldamar: 'Belagerer' }; // Bilder: assets/ui/stark/<gebiet>.webp
export const SCHATZ = { schloesser: 3, gold: 2 };
export const HAENDLER_AUSWAHL = 3;
export const halberPreis = (d) => Math.max(1, Math.floor(d.preis / 2));

const mische = (a, rng) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

// Halte je Abschnitt: höchstens ein starker Ork
const VORRAT = [
  ['elite', 'feuer', 'schatz', 'haendler', 'brief', 'brief', 'begegnung', 'begegnung', 'begegnung'],
  ['elite', 'feuer', 'feuer', 'schatz', 'schatz', 'haendler', 'haendler', 'brief', 'brief', 'begegnung', 'begegnung', 'begegnung'],
];

// Das Wegenetz ist auf assets/ui/reisekarte-wege.webp gemalt (1920 × 1080, Skizze: tools/wegvorlage.mjs)
export const KARTE = [1920, 1080];
// Plätze je Tag (Bahn oben, Mitte, unten) in px; Tag 1, 5 und 10 haben nur einen
export const PLAETZE = {
  1: [[125, 600]],
  2: [[335, 330], [350, 590], [320, 845]], 3: [[545, 285], [565, 545], [530, 825]], 4: [[750, 345], [770, 600], [735, 850]],
  5: [[960, 560]],
  6: [[1140, 310], [1150, 570], [1135, 830]], 7: [[1320, 350], [1330, 600], [1310, 860]],
  8: [[1495, 300], [1510, 555], [1490, 820]], 9: [[1665, 395], [1680, 625], [1660, 855]],
  10: [[1835, 520]],
  // Kapitel 2 (assets/ui/reisekarte-duramar.webp)
  11: [[170, 620]],
  12: [[560, 300], [580, 590], [545, 875]], 13: [[940, 270], [965, 560], [930, 860]], 14: [[1320, 310], [1340, 600], [1310, 880]],
  15: [[1720, 560]],
  // Aldamar (assets/ui/reisekarte-aldamar.webp): derselbe Wegeplan
  16: [[170, 620]],
  17: [[560, 300], [580, 590], [545, 875]], 18: [[940, 270], [965, 560], [930, 860]], 19: [[1320, 310], [1340, 600], [1310, 880]],
  20: [[1720, 560]],
};
// Feste Verbindungen von einem Tag zum nächsten: [von, nach]. Kein Weg kreuzt einen anderen.
export const KANTEN = {
  1: [[0, 0], [0, 1], [0, 2]], 2: [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2]], 3: [[0, 0], [0, 1], [1, 1], [2, 1], [2, 2]], 4: [[0, 0], [1, 0], [2, 0]],
  5: [[0, 0], [0, 1], [0, 2]], 6: [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2]], 7: [[0, 0], [0, 1], [1, 1], [2, 1], [2, 2]],
  8: [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2]], 9: [[0, 0], [1, 0], [2, 0]],
  11: [[0, 0], [0, 1], [0, 2]], 12: [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2]], 13: [[0, 0], [0, 1], [1, 1], [2, 1], [2, 2]], 14: [[0, 0], [1, 0], [2, 0]],
  16: [[0, 0], [0, 1], [0, 2]], 17: [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2]], 18: [[0, 0], [0, 1], [1, 1], [2, 1], [2, 2]], 19: [[0, 0], [1, 0], [2, 0]],
};

function abschnitt(tage, vorrat, rng) {
  for (let versuch = 0; versuch < 3000; versuch++) {
    const beutel = mische(vorrat, rng), plan = {};
    tage.forEach((tag, i) => {
      const kanten = tag === tage.at(-1) ? [[1], [1], [1]] : [0, 1, 2].map((b) => KANTEN[tag].filter(([von]) => von === b).map(([, nach]) => nach)); // am Ende laufen alle Wege beim Anführer zusammen
      plan[tag] = [0, 1, 2].map((bahn) => ({ bahn, art: beutel[i * 3 + bahn], zu: kanten[bahn] }));
    });
    if (abschnittGut(tage, plan)) return plan;
  }
  throw new Error('Kein gültiger Wegeplan');
}

// Regeln: kein Tag mit zwei gleichen Halten (außer Begegnungen), nie zweimal dasselbe Besondere hintereinander,
// der starke Ork nicht am ersten Tag, und man kommt immer an ihm vorbei; am letzten Tag brennt ein Lagerfeuer.
export function abschnittGut(tage, plan) {
  const besonders = (art) => art !== 'begegnung';
  if (!plan[tage.at(-1)].some((n) => n.art === 'feuer')) return false;
  if (plan[tage[0]].some((n) => n.art === 'elite')) return false;
  for (const [i, tag] of tage.entries()) {
    const arten = plan[tag].map((n) => n.art);
    if (new Set(arten).size < 2 || arten.filter(besonders).length !== new Set(arten.filter(besonders)).size) return false;
    if (i + 1 === tage.length) continue;
    for (const n of plan[tag]) {
      const ziele = n.zu.map((b) => plan[tage[i + 1]].find((m) => m.bahn === b));
      if (ziele.every((z) => z.art === 'elite')) return false;
      if (besonders(n.art) && ziele.some((z) => z.art === n.art)) return false;
    }
  }
  return true;
}

// Die ersten Läufe eines Kindes: ein Weg, der sich in jedem Gebiet nur einmal gabelt
function einfacherPlan(rng, kapitel) {
  const ein = (art, zu) => [{ bahn: 1, art, zu }];
  const gabel = (a, b) => mische([a, b], rng).map((art, i) => ({ bahn: i * 2, art, zu: [1] }));
  if (kapitel === 2) return { 12: ein('begegnung', [0, 2]), 13: gabel('schatz', 'feuer'), 14: ein('haendler', [1]),
    17: ein('begegnung', [0, 2]), 18: gabel('brief', 'feuer'), 19: ein('schatz', [1]) };
  return {
    2: ein('begegnung', [0, 2]), 3: gabel('schatz', 'begegnung'), 4: ein('brief', [1]),
    6: ein('begegnung', [0, 2]), 7: gabel('elite', 'feuer'), 8: ein('haendler', [1]), 9: ein('begegnung', [1]),
  };
}

// Plan für einen ganzen Lauf: { plan: { tag: [{ bahn, art, zu: [Bahnen am nächsten Tag] }] }, gegangen: { tag: bahn } }
export function erzeugeWege(rng = Math.random, einfach = false, kapitel = 1) {
  const teile = ABSCHNITTE.map((t) => [t, VORRAT[t.length === 4 ? 1 : 0]]).filter(([t]) => kapitelVon(t[0]) === kapitel);
  const plan = einfach ? einfacherPlan(rng, kapitel) : Object.assign({}, ...teile.map(([t, v]) => abschnitt(t, v, rng)));
  return { plan, gegangen: {} };
}

// Läufe in Kapitel 2, die vor Aldamar begonnen haben, bekommen die fehlenden Wege dazu
export function ergaenzeWege(run) {
  if (run.kapitel !== 2 || !run.wege?.plan || run.wege.plan[17]) return;
  const { plan } = erzeugeWege(Math.random, false, 2);
  for (const t of [17, 18, 19]) run.wege.plan[t] = plan[t];
}

// Welche Halte stehen heute zur Wahl? Am Anfang eines Abschnitts alle, sonst die, zu denen der gestrige Halt führt.
export function wahlAn(wege, tag) {
  const heute = wege?.plan[tag];
  if (!heute) return [];
  const gestern = wege.plan[tag - 1]?.find((n) => n.bahn === wege.gegangen[tag - 1]);
  return gestern ? heute.filter((n) => gestern.zu.includes(n.bahn)) : heute;
}

// Welche Halte sind ab diesem Tag noch erreichbar? Ergebnis: Set aus „tag-bahn“
export function erreichbar(wege, tag) {
  const aus = new Set();
  for (const tage of ABSCHNITTE.filter(([t]) => wege.plan[t])) {
    let bahnen = null;
    for (const t of tage.filter((x) => x >= tag)) {
      const da = bahnen ? wege.plan[t].filter((n) => bahnen.includes(n.bahn)) : wahlAn(wege, t);
      da.forEach((n) => aus.add(`${t}-${n.bahn}`));
      bahnen = da.flatMap((n) => n.zu);
    }
  }
  return aus;
}

// Den Halt für heute festlegen: ersetzt den Schritt „weg“ am Morgen. Ergebnis: der Halt oder null (nicht erreichbar)
export function geheWeg(run, bahn) {
  const n = wahlAn(run.wege, run.day).find((x) => x.bahn === bahn);
  if (!n) return null;
  run.wege.gegangen[run.day] = bahn;
  run.queue = run.queue.filter((s) => s !== 'weg');
  run.queue.push(['begegnung', 'brief'].includes(n.art) ? n.art : `halt-${n.art}`);
  if (n.art === 'elite') run.elite = { tag: run.day, falle: null }; // null: Aufgabe noch offen
  return n;
}

export const eliteHeute = (run) => !!run.elite && run.elite.tag === run.day;
export const eliteFaktor = (run) => (!eliteHeute(run) ? 1 : run.elite.falle ? ELITE.mitFalle : ELITE.staerke);

// Seltene oder epische Gegenstände für Händler und Beute (aus dem Angebot des Gebiets, ohne Taschen)
export function besondere(pool, anzahl, rng = Math.random, seltenheiten = ['selten', 'episch']) {
  return mische(pool.filter((d) => seltenheiten.includes(d.seltenheit) && d.art !== 'tasche'), rng).slice(0, anzahl).map((d) => d.id);
}

// Lagerfeuer: Glanz für alles im Rucksack (hält bis zum Ende der nächsten Nacht)
export function glanzFuerAlle(run) {
  for (const p of run.items) if (p.area === 'bag' && !p.id.startsWith('begleiter-')) p.glanz = 1;
}
