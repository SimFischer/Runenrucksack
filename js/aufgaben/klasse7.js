// Aufgaben für Klasse 7 und 8: Passiv, Zeitformen, Konjunktiv, das/dass, Nebensätze und Kommas, adverbiale
// Bestimmungen, Attribute. Die Sätze stehen in klasse7-saetze.js; nur die Zeitformen nutzen die Satzrahmen der Verben
// aus dem Wortschatz. Jede Funktion: (stufe, format, ctx) → Inhalt, wie in themen.js.
import { dassOben, dassKomma } from './dass.js';
import { zufall, mische, nimm, waehle, optionen } from './zufall.js';
import { hilfsverbForm, praeteritum, rahmenSatz, PRONOMEN } from './saetze.js';
import {
  PASSIV, ZUSTAND, VERBPAARE, PRAEP_OBJEKT, IRREAL, GEDACHT, KONJ2, INDIREKT, REDE_UM, DASS, DASS_MERKE, HAUPT, NEBEN, KONJUNKTION, KONJ_SINN, KOMMA, KOMMA_LUECKE,
  ADV, ADV_SAETZE, ADV_KARTEN, ATTR, ATTR_WIE, ATTR_SAETZE, MIT_ATTR, OHNE_ATTR, ATTR_KARTEN, ATTR_ADV, RELATIV, ZEITFOLGE,
} from './klasse7-saetze.js';

const ersteGross = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const fett = (t) => `<b class="markiert">${t}</b>`;
const kisten = (o) => Object.entries(o).map(([id, name]) => ({ id, name }));
const eingesetzt = (satz, wort) => satz.replace('___', `<b>${wort}</b>`);

// ---------- Aktiv und Passiv ----------
const nominativ = (z) => ersteGross(z.was.replace(/^den /, 'der '));
export const passivSatz = (z, zeit) => {
  const m = z.wasM === 'm', a = nominativ(z), b = `von ${z.von} ${z.part}`;
  return { Präsens: `${a} ${m ? 'werden' : 'wird'} ${b}.`, Präteritum: `${a} ${m ? 'wurden' : 'wurde'} ${b}.`,
    Perfekt: `${a} ${m ? 'sind' : 'ist'} ${b} worden.`, 'Futur I': `${a} ${m ? 'werden' : 'wird'} ${b} werden.` }[zeit];
};
export const aktivSatz = (z, zeit) => {
  const m = z.werM === 'm';
  return { Präsens: `${z.wer} ${z.praes} ${z.was}.`, Präteritum: `${z.wer} ${z.praet} ${z.was}.`,
    Perfekt: `${z.wer} ${m ? 'haben' : 'hat'} ${z.was} ${z.part}.`, 'Futur I': `${z.wer} ${m ? 'werden' : 'wird'} ${z.was} ${z.inf}.` }[zeit];
};

// ---------- Zeitformen ----------
export const WERDEN = { ich: 'werde', du: 'wirst', er: 'wird', wir: 'werden', ihr: 'werdet', sie: 'werden' };
export const WUERDE = { ich: 'würde', du: 'würdest', er: 'würde', wir: 'würden', ihr: 'würdet', sie: 'würden' };
const HV_PRAET = { haben: { praeteritum: 'hatte' }, sein: { praeteritum: 'war' } };
export const ZEITEN = ['Präsens', 'Präteritum', 'Perfekt', 'Plusquamperfekt', 'Futur I', 'Futur II'];
const hvVon = (v) => (v.hilfsverb === 'sein' ? 'sein' : 'haben');
export function zeitSatz(v, r, zeit) {
  if (zeit === 'Präsens') return rahmenSatz(v, r);
  if (zeit === 'Präteritum') return rahmenSatz(v, r, 'praeteritum');
  if (zeit === 'Perfekt') return rahmenSatz(v, r, 'perfekt');
  const rest = r.rest ? ' ' + r.rest : '', hv = hvVon(v);
  const form = zeit === 'Plusquamperfekt' ? praeteritum(HV_PRAET[hv], r.person) : WERDEN[r.person];
  const ende = zeit === 'Plusquamperfekt' ? v.partizip : zeit === 'Futur I' ? v.infinitiv : `${v.partizip} ${hv}`;
  const bau = (w) => `${r.subjekt || PRONOMEN[r.person]} ${w}${rest} ${ende}.`;
  return { satz: bau(form), luecke: bau('___'), form };
}
const kurz = (v, zeit) => zeitSatz(v, { person: 'er', subjekt: 'er' }, zeit).satz.slice(0, -1); // „er hatte gerufen“

// ---------- Attribute ----------
const teile = (satz) => satz.match(/^(.*?)\{(.+?)\}(.*)$/).slice(1);
const markiert = (satz) => satz.replace(/\{(.+?)\}/, (_, t) => fett(t));

export const KLASSE7 = {
  passiv(stufe, format, ctx) {
    const { ws, rng } = ctx;
    const z = waehle(PASSIV, (x) => 'p:' + x.inf, ctx), wort = 'p:' + z.inf, beide = `Aktiv: ${aktivSatz(z, 'Präsens')} Passiv: ${passivSatz(z, 'Präsens')}`;
    if (stufe === 1) {
      const basis = { wort, regel: 'passiv-erkennen', merke: `${ws.regelText('passiv-erkennen')} ${beide}` };
      if (format === 'sortieren') {
        const vs = nimm(PASSIV.filter((x) => x !== z && !x.werM), 5, rng);
        const p = [z, ...vs.slice(0, 2)].map((x) => ({ text: `wird ${x.part}`, kiste: 'passiv' }));
        const a = vs.slice(2).map((x, i) => ({ text: [x.praes, `hat ${x.part}`, `wird ${x.inf}`][i], kiste: 'aktiv' }));
        return { ...basis, format, frage: 'Aktiv oder Passiv? Achtung: „wird“ kann auch zum Futur gehören.', kisten: kisten({ aktiv: 'Aktiv', passiv: 'Passiv' }), karten: mische([...p, ...a], rng) };
      }
      const p = rng() < 0.5, zeit = zufall(p ? ['Präsens', 'Präteritum'] : ['Präsens', 'Perfekt', 'Futur I'], rng);
      return { ...basis, format: 'auswahl', frage: 'Steht der Satz im Aktiv oder im Passiv?', text: (p ? passivSatz : aktivSatz)(z, zeit), optionen: ['Aktiv', 'Passiv'], richtig: p ? 'Passiv' : 'Aktiv' };
    }
    if (stufe === 2) {
      const basis = { wort, regel: 'passiv-bilden', merke: `${ws.regelText('passiv-bilden')} ${beide}` };
      if (format === 'luecke') {
        return { ...basis, format, frage: `Passiv: Welche Form von „${z.inf}“ passt?`, satz: passivSatz(z, 'Präsens').replace(z.part, '___'), optionen: optionen(z.part, [z.inf, z.praes, z.praet], rng, 3), richtig: z.part };
      }
      const richtig = passivSatz(z, 'Präsens');
      return { ...basis, format: 'auswahl', frage: 'Welcher Satz sagt dasselbe im Passiv?', text: aktivSatz(z, 'Präsens'), optionen: mische([richtig, aktivSatz(z, 'Futur I'), aktivSatz(z, 'Perfekt')], rng), richtig };
    }
    const basis = { wort, regel: 'passiv-zeit' };
    if (format === 'luecke') {
      if (rng() < 0.5) {
        const satz = passivSatz(z, 'Perfekt');
        return { ...basis, format, frage: 'Setze den Passivsatz ins Perfekt.', satz: satz.replace('worden', '___'), optionen: mische(['worden', 'geworden', 'werden'], rng), richtig: 'worden', merke: `${ws.regelText('passiv-zeit')} Richtig: ${satz}` };
      }
      const m = z.wasM === 'm', r = m ? 'wurden' : 'wurde', satz = passivSatz(z, 'Präteritum');
      return { ...basis, format, frage: 'Setze den Passivsatz ins Präteritum.', satz: satz.replace(r, '___'), optionen: mische([r, m ? 'werden' : 'wird', m ? 'würden' : 'würde', 'worden'], rng), richtig: r, merke: `${ws.regelText('passiv-zeit')} Richtig: ${satz}` };
    }
    if (rng() < 0.4) {
      const s = waehle(ZUSTAND, (x) => 'pz:' + x.satz, ctx);
      return { format: 'auswahl', frage: 'Vorgang oder Zustand? Achte auf „werden“ und „sein“.', text: s.satz, optionen: ['Vorgangspassiv', 'Zustandspassiv'], richtig: s.art === 'v' ? 'Vorgangspassiv' : 'Zustandspassiv',
        wort: 'pz:' + s.satz, regel: 'passiv-zustand', merke: `${ws.regelText('passiv-zustand')}${/worden/.test(s.satz) ? ' „Worden“ zeigt das Vorgangspassiv im Perfekt.' : ''}` };
    }
    const alle = ['Präsens', 'Präteritum', 'Perfekt', 'Futur I'], zeit = zufall(alle, rng);
    return { ...basis, format: 'auswahl', frage: 'In welcher Zeitform steht der Passivsatz?', text: passivSatz(z, zeit), optionen: alle, richtig: zeit, merke: `Hier: ${zeit}. ${ws.regelText('passiv-zeit')}` };
  },

  zeiten(stufe, format, ctx) {
    const { ws, rng } = ctx;
    if (stufe >= 2 && format === 'luecke' && rng() < 0.35) {
      const z = waehle(VERBPAARE, (x) => 'zp:' + x.satz, ctx);
      return { format, frage: 'Welche Form im Präteritum passt?', satz: z.satz, optionen: mische([z.r, z.f1, z.f2], rng), richtig: z.r, wort: 'zp:' + z.satz, regel: 'zeiten-paare', merke: `${z.merke} Richtig: ${eingesetzt(z.satz, z.r)}` };
    }
    if (stufe === 3 && format === 'luecke') {
      const z = waehle(ZEITFOLGE, (x) => 'z:' + x.satz, ctx);
      return { format, frage: 'Welche Form passt zur Zeitenfolge?', satz: z.satz, optionen: mische([z.r, z.f1, z.f2], rng), richtig: z.r, wort: 'z:' + z.satz, regel: 'zeiten-folge', merke: `${ws.regelText('zeiten-folge')} Richtig: ${eingesetzt(z.satz, z.r)}` };
    }
    // Nur Verben mit eindeutigen Formen: Präsens und Präteritum verschieden, Infinitiv und Partizip verschieden
    const quelle = ws.verben.filter((v) => v.hilfsverb !== 'beide' && !['sein', 'werden', 'haben', 'sterben', 'wissen'].includes(v.infinitiv) && v.partizip !== v.infinitiv
      && v.praesens.er !== v.praeteritum && v.rahmen.some((r) => v.praesens[r.person] !== praeteritum(v, r.person)));
    if (format === 'sortieren') {
      const vs = nimm(quelle, 6, rng), drei = ['Perfekt', 'Plusquamperfekt', 'Futur I'];
      return { format, frage: 'In welcher Zeitform stehen die Verben?', kisten: drei.map((z) => ({ id: z, name: z })),
        karten: mische(vs.map((v, i) => ({ text: kurz(v, drei[i % 3]), kiste: drei[i % 3] })), rng), wort: 'v:' + vs[0].infinitiv, regel: 'zeiten-erkennen', merke: ws.regelText('zeiten-erkennen') };
    }
    const v = waehle(quelle, (x) => 'v:' + x.infinitiv, ctx), wort = 'v:' + v.infinitiv, regel = stufe === 1 ? 'zeiten-erkennen' : 'zeiten-bilden';
    if (format === 'paare') {
      const zs = stufe === 3 ? ['Perfekt', 'Plusquamperfekt', 'Futur I', 'Futur II'] : ['Präsens', 'Präteritum', 'Perfekt', 'Plusquamperfekt'];
      return { format, frage: `Verbinde die Zeitform mit der Form von „${v.infinitiv}“.`, paare: zs.map((z) => [z, kurz(v, z)]), wort, regel, merke: ws.regelText(regel) };
    }
    const r = zufall(v.rahmen.filter((x) => v.praesens[x.person] !== praeteritum(v, x.person)), rng);
    if (format === 'luecke') {
      const zeit = rng() < 0.5 ? 'Plusquamperfekt' : 'Futur I', s = zeitSatz(v, r, zeit), hv = hvVon(v), p = r.person;
      const falsch = zeit === 'Futur I' ? [praeteritum({ praeteritum: 'wurde' }, p), WUERDE[p], hilfsverbForm(hv, p)]
        : [hilfsverbForm('haben', p), hilfsverbForm('sein', p), praeteritum(HV_PRAET[hv === 'sein' ? 'haben' : 'sein'], p)];
      return { format, frage: `Setze den Satz ins ${zeit}.`, satz: s.luecke, optionen: optionen(s.form, falsch, rng), richtig: s.form, wort, regel, merke: `${ws.regelText(regel)} Richtig: ${s.satz}` };
    }
    const alle = stufe === 3 ? ZEITEN : ZEITEN.slice(1, 5), zeit = zufall(stufe === 3 ? ZEITEN.slice(2) : alle, rng);
    return { format: 'auswahl', frage: 'In welcher Zeitform steht der Satz?', text: zeitSatz(v, r, zeit).satz, optionen: stufe === 3 ? optionen(zeit, alle, rng) : alle, richtig: zeit, wort, regel, merke: `Hier: ${zeit}. ${ws.regelText(regel)}` };
  },

  konjunktiv(stufe, format, ctx) {
    const { ws, rng } = ctx;
    if (stufe === 1) {
      const regel = 'konj-irreal';
      if (format === 'luecke') {
        const z = waehle(IRREAL, (x) => 'i:' + x.satz, ctx);
        return { format, regel, frage: 'Das ist nur gedacht, nicht wirklich. Welche Form passt?', satz: z.satz, optionen: mische([z.r, z.f1, z.f2], rng), richtig: z.r, wort: 'i:' + z.satz, merke: `${ws.regelText(regel)} Richtig: ${eingesetzt(z.satz, z.r)}` };
      }
      const satz = (t) => ersteGross(t) + '.';
      const z = waehle(GEDACHT, (x) => 'g:' + x.k, ctx), basis = { regel, wort: 'g:' + z.k, merke: `${ws.regelText(regel)} Nur gedacht: ${satz(z.k)} Wirklich: ${satz(z.i)}` };
      if (format === 'sortieren') {
        const alle = [z, ...nimm(GEDACHT.filter((x) => x !== z), 5, rng)];
        return { ...basis, format, frage: 'Wirklich oder nur gedacht?', kisten: kisten({ wirklich: 'wirklich', gedacht: 'nur gedacht' }), karten: mische(alle.map((x, i) => (i % 2 ? { text: x.i, kiste: 'wirklich' } : { text: x.k, kiste: 'gedacht' })), rng) };
      }
      return { ...basis, format: 'auswahl', frage: 'Welcher Satz ist nur gedacht, nicht wirklich?', optionen: mische([z.k, z.i, z.p].map(satz), rng), richtig: satz(z.k) };
    }
    if (stufe === 2) {
      const z = waehle(KONJ2, (x) => 'k:' + x.inf, ctx), vs = [z, ...nimm(KONJ2.filter((x) => x !== z), 5, rng)];
      const basis = { wort: 'k:' + z.inf, regel: 'konj-zwei', merke: `${ws.regelText('konj-zwei')} Hier: ${z.inf} – er ${z.praet} – er ${z.k}.` };
      if (format === 'paare') return { ...basis, format, frage: 'Verbinde Präteritum und Konjunktiv II.', paare: vs.slice(0, 4).map((x) => [`er ${x.praet}`, `er ${x.k}`]) };
      if (format === 'sortieren') {
        return { ...basis, format, frage: 'Präteritum oder Konjunktiv II?', kisten: kisten({ praet: 'Präteritum', konj: 'Konjunktiv II' }), karten: mische(vs.map((x, i) => (i % 2 ? { text: `er ${x.praet}`, kiste: 'praet' } : { text: `er ${x.k}`, kiste: 'konj' })), rng) };
      }
      return { ...basis, format: 'auswahl', frage: `Wie heißt der Konjunktiv II von „${z.inf}“?`, optionen: mische([z.k, z.praes, z.praet].map((x) => `er ${x}`), rng), richtig: `er ${z.k}` };
    }
    if (format === 'auswahl') {
      const z = waehle(REDE_UM, (x) => 'u:' + x.direkt, ctx);
      return { format, frage: 'Welcher Satz steht richtig in der indirekten Rede?', text: z.direkt, optionen: mische([z.r, z.f1, z.f2], rng), richtig: z.r, wort: 'u:' + z.direkt, regel: 'konj-eins', merke: `${ws.regelText('konj-eins')} Auch das Pronomen ändert sich: ${z.r}` };
    }
    const z = waehle(INDIREKT, (x) => 'q:' + x.satz, ctx);
    return { format: 'luecke', frage: 'Indirekte Rede: Setze den Konjunktiv I ein.', satz: z.satz, optionen: mische([z.r, z.f1, z.f2], rng), richtig: z.r, wort: 'q:' + z.satz, regel: 'konj-eins', merke: `${ws.regelText('konj-eins')} Richtig: ${eingesetzt(z.satz, z.r)}` };
  },

  dass(stufe, format, ctx) {
    // Ab Klasse 7: Komma und „dass“ zusammen entscheiden (häufigster Fehler)
    if (ctx.klasse >= 7 && Math.max(stufe, ctx.klasse >= 11 ? 2 : 1) >= 2 && format !== 'auswahl' && ctx.rng() < 0.5) return dassKomma(Math.max(2, stufe), format, ctx);
    // Oberstufe: eigene Sätze; Klasse 7 und 8: auf Stufe 3 auch Sätze mit mehreren Lücken
    if (ctx.klasse >= 11 || (ctx.klasse >= 7 && stufe === 3 && ctx.rng() < 0.5)) return dassOben(Math.max(2, stufe), format, ctx);
    const konj = ctx.rng() < 0.5; // „das“ und „dass“ gleich oft
    const z = waehle(DASS.filter((x) => +x.stufe === stufe && (x.art === 'k') === konj), (x) => 'd:' + x.satz, ctx);
    const richtig = konj ? 'dass' : 'das';
    const basis = { wort: 'd:' + z.satz, regel: konj ? 'dass-konj' : 'dass-ersatz', merke: `${DASS_MERKE[z.art]} Richtig: ${eingesetzt(z.satz, richtig)}` };
    if (format === 'fehler') {
      const woerter = z.satz.slice(0, -1).split(' '), i = woerter.indexOf('___');
      woerter[i] = konj ? 'das' : 'dass';
      return { ...basis, format, modus: 'verbessern', frage: '„das“ oder „dass“? Ein Wort ist falsch. Tippe es an und verbessere es.', woerter, ziele: [i], korrektur: { [i]: richtig }, optionen: ['das', 'dass'], satzEnde: z.satz.at(-1) };
    }
    if (format === 'auswahl') {
      const probe = { k: 'keins von beiden', r: '„welches“' }[z.art] || '„dieses“';
      return { ...basis, format, frage: 'Mach die Ersatzprobe: Was passt in die Lücke?', text: z.satz.replace('___', '…'), optionen: ['„dieses“', '„welches“', 'keins von beiden'], richtig: probe };
    }
    return { ...basis, format: 'luecke', frage: '„das“ oder „dass“? Mach die Ersatzprobe mit „dieses“ oder „welches“.', satz: z.satz, optionen: ['das', 'dass'], richtig };
  },

  nebensatz(stufe, format, ctx) {
    const { ws, rng } = ctx;
    if (stufe === 1 && format === 'sortieren') {
      const i = mische(HAUPT.map((_, k) => k), rng);
      return { format, frage: 'Hauptsatz oder Nebensatz? Achte auf die Stellung des Verbs.', kisten: kisten({ haupt: 'Hauptsatz', neben: 'Nebensatz' }), wort: 'n:' + NEBEN[i[0]], regel: 'neben-verb', merke: ws.regelText('neben-verb'),
        karten: mische([...i.slice(0, 2).map((k) => ({ text: NEBEN[k], kiste: 'neben' })), ...i.slice(2, 4).map((k) => ({ text: HAUPT[k], kiste: 'haupt' }))], rng) };
    }
    if (stufe <= 2) {
      const z = waehle(KONJUNKTION, (x) => 'n:' + x.haupt, ctx), neben = `${z.konj} ${z.rest}`, wort = 'n:' + z.haupt;
      if (stufe === 1) return { format: 'auswahl', frage: 'Welcher Teil ist der Nebensatz?', text: `${z.haupt}, ${neben}.`, optionen: mische([neben, z.haupt, z.konj], rng), richtig: neben, wort, regel: 'neben-verb', merke: ws.regelText('neben-verb') };
      return { format: 'luecke', frage: 'Welche Konjunktion passt?', satz: `${z.haupt}, ___ ${z.rest}.`, optionen: mische([z.konj, z.f1, z.f2], rng), richtig: z.konj, wort, regel: 'neben-konj', merke: `„${z.konj}“ ${KONJ_SINN[z.konj]}: ${z.haupt}, ${neben}.` };
    }
    if (format === 'luecke') {
      const z = waehle(KOMMA_LUECKE, (x) => 'l:' + x.satz, ctx), ja = z.komma === 'j';
      return { format, frage: 'Steht in der Lücke ein Komma?', satz: z.satz, optionen: ['Komma', 'kein Komma'], richtig: ja ? 'Komma' : 'kein Komma', wort: 'l:' + z.satz, regel: 'neben-komma', merke: `${z.merke} Richtig: ${z.satz.replace('___', ja ? ',' : '')}` };
    }
    // Kommas weglassen oder um ein Wort verschieben
    const richtig = waehle(KOMMA, (x) => 'c:' + x, ctx), w = richtig.split(' '), ohne = w.map((x) => x.replace(',', ''));
    const stellen = w.map((x, i) => (x.endsWith(',') ? i : -1)).filter((i) => i >= 0);
    const mit = (...l) => ohne.map((x, i) => (l.includes(i) ? x + ',' : x)).join(' ');
    const [a, b] = stellen, falsch = stellen.length === 2 ? [mit(), mit(a), mit(a + 1, b)] : [mit(), mit(a + 1), ...(a ? [mit(a - 1)] : [])];
    return { format: 'auswahl', frage: 'In welchem Satz stehen die Kommas richtig?', optionen: optionen(richtig, falsch, rng, 3), richtig, wort: 'c:' + richtig, regel: 'neben-komma', merke: `${ws.regelText('neben-komma')} Richtig: ${richtig}` };
  },

  adverbiale(stufe, format, ctx) {
    const { ws, rng } = ctx;
    const satz = (s) => s.map((g) => g.text).join(' ') + '.';
    if (format === 'sortieren') {
      const arten = stufe === 1 ? ['T', 'L'] : nimm(['T', 'L', 'M', 'K'], 3, rng), je = stufe === 1 ? 3 : 2;
      const karten = arten.flatMap((a) => nimm(ADV_KARTEN[a], je, rng).map((text) => ({ text, kiste: a })));
      return { format, frage: 'Was gibt die adverbiale Bestimmung an?', kisten: arten.map((a) => ({ id: a, name: ADV[a].kurz })), karten: mische(karten, rng), wort: 'a:' + karten[0].text,
        regel: 'adv-fragen', merke: arten.map((a) => `${ADV[a].kurz}: ${ADV[a].frage}`).join(' ') };
    }
    if (stufe === 3 && format === 'auswahl') {
      const z = waehle(PRAEP_OBJEKT, (x) => 'po:' + x.satz, ctx), o = z.art === 'o';
      return { format, frage: 'Was ist der markierte Teil? Lässt sich die Präposition austauschen?', text: markiert(z.satz), optionen: ['Präpositionalobjekt', 'adverbiale Bestimmung'], richtig: o ? 'Präpositionalobjekt' : 'adverbiale Bestimmung', wort: 'po:' + z.satz, regel: 'adv-objekt',
        merke: o ? `Das Verb verlangt genau diese Präposition: „${z.probe}“. Es ist ein Präpositionalobjekt.` : `Die Präposition lässt sich austauschen: ${z.probe}. Es ist eine adverbiale Bestimmung.` };
    }
    const art = zufall(stufe === 1 ? ['T', 'L'] : ['T', 'L', 'M', 'K'], rng);
    const s = waehle(ADV_SAETZE.filter((x) => x.some((g) => g.art === art)), (x) => 'a:' + satz(x), ctx), g = s.find((x) => x.art === art);
    const wort = 'a:' + satz(s), merke = `${ADV[art].frage} – ${g.text}. Das ist eine adverbiale Bestimmung ${ADV[art].der}.`;
    if (format === 'ordnen') {
      return { format, modus: 'antippen', frage: `Tippe auf die adverbiale Bestimmung ${ADV[art].der}.`, karten: s.map((x) => x.text), richtig: s.indexOf(g), wort, regel: 'adv-umstellen', merke: `${merke} ${ws.regelText('adv-umstellen')}` };
    }
    const text = s.map((x) => (x === g ? fett(x.text) : x.text)).join(' ') + '.';
    if (stufe === 1) return { format: 'auswahl', frage: 'Mit welcher Frage findest du die adverbiale Bestimmung?', text, optionen: Object.values(ADV).map((x) => x.frage), richtig: ADV[art].frage, wort, regel: 'adv-fragen', merke };
    return { format: 'auswahl', frage: 'Was für eine adverbiale Bestimmung ist markiert?', text, optionen: Object.values(ADV).map((x) => x.name), richtig: ADV[art].name, wort, regel: 'adv-arten', merke };
  },

  attribute(stufe, format, ctx) {
    const { ws, rng } = ctx;
    if (format === 'sortieren') {
      if (stufe === 1) {
        const m = nimm(MIT_ATTR, 3, rng), o = nimm(OHNE_ATTR, 3, rng);
        return { format, frage: 'Wo steht ein Attribut beim Nomen?', kisten: kisten({ mit: 'mit Attribut', ohne: 'ohne Attribut' }), karten: mische([...m.map((text) => ({ text, kiste: 'mit' })), ...o.map((text) => ({ text, kiste: 'ohne' }))], rng),
          wort: 't:' + m[0], regel: 'attr-teil', merke: ws.regelText('attr-teil') };
      }
      const karten = ['A', 'G', 'P'].flatMap((a) => nimm(ATTR_KARTEN[a], 2, rng).map((text) => ({ text, kiste: a })));
      return { format, frage: 'Woran erkennst du das Attribut?', kisten: kisten({ A: 'Adjektiv', G: 'Genitiv', P: 'Präposition' }), karten: mische(karten, rng), wort: 't:' + karten[0].text, regel: 'attr-arten', merke: ws.regelText('attr-arten') };
    }
    if (stufe === 1) {
      const z = waehle(ATTR_SAETZE.filter((x) => 'AGP'.includes(x.art)), (x) => 't:' + x.satz, ctx), [vor, attr, nach] = teile(z.satz);
      const karten = [vor, attr, nach.replace(/\.$/, '')].map((t) => t.trim()).filter(Boolean);
      return { format: 'ordnen', modus: 'antippen', frage: `Tippe auf das Attribut. Es beschreibt das Nomen „${z.nomen}“.`, karten, richtig: karten.indexOf(attr),
        wort: 't:' + z.satz, regel: 'attr-teil', merke: `${ws.regelText('attr-teil')} Hier: „${attr}“ gehört zu „${z.nomen}“.` };
    }
    if (format === 'luecke') {
      const z = waehle(RELATIV, (x) => 'v:' + x.satz, ctx);
      return { format, frage: 'Welches Relativpronomen passt?', satz: z.satz, optionen: mische([z.r, z.f1, z.f2], rng), richtig: z.r, wort: 'v:' + z.satz, regel: 'attr-relativ', merke: `${ws.regelText('attr-relativ')} Richtig: ${eingesetzt(z.satz, z.r)}` };
    }
    if (stufe === 3 && rng() < 0.5) {
      const z = waehle(ATTR_ADV, (x) => 'w:' + x.satz, ctx), a = z.art === 'a', t = teile(z.satz)[1];
      return { format: 'auswahl', frage: 'Was ist der markierte Teil? Mach die Umstellprobe.', text: markiert(z.satz), optionen: ['Attribut', 'adverbiale Bestimmung'], richtig: a ? 'Attribut' : 'adverbiale Bestimmung', wort: 'w:' + z.satz, regel: 'attr-probe',
        merke: a ? `„${z.np} ${t}“ bleibt beim Umstellen zusammen. Darum ist „${t}“ ein Attribut.` : `„${ersteGross(t)}“ kann allein am Satzanfang stehen. Es ist eine adverbiale Bestimmung.` };
    }
    const arten = stufe === 3 ? ['G', 'P', 'R', 'X'] : ['A', 'G', 'P', 'R'];
    const z = waehle(ATTR_SAETZE.filter((x) => arten.includes(x.art) && !(stufe === 3 && x.art === 'G')), (x) => 't:' + x.satz, ctx);
    return { format: 'auswahl', frage: 'Was für ein Attribut ist markiert?', text: markiert(z.satz), optionen: arten.map((a) => ATTR[a]), richtig: ATTR[z.art], wort: 't:' + z.satz, regel: 'attr-arten', merke: ATTR_WIE[z.art] };
  },
};
