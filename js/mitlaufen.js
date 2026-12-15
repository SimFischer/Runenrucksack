// Das gewählte Begleiter-Tier läuft oder fliegt im Minispiel hinter der Figur her. Nur Schmuck: Es stößt nirgends an,
// und Orks beachten es nicht. Es folgt genau der Spur der Figur, darum bleibt es nie an einem Haus hängen.
// feld: Größe eines Bogenfelds in Welt-Einheiten, abstand: so weit bleibt es auf der Spur zurück, flug: Höhe über dem Boden
export const TIERE = {
  igel: { feld: 84, abstand: 78 },
  fuchs: { feld: 112, abstand: 100 },
  pony: { feld: 150, abstand: 118 },
  eule: { feld: 128, abstand: 96, flug: 62 },
  rabe: { feld: 122, abstand: 96, flug: 66 },
  falke: { feld: 136, abstand: 100, flug: 74 },
};
const SEITE = 58; // Läuft die Figur nach oben oder unten, geht das Tier seitlich versetzt – sonst verdeckt sie es
const BODEN = 0.935; // Standlinie im Bogenfeld

// frei(x, y): Ist dort Platz für das Tier?
export function erstelleTier(id, figur, frei = () => true) {
  const art = TIERE[id];
  if (!art) return null;
  let spur, gesamt, stand; // spur: Punkte { x, y, s } mit dem Weg s; stand: wie weit das Tier auf der Spur ist
  const T = { id, x: 0, y: 0, schaut: 'unten', laeuft: false, schritt: 0, seite: 0, zeit: 0 };
  const setze = () => {
    const [dx, dy] = [[-art.abstand, 0], [art.abstand, 0], [0, art.abstand], [0, -art.abstand]].find(([a, b]) => frei(figur.x + a, figur.y + b) && frei(figur.x + a / 2, figur.y + b / 2)) || [0, 0];
    gesamt = Math.hypot(dx, dy); stand = 0;
    spur = [{ x: figur.x + dx, y: figur.y + dy, s: 0 }, { x: figur.x, y: figur.y, s: gesamt }];
    Object.assign(T, { x: spur[0].x, y: spur[0].y, seite: 0, laeuft: false, schaut: dx > 0 ? 'links' : dx < 0 ? 'rechts' : dy > 0 ? 'oben' : 'unten' });
  };
  const bei = (s) => {
    let i = 1;
    while (i < spur.length - 1 && spur[i].s < s) i++;
    const a = spur[i - 1], b = spur[i], t = b.s > a.s ? Math.max(0, Math.min(1, (s - a.s) / (b.s - a.s))) : 1;
    return [a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t];
  };
  T.setze = setze;
  T.weiter = (dt, tempo = 330) => {
    T.zeit += dt;
    const letzter = spur[spur.length - 1], weg = Math.hypot(figur.x - letzter.x, figur.y - letzter.y);
    if (weg > 120) { setze(); return; } // die Figur wurde versetzt (z. B. nach einem Kampf)
    if (weg > 3) { gesamt += weg; spur.push({ x: figur.x, y: figur.y, s: gesamt }); }
    // sanft anlaufen und ausrollen: je größer der Rückstand, desto schneller
    const rest = gesamt - stand - art.abstand;
    const v = tempo * Math.max(0, Math.min(1.25, rest / 45));
    T.laeuft = v > 25;
    if (T.laeuft) {
      stand += Math.min(rest, v * dt);
      T.schritt += v * dt;
      const [ax, ay] = bei(stand), [bx, by] = bei(stand + 24), dx = bx - ax, dy = by - ay;
      if (Math.hypot(dx, dy) > 4) {
        const quer = T.schaut === 'links' || T.schaut === 'rechts'; // erst bei deutlich anderer Richtung umdrehen
        T.schaut = Math.abs(dx) * (quer ? 1.25 : 0.8) > Math.abs(dy) ? (dx > 0 ? 'rechts' : 'links') : dy > 0 ? 'unten' : 'oben';
      }
    }
    while (spur.length > 2 && spur[1].s < stand) spur.shift();
    const [x, y] = bei(stand);
    const ziel = T.schaut === 'links' || T.schaut === 'rechts' ? 0 : frei(x + SEITE, y) ? SEITE : frei(x - SEITE, y) ? -SEITE : 0;
    T.seite += (ziel - T.seite) * Math.min(1, dt * 5);
    T.x = x + T.seite; T.y = y;
  };
  // Flieger schlagen immer mit den Flügeln und schweben auf und ab, Läufer bewegen sich nur beim Gehen
  T.male = (g, bogen) => {
    if (!bogen) return;
    const fw = bogen.width / 3, fh = bogen.height / 4, f = art.feld;
    const reihe = { unten: 0, links: 1, rechts: 2, oben: 3 }[T.schaut];
    const bild = art.flug ? Math.floor(T.zeit * (T.laeuft ? 9 : 6)) : T.laeuft ? Math.floor(T.schritt / (f * 0.24)) : -1;
    const spalte = bild < 0 ? 0 : [1, 0, 2, 0][bild % 4];
    const hoch = art.flug ? art.flug + Math.sin(T.zeit * 2.6) * 7 : 0;
    g.fillStyle = `rgba(0,0,0,${art.flug ? 0.2 : 0.28})`;
    g.beginPath(); g.ellipse(T.x, T.y + 2, f * (art.flug ? 0.2 : 0.3), f * 0.08, 0, 0, Math.PI * 2); g.fill();
    g.drawImage(bogen, spalte * fw, reihe * fh, fw, fh, T.x - f / 2, T.y - hoch - f * BODEN, f, f);
  };
  setze();
  return T;
}
