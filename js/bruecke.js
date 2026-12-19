// Die kaputte Brücke in Kleinwurzel (Teil des Minispiels „Die verstreuten Runen“): Der Müller repariert sie, wenn die
// Kinder zu drei Wortgruppen Kasus, Numerus und Genus bestimmen. Eine Wortgruppe = eine Planke.
// Regeln und Sätze ohne Bildschirm (testbar); das Fenster dazu baut zeigeBruecke.

export const MERKMALE = [
  { id: 'kasus', name: 'Kasus', werte: [['N', 'Nominativ', 'Wer oder was?'], ['G', 'Genitiv', 'Wessen?'], ['D', 'Dativ', 'Wem?'], ['A', 'Akkusativ', 'Wen oder was?']] },
  { id: 'numerus', name: 'Numerus', werte: [['sg', 'Singular', 'Einzahl'], ['pl', 'Plural', 'Mehrzahl']] },
  { id: 'genus', name: 'Genus', werte: [['m', 'Maskulinum', 'männlich'], ['f', 'Femininum', 'weiblich'], ['n', 'Neutrum', 'sächlich']] },
];
export const PLANKEN = 3;
// Klasse 7 und 8 und Oberstufe: schwierigere Sätze (js/faelle-oben.js)
import { SAETZE_OBEN, satzMitGruppe } from './faelle-oben.js';
import { sollBegruenden, begruendungFuer, zeigeBegruendung } from './begruenden.js';
// Zuerst stehen nur die Fachbegriffe da. Nach so vielen Fehlversuchen darf man sich Hilfe holen (Kasusfragen,
// deutsche Begriffe und Tipps zum Satz) – freiwillig und für jede Planke neu.
export const HILFE_AB = 2;

export { satzMitGruppe };
const S = satzMitGruppe;
export const BRUECKEN_SAETZE = [
  S('{Der Müller} mahlt das Korn.', 'N', 'sg', 'der Müller', 'Wer mahlt das Korn?'),
  S('{Die Ente} schwimmt auf dem Weiher.', 'N', 'sg', 'die Ente', 'Wer schwimmt auf dem Weiher?'),
  S('{Das Schaf} frisst frisches Gras.', 'N', 'sg', 'das Schaf', 'Wer frisst frisches Gras?'),
  S('{Die Hühner} picken Körner.', 'N', 'pl', 'das Huhn', 'Wer pickt Körner?'),
  S('{Die Bienen} summen im Garten.', 'N', 'pl', 'die Biene', 'Wer summt im Garten?'),
  S('{Die Äpfel} hängen am Baum.', 'N', 'pl', 'der Apfel', 'Was hängt am Baum?'),
  S('Der Hut {des Müllers} ist voller Mehl.', 'G', 'sg', 'der Müller', 'Wessen Hut ist voller Mehl?'),
  S('Der Garten {der Gärtnerin} ist voller Blumen.', 'G', 'sg', 'die Gärtnerin', 'Wessen Garten ist voller Blumen?'),
  S('Das Lachen {des Kindes} klingt fröhlich.', 'G', 'sg', 'das Kind', 'Wessen Lachen klingt fröhlich?'),
  S('Das Gackern {der Hühner} weckt das ganze Dorf.', 'G', 'pl', 'das Huhn', 'Wessen Gackern weckt das ganze Dorf?'),
  S('Der Duft {der Blumen} lockt die Bienen an.', 'G', 'pl', 'die Blume', 'Wessen Duft lockt die Bienen an?'),
  S('Das Bellen {der Hunde} hört man bis zur Mühle.', 'G', 'pl', 'der Hund', 'Wessen Bellen hört man bis zur Mühle?'),
  S('Das Kind hilft {dem Müller}.', 'D', 'sg', 'der Müller', 'Wem hilft das Kind?'),
  S('Der Bürgermeister dankt {der Gärtnerin}.', 'D', 'sg', 'die Gärtnerin', 'Wem dankt der Bürgermeister?'),
  S('Die Gärtnerin schenkt {dem Kind} einen Apfel.', 'D', 'sg', 'das Kind', 'Wem schenkt die Gärtnerin einen Apfel?'),
  S('Der Müller bringt {den Kindern} frisches Brot.', 'D', 'pl', 'das Kind', 'Wem bringt der Müller frisches Brot?'),
  S('Das Mädchen gibt {den Enten} Körner.', 'D', 'pl', 'die Ente', 'Wem gibt das Mädchen Körner?'),
  S('Die Wirtin winkt {den Wanderern} zu.', 'D', 'pl', 'der Wanderer', 'Wem winkt die Wirtin zu?'),
  S('Die Gärtnerin erntet {den Kürbis}.', 'A', 'sg', 'der Kürbis', 'Was erntet die Gärtnerin?'),
  S('Der Müller repariert {die Brücke}.', 'A', 'sg', 'die Brücke', 'Was repariert der Müller?'),
  S('Der Junge sucht {das Schaf}.', 'A', 'sg', 'das Schaf', 'Wen sucht der Junge?'),
  S('Der Bauer füttert {die Hühner}.', 'A', 'pl', 'das Huhn', 'Wen füttert der Bauer?'),
  S('Der Junge gießt {die Blumen}.', 'A', 'pl', 'die Blume', 'Was gießt der Junge?'),
  S('Das Mädchen pflückt {die Äpfel}.', 'A', 'pl', 'der Apfel', 'Was pflückt das Mädchen?'),
];

// Drei Wortgruppen: jede in einem anderen Kasus, mit verschiedenen Nomen und verschiedenem Genus, genau eine im Plural
export function waehlePlanken(rng = Math.random, klasse = 5) {
  const liste = [...(SAETZE_OBEN[klasse >= 11 ? 11 : klasse >= 7 ? 7 : 0] || BRUECKEN_SAETZE)];
  const verschieden = (t, f) => new Set(t.map(f)).size === t.length;
  for (let v = 0; v < 4000; v++) {
    const t = Array.from({ length: PLANKEN }, () => liste[Math.floor(rng() * liste.length)]);
    if (verschieden(t, (x) => x.kasus) && verschieden(t, (x) => x.genus) && verschieden(t, (x) => x.grund) && t.filter((x) => x.numerus === 'pl').length === 1) return t;
  }
  return liste === BRUECKEN_SAETZE ? [liste[12], liste[19], liste[3]] : waehlePlanken(Math.random, klasse);
}

// Welche Merkmale sind falsch, und was hilft weiter? antwort: { kasus, numerus, genus }
export function pruefePlanke(p, antwort) {
  return MERKMALE.filter((m) => antwort[m.id] !== p[m.id]).map((m) => ({ id: m.id, name: m.name, hilfe: {
    kasus: `Kasus: Stell die Frage „${p.frage}“`,
    numerus: `Numerus: Überleg, ob „${p.gruppe}“ eines meint oder mehrere.`,
    genus: p.numerus === 'pl' ? `Genus: Bilde den Singular. Es heißt „${p.grund}“.` : `Genus: Setz das Nomen in den Nominativ. Es heißt „${p.grund}“.`,
  }[m.id] }));
}

// Auf der Karte: die mittlere Brücke bei der Mühle. luecke: Hindernis, solange die Planken fehlen
export function brueckeVon(karte) {
  if (karte.id !== 'kleinwurzel') return null;
  const deko = karte.deko.filter((d) => d.art === 'bruecke')[1];
  const x = deko.x + deko.b / 2, y = deko.y + deko.h / 2;
  return { deko, x, y, luecke: [x - 60, y - 150, 120, 300, 'luecke'] };
}
// Läuft diese Ork-Runde über die Brücke?
export function runduebers(pfad, b) {
  return pfad.some(([x, y], i) => {
    const [u, v] = pfad[(i + 1) % pfad.length];
    for (let t = 0; t <= 1; t += 0.05) if (Math.abs(x + (u - x) * t - b.x) < 130 && Math.abs(y + (v - y) * t - b.y) < 190) return true;
    return false;
  });
}

// Das Fenster. stand: { planken, fertig, fehler (Fehlversuche an dieser Planke), hilfeFrei } bleibt erhalten, wenn man zwischendurch weggeht.
// zurueck(): Fenster ist zu (stand.fertig sagt, wie weit die Brücke ist). gold(): eine Planke gleich beim ersten Mal
// klasse: ab 7 fragt der Müller ab und zu, woran man es erkannt hat (js/begruenden.js); rune(): richtig begründet
export function zeigeBruecke(el, stand, { bild = null, planke = null, gold, zurueck, klasse = 5, rune = () => {} }) {
  const box = document.createElement('div');
  box.className = 'rs-kampf rs-bruecke';
  el.appendChild(box);
  let wahl = {}, hilfen = [], hilfeAn = false;
  const zeichne = () => {
    const p = stand.planken[stand.fertig];
    const schiene = stand.planken.map((q, i) => `<span ${planke && i < stand.fertig ? `style="background: url(${planke}) center / 100% 100%; border-color: transparent" ` : ''}class="rs-planke${i < stand.fertig ? ' da' : i === stand.fertig ? ' dran' : ''}">${i < stand.fertig ? q.gruppe : i === stand.fertig ? '?' : ''}</span>`).join('');
    if (!p) {
      box.innerHTML = `<div class="rs-kampf-karte"><h2>Die Brücke ist wieder ganz!</h2><div class="rs-planken">${schiene}</div>
        <p>„Danke!“, ruft der Müller. „Jetzt kommen alle wieder trocken über den Bach.“</p><button class="btn primary" data-zu>Weiter</button></div>`;
    } else {
      box.innerHTML = `<div class="rs-kampf-karte">
        <div class="rs-br-kopf">${bild ? `<img src="${bild}" alt="">` : ''}<p>${stand.fertig ? 'Die Planke passt! Weiter geht es mit der nächsten.' : 'Der Müller ruft: „Drei Planken fehlen! Bestimme die markierten Wörter, dann halten sie.“'}</p></div>
        <div class="rs-planken">${schiene}</div>
        <p class="rs-br-satz">${p.satz.replace(/\{(.+)\}/, '<b>$1</b>')}</p>
        ${MERKMALE.map((m) => `<div class="rs-br-zeile${hilfen.some((h) => h.id === m.id) ? ' falsch' : ''}"><span>${m.name}</span><div>${m.werte.map(([id, name, klein]) => `<button class="btn${wahl[m.id] === id ? ' primary' : ''}" data-m="${m.id}" data-w="${id}">${name}${hilfeAn ? `<small>${klein}</small>` : ''}</button>`).join('')}</div></div>`).join('')}
        <div class="rs-br-hilfe">${!hilfen.length ? '' : hilfeAn ? hilfen.map((h) => `<p>${h.hilfe}</p>`).join('') : `<p>${hilfen.length === 1 ? `${hilfen[0].id === 'genus' ? 'Das' : 'Der'} ${hilfen[0].name} stimmt` : `${hilfen.map((h) => h.name).join(' und ').replace(' und ', hilfen.length > 2 ? ', ' : ' und ')} stimmen`} noch nicht. Probier es noch einmal!</p>`}</div>
        <div class="rs-br-fuss"><button class="btn" data-zu>Später</button>${stand.hilfeFrei && !hilfeAn ? '<button class="btn" data-hilfe>Hilfe holen</button>' : ''}<button class="btn primary" data-ok ${MERKMALE.every((m) => wahl[m.id]) ? '' : 'disabled'}>Planke einsetzen</button></div>
      </div>`;
    }
    box.querySelectorAll('[data-m]').forEach((b) => { b.onclick = () => { wahl[b.dataset.m] = b.dataset.w; hilfen = hilfen.filter((h) => h.id !== b.dataset.m); zeichne(); }; });
    box.querySelector('[data-zu]').onclick = () => { box.remove(); zurueck(); };
    const hilfe = box.querySelector('[data-hilfe]');
    if (hilfe) hilfe.onclick = () => { hilfeAn = true; zeichne(); };
    const ok = box.querySelector('[data-ok]');
    if (ok) ok.onclick = () => {
      hilfen = pruefePlanke(p, wahl);
      if (hilfen.length) { stand.fehler++; if (stand.fehler >= HILFE_AB) stand.hilfeFrei = true; for (const h of hilfen) delete wahl[h.id]; } else {
        if (!stand.fehler) gold();
        stand.fertig++; stand.fehler = 0; wahl = {}; hilfeAn = false;
        const b = sollBegruenden(klasse, { schonGefragt: stand.begruendet || 0, letzte: stand.fertig >= PLANKEN }) && begruendungFuer(p);
        if (b) { stand.begruendet = (stand.begruendet || 0) + 1; zeigeBegruendung(box, b, { wer: 'Der Müller', weiter: (gut) => { if (gut) rune(); zeichne(); } }); return; }
      }
      zeichne();
    };
  };
  zeichne();
}
