// Legendäre Skins aus dem Runenbeutel (js/runenbeutel.js): eine andere Rüstung oder Gestalt für einen Helden oder ein Begleiter-Tier.
// Nur Optik, keine Wirkung. Gefundene Skins stehen im Profil (profil.skins) und im Heldencode (js/code.js, je Skin ein Bit).
// Welcher Skin getragen wird, steht in profil.skinWahl ({ figur-id: skin-id }) und wird in der Sammlung gewählt.
//
// WICHTIG: Die Reihenfolge von SKINS ist die Reihenfolge der Bits im Heldencode. Neue Skins nur hinten anhängen,
// nie umsortieren oder löschen. Platz ist für 29 Skins (6 Zeichen im Code).
//
// Bilder: genau wie die normalen, nur mit der Skin-id statt der Figur-id, z. B. für „borga-glutschmied“:
//   figuren: borga-glutschmied, ui/laufen/borga-glutschmied, ui/kampf/…, ui/kampf2/…
//   Tiere: ui/begleiter/eule-schneerune, ui/laufen/tier-eule-schneerune
// Fehlt ein Bild, nimmt das Spiel das normale. Ist noch gar kein Bild des Skins gemalt, leuchtet die Figur in der Farbe
// des Skins (platzhalter: CSS-Filter). Bildbeschreibungen: PROMPTS-RUNENBEUTEL.md.
// Ohne Darstellung und ohne Importe, damit state.js, code.js und die Tests es laden können.

const GLANZ = (farbe) => `drop-shadow(0 0 3px #fff6d8) drop-shadow(0 0 11px ${farbe})`;
const S = (ziel, name, fuer, titel, text, filter, farbe) => ({ id: `${ziel}-${name}`, ziel, fuer, name: titel, text, platzhalter: `${filter} ${GLANZ(farbe)}` });

export const SKINS = [
  S('borga', 'glutschmied', 'held', 'Glutschmied-Rüstung', 'Geschmiedet in der tiefsten Esse der Zwerge. Ihre Runen glühen wie Kohlen.', 'sepia(.35) saturate(1.8) hue-rotate(-12deg)', '#ff8a2a'),
  S('borga', 'bergkoenigin', 'held', 'Rüstung der Bergkönigin', 'Eine Paraderüstung aus Silber und Gold, mit Kronenhelm und rotem Mantel.', 'sepia(.5) saturate(1.5) brightness(1.12)', '#ffd34d'),
  S('borga', 'steinwacht', 'held', 'Rüstung der Steinwacht', 'Dunkel wie Schiefer, mit Moos und leuchtenden Kristallen. So wachen die Zwerge in der Tiefe.', 'grayscale(.6) brightness(.85) contrast(1.15)', '#7ff3c8'),
  S('eadrun', 'sonnenross', 'held', 'Rüstung der Sonnenreiter', 'Golden wie das Morgenlicht über der Steppe, mit einem Umhang in Rot und Gold.', 'sepia(.65) saturate(2) brightness(1.1)', '#ffc83d'),
  S('eadrun', 'nachtreiterin', 'held', 'Rüstung der Nachtreiterin', 'Schwarz und nachtblau, mit Kapuze und silbernem Mond. Sie reitet, wenn alle schlafen.', 'brightness(.7) saturate(.6) hue-rotate(190deg)', '#8fb8ff'),
  S('eadrun', 'sturmkriegerin', 'held', 'Gewand der Sturmkriegerin', 'Wolfsfell, Kriegsbemalung und geflochtene Zöpfe. So zogen die ersten Reiter in die Schlacht.', 'sepia(.4) contrast(1.2) saturate(1.3)', '#c9d6e8'),
  S('faelith', 'mondsilber', 'held', 'Mondsilber-Gewand', 'Gewebt aus Mondlicht im Wald der Elben. Es schimmert silbern.', 'grayscale(.55) brightness(1.18)', '#bfe3ff'),
  S('faelith', 'herbstlaub', 'held', 'Gewand aus Herbstlaub', 'Rot und golden wie der Wald im Herbst. Zwischen den Blättern sieht sie niemand.', 'sepia(.5) saturate(2.2) hue-rotate(-20deg)', '#ff9d3d'),
  S('faelith', 'sternenbogen', 'held', 'Umhang der Sternenschützin', 'Ein tiefblauer Umhang voller Sternbilder und ein Bogen, der leise leuchtet.', 'hue-rotate(200deg) saturate(1.2) brightness(.9)', '#9ec8ff'),
  S('theron', 'sternwacht', 'held', 'Rüstung der Sternwacht', 'Nachtblau mit silbernen Sternen. Die alte Wache trug sie auf den Mauern.', 'saturate(.7) brightness(.92) contrast(1.1)', '#8fb8ff'),
  S('theron', 'koenigsgarde', 'held', 'Rüstung der Königsgarde', 'Rot und Gold, mit Federbusch am Helm. So steht er bei Festen vor dem Thron.', 'sepia(.4) saturate(2.4) hue-rotate(-25deg)', '#ff5a4a'),
  S('theron', 'schattenhauptmann', 'held', 'Mantel des Schattenhauptmanns', 'Schwarzes Leder, eine tiefe Kapuze und ein dunkler Umhang. Er kommt, ohne dass man ihn hört.', 'brightness(.6) contrast(1.25) saturate(.5)', '#b58cff'),
  S('ysolde', 'lichtritterin', 'held', 'Rüstung der Lichtritterin', 'Weiß und Gold. Wer sie trägt, leuchtet selbst in der dunkelsten Nacht.', 'grayscale(.45) brightness(1.22)', '#fff0a8'),
  S('ysolde', 'drachenritterin', 'held', 'Rüstung der Drachenritterin', 'Aus roten Drachenschuppen, mit einem Helm wie ein Drachenkopf.', 'sepia(.5) saturate(2.6) hue-rotate(-35deg)', '#ff4a2a'),
  S('ysolde', 'frostritterin', 'held', 'Rüstung der Frostritterin', 'Eisblau und mit Raureif überzogen, dazu ein Mantel aus weißem Fell.', 'hue-rotate(170deg) saturate(.8) brightness(1.2)', '#bff4ff'),
  S('eule', 'schneerune', 'tier', 'Schneeeule mit Runenfedern', 'Weiß wie Schnee, und in ihren Federn leuchten kleine Runen.', 'grayscale(.8) brightness(1.3)', '#d6ecff'),
  S('eule', 'sternenhut', 'tier', 'Eule mit Sternenhut', 'Sie trägt einen spitzen Zauberhut voller Sterne und einen kleinen Umhang.', 'hue-rotate(220deg) saturate(1.3)', '#b58cff'),
  S('igel', 'kristall', 'tier', 'Kristall-Igel', 'Seine Stacheln sind aus Bergkristall. Er hat sie in der Zwergenmine gefunden.', 'hue-rotate(160deg) saturate(1.4) brightness(1.1)', '#7ff3ff'),
  S('igel', 'ritter', 'tier', 'Igel-Ritter', 'Ein kleiner Helm, ein Schild aus einer Nussschale und ein roter Umhang. Sehr tapfer!', 'sepia(.3) saturate(1.8) hue-rotate(-15deg)', '#ff7a5a'),
  S('pony', 'silbermaehne', 'tier', 'Pony mit Silbermähne', 'Eine Mähne wie flüssiges Silber und Hufe, die Funken schlagen.', 'grayscale(.7) brightness(1.2)', '#e8eef7'),
  S('pony', 'schlachtross', 'tier', 'Gepanzertes Schlachtpony', 'Mit Pferderüstung, Stirnschutz und einer Decke in den Farben der Reiter.', 'grayscale(.4) contrast(1.2) brightness(.95)', '#c9d6e8'),
  S('fuchs', 'glut', 'tier', 'Glutfuchs', 'Sein Fell glimmt wie ein Lagerfeuer. Wärmen kann man sich daran trotzdem nicht.', 'saturate(2) hue-rotate(-10deg)', '#ff7b2e'),
  S('fuchs', 'wanderer', 'tier', 'Wanderfuchs', 'Mit Reisemantel, Hut und einem kleinen Rucksack. Er war schon überall.', 'sepia(.5) saturate(1.2)', '#d9b77a'),
  S('rabe', 'sturm', 'tier', 'Sturmrabe', 'In seinen Flügeln knistern kleine Blitze.', 'hue-rotate(220deg) saturate(2)', '#b58cff'),
  S('rabe', 'bote', 'tier', 'Königlicher Botenrabe', 'Mit Brieftasche, Siegelring am Fuß und einem kleinen Umhang in Königsrot.', 'sepia(.3) saturate(1.6) hue-rotate(-20deg)', '#ff7a5a'),
  S('falke', 'gold', 'tier', 'Goldfalke', 'Goldene Federn wie auf einem alten Königsbanner.', 'sepia(.6) saturate(2)', '#ffc83d'),
  S('falke', 'waechter', 'tier', 'Wächterfalke', 'Mit Lederhaube, kleinem Brustpanzer und Silberbeschlägen an den Flügeln.', 'grayscale(.5) contrast(1.15)', '#c9d6e8'),
];
export const SKIN = Object.fromEntries(SKINS.map((s) => [s.id, s]));
// Sammelziel (achievements.json, bedingung.skins): alle Skins einer Figur, aller Tiere ("tiere") oder alle ("alle")
export function skinsVollstaendig(profil, ziel) {
  const besitz = new Set(profil?.skins || []);
  const teil = SKINS.filter((s) => (ziel === 'alle' ? true : ziel === 'tiere' ? s.fuer !== 'held' : s.ziel === ziel));
  return teil.length > 0 && teil.every((s) => besitz.has(s.id));
}
// Titel einer Figur, wenn alle ihre Skins gefunden sind (Name des Erfolgs)
export const skinTitel = (profil, ziel, erfolge = []) => (skinsVollstaendig(profil, ziel) ? erfolge.find((e) => e.bedingung?.skins === ziel)?.name || '' : '');

export const SKIN_BITS = 29;

// Getragener Skin einer Figur (ziel = Figur-id): nur, wenn er gefunden ist. profil: { skins, skinWahl }
export function skinFuer(profil, ziel) {
  const s = SKIN[profil?.skinWahl?.[ziel]];
  return s && s.ziel === ziel && profil.skins?.includes(s.id) ? s : null;
}

// Skins, die der Beutel noch bringen kann (noch nicht gefunden). eigene: die für den Helden und das Tier dieser Reise
export function moeglicheSkins(profil, run = null) {
  const alle = SKINS.filter((s) => !profil?.skins?.includes(s.id));
  return { alle, eigene: alle.filter((s) => s.ziel === run?.hero || s.ziel === run?.begleiter) };
}

// Einen gefundenen Skin ins Profil; ist er für den Helden oder das Tier dieser Reise, wird er gleich getragen
export function skinGefunden(profil, id, run = null) {
  const s = SKIN[id];
  profil.skins = [...new Set([...(profil.skins || []), id])];
  if (s.ziel === run?.hero || s.ziel === run?.begleiter) profil.skinWahl = { ...(profil.skinWahl || {}), [s.ziel]: id };
}

// Bildname mit Figur-id ('kampf/borga', 'laufen/tier-eule', 'borga') → derselbe Name mit Skin-id, wenn der Skin getragen wird
// und dieses Bild schon gemalt ist (gibt(name) prüft das); sonst unverändert
export function mitSkin(profil, name, gibt) {
  const m = /^(.*?)(tier-)?([a-z]+)$/.exec(name);
  const s = m && skinFuer(profil, m[3]);
  if (!s) return name;
  const neu = m[1] + (m[2] || '') + s.id;
  return gibt(neu) ? neu : name;
}

// Heldencode: gefundene Skins als Zahl (Bit i = SKINS[i]) und zurück
export const skinsZuZahl = (ids = []) => SKINS.reduce((n, s, i) => (ids.includes(s.id) ? n + 2 ** i : n), 0);
export const zahlZuSkins = (n) => SKINS.filter((s, i) => Math.floor(n / 2 ** i) % 2 === 1).map((s) => s.id);
