// „Für Lehrkräfte“ im Startmenü: geschützt mit dem Code aus lehrkraft.json. Themen an/aus und die höchste
// Stufe je Thema wählen; daraus entsteht ein Klassen-Code (THEMEN-…), den die Kinder bei „Heldencode eingeben“
// eintippen. Die Einstellung steht danach im Profil auf diesem Gerät (nicht im Heldencode).
import { G, saveProfil } from './state.js';
import { klassenCode, registryAus, saeubern } from './code.js';
import { STANDARD_MAX, themenDer } from './aufgaben/wahl.js';
import { klassenName } from './klassenwahl.js';
import { toast } from './ui.js';
import { sym } from './symbole.js';
import { zeigeSiegelPruefung } from './wochenrune-ui.js';
import { starteRunen } from './minispiel.js';
import { KARTEN } from './laufkarten.js';
import { newRun, RUNEN_MORGEN } from './logic.js';
import { stufenDer, STUFEN_NAMEN } from './runen.js';
import { zeigeRaetseltor } from './raetseltor.js';

const reg = () => registryAus(G.REGISTRY);

function ebene(html) {
  document.getElementById('lk-layer')?.remove();
  const box = document.createElement('div');
  box.id = 'lk-layer';
  box.className = 'code-ebene';
  box.innerHTML = `<div class="code-card lk-card">${html}</div>`;
  document.body.append(box);
  return box;
}

export function zeigeLehrkraft() {
  const box = ebene(`
    <h2>${sym('eule')} Für Lehrkräfte</h2>
    <p>Bitte den Lehrkraft-Code eingeben.</p>
    <input class="code-input" type="text" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false">
    <p class="code-meldung" hidden>Der Code stimmt nicht.</p>
    <div class="row"><button class="btn primary big" data-ok>Weiter</button><button class="btn" data-zurueck>Zurück</button></div>`);
  const input = box.querySelector('.code-input');
  const pruefe = () => {
    if (G.LEHRKRAFT?.code && saeubern(input.value) === saeubern(G.LEHRKRAFT.code)) einstellungen();
    else box.querySelector('.code-meldung').hidden = false;
  };
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') pruefe(); });
  box.querySelector('[data-ok]').onclick = pruefe;
  box.querySelector('[data-zurueck]').onclick = () => box.remove();
  setTimeout(() => input.focus(), 50);
}

const standard = () => Object.fromEntries(G.THEMEN.themen.map((t) => [t.id, STANDARD_MAX]));
const STUFEN = [['Aus', 0], ['★', 1], ['★★', 2], ['★★★', 3]];

function einstellungen() {
  const sichtbar = themenDer(G.THEMEN, G.PROFIL.klassenstufe); // nur Themen der gewählten Klassenstufe
  const themen = { ...standard(), ...(G.PROFIL.klasse?.themen || {}) };
  let kapitel2 = G.PROFIL.klasse?.kapitel >= 2; // Kapitel 2 für alle frei
  let wege = G.PROFIL.klasse?.wege !== false; // Wege auf der Reisekarte
  const box = ebene(`
    <h2>${sym('eule')} Themen für die Klasse</h2>
    <p class="lk-text">Klassenstufe: ${klassenName()}. Schalten Sie Themen aus oder begrenzen Sie die höchste Stufe. Ohne Klassen-Code gelten alle Themen mit Stufe 1–3.</p>
    <div class="lk-liste"></div>
    <div class="lk-code"></div>
    <div class="row">
      <button class="btn primary" data-uebernehmen>Auf diesem iPad übernehmen</button>
      <button class="btn" data-standard>Standard</button>
      <button class="btn" data-ohne>Ohne Klasse</button>
      <button class="btn" data-woche>Rune der Woche prüfen</button>
      <button class="btn" data-minispiel>Minispiel ausprobieren</button>
      <button class="btn" data-zu>Schließen</button>
    </div>`);
  const liste = box.querySelector('.lk-liste');
  const zeichne = () => {
    liste.innerHTML = sichtbar.map((t) => {
      const max = themen[t.id];
      return `<div class="lk-zeile${max ? '' : ' aus'}">
        <span class="lk-name"><span><b>${t.name}</b></span><small>${max ? `bis Stufe ${max}: ${t.stufen[max - 1].text}` : 'ausgeschaltet'}</small></span>
        <span class="lk-wahl">${STUFEN.map(([text, s]) => `<button class="btn small${s === max ? ' primary' : ''}" data-thema="${t.id}" data-stufe="${s}">${text}</button>`).join('')}</span>
      </div>`;
    }).join('') + `<div class="lk-zeile${wege ? '' : ' aus'}"><span class="lk-name"><span><b>Wege auf der Reisekarte</b></span><small>${wege ? 'Die Kinder wählen jeden Morgen selbst den nächsten Halt.' : 'Es gibt nur einen Weg mit Begegnungen und Briefen.'}</small></span>
        <span class="lk-wahl"><button class="btn small${wege ? '' : ' primary'}" data-wege="0">Aus</button><button class="btn small${wege ? ' primary' : ''}" data-wege="1">An</button></span></div>
      <div class="lk-zeile"><span class="lk-name"><span><b>Kapitel 2: ${G.KAPITEL[1].name}</b></span><small>${kapitel2 ? 'Alle Kinder können die Zwergenminen sofort spielen.' : 'Frei, sobald ein Kind Kapitel 1 geschafft hat.'}</small></span>
        <span class="lk-wahl"><button class="btn small${kapitel2 ? '' : ' primary'}" data-kap="0">Nach Kapitel 1</button><button class="btn small${kapitel2 ? ' primary' : ''}" data-kap="1">Für alle</button></span></div>`;
    const code = klassenCode({ themen, wege, ...(kapitel2 ? { kapitel: 2 } : {}) }, reg());
    const an = sichtbar.filter((t) => themen[t.id]).length;
    box.querySelector('.lk-code').innerHTML = `<p>Klassen-Code (${an} von ${sichtbar.length} Themen an):</p>
      <div class="code-text lk-code-text">${code.split('-').map((g) => `<span>${g}</span>`).join('')}</div>
      <p class="muted">Die Kinder tippen ihn im Startmenü bei „Heldencode“ ein. Er wird auf ihrem iPad gespeichert.</p>`;
    liste.querySelectorAll('[data-kap]').forEach((b) => { b.onclick = () => { kapitel2 = b.dataset.kap === '1'; zeichne(); }; });
    liste.querySelectorAll('[data-wege]').forEach((b) => { b.onclick = () => { wege = b.dataset.wege === '1'; zeichne(); }; });
    liste.querySelectorAll('[data-thema]').forEach((b) => {
      b.onclick = () => { themen[b.dataset.thema] = +b.dataset.stufe; zeichne(); };
    });
  };
  zeichne();
  box.querySelector('[data-standard]').onclick = () => { Object.assign(themen, standard()); wege = true; kapitel2 = false; zeichne(); };
  box.querySelector('[data-woche]').onclick = () => zeigeSiegelPruefung(einstellungen);
  box.querySelector('[data-minispiel]').onclick = () => minispielWahl();
  box.querySelector('[data-uebernehmen]').onclick = () => {
    G.PROFIL.klasse = { themen: { ...themen }, ...(wege ? {} : { wege: false }), ...(kapitel2 ? { kapitel: 2 } : {}) };
    saveProfil();
    toast('Die Themen gelten jetzt auf diesem iPad.');
    box.remove();
  };
  box.querySelector('[data-ohne]').onclick = () => {
    G.PROFIL.klasse = null;
    saveProfil();
    toast('Ohne Klasse: alle Themen, Stufe 1–3.');
    box.remove();
  };
  box.querySelector('[data-zu]').onclick = () => box.remove();
}

// Minispiel „Die verstreuten Runen“ ausprobieren: jede Karte mit jeder Stufe. Läuft in einem Probe-Lauf
// (erste Heldenfigur, Start-Rucksack); der echte Lauf bleibt unberührt, es wird nichts gespeichert und kein Gold verbucht.
function minispielWahl() {
  const stufen = stufenDer(G.PROFIL.klassenstufe); // die Stufen der gewählten Klassenstufe
  let ort = 'kleinwurzel', stufe = stufen[0], tier = 'igel';
  const box = ebene(`
    <h2>${sym('stern')} Minispiel ausprobieren</h2>
    <p class="lk-text">„Die verstreuten Runen“ kommt einmal je Reise: auf der ersten Reise in Kleinwurzel (nach Tag ${RUNEN_MORGEN[0] - 1}), auf der zweiten in der Hrossmark (nach Tag ${RUNEN_MORGEN[1] - 1}), dann abwechselnd. In Kapitel 2 geht es in die Zwergenmine. Hier können Sie jede Karte mit jeder Stufe ausprobieren. Es wird nichts gespeichert.</p>
    <div class="lk-zeile"><span class="lk-name"><b>Karte</b></span><span class="lk-wahl" data-gruppe="ort">${Object.values(KARTEN).map((k) => `<button class="btn small" data-wert="${k.id}">${k.name}</button>`).join('')}</span></div>
    <div class="lk-zeile"><span class="lk-name"><b>Stufe</b></span><span class="lk-wahl lk-stufen" data-gruppe="stufe">${stufen.map((s) => `<button class="btn small" data-wert="${s}">${STUFEN_NAMEN[s]}</button>`).join('')}</span></div>
    <div class="lk-zeile"><span class="lk-name"><b>Begleiter</b></span><span class="lk-wahl" data-gruppe="tier">${G.BEGLEITER.map((b) => `<button class="btn small" data-wert="${b.id}">${b.name}</button>`).join('')}</span></div>
    <div class="row"><button class="btn primary big" data-los>Los!</button><button class="btn" data-tor>Rätseltor ausprobieren</button><button class="btn" data-zurueck>Zurück</button></div>`);
  const markiere = () => {
    box.querySelectorAll('[data-gruppe="ort"] [data-wert]').forEach((b) => b.classList.toggle('primary', b.dataset.wert === ort));
    box.querySelectorAll('[data-gruppe="stufe"] [data-wert]').forEach((b) => b.classList.toggle('primary', b.dataset.wert === String(stufe)));
    box.querySelectorAll('[data-gruppe="tier"] [data-wert]').forEach((b) => b.classList.toggle('primary', b.dataset.wert === tier));
  };
  box.querySelectorAll('[data-gruppe] [data-wert]').forEach((b) => {
    b.onclick = () => { const g = b.closest('[data-gruppe]').dataset.gruppe; if (g === 'ort') ort = b.dataset.wert; else if (g === 'tier') tier = b.dataset.wert; else stufe = stufen.find((s) => String(s) === b.dataset.wert); markiere(); };
  });
  markiere();
  box.querySelector('[data-zurueck]').onclick = () => einstellungen();
  // Das Rätseltor (im Spiel am Morgen von Tag 7) mit drei Rätseln aus den eingeschalteten Themen
  box.querySelector('[data-tor]').onclick = () => {
    box.remove();
    const echt = G.run;
    G.run = newRun(G.ITEMS, G.KAPITEL[0].gebiete, { hero: G.HEROES[0], fates: G.FATES, freieItems: [] });
    zeigeRaetseltor(() => { G.run = echt; minispielWahl(); }, { probe: true });
  };
  box.querySelector('[data-los]').onclick = () => {
    box.remove();
    const echt = G.run;
    G.run = newRun(G.ITEMS, G.KAPITEL[0].gebiete, { hero: G.HEROES[0], fates: G.FATES, freieItems: [] });
    G.run.begleiter = tier;
    G.run.day = stufe === stufen[0] ? RUNEN_MORGEN[0] : RUNEN_MORGEN[1];
    starteRunen(() => { G.run = echt; minispielWahl(); }, { ort, stufe, probe: true });
  };
}
