// Rechtschreibung ab Klasse 7: schwierige Fälle bei Groß und Klein, getrennt oder zusammen, schwierige Wörter.
// Die Sätze stehen in schreiben-saetze.js. Jede Funktion: (stufe, format, ctx) → Inhalt, wie in themen.js.
import { mische, nimm, waehle } from './zufall.js';
import { GROSS_KLEIN, GROSS_KLEIN_MERKE, GETRENNT, GETRENNT_MERKE, GETRENNT_REGEL, GETRENNT_KARTEN, SCHWIERIG, SCHWIERIG_MERKE } from './schreiben-saetze.js';

const eingesetzt = (satz, wort) => satz.replace('___', `<b>${wort}</b>`);
const aufStufe = (liste, stufe) => liste.filter((x) => +x.stufe === stufe);
const andersGross = (w) => (w[0] === w[0].toUpperCase() ? w[0].toLowerCase() : w[0].toUpperCase()) + w.slice(1);
// Lücke mit zwei Schreibungen oder derselbe Satz mit dem falsch geschriebenen Wort
function stelle(satz, richtig, falsch, format, frage, basis, rng) {
  const optionen = mische([richtig, falsch], rng);
  if (format !== 'fehler') return { ...basis, format: 'luecke', frage, satz, optionen, richtig };
  const woerter = satz.slice(0, -1).split(' '), i = woerter.findIndex((x) => x.includes('___'));
  woerter[i] = falsch;
  return { ...basis, format, modus: 'verbessern', frage: 'Ein Wort ist falsch geschrieben. Tippe es an und verbessere es.', woerter, ziele: [i], korrektur: { [i]: richtig }, optionen, satzEnde: satz.at(-1) };
}

export const SCHREIBEN = {
  grossfaelle(stufe, format, ctx) {
    const klein = ctx.rng() < 0.5; // groß und klein gleich oft
    const z = waehle(aufStufe(GROSS_KLEIN, stufe).filter((x) => (x.r[0] === x.r[0].toLowerCase()) === klein), (x) => 'gk:' + x.satz, ctx), [regel, merke] = GROSS_KLEIN_MERKE[z.art];
    return stelle(z.satz, z.r, andersGross(z.r), format, 'Groß oder klein?', { wort: 'gk:' + z.satz, regel, merke: `${merke} Richtig: ${eingesetzt(z.satz, z.r)}` }, ctx.rng);
  },

  getrennt(stufe, format, ctx) {
    const { ws, rng } = ctx;
    if (format === 'sortieren') {
      const k = GETRENNT_KARTEN[stufe], karten = mische([...nimm(k.g, 3, rng).map((text) => ({ text, kiste: 'g' })), ...nimm(k.z, 3, rng).map((text) => ({ text, kiste: 'z' }))], rng);
      const regel = stufe === 1 ? 'getrennt-verb' : 'getrennt-fest';
      return { format, frage: 'Schreibt man die Teile getrennt oder zusammen?', kisten: [{ id: 'g', name: 'getrennt' }, { id: 'z', name: 'zusammen' }], karten, wort: 'gz:' + karten[0].text, regel, merke: ws.regelText(regel) };
    }
    const r = rng() < 0.5 ? 'g' : 'z', z = waehle(aufStufe(GETRENNT, stufe).filter((x) => x.r === r), (x) => 'gz:' + x.satz, ctx);
    return { format: 'luecke', frage: 'Getrennt oder zusammen?', satz: z.satz, optionen: [z.g, z.z], richtig: z[r], wort: 'gz:' + z.satz,
      regel: stufe === 3 ? 'getrennt-sinn' : GETRENNT_REGEL[z.art] || 'getrennt-fest', merke: `${GETRENNT_MERKE[z.art] || z.art} Richtig: ${eingesetzt(z.satz, z[r])}` };
  },

  schwierig(stufe, format, ctx) {
    const z = waehle(aufStufe(SCHWIERIG, stufe), (x) => 'sw:' + x.satz, ctx);
    return stelle(z.satz, z.r, z.f, format, 'Welche Schreibung ist richtig?', { wort: 'sw:' + z.satz, regel: ['schwer-paare', 'schwer-fremd', 'schwer-merken'][stufe - 1],
      merke: `${SCHWIERIG_MERKE[z.merke] || z.merke} Richtig: ${eingesetzt(z.satz, z.r)}` }, ctx.rng);
  },
};
