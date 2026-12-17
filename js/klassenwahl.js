// „In welcher Klasse bist du?“: beim ersten Start und über den Knopf im Startmenü. Die Wahl steht im Profil auf diesem
// iPad (G.PROFIL.klassenstufe) und ändert nur die Aufgaben, nicht die Reise (siehe KLASSENSTUFEN in aufgaben/wahl.js).
import { G, saveProfil } from './state.js';
import { KLASSENSTUFEN, STANDARD_KLASSE } from './aufgaben/wahl.js';

export const klassenName = () => KLASSENSTUFEN.find((k) => k.id === (G.PROFIL?.klassenstufe || STANDARD_KLASSE)).name;

export function zeigeKlassenwahl(fertig) {
  document.getElementById('klassen-wahl')?.remove();
  const box = document.createElement('div'), jetzt = G.PROFIL.klassenstufe;
  box.id = 'klassen-wahl';
  box.className = 'code-ebene';
  box.innerHTML = `<div class="code-card">
      <h2>In welcher Klasse bist du?</h2>
      <p>Danach richten sich die Aufgaben. Du kannst die Klasse im Startmenü jederzeit ändern.</p>
      <div class="kw-karten">${KLASSENSTUFEN.map((k) => `<button class="kw-karte${k.id === jetzt ? ' an' : ''}" data-klasse="${k.id}"><b>${k.name}</b><span>${k.text}</span></button>`).join('')}</div>
      ${jetzt ? '<div class="row"><button class="btn" data-zu>Nicht ändern</button></div>' : ''}
    </div>`;
  document.body.append(box);
  box.querySelectorAll('[data-klasse]').forEach((b) => {
    b.onclick = () => { G.PROFIL.klassenstufe = +b.dataset.klasse; saveProfil(); box.remove(); fertig(); };
  });
  box.querySelector('[data-zu]')?.addEventListener('click', () => box.remove());
}

// Vor dem ersten Spiel fragen, danach nie wieder von selbst
export function klassenwahlFalls(fertig) {
  if (G.PROFIL.klassenstufe || G.ohneUebergang) fertig();
  else zeigeKlassenwahl(fertig);
}
