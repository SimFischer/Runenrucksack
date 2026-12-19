// Reisekarte: der gemalte Weg von Kleinwurzel bis vor den Dunkelturm. Jeden Morgen wandert die Heldenfigur
// ein Stück weiter; über das Kartensymbol oben lässt sie sich jederzeit ansehen.
import { G, region, figurBild, tagHeute, tageGesamt, skinGlanz } from './state.js';
import { runenTage, KAPITEL_TAGE } from './logic.js';
import { runenStufe } from './runen.js';
import { einstellungen } from './aufgaben/spiel.js';
import { themaAn } from './aufgaben/wahl.js';
import { sym, bild } from './symbole.js';
import { PLAETZE, KARTE } from './wege.js';
import { zeigeWegkarte, orteHier } from './wegkarte.js';

// Wegpunkte auf assets/ui/reisekarte.webp in % (x, y) – Tag 1 bis 10, ausgemessen am gemalten Pfad.
// Tag 5 liegt an der Zwergenmine (erster Anführer), Tag 10 am Fuß des Dunkelturms (zweiter Anführer).
const WEG1 = [[20, 93], [26, 86], [22, 72], [28, 52], [24, 38], [43, 61], [56, 61], [67, 47], [79, 38], [86, 24]];
// Kapitel 2: die mittleren Plätze der Wegekarte (js/wege.js)
const prozent = ([x, y]) => [(x / KARTE[0]) * 100, (y / KARTE[1]) * 100];
const WEG2 = [11, 12, 13, 14, 15, 16, 17, 18, 19, 20].map((t) => prozent(PLAETZE[t].at(PLAETZE[t].length > 1 ? 1 : 0)));
const WEG = [...WEG1, ...WEG2];
const ORTE1 = [
  { name: 'Kleinwurzel', x: 35, y: 91 },
  { name: 'Hrossmark', x: 58, y: 25 },
];

// Das Minispiel liegt zwischen zwei Tagen auf dem Weg (nach Tag 4 und nach Tag 7)
const RUNEN_ORTE = { 5: [31, 41.5], 8: [65, 54], 13: prozent([745, 730]) };

const punkt = (tag) => WEG[Math.max(0, Math.min(WEG.length, tag) - 1)];

// Karten-Avatar des Helden: eigenes Bild, sobald es eins gibt (assets/ui/avatar/<id>.webp), sonst die Figur im Medaillon
const avatar = (held) => {
  if (G.BILDER.ui?.avatar?.[held?.id]) return `<img class="reise-avatar" src="${bild('avatar', held.id)}" alt="">`;
  const f = held && figurBild(held.id);
  return `<span class="reise-medaillon">${f ? `<img src="${f}" alt="" style="filter:${skinGlanz(held.id) || 'none'}">` : sym('stern')}</span>`;
};

// opts: { held, wandern: true → läuft vom Vortag her; auto: ms bis es von selbst weitergeht (0 = Knopf) }
export function zeigeReisekarte(weiter, opts = {}) {
  if (G.ohneUebergang && opts.auto) { weiter(); return; }
  const run = G.run, tag = Math.min(run.day, WEG.length), zwei = run.kapitel === 2;
  const [von1, bis1] = zwei ? region().tage : [1, KAPITEL_TAGE];
  const imKapitel = (t) => t >= von1 && t <= bis1; // Tage auf dieser Karte
  // Das Minispiel kann ausfallen (Themen ausgeschaltet), dann fehlt auch sein Runenstein
  const mitRunen = !!runenStufe(run.day, (t) => themaAn(einstellungen(), t), () => 1, einstellungen().klassenstufe);
  if (run.wege && !opts.auto) { // mit Wegen: Halte statt Tage
    zeigeWegkarte(weiter, { avatar: avatar(opts.held), runen: mitRunen, waehlen: opts.waehlen });
    return;
  }
  if (run.wege) { weiter(); return; } // am Morgen des Anführers gibt es nichts zu wählen
  const gebiete = G.REGIONS || [];
  const bosse = gebiete.map((g) => ({ tag: g.tage[1], name: G.ENEMIES.find((e) => e.id === g.boss)?.name }));
  const marken = WEG.map(([x, y], i) => {
    if (!imKapitel(i + 1)) return '';
    const t = i + 1, boss = bosse.find((b) => b.tag === t);
    const art = t < tag ? 'war' : t === tag ? 'heute' : 'kommt';
    return `<span class="reise-marke ${art}${boss ? ' boss' : ''}" style="left:${x}%;top:${y}%">${boss ? sym('kampf') : `<b>${tagHeute(t)}</b>`}</span>`;
  }).join('');
  // Besonderes auf dem Weg: ein leuchtender Runenstein
  const runen = !mitRunen ? '' : runenTage(G.run).filter(imKapitel).map((t) => `<span class="reise-rune ${t < tag ? 'war' : t === tag ? 'heute' : 'kommt'}" style="left:${RUNEN_ORTE[t][0]}%;top:${RUNEN_ORTE[t][1]}%"><img src="${bild('satzschmiede', 'wochenrune')}" alt=""></span>`).join('');
  const naechste = mitRunen && runenTage(G.run).find((t) => t >= tag && imKapitel(t));
  const hinweis = !naechste ? '' : naechste === tag ? 'Unterwegs findest du verstreute Runen!' : `Nach Tag ${tagHeute(naechste) - 1} wartet etwas Besonderes auf dich.`;
  const von = opts.wandern && tag > von1 ? punkt(tag - 1) : punkt(tag), nach = punkt(tag);
  const el = document.createElement('div');
  el.className = 'reise';
  el.innerHTML = `
    <div class="reise-karte">
      <img class="reise-bild" src="assets/ui/${zwei ? `reisekarte-${region().id}` : 'reisekarte'}.webp" alt="">
      ${(zwei ? orteHier() : ORTE1).map((o) => `<span class="reise-ort" style="left:${o.x}%;top:${o.y}%">${o.name}</span>`).join('')}
      ${marken}${runen}
      <span class="reise-figur" style="left:${von[0]}%;top:${von[1]}%">${avatar(opts.held)}</span>
    </div>
    <div class="reise-unten">
      <p><b>Tag ${tagHeute()} von ${tageGesamt()}</b> · ${region().name}${bosse.find((b) => b.tag === run.day) ? ` · Heute Nacht: ${bosse.find((b) => b.tag === run.day).name}!` : ''}${hinweis ? `<span class="reise-hinweis">${hinweis}</span>` : ''}</p>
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
