// Artefakte anzeigen (Logik: js/artefakte.js): Auswahl eins aus drei, die Leiste im Info-Feld.
import { G, save } from './state.js';
import { openModal, closeModal, toast, iconHtml } from './ui.js';
import { sym, FENWICK } from './symbole.js';
import { laufRng } from './logic.js';
import { artefaktAngebot, nimmArtefakt } from './artefakte.js';

const farbe = (a) => G.RAR?.[a.seltenheit]?.farbe || '#9a8f7a';
// Bild eines Artefakts: Symbol oder Gegenstandsbild (item:<id>)
export function artefaktBild(a) {
  // Gemaltes Bild (PROMPTS-ARTEFAKTE.md, assets/ui/artefakte/), sonst Symbol
  const gemalt = G.BILDER?.ui?.artefakte?.[a.id];
  if (gemalt) return `<img class="artefakt-bild" src="assets/${gemalt}" alt="" draggable="false">`;
  if (a.symbol?.startsWith('item:')) { const d = G.DEFS[a.symbol.slice(5)]; return d ? iconHtml(d, 'af-item') : sym('stern'); }
  return sym(a.symbol || 'stern');
}
const medaillon = (a, cls = '') => `<span class="artefakt-medaillon ${cls}" style="--rar:${farbe(a)}">${artefaktBild(a)}</span>`;

// Eins aus drei wählen. gross: nach einem Anführer oder Wächter (auch legendäre)
export function zeigeArtefaktWahl(gross, weiter) {
  const run = G.run;
  run.artefaktWahl ||= artefaktAngebot(G.ARTEFAKTE || [], run, gross, laufRng(run, 'artefakt', (run.artefakte || []).length)).map((a) => a.id);
  const wahl = run.artefaktWahl.map((id) => G.ARTEFAKTE.find((a) => a.id === id)).filter(Boolean);
  if (!wahl.length) { delete run.artefaktWahl; weiter(); return; }
  save();
  const erstes = !(run.artefakte || []).length;
  const card = openModal(`<div class="artefakt-wahl">
    <h2>${gross ? 'Ein Schatz des Anführers!' : 'Fenwicks Schatzkiste'}</h2>
    <p class="rb-fenwick"><img src="${FENWICK.erklaert}" alt=""><span><b>Fenwick:</b> ${erstes
      ? '„Nimm eins dieser Artefakte mit auf die Reise. Es gilt für den ganzen Lauf und verändert, wie du kämpfst. Wähle klug, und baue deinen Rucksack danach!“'
      : gross ? '„Der Anführer hat etwas zurückgelassen. Such dir eins aus!“' : '„Noch ein Artefakt für deine Sammlung. Welches passt zu deinem Rucksack?“'}</span></p>
    <div class="artefakt-karten">${wahl.map((a) => `<button class="artefakt-karte" data-id="${a.id}" style="--rar:${farbe(a)}">
      ${medaillon(a, 'gross')}<b>${a.name}</b><small class="artefakt-sel">${G.RAR?.[a.seltenheit]?.name || ''}</small><span class="artefakt-text">${a.text}</span></button>`).join('')}</div>
    <div class="row"><button class="btn primary big" data-nehmen disabled>Wähle ein Artefakt</button></div></div>`, 'wide artefakt-modal');
  let gewaehlt = null;
  const knopf = card.querySelector('[data-nehmen]');
  card.querySelectorAll('[data-id]').forEach((b) => {
    b.onclick = () => {
      gewaehlt = wahl.find((a) => a.id === b.dataset.id);
      card.querySelectorAll('[data-id]').forEach((x) => x.classList.toggle('an', x === b));
      knopf.disabled = false;
      knopf.textContent = `${gewaehlt.name} nehmen`;
    };
  });
  knopf.onclick = () => {
    if (!gewaehlt) return;
    nimmArtefakt(run, gewaehlt);
    delete run.artefaktWahl;
    save();
    closeModal();
    toast(`${gewaehlt.name} ist jetzt bei dir.`);
    weiter();
  };
}

// Leiste der Artefakte im Info-Feld: Antippen zeigt, was es tut
export function artefaktLeiste(run) {
  const liste = (run?.artefakte || []).map((id) => G.ARTEFAKTE?.find((a) => a.id === id)).filter(Boolean);
  if (!liste.length) return '';
  return `<div class="artefakt-leiste">${liste.map((a) => `<button class="artefakt-mini" data-artefakt="${a.id}" title="${a.name}" style="--rar:${farbe(a)}">${artefaktBild(a)}</button>`).join('')}</div>`;
}
export function artefaktLeisteAn(el) {
  el.querySelectorAll('[data-artefakt]').forEach((b) => {
    b.onclick = (e) => {
      e.stopPropagation();
      const a = G.ARTEFAKTE.find((x) => x.id === b.dataset.artefakt);
      if (a) toast(`${a.name}: ${a.text}`);
    };
  });
}
