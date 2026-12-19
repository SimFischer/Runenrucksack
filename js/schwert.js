// Das zerbrochene Schwert in Hrossmark (Teil des Minispiels „Die verstreuten Runen“): Drei Teile liegen auf der Karte,
// jedes hat eine andere Aufgabe zu den vier Fällen. Der Schmied setzt sie zum Reiterschwert zusammen (js/fundstuecke.js).
// Regeln und Sätze ohne Bildschirm (testbar); das Fenster dazu baut zeigeSchwertaufgabe.
import { HILFE_AB, satzMitGruppe as S } from './bruecke.js';
import { SAETZE_OBEN, NOMEN_OBEN, INSCHRIFTEN_OBEN } from './faelle-oben.js';
import { sollBegruenden, begruendungFuer, zeigeBegruendung } from './begruenden.js';
// Klassenstufe 5, 7 oder 11: in den höheren Klassen schwierigere Sätze, schwache Nomen und Inschriften
const stufe = (klasse) => (klasse >= 11 ? 11 : klasse >= 7 ? 7 : 5);

export const RUNDEN = 2; // Aufgaben je Schwertteil
export const FAELLE = { N: { name: 'Nominativ', frage: 'Wer oder was?' }, G: { name: 'Genitiv', frage: 'Wessen?' }, D: { name: 'Dativ', frage: 'Wem?' }, A: { name: 'Akkusativ', frage: 'Wen oder was?' } };
const mische = (a, rng) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

// ---------- Klinge: Welche Wortgruppe steht in einem anderen Kasus? ----------
export const KLINGE_SAETZE = [
  S('{Der Reiter} sattelt sein Pferd.', 'N', 'sg', 'der Reiter', 'Wer sattelt sein Pferd?'),
  S('{Die Königin} sitzt in der goldenen Halle.', 'N', 'sg', 'die Königin', 'Wer sitzt in der goldenen Halle?'),
  S('{Das Fohlen} springt über den Bach.', 'N', 'sg', 'das Fohlen', 'Wer springt über den Bach?'),
  S('{Der Wind} weht durch das Gras.', 'N', 'sg', 'der Wind', 'Was weht durch das Gras?'),
  S('{Die Pferde} galoppieren über die Ebene.', 'N', 'pl', 'das Pferd', 'Wer galoppiert über die Ebene?'),
  S('{Die Fahnen} wehen im Wind.', 'N', 'pl', 'die Fahne', 'Was weht im Wind?'),
  S('Die Mähne {des Hengstes} glänzt.', 'G', 'sg', 'der Hengst', 'Wessen Mähne glänzt?'),
  S('Der Umhang {der Königin} ist grün.', 'G', 'sg', 'die Königin', 'Wessen Umhang ist grün?'),
  S('Das Dach {des Hauses} ist aus Stroh.', 'G', 'sg', 'das Haus', 'Wessen Dach ist aus Stroh?'),
  S('Die Stimme {des Mädchens} klingt mutig.', 'G', 'sg', 'das Mädchen', 'Wessen Stimme klingt mutig?'),
  S('Die Hufe {der Pferde} donnern über den Boden.', 'G', 'pl', 'das Pferd', 'Wessen Hufe donnern über den Boden?'),
  S('Der Ruf {der Wächter} weckt das Dorf.', 'G', 'pl', 'der Wächter', 'Wessen Ruf weckt das Dorf?'),
  S('Der Schmied hilft {dem Reiter}.', 'D', 'sg', 'der Reiter', 'Wem hilft der Schmied?'),
  S('Das Volk vertraut {der Königin}.', 'D', 'sg', 'die Königin', 'Wem vertraut das Volk?'),
  S('Der Junge gibt {dem Fohlen} Wasser.', 'D', 'sg', 'das Fohlen', 'Wem gibt der Junge Wasser?'),
  S('Das Pferd folgt {der Hirtin}.', 'D', 'sg', 'die Hirtin', 'Wem folgt das Pferd?'),
  S('Die Hirtin pfeift {den Pferden}.', 'D', 'pl', 'das Pferd', 'Wem pfeift die Hirtin?'),
  S('Der König dankt {den Wächtern}.', 'D', 'pl', 'der Wächter', 'Wem dankt der König?'),
  S('Die Schildmaid hebt {den Schild}.', 'A', 'sg', 'der Schild', 'Was hebt die Schildmaid?'),
  S('Der Schmied schärft {die Klinge}.', 'A', 'sg', 'die Klinge', 'Was schärft der Schmied?'),
  S('Der Reiter sattelt {das Pferd}.', 'A', 'sg', 'das Pferd', 'Wen sattelt der Reiter?'),
  S('Der Wächter öffnet {das Tor}.', 'A', 'sg', 'das Tor', 'Was öffnet der Wächter?'),
  S('Das Mädchen striegelt {die Stuten}.', 'A', 'pl', 'die Stute', 'Wen striegelt das Mädchen?'),
  S('Der Junge trägt {die Speere}.', 'A', 'pl', 'der Speer', 'Was trägt der Junge?'),
];
function klingeRunden(rng, klasse = 5) {
  const liste = SAETZE_OBEN[stufe(klasse)] || KLINGE_SAETZE;
  const kasus = mische(['N', 'G', 'D', 'A'], rng), benutzt = new Set();
  return Array.from({ length: RUNDEN }, (_, i) => {
    const drei = kasus[i], eins = kasus[i + 2], saetze = [];
    for (const [k, n] of [[eins, 1], [drei, 3]]) {
      const da = () => saetze.filter((s) => s.kasus === k).length;
      for (const streng of [true, false]) for (const s of mische(liste.filter((x) => x.kasus === k), rng)) {
        if (da() < n && !saetze.includes(s) && !(streng && (benutzt.has(s.satz) || saetze.some((q) => q.grund === s.grund)))) saetze.push(s);
      }
    }
    saetze.forEach((s) => benutzt.add(s.satz));
    return { art: 'klinge', drei, eins, saetze: mische(saetze, rng) };
  });
}

// ---------- Parierstange: eine Wortgruppe in den verlangten Kasus setzen ----------
// [Artikel, N G D A Singular, N G D A Plural]
export const nomen = (artikel, sg, pl) => ({ genus: { der: 'm', die: 'f', das: 'n' }[artikel], artikel, sg: sg.split(' '), pl: pl.split(' ') });
export const STANGE_NOMEN = [
  nomen('der', 'Reiter Reiters Reiter Reiter', 'Reiter Reiter Reitern Reiter'),
  nomen('der', 'König Königs König König', 'Könige Könige Königen Könige'),
  nomen('der', 'Hengst Hengstes Hengst Hengst', 'Hengste Hengste Hengsten Hengste'),
  nomen('der', 'Schild Schildes Schild Schild', 'Schilde Schilde Schilden Schilde'),
  nomen('das', 'Pferd Pferdes Pferd Pferd', 'Pferde Pferde Pferden Pferde'),
  nomen('das', 'Schwert Schwertes Schwert Schwert', 'Schwerter Schwerter Schwertern Schwerter'),
  nomen('das', 'Tor Tores Tor Tor', 'Tore Tore Toren Tore'),
  nomen('die', 'Stute Stute Stute Stute', 'Stuten Stuten Stuten Stuten'),
  nomen('die', 'Halle Halle Halle Halle', 'Hallen Hallen Hallen Hallen'),
  nomen('die', 'Fahne Fahne Fahne Fahne', 'Fahnen Fahnen Fahnen Fahnen'),
];
const ORDNUNG = ['N', 'G', 'D', 'A'];
export const ARTIKEL = { m: ['der', 'des', 'dem', 'den'], f: ['die', 'der', 'der', 'die'], n: ['das', 'des', 'dem', 'das'], pl: ['die', 'der', 'den', 'die'] };
export const ARTIKEL_WAHL = ['der', 'des', 'dem', 'den', 'die', 'das'];
const BEISPIEL = { m: ['der Hund', 'des Hundes', 'dem Hund', 'den Hund'], f: ['die Katze', 'der Katze', 'der Katze', 'die Katze'], n: ['das Schaf', 'des Schafes', 'dem Schaf', 'das Schaf'], pl: ['die Hunde', 'der Hunde', 'den Hunden', 'die Hunde'] };
export function stangeAufgabe(n, numerus, kasus) {
  const i = ORDNUNG.indexOf(kasus), reihe = numerus === 'pl' ? 'pl' : n.genus;
  return { art: 'stange', kasus, numerus, gegeben: `${ARTIKEL[reihe][0]} ${n[numerus][0]}`, artikel: ARTIKEL[reihe][i], nomen: n[numerus][i], formen: [...new Set([...n.sg, ...n.pl])],
    hilfe: `Der ${FAELLE[kasus].name} antwortet auf „${FAELLE[kasus].frage}“ So geht es bei einem anderen Wort: „${(n.beispiel || BEISPIEL[reihe])[0]}“ wird zu „${(n.beispiel || BEISPIEL[reihe])[i]}“.` };
}
function stangeRunden(rng, klasse = 5) {
  if (NOMEN_OBEN[stufe(klasse)]) { // zwei schwache oder gemischte Nomen im Singular, in zwei verschiedenen Fällen
    const n = mische(NOMEN_OBEN[stufe(klasse)], rng), k = mische(n[0].genus === 'm' ? ['G', 'D', 'A'] : ['G', 'D'], rng);
    return [stangeAufgabe(n[0], 'sg', k[0]), stangeAufgabe(n[1], 'sg', mische((n[1].genus === 'm' ? ['G', 'D', 'A'] : ['G', 'D']).filter((x) => x !== k[0]), rng)[0])];
  }
  const n = mische(STANGE_NOMEN, rng);
  // zuerst Singular, dann Plural; der Akkusativ nur beim Maskulinum, sonst sähe er aus wie der Nominativ
  const kSg = mische(n[0].genus === 'm' ? ['G', 'D', 'A'] : ['G', 'D'], rng)[0];
  const kPl = kSg === 'G' ? 'D' : 'G';
  return [stangeAufgabe(n[0], 'sg', kSg), stangeAufgabe(n[1], 'pl', kPl)];
}

// ---------- Griff: In der alten Inschrift steht ein falscher Artikel ----------
// {falsch|richtig}; andere: weitere Artikel zur Auswahl, die an dieser Stelle auch falsch sind
const I = (satz, kasus, andere, frage) => {
  const [, falsch, richtig] = satz.match(/\{(.+)\|(.+)\}/);
  return { art: 'griff', kasus, falsch, richtig, woerter: satz.replace(/\{(.+)\|.+\}/, '$1').replace('.', '').split(' '), stelle: satz.split(' ').findIndex((w) => w.startsWith('{')), wahl: [richtig, falsch, ...andere.split(' ')], frage, ganz: satz.replace(/\{.+\|(.+)\}/, '$1') };
};
export const INSCHRIFTEN = [
  I('In der Halle suchen wir {der|den} Schild.', 'A', 'dem des', 'Wen oder was suchen wir?'),
  I('Vor der Halle begrüßen wir {dem|den} König.', 'A', 'der des', 'Wen oder was begrüßen wir?'),
  I('Am Morgen füttern wir {der|die} Stute.', 'A', 'den dem', 'Wen oder was füttern wir?'),
  I('In der Nacht bewacht ihr {dem|das} Tor.', 'A', 'der des', 'Wen oder was bewacht ihr?'),
  I('Nach dem Kampf helfen wir {die|der} Königin.', 'D', 'den dem', 'Wem helfen wir?'),
  I('Am Abend bringen wir {die|den} Pferden frisches Heu.', 'D', 'der dem', 'Wem bringen wir frisches Heu?'),
  I('Wir danken {das|dem} Mädchen für die Hilfe.', 'D', 'der des', 'Wem danken wir?'),
  I('Nach dem Fest schenkt ihr {der|dem} Schmied einen Krug.', 'D', 'den des', 'Wem schenkt ihr einen Krug?'),
  I('Das Dach {die|der} Halle glänzt wie Gold.', 'G', 'den dem', 'Wessen Dach glänzt wie Gold?'),
  I('Die Mähne {dem|des} Hengstes weht im Wind.', 'G', 'der den', 'Wessen Mähne weht im Wind?'),
  I('Der Ruf {den|der} Hörner weckt das Dorf.', 'G', 'die dem', 'Wessen Ruf weckt das Dorf?'),
  I('Der Helm {dem|des} Reiters liegt im Gras.', 'G', 'der den', 'Wessen Helm liegt im Gras?'),
];
export const INSCHRIFTEN_STUFE = Object.fromEntries(Object.entries(INSCHRIFTEN_OBEN).map(([k, l]) => [k, l.map((z) => I(...z))]));
function griffRunden(rng, klasse = 5) {
  const liste = INSCHRIFTEN_STUFE[stufe(klasse)] || INSCHRIFTEN, k = mische([...new Set(liste.map((q) => q.kasus))], rng);
  return k.slice(0, RUNDEN).map((x) => { const s = mische(liste.filter((q) => q.kasus === x), rng)[0]; return { ...s, wahl: mische(s.wahl, rng) }; });
}

// ---------- Auf der Karte ----------
// x, y: wo das Teil liegt; figur: wer oder was daneben steht (Bild im Baukasten); frage/auftrag: Schild und Text im Fenster
export const SCHWERTTEILE = [
  { id: 'klinge', name: 'Klinge', artikel: 'die', x: 2560, y: 830, figur: { bild: 'schildmaid', dx: -95, hoehe: 145 }, schild: 'Frag die Schildmaid!',
    auftrag: 'Die Schildmaid sagt: „Ich gebe dir die Klinge, wenn du mein Rätsel löst. Drei Wortgruppen stehen im gleichen Kasus. Welche steht in einem anderen?“', runden: klingeRunden },
  { id: 'parierstange', name: 'Parierstange', artikel: 'die', x: 1830, y: 1230, figur: { bild: 'hirtin', dx: -95, hoehe: 145 }, schild: 'Frag die Hirtin!',
    auftrag: 'Die Hirtin sagt: „Diese Parierstange lag im Gras. Du bekommst sie, wenn du die Wörter richtig veränderst.“', runden: stangeRunden },
  { id: 'griff', name: 'Griff', artikel: 'der', x: 2790, y: 2905, figur: null, schild: 'Lies die Inschrift!',
    auftrag: 'Auf dem alten Grabstein steht eine Inschrift. Ein Artikel ist falsch! Tippe ihn an und verbessere ihn, dann gibt der Stein den Griff frei.', runden: griffRunden },
];
export const SCHMIED = { x: 3895, y: 1110, figur: 150 }; // Boden der Schmiede; der Schmied steht rechts daneben (figur: Abstand)
// Feste Dinge, um die man herumlaufen muss
export const SCHWERT_HINDERNISSE = [[SCHMIED.x - 110, SCHMIED.y - 80, 220, 75, 'schwert'], ...SCHWERTTEILE.filter((t) => t.figur).map((t) => [t.x + t.figur.dx - 25, t.y - 30, 50, 30, 'schwert'])];

export function schwertVon(karte, rng = Math.random, klasse = 5) {
  if (karte.id !== 'hrossmark') return null;
  return { fertig: false, gold: 0, gefragt: false, teile: SCHWERTTEILE.map((t) => ({ ...t, aufgaben: t.runden(rng, klasse), runde: 0, fehler: 0, hilfeFrei: false, gefragt: false, da: false })) };
}
// Antwort richtig? klinge: Nummer des Satzes; stange: { artikel, nomen }; griff: { stelle, artikel }
export function pruefeTeil(a, antwort) {
  if (a.art === 'klinge') return a.saetze[antwort]?.kasus === a.eins;
  if (a.art === 'stange') return antwort.artikel === a.artikel && antwort.nomen === a.nomen;
  return antwort.stelle === a.stelle && antwort.artikel === a.richtig;
}

// In der Hilfe steht die ganze Kasusfrage: Nur „Was …?“ verriete nicht, ob Nominativ oder Akkusativ gemeint ist
export const klingeFrage = (s) => s.frage.replace(/^(Wer|Wen|Was) /, () => ({ N: 'Wer oder was ', A: 'Wen oder was ' }[s.kasus]));

// Das Fenster zu einem Schwertteil. teil bleibt erhalten, wenn man zwischendurch weggeht. gold(): eine Aufgabe gleich beim
// ersten Mal richtig; zurueck(): Fenster ist zu (teil.da sagt, ob das Teil gefunden ist)
// klasse: ab 7 fragt der Schmied nach der Klinge ab und zu, woran man es erkannt hat (js/begruenden.js); rune(): richtig begründet
export function zeigeSchwertaufgabe(el, teil, { bild, teilBild, gold, zurueck, klasse = 5, rune = () => {} }) {
  const box = document.createElement('div');
  box.className = 'rs-kampf rs-bruecke rs-schwert';
  el.appendChild(box);
  let wahl = {}, meldung = '', hilfeAn = false, lob = '';
  const zu = () => { box.remove(); zurueck(); };
  const knopf = (attr, text, an) => `<button class="btn${an ? ' primary' : ''}" ${attr}>${text}</button>`;
  const richtig = (a) => ({
    klinge: () => { const s = a.saetze.find((x) => x.kasus === a.eins); return `Richtig! „${s.gruppe}“ steht im ${FAELLE[a.eins].name}, die anderen stehen im ${FAELLE[a.drei].name}.`; },
    stange: () => `Richtig! „${a.gegeben}“ heißt im ${FAELLE[a.kasus].name} „${a.artikel} ${a.nomen}“.`,
    griff: () => `Richtig! Jetzt steht da: „${a.ganz}“`,
  }[a.art]());
  const zeichne = () => {
    if (teil.da) {
      box.innerHTML = `<div class="rs-kampf-karte"><h2>Du hast ${teil.artikel === 'der' ? 'den' : 'die'} ${teil.name}!</h2><img class="rs-teil-gross" src="${teilBild}" alt=""><p>${lob}</p><button class="btn primary" data-zu>Weiter</button></div>`;
      box.querySelector('[data-zu]').onclick = zu;
      return;
    }
    const a = teil.aufgaben[teil.runde];
    let mitte = '', bereit = false, ok = 'Prüfen';
    if (a.art === 'klinge') {
      bereit = wahl.satz != null;
      mitte = `<div class="rs-saetze">${a.saetze.map((s, i) => knopf(`data-satz="${i}"`, `${s.satz.replace(/\{(.+)\}/, '<b>$1</b>')}${hilfeAn ? `<small>${klingeFrage(s)}</small>` : ''}`, wahl.satz === i)).join('')}</div>`;
    } else if (a.art === 'stange') {
      bereit = !!(wahl.artikel && wahl.nomen);
      mitte = `<p class="rs-br-satz">Setze <b>${a.gegeben}</b>${a.numerus === 'pl' ? ' (Plural)' : ''} in den <b>${FAELLE[a.kasus].name}</b>.</p>
        <div class="rs-br-zeile"><span>Artikel</span><div>${ARTIKEL_WAHL.map((w) => knopf(`data-artikel="${w}"`, w, wahl.artikel === w)).join('')}</div></div>
        <div class="rs-br-zeile"><span>Nomen</span><div>${a.formen.map((w) => knopf(`data-nomen="${w}"`, w, wahl.nomen === w)).join('')}</div></div>`;
    } else {
      bereit = wahl.stelle != null && !!wahl.artikel;
      mitte = `<div class="rs-inschrift">${a.woerter.map((w, i) => `<button data-wort="${i}" class="${wahl.stelle === i ? 'an' : ''}">${wahl.stelle === i && wahl.artikel ? (i ? wahl.artikel : wahl.artikel.replace(/^./, (c) => c.toUpperCase())) : w}</button>`).join('')}<span>.</span></div>
        <div class="rs-br-zeile"><span>Besser:</span><div>${a.wahl.map((w) => knopf(`data-artikel="${w}" ${wahl.stelle == null ? 'disabled' : ''}`, w, wahl.artikel === w)).join('')}</div></div>`;
      ok = 'Verbessern';
    }
    const hilfe = !hilfeAn ? '' : a.art === 'klinge' ? 'Unter jedem Satz steht jetzt eine Frage. Achte auf das Fragewort: Welches passt nicht zu den anderen?'
      : a.art === 'stange' ? a.hilfe : `Frag: „${a.frage}“ Die Antwort muss im ${FAELLE[a.kasus].name} stehen.`;
    box.innerHTML = `<div class="rs-kampf-karte">
      <div class="rs-br-kopf">${bild ? `<img src="${bild}" alt="">` : ''}<p>${lob || teil.auftrag}</p><img class="rs-teil" src="${teilBild}" alt=""></div>
      <p class="rs-runde">Aufgabe ${teil.runde + 1} von ${teil.aufgaben.length}</p>
      ${mitte}
      <div class="rs-br-hilfe">${meldung ? `<p>${meldung}</p>` : ''}${hilfe ? `<p>${hilfe}</p>` : ''}</div>
      <div class="rs-br-fuss"><button class="btn" data-zu>Später</button>${teil.hilfeFrei && !hilfeAn ? '<button class="btn" data-hilfe>Hilfe holen</button>' : ''}<button class="btn primary" data-ok ${bereit ? '' : 'disabled'}>${ok}</button></div>
    </div>`;
    const bei = (sel, f) => box.querySelectorAll(sel).forEach((b) => { b.onclick = () => { f(b.dataset); meldung = ''; zeichne(); }; });
    bei('[data-satz]', (d) => { wahl.satz = +d.satz; });
    bei('[data-artikel]', (d) => { wahl.artikel = d.artikel; });
    bei('[data-nomen]', (d) => { wahl.nomen = d.nomen; });
    bei('[data-wort]', (d) => { wahl = { stelle: +d.wort }; });
    bei('[data-hilfe]', () => { hilfeAn = true; });
    box.querySelector('[data-zu]').onclick = zu;
    box.querySelector('[data-ok]').onclick = () => {
      if (pruefeTeil(a, a.art === 'klinge' ? wahl.satz : wahl)) {
        if (!teil.fehler) gold();
        lob = richtig(a);
        teil.runde++; teil.fehler = 0; teil.hilfeFrei = false; hilfeAn = false; meldung = '';
        if (teil.runde >= teil.aufgaben.length) teil.da = true;
        const anders = a.art === 'klinge' && a.saetze.find((x) => x.kasus === a.eins);
        const b = anders && sollBegruenden(klasse, { schonGefragt: teil.begruendet || 0, letzte: teil.da }) && begruendungFuer(anders, { mitArtikel: false });
        if (b) { teil.begruendet = (teil.begruendet || 0) + 1; wahl = {}; zeigeBegruendung(box, b, { wer: 'Der Schmied', weiter: (gut) => { if (gut) rune(); zeichne(); } }); return; }
      } else {
        teil.fehler++;
        if (teil.fehler >= HILFE_AB) teil.hilfeFrei = true;
        meldung = a.art === 'klinge' ? 'Diese Wortgruppe ist es nicht. Probier es noch einmal!'
          : a.art === 'stange' ? `${wahl.artikel !== a.artikel && wahl.nomen !== a.nomen ? 'Artikel und Nomen passen' : wahl.artikel !== a.artikel ? 'Der Artikel passt' : 'Das Nomen passt'} noch nicht. Probier es noch einmal!`
            : wahl.stelle === a.stelle ? 'Die Stelle stimmt, aber der neue Artikel passt noch nicht.' : 'Dieses Wort ist richtig. Der Fehler steckt woanders.';
      }
      wahl = {};
      zeichne();
    };
  };
  zeichne();
}

// Der Schmied setzt die drei Teile zusammen. text: was mit dem Schwert passiert
export function zeigeSchmieden(el, { schmied, teile, schwert, text, zurueck }) {
  const box = document.createElement('div');
  box.className = 'rs-kampf rs-schmieden';
  box.innerHTML = `<div class="rs-kampf-karte"><h2>Das Reiterschwert ist wieder ganz!</h2>
    <div class="rs-amboss"><img class="rs-schmied" src="${schmied}" alt=""><div class="rs-esse">${teile.map((t, i) => `<img class="rs-stueck s${i}" src="${t}" alt="">`).join('')}<i></i><img class="rs-fertig" src="${schwert}" alt=""></div></div>
    <p>${text}</p><button class="btn primary" data-zu>Weiter</button></div>`;
  el.appendChild(box);
  box.querySelector('[data-zu]').onclick = () => { box.remove(); zurueck(); };
}
