// Begründen statt raten (Klasse 7/8 und Oberstufe): Nach einer richtigen Antwort an der Brücke oder am Schwert fragt der
// Müller oder der Schmied ab und zu: „Woran hast du es erkannt?“ Zur Wahl stehen drei Proben, eine davon passt.
//  - Frageprobe: Mit welcher Frage findest du die markierte Wortgruppe? (das Fragewort zeigt den Kasus)
//  - Artikelprobe: Wie heißt das Nomen im Nominativ Singular? (der Artikel zeigt das Genus)
// Wer richtig begründet, lässt eine Rune extra am Runenbeutel leuchten. Ein Fehler kostet nichts.
// Ohne Bildschirm (testbar); das kleine Fenster baut zeigeBegruendung.

const mische = (a, rng) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const WORT = { N: 'wer', G: 'wessen', D: 'wem', A: 'wen' };
const LANG = { N: 'wer oder was', G: 'wessen', D: 'wem oder was', A: 'wen oder was' }; // wenn die richtige Frage „… oder was“ sagt
const FALL = { N: 'Nominativ', G: 'Genitiv', D: 'Dativ', A: 'Akkusativ' };
const gross = (w, wie) => (wie[0] === wie[0].toUpperCase() ? w[0].toUpperCase() + w.slice(1) : w);
// Das erste Fragewort im Satz, auch „Wen oder was“, „Wem oder was“ und „mit wem“
const FRAGEWORT = /\b(wer oder was|wen oder was|wem oder was|wer|was|wessen|wem|wen)\b/i;

// Frageprobe zu einem Satz { satz, gruppe, kasus, frage }: die richtige Frage und zwei mit falschem Fragewort
export function frageprobe(s, rng = Math.random) {
  const frage = s.frage.split('?')[0] + '?';
  const m = frage.match(FRAGEWORT);
  if (!m) return null;
  const andere = mische(Object.keys(WORT).filter((k) => k !== s.kasus), rng)
    .map((k) => frage.replace(FRAGEWORT, gross((/oder was/i.test(m[1]) ? LANG : WORT)[k], m[1])))
    .filter((f, i, a) => f !== frage && a.indexOf(f) === i).slice(0, 2);
  if (andere.length < 2) return null;
  const optionen = mische([frage, ...andere], rng);
  return {
    art: 'frage', titel: `Mit welcher Frage findest du „${s.gruppe}“?`, optionen, richtig: optionen.indexOf(frage),
    erklaerung: `„${frage}“ – die Antwort ist „${s.gruppe}“. Das Fragewort zeigt dir den ${FALL[s.kasus]}.`,
  };
}

// Artikelprobe: das Nomen im Nominativ Singular mit dem richtigen Artikel
export function artikelprobe(s, rng = Math.random) {
  const [artikel, ...rest] = s.grund.split(' '), nomen = rest.join(' ');
  if (!['der', 'die', 'das'].includes(artikel) || !nomen) return null;
  const optionen = mische(['der', 'die', 'das'].map((a) => `${a} ${nomen}`), rng);
  return {
    art: 'artikel', titel: `Woran erkennst du das Genus von „${s.gruppe}“? Setz das Nomen in den Nominativ Singular.`, optionen, richtig: optionen.indexOf(s.grund),
    erklaerung: `Es heißt „${s.grund}“. Der Artikel im Nominativ Singular zeigt dir das Genus.`,
  };
}

// Eine Begründung zu einem Satz: an der Brücke Frage- oder Artikelprobe, an der Klinge immer die Frageprobe
export function begruendungFuer(s, { mitArtikel = true } = {}, rng = Math.random) {
  const erst = mitArtikel && rng() < 0.4 ? [artikelprobe, frageprobe] : [frageprobe, artikelprobe];
  for (const f of erst) { const b = (f !== artikelprobe || mitArtikel) && f(s, rng); if (b) return b; }
  return null;
}

// Ab und zu: in Klasse 7/8 und der Oberstufe bei jeder zweiten richtigen Antwort, mindestens einmal je Aufgabe.
// schonGefragt: wie oft an dieser Brücke (diesem Schwertteil) schon gefragt wurde; letzte: die letzte Gelegenheit dort
export const sollBegruenden = (klasse, { schonGefragt = 0, letzte = false } = {}, rng = Math.random) =>
  klasse >= 7 && (rng() < 0.5 || (letzte && !schonGefragt));

// Das Fenster: ersetzt den Inhalt von box. weiter(richtig) nach „Weiter“.
export function zeigeBegruendung(box, b, { wer = 'Der Müller', weiter }) {
  let gewaehlt = null;
  const zeichne = () => {
    const fertig = gewaehlt != null, gut = gewaehlt === b.richtig;
    box.innerHTML = `<div class="rs-kampf-karte rs-begruenden">
      <h2>Woran hast du es erkannt?</h2>
      <p>${wer} will es genau wissen. ${b.titel}</p>
      <div class="rs-saetze">${b.optionen.map((o, i) => `<button class="btn${fertig && i === b.richtig ? ' richtig' : ''}${fertig && i === gewaehlt && !gut ? ' falsch' : ''}${fertig && i !== b.richtig && i !== gewaehlt ? ' blass' : ''}" data-o="${i}">${o}</button>`).join('')}</div>
      ${fertig ? `<div class="rs-br-hilfe"><p>${gut ? 'Genau! ' : 'Nicht ganz. '}${b.erklaerung}${gut ? ' Eine Rune extra leuchtet am Runenbeutel.' : ''}</p></div>
      <div class="rs-br-fuss"><button class="btn primary" data-weiter>Weiter</button></div>` : ''}
    </div>`;
    box.querySelectorAll('[data-o]').forEach((k) => { k.onclick = () => { if (gewaehlt == null) { gewaehlt = +k.dataset.o; zeichne(); } }; });
    const w = box.querySelector('[data-weiter]');
    if (w) w.onclick = () => weiter(gewaehlt === b.richtig);
  };
  zeichne();
}
