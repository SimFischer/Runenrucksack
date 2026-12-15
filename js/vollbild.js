// Vollbild: ein Knopf auf dem Startbildschirm, in jeder Kopfleiste (Laden, Kampf, Reisekarte, Minispiel) und im Menü. Es gibt ihn nur, wenn der Browser
// Vollbild kann und das Spiel nicht schon als App vom Home-Bildschirm läuft (dort ist ohnehin keine Browserleiste).
// Safari kennt auf älteren iPads nur die Namen mit „webkit“.
const wurzel = () => document.documentElement;
export const vollbildAn = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
const alsApp = () => navigator.standalone === true || (!vollbildAn() && ['standalone', 'fullscreen'].some((m) => matchMedia(`(display-mode: ${m})`).matches));
export const vollbildMoeglich = () => !alsApp() && !!(document.fullscreenEnabled || document.webkitFullscreenEnabled) && !!(wurzel().requestFullscreen || wurzel().webkitRequestFullscreen);

const ECKEN = { aus: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5', an: 'M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5' };
const symbol = () => `<svg class="vollbild-zeichen" viewBox="0 0 24 24" aria-hidden="true"><path d="${ECKEN[vollbildAn() ? 'an' : 'aus']}"/></svg>`;
const text = () => (vollbildAn() ? 'Vollbild beenden' : 'Vollbild');

// data-echt: Vollbild erlaubt der Browser nur bei einem echten Klick, nicht beim vorgezogenen aus fastTap (js/main.js)
export const vollbildMenueKnopf = () => (vollbildMoeglich() ? `<button class="btn menue-symbol" data-vollbild data-echt>${symbol()}<span>${text()}</span></button>` : '');

// Nur das Zeichen, für Kopfleisten, die erst im Spiel entstehen
export const vollbildSymbolKnopf = () => (vollbildMoeglich() ? `<button class="btn icon vollbild-knopf" data-vollbild data-echt aria-label="${text()}">${symbol()}</button>` : '');

async function umschalten() {
  try {
    if (vollbildAn()) await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else {
      const w = wurzel();
      await (w.requestFullscreen ? w.requestFullscreen({ navigationUI: 'hide' }) : w.webkitRequestFullscreen());
      await screen.orientation?.lock?.('landscape');
    }
  } catch { /* abgelehnt oder Drehsperre nicht möglich: Das Spiel läuft einfach weiter */ }
}

function auffrischen() {
  for (const b of document.querySelectorAll('[data-vollbild]')) {
    b.querySelector('path')?.setAttribute('d', ECKEN[vollbildAn() ? 'an' : 'aus']);
    const s = b.querySelector('span');
    if (s) s.textContent = text(); else b.setAttribute('aria-label', text());
  }
}

export function initVollbild() {
  for (const b of document.querySelectorAll('button.icon[data-vollbild]')) {
    b.innerHTML = symbol();
    b.hidden = !vollbildMoeglich();
  }
  document.addEventListener('click', (e) => { if (e.target.closest?.('[data-vollbild]')) umschalten(); });
  for (const art of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(art, auffrischen);
}
