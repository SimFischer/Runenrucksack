// Das Rätseltor der Zwergenmine (Morgen von Tag 7): drei Grammatikrätsel auf der Steintafel, die Antworten auf den Torflügeln.
// Jede Lösung lässt einen Stern im Torbogen leuchten; ab zwei gelösten Rätseln schwingt das Tor auf.
import { G, save, saveProfil } from './state.js';
import { laufRng } from './logic.js';
import { RAETSEL, TOR, waehleRaetsel } from './raetsel.js';
import { einstellungen, REGEL_GRUPPE } from './aufgaben/spiel.js';
import { themaAn } from './aufgaben/wahl.js';
import { merkeAntwort } from './fortschritt.js';
import { bump } from './ui.js';
import { sym } from './symbole.js';
import { posenBild } from './posen.js';
import { vollbildSymbolKnopf } from './vollbild.js';

// Spielstand in run.tor { tag, fragen, nr, versuch, geloest: [ja/nein], lohn, fertig }: Wer das Spiel schließt, macht beim selben Rätsel weiter.
export function zeigeRaetseltor(weiter, { hauptmenue = null, probe = false } = {}) {
  const run = G.run;
  if (run.tor?.tag !== run.day) {
    const einst = einstellungen(); // Rätsel gibt es nur zu Themen, die in dieser Klassenstufe neu sind (ab Stufe 1)
    const fragen = run.tutorial ? [] : waehleRaetsel((t) => themaAn(einst, t) && (einst.klassenstufe === 5 || einst.min[t] === 1), G.PROFIL.torGesehen, probe ? Math.random : laufRng(run, 'raetseltor'));
    if (!fragen.length) { weiter(); return; }
    run.tor = { tag: run.day, fragen, nr: 0, versuch: 0, geloest: [], lohn: 0 };
  }
  const tor = run.tor, sichern = () => { if (!probe) save(); };
  if (tor.fertig) { weiter(); return; }
  sichern();
  const el = document.createElement('div');
  el.className = 'raetseltor';
  const zu = `background-image:url('${posenBild('raetseltor-zu')}')`;
  el.innerHTML = `<div class="rt-bild" style="background-image:url('${posenBild('raetseltor-offen')}')">
      <i class="rt-fluegel links" style="${zu}"></i><i class="rt-fluegel rechts" style="${zu}"></i><i class="rt-zu" style="${zu}"></i>
      ${[0, 1, 2].map((i) => `<i class="rt-stern s${i}"></i>`).join('')}
      <div class="rt-tafel" aria-live="polite"></div><div class="rt-tuer"></div>
    </div>
    <div class="rt-oben">${hauptmenue ? '<button class="btn" data-menue>Zum Hauptmenü</button>' : '<span></span>'}${vollbildSymbolKnopf()}</div>`;
  document.body.append(el);
  const $ = (s) => el.querySelector(s), tafel = $('.rt-tafel'), tuer = $('.rt-tuer');
  const zu_ende = () => { el.remove(); if (!probe) { tor.fertig = true; save(); } weiter(); };
  if (hauptmenue) $('[data-menue]').onclick = () => { el.remove(); hauptmenue(); };
  const sterne = () => el.querySelectorAll('.rt-stern').forEach((s, i) => s.classList.toggle('an', !!tor.geloest[i]));
  const gold = (n) => { run.gold += n; tor.lohn += n; if (!probe) bump('stat-gold'); };

  function frage() {
    sterne();
    if (tor.nr >= tor.fragen.length) { schluss(); return; }
    const q = tor.fragen[tor.nr], r = RAETSEL.find((x) => x.id === q.id);
    if (!r) { tor.nr++; frage(); return; }
    tafel.innerHTML = `<small>${tor.nr + 1}. Rätsel von ${tor.fragen.length}</small><p>${r.f}</p>`;
    tuer.innerHTML = q.folge.map((i) => `<button class="rt-antwort" data-a="${i}" ${tor.versuch && i === q.falsch ? 'disabled' : ''}>${r.a[i]}</button>`).join('') + `<p class="rt-hinweis">${tor.versuch ? `<b>Tipp:</b> ${r.h}` : ''}</p>`;
    tuer.querySelectorAll('[data-a]').forEach((b) => { b.onclick = () => antwort(r, q, +b.dataset.a, b); });
  }
  function antwort(r, q, i, knopf) {
    const richtig = i === 0;
    if (!richtig && !tor.versuch) { // zweiter Versuch mit Tipp
      tor.versuch = 1; q.falsch = i;
      sichern();
      frage();
      tuer.classList.add('bebt');
      setTimeout(() => tuer.classList.remove('bebt'), 400);
      return;
    }
    const lohn = richtig ? TOR.gold[tor.versuch] : 0;
    if (!probe) {
      merkeAntwort(run, REGEL_GRUPPE[r.t] || 'rechtschreibung', richtig, !tor.versuch);
      G.PROFIL.torGesehen = [...(G.PROFIL.torGesehen || []).filter((x) => x !== r.id), r.id];
      saveProfil();
    }
    if (lohn) gold(lohn);
    tor.geloest[tor.nr] = richtig;
    tor.nr++; tor.versuch = 0;
    sichern();
    sterne();
    tuer.querySelectorAll('[data-a]').forEach((b) => { b.disabled = true; b.classList.toggle('richtig', b.dataset.a === '0'); });
    if (!richtig) knopf.classList.add('falsch');
    $('.rt-hinweis').innerHTML = richtig ? `Richtig! Ein Stern leuchtet auf. +${lohn} ${sym('gold')}` : `Richtig ist: <b>${r.a[0]}</b>. ${r.h}`;
    const w = document.createElement('button');
    w.className = 'btn primary'; w.dataset.weiter = ''; w.textContent = 'Weiter'; w.onclick = frage;
    tuer.append(w);
  }
  function schluss() {
    const n = tor.geloest.filter(Boolean).length, auf = n >= TOR.offenAb;
    if (auf && !tor.schatz) { tor.schatz = true; gold(TOR.schatz); sichern(); }
    el.classList.toggle('auf', auf);
    tafel.innerHTML = auf ? `<small>${n === 3 ? 'Alle Rätsel gelöst!' : 'Zwei Rätsel gelöst!'}</small><p>Das Tor der Zwergenmine öffnet sich.</p>`
      : `<small>${n ? 'Ein Rätsel gelöst' : 'Kein Rätsel gelöst'}</small><p>Das Tor bleibt heute zu. Auf der nächsten Reise kannst du es wieder versuchen.</p>`;
    tuer.innerHTML = `${tor.lohn ? `<p class="rt-lohn">${auf ? `Die Zwerge schenken dir ${TOR.schatz} Gold.<br>` : ''}<b>Insgesamt: +${tor.lohn} ${sym('gold')}</b></p>` : '<p class="rt-lohn">Kopf hoch! Die Tipps helfen dir beim nächsten Mal.</p>'}<button class="btn primary big" data-ende>Weiter</button>`;
    $('[data-ende]').onclick = zu_ende;
  }
  frage();
}
