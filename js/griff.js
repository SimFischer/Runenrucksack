// Greifen mit dem Finger: Es muss nicht genau die Karte sein. Im Laden gilt das ganze Fach (auch das Preisschild),
// sonst der nächste Gegenstand bis RAND Pixel neben dem Finger. Knöpfe und Reservierungs-Schlösser behalten Vorrang.
const RAND = 28;
export function griffZiel(e) {
  const t = e.target;
  if (!t?.closest) return null;
  const genau = t.closest('.item[data-src]');
  if (genau) return genau;
  if (t.closest('button, a, input, .info-panel') || !t.closest('.board')) return null;
  const fach = t.closest('.slot')?.querySelector('.item[data-src]');
  if (fach) return fach;
  let best = null, nah = RAND;
  for (const el of document.querySelectorAll('.board .item[data-src]')) {
    const r = el.getBoundingClientRect();
    const d = Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom));
    if (d < nah) { nah = d; best = el; }
  }
  return best;
}
