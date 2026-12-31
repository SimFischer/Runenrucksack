// Aufgaben für die Oberstufe: rhetorische Mittel, Arten von Nebensätzen, Nominalstil, indirekte Rede, Kommas,
// Fremdwörter, Grammatik und Stil. Die Sätze stehen in oberstufe-saetze.js.
// Jede Funktion: (stufe, format, ctx) → Inhalt, wie in themen.js.
import { zufall, mische, nimm, waehle, optionen } from './zufall.js';
import {
  MITTEL, MITTEL_BEISPIELE, BILD_KARTEN, ADVERBIAL, ADV_SINN, ADV_AUCH, KONJ_KARTEN, GLIEDSATZ, STILWECHSEL, VERB_NOMEN, STIL_KARTEN, GEFUEGE,
  INDIREKT_11, FORM_KARTEN, UMFORMEN, KOMMA_11, KOMMA_SAETZE, FREMD, SCHREIBUNG, STIL,
} from './oberstufe-saetze.js';

const eingesetzt = (satz, wort) => satz.replace('___', `<b>${wort}</b>`);
const markiert = (satz) => satz.replace(/\{(.+?)\}/, '<b class="markiert">$1</b>');
const aufStufe = (liste, stufe) => liste.filter((x) => +x.stufe === stufe);
// Zwei Kisten mit je drei Karten
const zweiKisten = (a, b, namen, rng) => ({
  kisten: [{ id: 'a', name: namen[0] }, { id: 'b', name: namen[1] }],
  karten: mische([...nimm(a, 3, rng).map((text) => ({ text, kiste: 'a' })), ...nimm(b, 3, rng).map((text) => ({ text, kiste: 'b' }))], rng),
});
const dreiAntworten = (z, rng) => ({ optionen: mische([z.r, z.f1, z.f2], rng), richtig: z.r });

// Ein richtiger Satz und Fassungen mit fehlenden oder verschobenen Kommas
export function kommaFassungen(richtig) {
  const w = richtig.split(' '), ohne = w.map((x) => x.replace(',', '')), stellen = w.map((x, i) => (x.endsWith(',') ? i : -1)).filter((i) => i >= 0);
  const mit = (l) => ohne.map((x, i) => (l.includes(i) ? x + ',' : x)).join(' ');
  const schieb = (k) => stellen.map((s, i) => (i === k ? s + 1 : s));
  return [...new Set([mit([]), mit(schieb(0)), stellen.length > 1 ? mit(stellen.slice(0, -1)) : mit([stellen[0] - 1])])].filter((x) => x !== richtig);
}

export const OBERSTUFE = {
  stilmittel(stufe, format, ctx) {
    const { ws, rng } = ctx, alle = stufe === 3 ? MITTEL : aufStufe(MITTEL, stufe); // Stufe 3 mischt alle Mittel
    if (format === 'sortieren') {
      const s = zweiKisten(BILD_KARTEN.wie, BILD_KARTEN.ohne, ['Vergleich', 'Metapher'], rng);
      return { format, frage: 'Vergleich oder Metapher?', ...s, wort: 'm:' + s.karten[0].text, regel: 'mittel-bild', merke: ws.regelText('mittel-bild') };
    }
    if (format === 'paare') {
      const l = nimm(alle, 4, rng);
      return { format, frage: `Verbinde das rhetorische Mittel mit ${stufe === 3 ? 'seinem Beispiel' : 'seiner Erklärung'}.`, paare: l.map((x) => [x.name, stufe === 3 ? x.kurz : x.was]), wort: 'm:' + l[0].name, regel: 'mittel-name', merke: ws.regelText('mittel-name') };
    }
    const z = waehle(MITTEL_BEISPIELE.filter((x) => alle.some((m) => m.name === x.name)), (x) => 'm:' + x.satz, ctx), nicht = z.nicht.split(';');
    return { format: 'auswahl', frage: 'Welches rhetorische Mittel erkennst du?', text: z.satz, optionen: optionen(z.name, (stufe > 1 ? MITTEL : alle).map((m) => m.name).filter((n) => !nicht.includes(n)), rng), richtig: z.name,
      wort: 'm:' + z.satz, regel: 'mittel-name', merke: `${z.name}: ${alle.find((m) => m.name === z.name).was}.` };
  },

  satzgefuege(stufe, format, ctx) {
    const { ws, rng } = ctx;
    if (format === 'sortieren') {
      const arten = nimm(Object.keys(KONJ_KARTEN), 3, rng);
      return { format, frage: 'Was drückt die Konjunktion aus?', kisten: arten.map((a) => ({ id: a, name: a })), karten: mische(arten.flatMap((a) => KONJ_KARTEN[a].map((text) => ({ text, kiste: a }))), rng),
        wort: 'g:' + arten.join(), regel: 'gefuege-sinn', merke: arten.map((a) => `${a}: ${KONJ_KARTEN[a].join(', ')}.`).join(' ') };
    }
    if (stufe === 2) {
      const z = waehle(GLIEDSATZ, (x) => 'g:' + x.satz, ctx);
      return { format: 'auswahl', frage: 'Welche Funktion hat der markierte Nebensatz?', text: markiert(z.satz), optionen: ['Subjektsatz', 'Objektsatz', 'Attributsatz', 'Adverbialsatz'], richtig: z.art,
        wort: 'g:' + z.satz, regel: 'gefuege-funktion', merke: `${z.probe} ${ws.regelText('gefuege-funktion')}` };
    }
    const z = waehle(aufStufe(ADVERBIAL, stufe), (x) => 'g:' + x.satz, ctx);
    return { format: 'auswahl', frage: 'Was für ein Adverbialsatz ist markiert?', text: markiert(z.satz), optionen: optionen(z.art, stufe === 1 ? [...new Set(aufStufe(ADVERBIAL, 1).map((x) => x.art))] : Object.keys(ADV_SINN).filter((a) => a !== ADV_AUCH[z.art]), rng), richtig: z.art,
      wort: 'g:' + z.satz, regel: 'gefuege-sinn', merke: `${z.art} bedeutet: Der Nebensatz gibt ${ADV_SINN[z.art]} an.` };
  },

  nominalstil(stufe, format, ctx) {
    const { ws, rng } = ctx;
    if (format === 'paare') {
      const l = nimm(VERB_NOMEN, 4, rng);
      return { format, frage: 'Verbinde das Verb mit dem passenden Nomen.', paare: l.map((x) => [x.verb, x.nomen]), wort: 'o:' + l[0].verb, regel: 'nominal-erkennen', merke: ws.regelText('nominal-erkennen') };
    }
    if (format === 'sortieren') {
      const s = zweiKisten(STIL_KARTEN.verbal, STIL_KARTEN.nominal, ['Verbalstil', 'Nominalstil'], rng);
      return { format, frage: 'Verbalstil oder Nominalstil?', ...s, wort: 'o:' + s.karten[0].text, regel: 'nominal-erkennen', merke: ws.regelText('nominal-erkennen') };
    }
    if (format === 'luecke') {
      const z = waehle(GEFUEGE, (x) => 'o:' + x.satz, ctx);
      return { format, frage: 'Welches Verb gehört zu dem Nomen?', satz: z.satz, ...dreiAntworten(z, rng), wort: 'o:' + z.satz, regel: 'nominal-gefuege', merke: `${ws.regelText('nominal-gefuege')} Richtig: ${eingesetzt(z.satz, z.r)}` };
    }
    const z = waehle(STILWECHSEL, (x) => 'o:' + x.verbal, ctx), basis = { format: 'auswahl', wort: 'o:' + z.verbal, regel: 'nominal-umformen', merke: `${ws.regelText('nominal-umformen')} ${z.verbal} – ${z.nominal}` };
    if (stufe === 2) return { ...basis, frage: 'Welcher Satz sagt dasselbe im Nominalstil?', text: z.verbal, optionen: mische([z.nominal, z.n1, z.n2], rng), richtig: z.nominal };
    const anders = (k) => z.verbal.replace(/^\S+/, k);
    return { ...basis, frage: 'Welcher Satz sagt dasselbe im Verbalstil?', text: z.nominal, optionen: mische([z.verbal, anders(z.k1), anders(z.k2)], rng), richtig: z.verbal };
  },

  indirekt(stufe, format, ctx) {
    const { ws, rng } = ctx;
    if (format === 'sortieren') {
      const s = zweiKisten(FORM_KARTEN.eins, FORM_KARTEN.ersatz, ['Konjunktiv I erkennbar', 'Ersatzform nötig'], rng);
      return { format, frage: 'Sieht die Form im Konjunktiv I genauso aus wie im Indikativ?', ...s, wort: 'q:' + s.karten[0].text, regel: 'indirekt-ersatz', merke: ws.regelText('indirekt-ersatz') };
    }
    if (stufe === 3) {
      const z = waehle(UMFORMEN, (x) => 'q:' + x.direkt, ctx);
      return { format: 'auswahl', frage: 'Welcher Satz gibt die Rede richtig wieder?', text: z.direkt, ...dreiAntworten(z, rng), wort: 'q:' + z.direkt, regel: 'indirekt-umformen', merke: `${ws.regelText('indirekt-umformen')} Richtig: ${z.r}` };
    }
    const z = waehle(aufStufe(INDIREKT_11, stufe), (x) => 'q:' + x.satz, ctx), regel = stufe === 1 ? 'indirekt-eins' : 'indirekt-ersatz';
    return { format: 'luecke', frage: stufe === 1 ? 'Indirekte Rede: Setze den Konjunktiv I ein.' : 'Der Konjunktiv I ist hier nicht erkennbar. Setze die Ersatzform ein.', satz: z.satz, ...dreiAntworten(z, rng),
      wort: 'q:' + z.satz, regel, merke: `${ws.regelText(regel)} Richtig: ${eingesetzt(z.satz, z.r)}` };
  },

  komma(stufe, format, ctx) {
    const { ws, rng } = ctx;
    if (stufe === 3) {
      const z = waehle(KOMMA_SAETZE, (x) => 'c:' + x, ctx);
      return { format: 'auswahl', frage: 'In welchem Satz stehen die Kommas richtig?', optionen: optionen(z, kommaFassungen(z), rng, 3), richtig: z, wort: 'c:' + z, regel: 'komma-einschub', merke: `${ws.regelText('komma-einschub')} Richtig: ${z}` };
    }
    const ja = rng() < 0.5 ? 'j' : 'n', z = waehle(aufStufe(KOMMA_11, stufe).filter((x) => x.komma === ja), (x) => 'c:' + x.satz, ctx);
    return { format: 'luecke', frage: 'Muss in der Lücke ein Komma stehen?', satz: z.satz, optionen: ['Komma', 'kein Komma'], richtig: ja === 'j' ? 'Komma' : 'kein Komma',
      wort: 'c:' + z.satz, regel: z.regel || (stufe === 1 ? 'komma-paare' : 'komma-infinitiv'), merke: `${z.merke} Richtig: ${z.satz.replace('___', ja === 'j' ? ',' : '')}` };
  },

  fremdwort(stufe, format, ctx) {
    const { ws, rng } = ctx, alle = aufStufe(FREMD, stufe);
    if (format === 'paare') {
      const l = nimm(alle, 4, rng);
      return { format, frage: 'Verbinde das Fremdwort mit seiner Bedeutung.', paare: l.map((x) => [x.wort, x.was]), wort: 'f:' + l[0].wort, regel: 'fremd-bedeutung', merke: ws.regelText('fremd-bedeutung') };
    }
    if (rng() < 0.35) {
      const z = waehle(aufStufe(SCHREIBUNG, stufe), (x) => 'f:' + x.r, ctx);
      return { format: 'auswahl', frage: 'Welches Wort ist richtig geschrieben?', ...dreiAntworten(z, rng), wort: 'f:' + z.r, regel: 'fremd-schreibung', merke: `Richtig: ${z.r}.${/th|ph|rh|y/i.test(z.r) ? ' ' + ws.regelText('fremd-schreibung') : ''}` };
    }
    const z = waehle(alle, (x) => 'f:' + x.wort, ctx), um = zufall([true, false], rng), ab = (x) => (um ? x.wort : x.was);
    return { format: 'auswahl', frage: um ? `Welches Fremdwort bedeutet „${z.was}“?` : `Was bedeutet „${z.wort}“?`, optionen: optionen(ab(z), alle.map(ab), rng), richtig: ab(z), wort: 'f:' + z.wort, regel: 'fremd-bedeutung', merke: `„${z.wort}“ bedeutet: ${z.was}.` };
  },

  stil(stufe, format, ctx) {
    // Beim Verbessern nur Stellen aus einem Wort: Eine Karte mit zwei Wörtern würde die Lösung verraten
    const { rng } = ctx, alle = aufStufe(STIL, stufe).filter((x) => format !== 'fehler' || !/ /.test(x.r + x.f1)), z = waehle(alle, (x) => 's:' + x.satz, ctx);
    const basis = { wort: 's:' + z.satz, regel: ['stil-vergleich', 'stil-genitiv', 'stil-bezug'][stufe - 1], merke: `${z.merke} Richtig: ${eingesetzt(z.satz, z.r)}` };
    if (format === 'fehler') {
      const woerter = z.satz.slice(0, -1).split(' '), i = woerter.findIndex((x) => x.includes('___'));
      const [vor, nach] = woerter[i].split('___');
      woerter[i] = vor + z.f1 + nach;
      return { ...basis, format, modus: 'verbessern', frage: 'Eine Stelle ist falsch. Tippe sie an und verbessere sie.', woerter, ziele: [i], korrektur: { [i]: z.r }, optionen: mische([z.r, z.f1], rng), satzEnde: z.satz.at(-1) };
    }
    return { ...basis, format: 'luecke', frage: 'Was ist in der Schriftsprache richtig?', satz: z.satz, ...dreiAntworten(z, rng) };
  },
};
