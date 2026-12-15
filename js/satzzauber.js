// Satzzauber im Kampf (ohne Darstellung, testbar): Einmal pro Kampf legt das Kind aus Karten einen Satz, und genau das
// passiert. Der Fall entscheidet, wer etwas tut und wen es trifft: „Den Ork beißt der Fuchs“ hilft, „Den Fuchs beißt der Ork“
// nicht. Nur der Nominativ zählt, nicht die Stellung im Satz; wer den Satz mit dem Objekt beginnt, zaubert sogar stärker.
// Stufe 1: Helfer mit „der“ · Stufe 2: auch die, das, Mehrzahl und der Dativ als Falle · Stufe 3: Adjektive, „helfen“ mit Dativ
import { themaAn } from './aufgaben/wahl.js';

export const THEMA_ZAUBER = 'faelle';
export const ZAUBER = {
  abTag: 2,          // am ersten Tag gibt es genug Neues
  laden: 2.5,        // Kampfsekunden, bis der Zauber bereit ist
  schaden: 0.14,     // Anteil des Lebens; geht am Block vorbei
  block: 0.2, heilung: 0.16,
  betaeubung: 1.6,   // Sekunden
  umgestellt: 1.25, zweiterVersuch: 0.5,
  ausgleich: 1.05,   // dafür tragen die Gegner etwas mehr im Rucksack
};
export const zauberAn = (run, einst) => !run.tutorial && run.day >= ZAUBER.abTag && themaAn(einst, THEMA_ZAUBER);

// nom/akk: Einzahl; mz: Mehrzahl (ohne Artikel). Bilder: assets/ui/helfer/<id>.webp (vier Posen, Blick nach rechts).
// masse: Größe auf der Bühne; fern: schießt, statt hinzulaufen; fliegt: kommt im Bogen von oben; ab: Stufe
export const HELFER = [
  { id: 'fuchs', nom: 'der Fuchs', akk: 'den Fuchs', mz: 'Füchse', masse: 1 },
  { id: 'igel', nom: 'der Igel', akk: 'den Igel', mz: 'Igel', masse: 0.85 },
  { id: 'zauberer', nom: 'der Zauberer', akk: 'den Zauberer', mz: 'Zauberer', masse: 1.35, fern: 'blitz' },
  { id: 'zwerg', nom: 'der Zwerg', akk: 'den Zwerg', mz: 'Zwerge', masse: 1.05 },
  { id: 'adler', nom: 'der Adler', akk: 'den Adler', mz: 'Adler', masse: 1.25, fliegt: true },
  { id: 'rabe', nom: 'der Rabe', akk: 'den Raben', mz: 'Raben', masse: 0.85, fliegt: true, ab: 2 },
  { id: 'falke', nom: 'der Falke', akk: 'den Falken', mz: 'Falken', masse: 0.9, fliegt: true, ab: 2 },
  { id: 'baer', nom: 'der Bär', akk: 'den Bären', mz: 'Bären', masse: 1.45, ab: 2 },
  { id: 'baumriese', nom: 'der Baumriese', akk: 'den Baumriesen', mz: 'Baumriesen', masse: 1.45, ab: 2 },
  { id: 'eule', nom: 'die Eule', akk: 'die Eule', mz: 'Eulen', masse: 0.85, fliegt: true, ab: 2 },
  { id: 'elfe', nom: 'die Elfe', akk: 'die Elfe', mz: 'Elfen', masse: 1.15, fern: 'pfeil', ab: 2 },
  { id: 'pony', nom: 'das Pony', akk: 'das Pony', mz: 'Ponys', masse: 1.2, ab: 2 },
];
// [Einzahl, Mehrzahl, Grundform]
const VERBEN = {
  fuchs: { schaden: ['beißt', 'beißen', 'beißen'], betaeubung: ['erschreckt', 'erschrecken', 'erschrecken'], block: ['beschützt', 'beschützen', 'beschützen'], heilung: ['tröstet', 'trösten', 'trösten'] },
  igel: { schaden: ['sticht', 'stechen', 'stechen'], betaeubung: ['kitzelt', 'kitzeln', 'kitzeln'], block: ['verteidigt', 'verteidigen', 'verteidigen'], heilung: ['tröstet', 'trösten', 'trösten'] },
  zauberer: { schaden: ['trifft', 'treffen', 'treffen'], betaeubung: ['verzaubert', 'verzaubern', 'verzaubern'], block: ['beschützt', 'beschützen', 'beschützen'], heilung: ['heilt', 'heilen', 'heilen'] },
  rabe: { schaden: ['zwickt', 'zwicken', 'zwicken'], betaeubung: ['ärgert', 'ärgern', 'ärgern'], block: ['warnt', 'warnen', 'warnen'], heilung: ['versorgt', 'versorgen', 'versorgen'] },
  falke: { schaden: ['packt', 'packen', 'packen'], betaeubung: ['verwirrt', 'verwirren', 'verwirren'], block: ['verteidigt', 'verteidigen', 'verteidigen'], heilung: ['versorgt', 'versorgen', 'versorgen'] },
  eule: { schaden: ['kratzt', 'kratzen', 'kratzen'], betaeubung: ['verwirrt', 'verwirren', 'verwirren'], block: ['warnt', 'warnen', 'warnen'], heilung: ['heilt', 'heilen', 'heilen'] },
  pony: { schaden: ['tritt', 'treten', 'treten'], betaeubung: ['erschreckt', 'erschrecken', 'erschrecken'], block: ['beschützt', 'beschützen', 'beschützen'], heilung: ['tröstet', 'trösten', 'trösten'] },
  zwerg: { schaden: ['schlägt', 'schlagen', 'schlagen'], betaeubung: ['erschreckt', 'erschrecken', 'erschrecken'], block: ['beschützt', 'beschützen', 'beschützen'], heilung: ['versorgt', 'versorgen', 'versorgen'] },
  adler: { schaden: ['packt', 'packen', 'packen'], betaeubung: ['verwirrt', 'verwirren', 'verwirren'], block: ['rettet', 'retten', 'retten'], heilung: ['stärkt', 'stärken', 'stärken'] },
  baer: { schaden: ['kratzt', 'kratzen', 'kratzen'], betaeubung: ['erschreckt', 'erschrecken', 'erschrecken'], block: ['beschützt', 'beschützen', 'beschützen'], heilung: ['wärmt', 'wärmen', 'wärmen'] },
  baumriese: { schaden: ['schlägt', 'schlagen', 'schlagen'], betaeubung: ['erschreckt', 'erschrecken', 'erschrecken'], block: ['beschützt', 'beschützen', 'beschützen'], heilung: ['stärkt', 'stärken', 'stärken'] },
  elfe: { schaden: ['trifft', 'treffen', 'treffen'], betaeubung: ['verzaubert', 'verzaubern', 'verzaubern'], block: ['verteidigt', 'verteidigen', 'verteidigen'], heilung: ['heilt', 'heilen', 'heilen'] },
};
const HELFEN = ['hilft', 'helfen', 'helfen'];
const ADJEKTIVE = ['wütend', 'riesig', 'gemein', 'hungrig', 'grimmig'];
export const FUER_MICH = ['block', 'heilung']; // diese Wirkungen gehören zu „mich“ oder „mir“, die anderen zum Ork

const nimm = (l, rng) => l[Math.floor(rng() * l.length)];
const mische = (l, rng) => l.map((x) => [rng(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
export const gross = (s) => s[0].toUpperCase() + s.slice(1);

// Die Karten für einen Kampf. name: wie der Gegner im Satz heißt („Ork“ oder „Häuptling“)
// nomen: { id, text, wer: helfer | ork | ich, faelle, plural }; verben: { id, text, plural, wirkung, fall, grund }
export function zauberKarten(stufe, name, rng, zuletzt = null) {
  const helfer = nimm(HELFER.filter((h) => (h.ab || 1) <= stufe && h.id !== zuletzt), rng);
  const plural = stufe >= 2 && rng() < 0.4;
  const nomen = [];
  const nimmAuf = (wer, text, faelle, mehr = false) => nomen.push({ id: `n${nomen.length}`, wer, text, faelle, plural: mehr });
  if (plural) nimmAuf('helfer', `die ${helfer.mz}`, ['nom', 'akk'], true);
  else if (helfer.nom === helfer.akk) nimmAuf('helfer', helfer.nom, ['nom', 'akk']);
  else { nimmAuf('helfer', helfer.nom, ['nom']); nimmAuf('helfer', helfer.akk, ['akk']); }
  const adj = stufe >= 3 ? nimm(ADJEKTIVE, rng) : '';
  nimmAuf('ork', `der ${adj ? adj + 'e ' : ''}${name}`, ['nom']);
  nimmAuf('ork', `den ${adj ? adj + 'en ' : ''}${name}`, ['akk']);
  if (stufe >= 2) nimmAuf('ork', `dem ${adj ? adj + 'en ' : ''}${name}`, ['dat']);
  nimmAuf('ich', 'mich', ['akk']);
  if (stufe >= 3) nimmAuf('ich', 'mir', ['dat']);

  const wirkungen = ['schaden', ...mische(['betaeubung', 'block', 'heilung'], rng).slice(0, 2)];
  const verb = (w, mehr) => {
    const dativ = stufe >= 3 && w === 'heilung', f = dativ ? HELFEN : VERBEN[helfer.id][w];
    return { id: `${w}-${mehr ? 'mz' : 'ez'}`, text: f[mehr ? 1 : 0], grund: f[2], plural: mehr, wirkung: w, fall: dativ ? 'dat' : 'akk' };
  };
  const verben = wirkungen.map((w) => verb(w, plural));
  if (stufe >= 2) verben.push(verb('schaden', !plural)); // dieselbe Wirkung in der falschen Zahl
  return { stufe, helfer, plural, nomen: mische(nomen, rng), verben: mische(verben, rng) };
}

// Wer tut was mit wem? Ergebnis: { gueltig, subjekt, objekt, umgestellt, hilft } oder { gueltig: false, grund }
export function deute(erst, verb, zweit) {
  const paare = [[erst, zweit], [zweit, erst]];
  const taeter = paare.filter(([s]) => s.faelle.includes('nom'));
  if (!taeter.length) return { gueltig: false, grund: 'keinNominativ' };
  const passt = taeter.find(([s, o]) => s.plural === verb.plural && o.faelle.includes(verb.fall));
  if (passt) {
    const [subjekt, objekt] = passt;
    const ziel = FUER_MICH.includes(verb.wirkung) ? 'ich' : 'ork';
    return { gueltig: true, subjekt, objekt, umgestellt: subjekt === zweit, hilft: subjekt.wer === 'helfer' && objekt.wer === ziel };
  }
  if (erst.faelle[0] === 'nom' && zweit.faelle[0] === 'nom' && erst.faelle.length + zweit.faelle.length < 4 && !taeter.some(([, o]) => o.faelle.includes(verb.fall))) return { gueltig: false, grund: 'zweiNominative' };
  const gezaehlt = taeter.filter(([s]) => s.plural === verb.plural);
  if (!gezaehlt.length) return { gueltig: false, grund: 'zahl', subjekt: taeter[0][0] };
  return { gueltig: false, grund: 'fall', subjekt: gezaehlt[0][0], objekt: gezaehlt[0][1] };
}

export const satzText = (erst, verb, zweit) => `${gross(erst.text)} ${verb.text} ${zweit.text}!`;

// Kindgerechte Erklärung, warum nichts (oder das Falsche) passiert ist
export function erklaerung(d, verb) {
  const frage = verb.fall === 'dat' ? 'Wem' : 'Wen';
  if (d.gueltig) {
    return d.subjekt.wer === 'ork'
      ? `Wer oder was ${verb.text}? ${gross(d.subjekt.text)}! Er steht im Nominativ, also tut er etwas.`
      : `${frage} ${verb.text} ${d.subjekt.text}? ${gross(d.objekt.text)}! So trifft der Zauber den Falschen.`;
  }
  if (d.grund === 'keinNominativ') return `Wer oder was ${verb.text} hier? Im Satz fehlt der Nominativ.`;
  if (d.grund === 'zweiNominative') return `Hier stehen zwei Nominative. ${frage} ${verb.text} jemand? Dafür brauchst du den ${verb.fall === 'dat' ? 'Dativ' : 'Akkusativ'}.`;
  if (d.grund === 'zahl') return `„${gross(d.subjekt.text)}“ steht ${d.subjekt.plural ? 'im Plural' : 'im Singular'}, „${verb.text}“ aber ${verb.plural ? 'im Plural' : 'im Singular'}. Beide müssen zusammenpassen.`;
  return `Nach „${verb.grund}“ fragst du: ${frage}? Dafür brauchst du den ${verb.fall === 'dat' ? 'Dativ' : 'Akkusativ'}.`;
}

// Ein Satz, der geholfen hätte (mit dem Objekt am Anfang)
export function loesung(k) {
  const verb = k.verben.find((v) => v.wirkung === 'schaden' && v.plural === k.plural);
  const subjekt = k.nomen.find((n) => n.wer === 'helfer' && n.faelle.includes('nom')), objekt = k.nomen.find((n) => n.wer === 'ork' && n.faelle.includes('akk'));
  return { erst: objekt, verb, zweit: subjekt };
}

// Wirkung auf den Kampf; liefert, was angezeigt wird
export function wirke(battle, wirkung, faktor) {
  const { player: ich, enemy: ork } = battle.sides;
  if (wirkung === 'schaden') {
    const n = Math.max(1, Math.round(ork.maxHp * ZAUBER.schaden * faktor));
    ork.hp -= n;
    battle.checkEnd();
    return { seite: 'enemy', text: `-${n}`, cls: 'schaden' };
  }
  if (wirkung === 'betaeubung') {
    const s = Math.min(2, ZAUBER.betaeubung * faktor);
    ork.betaeubt = Math.min(2, ork.betaeubt + s);
    return { seite: 'enemy', text: `${String(Math.round(s * 10) / 10).replace('.', ',')} s betäubt`, cls: 'betaeubung' };
  }
  if (wirkung === 'block') {
    const n = Math.round(ich.maxHp * ZAUBER.block * faktor);
    ich.block = Math.min(Math.round(ich.maxHp / 2), ich.block + n);
    return { seite: 'player', text: `+${n} Block`, cls: 'block' };
  }
  const n = Math.round(ich.maxHp * ZAUBER.heilung * faktor);
  ich.hp = Math.min(ich.maxHp, ich.hp + n);
  return { seite: 'player', text: `+${n}`, cls: 'heal' };
}
