// Der Runenbeutel auf dem Bildschirm (Regeln: js/runenbeutel.js, Skins: js/skins.js).
// Oben in der Leiste hängt der Beutel mit seinen fünf Runen. Sind alle an, öffnet er sich nach dem nächsten Schritt der Reise
// (oder sofort per Antippen): Knoten aufziehen, drei verdeckte Karten leuchten in ihrer Seltenheit, umdrehen, eine behalten.
// Bilder (wenn gemalt): assets/ui/halte/runenbeutel-zu.webp und runenbeutel-auf.webp, sonst ein gezeichneter Beutel.
import { G, save, saveProfil, skinGlanz } from './state.js';
import { laufRng, shopPool } from './logic.js';
import { BEUTEL, packeBeutel, seltenheitVon, beutelGeleert, GEWICHT } from './runenbeutel.js';
import { glutGewicht, glutVon } from './glut.js';
import { SKIN, moeglicheSkins, skinGefunden, skinsVollstaendig } from './skins.js';
import { gewinn } from './encounters.js';
import { werte, SELTEN } from './halte.js';
const NAME = { gewoehnlich: 'gewöhnlich', ...SELTEN };
import { openModal, closeModal, fullName, iconHtml, bump, toast } from './ui.js';
import { sym, bild, FENWICK } from './symbole.js';
import { zeigeBeutelErklaerung, sollBeutelErklaeren, zeigeSkinErklaerung } from './beutel-erklaerung.js';

const PAUSE = (ms) => new Promise((r) => setTimeout(r, ms));
const ruhig = () => matchMedia('(prefers-reduced-motion: reduce)').matches || G.ohneUebergang;
const gemalt = (id) => !!G.BILDER.ui?.halte?.[id];

// Gezeichneter Beutel (Platzhalter, bis Bilder da sind): Leder, Schnur mit fünf Runensteinen
const RUNE_PFAD = ['M0 -6 L0 6 M0 -6 L5 -1', 'M-4 -6 L-4 6 M-4 -6 L4 0 L-4 6', 'M0 -6 L0 6 M-5 -2 L5 2', 'M-4 6 L0 -6 L4 6', 'M-4 -6 L4 6 M4 -6 L-4 6'];
export function beutelSvg(an = BEUTEL.runen, cls = '') {
  const steine = RUNE_PFAD.map((p, i) => {
    const x = 26 + i * 12, leuchtet = i < an;
    return `<g transform="translate(${x} 34)"><circle r="5.6" class="rb-stein${leuchtet ? ' an' : ''}"/><path d="${p}" transform="scale(.42)" class="rb-zeichen${leuchtet ? ' an' : ''}"/></g>`;
  }).join('');
  return `<svg class="rb-svg ${cls}" viewBox="0 0 100 100" aria-hidden="true">
    <path class="rb-leder" d="M30 30 C16 44 12 70 22 84 C32 96 68 96 78 84 C88 70 84 44 70 30 Z"/>
    <path class="rb-hals" d="M30 30 C36 22 38 12 34 6 C44 10 56 10 66 6 C62 12 64 22 70 30 Z"/>
    <path class="rb-naht" d="M28 50 C40 56 60 56 72 50"/>
    <path class="rb-schnur" d="M22 34 C40 39 60 39 78 34"/>${steine}</svg>`;
}
const beutelBild = (offen) => (gemalt(offen ? 'runenbeutel-auf' : 'runenbeutel-zu')
  ? `<img class="rb-bild" src="${bild('halte', offen ? 'runenbeutel-auf' : 'runenbeutel-zu')}" alt="">` : beutelSvg(BEUTEL.runen, offen ? 'auf' : ''));
// Kleiner Beutel (Leiste, Rückseite der Karten): das gemalte Bild, sonst der gezeichnete
const kleinerBeutel = (an) => (gemalt('runenbeutel-zu') ? `<img class="rb-svg klein rb-klein-bild" src="${bild('halte', 'runenbeutel-zu')}" alt="">` : beutelSvg(an, 'klein'));

// Anzeige oben in der Leiste (main.js, renderTop)
export function beutelLeiste(el, oeffnen) {
  const run = G.run, b = run?.beutel || { an: 0 };
  el.hidden = !run || !!run.tutorial;
  if (el.hidden) return;
  el.classList.toggle('bereit', !!b.bereit);
  el.innerHTML = `${kleinerBeutel(b.an)}<span class="rb-pips">${Array.from({ length: BEUTEL.runen }, (_, i) => `<i class="${i < b.an ? 'an' : ''}"></i>`).join('')}</span>`;
  el.setAttribute('aria-label', `Runenbeutel: ${b.an} von ${BEUTEL.runen} Runen leuchten`);
  // Noch zu: Fenwick erklärt den Beutel (js/beutel-erklaerung.js)
  el.onclick = () => (G.run.beutel?.bereit ? oeffnen() : zeigeBeutelErklaerung());
  // Die erste Rune leuchtet: einmal die Erklärung, sobald gerade kein Fenster und keine Aufgabe offen ist
  if (sollBeutelErklaeren(G.PROFIL, run)) setTimeout(() => {
    if (!sollBeutelErklaeren(G.PROFIL, G.run) || document.getElementById('modal')?.hidden === false || document.querySelector('.af-fenster')) return;
    G.PROFIL.beutelErklaert = true; saveProfil(); zeigeBeutelErklaerung();
  }, 900);
  if (b.bereit && !b.gemeldet) { b.gemeldet = true; save(); toast('Alle fünf Runen leuchten! Der Knoten am Runenbeutel ist aufgegangen.'); }
}

function inhalt(run) {
  const b = run.beutel;
  b.inhalt ||= packeBeutel({
    pool: shopPool(run, G.ITEMS, G.REGIONS).filter((d) => ['gewoehnlich', 'selten', 'episch'].includes(d.seltenheit) && d.art !== 'tasche'),
    legendaer: G.ITEMS.filter((d) => d.seltenheit === 'legendaer' && d.art !== 'tasche'),
    skins: moeglicheSkins(G.PROFIL, run),
    gewicht: glutGewicht(GEWICHT, glutVon(run)), // höhere Glut: öfter legendär und Skin
  }, laufRng(run, 'beutel', b.offen || 0));
  save();
  return b.inhalt;
}

// Name der Figur, für die ein Skin ist
const zielName = (s, nom = false) => {
  if (s.fuer === 'held') { const h = G.HEROES.find((x) => x.id === s.ziel); return h?.kurz || h?.name; }
  const b = G.BEGLEITER?.find((x) => x.id === s.ziel);
  return `${b?.artikel === 'der' && !nom ? 'den' : b?.artikel || 'das'} ${b?.name || 'Tier'}`;
};
// Pfad des gemalten Skin-Bilds (oder der normalen Figur)
const skinPfad = (s) => { const p = s.fuer === 'held' ? G.BILDER.figuren?.[s.id] || G.BILDER.figuren?.[s.ziel] : G.BILDER.ui?.begleiter?.[s.id] || G.BILDER.ui?.begleiter?.[s.ziel]; return p ? 'assets/' + p : ''; };
function skinBild(s) {
  // Das gemalte Bild dieses Skins; sonst die normale Figur mit Leuchten
  const eigen = s.fuer === 'held' ? G.BILDER.figuren?.[s.id] : G.BILDER.ui?.begleiter?.[s.id];
  const src = eigen ? 'assets/' + eigen : s.fuer === 'held' ? G.BILDER.figuren?.[s.ziel] && 'assets/' + G.BILDER.figuren[s.ziel] : G.BILDER.ui?.begleiter?.[s.ziel] && 'assets/' + G.BILDER.ui.begleiter[s.ziel];
  const glanz = eigen ? '' : skinGlanz(s.ziel, s);
  return src ? `<img class="ic big rb-skin-bild" src="${src}" alt="" style="filter:${glanz || 'none'}">` : '';
}
function vorderseite(x) {
  if (x.skin) {
    const s = SKIN[x.skin];
    return `${skinBild(s)}<b>${s.name}</b><small>legendärer Skin für ${zielName(s)}</small><span class="rb-text">${s.text}</span>`;
  }
  const d = G.DEFS[x.id];
  return `${iconHtml(d, 'ic big')}<b>${fullName(d)}</b><small>${NAME[d.seltenheit] || ''}</small><span class="halt-werte">${werte(d)}</span>`;
}
const farbe = (sel) => (sel === 'skin' ? '#ffd34d' : G.RAR?.[sel]?.farbe || '#9a8f7a');

// Funken: n leuchtende Punkte fliegen von der Mitte eines Elements nach außen (CSS rb-funke)
const FUNKEN = { gewoehnlich: 10, selten: 16, episch: 26, legendaer: 40, skin: 56 };
function funken(el, n, farbe, weit = 1) {
  if (ruhig()) return;
  const box = document.createElement('span');
  box.className = 'rb-funken';
  for (let i = 0; i < n; i++) {
    const w = (i / n) * Math.PI * 2 + Math.random() * 0.4, r = (90 + Math.random() * 150) * weit;
    const f = document.createElement('i');
    f.style.cssText = `--dx:${Math.cos(w) * r}px;--dy:${Math.sin(w) * r - 30}px;--d:${0.7 + Math.random() * 0.7}s;--s:${4 + Math.random() * 7}px;--f:${i % 3 ? farbe : '#fff6c8'}`;
    box.append(f);
  }
  el.append(box);
  setTimeout(() => box.remove(), 1600);
}

// aufgedeckt: zurück aus dem Rucksack (Platz geschafft): gleich die drei aufgedeckten Karten
export function zeigeBeutel(weiter, aufgedeckt = false) {
  const run = G.run;
  if (!run?.beutel?.bereit) { weiter(); return; }
  const liste = inhalt(run);
  const fertig = (text) => {
    beutelGeleert(run); save(); closeModal();
    if (text) toast(text);
    weiter();
  };
  const card = openModal(`<div class="rb-fenster">
    <h2>Der Runenbeutel</h2>
    ${run.beutel.offen ? '' : `<p class="rb-fenwick"><img src="${FENWICK.erklaert}" alt=""><span><b>Fenwick:</b> „Die alten Runenschmiede haben ihre Schätze so verschnürt. Nur wer die Sprache sicher beherrscht, bekommt den Knoten auf. Gut gemacht!“</span></p>`}
    <p class="rb-hinweis">Fünf Runen leuchten, der Knoten ist aufgegangen. Tippe auf den Beutel!</p>
    <div class="rb-buehne"><span class="rb-strahlen"></span><span class="rb-ring"></span>
      <span class="rb-orbit">${Array.from({ length: BEUTEL.runen }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</span>
      <button class="rb-beutel" aria-label="Beutel öffnen">${beutelBild(false)}</button></div>
    <div class="rb-karten" hidden>${liste.map((x, i) => {
      const sel = seltenheitVon(x, G.DEFS);
      return `<button class="rb-karte verdeckt ${sel === 'skin' ? 'r-skin' : 'r-' + sel}" data-i="${i}" data-sel="${sel}" style="--rar:${farbe(sel)};--vonx:${(1 - i) * 245}px">
        <span class="rb-rueckseite${gemalt('runentafel-' + sel) ? ' tafel' : ''}">${gemalt('runentafel-' + sel) ? `<img class="rb-tafel" src="${bild('halte', 'runentafel-' + sel)}" alt="">` : kleinerBeutel(BEUTEL.runen)}<small>${sel === 'skin' ? 'Skin!' : NAME[sel] || ''}</small></span>
        <span class="rb-vorderseite enc-choice halt-item">${vorderseite(x)}</span></button>`;
    }).join('')}</div>
    <div class="rb-platz" hidden><p class="feedback"></p><button class="btn primary" data-platz>Im Rucksack Platz schaffen</button></div>
    <div class="row" hidden><button class="btn" data-gold>Lieber ${BEUTEL.gold} ${sym('gold')} nehmen</button></div></div>`, 'wide rb-modal');
  const beutel = card.querySelector('.rb-beutel'), karten = card.querySelector('.rb-karten'), hinweis = card.querySelector('.rb-hinweis'), buehne = card.querySelector('.rb-buehne');
  // Öffnen in drei Schritten: Die fünf Runen kreisen und laden den Beutel auf, er platzt in Licht und Funken auf,
  // dann fliegen die drei Runentafeln heraus
  beutel.onclick = async () => {
    if (beutel.classList.contains('auf')) return;
    beutel.classList.add('auf');
    hinweis.textContent = 'Die Runen erwachen …';
    if (!ruhig()) { buehne.classList.add('laedt'); await PAUSE(1500); }
    buehne.classList.add('platzt');
    beutel.innerHTML = beutelBild(true);
    funken(buehne, 48, '#ffd34d', 1.3);
    if (!ruhig()) await PAUSE(1100);
    buehne.hidden = true; karten.hidden = false;
    hinweis.textContent = 'Drei Dinge liegen im Beutel. Tippe sie an, um sie umzudrehen!';
  };
  const alleOffen = () => !card.querySelector('.rb-karte.verdeckt');
  if (aufgedeckt) {
    beutel.classList.add('auf'); buehne.hidden = true; karten.hidden = false;
    card.querySelectorAll('.rb-karte').forEach((k) => { k.classList.replace('verdeckt', 'enthuellt'); if (['episch', 'legendaer', 'skin'].includes(k.dataset.sel)) k.classList.add('gross'); });
    hinweis.textContent = 'Such dir eins aus! Die anderen bleiben im Beutel.';
    card.querySelector('.row').hidden = false;
  }
  // Kein Platz für das Gewählte: erst im Rucksack verkaufen oder umräumen, dann zurück zum Beutel (er wartet)
  card.querySelector('[data-platz]').onclick = async () => {
    closeModal();
    const { rucksackAusWelt } = await import('./main.js');
    rucksackAusWelt(() => zeigeBeutel(weiter, true), 'Zurück zum Runenbeutel');
  };
  card.querySelectorAll('.rb-karte').forEach((k) => {
    k.onclick = () => {
      if (k.classList.contains('verdeckt')) {
        k.classList.remove('verdeckt');
        k.classList.add('enthuellt');
        funken(k, FUNKEN[k.dataset.sel] || 12, farbe(k.dataset.sel), ['legendaer', 'skin'].includes(k.dataset.sel) ? 1.2 : 0.8);
        if (['episch', 'legendaer', 'skin'].includes(k.dataset.sel)) k.classList.add('gross');
        if (k.classList.contains('r-skin')) k.classList.add('funkeln');
        if (alleOffen()) { hinweis.textContent = 'Such dir eins aus! Die anderen bleiben im Beutel.'; card.querySelector('.row').hidden = false; }
        return;
      }
      if (!alleOffen()) { hinweis.textContent = 'Dreh erst alle drei um!'; return; }
      const x = liste[+k.dataset.i];
      if (x.skin) {
        const s = SKIN[x.skin];
        skinGefunden(G.PROFIL, s.id, run); // bleibt im Profil und im Heldencode
        // Sammelziel geschafft (achievements.json, bedingung.skins): der Erfolg gilt sofort, mit Titel
        const ziele = (G.ACH?.erfolge || []).filter((e) => e.bedingung?.skins && !G.PROFIL.erfolge?.includes(e.id) && skinsVollstaendig(G.PROFIL, e.bedingung.skins));
        for (const e of ziele) { (G.PROFIL.erfolge ||= []).push(e.id); setTimeout(() => toast(`Neuer Erfolg: ${e.name}! ${e.bedingung.skins === s.ziel ? `${zielName(s, true).replace(/^./, (c) => c.toUpperCase())} trägt jetzt diesen Titel.` : ''}`), 900); }
        saveProfil();
        const text = G.PROFIL.skinWahl?.[s.ziel] === s.id ? `${s.name}! Ab jetzt trägt ${zielName(s, true)} ihn. In der Sammlung kannst du wechseln.` : `${s.name}! Er liegt jetzt in deiner Sammlung, unter Skins.`;
        // Der allererste Skin: Fenwick zeigt, wo man Skins anzieht (js/beutel-erklaerung.js)
        if (!G.PROFIL.skinErklaert) { G.PROFIL.skinErklaert = true; saveProfil(); zeigeSkinErklaerung(s, skinPfad(s), () => fertig(text)); }
        else fertig(text);
        return;
      }
      if (gewinn(x.id)) fertig(`${fullName(G.DEFS[x.id])} ist jetzt bei dir.`);
      else {
        const d = G.DEFS[x.id], felder = d.w * d.h, p = card.querySelector('.rb-platz');
        p.querySelector('.feedback').textContent = `${fullName(d).replace(/^./, (c) => c.toUpperCase())} braucht ${felder === 1 ? 'ein freies Feld' : `${felder} freie Felder (${d.w} × ${d.h})`}, im Rucksack und im Lager ist dafür kein Platz. Verkaufe oder verschiebe etwas, dann komm zurück. Der Beutel wartet auf dich.`;
        p.hidden = false;
      }
    };
  });
  card.querySelector('[data-gold]').onclick = () => { run.gold += BEUTEL.gold; bump('stat-gold'); fertig(''); };
}
