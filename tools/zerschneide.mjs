// Zerlegt die Sprite-Sheets aus assets/roh/ anhand der transparenten Lücken in Einzelbilder,
// schneidet sie zu, bringt sie auf einheitliche Größe (1×1: 256 px, 1×2: 256×512 px, 2×2: 512 px)
// und speichert sie als WebP in assets/items/ bzw. assets/gegner/.
// Schreibt außerdem assets/zuordnung.json (Bild → id) und assets/vorschau.html zum Prüfen.
//
//   node tools/zerschneide.mjs        Items und Gegner
//   node tools/zerschneide.mjs items-duramar.webp   nur dieser eine Bogen
//   node tools/zerschneide.mjs ui     nur die Oberflächen-Bilder aus assets/roh/ui/ → assets/ui/
//   node tools/zerschneide.mjs skins  nur die Skins aus dem Runenbeutel (js/skins.js), soweit ihre Bilder in assets/roh/ui/ liegen
//
// Neue Bilder: Sheet (PNG oder WebP) in assets/roh/ legen und unten in SHEETS eintragen (Zeilen von oben nach unten,
// Objekte von links nach rechts). Braucht Chrome oder Edge (Umgebungsvariable CHROME, falls nicht gefunden).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { openChrome } from './chrome.mjs';
import { schneideBaukaesten } from './baukasten.mjs';
import { schreibeVorschau } from './vorschau.mjs';
import { SKINS } from '../js/skins.js';

const ROH = 'assets/roh/';
const SHEETS = [
  { datei: 'items-quadratisch.png', ziel: 'items', reihen: [
    ['dolch', 'helm', 'laterne', 'schild'],
    ['hammer', 'apfel', 'brot', 'heiltrank'],
    ['horn', 'runenstein', 'runenkrone', 'drachenschuppe'],
    ['kettenhemd', 'drachenfeuerschwert', 'gartentasche', 'satteltasche'],
  ] },
  { datei: 'items-hochkant.png', ziel: 'items', reihen: [
    ['schwert', 'axt', 'bogen', 'stab', 'speer', 'stiefel'],
    ['schlagen', 'schuetzen', 'heilen', 'stuermen', 'verb-rufen', 'verb-reiten'],
  ] },
  { datei: 'rollen-nachtrag.webp', ziel: 'items', reihen: [
    ['stechen', 'schiessen', 'brennen', 'leuchten'],
  ] },
  { datei: 'items-nachtrag.webp', ziel: 'items', reihen: [
    ['kuerbis', 'pfanne', 'honig'],
    ['karotte', 'hafer', 'zaumzeug'],
  ] },
  { datei: 'items-duramar.webp', ziel: 'items', reihen: [['spitzhacke', 'amboss', 'edelstein', 'grubenlampe', 'werkzeugtasche']] }, // Kapitel 2
  { datei: 'kristalle-siegel.png', ziel: 'items', reihen: [
    ['feuer', 'gift', 'eis', 'blitz'],
    ['stein', 'mond', 'gold', 'sturm'],
    ['siegel-der', 'siegel-die', 'siegel-das'],
  ] },
  { datei: 'runen.png', ziel: 'items', reihen: [
    ['rune-scharf', 'rune-schwer', 'rune-schnell', 'rune-edel'],
    ['rune-gut', 'rune-gross', 'rune-stark', 'rune-hell'],
  ] },
  { datei: 'gegner-orks.png', ziel: 'gegner', reihen: [
    ['spaeher', 'schildork'],
    ['schamane', 'wolfsreiter'],
  ] },
  { datei: 'strohpuppe.png', ziel: 'gegner', reihen: [['strohpuppe']] }, // Übungsgegner im Tutorial
];
// Oberfläche (assets/roh/ui/): Sheets an den transparenten Lücken zerschneiden, jedes Teil behält sein
// Seitenverhältnis (max = längste Kante in px). Einzelbilder werden nur verkleinert (breite in px).
const UI_SHEETS = [
  { datei: 'ui-symbole.png', gruppe: 'symbole', max: 160, reihen: [
    ['gold', 'herz', 'herz-zerbrochen', 'pokal'],
    ['tag', 'nacht', 'sanduhr', 'schloss'],
    ['stern', 'buch', 'truhe', 'karte'],
    ['menue', 'wuerfel', 'kampf', 'eule'],
  ] },
  { datei: 'zustand-symbole.png', gruppe: 'zustand', max: 128, reihen: [
    ['brand', 'gift', 'kaelte', 'betaeubung'],
    ['block', 'heilung', 'tempo', 'glueck'],
  ] },
  { datei: 'banner.png', gruppe: 'banner', max: 900, reihen: [['sieg', 'niederlage'], ['namensband', 'holzschild']] },
  { datei: 'effekte.png', gruppe: 'effekte', max: 192, reihen: [
    ['treffer', 'pfeil', 'eis', 'feuer'],
    ['giftwolke', 'blitz', 'heilung', 'schildblitz'],
  ] },
  { datei: 'orks-besiegt.png', gruppe: 'besiegt', max: 512, reihen: [['spaeher', 'schildork'], ['schamane', 'wolfsreiter']] },
  { datei: 'fenwick-posen.png', gruppe: 'fenwick', max: 480, reihen: [['erklaert', 'tipp', 'jubelt']] },
  // Nachlieferung, liegt direkt in assets/roh/
  { datei: '../anfuehrer-besiegt.webp', gruppe: 'besiegt', max: 560, reihen: [['pluenderer', 'haeuptling']] },
  { datei: '../begegnungen.webp', gruppe: 'begegnung', max: 420, reihen: [['eule', 'zwerg', 'wirtin'], ['haendler', 'hirtin', 'kobold']] },
  { datei: '../fundbuero.png', gruppe: 'begegnung', max: 420, reihen: [['fundbuero']] },
  { datei: 'laterne-aus.png', gruppe: 'symbole', max: 160, reihen: [['laterne-aus']] }, // Händler-Vertrauen
  { datei: 'laterne-an.png', gruppe: 'symbole', max: 160, reihen: [['laterne-an']] },
  { datei: '../begleiter.webp', gruppe: 'begleiter', max: 360, reihen: [['eule', 'pony', 'rabe'], ['fuchs', 'igel', 'falke']] },
  { datei: '../satzschmiede.webp', gruppe: 'satzschmiede', max: 420, reihen: [['amboss', 'wochenrune'], ['brief', 'spruchrolle']] },
  // Wege auf der Reisekarte (WEGE.md): Symbole der Halte, Bilder für ihre Fenster und zwei starke Orks
  { datei: 'wege-symbole.png', gruppe: 'wege', max: 160, reihen: [['begegnung', 'brief', 'haendler', 'feuer'], ['schatz', 'ork', 'elite', 'runenstein']] },
  { datei: 'wege-orte.png', gruppe: 'halte', max: 440, reihen: [['feuer', 'schatz-zu', 'schatz-offen'], ['wegweiser', 'haendler', 'beute']] },
  { datei: 'orks-stark.png', gruppe: 'stark', max: 640, reihen: [['kleinwurzel', 'hrossmark']] },
];
// Posen einer Figur: feste, gleich große Felder statt Zuschneiden – so liegt die Figur in jeder Pose genau gleich
// und kann überblendet werden. start/schritt/zelle in px des Bogens, breite = Zielbreite.
const UI_RASTER = [
  // Händler hinter seinem Stand: sieben Posen, an der Hüfte abgeschnitten
  { datei: '../haendler-posen.png', gruppe: 'haendler', start: [8, 0], schritt: [443, 445], zelle: [430, 425], breite: 430,
    reihen: [['ruhig', 'blinzeln', 'gruss', 'freude'], ['kramen', 'lupe', 'schulterzucken']] },
  // Minispiel „Die verstreuten Runen“: Runenstein (liegend, leuchtend) und Stationen, alle auf derselben Bodenlinie
  { datei: '../runen-stationen.png', gruppe: 'runen', start: [0, 0], schritt: [443.5, 443.5], zelle: [443, 443], breite: 360,
    reihen: [['stein', 'stein-hell', 'truhe', 'schmiede'], ['farben', 'siegel', 'wegweiser', 'brunnen']] },
  // Minispiel: je Welt ein Bogen 3 × 3 (1536 × 1536) – Stationen, Stein, leuchtender Stein, Schatz zu und offen
  ...['kleinwurzel', 'hrossmark', 'zwergenmine'].map((ort) => ({ datei: `runen-${ort}.png`, gruppe: `runen-${ort}`, start: [0, 0], schritt: [512, 512], zelle: [512, 512], breite: 360,
    reihen: [['truhe', 'schmiede', 'farben'], ['siegel', 'wegweiser', 'stein'], ['stein-hell', 'schatz-zu', 'schatz-offen']] })),
];
const UI_EINZELN = [
  { datei: 'tafel-rahmen.png', id: 'tafel-rahmen', breite: 724, qualitaet: 0.9, zuschneiden: true }, // für border-image
  { datei: 'rucksack-flaeche.png', id: 'rucksack-flaeche', breite: 1024 },
  { datei: 'lager-truhe.png', id: 'lager-truhe', breite: 1024 },
  { datei: 'haendlerstand.png', id: 'haendlerstand', breite: 1600 },
  { datei: 'raetseltor-zu.png', id: 'raetseltor-zu', breite: 1920, qualitaet: 0.8 },
  { datei: 'raetseltor-offen.png', id: 'raetseltor-offen', breite: 1920, qualitaet: 0.8 },
  { datei: 'reisekarte.png', id: 'reisekarte', breite: 1600, qualitaet: 0.8 },
  { datei: 'reisekarte-wege.png', id: 'reisekarte-wege', breite: 1920, qualitaet: 0.7 },
  // Laufbögen der Helden (3 × 4 Felder: Stand, Schritt, Schritt × unten, links, rechts, oben) für Minispiel und Reisekarte
  { datei: 'laufen-borga.png', id: 'laufen/borga', breite: 768, qualitaet: 0.85 },
  { datei: 'laufen-eadrun.png', id: 'laufen/eadrun', breite: 768, qualitaet: 0.85 },
  { datei: 'laufen-faelith.png', id: 'laufen/faelith', breite: 768, qualitaet: 0.85 },
  { datei: 'laufen-theron.png', id: 'laufen/theron', breite: 768, qualitaet: 0.85 },
  { datei: 'laufen-ysolde.png', id: 'laufen/ysolde', breite: 768, qualitaet: 0.85 },
  // Laufbögen der Orks im Minispiel
  { datei: 'laufen-spaeher.png', id: 'laufen/spaeher', breite: 768, qualitaet: 0.85 },
  { datei: 'laufen-wolfsreiter.png', id: 'laufen/wolfsreiter', breite: 768, qualitaet: 0.85 },
  { datei: 'laufen-hoehlenork.png', id: 'laufen/hoehlenork', breite: 768, qualitaet: 0.85 },
  // Begleiter-Tiere (js/mitlaufen.js)
  { datei: 'laufen-tier-eule.png', id: 'laufen/tier-eule', breite: 768, qualitaet: 0.85 },
  { datei: 'laufen-tier-igel.png', id: 'laufen/tier-igel', breite: 768, qualitaet: 0.85 },
  { datei: 'laufen-tier-pony.png', id: 'laufen/tier-pony', breite: 768, qualitaet: 0.85 },
  { datei: 'laufen-tier-fuchs.png', id: 'laufen/tier-fuchs', breite: 768, qualitaet: 0.85 },
  { datei: 'laufen-tier-rabe.png', id: 'laufen/tier-rabe', breite: 768, qualitaet: 0.85 },
  { datei: 'laufen-tier-falke.png', id: 'laufen/tier-falke', breite: 768, qualitaet: 0.85 },
  // Helfer im Satzzauber: je Figur ein Streifen mit vier Posen (steht, greift an, hilft, wird getroffen)
  ...[['fuchs', 'igel', 'zauberer', 'zwerg'], ['rabe', 'falke', 'eule', 'pony'], ['adler', 'baer', 'elfe', 'baumriese']].flatMap((r, b) => r.map((id, i) => ({ datei: `helfer-${b + 1}.png`, id: 'helfer/' + id, breite: 2048, qualitaet: 0.82, zeile: [i * 512, 512] }))),
  // Effekte als Bildfolgen: je Effekt ein Streifen mit sechs Bildern
  ...['hieb', 'einschlag', 'schutz', 'heilung', 'blitz', 'portal'].map((id, i) => ({ datei: 'effekte-folgen.png', id: 'folge/' + id, breite: 1920, qualitaet: 0.8, zeile: [i * 512, 512] })),
  ...['feuer', 'eis', 'gift', 'tempo', 'verschmelzen', 'glueck'].map((id, i) => ({ datei: 'effekte-folgen-2.png', id: 'folge/' + id, breite: 1920, qualitaet: 0.8, zeile: [i * 512, 512] })),
  // Begegnungen: je Figur ein Streifen (begrüßt, wartet, freut sich, ermutigt)
  ...[['eule', 'zwerg', 'wirtin', 'haendler'], ['hirtin', 'fundbuero', 'kobold']].flatMap((r, b) => r.map((id, i) => ({ datei: `begegnung-posen-${b + 1}.png`, id: 'begegnung-posen/' + id, breite: 1600, qualitaet: 0.82, zeile: [i * 640, 640] }))),
  // Kampfposen: je Figur ein Streifen (steht, holt aus, schlägt, wird getroffen). saum: heller Rand wird entfernt
  ...Object.entries({helden: ['borga', 'eadrun', 'faelith', 'theron', 'ysolde'], orks: ['spaeher', 'schildork', 'schamane', 'wolfsreiter'], anfuehrer: ['pluenderer', 'haeuptling', 'stark-kleinwurzel', 'stark-hrossmark']}).flatMap(([b, r]) => r.map((id, i) => ({ datei: `kampf-${b}.png`, id: 'kampf/' + id, breite: 1920, qualitaet: 0.8, zeile: [i * 640, 640], saum: id === 'borga' }))),
  // Kampfposen 2: schützt, setzt Kraft ein, jubelt, erschöpft (Helden) oder verwirrt (Orks)
  ...Object.entries({ helden: ['borga', 'eadrun', 'faelith', 'theron', 'ysolde'], orks: ['spaeher', 'schildork', 'schamane', 'wolfsreiter'], anfuehrer: ['pluenderer', 'haeuptling', 'stark-kleinwurzel', 'stark-hrossmark'] }).flatMap(([b, r]) => r.map((id, i) => ({ datei: `kampf-${b}-2.png`, id: 'kampf2/' + id, breite: 1920, qualitaet: 0.8, zeile: [i * 640, 640] }))),
];

// Gegner in Duramar (Kapitel 2). Einzeln zu schneiden: node tools/zerschneide.mjs duramar
const DURAMAR = ['hoehlenork', 'stark-duramar', 'drachenwurm'];
UI_EINZELN.push(...['', '-2'].flatMap((b) => DURAMAR.map((id, i) => ({ datei: `kampf-duramar${b}.png`, id: `kampf${b ? 2 : ''}/${id}`, breite: 1920, qualitaet: 0.8, zeile: [i * 640, 640] }))));
// Einzelbilder aus den Feldern der Bögen, eng zugeschnitten und gespiegelt (sie schauen zum Helden nach links)
const DURAMAR_EINZEL = [
  ...DURAMAR.map((id, i) => ({ datei: 'besiegt-duramar.png', feld: [i, 0], pfad: `ui/besiegt/${id}.webp`, max: 560, ort: ['ui', 'besiegt', id] })),
  { datei: 'kampf-duramar.png', feld: [0, 0], pfad: 'gegner/hoehlenork.webp', max: 512, ort: ['gegner', 'hoehlenork'] },
  { datei: 'kampf-duramar.png', feld: [0, 1], pfad: 'ui/stark/duramar.webp', max: 640, ort: ['ui', 'stark', 'duramar'] },
  { datei: 'kampf-duramar.png', feld: [0, 2], pfad: 'boss-drachenwurm.webp', max: 640, ort: ['bosse', 'drachenwurm'] },
];

// Gegner in Aldamar. Einzeln zu schneiden: node tools/zerschneide.mjs aldamar
const ALDAMAR = ['rammbock', 'stark-aldamar', 'kriegsherr'];
UI_EINZELN.push(...['', '-2'].flatMap((b) => ALDAMAR.map((id, i) => ({ datei: `kampf-aldamar${b}.png`, id: `kampf${b ? 2 : ''}/${id}`, breite: 1920, qualitaet: 0.8, zeile: [i * 640, 640] }))));
const ALDAMAR_EINZEL = [
  ...ALDAMAR.map((id, i) => ({ datei: 'besiegt-aldamar.png', feld: [i, 0], pfad: `ui/besiegt/${id}.webp`, max: 560, ort: ['ui', 'besiegt', id] })),
  { datei: 'kampf-aldamar.png', feld: [0, 0], pfad: 'gegner/rammbock.webp', max: 512, ort: ['gegner', 'rammbock'] },
  { datei: 'kampf-aldamar.png', feld: [0, 1], pfad: 'ui/stark/aldamar.webp', max: 640, ort: ['ui', 'stark', 'aldamar'] },
  { datei: 'kampf-aldamar.png', feld: [0, 2], pfad: 'boss-kriegsherr.webp', max: 640, ort: ['bosse', 'kriegsherr'] },
];

// Schriftrollen ohne passendes Verb im Spiel – für neue Verben vorgemerkt.
const VORGEMERKT = { 'verb-rufen': 'rufen (Horn)', 'verb-reiten': 'reiten (Hufeisen)' };

const items = JSON.parse(readFileSync('items.json', 'utf8')).items;
const defs = Object.fromEntries(items.map((d) => [d.id, d]));
// Zielgröße nach Form des Items; Gegner 512 × 512.
const groesse = (id, ziel) => {
  if (ziel === 'gegner') return [512, 512];
  const d = defs[id] || { w: 1, h: 2 }; // vorgemerkte Schriftrollen sind 1×2
  return [d.w * 256, d.h * 256];
};

// Läuft in der Seite: teilt das Sheet in Reihen und Spalten (an den leersten Linien zwischen den
// Objekten), schneidet jede Zelle eng auf ihr Objekt zu und passt es in die Zielgröße ein.
const SEITE = String.raw`async (b64, reihen, groessen, typ) => {
  const img = new Image(); img.src = 'data:' + typ + ';base64,' + b64; await img.decode();
  const W = img.width, H = img.height;
  const cv = new OffscreenCanvas(W, H), g = cv.getContext('2d'); g.drawImage(img, 0, 0);
  const a = g.getImageData(0, 0, W, H).data;
  const sicht = (x, y) => a[(y * W + x) * 4 + 3] > 40;
  // Bereich mit Inhalt (x0..x1, y0..y1)
  const box = (x0, y0, x1, y1) => {
    let bx0 = x1, by0 = y1, bx1 = x0, by1 = y0;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (sicht(x, y)) {
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
    return bx1 < bx0 ? null : [bx0, by0, bx1 + 1, by1 + 1];
  };
  // Teilungslinien: in jedem Suchfenster die Linie mit den wenigsten sichtbaren Pixeln (Mitte einer Lücke)
  const teile = (von, bis, n, zaehle) => {
    const grenzen = [von];
    const schritt = (bis - von) / n;
    for (let k = 1; k < n; k++) {
      const m = von + k * schritt, f = schritt * 0.38;
      let best = Infinity, lauf = [];
      for (let p = Math.round(m - f); p <= Math.round(m + f); p++) {
        const c = zaehle(p);
        if (c < best) { best = c; lauf = [p]; } else if (c === best) lauf.push(p);
      }
      grenzen.push(lauf[Math.floor(lauf.length / 2)]);
    }
    grenzen.push(bis);
    return grenzen;
  };
  const alles = box(0, 0, W, H);
  const zeile = (y, x0, x1) => { let c = 0; for (let x = x0; x < x1; x++) if (sicht(x, y)) c++; return c; };
  const spalte = (x, y0, y1) => { let c = 0; for (let y = y0; y < y1; y++) if (sicht(x, y)) c++; return c; };
  const ys = teile(alles[1], alles[3], reihen.length, (y) => zeile(y, alles[0], alles[2]));
  const out = [];
  let k = 0;
  reihen.forEach((r, ri) => {
    const y0 = ys[ri], y1 = ys[ri + 1];
    const rb = box(alles[0], y0, alles[2], y1);
    const xs = teile(rb[0], rb[2], r.length, (x) => spalte(x, y0, y1));
    for (let ci = 0; ci < r.length; ci++) {
      const c = box(xs[ci], y0, xs[ci + 1], y1);
      const pad = 6;
      const sx = Math.max(0, c[0] - pad), sy = Math.max(0, c[1] - pad);
      const sw = Math.min(W, c[2] + pad) - sx, sh = Math.min(H, c[3] + pad) - sy;
      const gr = groessen[k++];
      // { max }: Seitenverhältnis behalten, längste Kante höchstens max
      const nat = gr.max ? Math.min(1, gr.max / Math.max(sw, sh)) : 0;
      const [tw, th] = gr.max ? [Math.round(sw * nat), Math.round(sh * nat)] : gr;
      // nur die Zelle verwenden, damit nichts vom Nachbarn hereinragt
      const zelle = new OffscreenCanvas(sw, sh), zg = zelle.getContext('2d');
      zg.drawImage(cv, sx, sy, sw, sh, 0, 0, sw, sh);
      zg.globalCompositeOperation = 'destination-in';
      zg.fillRect(Math.max(0, xs[ci] - sx), Math.max(0, y0 - sy), xs[ci + 1] - xs[ci], y1 - y0);
      const rand = gr.max ? 0 : 0.04, f = Math.min(tw * (1 - 2 * rand) / sw, th * (1 - 2 * rand) / sh);
      const dw = Math.round(sw * f), dh = Math.round(sh * f);
      const o = document.createElement('canvas'); o.width = tw; o.height = th;
      const og = o.getContext('2d'); og.imageSmoothingQuality = 'high';
      og.drawImage(zelle, 0, 0, sw, sh, Math.round((tw - dw) / 2), Math.round((th - dh) / 2), dw, dh);
      out.push({ box: [sx, sy, sw, sh], webp: o.toDataURL('image/webp', 0.84) });
    }
  });
  return { gefunden: out.length, out };
}`;

const helferZeile = (id) => [id === 'eule-sternenhut' ? 44 : 56, 400]; // der hohe Hut soll ganz bleiben
const chrome = await openChrome();
if (['duramar', 'aldamar'].includes(process.argv[2])) {
  const z = JSON.parse(readFileSync('assets/zuordnung.json', 'utf8'));
  await schneideEinzeln(UI_EINZELN.filter((e) => e.datei.startsWith('kampf-' + process.argv[2])), z);
  await schneideFelder(process.argv[2] === 'aldamar' ? ALDAMAR_EINZEL : DURAMAR_EINZEL, z);
  writeFileSync('assets/zuordnung.json', JSON.stringify(z, null, 2) + '\n');
  chrome.close();
  process.exit(0);
}
// Nur die Helfer im Satzzauber: node tools/zerschneide.mjs helfer. Jede Pose ist quadratisch, sonst wird sie im Kampf verzerrt.
// Skins und Adler haben Zellen von 400 × 512, davon gilt der mittlere Teil (400 × 400).
if (process.argv[2] === 'helfer') {
  const z = JSON.parse(readFileSync('assets/zuordnung.json', 'utf8'));
  const skins = [...SKINS.filter((s) => s.fuer !== 'held').map((s) => s.id), 'adler'].filter((id) => existsSync(ROH + `ui/helfer-${id}.png`));
  await schneideEinzeln([...UI_EINZELN.filter((e) => e.id.startsWith('helfer/') && e.id !== 'helfer/adler'),
    ...skins.map((id) => ({ datei: `helfer-${id}.png`, id: 'helfer/' + id, breite: 1600, qualitaet: 0.82, zeile: helferZeile(id) }))], z);
  writeFileSync('assets/zuordnung.json', JSON.stringify(z, null, 2) + '\n');
  chrome.close();
  process.exit(0);
}
// Skins (js/skins.js): dieselben Bögen wie bei der Figur, mit der Skin-id im Namen; fehlende werden übersprungen
if (process.argv[2] === 'skins') {
  const z = JSON.parse(readFileSync('assets/zuordnung.json', 'utf8'));
  const liste = SKINS.flatMap((s) => (s.fuer === 'held'
    ? [{ datei: `laufen-${s.id}.png`, id: 'laufen/' + s.id, breite: 768, qualitaet: 0.85 },
      { datei: `kampf-${s.id}.png`, id: 'kampf/' + s.id, breite: 1920, qualitaet: 0.8, zeile: [0, 640] },
      { datei: `kampf2-${s.id}.png`, id: 'kampf2/' + s.id, breite: 1920, qualitaet: 0.8, zeile: [0, 640] }]
    : [{ datei: `laufen-tier-${s.id}.png`, id: 'laufen/tier-' + s.id, breite: 768, qualitaet: 0.85 },
      // Satzzauber: ein Streifen mit vier Posen (steht, greift an, hilft, wird getroffen), wie assets/ui/helfer/<tier>.webp
      { datei: `helfer-${s.id}.png`, id: 'helfer/' + s.id, breite: 1600, qualitaet: 0.82, zeile: helferZeile(s.id) }]))
    // Neuer Adler-Streifen (ohne gehobenen Flügel): helfer-adler.png ersetzt helfer/adler
    .concat([{ datei: 'helfer-adler.png', id: 'helfer/adler', breite: 1600, qualitaet: 0.82, zeile: helferZeile('adler') }])
    .filter((e) => existsSync(ROH + 'ui/' + e.datei));
  // Begleiter-Bild der Tier-Skins: assets/roh/begleiter-<skin-id>.png → ui/begleiter/<skin-id>.webp
  const tiere = SKINS.filter((s) => s.fuer !== 'held' && existsSync(ROH + `begleiter-${s.id}.png`))
    .map((s) => ({ datei: `../begleiter-${s.id}.png`, id: 'begleiter/' + s.id, breite: 360, qualitaet: 0.85, zuschneiden: true }));
  await schneideEinzeln([...liste, ...tiere], z);
  for (const e of tiere) { z.ui.begleiter[e.id.slice(10)] = z.ui.flaechen[e.id]; delete z.ui.flaechen[e.id]; }
  writeFileSync('assets/zuordnung.json', JSON.stringify(z, null, 2) + '\n');
  console.log(`${liste.length} Skin-Bögen, ${tiere.length} Begleiter-Bilder`);
  chrome.close();
  process.exit(0);
}
// Runentafeln (Rückseiten der Fundstücke im Runenbeutel): node tools/zerschneide.mjs runentafeln
if (process.argv[2] === 'runentafeln') {
  const z = JSON.parse(readFileSync('assets/zuordnung.json', 'utf8'));
  const liste = ['gewoehnlich', 'selten', 'episch', 'legendaer', 'skin'].map((s) => ({ datei: `runentafel-${s}.png`, id: 'halte/runentafel-' + s, breite: 400, qualitaet: 0.85 }));
  await schneideEinzeln(liste, z);
  for (const e of liste) { z.ui.halte[e.id.slice(6)] = z.ui.flaechen[e.id]; delete z.ui.flaechen[e.id]; }
  writeFileSync('assets/zuordnung.json', JSON.stringify(z, null, 2) + '\n');
  chrome.close();
  process.exit(0);
}
// Artefakte (PROMPTS-ARTEFAKTE.md): node tools/zerschneide.mjs artefakte – nur die Bilder, die schon da sind
if (process.argv[2] === 'artefakte') {
  const z = JSON.parse(readFileSync('assets/zuordnung.json', 'utf8'));
  const ids = JSON.parse(readFileSync('artefakte.json', 'utf8')).artefakte.map((a) => a.id);
  const liste = ids.filter((id) => existsSync(ROH + 'ui/artefakt-' + id + '.png'))
    .map((id) => ({ datei: `artefakt-${id}.png`, id: 'artefakte/' + id, breite: 256, zuschneiden: true, qualitaet: 0.85 }));
  mkdirSync('assets/ui/artefakte', { recursive: true });
  await schneideEinzeln(liste, z);
  z.ui.artefakte ||= {};
  for (const e of liste) { z.ui.artefakte[e.id.slice(10)] = z.ui.flaechen[e.id]; delete z.ui.flaechen[e.id]; }
  writeFileSync('assets/zuordnung.json', JSON.stringify(z, null, 2) + '\n');
  console.log(`${liste.length} von ${ids.length} Artefakt-Bildern`);
  chrome.close();
  process.exit(0);
}
// Feier-Bilder (PROMPTS-FEIERN.md): node tools/zerschneide.mjs feiern – nur die, die schon da sind
if (process.argv[2] === 'feiern') {
  const z = JSON.parse(readFileSync('assets/zuordnung.json', 'utf8'));
  const liste = ['artefakte', 'wacht', 'glut'].filter((id) => existsSync(ROH + 'ui/feier-' + id + '.png'))
    .map((id) => ({ datei: `feier-${id}.png`, id: 'feiern/' + id, breite: 420, zuschneiden: true, qualitaet: 0.85 }));
  mkdirSync('assets/ui/feiern', { recursive: true });
  await schneideEinzeln(liste, z);
  z.ui.feiern ||= {};
  for (const e of liste) { z.ui.feiern[e.id.slice(7)] = z.ui.flaechen[e.id]; delete z.ui.flaechen[e.id]; }
  writeFileSync('assets/zuordnung.json', JSON.stringify(z, null, 2) + '\n');
  console.log(`${liste.length} von 3 Feier-Bildern`);
  chrome.close();
  process.exit(0);
}
if (process.argv[2] === 'ui') {
  await zerschneideUi();
  chrome.close();
  process.exit(0);
}
const NUR = SHEETS.find((s) => s.datei === process.argv[2]); // nur ein Bogen: alle anderen Einträge bleiben
const zuordnung = { _hinweis: 'Welches Bild gehört zu welcher id. Erzeugt von tools/zerschneide.mjs und tools/bilder.mjs.', items: {}, gegner: {}, vorgemerkt: {}, quelle: {} };
if (existsSync('assets/zuordnung.json')) Object.assign(zuordnung, JSON.parse(readFileSync('assets/zuordnung.json', 'utf8')), NUR ? {} : { items: {}, gegner: {}, vorgemerkt: {} });
let bytes = 0;
for (const sheet of NUR ? [NUR] : SHEETS) {
  const ids = sheet.reihen.flat();
  const b64 = readFileSync(ROH + sheet.datei).toString('base64');
  const typ = sheet.datei.endsWith('.webp') ? 'image/webp' : 'image/png';
  const r = await chrome.run(`(${SEITE})(${JSON.stringify(b64)}, ${JSON.stringify(sheet.reihen)}, ${JSON.stringify(ids.map((id) => groesse(id, sheet.ziel)))}, '${typ}')`);
  if (r.out.length !== ids.length) throw new Error(`${sheet.datei}: ${r.out.length} Objekte gefunden, ${ids.length} erwartet`);
  mkdirSync(`assets/${sheet.ziel}`, { recursive: true });
  ids.forEach((id, k) => {
    const buf = Buffer.from(r.out[k].webp.split(',')[1], 'base64');
    const pfad = `${sheet.ziel}/${id}.webp`;
    writeFileSync(`assets/${pfad}`, buf);
    bytes += buf.length;
    if (VORGEMERKT[id]) zuordnung.vorgemerkt[id] = { bild: pfad, verb: VORGEMERKT[id] };
    else zuordnung[sheet.ziel][id] = pfad;
    zuordnung.quelle[pfad] = { sheet: sheet.datei, ausschnitt: r.out[k].box };
  });
  console.log(`${sheet.datei}: ${ids.length} Bilder`);
}
chrome.close();
writeFileSync('assets/zuordnung.json', JSON.stringify(zuordnung, null, 2) + '\n');
console.log(`Zusammen ${(bytes / 1024).toFixed(0)} KB`);
schreibeVorschau(zuordnung);


// ---------- Oberfläche ----------
async function zerschneideUi() {
  const z = JSON.parse(readFileSync('assets/zuordnung.json', 'utf8'));
  z.ui = { flaechen: {} };
  let summe = 0;
  for (const sheet of UI_SHEETS) {
    const ids = sheet.reihen.flat();
    const b64 = readFileSync(ROH + 'ui/' + sheet.datei).toString('base64');
    const r = await chrome.run(`(${SEITE})(${JSON.stringify(b64)}, ${JSON.stringify(sheet.reihen)}, ${JSON.stringify(ids.map(() => ({ max: sheet.max })))}, '${sheet.datei.endsWith('.webp') ? 'image/webp' : 'image/png'}')`);
    if (r.out.length !== ids.length) throw new Error(`${sheet.datei}: ${r.out.length} Teile gefunden, ${ids.length} erwartet`);
    mkdirSync(`assets/ui/${sheet.gruppe}`, { recursive: true });
    z.ui[sheet.gruppe] ||= {}; // mehrere Sheets können eine Gruppe füllen
    ids.forEach((id, k) => {
      const buf = Buffer.from(r.out[k].webp.split(',')[1], 'base64');
      const pfad = `ui/${sheet.gruppe}/${id}.webp`;
      writeFileSync(`assets/${pfad}`, buf);
      summe += buf.length;
      z.ui[sheet.gruppe][id] = pfad;
      z.quelle[pfad] = { sheet: 'ui/' + sheet.datei, ausschnitt: r.out[k].box };
    });
    console.log(`${sheet.datei}: ${ids.length} Teile`);
  }
  for (const e of UI_RASTER) {
    if (!existsSync(ROH + 'ui/' + e.datei)) { console.log(`${e.datei}: fehlt noch`); continue; }
    const b64 = readFileSync(ROH + 'ui/' + e.datei).toString('base64');
    mkdirSync(`assets/ui/${e.gruppe}`, { recursive: true });
    z.ui[e.gruppe] ||= {};
    for (const [zeile, ids] of e.reihen.entries()) for (const [spalte, id] of ids.entries()) {
      const [x, y] = [e.start[0] + spalte * e.schritt[0], e.start[1] + zeile * e.schritt[1]], [w, h] = e.zelle;
      const r = await chrome.run(`(async () => { const img = new Image(); img.src = 'data:image/png;base64,${b64}'; await img.decode();
        const o = document.createElement('canvas'); o.width = ${e.breite}; o.height = Math.round(${h} * ${e.breite} / ${w});
        const g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(img, ${x}, ${y}, ${w}, ${h}, 0, 0, o.width, o.height);
        return o.toDataURL('image/webp', 0.85); })()`);
      const buf = Buffer.from(r.split(',')[1], 'base64');
      const pfad = `ui/${e.gruppe}/${id}.webp`;
      writeFileSync(`assets/${pfad}`, buf);
      summe += buf.length;
      z.ui[e.gruppe][id] = pfad;
      z.quelle[pfad] = { sheet: 'ui/' + e.datei, ausschnitt: [x, y, w, h] };
    }
    console.log(`${e.datei}: ${e.reihen.flat().length} Posen`);
  }
  summe += await schneideEinzeln(UI_EINZELN, z);
  await schneideFelder([...DURAMAR_EINZEL, ...ALDAMAR_EINZEL], z);
  // Gemalte Karten des Minispiels (assets/roh/ui/welt-<ort>.png, nach den Skizzen aus tools/kartenvorlage.mjs):
  // in Kacheln zu 1024 px in voller Auflösung (höchstens 6144 breit) plus eine kleine Übersicht. Das Spiel zeichnet nur die
  // sichtbaren Kacheln – so bleibt die Karte auch bei 6144 × 4096 scharf, ohne das iPad zu überlasten.
  const kachelListe = [];
  z.ui.welt = {};
  for (const ort of ['kleinwurzel', 'hrossmark', 'zwergenmine']) {
    const datei = `${ROH}ui/welt-${ort}.png`;
    if (!existsSync(datei)) { console.log(`welt-${ort}.png: fehlt noch`); continue; }
    const b64 = readFileSync(datei).toString('base64');
    const r = await chrome.run(`(async () => { const img = new Image(); img.src = 'data:image/png;base64,${b64}'; await img.decode();
      const f = Math.min(1, 6144 / img.width), W = Math.round(img.width * f), H = Math.round(img.height * f), K = 1024;
      const voll = document.createElement('canvas'); voll.width = W; voll.height = H;
      const vg = voll.getContext('2d'); vg.imageSmoothingQuality = 'high'; vg.drawImage(img, 0, 0, W, H);
      const kacheln = [];
      for (let y = 0, r = 0; y < H; y += K, r++) for (let x = 0, s = 0; x < W; x += K, s++) {
        const o = document.createElement('canvas'); o.width = Math.min(K, W - x); o.height = Math.min(K, H - y);
        o.getContext('2d').drawImage(voll, x, y, o.width, o.height, 0, 0, o.width, o.height);
        kacheln.push({ name: r + '-' + s, webp: o.toDataURL('image/webp', 0.84) });
      }
      const k = document.createElement('canvas'); k.width = 1200; k.height = Math.round(H * 1200 / W);
      const kg = k.getContext('2d'); kg.imageSmoothingQuality = 'high'; kg.drawImage(voll, 0, 0, k.width, k.height);
      return { W, H, spalten: Math.ceil(W / K), zeilen: Math.ceil(H / K), kacheln, klein: k.toDataURL('image/webp', 0.8) }; })()`);
    const ordner = `ui/welt/${ort}/`;
    mkdirSync('assets/' + ordner, { recursive: true });
    let groesse = 0;
    for (const { name, webp } of [...r.kacheln, { name: 'klein', webp: r.klein }]) {
      const buf = Buffer.from(webp.split(',')[1], 'base64');
      writeFileSync(`assets/${ordner}${name}.webp`, buf);
      kachelListe.push(`assets/${ordner}${name}.webp`);
      groesse += buf.length;
    }
    z.ui.welt[ort] = { pfad: ordner, breite: r.W, hoehe: r.H, kachel: 1024, spalten: r.spalten, zeilen: r.zeilen };
    console.log(`welt-${ort}.png: ${r.W}×${r.H} in ${r.kacheln.length} Kacheln, ${(groesse / 1024 / 1024).toFixed(1)} MB`);
  }
  await schneideBaukaesten(chrome, z);
  // Der Service Worker bekommt die Kacheln zwischen zwei Merkzeilen eingetragen
  const sw = readFileSync('sw.js', 'utf8').replace(/\r\n/g, '\n');
  const anfang = '  // Kacheln der Minispiel-Karten (trägt tools/zerschneide.mjs ein)\n', ende = '  // Ende der Kacheln\n';
  if (sw.includes(anfang) && sw.includes(ende)) {
    writeFileSync('sw.js', sw.slice(0, sw.indexOf(anfang) + anfang.length) + kachelListe.map((p) => `  '${p}',\n`).join('') + sw.slice(sw.indexOf(ende)));
  } else console.log('sw.js: Merkzeilen für die Kacheln fehlen');
  writeFileSync('assets/zuordnung.json', JSON.stringify(z, null, 2) + '\n');
  console.log(`Oberfläche zusammen ${(summe / 1024).toFixed(0)} KB`);
  schreibeVorschau(z);
}

async function schneideEinzeln(liste, z) {
  let summe = 0;
  for (const e of liste) {
    const b64 = readFileSync(ROH + 'ui/' + e.datei).toString('base64');
    const r = await chrome.run(`(async () => { const img = new Image(); img.src = 'data:image/png;base64,${b64}'; await img.decode();
      let sx = 0, sy = 0, sw = img.width, sh = img.height;
      if (${!!e.zuschneiden}) { // durchsichtigen Rand abschneiden
        const c = new OffscreenCanvas(sw, sh), cg = c.getContext('2d'); cg.drawImage(img, 0, 0);
        const a = cg.getImageData(0, 0, sw, sh).data; let x0 = sw, y0 = sh, x1 = 0, y1 = 0;
        for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) if (a[(y * sw + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        sx = x0; sy = y0; sw = x1 - x0 + 1; sh = y1 - y0 + 1;
      }
      if (${!!e.zeile}) { sy = ${e.zeile?.[0] || 0}; sh = ${e.zeile?.[1] || 0}; }
      const f = Math.min(1, ${e.breite} / img.width), o = document.createElement('canvas');
      o.width = Math.round(sw * f); o.height = Math.round(sh * f);
      const g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(img, sx, sy, sw, sh, 0, 0, o.width, o.height);
      if (${!!e.saum}) { // weißen Saum vom Rand her abtragen
        const B = o.width, H = o.height, d = g.getImageData(0, 0, B, H), p = d.data, mn = (i) => Math.min(p[i], p[i + 1], p[i + 2]), mx = (i) => Math.max(p[i], p[i + 1], p[i + 2]);
        for (let n = 0; n < 7; n++) { const weg = [];
          for (let y = 1; y < H - 1; y++) for (let x = B / 4; x < B / 2; x++) { const i = (y * B + x) * 4;
            if (p[i + 3] > 0 && mn(i) > 120 && mx(i) - mn(i) < 60 && [i - 4, i + 4, i - B * 4, i + B * 4].some((j) => p[j + 3] < 30)) weg.push(i); }
          for (const i of weg) p[i + 3] = 0; }
        g.putImageData(d, 0, 0); }
      return { w: o.width, h: o.height, webp: o.toDataURL('image/webp', ${e.qualitaet || 0.82}) }; })()`);
    const buf = Buffer.from(r.webp.split(',')[1], 'base64');
    const pfad = `ui/${e.id}.webp`;
    writeFileSync(`assets/${pfad}`, buf);
    summe += buf.length;
    z.ui.flaechen[e.id] = pfad;
    console.log(`${e.datei}: ${r.w}×${r.h}`);
  }
  return summe;
}

async function schneideFelder(liste, z) {
  for (const e of liste) {
    const b64 = readFileSync(ROH + 'ui/' + e.datei).toString('base64');
    const r = await chrome.run(`(async () => { const img = new Image(); img.src = 'data:image/png;base64,${b64}'; await img.decode();
      const F = 640, c = new OffscreenCanvas(F, F), g = c.getContext('2d'); g.drawImage(img, ${e.feld[0]} * F, ${e.feld[1]} * F, F, F, 0, 0, F, F);
      const a = g.getImageData(0, 0, F, F).data; let x0 = F, y0 = F, x1 = 0, y1 = 0;
      for (let y = 0; y < F; y++) for (let x = 0; x < F; x++) if (a[(y * F + x) * 4 + 3] > 20) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      const sw = x1 - x0 + 1, sh = y1 - y0 + 1, f = Math.min(1, ${e.max} / Math.max(sw, sh)), o = document.createElement('canvas');
      o.width = Math.round(sw * f); o.height = Math.round(sh * f);
      const og = o.getContext('2d'); og.imageSmoothingQuality = 'high'; og.scale(-1, 1); og.drawImage(c, x0, y0, sw, sh, -o.width, 0, o.width, o.height);
      return o.toDataURL('image/webp', 0.84); })()`);
    writeFileSync('assets/' + e.pfad, Buffer.from(r.split(',')[1], 'base64'));
    let ziel = z; for (const k of e.ort.slice(0, -1)) ziel = ziel[k] ||= {};
    ziel[e.ort.at(-1)] = e.pfad;
    console.log(e.pfad);
  }
}
