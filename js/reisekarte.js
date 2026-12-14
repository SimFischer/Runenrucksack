// Reisekarte: der gemalte Weg von Kleinwurzel bis vor den Dunkelturm. Jeden Morgen wandert die Heldenfigur
// ein Stück weiter; über das Kartensymbol oben lässt sie sich jederzeit ansehen.
import { G, region, figurBild } from './state.js';
import { CFG } from './logic.js';
import { sym, bild } from './symbole.js';

// Wegpunkte auf assets/ui/reisekarte.webp in % (x, y) – Tag 1 bis 10, ausgemessen am gemalten Pfad.
// Tag 5 liegt an der Zwergenmine (erster Anführer), Tag 10 am Fuß des Dunkelturms (zweiter Anführer).
const WEG = [[20, 93], [26, 86], [22, 72], [28, 52], [24, 38], [43, 61], [56, 61], [67, 47], [79, 38], [86, 24]];
const ORTE = [
  { name: 'Kleinwurzel', x: 35, y: 91 },
  { name: 'Hrossmark', x: 58, y: 25 },
];

const punkt = (tag) => WEG[Math.max(0, Math.min(WEG.length, tag) - 1)];

// Karten-Avatar des Helden: eigenes Bild, sobald es eins gibt (assets/ui/avatar/<id>.webp), sonst die Figur im Medaillon
const avatar = (held) => {
  if (G.BILDER.ui?.avatar?.[held?.id]) return `<img class="reise-avatar" src="${bild('avatar', held.id)}" alt="">`;
  const f = held && figurBild(held.id);
  return `<span class="reise-medaillon">${f ? `<img src="${f}" alt="">` : sym('stern')}</span>`;
};

// opts: { held, wandern: true → läuft vom Vortag her; auto: ms bis es von selbst weitergeht (0 = Knopf) }
export function zeigeReisekarte(weiter, opts = {}) {
  if (G.ohneUebergang && opts.auto) { weiter(); return; }
  const run = G.run, tag = Math.min(run.day, WEG.length);
  const gebiete = G.REGIONS || [];
  const bosse = gebiete.map((g) => ({ tag: g.tage[1], name: G.ENEMIES.find((e) => e.id === g.boss)?.name }));
  const marken = WEG.map(([x, y], i) => {
    const t = i + 1, boss = bosse.find((b) => b.tag === t);
    const art = t < tag ? 'war' : t === tag ? 'heute' : 'kommt';
    return `<span class="reise-marke ${art}${boss ? ' boss' : ''}" style="left:${x}%;top:${y}%">${boss ? sym('kampf') : `<b>${t}</b>`}</span>`;
  }).join('');
  const von = opts.wandern && tag > 1 ? punkt(tag - 1) : punkt(tag), nach = punkt(tag);
  const el = document.createElement('div');
  el.className = 'reise';
  el.innerHTML = `
    <div class="reise-karte">
      <img class="reise-bild" src="assets/ui/reisekarte.webp" alt="">
      ${ORTE.map((o) => `<span class="reise-ort" style="left:${o.x}%;top:${o.y}%">${o.name}</span>`).join('')}
      ${marken}
      <span class="reise-figur" style="left:${von[0]}%;top:${von[1]}%">${avatar(opts.held)}</span>
    </div>
    <div class="reise-unten">
      <p><b>Tag ${run.day} von ${CFG.lastDay}</b> · ${region().name}${bosse.find((b) => b.tag === run.day) ? ` · Heute Nacht: ${bosse.find((b) => b.tag === run.day).name}!` : ''}</p>
      <button class="btn primary" data-act="weiter">${opts.auto ? 'Weiter' : 'Schließen'}</button>
    </div>`;
  document.body.appendChild(el);
  // Die Figur läuft zum heutigen Punkt (kurz hüpfend, wie Schritte)
  const figur = el.querySelector('.reise-figur');
  if (von !== nach) {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      figur.classList.add('laeuft');
      figur.style.left = `${nach[0]}%`;
      figur.style.top = `${nach[1]}%`;
      setTimeout(() => figur.classList.remove('laeuft'), 1500);
    }));
  }
  let fertig = false, uhr = 0;
  const ende = () => {
    if (fertig) return;
    fertig = true;
    clearTimeout(uhr);
    el.classList.add('weg');
    setTimeout(() => el.remove(), 350);
    weiter();
  };
  el.querySelector('[data-act="weiter"]').addEventListener('click', ende);
  if (opts.auto) {
    el.addEventListener('pointerdown', (e) => { if (!e.target.closest('button')) ende(); });
    uhr = setTimeout(ende, opts.auto);
  }
}
