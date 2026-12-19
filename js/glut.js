// Glutstufen und Endlos-Wacht (ohne Darstellung, testbar).
//
// Glutstufen (wie die Aufstiegsstufen anderer Spiele): Wer eine Reise gewinnt, schaltet die nächste Stufe frei (bis 10).
// Jede Stufe legt eine Erschwernis auf alle früheren drauf. Die Lernaufgaben werden davon nie schwerer.
// Lohn: Im Runenbeutel liegen öfter legendäre Dinge und Skins, und nach einer gewonnenen Reise ab Glut 1 wartet
// am Anfang der nächsten Reise ein Runenbeutel.
//
// Endlos-Wacht: Nach dem Sieg über den letzten Anführer kann man weiterkämpfen, Nacht für Nacht. Der Tag bleibt der
// letzte der Reise (Laden, Gold, Gegnerausrüstung wie dort), aber die Orks werden jede Nacht stärker. Jede fünfte
// Nacht kommt ein Wächter (der Anführer des letzten Gebiets); wer ihn besiegt, bekommt einen Runenbeutel.
// Die wütenden Orks (js/herausforderung.js) gibt es in der Wacht nicht: Hier zählt, wie gut der Rucksack ist.
// Glutstufe und Wacht-Rekord bleiben nur auf diesem Gerät (nicht im Heldencode).

export const GLUT_MAX = 10;
export const GLUT = [
  null,
  { text: 'Die Orks haben mehr Leben.', ork: 0.1 },
  { text: 'Beim Händler kostet alles 1 Gold mehr.', preis: 1 },
  { text: 'Du beginnst mit 4 Gold weniger.', startGold: -4 },
  { text: 'Starke Orks sind noch stärker.', stark: 0.15 },
  { text: 'Du hast ein Herz weniger.', herzen: -1 },
  { text: 'Die Orks haben noch mehr Leben.', ork: 0.1 },
  { text: 'Jeden Morgen bekommst du 1 Gold weniger.', einkommen: -1 },
  { text: 'Die Anführer sind stärker.', boss: 0.2 },
  { text: 'Neu würfeln kostet 1 Gold mehr.', wuerfel: 1 },
  { text: 'Alle Orks sind noch einmal stärker.', ork: 0.15, boss: 0.1, stark: 0.1 },
];

// Alle Erschwernisse bis zur Stufe g zusammengezählt
export function glutWerte(g = 0) {
  const w = { ork: 0, preis: 0, startGold: 0, stark: 0, herzen: 0, einkommen: 0, boss: 0, wuerfel: 0 };
  for (let i = 1; i <= Math.min(g || 0, GLUT_MAX); i++) for (const [k, v] of Object.entries(GLUT[i])) if (k !== 'text') w[k] += v;
  return w;
}
export const glutVon = (run) => (run && !run.tutorial && !run.woche ? run.glut || 0 : 0);
// Kraft der Orks durch die Glut (Leben mal Kraft, Wirkung der Gegenstände halb so stark: js/battle.js). art: nacht | stark | boss
export function glutKraft(run, art = 'nacht') {
  const w = glutWerte(glutVon(run));
  return 1 + w.ork + (art === 'boss' ? w.boss : 0) + (art === 'stark' ? w.stark : 0);
}
export const glutPreis = (run) => glutWerte(glutVon(run)).preis;
export const glutWuerfel = (run) => glutWerte(glutVon(run)).wuerfel;
export const glutEinkommen = (run) => glutWerte(glutVon(run)).einkommen;

// Beutel-Gewichte mit Glut: je Stufe etwas öfter legendär und Skin
export function glutGewicht(gewicht, g = 0) {
  return { ...gewicht, legendaer: gewicht.legendaer + 0.5 * g, skin: gewicht.skin + 0.6 * g };
}

// Nach einer gewonnenen Reise auf der höchsten freien Stufe: die nächste wird frei. Gibt die neue Stufe zurück (oder 0).
export function glutNachSieg(profil, run) {
  if (!run || run.tutorial || run.woche || run.over !== 'won') return 0;
  const frei = profil.glutFrei || 0, g = run.glut || 0;
  if (g < frei || frei >= GLUT_MAX) return 0;
  profil.glutFrei = frei + 1;
  return profil.glutFrei;
}

// ---------- Endlos-Wacht ----------

export const WACHT = { waechterAlle: 5, kraft: 0.15, kraft2: 0.01 };
// Kraft der Orks in Nacht n der Wacht (n ab 1): wächst erst langsam, dann immer schneller
export const wachtKraft = (n) => 1 + WACHT.kraft * n + WACHT.kraft2 * n * n;
export const istWaechter = (n) => n > 0 && n % WACHT.waechterAlle === 0;
// Die Nacht, die als Nächstes kommt
export const wachtNacht = (run) => (run?.wacht ? run.wacht.nacht + 1 : 0);
export const wachtMoeglich = (run) => !!run && run.over === 'won' && !run.tutorial && !run.woche && !run.wacht;

// Die Wacht beginnt: Lauf geht weiter, alle Herzen voll, der nächste Morgen bricht an
export function starteWacht(run, herzen) {
  run.over = null;
  run.wacht = { nacht: 0, siege: 0 };
  run.hearts = herzen;
  run.queue = [];
}

// Gegner der nächsten Nacht: jede fünfte ein Wächter (Anführer), sonst ein gewöhnlicher Ork des letzten Gebiets
export function wachtGegner(run, region, enemies, rng = Math.random) {
  const n = wachtNacht(run), byId = (id) => enemies.find((e) => e.id === id);
  if (istWaechter(n)) return { ...byId(region.boss), waechter: true };
  return byId(region.gegner[Math.floor(rng() * region.gegner.length)]);
}

// Rekord merken. Gibt true zurück, wenn es ein neuer Rekord ist.
export function merkeWacht(profil, run) {
  const s = run.wacht?.siege || 0;
  if (s <= (profil.wachtRekord || 0)) return false;
  profil.wachtRekord = s;
  return true;
}

// Schritt für Schritt freischalten (Simon, 19.12.2026): erst Rucksack, Laden, Kampf.
// Artefakte ab der zweiten Reise, Endlos-Wacht und Glut nach dem ersten Sieg. Das Info-Feld ist bis dahin einfach.
export const artefakteFrei = (profil) => !!profil?.artefakteFrei || (profil?.stats?.laeufe || 0) >= 1;
export const wachtFrei = (profil) => !!profil?.wachtFrei || (profil?.glutFrei || 0) > 0;
// Nach einem Lauf: was jetzt neu ist (und merken). vorher: { artefakte, wacht } vor dem Abschluss des Laufs
export function neueStufen(profil, run, vorher) {
  if (!run || run.tutorial || run.woche) return {};
  profil.artefakteFrei = true;
  if (run.over === 'won') profil.wachtFrei = true;
  return { artefakte: !vorher.artefakte, wacht: run.over === 'won' && !vorher.wacht };
}
// Das nächste Ziel, am Ende jedes Laufs: eine klare Aussicht
export function naechstesZiel(profil) {
  if (!artefakteFrei(profil)) return 'Beende deine erste Reise. Dann wählst du ab der nächsten Reise ein Artefakt.';
  if (!wachtFrei(profil)) return 'Schaffe eine ganze Reise. Dann warten die Endlos-Wacht und die erste Glutstufe.';
  const g = profil.glutFrei || 0;
  if (g < GLUT_MAX) return `Gewinne eine Reise auf Glut ${g}. Dann ist Glut ${g + 1} frei, und nach dem Sieg wartet ein Runenbeutel.`;
  return `Schlage deinen Rekord in der Endlos-Wacht: ${profil.wachtRekord || 0} Nächte.`;
}
