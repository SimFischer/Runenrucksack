// Der Runenbeutel (ohne Darstellung, testbar). Die Schnur des Beutels trägt fünf Runen. Jede Aufgabe, die beim ersten
// Versuch stimmt, lässt eine Rune aufleuchten; ein Fehler lässt eine wieder erlöschen. Leuchten alle fünf, geht der Knoten auf:
// Drei Dinge liegen darin, eins darf das Kind behalten (Anzeige: js/runenbeutel-ui.js).
// Inhalt: ein besonderer Platz (manchmal ein legendärer Skin, öfter ein legendärer Gegenstand, sonst ein epischer)
// und zwei seltene oder epische Gegenstände. Alles gilt nur für die laufende Reise.

export const BEUTEL = { runen: 5, auswahl: 3, skin: 0.1, legendaer: 0.25, gold: 4 };

const mische = (a, rng) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

// Nach jeder Antwort (js/fortschritt.js, merkeAntwort). Gibt true zurück, wenn der Knoten gerade aufgegangen ist.
export function zaehleBeutel(run, richtig, ersterVersuch) {
  if (!run || run.tutorial) return false;
  const b = (run.beutel ||= { an: 0, offen: 0 });
  if (b.bereit) return false; // der Beutel wartet aufs Öffnen
  if (richtig && ersterVersuch) b.an = Math.min(BEUTEL.runen, b.an + 1);
  else if (!richtig) b.an = Math.max(0, b.an - 1);
  if (b.an < BEUTEL.runen) return false;
  b.bereit = true;
  return true;
}

// Inhalt eines Beutels. pool: seltene und epische Gegenstände dieser Reise, legendaer: legendäre Gegenstände,
// skins: Skins, die noch möglich sind (js/skins.js, moeglicheSkins). Ergebnis: [{ id } | { skin }], gemischt.
export function packeBeutel({ pool, legendaer = [], skins = [] }, rng = Math.random) {
  const episch = mische(pool.filter((d) => d.seltenheit === 'episch'), rng);
  const selten = mische(pool.filter((d) => d.seltenheit === 'selten'), rng);
  const inhalt = [];
  const r = rng();
  if (skins.length && r < BEUTEL.skin) inhalt.push({ skin: mische(skins, rng)[0].id });
  else if (legendaer.length && r < BEUTEL.skin + BEUTEL.legendaer) inhalt.push({ id: mische(legendaer, rng)[0].id });
  else if (episch.length) inhalt.push({ id: episch.shift().id });
  while (inhalt.length < BEUTEL.auswahl && (episch.length || selten.length)) {
    const liste = (rng() < 0.4 && episch.length) || !selten.length ? episch : selten;
    const d = liste.shift();
    if (!inhalt.some((x) => x.id === d.id)) inhalt.push({ id: d.id });
  }
  return mische(inhalt, rng);
}

// Seltenheit eines Platzes im Beutel (für das Leuchten der verdeckten Karte)
export const seltenheitVon = (x, defs) => (x.skin ? 'skin' : defs[x.id]?.seltenheit || 'selten');

// Nach dem Öffnen: Runen wieder aus, der nächste Beutel kann beginnen
export function beutelGeleert(run) {
  const b = run.beutel;
  b.an = 0; b.bereit = false; b.offen = (b.offen || 0) + 1;
  delete b.inhalt; delete b.gemeldet;
}
