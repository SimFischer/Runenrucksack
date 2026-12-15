// Fundstücke: besondere Gegenstände, die es nur im Minispiel gibt – nie im Laden und nie bei den Orks (sie stehen
// deshalb nicht in items.json). Man bekommt sie, wenn man alle Runen zurückbringt und die Aufgabe des Ortes löst.
// In Hrossmark schmiedet es der Schmied gleich, wenn alle drei Teile da sind (js/schwert.js). Geplant: Zwergenmine – eine Rüstung aus Zwergenstahl.
export const FUNDSTUECKE = [
  { id: 'festschmaus', ort: 'kleinwurzel', art: 'nomen', wortfeld: 'haus', name: 'Festschmaus', artikel: 'der', bild: 'ui/fundstuecke/festschmaus.webp',
    w: 1, h: 1, seltenheit: 'episch', preis: 8, laden: false, abklingzeit: 4, heilung: 14, leben: 15, plural: { richtig: 'Festschmäuse', falsch: ['Festschmause', 'Festschmausen'] } },
  { id: 'reiterschwert', ort: 'hrossmark', art: 'nomen', wortfeld: 'pferd', name: 'Reiterschwert', artikel: 'das', bild: 'ui/fundstuecke/reiterschwert.webp',
    w: 1, h: 2, seltenheit: 'episch', preis: 10, laden: false, abklingzeit: 1.8, schaden: 8, plural: { richtig: 'Reiterschwerter', falsch: ['Reiterschwerte', 'Reiterschwerts'] } },
];
export const fundstueckVon = (ort) => FUNDSTUECKE.find((d) => d.ort === ort) || null;
