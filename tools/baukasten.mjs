// Schneidet die Baukästen für die Minispiel-Karten zu (siehe js/baukasten.js und BILDER-OFFEN.md):
//   node tools/baukasten.mjs            → alle Orte, deren Bögen in assets/roh/ui/ liegen
// Läuft auch am Ende von „node tools/zerschneide.mjs ui“ mit. Teile: jede Zelle wird freigestellt (blasse Pixel und Reste
// vom Nachbarfeld weg) und eng beschnitten – die unterste Zeile ist die Fußlinie. Muster: Helligkeit ausgeglichen und die
// Ränder ineinander geblendet, damit sie garantiert nahtlos sind, auch wenn die Bild-App das nicht ganz schafft.
import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { openChrome } from './chrome.mjs';

const ROH = 'assets/roh/ui/';
// leihen: Muster, die ein Ort von einem anderen mitbenutzt (der muss weiter oben stehen)
export const BOEGEN = {
  hrossmark: {
    boegen: [
      { datei: 'bau-hrossmark-haeuser.png', max: 720, reihen: [['halle', 'langhaus'], ['langhaus-2', 'stall'], ['giebelhaus', 'koppel']] },
      { datei: 'bau-hrossmark-natur.png', max: 400, reihen: [['birke', 'birke-2', 'eiche', 'busch'], ['fels', 'fels-2', 'heu', 'heu-2'], ['huegelgrab', 'brunnen', 'pfahl', 'torpfosten'], ['blumen', 'blumen-2', 'gras', 'schilf']] },
      { datei: 'bau-hrossmark-tiere.png', max: 480, reihen: [['pferd-braun', 'pferd-weiss', 'pferd-schwarz'], ['fohlen', 'trog', 'bruecke']] },
      { datei: 'bau-hrossmark-aufgaben.png', zusatz: true, max: 512, reihen: [['klinge', 'parierstange', 'griff'], ['schmiede', 'schmied', 'schildmaid']] }, // das zerbrochene Schwert
    ],
    muster: ['wiese', 'wiese-hoch', 'weg', 'wasser', 'korn'], // bau-<ort>-muster-<id>.png
  },
  kleinwurzel: {
    boegen: [
      { datei: 'bau-kleinwurzel-haeuser.png', max: 720, reihen: [['hoehle', 'hoehle-2'], ['hoehle-3', 'buehlhaus'], ['muehle', 'garten']] },
      { datei: 'bau-kleinwurzel-natur.png', max: 400, reihen: [['apfelbaum', 'laubbaum', 'laubbaum-2', 'busch'], ['fels', 'fels-2', 'heu', 'heu-2'], ['hecke', 'briefkasten', 'bienenkorb', 'vogelscheuche'], ['blumen', 'blumen-2', 'gras', 'schilf']] },
      { datei: 'bau-kleinwurzel-leben.png', max: 512, reihen: [['festbaum', 'bruecke', 'ente'], ['huhn', 'schaf', 'bank']] },
      // zusätzlich, das Spiel läuft auch ohne: die Aufgaben auf der Karte (js/bruecke.js)
      { datei: 'bau-kleinwurzel-aufgaben.png', zusatz: true, max: 512, reihen: [['bruecke-kaputt', 'planke', null], ['mueller', null, null]] }, // null: liegt bereit, wird noch nicht gebraucht
    ],
    muster: ['wiese', 'wiese-hoch', 'weg'],
    leihen: { wasser: 'hrossmark', korn: 'hrossmark' },
  },
  zwergenmine: {
    boegen: [
      { datei: 'bau-zwergenmine-gebaeude.png', max: 640, reihen: [['felswand', 'felswand-2'], ['truemmer', 'truemmer-2'], ['esse', null]] },
      { datei: 'bau-zwergenmine-natur.png', max: 400, reihen: [['saeule', 'saeule-2', 'fackelsaeule', 'statue'], ['stalagmit', 'stalagmit-2', 'fels', 'fels-2'], ['kristall', 'erz', 'lore', 'feuerschale'], ['pilze', 'geroell', 'schild-axt', 'kohle']] },
    ],
    muster: ['boden', 'weg', 'abgrund'],
  },
  // Gegenstände, die es nur im Minispiel gibt (js/fundstuecke.js)
  fundstuecke: { gruppe: 'fundstuecke', boegen: [{ datei: 'fundstuecke.png', max: 360, reihen: [['festschmaus', 'reiterschwert', 'zwergenruestung']] }], muster: [] },
};

const bild = (datei) => `const img = new Image(); img.src = 'data:image/png;base64,${readFileSync(ROH + datei).toString('base64')}'; await img.decode();`;

async function schneideTeil(chrome, b, zeile, spalte, spalten) {
  return chrome.run(`(async () => { ${bild(b.datei)}
    const W = Math.floor(img.width / ${spalten}), H = Math.floor(img.height / ${b.reihen.length});
    const c = new OffscreenCanvas(W, H), g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, ${spalte} * W, ${zeile} * H, W, H, 0, 0, W, H);
    const p = g.getImageData(0, 0, W, H), d = p.data, nr = new Int32Array(W * H), gruppen = [null];
    let durch = 0;
    for (let i = 0; i < W * H; i++) { if (d[i * 4 + 3] < 24) { d[i * 4 + 3] = 0; durch++; } }
    for (let i = 0; i < W * H; i++) { // zusammenhängende Flächen
      if (nr[i] || !d[i * 4 + 3]) continue;
      const q = [i], n = gruppen.length, e = { zahl: 0, rand: false }; nr[i] = n;
      while (q.length) { const j = q.pop(), x = j % W, y = (j - x) / W; e.zahl++;
        if (x < 2 || y < 2 || x > W - 3 || y > H - 3) e.rand = true;
        for (const [a, b2] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) if (a >= 0 && b2 >= 0 && a < W && b2 < H) { const m = b2 * W + a; if (!nr[m] && d[m * 4 + 3]) { nr[m] = n; q.push(m); } } }
      gruppen.push(e);
    }
    const groesste = Math.max(1, ...gruppen.slice(1).map((e) => e.zahl));
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let i = 0; i < W * H; i++) { const e = gruppen[nr[i]]; if (!e) continue;
      if (e.zahl < 12 || (e.rand && e.zahl < groesste * 0.2)) { d[i * 4 + 3] = 0; continue; } // Staub, Rest vom Nachbarfeld
      if (d[i * 4 + 3] < 90) continue;
      const x = i % W, y = (i - x) / W; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return { fehler: 'leer' };
    if (durch < W * H * 0.05) return { fehler: 'kein durchsichtiger Hintergrund' };
    const angeschnitten = gruppen.some((e) => e && e.rand && e.zahl >= groesste * 0.2);
    g.putImageData(p, 0, 0);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, f = Math.min(1, ${b.max} / Math.max(w, h)), o = document.createElement('canvas');
    o.width = Math.round(w * f); o.height = Math.round(h * f);
    const og = o.getContext('2d'); og.imageSmoothingQuality = 'high'; og.drawImage(c, x0, y0, w, h, 0, 0, o.width, o.height);
    return { webp: o.toDataURL('image/webp', 0.88), w: o.width, h: o.height, angeschnitten }; })()`);
}

async function schneideMuster(chrome, datei) {
  return chrome.run(`(async () => { ${bild(datei)}
    const N = 1024, M = 128, G = N + M, c = new OffscreenCanvas(G, G), g = c.getContext('2d', { willReadFrequently: true });
    g.imageSmoothingQuality = 'high';
    const s = Math.min(img.width, img.height); g.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, G, G);
    const p = g.getImageData(0, 0, G, G), d = p.data;
    // große Helligkeitsflecken ausgleichen, sonst sieht man die Wiederholung
    const K = 6, k = new OffscreenCanvas(K, K), kg = k.getContext('2d'); kg.imageSmoothingQuality = 'high'; kg.drawImage(c, 0, 0, K, K);
    const t = new OffscreenCanvas(G, G), tg = t.getContext('2d'); tg.imageSmoothingQuality = 'high'; tg.drawImage(k, 0, 0, G, G);
    const l = tg.getImageData(0, 0, G, G).data, mittel = [0, 0, 0];
    for (let i = 0; i < l.length; i += 4) for (let a = 0; a < 3; a++) mittel[a] += l[i + a] / (G * G);
    const f = new Float32Array(G * G * 3);
    for (let i = 0; i < G * G; i++) for (let a = 0; a < 3; a++) f[i * 3 + a] = d[i * 4 + a] * (1 + 0.8 * (mittel[a] / Math.max(8, l[i * 4 + a]) - 1));
    const o = document.createElement('canvas'); o.width = o.height = N; const og = o.getContext('2d'), aus = og.createImageData(N, N);
    const anteil = (v) => (v < M ? (1 - Math.cos((Math.PI * v) / M)) / 2 : 1);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const ax = anteil(x), ay = anteil(y), i = (y * N + x) * 4;
      for (let a = 0; a < 3; a++) { const v = (yy) => { const r = f[(yy * G + x) * 3 + a]; return ax < 1 ? r * ax + f[(yy * G + x + N) * 3 + a] * (1 - ax) : r; };
        aus.data[i + a] = ay < 1 ? v(y) * ay + v(y + N) * (1 - ay) : v(y); }
      aus.data[i + 3] = 255; }
    og.putImageData(aus, 0, 0);
    return { webp: o.toDataURL('image/webp', 0.86), klein: s < 900 }; })()`);
}

export async function schneideBaukaesten(chrome, z) {
  const liste = [];
  for (const [ort, o] of Object.entries(BOEGEN)) {
    const gruppe = o.gruppe || `bau-${ort}`;
    delete z.ui[gruppe];
    for (const p of Object.keys(z.quelle)) if (p.startsWith(`ui/${gruppe}/`)) delete z.quelle[p];
    const dateien = [...o.boegen.map((b) => b.datei), ...o.muster.map((m) => `bau-${ort}-muster-${m}.png`)];
    const fehlt = dateien.filter((d) => !existsSync(ROH + d));
    if (fehlt.length === dateien.length) { console.log(`${gruppe}: noch keine Bilder`); continue; }
    rmSync(`assets/ui/${gruppe}`, { recursive: true, force: true });
    mkdirSync(`assets/ui/${gruppe}`, { recursive: true });
    z.ui[gruppe] = {};
    let kb = 0;
    const schreibe = (id, webp, datei) => {
      const buf = Buffer.from(webp.split(',')[1], 'base64'), pfad = `ui/${gruppe}/${id}.webp`;
      writeFileSync('assets/' + pfad, buf); kb += buf.length / 1024;
      z.ui[gruppe][id] = pfad; z.quelle[pfad] = { sheet: 'ui/' + datei }; liste.push('assets/' + pfad);
    };
    for (const b of o.boegen) {
      if (fehlt.includes(b.datei)) continue;
      for (const [r, ids] of b.reihen.entries()) for (const [s, id] of ids.entries()) {
        if (!id) continue;
        const t = await schneideTeil(chrome, b, r, s, ids.length);
        if (t.fehler) { console.log(`  ${b.datei}, ${id}: ${t.fehler}`); continue; }
        if (t.angeschnitten) console.log(`  ${b.datei}, ${id}: ragt über sein Feld hinaus – bitte ansehen`);
        schreibe(id, t.webp, b.datei);
      }
    }
    for (const id of o.muster) {
      const datei = `bau-${ort}-muster-${id}.png`;
      if (fehlt.includes(datei)) continue;
      const t = await schneideMuster(chrome, datei);
      if (t.klein) console.log(`  ${datei}: kleiner als 900 Pixel, wirkt weich`);
      schreibe(id, t.webp, datei);
    }
    for (const [id, von] of Object.entries(o.leihen || {})) if (z.ui[`bau-${von}`]?.[id]) z.ui[gruppe][id] = z.ui[`bau-${von}`][id];
    console.log(`${gruppe}: ${Object.keys(z.ui[gruppe]).length} Teile, ${kb.toFixed(0)} KB${fehlt.length ? ` – es fehlen: ${fehlt.join(', ')}` : ''}`);
  }
  const sw = readFileSync('sw.js', 'utf8').replace(/\r\n/g, '\n');
  const anfang = '  // Baukasten der Minispiel-Karten (trägt tools/baukasten.mjs ein)\n', ende = '  // Ende des Baukastens\n';
  if (!sw.includes(anfang) || !sw.includes(ende)) throw new Error('sw.js: Merkzeilen für den Baukasten fehlen');
  writeFileSync('sw.js', sw.slice(0, sw.indexOf(anfang) + anfang.length) + liste.map((p) => `  '${p}',\n`).join('') + sw.slice(sw.indexOf(ende)));
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const z = JSON.parse(readFileSync('assets/zuordnung.json', 'utf8'));
  const chrome = await openChrome();
  try { await schneideBaukaesten(chrome, z); } finally { chrome.close(); }
  writeFileSync('assets/zuordnung.json', JSON.stringify(z, null, 2) + '\n');
}
