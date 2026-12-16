// Die Geschichte „Das zerrissene Buch“: gemalte Bilder mit langsamer Fahrt, unten eine Schriftrolle mit kurzen Sätzen.
// Texte in geschichte.json, Bilder in assets/ui/geschichte/ (Konzept und Bild-Prompt: VORGESCHICHTE.md).
import { G, hintergrundBild, saveProfil } from './state.js';

const ORDNER = 'assets/ui/geschichte/';
const lage = ([x, y, z]) => `scale(${z}) translate(${x}%, ${y}%)`;

// bilder: [{ src, text, von, nach, oben }] – Tippen blättert weiter, „Überspringen“ beendet sofort.
export function erzaehle(bilder, fertig, { ueberspringen = true, schluss = 'Los geht’s!' } = {}) {
  for (const b of bilder) new Image().src = b.src; // gleich alle holen, damit beim Blättern nichts schwarz bleibt
  const el = document.createElement('div');
  el.className = 'geschichte';
  el.innerHTML = `<div class="ge-bilder"></div><div class="ge-oben"></div>
    ${ueberspringen ? '<button class="btn ge-weg">Überspringen</button>' : ''}
    <div class="ge-rolle"><p aria-live="polite"></p></div>
    <div class="ge-unten">${bilder.length > 1 ? `<span class="ge-punkte">${bilder.map(() => '<i></i>').join('')}</span>` : ''}<button class="btn big primary ge-weiter"></button></div>`;
  document.body.append(el);
  const $ = (s) => el.querySelector(s);
  let nr = -1, zuletzt = 0, zu = false;
  const ende = () => {
    if (zu) return;
    zu = true;
    el.classList.add('weg');
    setTimeout(() => el.remove(), 500);
    fertig?.();
  };
  const weiter = () => {
    if (zu || performance.now() - zuletzt < 350) return; // ein Doppeltipp überblättert kein Bild
    zuletzt = performance.now();
    if (++nr >= bilder.length) { ende(); return; }
    const b = bilder[nr], alt = [...$('.ge-bilder').children], neu = document.createElement('img');
    neu.src = b.src;
    neu.alt = '';
    neu.style.setProperty('--von', lage(b.von || [0, 0, 1.02]));
    neu.style.setProperty('--nach', lage(b.nach || [0, 0, 1.12]));
    $('.ge-bilder').append(neu);
    setTimeout(() => alt.forEach((x) => x.remove()), 1000);
    $('.ge-oben').innerHTML = b.oben || '';
    $('.ge-rolle p').innerHTML = b.text.split(/(?<=[.!?]) /).map((s, i) => `<span style="animation-delay:${(nr ? 0.15 : 0.9) + i * 0.5}s">${s}</span>`).join(' ');
    el.querySelectorAll('.ge-punkte i').forEach((p, i) => p.classList.toggle('an', i <= nr));
    $('.ge-weiter').textContent = nr === bilder.length - 1 ? schluss : 'Weiter';
  };
  el.addEventListener('click', (e) => (e.target.closest('.ge-weg') ? ende() : weiter()));
  weiter();
}

export function zeigeVorgeschichte(fertig) {
  G.PROFIL.geschichte = true;
  saveProfil();
  erzaehle(G.GESCHICHTE.vorgeschichte.map((b) => ({ ...b, src: `${ORDNER}${b.bild}.webp` })), fertig);
}

// Vor der ersten Reise auf diesem Gerät von selbst, danach nur noch über das Startmenü
export function vorgeschichteFalls(fertig) {
  if (G.PROFIL.geschichte || !G.GESCHICHTE || G.ohneUebergang) fertig();
  else zeigeVorgeschichte(fertig);
}

const SEITEN = () => G.KAPITEL.flatMap((k) => k.gebiete.map((g) => g.id)).filter((id) => G.GESCHICHTE.seiten[id]);

// Erster Sieg über den Anführer eines Gebiets: Eine Seite ist gerettet. Gibt die id zurück, wenn sie neu ist.
export function merkeSeite(profil, gebiet) {
  profil.seiten ||= [];
  if (!G.GESCHICHTE?.seiten[gebiet] || profil.seiten.includes(gebiet)) return null;
  profil.seiten.push(gebiet);
  return gebiet;
}

export function zeigeSeite(gebiet, fertig) {
  const alle = SEITEN(), da = alle.filter((id) => G.PROFIL.seiten?.includes(id));
  erzaehle([{
    src: hintergrundBild(gebiet), text: G.GESCHICHTE.seiten[gebiet],
    oben: `<div class="ge-seite"><h2>Eine Seite ist gerettet!</h2>
      <div class="ge-blaetter">${alle.map((id) => `<i class="${da.includes(id) ? 'da' : ''}${id === gebiet ? ' neu' : ''}"></i>`).join('')}</div>
      <p>${da.length} von ${alle.length} Seiten</p></div>`,
  }], fertig, { ueberspringen: false, schluss: 'Weiter' });
}
