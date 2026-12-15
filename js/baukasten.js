// Baukasten für die Karten des Minispiels: Statt eines großen Bildes setzt das Spiel die Karte aus einzelnen gemalten
// Teilen zusammen (assets/ui/bau-<ort>/, zugeschnitten von tools/baukasten.mjs). Der Grundriss bleibt der aus
// js/laufkarten.js – Bild und Hindernis gehören immer zusammen, und die Karte kann wachsen, ohne dass neue Bilder nötig sind.
//
// Boden: nahtlose Muster (Wiese, Weg, Wasser …) mit weichen Rändern, dazu Schatten, Blumen und Gras. Er wird in Feldern
// vorgemalt und aufgehoben: solange die Figur steht, eines nach dem anderen für die ganze Karte – so bleibt das Laufen flüssig.
// Stehendes: Häuser, Bäume, Zäune. Sie werden mit den Figuren nach der Tiefe sortiert. Läuft die Heldin hinter ein Haus,
// wird es durchscheinend.
import { bildLaden } from './laufwelt.js';

const FELD = 700; // Kantenlänge eines Bodenfelds in Welt-Einheiten
const MERKEN = 40; // so viele Felder bleiben im Speicher

// Welche Teile ein Ort braucht. Fehlt eines, bleibt das Spiel bei der gemalten Karte.
// baeume: einzeln stehende Bäume, wald: der Rand der Karte (doppelt genannt = häufiger).
export const BAUKASTEN = {
  kleinwurzel: {
    muster: ['wiese', 'wiese-hoch', 'weg', 'wasser', 'korn'],
    teile: ['hoehle', 'hoehle-2', 'hoehle-3', 'buehlhaus', 'muehle', 'garten',
      'apfelbaum', 'laubbaum', 'laubbaum-2', 'busch', 'fels', 'fels-2', 'heu', 'heu-2', 'hecke', 'briefkasten', 'bienenkorb', 'vogelscheuche',
      'blumen', 'blumen-2', 'gras', 'schilf', 'festbaum', 'bruecke', 'ente', 'huhn', 'schaf', 'bank'],
    baeume: ['apfelbaum', 'laubbaum', 'laubbaum-2', 'laubbaum', 'busch'], wald: ['laubbaum', 'laubbaum-2', 'busch', 'laubbaum'],
  },
  hrossmark: {
    muster: ['wiese', 'wiese-hoch', 'weg', 'wasser', 'korn'],
    teile: ['halle', 'langhaus', 'langhaus-2', 'giebelhaus', 'stall', 'koppel',
      'birke', 'birke-2', 'eiche', 'busch', 'fels', 'fels-2', 'heu', 'heu-2', 'huegelgrab', 'brunnen', 'pfahl', 'torpfosten',
      'blumen', 'blumen-2', 'gras', 'schilf', 'pferd-braun', 'pferd-weiss', 'pferd-schwarz', 'fohlen', 'trog', 'bruecke'],
    baeume: ['birke', 'birke-2', 'birke', 'eiche'], wald: ['eiche', 'birke', 'eiche', 'birke-2', 'busch'],
  },
  zwergenmine: {
    muster: ['boden', 'weg', 'abgrund'],
    teile: ['felswand', 'felswand-2', 'truemmer', 'truemmer-2', 'esse', 'saeule', 'saeule-2', 'fackelsaeule', 'statue', 'stalagmit', 'stalagmit-2', 'fels', 'fels-2',
      'kristall', 'erz', 'lore', 'feuerschale', 'pilze', 'geroell', 'schild-axt', 'kohle'],
  },
};

const LICHT = {
  fackelsaeule: { r: 230, hoch: 80, a: 0.5, farbe: '255,140,50' }, feuerschale: { r: 230, hoch: 55, a: 0.5, farbe: '255,140,50' },
  esse: { r: 330, hoch: 60, a: 0.6, farbe: '255,120,40' }, kristall: { r: 150, hoch: 40, a: 0.32, farbe: '70,150,255', ruhig: true },
};
const SCHEIN = {};
function schein(farbe) {
  if (SCHEIN[farbe]) return SCHEIN[farbe];
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'), v = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  for (const [t, a] of [[0, 0.9], [0.25, 0.5], [0.6, 0.14], [1, 0]]) v.addColorStop(t, `rgba(${farbe},${a})`);
  g.fillStyle = v; g.fillRect(0, 0, 256, 256);
  return (SCHEIN[farbe] = c);
}

export function baukastenVollstaendig(ort, bilder) {
  const b = BAUKASTEN[ort];
  return !!b && !!bilder && [...b.muster, ...b.teile].every((id) => bilder[id]);
}

function zufall(seed) { let s = (Math.abs(Math.round(seed)) % 2147483646) + 1; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }

// Bäume stehen auf einem Stamm: Blockiert wird nur der Fuß, unter der Krone kann man hindurch
export function baukastenHindernisse(hindernisse) {
  return hindernisse.map((h) => {
    if (h[4] !== 'baum' || h[2] >= 300 || h[3] >= 300) return h;
    const fest = h[2] > 200, b = fest ? 130 : 60, t = fest ? 80 : 50; // der alte Festbaum: dicker Stamm, etwas nach links gerückt (rechts steht eine Station)
    return [h[0] + h[2] / 2 - b / 2 - (fest ? 60 : 0), h[1] + h[3] - t, b, t, 'baum'];
  });
}

// Aus den Hindernissen wird die Liste der stehenden Teile: { id, x, y (Fußlinie), b (Breite), spiegel, tiefe }
export function stehendeTeile(k) {
  const aus = [], stil = BAUKASTEN[k.id];
  let hoehlen = 0;
  const wahl = (z, liste) => liste[Math.floor(z() * liste.length)];
  for (const [x, y, b, h, art] of k.hindernisse) {
    const z = zufall(x * 7 + y * 13 + 1), mx = x + b / 2, fuss = y + h, spiegel = z() < 0.5;
    const teil = (id, breite, mehr) => aus.push({ id, x: mx, y: fuss, b: breite, spiegel, tiefe: h, ...mehr });
    if (art === 'baum' && (b > 300 || h > 300)) { // Waldrand
      const n = Math.round(Math.max(b, h) / 95);
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n, quer = b > h;
        aus.push({ id: wahl(z, stil.wald), x: quer ? x + t * b : mx + (z() - 0.5) * 30, y: quer ? fuss - z() * 24 : y + t * h, b: 170 + z() * 50, spiegel: z() < 0.5, tiefe: 40, rand: true });
      }
    } else if (art === 'baum' && b > 100) teil('festbaum', 370, { tiefe: 90 });
    else if (art === 'baum') teil(wahl(z, stil.baeume), 190 + z() * 40, { tiefe: 40 });
    else if (art === 'haus' && b > 300) teil('buehlhaus', b * 1.18, { spiegel: false });
    else if (art === 'haus') {
      teil(['hoehle', 'hoehle-2', 'hoehle-3'][hoehlen++ % 3], b * 1.16); // der Reihe nach, damit Nachbarn verschiedene Türen haben
      // vor und neben der Tür: Briefkasten, Bank oder ein Huhn (nur gemalt, nichts davon blockiert)
      const w = z(), seite = z() < 0.5 ? -1 : 1;
      if (w < 0.8) aus.push({ id: w < 0.35 ? 'briefkasten' : w < 0.58 ? 'bank' : 'huhn', x: mx + seite * (b * 0.5 + 26), y: fuss + 12, b: w < 0.35 ? 36 : w < 0.58 ? 78 : 40, spiegel, tiefe: 16, fest: true });
    } else if (art === 'muehle') teil('muehle', b * 1.25, { spiegel: false });
    else if (art === 'garten') {
      teil('garten', b * 1.08, { ohneSchatten: true });
      if (z() < 0.6) aus.push({ id: 'bienenkorb', x: mx + b * 0.5 + 34, y: fuss + 4, b: 52, spiegel, tiefe: 24, fest: true });
    } else if (art === 'hecke') { // Busch an Busch, längs oder quer
      const quer = b > h, dick = quer ? h : b, n = Math.max(2, Math.round((quer ? b : h) / (dick * 0.8)));
      for (let i = 0; i < n; i++) aus.push({ id: 'hecke', x: quer ? x + ((i + 0.5) * b) / n : mx, y: quer ? fuss : y + dick * 0.7 + ((h - dick * 0.7) * i) / (n - 1), b: dick * 1.4, spiegel: z() < 0.5, tiefe: 26, fest: true });
    }
    else if (art === 'wand' && (b > 400 || h > 400)) { // Rand der Mine: Fels an Fels
      const quer = b > h, n = Math.round(quer ? b / 190 : h / 85);
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n;
        aus.push({ id: 'felswand-2', x: quer ? x + t * b : x + (x < k.b / 2 ? -14 : b + 14), y: quer ? fuss : y + t * h + 40, b: quer ? 250 : 200, spiegel: z() < 0.5, tiefe: 30, rand: true, fest: true });
      }
    } else if (art === 'wand') { // Felsblock aus zwei Reihen, davor manchmal ein Fund
      aus.push({ id: 'felswand-2', x: mx, y: fuss - h * 0.45, b: b * 1.16, spiegel, tiefe: h * 0.5, fest: true });
      teil(z() < 0.5 ? 'felswand' : 'felswand-2', b * 1.2, { spiegel: !spiegel, fest: true });
      const w = z(), seite = z() < 0.5 ? -1 : 1;
      if (w < 0.2) aus.push({ id: 'statue', x: mx, y: fuss + 10, b: 92, tiefe: 24, fest: true });
      else if (w < 0.9) {
        const [id, breite] = wahl(z, [['kristall', 84], ['erz', 84], ['lore', 100], ['stalagmit', 78], ['stalagmit-2', 62], ['kohle', 74], ['schild-axt', 62], ['fels', 70], ['feuerschale', 62], ['feuerschale', 62]]);
        aus.push({ id, x: mx + seite * b * 0.4, y: fuss + 12, b: breite, spiegel, tiefe: 22, fest: true });
      }
    } else if (art === 'saeule') { const w = z(); teil(w < 0.5 ? 'fackelsaeule' : w < 0.8 ? 'saeule' : 'saeule-2', 92, { spiegel: false }); }
    else if (art === 'truemmer') teil(wahl(z, ['truemmer', 'truemmer-2']), b * 1.2, { fest: true });
    else if (art === 'esse') teil('esse', b * 1.25, { spiegel: false, fest: true });
    else if (art === 'halle') teil('halle', b * 1.16, { spiegel: false });
    else if (art === 'langhaus') (b >= h ? teil(wahl(z, ['langhaus', 'langhaus-2']), b * 1.12) : teil('giebelhaus', b * 1.35));
    else if (art === 'stall') teil('stall', b * 1.15);
    else if (art === 'heu') teil(wahl(z, ['heu', 'heu-2']), b * 1.15);
    else if (art === 'fels') teil(wahl(z, ['fels', 'fels-2']), b * 1.3);
    else if (art === 'grabhuegel') teil('huegelgrab', b * 1.15);
    else if (art === 'brunnen') teil('brunnen', b * 1.15);
    else if (art === 'koppel') {
      const pferde = ['pferd-braun', 'pferd-weiss', 'pferd-schwarz', 'fohlen'].map((id) => [z(), id]).sort((p, q) => p[0] - q[0]).slice(0, 3)
        .map(([, id], i) => ({ id, dx: (i - 1) * b * 0.28 + (z() - 0.5) * 30, dy: -h * (i === 1 ? 0.22 : 0.48), b: id === 'fohlen' ? 80 : 118, spiegel: z() < 0.5 }));
      teil('koppel', b * 1.04, { spiegel: false, ohneSchatten: true, inhalt: [...pferde, { id: 'trog', dx: b * 0.34, dy: -h * 0.16, b: 74 }].sort((p, q) => p.dy - q.dy) });
    }
  }
  // Palisade: Pfahl an Pfahl entlang der Linie, an den Toren geschnitzte Torpfosten
  for (const d of k.deko.filter((e) => e.art === 'palisade')) {
    const offen = (p) => d.luecken.some((l) => Math.hypot(p[0] - l[0], p[1] - l[1]) < d.lueckeLang);
    let s = 0;
    d.pkt.forEach((p, i) => {
      if (!i) return;
      const v = d.pkt[i - 1];
      s += Math.hypot(p[0] - v[0], p[1] - v[1]);
      if (offen(p) !== offen(v)) { aus.push({ id: 'torpfosten', x: p[0], y: p[1] + 24, b: 104, tiefe: 30, fest: true }); return; }
      if (offen(p) || s < 30) return;
      s = 0;
      aus.push({ id: 'pfahl', x: p[0], y: p[1] + 20, b: 46, spiegel: i % 2 === 0, tiefe: 24, fest: true });
    });
  }
  // Kleinwurzel: Enten auf dem Weiher, Vogelscheuchen im Feld, Schafe daneben
  if (k.id === 'kleinwurzel') {
    for (const [x, y, b, h, art] of k.hindernisse) if (art === 'wasser') for (const [fx, fy, sp] of [[0.3, 0.45, false], [0.42, 0.62, false], [0.7, 0.5, true]]) aus.push({ id: 'ente', x: x + b * fx, y: y + h * fy, b: 46, spiegel: sp, tiefe: 10, fest: true });
    for (const f of k.deko) if (f.art === 'feld') {
      aus.push({ id: 'vogelscheuche', x: f.x + f.b * 0.55, y: f.y + f.h * 0.6, b: 92, tiefe: 20 });
      for (const [dx, dy, sp] of [[-70, 0.35, false], [-110, 0.75, true]]) aus.push({ id: 'schaf', x: f.x + dx, y: f.y + f.h * dy, b: 78, spiegel: sp, tiefe: 26, fest: true });
    }
  }
  return aus.sort((p, q) => p.y - q.y);
}

// Kleinkram am Boden: Blumen und Gras auf der Wiese, Schilf und Steine am Ufer
function bodenschmuck(k) {
  const z = zufall(4711), aus = [];
  if (k.dunkel) { // Mine: Geröll und leuchtende Pilze, aber nicht über der Schlucht
    const tief = k.hindernisse.filter((h) => h[4] === 'grube');
    for (let i = 0; i < 420; i++) {
      const x = z() * k.b, y = z() * k.h, w = z();
      if (tief.some(([hx, hy, hb, hh]) => x > hx - 60 && x < hx + hb + 60 && y > hy - 40 && y < hy + hh + 70) || k.deko.some((d) => d.art === 'bruecke' && Math.abs(d.x + d.b / 2 - x) < 220 && Math.abs(d.y + d.h / 2 - y) < 240)) continue;
      aus.push({ id: w < 0.7 ? 'geroell' : w < 0.85 ? 'fels-2' : 'pilze', x, y, b: w < 0.7 ? 46 + z() * 40 : 30 + z() * 18, spiegel: z() < 0.5 });
    }
    return aus.sort((p, q) => p.y - q.y);
  }
  const fluss = k.deko.filter((d) => d.art === 'fluss'), wege = k.deko.filter((d) => d.art === 'weg'), felder = k.deko.filter((d) => d.art === 'feld'), weiher = k.hindernisse.filter((h) => h[4] === 'wasser');
  const frei = (x, y) => !weiher.some(([hx, hy, hb, hh]) => x > hx - 50 && x < hx + hb + 50 && y > hy - 30 && y < hy + hh + 60) && !wege.some((w) => w.pkt.some((p) => Math.hypot(p[0] - x, p[1] - y) < w.breite / 2 + 22))
    && !fluss.some((w) => w.pkt.some((p) => Math.hypot(p[0] - x, p[1] - y) < w.dicke / 2 + 40))
    && !felder.some((f) => x > f.x - 20 && x < f.x + f.b + 20 && y > f.y - 20 && y < f.y + f.h + 40);
  for (let i = 0; i < 900; i++) {
    const x = z() * k.b, y = z() * k.h, w = z();
    if (frei(x, y)) aus.push({ id: w < 0.22 ? 'blumen' : w < 0.4 ? 'blumen-2' : 'gras', x, y, b: w < 0.4 ? 70 + z() * 40 : 44 + z() * 34, spiegel: z() < 0.5 });
  }
  const amRand = (pkt, weite, schritt, setze) => {
    let s = 0;
    for (let i = 1; i < pkt.length - 1; i++) {
      s += Math.hypot(pkt[i][0] - pkt[i - 1][0], pkt[i][1] - pkt[i - 1][1]);
      if (s < schritt) continue;
      s = 0;
      const dx = pkt[i + 1][0] - pkt[i - 1][0], dy = pkt[i + 1][1] - pkt[i - 1][1], l = Math.hypot(dx, dy) || 1;
      for (const sg of [1, -1]) setze(pkt[i][0] - (dy / l) * sg * weite, pkt[i][1] + (dx / l) * sg * weite, pkt[i]);
    }
  };
  for (const f of fluss) amRand(f.pkt, f.dicke / 2 + 12, 70, (x, y, p) => {
    if (f.luecken.some((l) => Math.hypot(p[0] - l[0], p[1] - l[1]) < f.lueckeLang + 40)) return;
    const w = z();
    if (w < 0.45) aus.push({ id: 'schilf', x, y: y + 16, b: 62 + z() * 30, spiegel: z() < 0.5 });
    else if (w < 0.75) aus.push({ id: z() < 0.5 ? 'fels' : 'fels-2', x, y: y + 12, b: 34 + z() * 26, spiegel: z() < 0.5 });
  });
  for (const [x, y, b, h] of weiher) for (let i = 0; i < 16; i++) { // Schilf und Steine rund um den Weiher
    const w = (i / 16) * Math.PI * 2 + z() * 0.2;
    aus.push({ id: z() < 0.65 ? 'schilf' : 'fels', x: x + b / 2 + Math.cos(w) * b * 0.5, y: y + h / 2 + Math.sin(w) * h * 0.5 + 14, b: 44 + z() * 30, spiegel: z() < 0.5 });
  }
  return aus.sort((p, q) => p.y - q.y);
}

// pfade: id → Bildadresse. Rückgabe: { bereit(), boden(g, sicht, mass), stehend(sicht, held) }
export function erstelleBaukasten(k, pfade) {
  const bild = (id) => bildLaden(pfade[id]);
  const alle = Object.keys(pfade);
  alle.forEach(bild);
  const teile = stehendeTeile(k), schmuck = bodenschmuck(k);
  const nach = (art) => k.deko.filter((d) => d.art === art);
  const wege = nach('weg'), fluss = nach('fluss'), bruecken = nach('bruecke'), felder = nach('feld'), huegel = nach('huegel'), weiher = k.hindernisse.filter((h) => h[4] === 'wasser');

  const z = zufall(99);
  const inseln = Array.from({ length: 90 }, () => ({ x: z() * k.b, y: z() * k.h, r: 130 + z() * 260 })); // hohes Gras
  const linie = (pkt, zittern = 0) => {
    const p = new Path2D();
    pkt.forEach(([x, y], i) => {
      const dx = zittern * (Math.sin(i * 1.7) + Math.sin(i * 0.61 + 2)) * 0.5, dy = zittern * (Math.cos(i * 1.3) + Math.sin(i * 0.47)) * 0.5;
      if (i) p.lineTo(x + dx, y + dy); else p.moveTo(x + dx, y + dy);
    });
    return p;
  };
  const wegLinien = wege.map((w) => ({ p: linie(w.pkt, 7), pkt: w.pkt, b: w.breite }));
  const flussLinien = fluss.map((w) => ({ p: linie(w.pkt, 5), pkt: w.pkt, b: w.dicke }));
  const schlucht = nach('schlucht').map((w) => ({ p: linie([[w.pkt[0][0] - 400, w.pkt[0][1]], ...w.pkt, [w.pkt.at(-1)[0] + 400, w.pkt.at(-1)[1]]]), pkt: w.pkt, b: w.dicke }));
  // einzelne Gruben (die Hindernisse der Schlucht liegen auf ihrer Linie)
  const gruben = k.hindernisse.filter((h) => h[4] === 'grube' && !schlucht.some((s) => Math.abs(h[1] + h[3] / 2 - s.pkt[4][1]) < 120));
  // Furten: Lücken im Fluss, an denen keine Brücke steht
  const furten = fluss.flatMap((f) => f.luecken.filter((l) => !bruecken.some((b) => Math.hypot(b.x + b.b / 2 - l[0], b.y + b.h / 2 - l[1]) < 200)));

  const merk = new Map();
  let stand = 0, letztesMass = 0;
  const hilfe = document.createElement('canvas'), hg = hilfe.getContext('2d');

  function maleTeil(g, t, alpha = 1) {
    const im = bild(t.id);
    if (!im) return;
    const h = (t.b * im.height) / im.width;
    g.save();
    if (alpha < 1) g.globalAlpha = alpha;
    g.translate(t.x, t.y);
    if (t.spiegel) g.scale(-1, 1);
    g.drawImage(im, -t.b / 2, -h, t.b, h);
    g.restore();
  }

  function maleFeld(sx, sy, mass) {
    const c = document.createElement('canvas');
    c.width = c.height = hilfe.width = hilfe.height = Math.ceil((FELD + 6) * mass); // etwas größer als das Feld: Die Nachbarn überlappen, sonst sieht man Fugen
    const g = c.getContext('2d'), x0 = sx * FELD, y0 = sy * FELD;
    const lage = (q) => { q.setTransform(mass, 0, 0, mass, -x0 * mass, -y0 * mass); q.imageSmoothingQuality = 'high'; q.lineCap = 'round'; q.lineJoin = 'round'; };
    lage(g);
    const nah = (x, y, r) => x + r > x0 && x - r < x0 + FELD + 8 && y + r > y0 && y - r < y0 + FELD + 8;
    const muster = (id, welt) => { // welt: so breit liegt das Muster auf der Karte
      const im = bild(id), m = g.createPattern(im, 'repeat'), f = welt / im.width;
      m.setTransform(new DOMMatrix([f, 0, 0, f, 0, 0]));
      return m;
    };
    const flaeche = (fuellung) => { g.fillStyle = fuellung; g.fillRect(x0, y0, FELD + 12, FELD + 12); };
    // Muster durch eine weiche Maske: erst die Form auf die Hilfsfläche, dann das Muster hineinlegen
    const schicht = (fuellung, form, alpha = 1) => {
      hg.setTransform(1, 0, 0, 1, 0, 0); hg.globalCompositeOperation = 'source-over'; hg.clearRect(0, 0, hilfe.width, hilfe.height);
      lage(hg); form(hg);
      hg.globalCompositeOperation = 'source-in'; hg.fillStyle = fuellung; hg.fillRect(x0, y0, FELD + 12, FELD + 12);
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = alpha; g.drawImage(hilfe, 0, 0); g.restore();
    };
    const weich = (q, linien, mehr = 0, rand = 16) => { // Linie mit weichem Rand
      for (const [i, a] of [0.3, 0.45, 0.7, 1].entries()) {
        q.strokeStyle = `rgba(0,0,0,${a})`;
        for (const l of linien) { q.lineWidth = l.b + mehr + rand * (1 - i / 1.5); q.stroke(l.p); }
      }
    };
    // Zwergenmine: Höhlenboden, gepflasterte Gänge, Schlucht und Gruben, steinerne Brücken
    const maleMine = () => {
      flaeche(muster('boden', 760));
      schicht('#120b06', (q) => weich(q, wegLinien, 4, 60), 0.4);
      schicht(muster('weg', 560), (q) => weich(q, wegLinien, -14, 44));
      const rechtecke = (mehr, oben = 0) => (q) => { q.fillStyle = '#000'; for (const [x, y, b, h] of gruben) { q.beginPath(); q.roundRect(x - mehr, y - mehr + oben, b + mehr * 2, h + mehr * 2 - oben, 26); q.fill(); } };
      const tief = (mehr, oben = 0) => (q) => { rechtecke(mehr, oben)(q); q.save(); if (oben) q.translate(0, oben); q.strokeStyle = '#000'; for (const l of schlucht) { q.lineWidth = l.b + mehr * 2 - oben; q.stroke(l.p); } q.restore(); };
      if (gruben.some(([x, y, b, h]) => nah(x + b / 2, y + h / 2, Math.max(b, h) / 2 + 60)) || schlucht.some((l) => l.pkt.some(([, y]) => nah(x0, y, l.b / 2 + 140)))) {
        schicht('#0c0704', tief(30), 0.45);
        schicht(muster('weg', 330), tief(20)); // behauene Kante
        schicht('#0c0704', tief(4));
        schicht(muster('boden', 420), tief(0)); // die Felswand unter der Kante …
        schicht('#0c0704', tief(0), 0.5);
        schicht(muster('abgrund', 900), tief(0, 46)); // … und die Tiefe
      }
      for (const b of bruecken) if (nah(b.x + b.b / 2, b.y + b.h / 2, 260)) {
        const x = b.x + 14, w = b.b - 28, y = b.y - 22, h = b.h + 44;
        g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(x + 12, y + 30, w + 14, h - 50);
        g.fillStyle = muster('weg', 420); g.fillRect(x, y, w, h);
        for (const [mx, licht] of [[x, true], [x + w - 26, false]]) { // Brüstungen mit Goldband
          g.fillStyle = muster('weg', 300); g.fillRect(mx, y, 26, h);
          g.fillStyle = licht ? 'rgba(255,220,170,.16)' : 'rgba(0,0,0,.28)'; g.fillRect(mx, y, 26, h);
          g.strokeStyle = '#1c1008'; g.lineWidth = 4; g.strokeRect(mx, y, 26, h);
          g.strokeStyle = '#c08a2e'; g.lineWidth = 5; g.beginPath(); g.moveTo(mx + 13, y + 10); g.lineTo(mx + 13, y + h - 10); g.stroke();
        }
      }
      for (const s of schmuck) if (nah(s.x, s.y - 30, 130)) maleTeil(g, s);
      for (const t of teile) if (nah(t.x, t.y, t.b)) fleck(g, t.x + t.b * 0.04, t.y - Math.min(t.tiefe, 120) * 0.2, t.b * 0.62, Math.max(16, Math.min(t.tiefe, 120) * 0.45), 0.55);
    };
    function fleck(q, x, y, rx, ry, a) {
      q.save(); q.translate(x, y); q.scale(1, ry / rx);
      const v = q.createRadialGradient(0, 0, 0, 0, 0, rx);
      v.addColorStop(0, `rgba(0,0,0,${a})`); v.addColorStop(0.55, `rgba(0,0,0,${a * 0.75})`); v.addColorStop(1, 'rgba(0,0,0,0)');
      q.fillStyle = v; q.fillRect(-rx, -rx, rx * 2, rx * 2); q.restore();
    }

    if (k.dunkel) { maleMine(); return c; }
    flaeche(muster('wiese', 820));
    schicht(muster('wiese-hoch', 930), (q) => { for (const i of inseln) if (nah(i.x, i.y, i.r)) fleck(q, i.x, i.y, i.r, i.r * 0.7, 0.95); });
    // der Hügel: oben Licht, unten ein Schattensaum
    for (const d of huegel) {
      for (const [dy, f, farbe] of [[70, 1.06, '40,45,10,.20'], [-20, 1, '255,238,160,.20']]) {
        g.save(); g.translate(d.x, d.y + dy); g.scale(1, d.ry / d.rx);
        const v = g.createRadialGradient(0, 0, d.rx * 0.35, 0, 0, d.rx * f);
        v.addColorStop(0, `rgba(${farbe})`); v.addColorStop(0.8, `rgba(${farbe})`); v.addColorStop(1, `rgba(${farbe.replace(/,[^,]+$/, ',0')})`);
        g.fillStyle = v; g.fillRect(-d.rx * 1.1, -d.rx * 1.1, d.rx * 2.2, d.rx * 2.2); g.restore();
      }
    }
    for (const f of felder) if (nah(f.x + f.b / 2, f.y + f.h / 2, f.b / 2)) schicht(muster('korn', 520), (q) => {
      for (const [i, a] of [0.35, 0.6, 1].entries()) { q.fillStyle = `rgba(0,0,0,${a})`; q.beginPath(); q.roundRect(f.x + i * 6, f.y + i * 6, f.b - i * 12, f.h - i * 12, 34); q.fill(); }
    });
    const beruehrt = (linien, mehr) => linien.some((l) => l.pkt.some(([x, y]) => nah(x, y, l.b / 2 + mehr)));
    if (beruehrt(wegLinien, 50)) {
      schicht('#4d3a1c', (q) => weich(q, wegLinien, 8, 22), 0.4);
      schicht(muster('weg', 640), (q) => weich(q, wegLinien, -4));
    }
    if (beruehrt(flussLinien, 70)) {
      schicht(muster('weg', 420), (q) => weich(q, flussLinien, 26, 26)); // Uferstreifen
      schicht('#3a2c18', (q) => weich(q, flussLinien, 8, 12), 0.55);
      schicht(muster('wasser', 620), (q) => weich(q, flussLinien, -6, 8));
      // Furt: flaches Wasser, durch das der Weg hindurchscheint
      schicht(muster('weg', 640), (q) => { for (const [x, y] of furten) if (nah(x, y, 190)) fleck(q, x, y, 180, 105, 1); }, 0.62);
    }
    for (const [x, y, b, h] of weiher) if (nah(x + b / 2, y + h / 2, b / 2 + 40)) {
      const form = (mehr) => (q) => { for (const [i, a] of [0.35, 0.6, 1].entries()) { const e = mehr - i * 6; q.fillStyle = `rgba(0,0,0,${a})`; q.beginPath(); q.roundRect(x - e, y - e, b + e * 2, h + e * 2, Math.min(b, h) * 0.48); q.fill(); } };
      schicht(muster('weg', 420), form(30));
      schicht('#3a2c18', form(16), 0.55);
      schicht(muster('wasser', 620), form(8));
    }
    for (const s of schmuck) if (nah(s.x, s.y - 30, 130)) maleTeil(g, s);
    for (const t of teile) {
      if (t.ohneSchatten || !nah(t.x, t.y, t.b)) continue;
      fleck(g, t.x + t.b * 0.04, t.y - Math.min(t.tiefe, 120) * 0.22, t.b * 0.6, Math.max(14, Math.min(t.tiefe, 120) * 0.42), t.fest ? 0.3 : 0.42);
    }
    for (const b of bruecken) if (nah(b.x + b.b / 2, b.y + b.h / 2, b.b)) {
      const w = b.b * 1.06, x = b.x + b.b / 2 - w / 2, y = b.y - b.h * 0.06, h = b.h * 1.12;
      const kaputt = b.kaputt && bild('bruecke-kaputt'), im = kaputt || bild('bruecke');
      fleck(g, b.x + b.b / 2, b.y + b.h * 0.8, b.b * 0.5, b.h * 0.4, 0.45);
      if (im && b.kaputt && !kaputt) { // die Mitte fehlt: zwei Stücke mit zackigen Bruchkanten
        const zacken = [0.36, 0.3, 0.39, 0.32, 0.37, 0.29, 0.38, 0.33];
        g.save(); g.beginPath();
        for (const links of [true, false]) {
          const kante = (i) => x + w * (links ? zacken[i] : 1 - zacken[(i + 3) % 8]), aussen = links ? x : x + w;
          g.moveTo(aussen, y); zacken.forEach((_, i) => g.lineTo(kante(i), y + (h * i) / 7)); g.lineTo(aussen, y + h); g.closePath();
        }
        g.clip(); g.drawImage(im, x, y, w, h); g.restore();
      } else if (im) g.drawImage(im, x, y, w, h);
    }
    return c;
  }

  // Wo steht die Heldin hinter einem Haus oder einer Krone? Dort wird das Teil durchscheinend.
  const verdeckt = (t, h, held) => !t.fest && held.y < t.y && held.y > t.y - h + 10 && Math.abs(held.x - t.x) < t.b * 0.46;

  return {
    teile,
    bereit: () => alle.every(bild),
    // Feuerschein (nur in der Mine): ein vorgemalter Lichtfleck, additiv über die Dunkelheit gelegt
    lichter(g, s, zeit) {
      g.save(); g.globalCompositeOperation = 'lighter';
      for (const t of teile) {
        const l = LICHT[t.id];
        if (!l || t.x + l.r < s.x0 || t.x - l.r > s.x1 || t.y + l.r < s.y0 || t.y - l.r * 1.5 > s.y1) continue;
        g.globalAlpha = l.a * (l.ruhig ? 1 : 0.9 + Math.sin(zeit * 7 + t.x) * 0.06 + Math.sin(zeit * 11.3 + t.y) * 0.04);
        g.drawImage(schein(l.farbe), t.x - l.r, t.y - l.hoch - l.r, l.r * 2, l.r * 2);
      }
      g.restore();
    },
    neuMalen: () => merk.clear(), // der Boden hat sich geändert (Brücke repariert)
    boden(g, s, mass, ruhig) { // ruhig: die Figur steht, es ist Zeit zum Vormalen
      if (mass !== letztesMass) { merk.clear(); letztesMass = mass; }
      const b0 = Math.floor(s.x0 / FELD), b1 = Math.floor(s.x1 / FELD), h0 = Math.floor(s.y0 / FELD), h1 = Math.floor(s.y1 / FELD);
      const hole = (x, y) => {
        const key = x + ',' + y;
        let f = merk.get(key);
        if (!f) merk.set(key, (f = { c: maleFeld(x, y, mass), t: 0 }));
        f.t = ++stand;
        return f.c;
      };
      const da = (x, y) => x * FELD < k.b && y * FELD < k.h && x >= 0 && y >= 0;
      let neu = 0;
      for (let y = h0; y <= h1; y++) for (let x = b0; x <= b1; x++) if (da(x, y)) {
        if (!merk.has(x + ',' + y)) neu++;
        const c = hole(x, y);
        g.drawImage(c, x * FELD, y * FELD, c.width / mass, c.height / mass);
      }
      // Vorrat: beim Laufen nur die Nachbarfelder, im Stehen nach und nach die weitere Umgebung
      const weite = ruhig && merk.size < MERKEN ? 8 : 1;
      if (!neu) vorrat: for (let r = 1; r <= weite; r++) for (let y = h0 - r; y <= h1 + r; y++) for (let x = b0 - r; x <= b1 + r; x++) if (da(x, y) && !merk.has(x + ',' + y)) { hole(x, y); break vorrat; }
      while (merk.size > MERKEN) {
        let alt = null;
        for (const [key, f] of merk) if (!alt || f.t < merk.get(alt).t) alt = key;
        merk.delete(alt);
      }
    },
    stehend(s, held) {
      const aus = [];
      for (const t of teile) {
        if (t.x + t.b < s.x0 || t.x - t.b > s.x1 || t.y < s.y0 || t.y - t.b * 2.2 > s.y1) continue;
        const im = bild(t.id);
        if (!im) continue;
        const ziel = verdeckt(t, (t.b * im.height) / im.width, held) ? 0.42 : 1;
        t.alpha = (t.alpha ?? 1) + (ziel - (t.alpha ?? 1)) * 0.18;
        aus.push({ y: t.y, male: (g) => {
          maleTeil(g, t, t.alpha > 0.98 ? 1 : t.alpha);
          for (const i of t.inhalt || []) maleTeil(g, { ...i, x: t.x + i.dx, y: t.y + i.dy });
        } });
      }
      return aus;
    },
  };
}
