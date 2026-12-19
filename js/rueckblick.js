// Fenwicks Rückblick nach der Reise (ohne Darstellung, testbar): Bei welchem Thema hat sich das Kind am häufigsten vertan?
// Fenwick bietet fünf Übungsrunen dazu an. Wer alle fünf gleich beim ersten Versuch löst, bekommt einen Runenbeutel,
// der auf der nächsten Reise wartet (G.PROFIL.beutelGutschrift; js/main.js öffnet ihn am Anfang).
// Anzeige: js/ende-ui.js. Die Übungsrunen zählen wie jede Aufgabe für den Lernstand (js/aufgaben/spiel.js).

export const UEBUNG = { aufgaben: 5, abFehlern: 2 };

// bericht: themenBericht() aus js/aufgaben/wahl.js, nach Fehlern sortiert. Gibt das Thema mit den meisten Fehlern
// zurück, wenn es mindestens UEBUNG.abFehlern sind – sonst null (dann gibt es nichts zu üben).
export function uebungsThema(bericht) {
  const t = [...(bericht || [])].sort((a, b) => b.fehler - a.fehler)[0];
  return t && t.fehler >= UEBUNG.abFehlern ? { id: t.id, name: t.name, fehler: t.fehler } : null;
}

// Fenwicks Satz dazu
export const rueckblickText = (t) => `Beim Thema ‚<b>${t.name}</b>‘ hast du dich ${t.fehler === 2 ? 'zweimal' : t.fehler === 3 ? 'dreimal' : `${t.fehler}-mal`} vertan. Willst du ${UEBUNG.aufgaben} Übungsrunen dazu machen? Schaffst du alle gleich beim ersten Versuch, wartet auf deiner nächsten Reise ein Runenbeutel.`;

// Ergebnis der Übung: ersteRichtig = wie viele gleich beim ersten Versuch richtig waren
export function uebungFertig(profil, ersteRichtig) {
  const beutel = ersteRichtig >= UEBUNG.aufgaben;
  if (beutel) profil.beutelGutschrift = (profil.beutelGutschrift || 0) + 1;
  return { beutel, ersteRichtig };
}
