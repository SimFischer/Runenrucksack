// Der Runenbeutel (ohne Darstellung, testbar). Die Schnur des Beutels trägt fünf Runen. Jede Aufgabe, die beim ersten
// Versuch stimmt, lässt eine Rune aufleuchten; ein Fehler lässt eine wieder erlöschen. Leuchten alle fünf, geht der Knoten auf:
// Drei Dinge liegen darin, eins darf das Kind behalten (Anzeige: js/runenbeutel-ui.js).
// Inhalt: drei Plätze von gewöhnlich bis legendär, selten ein legendärer Skin (js/skins.js), der im Heldencode bleibt.

export const BEUTEL = { runen: 5, auswahl: 3, gold: 4 };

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

// Inhalt eines Beutels: drei Plätze, jeder bekommt eine Seltenheit nach GEWICHT (ein Skin höchstens einmal).
// pool: Gegenstände dieser Reise von gewöhnlich bis episch, legendaer: legendäre Gegenstände,
// skins: { alle, eigene } aus moeglicheSkins (js/skins.js); ein Skin ist zur Hälfte einer für den eigenen Helden oder das eigene Tier.
// Ergebnis: [{ id } | { skin }]
export const GEWICHT = { gewoehnlich: 38, selten: 32, episch: 20, legendaer: 7, skin: 3 };
// gewicht: anderes Gewicht je Seltenheit (Glutstufen, js/glut.js)
export function packeBeutel({ pool, legendaer = [], skins = { alle: [], eigene: [] }, gewicht = GEWICHT }, rng = Math.random) {
  const listen = {
    gewoehnlich: mische(pool.filter((d) => d.seltenheit === 'gewoehnlich'), rng), selten: mische(pool.filter((d) => d.seltenheit === 'selten'), rng),
    episch: mische(pool.filter((d) => d.seltenheit === 'episch'), rng), legendaer: mische(legendaer, rng),
  };
  const inhalt = [];
  for (let platz = 0; platz < BEUTEL.auswahl; platz++) {
    const frei = Object.entries(gewicht).filter(([k]) => (k === 'skin' ? skins.alle.length && !inhalt.some((x) => x.skin) : listen[k].length));
    if (!frei.length) break;
    let r = rng() * frei.reduce((s, [, w]) => s + w, 0), art = frei[0][0];
    for (const [k, w] of frei) { if (r < w) { art = k; break; } r -= w; }
    if (art === 'skin') inhalt.push({ skin: mische(skins.eigene.length && rng() < 0.5 ? skins.eigene : skins.alle, rng)[0].id });
    else inhalt.push({ id: listen[art].shift().id });
  }
  return inhalt;
}

// Seltenheit eines Platzes im Beutel (für das Leuchten der verdeckten Karte)
export const seltenheitVon = (x, defs) => (x.skin ? 'skin' : defs[x.id]?.seltenheit || 'selten');

// Ein Beutel als Fund in den begehbaren Welten (js/minispiel.js): die Aufgabe des Ortes ist geschafft.
// Wartet schon ein Beutel, kommt der neue danach (extra). Die Runen an der Schnur bleiben, wie sie sind.
export function schenkeBeutel(run) {
  if (!run || run.tutorial) return;
  const b = (run.beutel ||= { an: 0, offen: 0 });
  if (b.bereit) b.extra = (b.extra || 0) + 1;
  else { b.bereit = true; b.geschenkt = b.an; b.an = BEUTEL.runen; }
}

// Nach dem Öffnen: Runen wieder aus, der nächste Beutel kann beginnen. Ein geschenkter Beutel nimmt die Runen nicht weg.
export function beutelGeleert(run) {
  const b = run.beutel;
  b.an = b.geschenkt ?? 0; b.bereit = false; b.offen = (b.offen || 0) + 1;
  delete b.inhalt; delete b.gemeldet; delete b.geschenkt;
  if (b.extra) { b.extra--; if (!b.extra) delete b.extra; schenkeBeutel(run); }
}
