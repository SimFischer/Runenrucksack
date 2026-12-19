// Wiederholung mit Abstand (über Läufe und Tage hinweg): Was ein Kind falsch gemacht hat, kommt nach 1, 3 und 7 Tagen
// gezielt wieder – als neue Aufgabe zum selben Thema. Gleich richtig: nächster Abstand, nach dem letzten ist das Thema sicher.
// Wieder falsch: es geht von vorn los (1 Tag). Je Thema höchstens ein Eintrag. Gespeichert im Profil (nur auf dem Gerät).

export const ABSTAND = [1, 3, 7]; // Tage
export const MAX_EINTRAEGE = 40;

const TAG = 86400000;
// Kalendertag als Zahl (Ortszeit), damit „morgen“ ab Mitternacht gilt
export const tagNr = (jetzt = Date.now()) => { const d = new Date(jetzt); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / TAG); };

const liste = (profil) => (profil.wiederholung ||= []);

// Nach einer Antwort. aufgabe: { thema, stufe, wort }. Gibt den Eintrag zurück (oder null, wenn er erledigt ist).
export function merkeWiederholung(profil, aufgabe, ersterVersuch, jetzt = Date.now()) {
  const l = liste(profil), heute = tagNr(jetzt);
  const e = l.find((x) => x.thema === aufgabe.thema);
  if (!ersterVersuch) {
    // Fehler: (wieder) morgen dran, die niedrigere Stufe gilt
    if (e) Object.assign(e, { box: 0, faellig: heute + ABSTAND[0], stufe: Math.min(e.stufe, aufgabe.stufe), wort: aufgabe.wort });
    else l.push({ thema: aufgabe.thema, stufe: aufgabe.stufe, wort: aufgabe.wort, box: 0, faellig: heute + ABSTAND[0] });
    while (l.length > MAX_EINTRAEGE) l.shift();
    return l.find((x) => x.thema === aufgabe.thema);
  }
  // Gleich richtig: zählt nur, wenn die Wiederholung fällig war (nicht schon am selben Tag)
  if (!e || e.faellig > heute) return e || null;
  e.box++;
  if (e.box >= ABSTAND.length) { profil.wiederholung = l.filter((x) => x !== e); return null; }
  e.faellig = heute + ABSTAND[e.box];
  return e;
}

// Fällige Wiederholung für eines dieser Themen (die am längsten wartende zuerst)
export function faelligeWiederholung(profil, themen, jetzt = Date.now()) {
  const heute = tagNr(jetzt);
  return (profil?.wiederholung || []).filter((e) => e.faellig <= heute && themen.includes(e.thema)).sort((a, b) => a.faellig - b.faellig)[0] || null;
}

export const anzahlFaellig = (profil, jetzt = Date.now()) => (profil?.wiederholung || []).filter((e) => e.faellig <= tagNr(jetzt)).length;
