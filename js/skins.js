// Legendäre Skins aus dem Runenbeutel (js/runenbeutel.js): ein neues Aussehen für den Helden oder das Begleiter-Tier.
// Sie gelten nur für die laufende Reise (die Schul-iPads wechseln, und im Heldencode ist dafür kein Platz). Nur Optik, keine Wirkung.
//
// Bilder: genau wie die normalen, nur mit der Skin-id statt der Figur-id, z. B. für „borga-glutschmied“:
//   assets/figur-borga-glutschmied.webp (figuren), ui/laufen/borga-glutschmied, ui/kampf/…, ui/kampf2/…
//   Tiere: ui/begleiter/eule-schneerune, ui/laufen/tier-eule-schneerune, ui/helfer/eule-schneerune, ui/begegnung-posen/…
// Fehlt ein Bild, nimmt das Spiel das normale Bild. Ist noch gar kein Bild des Skins gemalt, leuchtet die Figur
// als Platzhalter (platzhalter: CSS-Filter).
// Ohne Darstellung und ohne Importe, damit state.js und die Tests es laden können.

const GLANZ = (farbe) => `drop-shadow(0 0 3px #fff6d8) drop-shadow(0 0 11px ${farbe})`;

export const SKINS = [
  { id: 'borga-glutschmied', ziel: 'borga', fuer: 'held', name: 'Glutschmied-Rüstung', text: 'Eine Zwergenrüstung aus der tiefsten Esse. Ihre Runen glühen wie Kohlen.', platzhalter: `sepia(.35) saturate(1.8) hue-rotate(-12deg) ${GLANZ('#ff8a2a')}` },
  { id: 'eadrun-sonnenross', ziel: 'eadrun', fuer: 'held', name: 'Rüstung der Sonnenreiter', text: 'Golden wie das Morgenlicht über der Steppe. Nur die besten Reiterinnen tragen sie.', platzhalter: `sepia(.65) saturate(2) brightness(1.1) ${GLANZ('#ffc83d')}` },
  { id: 'faelith-mondsilber', ziel: 'faelith', fuer: 'held', name: 'Mondsilber-Gewand', text: 'Ein Gewand aus dem Wald der Elben, gewebt aus Mondlicht. Es schimmert silbern.', platzhalter: `grayscale(.55) brightness(1.18) ${GLANZ('#bfe3ff')}` },
  { id: 'theron-sternwacht', ziel: 'theron', fuer: 'held', name: 'Rüstung der Sternwacht', text: 'Nachtblau mit silbernen Sternen. Die alte Wache trug sie auf den Mauern.', platzhalter: `saturate(.7) brightness(.92) contrast(1.1) ${GLANZ('#8fb8ff')}` },
  { id: 'ysolde-lichtritterin', ziel: 'ysolde', fuer: 'held', name: 'Rüstung der Lichtritterin', text: 'Weiß und Gold. Wer sie trägt, leuchtet selbst in der dunkelsten Nacht.', platzhalter: `grayscale(.45) brightness(1.22) ${GLANZ('#fff0a8')}` },
  { id: 'eule-schneerune', ziel: 'eule', fuer: 'tier', name: 'Schneeeule mit Runenfedern', text: 'Weiß wie Schnee, und in ihren Federn leuchten kleine Runen.', platzhalter: `grayscale(.8) brightness(1.3) ${GLANZ('#d6ecff')}` },
  { id: 'igel-kristall', ziel: 'igel', fuer: 'tier', name: 'Kristall-Igel', text: 'Seine Stacheln sind aus Bergkristall. Er hat sie in der Zwergenmine gefunden.', platzhalter: `hue-rotate(160deg) saturate(1.4) brightness(1.1) ${GLANZ('#7ff3ff')}` },
  { id: 'pony-silbermaehne', ziel: 'pony', fuer: 'tier', name: 'Pony mit Silbermähne', text: 'Eine Mähne wie flüssiges Silber und Hufe, die Funken schlagen.', platzhalter: `grayscale(.7) brightness(1.2) ${GLANZ('#e8eef7')}` },
  { id: 'fuchs-glut', ziel: 'fuchs', fuer: 'tier', name: 'Glutfuchs', text: 'Sein Fell glimmt wie ein Lagerfeuer. Wärmen kann man sich daran trotzdem nicht.', platzhalter: `saturate(2) hue-rotate(-10deg) ${GLANZ('#ff7b2e')}` },
  { id: 'rabe-sturm', ziel: 'rabe', fuer: 'tier', name: 'Sturmrabe', text: 'In seinen Flügeln knistern kleine Blitze.', platzhalter: `hue-rotate(220deg) saturate(2) ${GLANZ('#b58cff')}` },
  { id: 'falke-gold', ziel: 'falke', fuer: 'tier', name: 'Goldfalke', text: 'Ein Falke mit goldenen Federn, wie aus einem alten Königsbanner.', platzhalter: `sepia(.6) saturate(2) ${GLANZ('#ffc83d')}` },
];
export const SKIN = Object.fromEntries(SKINS.map((s) => [s.id, s]));

// Der Skin, den Held oder Tier (ziel = Figur-id) in dieser Reise trägt, sonst null
export function skinFuer(run, ziel) {
  for (const id of Object.values(run?.skins || {})) if (SKIN[id]?.ziel === ziel) return SKIN[id];
  return null;
}

// Welche Skins der Beutel in dieser Reise noch bringen kann: für den eigenen Helden und das eigene Tier, je einer
export function moeglicheSkins(run) {
  return SKINS.filter((s) => !run?.skins?.[s.fuer] && (s.fuer === 'held' ? s.ziel === run?.hero : s.ziel === run?.begleiter));
}

// Bildname mit Figur-id ('kampf/borga', 'laufen/tier-eule', 'borga') → derselbe Name mit Skin-id, wenn der Skin aktiv ist und
// dieses Bild schon gemalt ist (gibt(name) prüft das); sonst unverändert
export function mitSkin(run, name, gibt) {
  const m = /^(.*?)(tier-)?([a-z]+)$/.exec(name);
  const s = m && skinFuer(run, m[3]);
  if (!s) return name;
  const neu = m[1] + (m[2] || '') + s.id;
  return gibt(neu) ? neu : name;
}
