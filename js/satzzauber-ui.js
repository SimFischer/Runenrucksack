// Satzzauber: Satz legen und zusehen, wie genau das passiert (Regeln: js/satzzauber.js).
// Die Zeit im Kampf steht still. Die Bühne liegt über der Kampfszene; Held und Ork bleiben an ihrem Platz sichtbar.
import { G, emit, saveProfil } from './state.js';
import { zauberKarten, deute, erklaerung, satzText, loesung, wirke, gross, ZAUBER, THEMA_ZAUBER, FUER_MICH } from './satzzauber.js';
import { stufeFuer, verbucheAufgabe } from './aufgaben/wahl.js';
import { einstellungen } from './aufgaben/spiel.js';
import { merkeAntwort } from './fortschritt.js';
import { laufRng } from './logic.js';
import { $, toast } from './ui.js';
import { sym, bild, FENWICK } from './symbole.js';
import { posenBild, setzePose, kampfPose, folge, KRAFT, VERWIRRT } from './posen.js';

const WIRKUNG = { schaden: ['kampf', 'Angriff'], betaeubung: ['betaeubung', 'Betäubung'], block: ['block', 'Schutz'], heilung: ['heilung', 'Heilung'] };
const EFFEKT = { schaden: 'einschlag', betaeubung: 'blitz', block: 'schutz', heilung: 'heilung' };
const posen = (h) => posenBild('helfer/' + h.id) || `assets/ui/helfer/${h.id}.webp`;
const warte = (ms) => new Promise((r) => { setTimeout(r, G.ohneUebergang ? Math.min(ms, 30) : ms); });
const ruhig = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// opts: { battle, enemy, floater(box, text, cls), neuZeichnen }. Ergebnis: true, wenn der Zauber verbraucht ist.
// zauber: Zustand dieses Kampfs; merkt sich die Karten, damit „Später“ keine neuen bringt
export async function zeigeSatzzauber({ battle, enemy, zauber, floater, neuZeichnen }) {
  document.getElementById('tip-bubble')?.remove(); // offene Tipps verdecken sonst die Karten
  const run = G.run;
  const stufe = stufeFuer(G.PROFIL, einstellungen(), THEMA_ZAUBER, [1, 3]);
  const karten = zauber.karten ||= zauberKarten(stufe, enemy.boss ? (enemy.id === 'haeuptling' ? 'Häuptling' : 'Plünderer') : 'Ork', laufRng(run, 'satzzauber'), run.zauberHelfer);
  const erstesMal = !G.PROFIL.satzzauberGesehen;
  const box = document.createElement('div');
  box.id = 'zauber';
  document.body.append(box);
  let versuch = 1, fehler = null, satz = null, ergebnis = null;
  for (;;) {
    satz = await legeSatz(box, karten, { versuch, hinweis: fehler, erstesMal: erstesMal && versuch === 1 });
    if (!satz) break;
    const d = deute(satz.erst, satz.verb, satz.zweit);
    ergebnis = d;
    const faktor = (versuch > 1 ? ZAUBER.zweiterVersuch : 1) * (d.umgestellt ? ZAUBER.umgestellt : 1);
    await spiele(box, karten, satz, d, () => {
      if (!d.hilft) return;
      const w = wirke(battle, satz.verb.wirkung, faktor);
      neuZeichnen();
      floater($('fighter-' + w.seite), w.text, w.cls);
    });
    if (d.hilft) break;
    fehler = erklaerung(d, satz.verb);
    if (versuch === 2) { await verpufft(box, karten, fehler); break; }
    versuch++;
  }
  box.remove();
  if (!satz && versuch === 1) { if (erstesMal) merkeGesehen(); return false; } // nichts versucht: der Zauber bleibt bereit
  merkeGesehen();
  run.zauberHelfer = karten.helfer.id;
  verbuche(karten, stufe, !!ergebnis?.hilft, versuch);
  return true;
}

function merkeGesehen() { G.PROFIL.satzzauberGesehen = true; saveProfil(); }

function verbuche(karten, stufe, richtig, versuch) {
  const run = G.run, erster = richtig && versuch === 1;
  run.lernen ||= { richtig: 0, falsch: 0 };
  if (richtig) run.lernen.richtig++;
  if (!erster) run.lernen.falsch++;
  merkeAntwort(run, 'artikel', richtig, erster);
  const aufgabe = { thema: THEMA_ZAUBER, stufe, wort: karten.helfer.nom, format: 'satzzauber' };
  const v = verbucheAufgabe({ run, profil: G.PROFIL, aufgabe, ergebnis: { richtig, ersterVersuch: erster }, rng: Math.random, min: einstellungen().min[THEMA_ZAUBER] });
  if (v.aufgestiegen) toast('Die vier Fälle: Du kannst das schon sicher. Der nächste Satzzauber wird kniffliger!');
  saveProfil();
  emit('aufgabeFertig', { thema: THEMA_ZAUBER, stufe, richtig, ersterVersuch: erster });
}

// ---------- Satz legen ----------

function legeSatz(box, k, { versuch, hinweis, erstesMal }) {
  return new Promise((fertig) => {
    const platz = { erst: null, verb: null, zweit: null };
    const text = hinweis ? `<b>${hinweis}</b> Versuch es noch einmal! Der Zauber wirkt jetzt halb so stark.`
      : erstesMal ? '<b>Dein erster Satzzauber!</b> Die Zeit steht still. Leg einen Satz, dann passiert genau das. Achte auf den Fall: Er zeigt, wer etwas tut und wen es trifft.'
        : 'Leg einen Satz, der dir hilft. Beginnst du mit dem Objekt, wirkt er stärker!';
    box.className = 'legen';
    box.innerHTML = `
      <div class="zb-tafel tafel">
        <div class="zb-kopf"><img src="${hinweis ? FENWICK.tipp : FENWICK.erklaert}" alt=""><p>${text}</p></div>
        <div class="zb-satz">${['erst', 'verb', 'zweit'].map((p) => `<button class="zb-platz ${p}" data-platz="${p}"></button>`).join('')}<b class="zb-punkt">!</b></div>
        <div class="zb-karten">
          <div>${k.nomen.map((n) => `<button class="zb-karte" data-n="${n.id}">${n.text}</button>`).join('')}</div>
          <div>${k.verben.map((v) => `<button class="zb-karte verb" data-v="${v.id}">${sym(WIRKUNG[v.wirkung][0])}<span>${v.text}<small>${WIRKUNG[v.wirkung][1]}</small></span></button>`).join('')}</div>
        </div>
        <div class="row"><button class="btn" data-ohne>${versuch > 1 ? 'Aufhören' : 'Später'}</button><button class="btn primary big" data-los disabled>Zaubern!</button></div>
      </div>`;
    const zeichne = () => {
      for (const p of ['erst', 'verb', 'zweit']) {
        const el = box.querySelector(`[data-platz=${p}]`), w = platz[p];
        el.textContent = w ? (p === 'erst' ? gross(w.text) : w.text) : '';
        el.classList.toggle('voll', !!w);
      }
      box.querySelectorAll('[data-n]').forEach((b) => { b.disabled = [platz.erst?.id, platz.zweit?.id].includes(b.dataset.n); });
      box.querySelectorAll('[data-v]').forEach((b) => b.classList.toggle('an', platz.verb?.id === b.dataset.v));
      box.querySelector('[data-los]').disabled = !(platz.erst && platz.verb && platz.zweit);
    };
    box.querySelectorAll('[data-n]').forEach((b) => { b.onclick = () => {
      const n = k.nomen.find((x) => x.id === b.dataset.n);
      if (!platz.erst) platz.erst = n; else platz.zweit = n; // ist beides voll, wird das zweite ersetzt
      zeichne();
    }; });
    box.querySelectorAll('[data-v]').forEach((b) => { b.onclick = () => { platz.verb = k.verben.find((x) => x.id === b.dataset.v); zeichne(); }; });
    box.querySelectorAll('[data-platz]').forEach((b) => { b.onclick = () => { platz[b.dataset.platz] = null; zeichne(); }; });
    box.querySelector('[data-ohne]').onclick = () => fertig(null);
    box.querySelector('[data-los]').onclick = () => fertig({ ...platz });
    zeichne();
  });
}

// ---------- Der Satz wird wahr ----------

const mitte = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.bottom, b: r.width, h: r.height }; };
const lauf = async (el, bilder, ms, opts = {}) => {
  if (!el.animate) return;
  await el.animate(bilder, { duration: G.ohneUebergang ? 20 : ms, easing: 'ease-in-out', fill: 'forwards', ...opts }).finished.catch(() => {});
};

async function spiele(box, k, satz, d, beimTreffer) {
  const worte = [gross(satz.erst.text), satz.verb.text, satz.zweit.text + '!'];
  box.className = 'buehne';
  await new Promise((r) => { const im = new Image(); im.onload = im.onerror = r; im.src = posen(k.helfer); setTimeout(r, 1500); }); // erst zeigen, wenn die Posen da sind
  box.innerHTML = `<div class="zb-band">${worte.map((w, i) => `<span class="${i === 1 ? 'verb' : ''}" style="animation-delay:${i * 0.16}s">${w}</span>`).join(' ')}</div><div class="zb-szene"></div>`;
  const szene = box.querySelector('.zb-szene');
  await new Promise((r) => { setTimeout(r, 340); }); // Held und Ork treten zur Seite (gestaltung.css), erst dann messen
  const held = $('fighter-player').querySelector('.f-figur'), ork = $('fighter-enemy').querySelector('.f-figur');
  const H = mitte(held), O = mitte(ork), hoch = Math.min(innerHeight * 0.4, 330);
  const boden = Math.min(innerHeight - 24, Math.max(H.y, O.y) - 6);

  // Der Helfer erscheint in einem Lichtkreis zwischen Held und Ork; im Plural kommen gleich drei
  const anzahl = k.plural ? 3 : 1, start = innerWidth * 0.46;
  const helfer = [];
  const braucht = [satz.erst, satz.zweit].some((n) => n.wer === 'helfer');
  for (let i = 0; braucht && i < anzahl; i++) {
    const el = document.createElement('div');
    const g = hoch * k.helfer.masse * (anzahl > 1 ? 0.66 : 1);
    el.className = 'zb-figur';
    el.style.cssText = `left:${start + (i - (anzahl - 1) / 2) * g * 0.56}px;top:${boden - (i % 2) * 26}px;height:${g}px;width:${g}px;z-index:${3 - (i % 2)}`;
    el.innerHTML = `<i class="zb-kreis"></i><b class="zb-pose" data-figur="helfer/${k.helfer.id}" style="background-image:url('${posen(k.helfer)}')"></b>`;
    szene.append(el);
    helfer.push(el);
    folge('portal', start + (i - (anzahl - 1) / 2) * g * 0.56, boden - (i % 2) * 26 - g * 0.06, g * 1.35, { ms: 900, ort: szene });
    lauf(el.querySelector('.zb-pose'), [{ opacity: 0, translate: '0 -60px', filter: 'brightness(4)' }, { opacity: 1, translate: '0 0', filter: 'brightness(1)' }], 520, { delay: i * 120, fill: 'both' });
  }
  if (helfer.length) kampfPose('player', KRAFT); // die Heldin ruft die Helfer herbei
  await warte(braucht ? 900 : 650);

  if (!d.gueltig) { // Der Satz ergibt keinen Sinn: Der Zauber verraucht
    for (const el of helfer) { pose(el, 'getroffen'); lauf(el, [{ rotate: '0deg' }, { rotate: '-7deg' }, { rotate: '7deg' }, { rotate: '0deg' }], 700); }
    box.querySelector('.zb-band').classList.add('falsch');
    wolke(szene, innerWidth / 2, boden - hoch * 0.5);
    await warte(1100);
    return;
  }
  const taeterOrk = d.subjekt.wer === 'ork', w = satz.verb.wirkung;
  const taeter = taeterOrk ? [ork] : helfer;
  const zielEl = d.objekt.wer === 'ork' ? ork : d.objekt.wer === 'ich' ? held : helfer[0] || held;
  const Z = mitte(zielEl);
  const beiMir = FUER_MICH.includes(w);
  // Hinlaufen, ausholen, wirken. Schützende und heilende Helfer stellen sich daneben, Angreifer springen hinein.
  await Promise.all(taeter.map(async (el, i) => {
    const A = mitte(el), seite = Z.x >= A.x ? -1 : 1;
    const selbst = el === zielEl;
    const fern = !taeterOrk && !beiMir && k.helfer.fern;
    const ab = selbst ? 0 : (Z.b + A.b) * (beiMir ? 0.4 : 0.36) + i * 46;
    const dx = selbst ? 0 : Z.x + seite * ab - A.x;
    if (!taeterOrk) { dreh(el, Z.x < A.x); pose(el, beiMir ? 'zauber' : 'steht'); }
    el.dataset.dx = fern ? 0 : dx;
    await warte(i * 170);
    if (beiMir) await lauf(el, [{ translate: '0 0' }, { translate: `${dx / 2}px ${k.helfer.fliegt ? -130 : -34}px` }, { translate: `${dx}px 0` }], 620);
    else if (fern) { // zielen, schießen, Rückstoß
      pose(el, 'angriff');
      await warte(420);
      lauf(el, [{ translate: '0 0' }, { translate: `${seite * 16}px 0`, offset: 0.3 }, { translate: '0 0' }], 300);
      await geschoss(szene, fern, A.x - seite * A.b * 0.42, A.y - A.h * (fern === 'pfeil' ? 0.48 : 0.46), Z.x, Z.y - Z.h * 0.5);
    } else {
      if (taeterOrk) kampfPose('enemy', 1);
      await lauf(el, [{ translate: '0 0', rotate: '0deg' }, { translate: `${Math.sign(dx || 1) * -34}px 0`, rotate: `${Math.sign(dx || 1) * -7}deg` }], 260);
      if (taeterOrk) kampfPose('enemy', 2); else pose(el, 'angriff');
      await lauf(el, [{ translate: `${Math.sign(dx || 1) * -34}px 0`, rotate: `${Math.sign(dx || 1) * -7}deg` }, { translate: `${dx * 0.6}px ${!taeterOrk && k.helfer.fliegt ? -190 : -90}px`, rotate: '0deg', offset: 0.55 }, { translate: `${dx}px 0`, rotate: `${Math.sign(dx || 1) * 9}deg` }], 380, { easing: 'ease-in' });
    }
    const ex = Z.x + (i - (taeter.length - 1) / 2) * 46, ey = boden - hoch * 0.45;
    folge(EFFEKT[w], ex, ey, hoch * (beiMir ? 1.35 : 1.15), { ms: beiMir ? 1000 : 560, ort: szene });
    if (w === 'schaden' && !k.helfer.fern) folge('hieb', ex, ey, hoch, { ms: 400, um: Z.x < A.x, ort: szene });
    if (w === 'schaden') splitter(szene, Z.x, Z.y - Z.h * 0.5);
    if (zielEl !== held && zielEl !== ork && !beiMir) pose(zielEl, 'getroffen');
    if (!beiMir && zielEl === ork && !taeterOrk) kampfPose('enemy', w === 'betaeubung' ? VERWIRRT : 3);
    if (!beiMir && zielEl === held) kampfPose('player', 3);
    if (w === 'schaden' || w === 'betaeubung') stoss(zielEl, Math.sign(dx || 1));
  }));
  if (w === 'schaden') beben();
  beimTreffer();
  box.querySelector('.zb-band').classList.add(d.hilft ? 'gut' : 'falsch');
  if (d.hilft && d.umgestellt) ruf(szene, 'Objekt voran: noch stärker!');
  await warte(d.hilft ? 950 : 1250);
  kampfPose('player', 0);
  kampfPose('enemy', 0);
  // zurück; der Ork geht wieder an seinen Platz
  await Promise.all(taeter.map((el) => (taeterOrk
    ? lauf(el, [{ translate: `${el.dataset.dx}px 0`, rotate: '0deg' }, { translate: '0 0', rotate: '0deg' }], 420).then(() => { el.getAnimations().forEach((a) => a.cancel()); })
    : lauf(el, [{ opacity: 1 }, { opacity: 0 }], 260))));
  held.getAnimations().forEach((a) => a.cancel());
  ork.getAnimations().forEach((a) => a.cancel());
}

const POSEN = ['steht', 'angriff', 'zauber', 'getroffen'];
const pose = (el, name) => { const p = el.querySelector('.zb-pose'); setzePose(p, p.dataset.figur, POSEN.indexOf(name), !!el.dataset.um); };
const dreh = (el, um) => { el.dataset.um = um ? 1 : ''; };

// Pfeil der Elfe oder Lichtkugel des Zauberers
async function geschoss(szene, art, x, y, zx, zy) {
  const e = document.createElement('i');
  e.className = 'zb-geschoss ' + art;
  e.style.cssText = `left:${x}px;top:${y}px;rotate:${Math.atan2(zy - y, zx - x)}rad`;
  szene.append(e);
  await lauf(e, [{ translate: '-50% -50%' }, { translate: `calc(-50% + ${zx - x}px) calc(-50% + ${zy - y}px)` }], art === 'pfeil' ? 240 : 340, { easing: 'ease-in' });
  e.remove();
}

function splitter(szene, x, y) {
  if (ruhig() || G.ohneUebergang) return;
  for (let i = 0; i < 12; i++) {
    const s = document.createElement('i');
    s.className = 'zb-splitter';
    s.style.cssText = `left:${x}px;top:${y}px`;
    szene.append(s);
    const a = (i / 12) * Math.PI * 2, w = 90 + Math.random() * 130;
    lauf(s, [{ translate: '0 0', scale: 1.2, opacity: 1 }, { translate: `${Math.cos(a) * w}px ${Math.sin(a) * w * 0.8 + 50}px`, scale: 0.2, opacity: 0 }], 520 + Math.random() * 260, { easing: 'ease-out' });
  }
}

function stoss(el, richtung) {
  if (ruhig() || !el.animate) return;
  el.animate([{ translate: '0 0', filter: 'brightness(1)' }, { translate: `${richtung * 34}px -10px`, filter: 'brightness(2.2)', offset: 0.2 }, { translate: `${richtung * -8}px 0`, filter: 'brightness(1)', offset: 0.65 }, { translate: '0 0' }], { duration: 460, easing: 'ease-out' });
}

function beben() {
  if (ruhig()) return;
  $('battle').animate?.([{ translate: '0 0' }, { translate: '-9px 5px' }, { translate: '8px -5px' }, { translate: '-5px 3px' }, { translate: '0 0' }], { duration: 330 });
}

function wolke(szene, x, y) {
  for (let i = 0; i < 6; i++) {
    const s = document.createElement('i');
    s.className = 'zb-rauch';
    s.style.cssText = `left:${x + (i - 2.5) * 46}px;top:${y + (i % 2) * 34}px`;
    szene.append(s);
    lauf(s, [{ scale: 0.3, opacity: 0 }, { scale: 1, opacity: 0.9, offset: 0.3 }, { scale: 2, translate: '0 -90px', opacity: 0 }], 1100, { delay: i * 60, fill: 'both' });
  }
}

function ruf(szene, text) {
  const r = document.createElement('div');
  r.className = 'zb-ruf';
  r.textContent = text;
  szene.append(r);
}

// Nach zwei Fehlversuchen: ein Satz, der geholfen hätte
function verpufft(box, k, grund) {
  return new Promise((fertig) => {
    const l = loesung(k);
    box.className = 'legen';
    box.innerHTML = `<div class="zb-tafel tafel">
      <div class="zb-kopf"><img src="${FENWICK.tipp}" alt=""><p><b>Der Zauber ist verpufft.</b> ${grund}</p></div>
      <p class="zb-loesung">So hätte es geklappt: <b>${satzText(l.erst, l.verb, l.zweit)}</b></p>
      <p class="zb-frage">Wer oder was ${l.verb.text}? <b>${gross(l.zweit.text)}</b> (Nominativ). Wen ${l.verb.text} ${l.zweit.text}? <b>${gross(l.erst.text)}</b> (Akkusativ).</p>
      <div class="row"><button class="btn primary big" data-weiter>Weiterkämpfen</button></div></div>`;
    box.querySelector('[data-weiter]').onclick = fertig;
  });
}
