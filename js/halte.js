// Die neuen Halte am Morgen (js/wege.js): Händler, Lagerfeuer, Schatztruhe, starker Ork – und seine Beute nach dem Sieg.
// Überall gibt es eine Aufgabe; der erste Versuch ist kostenlos, jeder weitere kostet 1 Gold (frageImSpiel).
import { G, save, region } from './state.js';
import { herzenMax, laufRng, shopPool } from './logic.js';
import { HALTE, ELITE, SCHATZ, HAENDLER_AUSWAHL, halberPreis, besondere, glanzFuerAlle } from './wege.js';
import { GLANZ_BONUS } from './mods.js';
import { gewinn } from './encounters.js';
import { frageImSpiel, einstellungen } from './aufgaben/spiel.js';
import { themaAn } from './aufgaben/wahl.js';
import { openModal, closeModal, bump, fmt, fullName, nameAkk, iconHtml } from './ui.js';
import { sym, bild, WERT_SYMBOL } from './symbole.js';

// Symbol eines Halts auf der Karte und über den Aufgaben; die Anführer haben die gekreuzten Schwerter
export const haltBild = (art, cls = '') => (art === 'anfuehrer' ? sym('kampf', cls) : `<img class="${cls}" src="${bild('wege', art)}" alt="">`);
// Großes Bild für die Fenster: der Ort selbst, beim starken Ork der Ork dieses Gebiets
export const ortBild = (art) => (art === 'elite' ? bild('stark', region().id) : art === 'schatz' ? bild('halte', G.run.halt?.offen >= SCHATZ.schloesser ? 'schatz-offen' : 'schatz-zu') : bild('halte', art));

const WERT_NAME = { schaden: 'Schaden', block: 'Block', startblock: 'Startblock', heilung: 'Heilung', regeneration: 'Regeneration', leben: 'Leben', gift: 'Gift', brand: 'Brand', kaelte: 'Kälte', betaeubung: 'Betäubung', tempo: 'Tempo', glueck: 'Glück' };
const werte = (d) => Object.entries(WERT_NAME).filter(([k]) => typeof d[k] === 'number' && d[k]).slice(0, 3).map(([k, n]) => `<span>${sym(WERT_SYMBOL[k])} ${n} ${fmt(d[k])}</span>`).join('')
  + (d.abklingzeit ? `<span>${sym('sanduhr')} alle ${fmt(d.abklingzeit)} s</span>` : '');
const SELTEN = { selten: 'selten', episch: 'episch', legendaer: 'legendär' };
const karte = (d, i, unten, gesperrt) => `<button class="enc-choice halt-item" data-i="${i}" ${gesperrt ? 'disabled' : ''}>${iconHtml(d, 'ic big')}<b>${fullName(d)}</b><small>${SELTEN[d.seltenheit] || ''}</small><span class="halt-werte">${werte(d)}</span>${unten}</button>`;

let fertig = null, zeichne = null;
function ende() { closeModal(); zeichne(); fertig(); }

function fenster(art, titel, text, knoepfe) {
  const card = openModal(`<div class="big-emoji"><img class="halt-gross" src="${ortBild(art)}" alt=""></div><h2>${titel}</h2>${text}
    <div class="row wrap">${knoepfe.map((k, i) => `<button class="btn${k.haupt ? ' primary' : ''}" data-k="${i}">${k.text}</button>`).join('')}</div>`);
  card.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => knoepfe[+b.dataset.k].tu(); });
}

// Eine Aufgabe aus allen Themen, die die Lehrkraft eingeschaltet hat
function aufgabe(art, zusatz = '') {
  closeModal();
  const kandidaten = G.THEMEN.themen.filter((t) => !t.spiel && themaAn(einstellungen(), t.id)).map((t) => t.id);
  return frageImSpiel({ kandidaten, nein: 'Aufgeben', kopf: `<span class="af-wer">${haltBild(art, 'halt-klein')} ${HALTE[art].name}${zusatz}</span>` });
}

// art: haendler, feuer, schatz, elite. Ein halb erledigter Halt (App geschlossen) geht dort weiter, wo er war (run.halt).
export function zeigeHalt(art, weiter, neuZeichnen) {
  fertig = weiter; zeichne = neuZeichnen;
  const run = G.run;
  if (run.halt?.tag !== run.day) run.halt = { tag: run.day };
  ({ haendler, feuer, schatz, elite })[art]();
}

function haendler() {
  const run = G.run, h = run.halt;
  if (h.gefeilscht == null) {
    h.ids ||= besondere(shopPool(run, G.ITEMS, G.REGIONS), HAENDLER_AUSWAHL, laufRng(run, 'halt-haendler'));
    save();
    fenster('haendler', 'Der fahrende Händler', '<p class="enc-text">„Schöne Sachen habe ich dabei! Wenn du meine Aufgabe löst, bekommst du ein Stück zum halben Preis.“</p>',
      [{ text: 'Feilschen', haupt: true, tu: async () => { const r = await aufgabe('haendler'); h.gefeilscht = !!r.richtig; save(); haendler(); } }]);
    return;
  }
  const defs = h.ids.map((id) => G.DEFS[id]), preis = (d) => (h.gefeilscht ? halberPreis(d) : d.preis);
  const card = openModal(`<img class="halt-gross" src="${ortBild('haendler')}" alt=""><h2>${h.gefeilscht ? 'Gut gefeilscht!' : 'Heute ohne Rabatt'}</h2>
    <p>${h.gefeilscht ? 'Such dir ein Stück zum halben Preis aus.' : 'Du kannst trotzdem ein Stück zum vollen Preis kaufen.'} Du hast ${run.gold} ${sym('gold')}.</p>
    <div class="enc-choices">${defs.map((d, i) => karte(d, i, `<span class="enc-reward">${h.gefeilscht ? `<s>${d.preis}</s> ` : ''}${preis(d)} ${sym('gold')}</span>`, run.gold < preis(d))).join('')}</div>
    <p class="feedback" hidden>Dafür ist in deinem Rucksack und im Lager kein Platz.</p>
    <div class="row"><button class="btn" data-ohne>Nichts kaufen</button></div>`, 'wide');
  card.querySelector('[data-ohne]').onclick = ende;
  card.querySelectorAll('[data-i]').forEach((b) => {
    b.onclick = () => {
      const d = defs[+b.dataset.i];
      if (!gewinn(d.id)) { card.querySelector('.feedback').hidden = false; return; }
      run.gold -= preis(d);
      bump('stat-gold');
      ende();
    };
  });
}

function feuer() {
  const run = G.run, h = run.halt;
  if (h.geloest === false) { // auch nach dem Neuladen keine zweite Aufgabe
    fenster('feuer', 'Schade!', '<p>Heute findest du keine Ruhe. Morgen geht es weiter.</p>', [{ text: 'Weiter', haupt: true, tu: ende }]);
    return;
  }
  if (!h.geloest) {
    fenster('feuer', 'Am Lagerfeuer', '<p class="enc-text">Das Holz knistert, und über dem Feuer dampft ein Kessel. Löse eine Aufgabe, dann kannst du dich richtig ausruhen.</p>',
      [{ text: 'Los geht’s', haupt: true, tu: async () => {
        const r = await aufgabe('feuer');
        h.geloest = !!r.richtig;
        save();
        feuer();
      } }]);
    return;
  }
  const herz = run.hearts < herzenMax(run);
  fenster('feuer', 'Was tut dir gut?', `<p>${herz ? 'Ruh dich aus und bekomm ein Herz zurück. Oder poliere deine Sachen: Dann ist heute Nacht' : 'Du hast noch alle Herzen, also polierst du deine Sachen. Dann ist heute Nacht'} alles in deinem Rucksack ${GLANZ_BONUS} % stärker.</p>`, [
    ...(herz ? [{ text: `${sym('herz')} Ausruhen`, haupt: true, tu: () => { run.hearts++; ende(); } }] : []),
    { text: `${sym('stern')} Polieren`, haupt: !herz, tu: () => { glanzFuerAlle(run); ende(); } },
  ]);
}

function schatz() {
  const run = G.run, h = run.halt;
  h.offen ||= 0;
  if (h.offen >= SCHATZ.schloesser || h.zu) { ende(); return; }
  const schloesser = () => `<div class="halt-schloesser">${Array.from({ length: SCHATZ.schloesser }, (_, i) => `<span class="${i < h.offen ? 'auf' : ''}">${sym(i < h.offen ? 'stern' : 'schloss')}</span>`).join('')}</div>`;
  const schluss = (text) => fenster('schatz', h.offen === SCHATZ.schloesser ? 'Die Truhe ist offen!' : 'Die Truhe bleibt zu', `${schloesser()}<p>${text}</p>`, [{ text: 'Weiter', haupt: true, tu: ende }]);
  const oeffnen = async () => {
    const r = await aufgabe('schatz', ` · Schloss ${h.offen + 1} von ${SCHATZ.schloesser}`);
    if (!r.richtig) { h.zu = true; save(); schluss(h.offen ? `Du nimmst mit, was schon herausgefallen ist: ${h.offen * SCHATZ.gold} ${sym('gold')}.` : 'Diesmal bekommst du nichts.'); return; }
    h.offen++;
    run.gold += SCHATZ.gold;
    if (h.offen < SCHATZ.schloesser) { save(); bump('stat-gold'); schatz(); return; }
    const id = besondere(shopPool(run, G.ITEMS, G.REGIONS), 1, laufRng(run, 'halt-schatz'), ['selten'])[0];
    const p = id && gewinn(id);
    if (!p) run.gold += 3; // kein Platz
    bump('stat-gold');
    save();
    schluss(`Insgesamt bekommst du ${h.offen * SCHATZ.gold + (p ? 0 : 3)} ${sym('gold')}${p ? ` und ${nameAkk(G.DEFS[id])}${p.area === 'store' ? ' (im Lager)' : ''}` : ''}!`);
  };
  fenster('schatz', h.offen ? 'Klick! Ein Schloss ist auf.' : 'Eine Truhe mit drei Schlössern', `${schloesser()}<p>${h.offen ? `Es fallen ${SCHATZ.gold} ${sym('gold')} heraus. Weiter geht es mit dem nächsten Schloss.` : 'Jede gelöste Aufgabe öffnet ein Schloss. Hinter dem dritten liegt der beste Lohn.'}</p>`,
    [{ text: 'Schloss öffnen', haupt: true, tu: oeffnen }]);
}

function elite() {
  const run = G.run;
  if (run.elite?.falle != null) { ende(); return; } // nach dem Neuladen: schon beantwortet
  fenster('elite', 'Ein starker Ork!', '<p class="enc-text">Da hinten schleicht er! Wenn du die Aufgabe löst, stellst du ihm eine Falle. Dann ist er heute Abend schwächer.</p>',
    [{ text: 'Falle bauen', haupt: true, tu: async () => {
      const r = await aufgabe('elite');
      run.elite = { tag: run.day, falle: !!r.richtig };
      save();
      fenster('elite', r.richtig ? 'Die Falle sitzt!' : 'Keine Falle', `<p>${r.richtig ? 'Der starke Ork tappt bestimmt hinein und kommt geschwächt zum Kampf.' : 'Dann eben ohne Falle! Pack deinen Rucksack heute besonders klug.'}</p>
        <p class="enc-reward-line">${sym('truhe')} Nach dem Sieg: <b>einer von drei besonderen Gegenständen</b></p>`, [{ text: 'Weiter', haupt: true, tu: ende }]);
    } }]);
}

// Nach dem Sieg über den starken Ork: einen von drei Gegenständen aussuchen
export const BEUTE_GOLD = 4;
export function zeigeBeute(weiter, neuZeichnen) {
  fertig = weiter; zeichne = neuZeichnen;
  const run = G.run;
  run.beute ||= besondere(shopPool(run, G.ITEMS, G.REGIONS), ELITE.auswahl, laufRng(run, 'beute'));
  save();
  const defs = run.beute.map((id) => G.DEFS[id]);
  const fort = () => { delete run.beute; ende(); };
  const card = openModal(`<img class="halt-gross" src="${bild('halte', 'beute')}" alt=""><h2>Die Beute des starken Orks</h2><p>Such dir einen Gegenstand aus!</p>
    <div class="enc-choices">${defs.map((d, i) => karte(d, i, '')).join('')}</div>
    <p class="feedback" hidden>Dafür ist kein Platz. Nimm etwas Kleineres oder das Gold.</p>
    <div class="row"><button class="btn" data-ohne>Lieber ${BEUTE_GOLD} ${sym('gold')} nehmen</button></div>`, 'wide');
  card.querySelector('[data-ohne]').onclick = () => { run.gold += BEUTE_GOLD; bump('stat-gold'); fort(); };
  card.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => { if (gewinn(defs[+b.dataset.i].id)) fort(); else card.querySelector('.feedback').hidden = false; }; });
}
