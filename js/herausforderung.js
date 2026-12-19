// Wütende Orks: Ist der Rucksack so stark, dass der Kampf schon vorher entschieden wäre, wird der Ork stärker – gerade so
// weit, dass es knapp wird. Richtig gelöste Grammatik (Rüstungsfehler, Satzzauber) gibt dann den Ausschlag.
// Schwächer wird ein Ork dadurch nie: Wer sich schwertut, merkt davon nichts. Nicht im Tutorial und nicht bei der
// Rune der Woche (dort kämpfen alle gegen genau denselben Gegner).
import { Battle, runToEnd } from './battle.js';

// Vorsprung am Ende des Kampfes ohne Grammatik: Anteil des eigenen Lebens minus Anteil des Ork-Lebens (von, bis)
export const VORSPRUNG = {
  nacht: [-0.1, 0.25],       // knapp, aber machbar
  stark: [-0.12, 0.15],      // starker Ork
  boss: [-0.15, 0.1],        // Anführer: ohne Rüstungsfehler oder Satzzauber oft verloren
  minispiel: [-0.3, 0.2],    // unterwegs: lieber ausweichen
};
// Leben höchstens mal 4, die Wirkung der Gegenstände wächst halb so schnell (js/battle.js). Am ersten Tag kaum, am zweiten gebremst
export const kraftMax = (tag) => [1.5, 2.6][tag - 1] ?? 4;
export const WUETEND_AB = 1.2;   // ab hier sieht man es dem Ork an
// Unterwegs (js/minispiel.js) kostet eine richtig gelöste Aufgabe den Ork sofort einen Teil seines Lebens: so viel, dass der
// Kampf auch mit einem schwachen Rucksack meistens zu schaffen ist. Reicht selbst das nicht (Ergebnis 1), flieht der Ork.
export const ORK_SCHWAECHE = [0.35, 0.5, 0.65, 0.8, 0.9];
export function orkSchwaeche(spieler, gegner, proben = 6) {
  for (const anteil of ORK_SCHWAECHE) {
    let siege = 0;
    for (let i = 0; i < proben; i++) {
      const b = new Battle(spieler(), gegner());
      b.sides.enemy.hp -= Math.round(b.sides.enemy.maxHp * anteil);
      if (runToEnd(b) === 'win') siege++;
    }
    if (siege >= proben * 0.8) return anteil;
  }
  return 1;
}
export const WUETEND_GOLD = 2;   // Lohn für den Sieg über einen wütenden Ork

// spieler(), gegner(kraft): bauen jedes Mal frische Kämpfer (makeFighter). Ergebnis: Kraft des Orks, mindestens 1
export function orkKraft(spieler, gegner, art = 'nacht', tag = 5, rng = Math.random, proben = 3) {
  const [von, bis] = VORSPRUNG[art], ziel = von + rng() * (bis - von);
  const vorsprung = (k) => {
    let s = 0;
    for (let i = 0; i < proben; i++) {
      const b = new Battle(spieler(), gegner(k));
      runToEnd(b);
      const { player: p, enemy: e } = b.sides;
      s += Math.max(0, p.hp) / p.maxHp - Math.max(0, e.hp) / e.maxHp;
    }
    return s / proben;
  };
  if (vorsprung(1) <= ziel) return 1;
  let unten = 1, oben = kraftMax(tag);
  if (vorsprung(oben) > ziel) return oben;
  for (let i = 0; i < 6; i++) { const m = (unten + oben) / 2; if (vorsprung(m) > ziel) unten = m; else oben = m; }
  return Math.round(unten * 100) / 100;
}

// Mindest-Kampfdauer: Ein sehr starker Rucksack (z. B. mit Lieblingsstücken in Kapitel 2) würde den Ork in wenigen
// Sekunden umhauen – dann bleibt keine Zeit für Satzzauber und Animation. Dauert der Kampf ohne Grammatik kürzer als
// DAUER.ziel, bekommen beide Seiten gleich viel mehr Leben. Am Ausgang ändert das fast nichts, nur an der Länge.
export const DAUER = { ziel: 12, max: 15, proben: 2, runden: 3 };
// Die Dauer wächst nicht genau mit dem Leben (der erste Treffer kommt erst nach dem Aufladen): darum in bis zu drei Schritten
export function dauerFaktor(spieler, gegner, proben = DAUER.proben) {
  let f = 1;
  for (let r = 0; r < DAUER.runden; r++) {
    let t = 0;
    for (let i = 0; i < proben; i++) { const p = spieler(), e = gegner(); verlaengere([p, e], f); const b = new Battle(p, e); runToEnd(b); t += b.time; }
    t /= proben;
    if (t >= DAUER.ziel * 0.9 || f >= DAUER.max) break;
    f = Math.min(DAUER.max, f * DAUER.ziel / Math.max(t, 0.5));
  }
  return Math.round(f * 100) / 100;
}
// Beide Kämpfer bekommen f-mal so viel Leben (Block und Startblock bleiben)
export function verlaengere(kaempfer, f) {
  if (f <= 1) return;
  for (const k of kaempfer) { k.maxHp = Math.round(k.maxHp * f); k.hp = Math.round(k.hp * f); }
}
