// Zufall und Wortwahl für die Aufgaben (themen.js, klasse7.js, oberstufe.js)
export const zufall = (liste, rng) => liste[Math.floor(rng() * liste.length)];
export function mische(liste, rng) {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export const nimm = (liste, n, rng) => mische(liste, rng).slice(0, n);

// Ein Wort wählen: nicht schon benutzt, bevorzugt aus den Wortfeldern des Gebiets.
export function waehle(liste, schluessel, ctx) {
  const frei = liste.filter((x) => !ctx.benutzt?.has(schluessel(x)));
  const basis = frei.length ? frei : liste;
  const imFeld = ctx.felder?.length ? basis.filter((x) => ctx.felder.includes(x.wortfeld)) : [];
  if (imFeld.length && ctx.rng() < 0.6) return zufall(imFeld, ctx.rng);
  return zufall(basis, ctx.rng);
}

// Richtige Antwort und höchstens n - 1 falsche, gemischt und ohne Doppelte
export const optionen = (richtig, falsch, rng, n = 4) => mische([richtig, ...nimm([...new Set(falsch)].filter((f) => f !== richtig), n - 1, rng)], rng);
