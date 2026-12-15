// Zeichnet die Skizze für die gemalte Reisekarte mit festem Wegenetz (Prompt in WEGE.md):
//   node tools/wegvorlage.mjs              →  assets/roh/vorlage-reisekarte.png (1920 × 1080)
//   node tools/wegvorlage.mjs --pruefen    →  assets/roh/pruefung-reisekarte.png: Wege und Plätze über der gemalten Karte (nicht einchecken)
import { writeFileSync, readFileSync } from 'node:fs';
import { openChrome } from './chrome.mjs';

// Plätze je Tag (Bahn oben, Mitte, unten) in px; Tag 1, 5 und 10 haben nur einen
export const PLAETZE = {
  1: [[125, 600]],
  2: [[335, 330], [350, 590], [320, 845]], 3: [[545, 285], [565, 545], [530, 825]], 4: [[750, 345], [770, 600], [735, 850]],
  5: [[960, 560]],
  6: [[1140, 310], [1150, 570], [1135, 830]], 7: [[1320, 350], [1330, 600], [1310, 860]],
  8: [[1495, 300], [1510, 555], [1490, 820]], 9: [[1665, 395], [1680, 625], [1660, 855]],
  10: [[1835, 520]],
};
// Feste Verbindungen von einem Tag zum nächsten: [von, nach]. Kein Weg kreuzt einen anderen.
export const KANTEN = {
  1: [[0, 0], [0, 1], [0, 2]], 2: [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2]], 3: [[0, 0], [0, 1], [1, 1], [2, 1], [2, 2]], 4: [[0, 0], [1, 0], [2, 0]],
  5: [[0, 0], [0, 1], [0, 2]], 6: [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2]], 7: [[0, 0], [0, 1], [1, 1], [2, 1], [2, 2]],
  8: [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2]], 9: [[0, 0], [1, 0], [2, 0]],
};
const weg = ([x1, y1], [x2, y2]) => { const d = (x2 - x1) * 0.45; return `M${x1} ${y1} C${x1 + d} ${y1} ${x2 - d} ${y2} ${x2} ${y2}`; };
const wege = Object.entries(KANTEN).flatMap(([t, l]) => l.map(([a, b]) => weg(PLAETZE[t][a], PLAETZE[+t + 1][b])));
const plaetze = Object.entries(PLAETZE).flatMap(([t, l]) => l.map((p) => [...p, ['5', '10'].includes(t) ? 58 : 46]));

const pruefen = process.argv.includes('--pruefen');
const baum = (x, y, f, r = 26) => `<path d="M${x} ${y + r * 1.5}v-${r}" stroke="#5a3b20" stroke-width="9"/><circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const haus = (x, y, b, h, f) => `<rect x="${x - b / 2}" y="${y}" width="${b}" height="${h}" fill="#c99a5b"/><path d="M${x - b / 2 - 14} ${y}L${x} ${y - h}L${x + b / 2 + 14} ${y}Z" fill="${f}"/>`;
const reihe = (l, f, r) => l.map(([x, y]) => baum(x, y, f, r)).join('');
const landschaft = `
  <defs><linearGradient id="land"><stop offset="0" stop-color="#a8d468"/><stop offset=".19" stop-color="#8fc458"/><stop offset=".25" stop-color="#3f6b3c"/><stop offset=".43" stop-color="#2f5536"/>
    <stop offset=".49" stop-color="#8eb75a"/><stop offset=".55" stop-color="#dcc063"/><stop offset=".72" stop-color="#d3ae5c"/><stop offset=".79" stop-color="#94866f"/><stop offset=".88" stop-color="#5d5560"/><stop offset="1" stop-color="#3a333f"/></linearGradient></defs>
  <rect width="1920" height="1080" fill="url(#land)"/>
  <path d="M430 150L520 25L600 120L690 10L800 150Z" fill="#8b9097"/><path d="M1380 190L1460 60L1540 170Z" fill="#8a8178"/><path d="M1560 210L1640 60L1730 190L1800 40L1920 150V0H1560Z" fill="#4a424d"/>
  <path d="M900 0C990 160 870 330 960 560S880 880 985 1080" fill="none" stroke="#5fb0dd" stroke-width="74"/>
  ${[[70, 330], [190, 250]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="85" ry="55" fill="#5f9a3a"/><circle cx="${x}" cy="${y + 18}" r="25" fill="#2f7d3a"/>`).join('')}
  <ellipse cx="130" cy="850" rx="100" ry="60" fill="#5f9a3a"/><circle cx="130" cy="870" r="28" fill="#d9a520"/>
  ${haus(200, 1000, 70, 50, '#b5523a')}${reihe([[60, 170], [300, 160], [60, 1000], [400, 990]], '#6fae3f', 30)}
  ${reihe([[470, 190], [560, 170], [650, 200], [740, 190], [820, 210], [450, 430], [655, 430], [860, 440], [660, 690], [455, 700], [850, 730], [430, 960], [520, 985], [610, 955], [700, 985], [800, 965]], '#1f4527', 40)}
  ${haus(1180, 130, 170, 60, '#e0b23c')}${haus(1330, 170, 80, 40, '#e0b23c')}
  <g fill="#7a4a26">${[[1160, 985], [1250, 1010], [1345, 975]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="32" ry="17"/><circle cx="${x + 32}" cy="${y - 18}" r="11"/>`).join('')}</g>
  <path d="M1440 1010L1480 930L1530 1010ZM1570 1020L1600 950L1650 1020ZM1400 460L1420 420L1440 460ZM1585 490L1605 450L1625 490Z" fill="#6d655f"/>
  <path d="M1775 400V190L1795 150L1815 190V250H1850V130L1873 70L1896 130V400Z" fill="#17131b"/>
  <ellipse cx="1800" cy="950" rx="120" ry="60" fill="#2b2430"/><path d="M1700 960C1760 930 1840 990 1920 950" stroke="#d9622b" stroke-width="12" fill="none"/>`;
const striche = pruefen
  ? `${wege.map((d) => `<path d="${d}" fill="none" stroke="red" stroke-width="4"/>`).join('')}${plaetze.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="red" stroke-width="5"/>`).join('')}`
  : `${wege.map((d) => `<path d="${d}" fill="none" stroke="#7d5a34" stroke-width="30"/>`).join('')}${wege.map((d) => `<path d="${d}" fill="none" stroke="#ead9ae" stroke-width="21"/>`).join('')}
     <path d="M890 520H1030V600H890Z" fill="#a9a39a" stroke="#6b655d" stroke-width="6"/>
     ${plaetze.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff6dc" stroke="#7d5a34" stroke-width="6"/>`).join('')}`;
const grund = pruefen ? `<image width="1920" height="1080" preserveAspectRatio="none" href="data:image/png;base64,${readFileSync('assets/roh/ui/reisekarte-wege.png').toString('base64')}"/>` : landschaft;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">${grund}${striche}</svg>`;

const chrome = await openChrome();
const png = await chrome.run(`(async () => { const im = new Image(); im.src = URL.createObjectURL(new Blob([${JSON.stringify(svg)}], { type: 'image/svg+xml' })); await im.decode();
  const c = document.createElement('canvas'); c.width = 1920; c.height = 1080; c.getContext('2d').drawImage(im, 0, 0); return c.toDataURL('image/png'); })()`);
chrome.close();
const datei = `assets/roh/${pruefen ? 'pruefung' : 'vorlage'}-reisekarte.png`;
writeFileSync(datei, Buffer.from(png.split(',')[1], 'base64'));
console.log(datei);
