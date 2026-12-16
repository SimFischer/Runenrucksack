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
