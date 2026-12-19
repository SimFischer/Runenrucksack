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

// Der erste Skin: Fenwick zeigt in drei Bildern, wo man Skins anzieht (Menü → Sammlung → Skins → Tragen).
// skin: Eintrag aus js/skins.js; bildPfad: Bild des Skins (assets/…) oder leer
export const SKIN_SCHRITTE = [
  { titel: 'Dein erster Skin!', text: 'Ein Skin ist ein neues Aussehen für deine Figur oder dein Tier. Er bleibt für immer bei dir, auch im Heldencode.' },
  { titel: 'So findest du ihn', text: 'Tippe oben rechts auf „Menü“ und dann auf „Sammlung“. Auf dem Startbildschirm geht es direkt über „Sammlung“.' },
  { titel: 'Anziehen', text: 'Wähle oben den Reiter „Skins“. Bei jeder Figur stehen ihre Skins. Tippe auf „Tragen“. Mit „Normal“ bekommst du das alte Aussehen zurück.' },
];
function skinSzene(k, skin, bildPfad) {
  const bildHtml = bildPfad ? `<img class="be-skin" src="${bildPfad}" alt="">` : '';
  if (k === 0) return `<div class="be-buehne skin-neu">${bildHtml}<span class="be-glanz"></span></div>`;
  if (k === 1) return `<div class="be-buehne weg"><span class="be-knopf">Menü</span><span class="be-pfeil"></span>
    <span class="be-knopf gold">${sym('pokal')} Sammlung</span><i class="be-tipp"></i></div>`;
  return `<div class="be-buehne tragen"><span class="be-reiter">Skins</span>
    <div class="be-skinkarte">${bildHtml}<b>${skin.name}</b><span class="be-tragen"><span class="vorher">Tragen</span><span class="nachher">Getragen</span></span><i class="be-tipp"></i></div></div>`;
}
export function zeigeSkinErklaerung(skin, bildPfad, fertig = () => {}) {
  let k = 0;
  const zeichne = () => {
    const s = SKIN_SCHRITTE[k], letzter = k === SKIN_SCHRITTE.length - 1;
    openModal(`<div class="be-karte">
      <h2>${s.titel}</h2>
      ${skinSzene(k, skin, bildPfad)}
      <div class="be-text"><img src="${k ? FENWICK.erklaert : FENWICK.jubelt}" alt=""><p>${s.text}</p></div>
      <div class="be-punkte">${SKIN_SCHRITTE.map((_, i) => `<i class="${i === k ? 'an' : ''}"></i>`).join('')}</div>
      <div class="row">${k ? '<button class="btn" data-be="zurueck">Zurück</button>' : ''}
        <button class="btn primary" data-be="${letzter ? 'fertig' : 'weiter'}">${letzter ? 'Verstanden!' : 'Weiter'}</button></div>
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
