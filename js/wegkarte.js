// Die Reisekarte mit Wegen: zeigt alle Halte des Laufs und lässt am Morgen den nächsten auswählen (Regeln: js/wege.js).
import { vollbildSymbolKnopf } from './vollbild.js';
import { G, region, tagHeute, tageGesamt } from './state.js';
import { tagImKapitel } from './kapitel.js';
import { runenTage } from './logic.js';
import { HALTE, PLAETZE, KARTE, wahlAn, erreichbar, geheWeg } from './wege.js';
import { haltBild, ortBild } from './halte.js';
import { themaAn } from './aufgaben/wahl.js';
import { einstellungen } from './aufgaben/spiel.js';
import { bild } from './symbole.js';

// Lage in px des gemalten Bilds; die Wege selbst sind gemalt, das Spiel hebt nur den gegangenen und die heutigen hervor
const ort = (tag, bahn) => PLAETZE[tag][PLAETZE[tag].length > 1 ? bahn : 0];
const pro = ([x, y]) => `left:${(x / KARTE[0]) * 100}%;top:${(y / KARTE[1]) * 100}%`;
const linie = ([x1, y1], [x2, y2]) => { const d = (x2 - x1) * 0.28; return `M${x1} ${y1} C${x1 + d} ${y1} ${x2 - d} ${y2} ${x2} ${y2}`; };
const RUNEN_PLATZ = { 5: [862, 690], 8: [1478, 430], 13: [640, 755] };
const NAMEN = [[330, 70], [1330, 52]];
// Kapitel 2 (assets/ui/reisekarte-duramar.webp), in %
export const orteHier = () => [{ name: region().name, x: 50, y: 5 }];

// Leben auf der Karte: Fluss, Rauch, Laternen, Nebel, Vögel, Gewitter und Glut (nur Deckkraft und Verschiebung, schont das iPad)
const leben = () => {
  const licht = (x, y, b, cls = '') => `<i class="kl-licht ${cls}" style="${pro([x, y])};width:${b / 19.2}%"></i>`;
  const rauch = (x, y) => [0, 1, 2].map((k) => `<i class="kl-rauch" style="${pro([x, y])};animation-delay:${-k * 1.6}s"></i>`).join('');
  const vogel = (y, s) => `<svg class="kl-vogel" viewBox="0 0 40 16" style="top:${y}%;animation-delay:${s}s"><path d="M2 10Q11 0 20 9Q29 0 38 10"/></svg>`;
  return `<div class="kl">
    <svg class="kl-fluss" viewBox="0 0 1920 1080" preserveAspectRatio="none"><path d="M912 20C960 110 968 140 942 200S905 300 908 370S962 440 956 500"/><path d="M890 40C940 130 940 170 918 230S885 320 892 380S935 450 935 495"/><path d="M962 645C1010 720 985 760 945 820S905 900 925 960S955 1020 940 1062"/><path d="M985 660C1025 730 1000 780 960 830S925 910 945 970S970 1020 962 1062"/></svg>
    ${rauch(165, 715)}${rauch(412, 885)}
    ${licht(518, 438, 120)}${licht(786, 478, 120, 'b')}${licht(641, 665, 120, 'c')}${licht(763, 712, 120, 'b')}${licht(500, 200, 190, 'c')}
    ${licht(1772, 75, 150, 'rot')}${licht(1790, 965, 420, 'glut')}${licht(1640, 1030, 260, 'glut b')}
    <i class="kl-nebel"></i><i class="kl-nebel b"></i><i class="kl-blitz"></i>${vogel(13, 0)}${vogel(17, 1.2)}${vogel(9, 14)}
  </div>`;
};

// Im Berg: Fackeln, Essen und die Glut beim Drachenwurm
// Esse, Fackeln am Tor, Kristalle, Grubenlampe, Goldschatz und die Augen des Drachenwurms
const glut = () => `<div class="kl">${[[510, 180, 210, 'glut'], [33, 442, 80], [143, 436, 80, 'b'], [1145, 130, 360, 'blau'], [110, 830, 150, 'blau b'], [1795, 1025, 150, 'blau c'], [1424, 258, 120, 'blau b'], [1628, 978, 100, 'c'], [1690, 262, 250, 'glut b'], [1703, 157, 70, 'c']].map(([x, y, b, c = '']) => `<i class="kl-licht ${c}" style="${pro([x, y])};width:${b / 19.2}%"></i>`).join('')}</div>`;

// opts: { avatar (HTML), runen: Minispiel an?, waehlen: true → Wahl für heute, dann weiter(); sonst nur ansehen }
export function zeigeWegkarte(weiter, opts = {}) {
  // Kapitel 1 hat eine Karte für beide Gebiete, in Kapitel 2 hat jedes Gebiet seine eigene
  const zwei = G.run.kapitel === 2, hier2 = region(), berg = hier2.id === 'duramar';
  const [tag1, letzter] = zwei ? hier2.tage : [1, G.REGIONS.at(-1).tage[1]];
  const run = G.run, w = run.wege, tag = run.day, einst = einstellungen();
  const artVon = (n) => (n.art === 'brief' && !themaAn(einst, 'lesen') ? 'begegnung' : n.art); // Leseverständnis aus: kein Brief
  const wahl = opts.waehlen ? wahlAn(w, tag) : [], offen = erreichbar(w, opts.waehlen ? tag : tag + 1);
  const stand = opts.waehlen ? tag - 1 : tag; // bis hierher ist man gekommen
  const bahnAm = (t) => (w.plan[t] ? w.gegangen[t] : 1);
  let gewaehlt = wahl.length === 1 ? wahl[0] : null;

  // Zustand eines Halts: war (besucht), wahl (heute), kommt (noch erreichbar), fern (vorbei oder nicht mehr erreichbar)
  const ebene = (t) => w.plan[t] || [{ bahn: 1, art: t === tag1 ? 'start' : 'anfuehrer', zu: (w.plan[t + 1] || []).map((n) => n.bahn) }];
  const zustand = (t, n) => (t <= stand ? (bahnAm(t) === n.bahn ? 'war' : 'fern') : wahl.includes(n) ? 'wahl' : !w.plan[t] || offen.has(`${t}-${n.bahn}`) ? 'kommt' : 'fern');

  const bahnen = [], knoten = [];
  for (let t = tag1; t <= letzter; t++) {
    const boss = t > tag1 && !w.plan[t];
    for (const n of ebene(t)) {
      const von = zustand(t, n), hier = ort(t, n.bahn);
      if (t < letzter) for (const z of n.zu) {
        const nach = zustand(t + 1, ebene(t + 1).find((m) => m.bahn === z));
        const cls = von === 'fern' || nach === 'fern' ? 'fern' : nach === 'war' ? 'war' : nach === 'wahl' ? 'heute' : 'kommt';
        if (cls === 'war' || cls === 'heute') bahnen.push([cls, `<path class="${cls}" d="${linie(hier, ort(t + 1, z))}"/>`]);
      }
      const cls = `weg-halt ${von}${boss ? ' boss' : ''}${n.art === 'elite' ? ' elite' : ''}`, lage = `style="${pro(hier)}"`;
      const inhalt = `<i>${t === tag1 ? `<b>${tagImKapitel(tag1)}</b>` : haltBild(artVon(n))}</i><small>${t === tag1 ? 'Start' : boss ? 'Anführer' : HALTE[artVon(n)].name}</small>`;
      knoten.push(von === 'wahl' ? `<button class="${cls}" ${lage} data-bahn="${n.bahn}">${inhalt}</button>` : `<span class="${cls}" ${lage}>${inhalt}</span>`);
    }
  }
  const runen = !opts.runen ? '' : runenTage(G.run).filter((t) => t > tag1 && t <= letzter).map((t) => `<span class="reise-rune weg-rune ${t <= stand ? 'war' : ''}" style="${pro(RUNEN_PLATZ[t] || RUNEN_PLATZ[8])}"><img src="${bild('wege', 'runenstein')}" alt=""></span>`).join('');

  const el = document.createElement('div');
  el.className = `reise wegkarte${berg ? ' berg' : ''}`;
  el.innerHTML = `
    <div class="reise-karte">
      <img class="reise-bild" src="assets/ui/${zwei ? `reisekarte-${hier2.id}` : 'reisekarte-wege'}.webp" alt="">
      ${berg ? glut() : zwei ? '' : `<i class="kl-dunkel${stand >= 5 ? ' hell' : ''}"></i>${leben()}`}
      <svg class="weg-linien" viewBox="0 0 1920 1080" preserveAspectRatio="none">${bahnen.map((b) => b[1]).join('')}</svg>
      ${zwei ? orteHier().map((o) => `<span class="reise-ort" style="left:${o.x}%;top:${o.y}%">${o.name}</span>`).join('') : G.REGIONS.map((g, i) => `<span class="reise-ort" style="${pro(NAMEN[i])}">${g.name}</span>`).join('')}
      ${runen}${knoten.join('')}
      <span class="reise-figur weg-figur">${opts.avatar || ''}</span>
    </div>
    <div class="reise-unten"><img class="weg-bild" src="${bild('halte', 'wegweiser')}" alt=""><p></p>${vollbildSymbolKnopf()}<button class="btn primary" data-act="weiter"></button></div>`;
  document.body.append(el);
  const figur = el.querySelector('.weg-figur'), text = el.querySelector('.reise-unten p'), knopf = el.querySelector('[data-act]');
  const stelle = ([x, y]) => { figur.style.left = `${(x / KARTE[0]) * 100}%`; figur.style.top = `${(y / KARTE[1]) * 100}%`; };
  // Die Figur geht den gemalten Weg entlang
  const gehe = (von, nach, ms) => {
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', linie(von, nach));
    const lang = p.getTotalLength(), start = performance.now();
    const schritt = (jetzt) => {
      const f = Math.min(1, (jetzt - start) / ms), q = p.getPointAtLength(lang * (f < 0.5 ? 2 * f * f : 1 - 2 * (1 - f) ** 2));
      stelle([q.x, q.y]);
      if (f < 1 && el.isConnected) requestAnimationFrame(schritt);
    };
    requestAnimationFrame(schritt);
  };
  stelle(ort(stand, bahnAm(stand) ?? 1));
  const zu = () => { el.classList.add('weg'); setTimeout(() => el.remove(), 350); weiter(); };
  const zeichne = () => {
    el.querySelectorAll('[data-bahn]').forEach((b) => b.classList.toggle('an', gewaehlt?.bahn === +b.dataset.bahn));
    const art = gewaehlt && artVon(gewaehlt), h = art && HALTE[art];
    el.querySelector('.weg-bild').src = !h ? bild('halte', 'wegweiser') : ['begegnung', 'brief'].includes(art) ? bild('wege', art) : ortBild(art);
    text.innerHTML = !opts.waehlen ? `<b>Tag ${tagHeute(tag)} von ${tageGesamt()}</b> · ${region().name}`
      : h ? `<b>${h.name}:</b> ${h.text}<span class="reise-hinweis">${h.lohn}</span>`
        : `<b>Tag ${tagHeute(tag)}: Wohin gehst du?</b><span class="reise-hinweis">Tippe einen leuchtenden Halt an.</span>`;
    knopf.textContent = opts.waehlen ? 'Dorthin gehen' : 'Schließen';
    knopf.disabled = !!opts.waehlen && !gewaehlt;
  };
  el.querySelectorAll('[data-bahn]').forEach((b) => { b.onclick = () => { gewaehlt = wahl.find((n) => n.bahn === +b.dataset.bahn); zeichne(); }; });
  knopf.onclick = () => {
    if (!opts.waehlen) { zu(); return; }
    knopf.disabled = true;
    el.querySelectorAll('[data-bahn]').forEach((b) => { b.disabled = true; });
    const halt = geheWeg(run, gewaehlt.bahn);
    figur.classList.add('laeuft');
    gehe(ort(stand, bahnAm(stand) ?? 1), ort(tag, halt.bahn), G.ohneUebergang ? 40 : 1500);
    setTimeout(zu, G.ohneUebergang ? 60 : 1800);
  };
  zeichne();
}
