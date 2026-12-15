// Fundstücke: besondere Gegenstände, die es nur im Minispiel gibt – nie im Laden und nie bei den Orks (sie stehen
// deshalb nicht in items.json). Man bekommt sie, wenn man alle Runen zurückbringt und die Aufgabe des Ortes löst.
// Geplant: Hrossmark – ein Schwert der Reiter, Zwergenmine – eine Rüstung aus Zwergenstahl.
export const FUNDSTUECKE = [
  { id: 'festschmaus', ort: 'kleinwurzel', art: 'nomen', wortfeld: 'haus', name: 'Festschmaus', artikel: 'der', bild: 'ui/runen-kleinwurzel/truhe.webp',
    w: 1, h: 1, seltenheit: 'episch', preis: 8, laden: false, abklingzeit: 4, heilung: 14, leben: 15, plural: { richtig: 'Festschmäuse', falsch: ['Festschmause', 'Festschmausen'] } },
];
export const fundstueckVon = (ort) => FUNDSTUECKE.find((d) => d.ort === ort) || null;
