// Aufgaben für Klasse 5 und 6 auf Gymnasialniveau: ersetzt die leichten Erzeuger aus themen.js ab Stufe 2 und ergänzt
// Satzreihe und Satzgefüge, Pronomen, Wortbausteine, s-Laute, lange Vokale, v und ks und die Rechtschreibstrategien. Wörter und Sätze: klasse5-saetze.js.
// Jede Funktion: (stufe, format, ctx) → Inhalt, wie in themen.js; null heißt: weiter mit dem Erzeuger aus themen.js.
import { zufall, mische, nimm, waehle, optionen } from './zufall.js';
import { hilfsverbForm, praeteritum } from './saetze.js';
import { zeitSatz, WERDEN, WUERDE } from './klasse7.js';
import * as D from './klasse5-saetze.js';

const fett = (t) => `<b class="markiert">${t}</b>`;
const kisten = (o) => Object.entries(o).map(([id, name]) => ({ id, name }));
const setze = (satz, wort) => satz.replace('___', wort);
const markiert = (satz) => satz.replace(/\{(.+?)\}/, (_, t) => fett(t));
const gross = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const klein = (t) => t.charAt(0).toLowerCase() + t.slice(1);
const ohneArtikel = (t) => t.replace(/^(der|die|das) /, '');
const ende = (satz) => satz.match(/[.!?]$/)?.[0] || '';

// Satz mit genau einem falschen Wort, das man antippt und verbessert
function verbessern(satz, richtig, falsch, rng, frage) {
  const schluss = ende(satz), w = (schluss ? satz.slice(0, -1) : satz).split(' ');
  const i = w.findIndex((t) => t.replace(/[,;:]$/, '') === richtig);
  w[i] = w[i].replace(richtig, falsch);
  return { format: 'fehler', modus: 'verbessern', frage, woerter: w, ziele: [i], korrektur: { [i]: richtig }, optionen: mische([richtig, falsch], rng), satzEnde: schluss };
}
// Buchstaben-Lücken an den Stellen, an denen sich richtige und falsche Form unterscheiden
const VERWECHSLER = { d: 't', t: 'd', b: 'p', g: 'k', k: 'c', ä: 'e', i: 'e', e: 'i', z: 't', c: 'k', s: 'ß', ß: 's', ü: 'u', u: 'ü', a: 'ä', ö: 'o', o: 'ö', n: 'm', m: 'n', r: 'l', l: 'r', p: 'b' };
export function lueckenStelle(ziel, falsch, rng) {
  let a = 0, b = 0;
  while (a < Math.min(ziel.length, falsch.length) && ziel[a] === falsch[a]) a++;
  while (b < Math.min(ziel.length, falsch.length) - a && ziel.at(-1 - b) === falsch.at(-1 - b)) b++;
  let von = a, bis = ziel.length - b;
  if (bis <= von) { von = Math.min(falsch[a] === 'e' ? a - 1 : a, ziel.length - 1); bis = von + 1; } // dort hat die falsche Form einen Buchstaben zu viel: Masch_ne, mer_en
  if (bis - von === 1 && ziel[von] === ziel[von - 1]) von--; // Doppelkonsonant: beide Buchstaben fehlen
  if (/ie|tz|ck/.test(ziel.slice(von - 1, bis)) && bis - von === 1) von--;
  if (/ie|tz|ck/.test(ziel.slice(von, bis + 1)) && bis - von === 1) bis++;
  const luecken = Array.from({ length: bis - von }, (_, i) => von + i);
  const set = new Set(luecken.flatMap((i) => [ziel[i].toLowerCase(), VERWECHSLER[ziel[i].toLowerCase()]]).filter(Boolean));
  const fuell = 'aeinrstlhmu';
  while (set.size < Math.max(6, luecken.length + 3)) set.add(zufall([...fuell], rng));
  return { ziel, luecken, tasten: mische([...set], rng) };
}

// Rechtschreibung mit schwierigeren Wörtern (auch Verben, Adjektive und Ausnahmen)
function recht(thema, regel, stufe, format, ctx) {
  const { ws, rng } = ctx;
  const z = waehle(D.RECHTSCHREIBUNG[thema], (x) => 'r:' + x.wort, ctx);
  const basis = { wort: 'r:' + z.wort, regel, merke: `${z.hilfe}. Richtig: ${z.wort}. ${ws.regelText(regel)}` };
  if (format === 'buchstaben') return { ...basis, format, frage: 'Ergänze die fehlenden Buchstaben.', ...lueckenStelle(z.wort, z.falsch, rng), vorsatz: '' };
  if (format === 'eintippen') return { ...basis, format, frage: `Verbessere das Wort: „${z.falsch}“`, loesung: z.wort };
  if (format === 'fehler') return { ...basis, ...verbessern(z.satz, z.wort, z.falsch, rng, 'Ein Wort ist falsch geschrieben. Tippe es an und verbessere es.') };
  if (format === 'luecke') return { ...basis, format, frage: 'Welche Schreibweise ist richtig?', satz: z.satz.replace(z.wort, '___'), optionen: mische([z.wort, z.falsch], rng), richtig: z.wort };
  const andere = nimm(D.RECHTSCHREIBUNG[thema].filter((x) => x !== z), 2, rng);
  return { ...basis, format: 'auswahl', frage: 'Welches Wort ist richtig geschrieben?', optionen: mische([z.wort, ...andere.map((x) => x.falsch)], rng), richtig: z.wort };
}

const ART_NAME = { N: 'Nomen', V: 'Verb', A: 'Adjektiv', R: 'Artikel', F: 'Pronomen', P: 'Präposition', K: 'Konjunktion', D: 'Adverb' };
const ART_MEHRZAHL = { N: 'Nomen', V: 'Verben', A: 'Adjektive', R: 'Artikel', F: 'Pronomen', P: 'Präpositionen', K: 'Konjunktionen', D: 'Adverbien' };
const ART_REGEL = { N: 'wortart-nomen', V: 'wortart-verb', A: 'wortart-adjektiv', R: 'wortart-klein', F: 'wortart-klein', P: 'wortart-klein', K: 'wortart-unveraenderlich', D: 'wortart-unveraenderlich' };
const ERSTES = { V: 'Verb + Nomen', A: 'Adjektiv + Nomen', N: 'Nomen + Nomen' };
const PRON = { ich: 'ich', du: 'du', er: 'er/sie/es', wir: 'wir', ihr: 'ihr', sie: 'sie (viele)' };

export const AB_STUFE = {
  artikel(stufe, format, ctx) {
    const { ws, rng } = ctx;
    if (stufe === 1) return null;
    const schwer = stufe === 3, quelle = schwer ? D.KOMPOSITA_SCHWER : D.NACHSILBEN, regel = schwer ? 'artikel-grundwort' : 'artikel-nachsilbe';
    const gw = (k) => `das Grundwort ${k.grundwort} bestimmt den Artikel: ${k.artikel} ${k.grundwort}, ${k.artikel} ${k.wort}`;
    const merke = (k) => (schwer ? `${gross(gw(k))}.` : `${gross(k.artikel)} ${k.wort}: ${k.ausnahme ? `Das ist eine Ausnahme zum Merken.` : `Nomen auf ${k.endung} haben den Artikel „${k.artikel}“.`} ${ws.regelText(regel)}`);
    const frisch = (l, n) => { const f = l.filter((x) => !ctx.benutzt?.has('n:' + x.wort)); return [...mische(f, rng), ...mische(l.filter((x) => !f.includes(x)), rng)].slice(0, n); };
    if (format === 'sortieren') {
      const karten = ['der', 'die', 'das'].flatMap((a) => frisch(quelle.filter((x) => x.artikel === a), 2));
      return { format, frage: 'Sortiere: der, die oder das?', kisten: ['der', 'die', 'das'].map((a) => ({ id: a, name: a, genus: a })), karten: mische(karten.map((k) => ({ text: k.wort, kiste: k.artikel })), rng), wort: 'n:' + karten[0].wort, regel, merke: merke(karten[0]) };
    }
    if (format === 'regel' && !schwer) {
      const e = zufall(['-ung', '-heit', '-keit', '-schaft', '-ion', '-tät', '-ling', '-ment'], rng), b = frisch(quelle.filter((x) => x.endung === e), 3), a = b[0].artikel;
      const satz = (x) => `Nomen auf ${e} haben den Artikel „${x}“.`;
      return { format, frage: 'Schau dir die Nachsilbe an. Welche Regel stimmt?', beispiele: b.map((x) => x.wort), optionen: mische(['der', 'die', 'das'].map(satz), rng), richtig: satz(a), wort: 'n:' + b[0].wort, regel, merke: merke(b[0]) };
    }
    if (format === 'regel') return null;
    const k = waehle(quelle, (x) => 'n:' + x.wort, ctx);
    return { format: 'auswahl', frage: 'Welcher Artikel passt?', text: `<span class="blank">___</span> ${k.wort}`, optionen: ['der', 'die', 'das'], richtig: k.artikel, genus: true, wort: 'n:' + k.wort, regel, merke: merke(k) };
  },

  mehrzahl(stufe, format, ctx) {
    const { ws, rng } = ctx;
    if (stufe === 1) return null;
    if (format === 'luecke') {
      const z = waehle(D.PLURAL_DOPPELT, (x) => 'd:' + x.satz, ctx);
      return { format, frage: `„${z.wort}“ hat zwei Bedeutungen und zwei Plurale. Welcher passt?`, satz: z.satz, optionen: mische([z.richtig, z.falsch], rng), richtig: z.richtig, wort: 'd:' + z.satz, regel: 'mehrzahl-doppelt', merke: `${gross(z.merke)}. Richtig: ${setze(z.satz, z.richtig)}` };
    }
    const quelle = stufe === 2 ? D.PLURAL_2 : D.PLURAL_3, n = waehle(quelle, (x) => 'n:' + x.wort, ctx), regel = n.regel || 'mehrzahl-fremd';
    const basis = { wort: 'n:' + n.wort, regel, merke: `${n.artikel} ${n.wort} – die ${n.plural}. ${ws.regelText(regel)}` };
    if (format === 'paare') {
      const ns = [n, ...nimm(quelle.filter((x) => x !== n), 3, rng)];
      return { ...basis, format, frage: 'Verbinde Singular und Plural.', paare: ns.map((x) => [`${x.artikel} ${x.wort}`, `die ${x.plural}`]) };
    }
    if (format === 'eintippen') return { ...basis, format, frage: `Schreibe den Plural: ${n.artikel} ${n.wort}, die …`, loesung: n.plural, auch: n.auch ? [n.auch] : [] };
    return { ...basis, format: 'auswahl', frage: 'Wie heißt der Plural?', text: `${n.artikel} ${n.wort}, die <span class="blank">___</span>`, optionen: mische([n.plural, n.f1, n.f2], rng), richtig: n.plural };
  },

  wortarten(stufe, format, ctx) {
    const { ws, rng } = ctx;
    if (stufe === 1 || format === 'sortieren' || (stufe === 3 && format === 'auswahl' && rng() < 0.4)) return null;
    const arten = stufe === 2 ? ['N', 'V', 'A', 'F', 'P'] : ['D', 'P', 'F', 'K'];
    const satzVon = (s) => s.map((w) => w.wort).join(' ') + '.';
    const moeglich = D.WORTARTEN_SAETZE.filter((s) => s.some((w) => arten.includes(w.art)));
    const s = waehle(moeglich, (x) => 's:' + satzVon(x), ctx), da = arten.filter((a) => s.some((w) => w.art === a)), wort = 's:' + satzVon(s);
    if (format === 'fehler') {
      const a = zufall(da, rng);
      return { format, modus: 'markieren', frage: `Tippe alle ${ART_MEHRZAHL[a]} an.`, woerter: s.map((w) => w.wort), satzEnde: '.', ziele: s.map((w, i) => (w.art === a ? i : -1)).filter((i) => i >= 0), wort, regel: ART_REGEL[a],
        merke: `${ART_MEHRZAHL[a]} in diesem Satz: ${s.filter((w) => w.art === a).map((w) => w.wort.replace(',', '')).join(', ')}. ${ws.regelText(ART_REGEL[a])}` };
    }
    const a = zufall(da, rng), i = zufall(s.map((w, k) => (w.art === a ? k : -1)).filter((k) => k >= 0), rng), w = s[i].wort.replace(',', '');
    return { format: 'auswahl', frage: 'Welche Wortart ist das markierte Wort?', text: s.map((x, k) => (k === i ? x.wort.replace(w, fett(w)) : x.wort)).join(' ') + '.', optionen: optionen(ART_NAME[a], Object.values(ART_NAME), rng), richtig: ART_NAME[a], wort, regel: ART_REGEL[a],
      merke: `„${w}“ gehört hier zur Wortart ${ART_NAME[a]}. ${ws.regelText(ART_REGEL[a])}` };
  },

  grossklein(stufe, format, ctx) {
    const { ws, rng } = ctx;
    if (stufe === 1) return null;
    if (format === 'sortieren') {
      const liste = D.GROSS_LUECKEN.filter((x) => x.art !== 'p'), z = waehle(liste, (x) => 'g:' + x.satz, ctx), istGross = (x) => /^[A-ZÄÖÜ]/.test(x.richtig), rest = mische(liste.filter((x) => x !== z), rng);
      const l = [z, ...rest.filter((x) => istGross(x) === istGross(z)).slice(0, 1), ...rest.filter((x) => istGross(x) !== istGross(z)).slice(0, 2)];
      return { format, frage: 'Groß oder klein? Entscheide für das markierte Wort.', kisten: kisten({ gross: 'groß', klein: 'klein' }), karten: mische(l.map((x) => ({ text: setze(x.satz, fett(klein(x.richtig))), kiste: istGross(x) ? 'gross' : 'klein' })), rng),
        wort: 'g:' + z.satz, regel: { v: 'gross-nominalisierung', a: 'gross-adjektiv', z: 'gross-zeit', k: 'gross-adjektiv' }[z.art], merke: `${D.GROSS_MERKE[z.art]} Richtig: ${setze(z.satz, z.richtig)}` };
    }
    if (stufe === 2) {
      const s = waehle(D.GROSS_SAETZE, (x) => 's:' + x, ctx), w = s.split(' ');
      return { format: 'fehler', modus: 'markieren', frage: 'Hier ist alles klein geschrieben. Tippe alle Wörter an, die man großschreibt, auch das erste Wort im Satz.', woerter: w.map((x) => x.toLowerCase()), satzEnde: '.',
        ziele: w.map((x, i) => (/^[A-ZÄÖÜ]/.test(x) ? i : -1)).filter((i) => i >= 0), wort: 's:' + s, regel: 'gross-abstrakt', merke: `${ws.regelText('gross-abstrakt')} Richtig: ${s}.` };
    }
    const z = waehle(format === 'fehler' ? D.GROSS_LUECKEN.filter((x) => x.art !== 'k') : D.GROSS_LUECKEN, (x) => 'g:' + x.satz, ctx), f = /^[A-ZÄÖÜ]/.test(z.richtig) ? klein(z.richtig) : gross(z.richtig), satz = setze(z.satz, z.richtig);
    const regel = { v: 'gross-nominalisierung', a: 'gross-adjektiv', z: 'gross-zeit', k: 'gross-adjektiv', p: 'gross-anrede' }[z.art], basis = { wort: 'g:' + z.satz, regel, merke: `${D.GROSS_MERKE[z.art]} Richtig: ${satz}` };
    if (format === 'fehler') return { ...basis, ...verbessern(satz, z.richtig, f, rng, 'Ein Wort ist falsch geschrieben: groß oder klein? Tippe es an und verbessere es.') };
    return { ...basis, format: 'luecke', frage: 'Groß oder klein?', satz: z.satz, optionen: mische([z.richtig, f], rng), richtig: z.richtig };
  },

  personalformen(stufe, format, ctx) {
    const { ws, rng } = ctx;
    if (stufe === 1) return null;
    if (stufe === 2) {
      if (format !== 'luecke' && format !== 'auswahl') return null;
      const z = waehle(D.IMPERATIV, (x) => 'i:' + x.inf, ctx);
      return { format, frage: `Imperativ: Welche Form von „${z.inf}“ ist richtig?`, ...(format === 'luecke' ? { satz: z.satz } : { text: z.satz.replace('___', '<span class="blank">___</span>') }), optionen: mische([z.richtig, z.f1, z.f2], rng), richtig: z.richtig, wort: 'i:' + z.inf, regel: 'person-imperativ',
        merke: `${ws.regelText('person-imperativ')} Hier: ${setze(z.satz, z.richtig)}` };
    }
    if (format === 'eintippen' || format === 'buchstaben' || format === 'paare') {
      const z = waehle(D.PERSON_SCHWER, (x) => 'v:' + x.inf, ctx);
      return { format: 'eintippen', frage: `Schreibe die Präsensform: ${PRON[z.person]} … (${z.inf})`, loesung: z.form, wort: 'v:' + z.inf, regel: 'person-vokal', merke: `${ws.regelText('person-vokal')} Hier: ${PRON[z.person]} ${z.form}.` };
    }
    const s = waehle(D.FINIT, (x) => 'f:' + x, ctx), w = s.split(' ').map((x) => ({ text: x.replace(/[*_]/g, ''), art: x[0] === '*' ? 'f' : x[0] === '_' ? 'i' : '' }));
    const schluss = /^\*Willst/.test(s) ? '?' : '.', liste = (a) => w.filter((x) => x.art === a).map((x) => `„${x.text.replace(',', '')}“`).join(' und ');
    const basis = { wort: 'f:' + s, regel: 'person-finit', merke: `Finit: ${liste('f')}. Infinit: ${liste('i')}. ${ws.regelText('person-finit')}` };
    const ziel = rng() < 0.5 ? 'f' : 'i';
    if (format === 'fehler') return { ...basis, format, modus: 'markieren', frage: ziel === 'f' ? 'Tippe das finite Verb an.' : `Tippe ${w.filter((x) => x.art === 'i').length > 1 ? 'beide infiniten Verben' : 'das infinite Verb'} an.`, woerter: w.map((x) => x.text), satzEnde: schluss, ziele: w.map((x, i) => (x.art === ziel ? i : -1)).filter((i) => i >= 0) };
    const i = w.findIndex((x) => x.art === ziel);
    return { ...basis, format: 'auswahl', frage: 'Ist das markierte Verb finit oder infinit?', text: w.map((x, k) => (k === i ? fett(x.text) : x.text)).join(' ') + schluss, optionen: ['finit (gebeugt)', 'infinit (nicht gebeugt)'], richtig: ziel === 'f' ? 'finit (gebeugt)' : 'infinit (nicht gebeugt)' };
  },

  zeitformen(stufe, format, ctx) {
    const { ws, rng } = ctx;
    const quelle = ws.verben.filter((v) => v.unregelmaessig && v.hilfsverb !== 'beide' && !['sein', 'werden', 'haben', 'sterben', 'wissen'].includes(v.infinitiv) && v.partizip !== v.infinitiv
      && v.rahmen.some((r) => v.praesens[r.person] !== praeteritum(v, r.person)));
    const v = waehle(quelle, (x) => 'v:' + x.infinitiv, ctx), wort = 'v:' + v.infinitiv;
    if (stufe === 1) {
      if (format !== 'eintippen') return null; // starke Verben: themen.js
      return { format, frage: `Schreibe das Präteritum: ${v.infinitiv}, gestern er …`, loesung: v.praeteritum, wort, regel: 'zeit-stark', merke: `${ws.regelText('zeit-stark')} Hier: ${v.infinitiv} – er ${v.praeteritum}.` };
    }
    const hv = v.hilfsverb === 'sein' ? 'sein' : 'haben';
    if (stufe === 2) {
      if (format === 'eintippen') return { format, frage: `Perfekt: Schreibe das Partizip II von „${v.infinitiv}“. Er ${hilfsverbForm(hv, 'er')} …`, loesung: v.partizip, wort, regel: 'zeit-perfekt', merke: `${ws.regelText('zeit-perfekt')} Hier: er ${hilfsverbForm(hv, 'er')} ${v.partizip}.` };
      if (rng() < 0.4) return null; // haben oder sein: themen.js
      const r = zufall(v.rahmen, rng), s = zeitSatz(v, r, 'Futur I');
      return { format: 'luecke', frage: 'Setze den Satz ins Futur.', satz: s.luecke, optionen: optionen(s.form, [praeteritum({ praeteritum: 'wurde' }, r.person), WUERDE[r.person], hilfsverbForm(hv, r.person)], rng), richtig: s.form, wort, regel: 'zeit-futur', merke: `${ws.regelText('zeit-futur')} Richtig: ${s.satz}` };
    }
    const ZEITEN = ['Präsens', 'Präteritum', 'Perfekt', 'Futur I'], r = zufall(v.rahmen.filter((x) => v.praesens[x.person] !== praeteritum(v, x.person)), rng), satz = (z) => zeitSatz(v, r, z).satz;
    if (format === 'sortieren') {
      const vs = [v, ...nimm(quelle.filter((x) => x !== v && x.praesens.er !== x.praeteritum), 5, rng)], drei = ['Präteritum', 'Perfekt', 'Futur I'];
      const kurz = (x, z) => zeitSatz(x, { person: 'er', subjekt: 'er' }, z).satz.slice(0, -1);
      return { format, frage: 'In welcher Zeitform stehen die Verben?', kisten: drei.map((z) => ({ id: z, name: z })), karten: mische(vs.map((x, i) => ({ text: kurz(x, drei[i % 3]), kiste: drei[i % 3] })), rng), wort, regel: 'zeit-erkennen', merke: ws.regelText('zeit-erkennen') };
    }
    const zeit = zufall(ZEITEN.slice(1), rng);
    if (rng() < 0.5) return { format: 'auswahl', frage: `Setze den Satz ins ${zeit}. Welcher Satz ist richtig?`, text: satz('Präsens'), optionen: mische(ZEITEN.slice(1).map(satz), rng), richtig: satz(zeit), wort, regel: 'zeit-erkennen', merke: `${zeit}: ${satz(zeit)} ${ws.regelText('zeit-erkennen')}` };
    const frage = zufall(ZEITEN, rng);
    return { format: 'auswahl', frage: 'In welcher Zeitform steht der Satz?', text: satz(frage), optionen: ZEITEN, richtig: frage, wort, regel: 'zeit-erkennen', merke: `Hier: ${frage}. ${ws.regelText('zeit-erkennen')}` };
  },

  steigerung(stufe, format, ctx) {
    const { ws, rng } = ctx;
    if (stufe === 1) return null;
    if (stufe === 2) {
      if (format !== 'luecke' || rng() < 0.3) return null;
      const z = waehle(D.ALS_WIE, (x) => 'w:' + x.satz, ctx);
      return { format, frage: '„als“ oder „wie“?', satz: z.satz, optionen: mische(['als', 'wie', 'als wie'], rng), richtig: z.richtig, wort: 'w:' + z.satz, regel: 'steigerung-als', merke: `${ws.regelText('steigerung-als')} Richtig: ${setze(z.satz, z.richtig)}` };
    }
    if (format === 'luecke') {
      if (rng() < 0.25) return null; // Superlativ im Satz: themen.js
      const z = waehle(D.ADJEKTIV_ENDUNG, (x) => 'e:' + x.satz, ctx);
      return { format, frage: `Welche Form von „${z.pos}“ passt?`, satz: z.satz, optionen: mische([z.richtig, z.f1, z.f2], rng), richtig: z.richtig, wort: 'e:' + z.satz, regel: 'adjektiv-endung', merke: `${ws.regelText('adjektiv-endung')} Richtig: ${setze(z.satz, z.richtig)}` };
    }
    const a = waehle(D.STEIGERN_SCHWER, (x) => 'a:' + x.pos, ctx), komp = rng() < 0.5;
    const regel = ['hart', 'kurz', 'groß', 'klug'].includes(a.pos) ? 'steigerung-umlaut' : a.pos === 'heiß' ? 'steigerung-regel' : 'steigerung-unregel';
    return { format: 'eintippen', frage: `Schreibe den ${komp ? 'Komparativ' : 'Superlativ'}: ${a.pos}, ${komp ? '…' : 'am …'}`, loesung: komp ? a.komp : a.sup, wort: 'a:' + a.pos, regel, merke: `Hier: ${a.pos} – ${a.komp} – am ${a.sup}. ${ws.regelText(regel)}` };
  },

  komposita(stufe, format, ctx) {
    const { ws, rng } = ctx;
    if (stufe === 1) return null;
    if (stufe === 3) {
      const z = waehle(D.FUGEN_SCHWER, (x) => 'k:' + x.wort, ctx);
      return { format: 'baukasten', modus: 'fuge', frage: 'Welches Fugenelement fehlt?', links: z.bw, rechts: z.gw.toLowerCase(), fugen: ['–', 's', 'n', 'en', 'e', 'er'], richtig: z.fuge || '–', wort: 'k:' + z.wort, regel: 'kompositum-fuge', loesungWort: z.wort, merke: `${[z.bw, z.fuge, z.gw].filter(Boolean).join(' + ')} = ${z.wort}. ${ws.regelText('kompositum-fuge')}` };
    }
    if (format === 'eintippen') {
      const z = waehle(D.VERGLEICHE, (x) => 'k:' + x.wort, ctx);
      return { format, frage: `Bilde ein zusammengesetztes Adjektiv: ${z.wie}`, loesung: z.wort, wort: 'k:' + z.wort, regel: 'kompositum-wortart', merke: `${gross(z.wie)}: ${z.wort}. ${ws.regelText('kompositum-wortart')}` };
    }
    const z = waehle(D.KOMPOSITA_ARTEN, (x) => 'k:' + x.wort, ctx), basis = { wort: 'k:' + z.wort, regel: 'kompositum-wortart', merke: `${z.wort} kommt von „${z.teil}“: ${ERSTES[z.art]}. ${ws.regelText('kompositum-wortart')}` };
    if (format === 'sortieren') {
      const andere = nimm(D.KOMPOSITA_ARTEN.filter((x) => x !== z), 27, rng), karten = ['V', 'A', 'N'].flatMap((a) => [z, ...andere].filter((x) => x.art === a).slice(0, 2));
      return { ...basis, format, frage: 'Welche Wortart hat das Bestimmungswort, also der erste Teil?', kisten: kisten({ V: 'Verb', A: 'Adjektiv', N: 'Nomen' }), karten: mische(karten.map((x) => ({ text: x.wort, kiste: x.art })), rng) };
    }
    return { ...basis, format: 'auswahl', frage: `Aus welchen Wortarten besteht „${z.wort}“?`, optionen: mische(Object.values(ERSTES), rng), richtig: ERSTES[z.art] };
  },

  wortfelder(stufe, format, ctx) {
    const { ws, rng } = ctx;
    if (stufe === 1) return null;
    if (format === 'luecke') {
      const z = waehle(D.GENAU, (x) => 'w:' + x.satz, ctx);
      return { format, frage: 'Welches Wort passt am genauesten?', satz: z.satz, optionen: mische([z.richtig, z.f1, z.f2], rng), richtig: z.richtig, wort: 'w:' + z.satz, regel: 'wortfeld-genau', merke: `${ws.regelText('wortfeld-genau')} Richtig: ${setze(z.satz, z.richtig)}` };
    }
    if (stufe === 3) return null; // Wortfamilie mit ähnlichen Wörtern: themen.js
    const f = zufall(D.WORTFELDER, rng), drei = nimm(f.woerter, 3, rng), g = zufall(D.WORTFELDER.filter((x) => x !== f && x.art === f.art), rng);
    const frei = g.woerter.filter((x) => !ctx.benutzt?.has('w:' + x)), fremd = zufall(frei.length ? frei : g.woerter, rng);
    return { format: 'passtnicht', frage: `Welches Wort gehört nicht zum Wortfeld „${f.name}“?`, woerter: mische([...drei, fremd], rng), richtig: fremd, wort: 'w:' + fremd, regel: 'wortfeld', merke: `${gross(drei.join(', '))} gehören zum Wortfeld „${f.name}“. „${fremd}“ gehört zum Wortfeld „${g.name}“.` };
  },

  faelle(stufe, format, ctx) {
    const { ws, rng } = ctx;
    if (stufe === 3 && format === 'paare') {
      const n = waehle(D.DEKLINATION.filter((x) => x.artikel === 'der'), (x) => 'n:' + x.wort, ctx);
      return { format, frage: 'Verbinde jeden Fall mit der passenden Form.', paare: [['Nominativ', `der ${n.wort}`], ['Genitiv', `des ${n.gen}`], ['Dativ', `dem ${n.obl}`], ['Akkusativ', `den ${n.obl}`]], wort: 'n:' + n.wort, regel: 'fall-deklination',
        merke: `der ${n.wort}, des ${n.gen}, dem ${n.obl}, den ${n.obl}. ${ws.regelText('fall-deklination')}` };
    }
    if (stufe === 3 && format === 'eintippen') {
      const n = waehle(D.DEKLINATION, (x) => 'n:' + x.wort, ctx), schwach = n.obl !== n.wort, die = n.artikel === 'die';
      const [fall, art, loesung] = zufall([!die && ['Genitiv Singular', 'des', n.gen], ['Dativ Plural', 'den', n.datpl], ['Genitiv Plural', 'der', n.pl], schwach && ['Dativ Singular', 'dem', n.obl], schwach && ['Akkusativ Singular', 'den', n.obl]].filter(Boolean), rng);
      return { format, frage: `Dekliniere „${n.artikel} ${n.wort}“: ${fall}, ${art} …`, loesung, auch: loesung === n.gen && n.auch ? [n.auch] : [], wort: 'n:' + n.wort, regel: 'fall-deklination', merke: `${fall}: ${art} ${loesung}. ${ws.regelText('fall-deklination')}` };
    }
    if (stufe !== 3 || format !== 'luecke' || rng() < 0.6) return null;
    const z = waehle(D.WECHSEL, (x) => 'f:' + x.satz, ctx), wohin = z.frage === 'Wohin?';
    return { format, frage: `Welcher Artikel passt? Frage: ${z.frage}`, satz: z.satz, optionen: mische(z.genus === 'f' ? ['die', 'der', 'dem'] : ['der', 'den', 'dem'], rng), richtig: z.richtig, wort: 'f:' + z.satz, regel: 'fall-praeposition', merke: `${ws.regelText('fall-praeposition')} Hier: ${z.frage} ${wohin ? 'Akkusativ' : 'Dativ'}. ${setze(z.satz, z.richtig)}` };
  },

  verlaengerung: (s, f, c) => (s === 1 ? null : recht('verlaengerung', 'verlaengern', s, f, c)),
  ableitung: (s, f, c) => (s === 1 ? null : recht('ableitung', 'ableiten', s, f, c)),
  doppel: (s, f, c) => (s === 1 ? null : recht('doppel', 'doppel-kurz', s, f, c)),
  ie: (s, f, c) => (s === 1 ? null : recht('ie', 'ie-lang', s, f, c)),
  tzck: (s, f, c) => (s === 1 ? null : recht('tzck', 'tzck-kurz', s, f, c)),
};

const PRON_ART = { p: 'Personalpronomen', b: 'Possessivpronomen', d: 'Demonstrativpronomen' };
const satzbau = (z) => `${z.a}${['und', 'oder'].includes(z.konj) ? '' : ','} ${z.konj} ${z.b}.`;

// Zwei Kisten mit je drei Wörtern
function zweiKisten(namen, woerter, frage, regel, ctx) {
  const karten = Object.keys(namen).flatMap((id) => nimm(woerter[id], 3, ctx.rng).map((text) => ({ text, kiste: id })));
  return { format: 'sortieren', frage, kisten: kisten(namen), karten: mische(karten, ctx.rng), wort: 'z:' + karten.map((k) => k.text).join(), regel, merke: ctx.ws.regelText(regel) };
}
const STRATEGIE = { V: 'verlängern', Z: 'zerlegen und verlängern', A: 'ableiten', M: 'merken' };

export const KLASSE5 = {
  dehnung(stufe, format, ctx) {
    if (format === 'sortieren') return zweiKisten({ hoerbar: 'h ist hörbar', stumm: 'Merkwort mit h' }, D.H_WOERTER, 'Sprich in Silben: Hörst du das h am Anfang der zweiten Silbe?', 'dehnung-h', ctx);
    const x = recht('dehnung', 'dehnung-h', stufe, format, ctx), w = x.wort.slice(2), regel = /aa|ee|oo/.test(w) ? 'dehnung-doppelvokal' : /(^|[^cs])h/.test(w) ? 'dehnung-h' : 'dehnung-ohne';
    return { ...x, regel, merke: x.merke.replace(ctx.ws.regelText('dehnung-h'), ctx.ws.regelText(regel)) };
  },

  laute(stufe, format, ctx) {
    if (format === 'sortieren') return zweiKisten({ f: 'v klingt wie f', w: 'v klingt wie w' }, D.V_WOERTER, 'Sprich die Wörter deutlich. Wie klingt das v?', 'laut-v', ctx);
    const x = recht('laute', 'laut-v', stufe, format, ctx), regel = /v/i.test(x.wort.slice(2)) ? 'laut-v' : 'laut-ks';
    return { ...x, regel, merke: x.merke.replace(ctx.ws.regelText('laut-v'), ctx.ws.regelText(regel)) };
  },

  strategien(stufe, format, ctx) {
    const { ws, rng } = ctx;
    if (stufe === 1) {
      if (format === 'sortieren') return zweiKisten({ offen: 'offene erste Silbe', geschlossen: 'geschlossene erste Silbe' }, D.ERSTE_SILBE, 'Schwinge die Silben. Endet die erste Silbe mit einem Vokal oder mit einem Konsonanten?', 'strategie-silbe', ctx);
      const z = waehle(D.SCHWINGEN, (x) => 's:' + x.wort, ctx);
      return { format: 'auswahl', frage: 'Schwinge die Silben. In welchem Wort fehlt nichts?', optionen: mische([z.wort, z.f1, z.f2], rng), richtig: z.wort, wort: 's:' + z.wort, regel: 'strategie-schwingen', merke: `${z.silben}. ${ws.regelText('strategie-schwingen')}` };
    }
    if (stufe === 2) {
      const regel = (a) => ({ V: 'strategie-verlaengern', Z: 'strategie-zerlegen', A: 'strategie-ableiten', M: 'strategie-merken' }[a]);
      if (format === 'sortieren') {
        const arten = nimm(['V', 'Z', 'A', 'M'], 3, rng), karten = arten.flatMap((a) => nimm(D.STRATEGIEN.filter((x) => x.art === a), 2, rng));
        return { format, frage: 'Welche Strategie hilft dir an der markierten Stelle?', kisten: kisten(Object.fromEntries(arten.map((a) => [a, STRATEGIE[a]]))), karten: mische(karten.map((x) => ({ text: markiert(x.wort), kiste: x.art })), rng), wort: 's:' + karten.map((x) => x.wort).join(), regel: regel(arten[0]), merke: arten.map((a) => ws.regelText(regel(a))).join(' ') };
      }
      const z = waehle(D.STRATEGIEN, (x) => 's:' + x.wort, ctx);
      return { format: 'auswahl', frage: 'Welche Strategie hilft dir an der markierten Stelle?', text: markiert(z.wort), optionen: Object.values(STRATEGIE), richtig: STRATEGIE[z.art], wort: 's:' + z.wort, regel: regel(z.art), merke: `Hier: ${z.beweis}. ${ws.regelText(regel(z.art))}` };
    }
    const z = waehle(D.BEWEISE, (x) => 's:' + x.wort, ctx), regel = /ä/.test(z.stelle) ? 'strategie-ableiten' : z.wort.startsWith('er ') ? 'strategie-verlaengern' : 'strategie-zerlegen';
    return { format: 'auswahl', frage: `Welches Wort beweist, dass man „${z.wort}“ mit ${z.stelle} schreibt?`, optionen: mische([z.richtig, z.f1, z.f2], rng), richtig: z.richtig, wort: 's:' + z.wort, regel, merke: `Beweiswort: ${z.richtig}. ${ws.regelText(regel)}` };
  },

  slaute(stufe, format, ctx) {
    const { ws, rng } = ctx;
    if (stufe < 3) return recht('slaute', 'slaut-regel', stufe, format, ctx);
    const z = waehle(D.SLAUT_VERBEN, (x) => 's:' + x.satz, ctx), satz = setze(z.satz, z.richtig), basis = { wort: 's:' + z.satz, regel: 'slaut-wechsel', merke: `${z.merke}. ${ws.regelText('slaut-wechsel')}` };
    if (format === 'fehler') return { ...basis, ...verbessern(satz, z.richtig, z.f1, rng, 'Ein Wort ist falsch geschrieben. Tippe es an und verbessere es.') };
    return { ...basis, format: 'luecke', frage: 's, ss oder ß?', satz: z.satz, optionen: mische([z.richtig, z.f1, z.f2], rng), richtig: z.richtig };
  },

  satzbau(stufe, format, ctx) {
    const { ws, rng } = ctx;
    if (stufe === 1) {
      if (format === 'sortieren') {
        const i = mische(D.TEILSAETZE.neben.map((_, k) => k), rng);
        return { format, frage: 'Hauptsatz oder Nebensatz? Achte darauf, wo das finite Verb steht.', kisten: kisten({ haupt: 'Hauptsatz', neben: 'Nebensatz' }), wort: 't:' + D.TEILSAETZE.neben[i[0]], regel: 'bau-neben', merke: ws.regelText('bau-neben'),
          karten: mische([...i.slice(0, 2).map((k) => ({ text: D.TEILSAETZE.neben[k], kiste: 'neben' })), ...i.slice(2, 4).map((k) => ({ text: D.TEILSAETZE.haupt[k], kiste: 'haupt' }))], rng) };
      }
      const z = waehle(D.SATZARTEN, (x) => 'a:' + x.satz, ctx), zeichen = { Aussagesatz: 'einen Punkt', Fragesatz: 'ein Fragezeichen', Aufforderungssatz: 'ein Ausrufezeichen' }[z.art];
      return { format: 'auswahl', frage: 'Welche Satzart ist das? Das Satzzeichen fehlt noch.', text: `${z.satz} …`, optionen: ['Aussagesatz', 'Fragesatz', 'Aufforderungssatz'], richtig: z.art, wort: 'a:' + z.satz, regel: 'bau-art', merke: `Das ist ein ${z.art}. Am Ende setzt man ${zeichen}. ${ws.regelText('bau-art')}` };
    }
    const alle = [...D.SATZBAU.map((z) => ({ typ: z.typ, satz: satzbau(z), wort: z.a, z })), ...D.GEFUEGE_VORN.map((z) => ({ typ: 'G', satz: `${z.neben}, ${z.haupt}.`, wort: z.neben, vorn: z }))];
    if (stufe === 2) {
      if (format === 'luecke') {
        const z = waehle(D.SATZBAU.filter((x) => x.f1), (x) => 'b:' + x.a, ctx);
        return { format, frage: 'Welche Konjunktion passt? Achte darauf, wo das finite Verb steht.', satz: `${z.a}, ___ ${z.b}.`, optionen: mische([z.konj, z.f1, z.f2], rng), richtig: z.konj, wort: 'b:' + z.a, regel: 'bau-konj', merke: `${ws.regelText('bau-konj')} Richtig: ${satzbau(z)}` };
      }
      const NAME = { R: 'Satzreihe', G: 'Satzgefüge' }, s = waehle(alle, (x) => 'b:' + x.wort, ctx);
      if (format === 'sortieren') {
        const r = nimm(alle.filter((x) => x.typ === 'R' && x !== s), 2, rng), g = nimm(alle.filter((x) => x.typ === 'G' && x !== s), 2, rng), l = s.typ === 'R' ? [s, r[0], ...g] : [s, g[0], ...r];
        return { format, frage: 'Satzreihe oder Satzgefüge?', kisten: kisten(NAME), karten: mische(l.map((x) => ({ text: x.satz, kiste: x.typ })), rng), wort: 'b:' + s.wort, regel: 'bau-gefuege', merke: `${ws.regelText('bau-reihe')} ${ws.regelText('bau-gefuege')}` };
      }
      return { format: 'auswahl', frage: 'Ist das eine Satzreihe oder ein Satzgefüge?', text: s.satz, optionen: ['Satzreihe', 'Satzgefüge'], richtig: NAME[s.typ], wort: 'b:' + s.wort, regel: s.typ === 'R' ? 'bau-reihe' : 'bau-gefuege', merke: ws.regelText(s.typ === 'R' ? 'bau-reihe' : 'bau-gefuege') };
    }
    if (format === 'luecke') {
      const z = waehle(D.KOMMA_5, (x) => 'l:' + x.satz, ctx), ja = z.komma === 'j', regel = /Aufzählung/.test(z.merke) ? 'bau-aufzaehlung' : 'bau-komma';
      return { format, frage: 'Steht in der Lücke ein Komma?', satz: z.satz, optionen: ['Komma', 'kein Komma'], richtig: ja ? 'Komma' : 'kein Komma', wort: 'l:' + z.satz, regel, merke: `${z.merke} Richtig: ${setze(z.satz, ja ? ',' : '')}` };
    }
    // Komma an der richtigen Stelle, gar nicht oder ein Wort zu spät
    const s = waehle(alle.filter((x) => x.satz.includes(',')), (x) => 'b:' + x.wort, ctx), w = s.satz.split(' '), i = w.findIndex((x) => x.endsWith(',')), ohne = w.map((x) => x.replace(',', ''));
    const mit = (k) => ohne.map((x, n) => (n === k ? x + ',' : x)).join(' ');
    return { format: 'auswahl', frage: 'In welchem Satz steht das Komma richtig?', optionen: mische([s.satz, ohne.join(' '), mit(i + 1)], rng), richtig: s.satz, wort: 'b:' + s.wort, regel: 'bau-komma', merke: `${ws.regelText('bau-komma')} Richtig: ${s.satz}` };
  },

  pronomen(stufe, format, ctx) {
    const { ws, rng } = ctx;
    if (stufe === 1) {
      if (format === 'sortieren') {
        const karten = Object.entries(D.PRONOMEN_WOERTER).flatMap(([a, l]) => nimm(l, 2, rng).map((text) => ({ text, kiste: a })));
        return { format, frage: 'Welche Art von Pronomen ist das?', kisten: kisten({ p: 'Personal-', b: 'Possessiv-', d: 'Demonstrativ-' }), karten: mische(karten, rng), wort: 'p:' + karten.map((k) => k.text).join(), regel: 'pron-art', merke: ws.regelText('pron-art') };
      }
      const z = waehle(D.PRONOMEN_ARTEN, (x) => 'p:' + x.satz, ctx);
      return { format: 'auswahl', frage: 'Welche Art von Pronomen ist markiert?', text: markiert(z.satz), optionen: mische(Object.values(PRON_ART), rng), richtig: PRON_ART[z.art], wort: 'p:' + z.satz, regel: 'pron-art', merke: `Hier: ${PRON_ART[z.art]}. ${ws.regelText('pron-art')}` };
    }
    if (stufe === 2) {
      const z = waehle(D.PRONOMEN_ERSATZ, (x) => 'p:' + x.satz, ctx), n = z.satz.match(/\{(.+?)\}/)[1];
      return { format: 'luecke', frage: `Ersetze „${n}“ durch das passende Pronomen.`, satz: z.satz.replace(/\{.+?\}/, '___'), optionen: mische([z.richtig, z.f1, z.f2], rng), richtig: z.richtig, wort: 'p:' + z.satz, regel: 'pron-ersatz', merke: `${ws.regelText('pron-ersatz')} Richtig: ${z.satz.replace(/\{.+?\}/, z.richtig)}` };
    }
    if (format === 'luecke') {
      const z = waehle(D.PRONOMEN_FORM, (x) => 'p:' + x.satz, ctx), dem = z.richtig.startsWith('dies');
      return { format, frage: dem ? 'Welche Form des Demonstrativpronomens passt?' : 'Welches Possessivpronomen passt? Gemeint ist der eigene Besitz.', satz: z.satz, optionen: mische([z.richtig, z.f1, z.f2], rng), richtig: z.richtig, wort: 'p:' + z.satz, regel: 'pron-form', merke: `${z.merke}. ${ws.regelText('pron-form')}` };
    }
    const z = waehle(D.PRONOMEN_BEZUG, (x) => 'p:' + x.satz, ctx), p = z.satz.match(/\{(.+?)\}/)[1];
    return { format: 'auswahl', frage: `Wer oder was ist mit „${p}“ gemeint?`, text: markiert(z.satz), optionen: mische([z.richtig, z.falsch], rng), richtig: z.richtig, wort: 'p:' + z.satz, regel: 'pron-bezug', merke: `„${p}“ steht hier für „${z.richtig}“. ${ws.regelText('pron-bezug')}` };
  },

  wortbildung(stufe, format, ctx) {
    const { ws, rng } = ctx;
    if (stufe === 1) {
      if (format === 'sortieren') {
        const karten = Object.entries(D.BAUSTEIN_WOERTER).flatMap(([a, l]) => nimm(l, 3, rng).map((text) => ({ text, kiste: a })));
        return { format, frage: 'Nomen oder Adjektiv? Die Nachsilbe verrät es dir.', kisten: kisten({ nomen: 'Nomen', adjektiv: 'Adjektiv' }), karten: mische(karten, rng), wort: 'b:' + karten.map((k) => k.text).join(), regel: 'bildung-nomen', merke: `${ws.regelText('bildung-nomen')} ${ws.regelText('bildung-adjektiv')}` };
      }
      const z = waehle(D.NOMEN_BAUEN, (x) => 'b:' + x.wort, ctx);
      return { format: 'auswahl', frage: `Mit welcher Nachsilbe bildet man aus „${z.von}“ ein ${/^[A-Z]/.test(z.von) ? 'neues ' : ''}Nomen?`, optionen: optionen(z.silbe, ['-heit', '-keit', '-ung', '-nis'], rng), richtig: z.silbe, wort: 'b:' + z.wort, regel: 'bildung-nomen', merke: `Hier: ${z.von}, die ${z.wort}. ${ws.regelText('bildung-nomen')}` };
    }
    if (stufe === 2) {
      const z = waehle(D.ADJEKTIV_BAUEN, (x) => 'b:' + x.richtig, ctx), basis = { wort: 'b:' + z.richtig, regel: 'bildung-adjektiv', merke: `Hier: ${z.nomen}, ${z.richtig}. ${ws.regelText('bildung-adjektiv')}` };
      if (format === 'eintippen') return { ...basis, format, frage: `Bilde aus „${z.nomen}“ ein Adjektiv mit -ig, -lich oder -isch.`, loesung: z.richtig };
      return { ...basis, format: 'auswahl', frage: `Welches Adjektiv gehört zu „${ohneArtikel(z.nomen)}“?`, optionen: mische([z.richtig, z.f1, z.f2], rng), richtig: z.richtig };
    }
    if (format === 'luecke') {
      const z = waehle(D.VORSILBEN, (x) => 'b:' + x.satz, ctx);
      return { format, frage: 'Die Vorsilbe verändert die Bedeutung. Welches Verb passt?', satz: z.satz, optionen: mische([z.richtig, z.f1, z.f2], rng), richtig: z.richtig, wort: 'b:' + z.satz, regel: 'bildung-vorsilbe', merke: `${ws.regelText('bildung-vorsilbe')} Richtig: ${setze(z.satz, z.richtig)}` };
    }
    const z = waehle(D.STAMM, (x) => 'b:' + x.wort, ctx);
    return { format: 'auswahl', frage: `Wie heißt der Wortstamm von „${z.wort}“?`, optionen: mische([z.stamm, `${z.vor}-`, `-${z.nach}`, z.vor + z.stamm], rng), richtig: z.stamm, wort: 'b:' + z.wort, regel: 'bildung-stamm', merke: `${z.wort} ist verwandt mit „${z.verwandt}“. Der Stamm heißt „${z.stamm}“. ${ws.regelText('bildung-stamm')}` };
  },
};
