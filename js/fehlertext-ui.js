// Fehlertext am Morgen (statt eines Briefs, js/fehlertext.js): links Pips Schreibheft, rechts die Tafel.
// Ein Fehler ist gefunden, wenn das Kind das falsche Wort antippt; dann wählt es die richtige Schreibweise.
// Ein falsch angetipptes Wort oder eine falsche Verbesserung zählt als Fehlversuch für diesen Satz.
import { G, save, saveProfil, emit } from './state.js';
import { merkeAntwort } from './fortschritt.js';
import { aufgabenStand, verbucheAufgabe } from './aufgaben/wahl.js';
import { wortschatz, einstellungen, REGEL_GRUPPE } from './aufgaben/spiel.js';
import { erzeugeFehlertext, fehlertextGold } from './fehlertext.js';
import { bump, toast } from './ui.js';
import { sym, FENWICK } from './symbole.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

// Heute schon einer? (bleibt beim Neuladen derselbe)
function fehlertextHeute() {
  const run = G.run;
  if (run.fehlertext?.tag === run.day) return run.fehlertext;
  const f = erzeugeFehlertext({ themen: G.THEMEN, ws: wortschatz(), profil: G.PROFIL, einst: einstellungen(), benutzt: aufgabenStand(run).benutzt });
  if (!f) return null;
  run.fehlertext = { tag: run.day, saetze: f.saetze, fertig: [], fehl: f.saetze.map(() => 0) };
  save();
  return run.fehlertext;
}

// Gibt false zurück, wenn sich heute kein Fehlertext bauen lässt (dann kommt ein Brief oder eine Begegnung)
export function zeigeFehlertext(fertig) {
  const ft = fehlertextHeute();
  if (!ft) return false;
  const box = document.createElement('div');
  box.id = 'brief-layer';
  box.className = 'fehlertext';
  document.body.append(box);
  let offen = null, rueck = '';
  const n = ft.saetze.length, gefunden = () => ft.fertig.length;

  const satzHtml = (s, si) => s.woerter.map((w, wi) => {
    const fertigHier = ft.fertig.includes(si) && wi === s.ziel;
    const text = wi === s.ziel ? (s.vor || '') + (fertigHier ? s.richtig : w) + (s.nach || '') : w;
    const ende = wi === s.woerter.length - 1 ? esc(s.satzEnde) : '';
    return `<button class="ft-wort${fertigHier ? ' verbessert' : ''}${offen === si && wi === s.ziel ? ' gewaehlt' : ''}" data-s="${si}" data-w="${wi}" ${fertigHier ? 'disabled' : ''}>${esc(text)}${ende}</button>`;
  }).join(' ');

  const zeichne = () => {
    const s = offen !== null ? ft.saetze[offen] : null;
    const alle = gefunden() === n;
    box.innerHTML = `
      <div class="brief-offen">
        <article class="brief-text pergament ft-heft"><p class="brief-von">Pips Schreibheft</p>
          <ol class="ft-saetze">${ft.saetze.map((x, i) => `<li>${satzHtml(x, i)}</li>`).join('')}</ol></article>
        <section class="brief-fragen tafel">
          <p class="ft-fenwick"><img src="${FENWICK[alle ? 'jubelt' : 'erklaert']}" alt=""><span><b>Fenwick:</b> ${alle
            ? 'Alle Fehler verbessert! Pip bedankt sich bei dir.'
            : `Mein Lehrling Pip hat geübt. In jedem Satz steckt <b>ein Fehler</b>. Tippe das falsche Wort an und verbessere es.`}</span></p>
          <p class="brief-zahl">${sym('stern')} Verbessert: <b>${gefunden()} von ${n}</b></p>
          ${s ? `<h3 class="brief-frage">Wie schreibt man „${esc(s.woerter[s.ziel])}“ richtig?</h3>
            <div class="brief-antworten">${s.optionen.map((o) => `<button class="btn opt-btn" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>` : ''}
          ${rueck}
          ${alle ? `<div class="row"><button class="btn primary big" data-weiter>Weiter</button></div>` : ''}
        </section>
      </div>`;
    box.querySelectorAll('.ft-wort:not([disabled])').forEach((b) => { b.onclick = () => tippe(+b.dataset.s, +b.dataset.w, b); });
    box.querySelectorAll('[data-o]').forEach((b) => { b.onclick = () => verbessere(b.dataset.o); });
    box.querySelector('[data-weiter]')?.addEventListener('click', schluss);
  };

  function tippe(si, wi, el) {
    const s = ft.saetze[si];
    if (wi === s.ziel) { offen = si; rueck = ''; zeichne(); return; }
    ft.fehl[si]++;
    el.classList.remove('daneben'); void el.offsetWidth; el.classList.add('daneben');
    const r = box.querySelector('.ft-rueck') || document.createElement('p');
    r.className = 'af-rueck falsch ft-rueck';
    r.textContent = `„${s.woerter[wi]}“ ist richtig geschrieben. Lies den Satz noch einmal genau.`;
    box.querySelector('.brief-fragen').append(r);
    save();
  }

  function verbessere(o) {
    const si = offen, s = ft.saetze[si];
    if (o !== s.richtig) {
      ft.fehl[si]++;
      rueck = `<p class="af-rueck falsch">Noch nicht. Probier die andere Schreibweise.</p>`;
      zeichne(); save(); return;
    }
    ft.fertig.push(si);
    offen = null;
    rueck = `<p class="af-rueck richtig">✓ Richtig! ${s.merke || ''}</p>`; // Merkhilfen aus den eigenen Daten (mit <b>)
    zeichne(); save();
  }

  function schluss() {
    const run = G.run, einst = einstellungen();
    const erste = ft.fehl.filter((f) => f === 0).length;
    const gold = fehlertextGold(erste, n, erste === n);
    if (!ft.verbucht) {
      ft.verbucht = true;
      ft.saetze.forEach((s, i) => {
        const ersterVersuch = ft.fehl[i] === 0;
        run.lernen ||= { richtig: 0, falsch: 0 };
        run.lernen.richtig++;
        run.lernen.falsch += ft.fehl[i];
        merkeAntwort(run, REGEL_GRUPPE[s.thema] || 'rechtschreibung', true, ersterVersuch);
        verbucheAufgabe({ run, profil: G.PROFIL, aufgabe: { thema: s.thema, stufe: s.stufe, format: 'fehler', wort: s.wort }, ergebnis: { richtig: true, ersterVersuch }, min: einst.min?.[s.thema] });
        emit('aufgabeFertig', { thema: s.thema, stufe: s.stufe, richtig: true, ersterVersuch });
      });
      if (gold) { run.gold += gold; bump('stat-gold'); toast(`Pips Schreibheft: +${gold} Gold${erste === n ? ' (alles gleich richtig!)' : ''}`); }
      saveProfil(); save();
    }
    box.remove();
    fertig();
  }

  zeichne();
  return true;
}

