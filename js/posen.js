// Figuren mit vier Posen nebeneinander (assets/ui/helfer/<id>.webp im Satzzauber, assets/ui/kampf/<id>.webp im Kampf).
// Alle schauen nach rechts; gespiegelt wird mit um = true.
import { G } from './state.js';
import { mitSkin } from './skins.js';

// Einzelne Posen sind kleiner oder höher gemalt als die anderen: [Vergrößerung, Verschiebung nach unten in %]
const KORREKTUR = {
  'helfer/adler': { 2: [1.3, 14] },
  'kampf/borga': { 2: [1.18, 0] },
  'kampf/schamane': { 2: [1.3, 0] },
  'kampf/stark-kleinwurzel': { 2: [1.15, 0] },
};
// Der zweite Bogen (Posen 4 bis 7, assets/ui/kampf2) ist kleiner gemalt: Vergrößerung je Pose, damit die Figur gleich groß bleibt
const BOGEN2 = {
  borga: [1.25, 1.25, 1.25, 1.25], eadrun: [1.17, 1.17, 1.17, 1.16], faelith: [1.1, 1.17, 1, 1.12], theron: [1.33, 1.33, 1.31, 1.31], ysolde: [1.31, 1.31, 1.28, 1.3],
  spaeher: [1.17, 1.17, 1.07, 1.07], schildork: [1.27, 1.27, 1.27, 1.27], schamane: [1.38, 1.38, 1.36, 1.36], wolfsreiter: [1.19, 1.14, 1.13, 1.15],
  pluenderer: [1.16, 1.16, 1.1, 1.12], haeuptling: [1.07, 1.05, 1.05, 1.05], 'stark-kleinwurzel': [1.18, 1.18, 1.12, 1.14], 'stark-hrossmark': [1.13, 1.13, 1.12, 1.12],
};
// Ganze Figur größer zeigen: Anführer und starke Orks überragen den Helden
const GROESSE = { drachenwurm: 1.3, 'stark-duramar': 1.2, hoehlenork: 1.06, rammbock: 1.12, 'stark-aldamar': 1.18, kriegsherr: 1.24 };
export const posenBild = (name) => { const f = G.BILDER.ui?.flaechen || {}, p = f[mitSkin(G.PROFIL, name, (x) => f[x])]; return p ? 'assets/' + p : null; }; // mit Skin aus dem Runenbeutel (js/skins.js)
// Posen, die vorerst nicht gezeigt werden: der Adler hebt beim Helfen einen einzelnen Flügel nach vorn – das erinnert
// an einen verbotenen Gruß. Bis das neue Bild da ist (PROMPTS-RUNENBEUTEL.md, Paket 5), hilft er aus der Standpose.
export const ERSATZ = { 'helfer/adler': { 2: 0 } };
export function setzePose(el, name, nr, um = false) {
  nr = ERSATZ[name]?.[nr] ?? nr;
  const id = name.split('/')[1], zwei = nr > 3;
  const [k, dy] = zwei ? [BOGEN2[id]?.[nr - 4] || 1, 0] : KORREKTUR[name]?.[nr] || [1, 0], f = k * (GROESSE[id] || 1);
  if (name.startsWith('kampf/')) el.style.backgroundImage = `url('${posenBild(zwei ? 'kampf2/' + id : name)}')`;
  el.style.backgroundPositionX = `${((nr % 4) / 3) * 100}%`;
  el.style.transform = `translateY(${dy}%) scale(${um ? -f : f}, ${f})`;
  el.dataset.pose = nr;
}

// ---------- Held und Gegner im Kampf: stehen, ausholen, zuschlagen, getroffen ----------
const STEHT = 0, HOLT_AUS = 1, SCHLAEGT = 2;
export const GETROFFEN = 3;
// Zweiter Bogen. ERSCHOEPFT gilt für Helden, bei den Orks ist dieselbe Pose „verwirrt“
export const SCHUETZT = 4, KRAFT = 5, JUBELT = 6, ERSCHOEPFT = 7, VERWIRRT = 7;
const geladen = {}; // zweiter Bogen wird vor dem Kampf geladen, damit beim ersten Wechsel nichts flackert
const ruhig = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const kampfPosen = (id) => (posenBild('kampf/' + id) ? `<b class="f-pose" data-figur="kampf/${id}" style="background-image:url('${posenBild('kampf/' + id)}')"></b>` : '');
// Kämpfe im Minispiel haben ihre eigene Bühne (Figuren in [data-seite]); null: wieder der Nachtkampf
let buehne = null;
export const nutzeBuehne = (el) => { buehne = el; };
const figur = (side) => (buehne ? buehne.querySelector(`[data-seite="${side}"] .f-pose`) : document.querySelector(`#fighter-${side} .f-pose`));
const zustand = { player: {}, enemy: {} };
export function kampfPose(side, nr) {
  const el = figur(side);
  if (el && nr > 3 && !posenBild(el.dataset.figur.replace('kampf/', 'kampf2/'))) return el;
  if (el) setzePose(el, el.dataset.figur, nr, side === 'enemy');
  return el;
}
export function posenStart() {
  for (const side of ['player', 'enemy']) { clearTimeout(zustand[side].uhr); zustand[side] = {}; kampfPose(side, STEHT);
    const zwei = figur(side) && posenBild(figur(side).dataset.figur.replace('kampf/', 'kampf2/'));
    if (zwei && !geladen[zwei]) { geladen[zwei] = new Image(); geladen[zwei].src = zwei; }
  }
}
const spaeter = (side, ms, f) => { clearTimeout(zustand[side].uhr); zustand[side].uhr = setTimeout(f, ms); };
const stoss = (el, weite, ms) => { if (!ruhig()) el.animate?.([{ translate: '0 0' }, { translate: `${weite}% 0`, offset: 0.3 }, { translate: '0 0' }], { duration: ms, easing: 'ease-out' }); };

// Ein Gegenstand greift an: ausholen, dann zuschlagen. Läuft schon ein Schlag, bleibt es bei dem (viele Waffen schlagen oft)
// kraft: ein Zauber (Feuer, Gift, Eis ohne Waffe) – die Figur streckt die Hand oder Waffe aus
export function kampfSchlag(side, tempo = 1, kraft = false) {
  const el = figur(side), z = zustand[side], jetzt = performance.now(), d = 1 / Math.sqrt(tempo);
  if (!el || jetzt < (z.bis || 0)) return;
  z.bis = jetzt + 620 * d;
  z.schlag = jetzt + 420 * d;
  const vor = side === 'enemy' ? -1 : 1;
  kampfPose(side, HOLT_AUS);
  stoss(el, -4 * vor, 170 * d);
  spaeter(side, 160 * d, () => {
    kampfPose(side, kraft ? KRAFT : SCHLAEGT);
    el.parentElement.classList.add('vorn');
    stoss(el, (buehne ? 17 : 30) * vor, 300 * d);
    spaeter(side, 290 * d, () => { el.parentElement.classList.remove('vorn'); kampfPose(side, STEHT); });
  });
}
// Getroffen: zurückzucken, aber keinen eigenen Schlag abbrechen
export function kampfTreffer(side, tempo = 1) {
  const el = figur(side), z = zustand[side], jetzt = performance.now(), d = 1 / Math.sqrt(tempo);
  if (!el || jetzt < (z.schlag || 0) || jetzt < (z.zuckt || 0)) return;
  z.zuckt = jetzt + 520 * d;
  kampfPose(side, GETROFFEN);
  stoss(el, side === 'enemy' ? 6 : -6, 260 * d);
  spaeter(side, 280 * d, () => kampfPose(side, STEHT));
}

// Kurze Pose zwischendurch (schützt sich, ist verwirrt); bricht keinen eigenen Schlag ab
export function kampfKurz(side, nr, ms = 600, tempo = 1) {
  const el = figur(side), z = zustand[side], jetzt = performance.now(), d = 1 / Math.sqrt(tempo);
  if (!el || jetzt < (z.bis || 0)) return;
  z.zuckt = jetzt + ms * d;
  kampfPose(side, nr);
  spaeter(side, ms * d, () => kampfPose(side, STEHT));
}

// ---------- Effekte als Bildfolgen (assets/ui/folge/<name>.webp, sechs Bilder nebeneinander) ----------
// name: hieb, einschlag, schutz, heilung, blitz, portal, feuer, eis, gift, tempo, verschmelzen, glueck; (x, y): Mitte auf dem Bildschirm; ort: wohin das Element kommt
export function folge(name, x, y, groesse, { ms = 520, um = false, ort = document.body } = {}) {
  const pfad = posenBild('folge/' + name);
  if (!pfad || !document.body.animate || ort.querySelectorAll('.folge').length > 7) return;
  const e = document.createElement('i');
  e.className = 'folge';
  e.style.cssText = `left:${x}px;top:${y}px;width:${groesse}px;height:${groesse}px;background-image:url('${pfad}')${um ? ';transform:translate(-50%,-50%) scaleX(-1)' : ''}`;
  ort.append(e);
  e.animate([{ backgroundPosition: '0% 0' }, { backgroundPosition: '100% 0' }], { duration: ms, easing: 'steps(6, jump-none)', fill: 'forwards' }).onfinish = () => e.remove();
}
const zuletzt = {};
// Effekt auf einer Figur im Kampf; derselbe Effekt auf derselben Seite höchstens alle 0,3 s
export function folgeAuf(side, name, tempo = 1) {
  const el = buehne ? figur(side)?.parentElement : document.querySelector(`#fighter-${side} .f-figur`), jetzt = performance.now(), key = side + name;
  if (!el || jetzt - (zuletzt[key] || 0) < 300) return;
  zuletzt[key] = jetzt;
  const r = (el.querySelector('.f-pose') || el).getBoundingClientRect(), g = r.height * { schutz: 1.15, heilung: 1, hieb: 0.85, einschlag: 0.6, blitz: 0.9, feuer: 1.15, eis: 1.05, gift: 1.1, tempo: 1.25, glueck: 0.8 }[name];
  folge(name, r.left + r.width / 2, r.top + r.height * 0.52, g, { ms: ({ schutz: 800, heilung: 800, feuer: 680, eis: 640, gift: 760, tempo: 900, glueck: 700 }[name] || 420) / Math.sqrt(tempo), um: side === 'player' });
}
