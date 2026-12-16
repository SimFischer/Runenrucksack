// Aufgaben-Fenster: zeigt eine Aufgabe (klein direkt am Item oder groß in der Mitte), nimmt die Antwort an,
// zeigt nach jeder Antwort eine kurze Erklärung mit Merkhilfe. Falsch: neuer Versuch – ab dem zweiten
// kostet jeder 1 Gold (im Tutorial nicht). Mit opts.naechste(alteAufgabe) kommt nach einem Fehlversuch eine neue
// Aufgabe zur selben Regel statt derselben mit ausgegrauter Antwort – so hilft bloßes Durchprobieren nicht weiter.
// Ergebnis als Promise: { richtig, ersterVersuch, versuche, abgebrochen, trotzdem, aufgabe (die zuletzt gestellte), ersetzt }.
import { FORMATE } from './formate/index.js';
import { sym } from '../symbole.js';
import { nebenRucksack } from '../ui.js';

let offen = null; // Abbruch des gerade offenen Fensters
const sterne = (s) => '★'.repeat(s) + `<i>${'☆'.repeat(3 - s)}</i>`;

// Mit Anker-Item im Spielfeld liegt das Fenster neben dem Rucksack (über Lager und Infobereich);
// die beteiligten Items (opts.beteiligt, sonst der Anker) leuchten und sind mit dem Fenster verbunden.
// opts: { anker, beteiligt, kopf, titel, stufe, zahle() → bool, gold() → Zahl, tutorial, nein (Text) , trotzdem (bool), onRegel(id) }
export function stelleAufgabe(a, opts = {}) {
  let format = FORMATE[a.format];
  const ersetzt = []; // Aufgaben, die nach einem Fehlversuch durch eine neue ersetzt wurden
  return new Promise((fertig) => {
    let versuche = 0, vorher = null, pleite = false, euleText = '';
    offen?.(); // ein noch offenes Fenster nicht hängen lassen: gilt als abgebrochen
    const ebene = document.createElement('div');
    ebene.id = 'aufgabe';
    const karte = document.createElement('div');
    karte.className = 'af-fenster';
    karte.dataset.tut = 'fenster';
    ebene.append(karte);
    document.body.append(ebene);
    const ankerRect = opts.anker?.getBoundingClientRect?.() || null;

    const schliessen = (ergebnis) => { if (offen === abbrechen) offen = null; ebene.remove(); fertig({ ...ergebnis, aufgabe: a, ersetzt }); };
    const abbrechen = () => schliessen({ abgebrochen: true, versuche });
    offen = abbrechen;

    let gross = true;
    const zeichne = () => {
      gross = format.gross(a) || !opts.anker; // ohne Item als Anker: in der Mitte (nach einem Fehler kann das Format wechseln)
      ebene.className = gross ? 'af-gross' : 'af-klein';
      const extra = versuche > 0 && !opts.tutorial;
      const kosten = opts.einVersuch ? 'Nur ein Versuch!' : opts.tutorial ? (versuche ? 'Probier es noch einmal!' : '') : extra ? `Nächster Versuch: 1 ${sym('gold')} (du hast ${opts.gold?.() ?? 0})` : 'Erster Versuch frei';
      karte.innerHTML = `
        <div class="af-kopf">${opts.kopf || ''}<span class="af-titel">${opts.titel || ''}${a.stufe ? ` <span class="af-stufe" title="Stufe ${a.stufe}">${sterne(a.stufe)}</span>` : ''}</span></div>
        <div class="af-frage">${a.frage}</div>
        <div class="af-inhalt"></div>
        ${vorher ? `<p class="af-rueck falsch">✗ ${vorher.merke || a.merke}${vorher.neu ? '<br><b>Jetzt eine neue Aufgabe zur selben Regel.</b>' : ''}</p>` : ''}
        ${pleite ? '<p class="af-rueck falsch">Kein Gold mehr für einen weiteren Versuch.</p>' : ''}
        ${euleText ? `<p class="af-eule"><img src="assets/ui/begleiter/eule.webp" alt=""> ${euleText}</p>` : ''}
        <div class="af-fuss"><span class="cost">${kosten}</span>
          ${pleite && opts.trotzdem ? '<button class="btn small primary" data-trotzdem>Trotzdem verbinden</button>' : ''}
          ${opts.eule && !euleText ? '<button class="btn small" data-eule><img class="sym" src="assets/ui/begleiter/eule.webp" alt=""> Eule fragen</button>' : ''}
          ${opts.nein ? `<button class="btn small quick-no" data-nein>${opts.nein}</button>` : ''}</div>`;
      // Nach einer neuen Aufgabe zählt die alte Antwort nicht mehr – sonst lägen beim Sortieren schon alle Karten
      // in den Kisten (nach der alten Lösung) und es gäbe nichts mehr anzutippen.
      if (!pleite) format.darstelle(karte.querySelector('.af-inhalt'), a, melde, vorher?.neu ? null : vorher);
      karte.querySelector('[data-nein]')?.addEventListener('click', () => schliessen({ abgebrochen: true, versuche }));
      karte.querySelector('[data-eule]')?.addEventListener('click', () => { euleText = opts.eule.text; opts.eule.nutzen(); zeichne(); });
      karte.querySelector('[data-trotzdem]')?.addEventListener('click', () => schliessen({ richtig: false, trotzdem: true, versuche }));
      karte.dataset.lage = versuche ? 'falsch' : 'offen'; // wer die Aufgabe stellt, reagiert darauf (Pose im Kopf)
      platziere();
    };

    const platziere = () => {
      ebene.classList.add('af-neben');
      if (opts.anker && !format.breit && nebenRucksack(ebene, karte, opts.beteiligt || [opts.anker])) {
        if (karte.scrollHeight <= karte.clientHeight + 2) return;
        gross = true; // passt neben dem Rucksack nicht ohne Scrollen: lieber groß in der Mitte
        ebene.className = 'af-gross';
      }
      ebene.classList.remove('af-neben');
      karte.classList.remove('neben');
      ebene.querySelector('.af-linien')?.remove();
      karte.style.maxWidth = karte.style.maxHeight = '';
      if (gross || !ankerRect) { karte.style.left = ''; karte.style.top = ''; karte.classList.remove('unten'); return; }
      const m = 8, cw = karte.offsetWidth, ch = karte.offsetHeight;
      let left = ankerRect.left + ankerRect.width / 2 - cw / 2, top = ankerRect.top - ch - 14, unten = false;
      if (top < m) { top = ankerRect.bottom + 14; unten = true; }
      left = Math.max(m, Math.min(innerWidth - cw - m, left));
      top = Math.max(m, Math.min(innerHeight - ch - m, top));
      karte.style.left = left + 'px';
      karte.style.top = top + 'px';
      karte.classList.toggle('unten', unten);
    };

    const melde = (antwort) => {
      if (versuche > 0 && !opts.tutorial && !opts.zahle?.()) { pleite = true; zeichne(); return; }
      versuche++;
      const r = format.pruefe(a, antwort);
      opts.onRegel?.(a.regel);
      if (r.richtig) { geschafft(); return; }
      if (opts.einVersuch) { leiderNicht(); return; }
      const neu = !opts.tutorial && opts.naechste?.(a);
      if (neu) {
        // Neue Aufgabe statt Ausschlussverfahren: die Merkhilfe der alten bleibt sichtbar
        ersetzt.push(a);
        vorher = { antwort, falsch: [], merke: a.merke, neu: true };
        a = neu;
        format = FORMATE[a.format];
      } else {
        vorher = { antwort, falsch: [...(vorher?.falsch || []), ...(r.falsch || [])] };
        if (a.format === 'sortieren' || a.format === 'paare') vorher.falsch = r.falsch || [];
      }
      opts.onFalsch?.();
      zeichne();
    };

    // Nur ein Versuch (Ork-Rüstung): Erklärung zeigen, dann weiter.
    const leiderNicht = () => {
      karte.dataset.lage = 'falsch';
      karte.innerHTML = `
        <div class="af-kopf">${opts.kopf || ''}<span class="af-titel">${opts.titel || ''}</span></div>
        <p class="af-rueck falsch">✗ Leider nicht.</p>
        <p class="af-merke">${a.merke}</p>
        <div class="af-fuss"><button class="btn primary" data-weiter>Weiter</button></div>`;
      platziere();
      karte.querySelector('[data-weiter]').onclick = () => schliessen({ richtig: false, ersterVersuch: false, versuche });
    };

    const geschafft = () => {
      karte.dataset.lage = 'richtig';
      karte.innerHTML = `
        <div class="af-kopf">${opts.kopf || ''}<span class="af-titel">${opts.titel || ''}</span></div>
        <p class="af-rueck richtig">✓ ${versuche === 1 ? 'Richtig – gleich beim ersten Versuch!' : 'Richtig!'}</p>
        <p class="af-merke">${a.merke}</p>
        <div class="af-fuss"><button class="btn primary" data-weiter>Weiter</button></div>`;
      platziere();
      const zu = setTimeout(weiter, 4500);
      function weiter() { clearTimeout(zu); schliessen({ richtig: true, ersterVersuch: versuche === 1, versuche }); }
      karte.querySelector('[data-weiter]').onclick = weiter;
    };

    zeichne();
  });
}
