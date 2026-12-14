// Zeichnet die Grundrisse der Minispiel-Karten (js/laufkarten.js) als Vorlagen-Skizze für die Bild-App:
//   node tools/kartenvorlage.mjs   →  assets/roh/vorlage-welt-<ort>.png (2400 × 1600)
// Die Skizze gibt man beim Erzeugen der gemalten Karte mit (Prompt in BILDER-OFFEN.md). Mit „--markiert“ zusätzlich
// Start (weiß), Stationen (gelb), Runen (blau) und Ork-Runden (rot) – nur zum Prüfen, nicht für die Bild-App.
// Mit „--pruefen“: die gemalte Karte (assets/roh/ui/welt-<ort>.png) mit den Hindernissen als rote Rahmen darüber –
// so sieht man, ob Bild und Spiel zusammenpassen (assets/roh/pruefung-welt-<ort>.png, nicht einchecken).
import { writeFileSync, readFileSync } from 'node:fs';
import { openChrome } from './chrome.mjs';

const markiert = process.argv.includes('--markiert');
const pruefen = process.argv.includes('--pruefen');
const quelle = readFileSync('js/laufkarten.js', 'utf8');
const chrome = await openChrome();
for (const ort of ['kleinwurzel', 'hrossmark', 'zwergenmine']) {
  const bild = pruefen ? 'data:image/png;base64,' + readFileSync(`assets/roh/ui/welt-${ort}.png`).toString('base64') : '';
  const png = await chrome.run(`(async () => {
    const url = URL.createObjectURL(new Blob([${JSON.stringify(quelle)}], { type: 'text/javascript' }));
    const { KARTEN } = await import(url);
    const k = KARTEN['${ort}'];
    const c = document.createElement('canvas'); c.width = 2400; c.height = 1600;
    const g = c.getContext('2d'); g.scale(c.width / k.b, c.height / k.h);
    if (${pruefen}) {
      const im = new Image(); im.src = '${bild}'; await im.decode();
      g.drawImage(im, 0, 0, k.b, k.h);
      g.lineWidth = 10; g.strokeStyle = 'rgba(255,0,0,.85)';
      for (const [x, y, w, h] of k.hindernisse) g.strokeRect(x, y, w, h);
    } else k.male(g);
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
  const datei = pruefen ? `assets/roh/pruefung-welt-${ort}.png` : `assets/roh/vorlage-welt-${ort}${markiert ? '-markiert' : ''}.png`;
  writeFileSync(datei, Buffer.from(png.split(',')[1], 'base64'));
  console.log(datei);
}
chrome.close();
