// Stimmung: Was die Welt zwischen den Kisten lebendig macht – ohne Text zum Lesen und ohne Sound.
//  - Übergang: Nacht bricht herein (vor dem Kampf), der Morgen graut (danach). Kurz, Antippen überspringt.
//  - Schwebelicht: langsam treibende Lichtpunkte im Hintergrund (am Tag Pollen, nachts Glühwürmchen).
//  - Händler: steht hinter seinem Stand und sagt ab und zu einen kurzen Satz.
import { G } from './state.js';
import { symbolPfad, bild } from './symbole.js';

const zufall = (liste) => liste[Math.floor(Math.random() * liste.length)];

// ---------- Übergang Tag/Nacht ----------

const NACHT_SAETZE = [
  'Am Waldrand knackt es im Unterholz …',
  'Orks schleichen durch die Dunkelheit …',
  'Der Mond geht auf. Halte deinen Rucksack bereit!',
  'In der Ferne flackern Fackeln …',
  'Ein kalter Wind weht über die Hügel …',
];
const MORGEN_SAETZE = {
  sieg: ['Die Orks sind geflohen.', 'Du hast die Nacht überstanden.', 'Die Vögel singen wieder.'],
  niederlage: ['Kopf hoch – heute wird es besser!', 'Du rappelst dich auf und ziehst weiter.'],
};

// art: 'nacht' | 'morgen'. text: { titel, unter }. bildUrl: Gebietsbild. Ruft weiter() genau einmal auf.
export function zeigeUebergang(art, text, bildUrl, weiter) {
  if (G.ohneUebergang) { weiter(); return; } // Bildschirm-Werkzeug
  const el = document.createElement('div');
  el.className = `uebergang ${art}`;
  el.innerHTML = `
    ${bildUrl ? `<img class="ue-bild" src="${bildUrl}" alt="">` : ''}
    <div class="ue-himmel"></div>
    <img class="ue-gestirn" src="${symbolPfad(art === 'nacht' ? 'nacht' : 'tag')}" alt="">
    ${art === 'nacht' ? '<div class="ue-sterne">' + Array.from({ length: 18 }, () =>
      `<i style="left:${Math.random() * 100}%;top:${Math.random() * 45}%;animation-delay:${(Math.random() * 1.6).toFixed(2)}s"></i>`).join('') + '</div>' : ''}
    <div class="ue-text"><h2>${text.titel}</h2>${text.unter ? `<p>${text.unter}</p>` : ''}</div>`;
  document.body.appendChild(el);
  let fertig = false;
  const ende = () => {
    if (fertig) return;
    fertig = true;
    el.classList.add('weg');
    setTimeout(() => el.remove(), 450);
    weiter();
  };
  el.addEventListener('pointerdown', ende);
  setTimeout(ende, art === 'nacht' ? 2600 : 1900);
}

export function nachtText(ortName, bossName) {
  return bossName
    ? { titel: `Die Nacht bricht herein über ${ortName}`, unter: `Heute Nacht kommt der Anführer: ${bossName}!` }
    : { titel: `Die Nacht bricht herein über ${ortName}`, unter: zufall(NACHT_SAETZE) };
}

export function morgenText(ortName, gewonnen, tag, letzterTag, gold) {
  return {
    titel: `Der Morgen graut über ${ortName}`,
    unter: `${zufall(MORGEN_SAETZE[gewonnen ? 'sieg' : 'niederlage'])} Tag ${tag} von ${letzterTag} · +${gold} Gold`,
  };
}

// ---------- Schwebelicht im Hintergrund ----------

let schicht = null;
// art: 'tag' (warme Pollen, steigen langsam) | 'nacht' (Glühwürmchen, irren umher) | null (aus)
export function schwebelicht(art) {
  if (!schicht) {
    schicht = document.createElement('div');
    schicht.id = 'schwebelicht';
    schicht.setAttribute('aria-hidden', 'true');
    document.body.prepend(schicht); // vor allen Bildschirmen: liegt hinter Kisten und Tafeln
  }
  if (schicht.dataset.art === (art || '')) return;
  schicht.dataset.art = art || '';
  const n = art === 'nacht' ? 16 : art === 'tag' ? 14 : 0;
  schicht.innerHTML = Array.from({ length: n }, () => {
    const dauer = (art === 'nacht' ? 7 : 14) + Math.random() * 8;
    return `<i style="left:${(Math.random() * 100).toFixed(1)}%;top:${(20 + Math.random() * 75).toFixed(1)}%;`
      + `animation-duration:${dauer.toFixed(1)}s,${(2 + Math.random() * 3).toFixed(1)}s;animation-delay:-${(Math.random() * dauer).toFixed(1)}s,-${(Math.random() * 3).toFixed(1)}s"></i>`;
  }).join('');
}

// ---------- Händler am Stand ----------

const HAENDLER_SAETZE = {
  morgen: ['Guten Morgen, Wanderer!', 'Frische Ware für deine Reise!', 'Schau dich ruhig um!', 'Heute habe ich etwas Besonderes für dich.'],
  kauf: ['Gute Wahl!', 'Das wird dir helfen!', 'Pass gut darauf auf!', 'Ein feines Stück!'],
  verkauf: ['Das nehme ich gern.', 'Danke, das kann ich brauchen.'],
  wuerfeln: ['Moment, ich hole Neues aus dem Rucksack!', 'Mal sehen, was ich noch habe …'],
  vertrauen: ['Für dich hole ich die guten Sachen heraus!'],
  arm: ['Komm wieder, wenn du mehr Gold hast.'],
};

// Pose zu jedem Anlass (Bilder in assets/ui/haendler/, alle gleich groß und deckungsgleich)
const POSE = { morgen: 'gruss', kauf: 'freude', verkauf: 'lupe', wuerfeln: 'kramen', vertrauen: 'freude', arm: 'schulterzucken' };
const POSEN = ['ruhig', 'blinzeln', 'gruss', 'freude', 'kramen', 'lupe', 'schulterzucken'];

// Stellt den Händler hinter seinen Stand (einmal) – er bleibt beim Neuzeichnen des Ladens erhalten.
// Er steht ruhig, atmet und blinzelt ab und zu; bei Anlässen wechselt er kurz die Pose.
export function haendlerAufstellen(shop) {
  if (shop.querySelector('.haendler-figur')) return;
  const f = document.createElement('div');
  f.className = 'haendler-figur';
  f.setAttribute('aria-hidden', 'true');
  f.innerHTML = POSEN.map((p) => `<img data-pose="${p}" src="${bild('haendler', p)}" alt="" draggable="false"${p === 'ruhig' ? ' class="an"' : ''}>`).join('');
  shop.prepend(f);
  // Die Sprechblase liegt über den Angeboten – eigenes Element im Laden
  const b = document.createElement('div');
  b.className = 'haendler-blase';
  b.hidden = true;
  shop.append(b);
  blinzeln();
}

let pose = 'ruhig', poseUhr = 0, abUhr = 0, ebene = 1;
// Neue Pose oben einblenden; die vorige bleibt sichtbar, bis die neue ganz da ist. Blinzeln wechselt ohne Überblenden.
function zeigePose(p) {
  const f = document.querySelector('#shop .haendler-figur');
  const neu = f?.querySelector(`img[data-pose="${p}"]`);
  if (!neu || p === pose) return;
  f.classList.toggle('sofort', p === 'blinzeln' || pose === 'blinzeln');
  pose = p;
  neu.style.zIndex = ++ebene;
  neu.classList.add('an');
  clearTimeout(abUhr);
  abUhr = setTimeout(() => { for (const img of f.querySelectorAll('img.an')) if (img !== neu) img.classList.remove('an'); }, 240);
}
function blinzeln() {
  setTimeout(() => {
    if (pose === 'ruhig' && !document.hidden) {
      zeigePose('blinzeln');
      setTimeout(() => { if (pose === 'blinzeln') zeigePose('ruhig'); }, 160);
    }
    blinzeln();
  }, 2500 + Math.random() * 4000);
}

let blasenUhr = 0;
// anlass: Schlüssel aus HAENDLER_SAETZE. Im Tutorial schweigt er (dort erklärt Fenwick), zeigt aber seine Posen.
export function haendlerSagt(anlass) {
  const f = document.querySelector('#shop .haendler-figur');
  if (!f) return;
  zeigePose(POSE[anlass] || 'gruss');
  clearTimeout(poseUhr);
  poseUhr = setTimeout(() => zeigePose('ruhig'), 2200);
  if (G.run?.tutorial) return;
  const blase = document.querySelector('#shop .haendler-blase');
  blase.textContent = zufall(HAENDLER_SAETZE[anlass] || HAENDLER_SAETZE.morgen);
  blase.hidden = false;
  // links neben den Kopf: rechte Kante der Blase kurz vor dem Gesicht
  const p = f.parentElement.getBoundingClientRect(), r = f.getBoundingClientRect();
  blase.style.right = `${Math.round(p.right - r.left - r.width * 0.42)}px`;
  blase.style.top = `${Math.round(r.top - p.top + r.height * 0.1)}px`;
  clearTimeout(blasenUhr);
  blasenUhr = setTimeout(() => { blase.hidden = true; }, 3200);
}
