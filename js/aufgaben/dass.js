// das/dass ab Klasse 7: Sätze mit mehreren gefragten Wörtern, Wortart bestimmen, einen Fehler unter mehreren finden.
import { DASS_OBEN, DASS_ART, DASS_KOMMA, DASS_KOMMA_MERKE } from './dass-saetze.js';

const STELLE = /([Dd]ass?)\/([krda])(?= )/g;
const tausche = (w) => (w.endsWith('ss') ? w.slice(0, -1) : w + 's');
const zufall = (a, rng) => a[Math.floor(rng() * a.length)];
const mische = (a, rng) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

// Satz mit seinen gefragten Wörtern: { klar, stellen: [{ wort, art }] }
export function zerlege(satz) {
  const stellen = [...satz.matchAll(STELLE)].map((m) => ({ wort: m[1], art: m[2] }));
  return { klar: satz.replace(STELLE, '$1'), stellen };
}
// Den Satz neu zusammensetzen; form(stelle, i) liefert das Wort an dieser Stelle
const setze = (satz, form) => { let i = -1; return satz.replace(STELLE, (_, wort, art) => form({ wort, art }, ++i)); };

export function dassOben(stufe, format, ctx) {
  const { rng, benutzt, klasse } = ctx;
  // „das“ und „dass“ gleich oft (auf Stufe 3 kommen meist beide im Satz vor)
  const konj = rng() < 0.5;
  let liste = DASS_OBEN.filter((z) => z.stufe === stufe && klasse >= z.ab);
  const wortart = format === 'auswahl' && stufe === 2;
  if (stufe === 2) liste = liste.filter((z) => z.satz.includes('/k') === (konj && !wortart));
  const frei = liste.filter((z) => !benutzt.has('do:' + z.satz));
  const { satz } = zufall(frei.length ? frei : liste, rng);
  const { klar, stellen } = zerlege(satz);
  const regel = stellen.length > 1 ? 'dass-doppel' : stellen[0].art === 'k' ? 'dass-konj' : 'dass-ersatz';
  const richtigSatz = `Richtig: ${setze(satz, (s) => `<b>${s.wort}</b>`)}`;
  const basis = { wort: 'do:' + satz, regel, format };

  if (wortart) {
    const s = stellen[0];
    return { ...basis, frage: 'Welche Wortart hat das markierte Wort?', text: setze(satz, (x) => `<b class="markiert">${x.wort}</b>`), optionen: ['Artikel', 'Relativpronomen', 'Demonstrativpronomen'], richtig: DASS_ART[s.art][0],
      merke: `${DASS_ART[s.art][1]} Es ist ein ${DASS_ART[s.art][0]}.` };
  }
  if (format === 'auswahl') {
    const richtig = stellen.map((s) => s.wort).join(' – ');
    const alle = Array.from({ length: 2 ** stellen.length }, (_, n) => stellen.map((s, i) => (n >> i & 1 ? tausche(s.wort) : s.wort)).join(' – '));
    return { ...basis, frage: '„das“ oder „dass“? Was gehört der Reihe nach in die Lücken?', text: setze(satz, () => '…'), optionen: mische([richtig, ...mische(alle.filter((o) => o !== richtig), rng).slice(0, 3)], rng), richtig,
      merke: `Der Reihe nach: ${stellen.map((s) => `${s.wort} (${DASS_ART[s.art][0]})`).join(', ')}. ${richtigSatz}` };
  }
  // Artikel sind leicht zu erkennen: Sie sind nur gefragt, wenn sie direkt auf „dass“ oder ein Komma folgen
  const schwer = stellen.map((_, i) => i).filter((i) => stellen[i].art !== 'a' || stellen.length === 1 || stellen[i - 1]?.art === 'k');
  const ziel = zufall(schwer, rng), s = stellen[ziel], optionen = /^D/.test(s.wort) ? ['Das', 'Dass'] : ['das', 'dass'];
  const merke = `${DASS_ART[s.art][1]} ${richtigSatz}`;
  if (format === 'fehler') {
    const roh = satz.slice(0, -1).split(' '), i = roh.map((w, k) => (/\/[krda]$/.test(w) ? k : -1)).filter((k) => k >= 0)[ziel];
    const woerter = klar.slice(0, -1).split(' ');
    woerter[i] = tausche(s.wort);
    return { ...basis, modus: 'verbessern', frage: 'Einmal ist „das“ oder „dass“ falsch. Tippe das Wort an und verbessere es.', woerter, ziele: [i], korrektur: { [i]: s.wort }, optionen, satzEnde: satz.at(-1), merke };
  }
  return { ...basis, frage: 'Setze „das“ oder „dass“ ein.', satz: setze(satz, (x, i) => (i === ziel ? '___' : x.wort)), optionen, richtig: s.wort, merke };
}

// Komma und „das“ oder „dass“ zugleich entscheiden; die Lücke umfasst auch das Wort davor („versteht, dass“)
export function dassKomma(stufe, format, ctx) {
  const { rng, benutzt, klasse } = ctx;
  const nebensatz = rng() < 0.6; // meist „…, dass“, sonst ein Gegenbeispiel
  const liste = DASS_KOMMA.filter((z) => z.stufe === stufe && klasse >= z.ab && (z.art === 'k') === nebensatz);
  const frei = liste.filter((z) => !benutzt.has('dk:' + z.satz));
  const z = zufall(frei.length ? frei : liste, rng);
  const [, vor, komma, wort] = z.satz.match(/(\S+?)(,?) #(dass?) /);
  const formen = [`${vor} das`, `${vor}, dass`, `${vor}, das`, `${vor} dass`], richtig = `${vor}${komma} ${wort}`;
  const falsche = formen.filter((x) => x !== richtig), optionen = mische(formen, rng);
  const [anfang, ende] = z.satz.replace('#', '').split(richtig);
  const basis = { wort: 'dk:' + z.satz, regel: 'dass-komma', format, optionen, merke: `${DASS_KOMMA_MERKE[z.art]} Richtig: ${anfang}<b>${richtig}</b>${ende}` };
  if (format === 'fehler') {
    // Kärtchen aus je zwei Wörtern, damit die falsche Stelle nicht schon an der Länge auffällt
    const paare = (a) => { const p = []; for (let i = 0; i < a.length; i += 2) p.push(a.slice(i, i + 2).join(' ')); return p; };
    const links = anfang.trim().split(' ').filter(Boolean), rechts = ende.trim().slice(0, -1).split(' ');
    const vorn = links.length % 2 ? [links[0], ...paare(links.slice(1))] : paare(links);
    // „versteht das“ statt „versteht, dass“ kommt am häufigsten vor
    const falsch = z.art === 'k' && rng() < 0.6 ? formen[0] : zufall(falsche, rng);
    return { ...basis, modus: 'verbessern', frage: 'Einmal stimmt „das“ oder „dass“ oder das Komma davor nicht. Tippe die Stelle an und verbessere sie.', woerter: [...vorn, falsch, ...paare(rechts)], ziele: [vorn.length], korrektur: { [vorn.length]: richtig }, satzEnde: '.' };
  }
  return { ...basis, frage: '„das“ oder „dass“? Mit Komma oder ohne?', satz: `${anfang}___${ende}`, richtig };
}
