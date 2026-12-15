// Die Reisekarte mit Wegen: zeigt alle Halte des Laufs und lässt am Morgen den nächsten auswählen (Regeln: js/wege.js).
import { G, region } from './state.js';
import { CFG, RUNEN_MORGEN } from './logic.js';
import { HALTE, ABSCHNITTE, wahlAn, erreichbar, geheWeg } from './wege.js';
import { haltBild, ortBild } from './halte.js';
import { themaAn } from './aufgaben/wahl.js';
import { einstellungen } from './aufgaben/spiel.js';
import { bild } from './symbole.js';

// Lage in % der Karte. Ein kleiner fester Versatz lässt die Wege natürlich aussehen.
const spalte = (tag) => 6 + (tag - 1) * 9.75;
const VERSATZ = [0, 3, -3, 2, -2, 3, 0, -3, 2];
const ort = (tag, bahn) => [spalte(tag), [24, 51, 78][bahn] + ([1, 5, 10].includes(tag) ? 0 : VERSATZ[(tag * 2 + bahn * 5) % 9])];
const linie = ([x1, y1], [x2, y2]) => `M${x1} ${y1} C${x1 + 4} ${y1} ${x2 - 4} ${y2} ${x2} ${y2}`; // leicht geschwungen

// opts: { avatar (HTML), runen: Minispiel an?, waehlen: true → Wahl für heute, dann weiter(); sonst nur ansehen }
export function zeigeWegkarte(weiter, opts = {}) {
  const run = G.run, w = run.wege, tag = run.day, einst = einstellungen();
  const artVon = (n) => (n.art === 'brief' && !themaAn(einst, 'lesen') ? 'begegnung' : n.art); // Leseverständnis aus: kein Brief
  const wahl = opts.waehlen ? wahlAn(w, tag) : [], offen = erreichbar(w, opts.waehlen ? tag : tag + 1);
  const stand = opts.waehlen ? tag - 1 : tag; // bis hierher ist man gekommen
  const bahnAm = (t) => (w.plan[t] ? w.gegangen[t] : 1);
  let gewaehlt = wahl.length === 1 ? wahl[0] : null;

  // Zustand eines Halts: war (besucht), wahl (heute), kommt (noch erreichbar), fern (vorbei oder nicht mehr erreichbar)
  const ebene = (t) => w.plan[t] || [{ bahn: 1, art: t === 1 ? 'start' : 'anfuehrer', zu: (w.plan[t + 1] || []).map((n) => n.bahn) }];
  const zustand = (t, n) => (t <= stand ? (bahnAm(t) === n.bahn ? 'war' : 'fern') : wahl.includes(n) ? 'wahl' : !w.plan[t] || offen.has(`${t}-${n.bahn}`) ? 'kommt' : 'fern');

  const bahnen = [], knoten = [];
  for (let t = 1; t <= CFG.lastDay; t++) {
    const boss = t > 1 && !w.plan[t];
    for (const n of ebene(t)) {
      const von = zustand(t, n), [x, y] = ort(t, n.bahn);
      if (t < CFG.lastDay) for (const z of n.zu) {
        const nach = zustand(t + 1, ebene(t + 1).find((m) => m.bahn === z));
        const cls = von === 'fern' || nach === 'fern' ? 'fern' : nach === 'war' ? 'war' : nach === 'wahl' ? 'heute' : 'kommt';
        bahnen.push([cls, `<path class="${cls}" d="${linie([x, y], ort(t + 1, z))}"/>`]);
      }
      const cls = `weg-halt ${von}${boss ? ' boss' : ''}${n.art === 'elite' ? ' elite' : ''}`, lage = `style="left:${x}%;top:${y}%"`;
      const inhalt = `<i>${t === 1 ? '<b>1</b>' : haltBild(artVon(n))}</i><small>${t === 1 ? 'Start' : boss ? 'Anführer' : HALTE[artVon(n)].name}</small>`;
      knoten.push(von === 'wahl' ? `<button class="${cls}" ${lage} data-bahn="${n.bahn}">${inhalt}</button>` : `<span class="${cls}" ${lage}>${inhalt}</span>`);
    }
  }
  bahnen.sort((a, b) => (b[0] === 'fern') - (a[0] === 'fern')); // blasse Wege zuunterst
  const runen = !opts.runen ? '' : RUNEN_MORGEN.map((t) => `<span class="reise-rune weg-rune ${t <= stand ? 'war' : ''}" style="left:${spalte(t) - 4.9}%;top:91%"><img src="${bild('wege', 'runenstein')}" alt=""></span>`).join('');

  const el = document.createElement('div');
  el.className = 'reise wegkarte';
  el.innerHTML = `
    <div class="reise-karte">
      <img class="reise-bild" src="assets/ui/reisekarte-wege.webp" alt="">
      <svg class="weg-linien" viewBox="0 0 100 100" preserveAspectRatio="none">${bahnen.map((b) => b[1]).join('')}</svg>
      ${G.REGIONS.map((g, i) => `<span class="reise-ort" style="left:${(spalte(ABSCHNITTE[i][0]) + spalte(ABSCHNITTE[i].at(-1))) / 2}%;top:7%">${g.name}</span>`).join('')}
      ${runen}${knoten.join('')}
      <span class="reise-figur weg-figur">${opts.avatar || ''}</span>
    </div>
    <div class="reise-unten"><img class="weg-bild" src="${bild('halte', 'wegweiser')}" alt=""><p></p><button class="btn primary" data-act="weiter"></button></div>`;
  document.body.append(el);
  const figur = el.querySelector('.weg-figur'), text = el.querySelector('.reise-unten p'), knopf = el.querySelector('[data-act]');
  const stelle = ([x, y]) => { figur.style.left = `${x}%`; figur.style.top = `${y}%`; };
  stelle(ort(stand, bahnAm(stand) ?? 1));
  const zu = () => { el.classList.add('weg'); setTimeout(() => el.remove(), 350); weiter(); };
  const zeichne = () => {
    el.querySelectorAll('[data-bahn]').forEach((b) => b.classList.toggle('an', gewaehlt?.bahn === +b.dataset.bahn));
    const art = gewaehlt && artVon(gewaehlt), h = art && HALTE[art];
    el.querySelector('.weg-bild').src = !h ? bild('halte', 'wegweiser') : ['begegnung', 'brief'].includes(art) ? bild('wege', art) : ortBild(art);
    text.innerHTML = !opts.waehlen ? `<b>Tag ${tag} von ${CFG.lastDay}</b> · ${region().name}`
      : h ? `<b>${h.name}:</b> ${h.text}<span class="reise-hinweis">${h.lohn}</span>`
        : `<b>Tag ${tag}: Wohin gehst du?</b><span class="reise-hinweis">Tippe einen leuchtenden Halt an.</span>`;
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
    stelle(ort(tag, halt.bahn));
    setTimeout(zu, G.ohneUebergang ? 50 : 1300);
  };
  zeichne();
}
