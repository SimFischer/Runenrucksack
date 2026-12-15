// Figuren mit vier Posen nebeneinander (assets/ui/helfer/<id>.webp im Satzzauber, assets/ui/kampf/<id>.webp im Kampf).
// Alle schauen nach rechts; gespiegelt wird mit um = true.
import { G } from './state.js';

// Einzelne Posen sind kleiner oder höher gemalt als die anderen: [Vergrößerung, Verschiebung nach unten in %]
const KORREKTUR = {
  'helfer/adler': { 2: [1.3, 14] },
  'kampf/borga': { 2: [1.18, 0] },
  'kampf/schamane': { 2: [1.3, 0] },
  'kampf/stark-kleinwurzel': { 2: [1.15, 0] },
};
export const posenBild = (name) => { const p = G.BILDER.ui?.flaechen?.[name]; return p ? 'assets/' + p : null; };
export function setzePose(el, name, nr, um = false) {
  const [f, dy] = KORREKTUR[name]?.[nr] || [1, 0];
  el.style.backgroundPositionX = `${(nr / 3) * 100}%`;
  el.style.transform = `translateY(${dy}%) scale(${um ? -f : f}, ${f})`;
  el.dataset.pose = nr;
}

// ---------- Held und Gegner im Kampf: stehen, ausholen, zuschlagen, getroffen ----------
const STEHT = 0, HOLT_AUS = 1, SCHLAEGT = 2, GETROFFEN = 3;
const ruhig = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const kampfPosen = (id) => (posenBild('kampf/' + id) ? `<b class="f-pose" data-figur="kampf/${id}" style="background-image:url('${posenBild('kampf/' + id)}')"></b>` : '');
const figur = (side) => document.querySelector(`#fighter-${side} .f-pose`);
const zustand = { player: {}, enemy: {} };
export function kampfPose(side, nr) {
  const el = figur(side);
  if (el) setzePose(el, el.dataset.figur, nr, side === 'enemy');
  return el;
}
export function posenStart() {
  for (const side of ['player', 'enemy']) { clearTimeout(zustand[side].uhr); zustand[side] = {}; kampfPose(side, STEHT); }
}
const spaeter = (side, ms, f) => { clearTimeout(zustand[side].uhr); zustand[side].uhr = setTimeout(f, ms); };
const stoss = (el, weite, ms) => { if (!ruhig()) el.animate?.([{ translate: '0 0' }, { translate: `${weite}% 0`, offset: 0.3 }, { translate: '0 0' }], { duration: ms, easing: 'ease-out' }); };

// Ein Gegenstand greift an: ausholen, dann zuschlagen. Läuft schon ein Schlag, bleibt es bei dem (viele Waffen schlagen oft)
export function kampfSchlag(side, tempo = 1) {
  const el = figur(side), z = zustand[side], jetzt = performance.now(), d = 1 / Math.sqrt(tempo);
  if (!el || jetzt < (z.bis || 0)) return;
  z.bis = jetzt + 620 * d;
  z.schlag = jetzt + 420 * d;
  const vor = side === 'enemy' ? -1 : 1;
  kampfPose(side, HOLT_AUS);
  stoss(el, -4 * vor, 170 * d);
  spaeter(side, 160 * d, () => {
    kampfPose(side, SCHLAEGT);
    el.parentElement.classList.add('vorn');
    stoss(el, 17 * vor, 300 * d);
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

// ---------- Effekte als Bildfolgen (assets/ui/folge/<name>.webp, sechs Bilder nebeneinander) ----------
// name: hieb, einschlag, schutz, heilung, blitz, portal; (x, y): Mitte auf dem Bildschirm; ort: wohin das Element kommt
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
  const el = document.querySelector(`#fighter-${side} .f-figur`), jetzt = performance.now(), key = side + name;
  if (!el || jetzt - (zuletzt[key] || 0) < 300) return;
  zuletzt[key] = jetzt;
  const r = (el.querySelector('.f-pose') || el).getBoundingClientRect(), g = r.height * { schutz: 1.15, heilung: 1, hieb: 0.85, einschlag: 0.6, blitz: 0.9 }[name];
  folge(name, r.left + r.width / 2, r.top + r.height * 0.52, g, { ms: ({ schutz: 800, heilung: 800 }[name] || 420) / Math.sqrt(tempo), um: side === 'player' });
}
