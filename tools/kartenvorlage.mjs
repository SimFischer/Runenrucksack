// Zeichnet die Grundrisse der Minispiel-Karten (js/laufkarten.js) als Vorlagen-Skizze für die Bild-App:
//   node tools/kartenvorlage.mjs   →  assets/roh/vorlage-welt-<ort>.png (2400 × 1600)
// Die Skizze gibt man beim Erzeugen der gemalten Karte mit (Prompt in BILDER-OFFEN.md). Mit „--markiert“ zusätzlich
// Start (weiß), Stationen (gelb), Runen (blau) und Ork-Runden (rot) – nur zum Prüfen, nicht für die Bild-App.
import { writeFileSync, readFileSync } from 'node:fs';
import { openChrome } from './chrome.mjs';

const markiert = process.argv.includes('--markiert');
const quelle = readFileSync('js/laufkarten.js', 'utf8');
const chrome = await openChrome();
for (const ort of ['kleinwurzel', 'hrossmark', 'zwergenmine']) {
  const png = await chrome.run(`(async () => {
    const url = URL.createObjectURL(new Blob([${JSON.stringify(quelle)}], { type: 'text/javascript' }));
    const { KARTEN } = await import(url);
    const k = KARTEN['${ort}'];
    const c = document.createElement('canvas'); c.width = 2400; c.height = 1600;
    const g = c.getContext('2d'); g.scale(c.width / k.b, c.height / k.h);
    k.male(g);
    if (${markiert}) {
      const p = (x, y, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
      g.lineWidth = 12; g.strokeStyle = 'rgba(220,40,40,.8)';
      for (const o of k.gegner) { g.beginPath(); o.pfad.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (o.pfad.length > 2) g.closePath(); g.stroke(); }
      for (const [x, y] of k.runen) p(x, y, 34, '#2e86c1');
      for (const [x, y] of k.stellen) p(x, y, 48, '#f1c40f');
      p(k.start.x, k.start.y, 50, '#fff');
    }
    return c.toDataURL('image/png');
  })()`);
  const datei = `assets/roh/vorlage-welt-${ort}${markiert ? '-markiert' : ''}.png`;
  writeFileSync(datei, Buffer.from(png.split(',')[1], 'base64'));
  console.log(datei);
}
chrome.close();
