// Fenwick erklärt den Runenbeutel: vier kurze Bilder mit Bewegung (Runen leuchten, eine erlischt, der Knoten geht auf,
// drei Runentafeln drehen sich um). Kommt einmal von selbst, wenn die erste Rune leuchtet (runenbeutel-ui.js),
// und jederzeit beim Antippen des Beutels, solange er noch zu ist.
import { G } from './state.js';
import { openModal, closeModal, iconHtml } from './ui.js';
import { bild, sym, FENWICK } from './symbole.js';
import { BEUTEL } from './runenbeutel.js';

export const SCHRITTE = [
  { titel: 'Runen zum Leuchten bringen', text: 'Oben hängt dein Runenbeutel mit fünf Runen. Jede Aufgabe, die du gleich beim ersten Versuch richtig löst, lässt eine Rune leuchten.', szene: 'leuchten' },
  { titel: 'Genau hinschauen lohnt sich', text: 'Ein Fehler lässt eine Rune wieder erlöschen. Bei einer Antwort im zweiten Versuch passiert nichts.', szene: 'erloeschen' },
  { titel: 'Der Knoten geht auf', text: 'Leuchten alle fünf Runen, geht der Knoten auf. Nach dem nächsten Schritt deiner Reise darfst du den Beutel öffnen.', szene: 'auf' },
  { titel: 'Drei Runentafeln', text: 'Im Beutel liegen drei Runentafeln. Dreh sie um und nimm eine davon: einen Gegenstand oder Gold. Mit viel Glück ist ein Skin dabei, ein neues Aussehen für deine Figur. Skins bleiben für immer.', szene: 'tafeln' },
];
const TAFELN = ['gewoehnlich', 'selten', 'skin'];

const runen = (an, aus = -1) => `<div class="be-runen">${Array.from({ length: BEUTEL.runen }, (_, i) =>
  `<i class="${i < an ? 'an' : ''}${i === aus ? ' aus' : ''}" style="--i:${i}"></i>`).join('')}</div>`;

// Vorderseiten: ein Schwert, Gold, ein Skin (Borga in der Glutschmied-Rüstung)
function vorn(i) {
  if (i === 0) { const d = G.DEFS?.schwert; return d ? iconHtml(d, 'be-bild') : ''; }
  if (i === 1) return sym('gold', 'be-gold');
  const f = G.BILDER?.figuren?.['borga-glutschmied'];
  return f ? `<img class="be-bild skin" src="assets/${f}" alt="">` : '';
}

function szene(s) {
  const beutel = (offen) => `<img class="be-beutel${offen ? ' auf' : ''}" src="${bild('halte', offen ? 'runenbeutel-auf' : 'runenbeutel-zu')}" alt="">`;
  if (s === 'leuchten') return `<div class="be-buehne leuchten">${beutel(false)}${runen(BEUTEL.runen)}</div>`;
  if (s === 'erloeschen') return `<div class="be-buehne erloeschen">${beutel(false)}${runen(3, 2)}</div>`;
  if (s === 'auf') return `<div class="be-buehne knoten">${beutel(false)}${beutel(true)}${runen(BEUTEL.runen)}</div>`;
  return `<div class="be-buehne tafeln">${TAFELN.map((t, i) => `<div class="be-tafel" style="--i:${i}">
    <img class="be-rueck" src="${bild('halte', 'runentafel-' + t)}" alt=""><span class="be-vorn">${vorn(i)}<small>${['Gegenstand', 'Gold', 'Skin'][i]}</small></span></div>`).join('')}</div>`;
}

export function zeigeBeutelErklaerung(fertig = () => {}) {
  let k = 0;
  const zeichne = () => {
    const s = SCHRITTE[k], letzter = k === SCHRITTE.length - 1;
    openModal(`<div class="be-karte">
      <h2>Der Runenbeutel</h2>
      ${szene(s.szene)}
      <div class="be-text"><img src="${k === 3 ? FENWICK.jubelt : FENWICK.erklaert}" alt=""><p><b>${s.titel}</b><br>${s.text}</p></div>
      <div class="be-punkte">${SCHRITTE.map((_, i) => `<i class="${i === k ? 'an' : ''}"></i>`).join('')}</div>
      <div class="row">${k ? '<button class="btn" data-be="zurueck">Zurück</button>' : ''}
        <button class="btn primary" data-be="${letzter ? 'fertig' : 'weiter'}">${letzter ? 'Los geht’s!' : 'Weiter'}</button></div>
    </div>`, 'beutel-erklaerung');
    document.querySelectorAll('[data-be]').forEach((b) => { b.onclick = () => {
      const was = b.dataset.be;
      if (was === 'fertig') { closeModal(); fertig(); return; }
      k += was === 'weiter' ? 1 : -1;
      zeichne();
    }; });
  };
  zeichne();
}

// Einmal von selbst: sobald die erste Rune leuchtet und gerade kein Fenster offen ist
export function sollBeutelErklaeren(profil, run) {
  return !!run && !run.tutorial && !profil?.beutelErklaert && (run.beutel?.an || 0) > 0;
}
