// Karten für „Die verstreuten Runen“: Kleinwurzel, Hrossmark, Zwergenmine (je 4800 × 3200 Welt-Einheiten, etwa drei
// Bildschirme hoch und vier breit). Die Karten sind verwobene Dörfer: Häuserblöcke mit Gassen dazwischen, kein zentraler
// Platz – um jeden Block führt ein Rundweg, so kann man einem Ork immer ausweichen.
// Der Grundriss entsteht hier im Code (fester Zufall); daraus wird die Vorlagen-Skizze für die gemalte Karte
// (tools/kartenvorlage.mjs, BILDER-OFFEN.md). So passen Bild und Hindernisse zusammen.
// hindernisse: [x, y, b, h, art] – blockieren. deko: nur gemalt. stellen: Plätze für Stationen, runen: Fundorte,
// gegner: Runden der Orks. bild: gemalte Karte (sobald vorhanden) – sonst zeichnet male() den Platzhalter.

const B = 4800, H = 3200;
const rand = (b, h, art) => [[0, 0, b, 90, art], [0, h - 90, b, 90, art], [0, 0, 90, h, art], [b - 90, 0, 90, h, art]];

// ---------- Platzhalter-Malerei ----------
function zufall(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
function flecken(g, farbe, n, r, seed) {
  const z = zufall(seed);
  g.fillStyle = farbe;
  for (let i = 0; i < n; i++) { g.beginPath(); g.arc(z() * B, z() * H, r * (0.5 + z()), 0, Math.PI * 2); g.fill(); }
}
function rund(g, x, y, b, h, r) { g.beginPath(); g.roundRect(x, y, b, h, r); }
function weg(g, pkt, breite, farbe, rand2) {
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = rand2; g.lineWidth = breite + 14;
  g.beginPath(); pkt.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
  g.strokeStyle = farbe; g.lineWidth = breite;
  g.beginPath(); pkt.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
}
function baum(g, x, y, r, farbe = '#2f5a2a') {
  g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x + r * 0.2, y + r * 0.35, r, r * 0.6, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = farbe; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(255,255,200,.18)'; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.3, r * 0.55, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(20,30,10,.6)'; g.lineWidth = 4; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
}
function maleHindernis(g, [x, y, b, h, art]) {
  const umriss = () => { g.strokeStyle = '#2a1a0c'; g.lineWidth = 5; g.stroke(); };
  switch (art) {
    case 'baum': {
      const z = zufall(Math.round(x * 7 + y * 13 + 1));
      const r = Math.min(b, h) / 2;
      if (b > h * 1.6 || h > b * 1.6) { // Waldrand: viele Bäume
        const n = Math.max(2, Math.round(Math.max(b, h) / 90));
        for (let i = 0; i < n; i++) baum(g, b > h ? x + (i + 0.5) * (b / n) : x + b / 2 + (z() - 0.5) * 20, b > h ? y + h / 2 + (z() - 0.5) * 20 : y + (i + 0.5) * (h / n), Math.max(r, 48) * (0.9 + z() * 0.4), z() > 0.5 ? '#2f5a2a' : '#3b6b2f');
      } else baum(g, x + b / 2, y + h / 2, r * 1.05, '#3b6b2f');
      break;
    }
    case 'haus': // Hobbithöhle: grüner Hügel mit runder Tür
      g.fillStyle = 'rgba(0,0,0,.25)'; rund(g, x + 10, y + 16, b, h, h / 2); g.fill();
      g.fillStyle = '#6f9a3c'; rund(g, x, y, b, h, h / 2); g.fill(); umriss();
      g.fillStyle = '#83b04a'; rund(g, x + b * 0.1, y + h * 0.08, b * 0.8, h * 0.4, h / 4); g.fill();
      g.fillStyle = '#3f6e2c'; g.beginPath(); g.arc(x + b / 2, y + h - 4, h * 0.26, Math.PI, 0); g.fill(); umriss();
      g.fillStyle = '#e8b23a'; g.beginPath(); g.arc(x + b / 2 + h * 0.12, y + h - h * 0.12, 6, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ffd97a'; for (const dx of [-0.3, 0.3]) { g.beginPath(); g.arc(x + b / 2 + b * dx, y + h * 0.7, h * 0.08, 0, Math.PI * 2); g.fill(); }
      break;
    case 'wasser':
      g.fillStyle = '#3f7fb0'; rund(g, x, y, b, h, 30); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 4;
      for (let i = 0; i < Math.max(b, h) / 70; i++) {
        const t = i * 70 + 20;
        g.beginPath();
        if (b > h) { g.moveTo(x + t, y + h * 0.4); g.quadraticCurveTo(x + t + 15, y + h * 0.3, x + t + 30, y + h * 0.4); }
        else { g.moveTo(x + b * 0.3, y + t); g.quadraticCurveTo(x + b * 0.45, y + t - 12, x + b * 0.6, y + t); }
        g.stroke();
      }
      break;
    case 'zaun':
      g.fillStyle = '#7a5230';
      if (b > h) { g.fillRect(x, y + h / 2 - 4, b, 8); for (let i = x; i <= x + b; i += 50) g.fillRect(i - 6, y - 6, 12, h + 12); }
      else { g.fillRect(x + b / 2 - 4, y, 8, h); for (let i = y; i <= y + h; i += 50) g.fillRect(x - 6, i - 6, b + 12, 12); }
      break;
    case 'fels': case 'kristall': {
      const z = zufall(Math.round(x + y));
      g.fillStyle = art === 'fels' ? '#8a8a82' : '#7d5bb0';
      g.beginPath();
      for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2, rr = 0.42 + z() * 0.12; g.lineTo(x + b / 2 + Math.cos(a) * b * rr, y + h / 2 + Math.sin(a) * h * rr); }
      g.closePath(); g.fill(); umriss();
      g.fillStyle = art === 'fels' ? 'rgba(255,255,255,.2)' : 'rgba(230,200,255,.5)';
      g.beginPath(); g.arc(x + b * 0.4, y + h * 0.35, Math.min(b, h) * 0.15, 0, Math.PI * 2); g.fill();
      break;
    }
    case 'stand': // Marktstand mit gestreiftem Dach
      g.fillStyle = '#8a5a34'; g.fillRect(x, y + h * 0.45, b, h * 0.55);
      for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#f1e5c9' : '#b8432f'; g.fillRect(x + (i * b) / 6, y, b / 6, h * 0.5); }
      g.strokeStyle = '#2a1a0c'; g.lineWidth = 4; g.strokeRect(x, y, b, h);
      break;
    case 'brunnen':
      g.fillStyle = '#9a948a'; g.beginPath(); g.ellipse(x + b / 2, y + h / 2, b / 2, h / 2, 0, 0, Math.PI * 2); g.fill(); umriss();
      g.fillStyle = '#28506e'; g.beginPath(); g.ellipse(x + b / 2, y + h / 2, b / 3, h / 3, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#7a4a26'; g.fillRect(x + 6, y - 30, 10, h * 0.6); g.fillRect(x + b - 16, y - 30, 10, h * 0.6); g.fillRect(x - 6, y - 40, b + 12, 16);
      break;
    case 'muehle': case 'halle': case 'stall': case 'esse': case 'stollen': {
      const dach = { muehle: '#9a6a3a', halle: '#c9a24e', stall: '#8a5a34', esse: '#5a524a', stollen: '#3a322c' }[art];
      g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x + 14, y + 18, b, h);
      g.fillStyle = art === 'esse' ? '#4a443e' : '#7a4a26'; g.fillRect(x, y + h * 0.35, b, h * 0.65);
      g.fillStyle = dach; g.beginPath(); g.moveTo(x - 10, y + h * 0.45); g.lineTo(x + b / 2, y); g.lineTo(x + b + 10, y + h * 0.45); g.closePath(); g.fill(); umriss();
      g.strokeStyle = '#2a1a0c'; g.lineWidth = 5; g.strokeRect(x, y + h * 0.35, b, h * 0.65);
      if (art === 'muehle') { g.strokeStyle = '#5a3a1e'; g.lineWidth = 14; g.beginPath(); g.moveTo(x + b / 2 - 120, y - 60); g.lineTo(x + b / 2 + 120, y + 180); g.moveTo(x + b / 2 + 120, y - 60); g.lineTo(x + b / 2 - 120, y + 180); g.stroke(); }
      if (art === 'halle') { g.fillStyle = '#b8432f'; for (const dx of [0.2, 0.8]) g.fillRect(x + b * dx - 18, y + h * 0.5, 36, 70); g.fillStyle = '#3a2410'; g.fillRect(x + b / 2 - 40, y + h - 90, 80, 90); }
      if (art === 'esse') { const gl = g.createRadialGradient(x + b / 2, y + h * 0.75, 5, x + b / 2, y + h * 0.75, 120); gl.addColorStop(0, 'rgba(255,170,60,.9)'); gl.addColorStop(1, 'rgba(255,120,30,0)'); g.fillStyle = gl; g.fillRect(x - 60, y, b + 120, h + 60); }
      break;
    }
    case 'heu':
      g.fillStyle = '#d8b850'; g.beginPath(); g.ellipse(x + b / 2, y + h / 2, b / 2, h / 2, 0, 0, Math.PI * 2); g.fill(); umriss();
      break;
    case 'saeule':
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + 14, y + 18, b, h);
      g.fillStyle = '#7a7268'; g.fillRect(x, y, b, h); g.fillStyle = '#968c80'; g.fillRect(x + 12, y + 12, b - 24, h - 24);
      g.strokeStyle = '#2a1a0c'; g.lineWidth = 5; g.strokeRect(x, y, b, h);
      g.strokeStyle = '#c9a24e'; g.lineWidth = 3; g.strokeRect(x + 26, y + 26, b - 52, h - 52);
      break;
    case 'grube':
      g.fillStyle = '#0d0806'; rund(g, x, y, b, h, 40); g.fill();
      g.strokeStyle = '#5a4a3a'; g.lineWidth = 14; g.stroke();
      break;
    case 'wand': {
      const z = zufall(Math.round(x * 7 + y * 3));
      g.fillStyle = '#2a211b'; g.fillRect(x, y, b, h);
      g.fillStyle = '#3d3229';
      for (let i = 0; i < 6; i++) { const w = b * (0.3 + z() * 0.4), hh = h * (0.3 + z() * 0.4); g.fillRect(x + z() * (b - w), y + z() * (h - hh), w, hh); }
      g.strokeStyle = '#120c08'; g.lineWidth = 6; g.strokeRect(x, y, b, h);
      break;
    }
    case 'garten': // Gemüsebeet mit Zaun
      g.fillStyle = '#6b4a2b'; g.fillRect(x, y, b, h);
      g.fillStyle = '#4f8a35';
      for (let yy = y + 18; yy < y + h - 10; yy += 34) for (let xx = x + 18; xx < x + b - 10; xx += 30) { g.beginPath(); g.arc(xx, yy, 9, 0, Math.PI * 2); g.fill(); }
      g.strokeStyle = '#7a5230'; g.lineWidth = 8; g.strokeRect(x, y, b, h);
      break;
    case 'koppel': { // Pferdekoppel mit Zaun und Pferden
      g.fillStyle = '#9fbf55'; g.fillRect(x, y, b, h);
      g.strokeStyle = '#7a5230'; g.lineWidth = 10; g.strokeRect(x, y, b, h);
      const z = zufall(Math.round(x * 3 + y));
      for (let i = 0; i < Math.max(1, Math.round((b * h) / 60000)); i++) {
        const px = x + 50 + z() * (b - 100), py = y + 40 + z() * (h - 80);
        g.fillStyle = ['#8a5a34', '#f1e5c9', '#3a2a1e'][i % 3]; g.beginPath(); g.ellipse(px, py, 34, 15, 0, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.ellipse(px + 34, py - 8, 12, 8, -0.5, 0, Math.PI * 2); g.fill();
      }
      break;
    }
    case 'langhaus': // Langhaus der Hrossmark: Strohdach mit First
      g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x + 14, y + 18, b, h);
      g.fillStyle = '#c9a24e'; g.fillRect(x, y, b, h);
      g.fillStyle = '#b48c3c'; if (b > h) g.fillRect(x, y + h / 2, b, h / 2); else g.fillRect(x + b / 2, y, b / 2, h);
      g.strokeStyle = '#6b4423'; g.lineWidth = 8; g.beginPath(); if (b > h) { g.moveTo(x, y + h / 2); g.lineTo(x + b, y + h / 2); } else { g.moveTo(x + b / 2, y); g.lineTo(x + b / 2, y + h); } g.stroke();
      g.strokeStyle = '#2a1a0c'; g.lineWidth = 5; g.strokeRect(x, y, b, h);
      break;
    case 'truemmer': { // eingestürzte Steinblöcke
      const z = zufall(Math.round(x + y * 5));
      for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#5e554c' : '#6e655a'; const w = b * (0.25 + z() * 0.3), hh = h * (0.25 + z() * 0.3); g.fillRect(x + z() * (b - w), y + z() * (h - hh), w, hh); }
      g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 4; g.strokeRect(x, y, b, h);
      break;
    }
    default:
      g.fillStyle = '#6a5a4a'; g.fillRect(x, y, b, h);
  }
}
function maleDeko(g, d) {
  if (d.art === 'weg') weg(g, d.pkt, d.breite || 120, d.farbe || '#d6bd86', d.rand || 'rgba(120,90,50,.35)');
  else if (d.art === 'platz') { g.fillStyle = d.farbe || '#cdb98f'; g.beginPath(); g.ellipse(d.x, d.y, d.rx, d.ry, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(90,70,40,.25)'; g.lineWidth = 3;
    for (let i = -d.rx; i < d.rx; i += 60) { g.beginPath(); g.moveTo(d.x + i, d.y - d.ry); g.lineTo(d.x + i, d.y + d.ry); g.stroke(); } }
  else if (d.art === 'bruecke') { g.fillStyle = '#8a5a34'; g.fillRect(d.x, d.y, d.b, d.h); g.strokeStyle = '#2a1a0c'; g.lineWidth = 5; g.strokeRect(d.x, d.y, d.b, d.h);
    g.strokeStyle = 'rgba(40,20,10,.5)'; g.lineWidth = 3; for (let i = 0; i < (d.b > d.h ? d.b : d.h); i += 26) { g.beginPath(); if (d.b > d.h) { g.moveTo(d.x + i, d.y); g.lineTo(d.x + i, d.y + d.h); } else { g.moveTo(d.x, d.y + i); g.lineTo(d.x + d.b, d.y + i); } g.stroke(); } }
  else if (d.art === 'schienen') { g.strokeStyle = '#5a4a3a'; g.lineWidth = 8; for (const o of [-18, 18]) { g.beginPath(); d.pkt.forEach(([x, y], i) => (i ? g.lineTo(x + o, y + o * 0) : g.moveTo(x + o, y))); g.stroke(); } }
  else if (d.art === 'blumen') flecken(g, d.farbe, d.n || 60, 8, d.seed || 3);
}
function maler(farbe, punkte, extra) {
  return function male(g) {
    g.fillStyle = farbe; g.fillRect(0, 0, B, H);
    for (const [f, n, r, s] of punkte) flecken(g, f, n, r, s);
    for (const d of this.deko) if (d.art !== 'bruecke') maleDeko(g, d);
    for (const h of this.hindernisse) if (h[4] === 'wasser') maleHindernis(g, h);
    for (const d of this.deko) if (d.art === 'bruecke') maleDeko(g, d);
    for (const h of [...this.hindernisse].filter((x) => x[4] !== 'wasser').sort((a, b) => a[1] - b[1])) maleHindernis(g, h);
    extra?.(g);
  };
}

// ---------- Grundriss-Erzeuger: verwobenes Dorf ----------
// Das Raster (spalten × zeilen) besteht aus Blöcken. Auf den Rasterlinien laufen Gassen – jeder Block hat einen Rundweg.
// plan: Zeilen aus Buchstaben (zeichen → Blockart), „=“ verbindet mit dem Block links davon (große Hallen, Koppeln),
// „P“ ist ein freier Platz (dort stehen die Stationen). fluss: Wasser oder Schlucht auf einer Rasterlinie mit Brücken.
const RAND = 60, M = 170;
function dorf(o) {
  const z = zufall(o.seed);
  const zeilen = o.plan.length, spalten = o.plan[0].length;
  const sw = (B - 2 * M) / spalten, sh = (H - 2 * M) / zeilen, halb = o.gasse / 2;
  // Kreuzungen, zufällig verschoben: Die Gassen knicken und laufen schräg (am Rand nur entlang des Randes)
  const knick = (i, j) => (o.fluss && (o.fluss.achse === 'x' ? j === o.fluss.linie : i === o.fluss.linie) ? 0.3 : 1) * o.knick;
  const P = Array.from({ length: spalten + 1 }, (_, i) => Array.from({ length: zeilen + 1 }, (_, j) => {
    const dx = i === 0 || i === spalten ? 0 : (z() * 2 - 1) * knick(i, j), dy = j === 0 || j === zeilen ? 0 : (z() * 2 - 1) * knick(i, j);
    return [M + i * sw + dx, M + j * sh + dy];
  }));
  const hindernisse = [...rand(B, H, o.randArt).map(([x, y, b2, h2, art]) => [x, y, b2 === B ? B : RAND, h2 === H ? H : RAND, art])];
  const plaetze = [];
  for (let r = 0; r < zeilen; r++) {
    for (let c = 0; c < spalten; c++) {
      const ch = o.plan[r][c];
      if (ch === '=') continue;
      let breite = 1;
      while (o.plan[r][c + breite] === '=') breite++;
      const e = c + breite;
      const x0 = Math.max(P[c][r][0], P[c][r + 1][0]) + halb, x1 = Math.min(P[e][r][0], P[e][r + 1][0]) - halb;
      const y0 = Math.max(...Array.from({ length: breite + 1 }, (_, k) => P[c + k][r][1])) + halb;
      const y1 = Math.min(...Array.from({ length: breite + 1 }, (_, k) => P[c + k][r + 1][1])) - halb;
      const bw = x1 - x0, bh = y1 - y0;
      if (ch === 'P') { plaetze.push([(x0 + x1) / 2, (y0 + y1) / 2]); o.platz?.(hindernisse, x0, y0, bw, bh, z); continue; }
      const w = o.wackel, l = z() * w, t = z() * w, rr = z() * w, bb = z() * w;
      o.block(hindernisse, o.arten[ch], x0 + l, y0 + t, bw - l - rr, bh - t - bb, z);
    }
  }
  const deko = [];
  // Gassen (nur gemalt): alle Rasterlinien als geknickte Wege
  for (let i = 0; i <= spalten; i++) deko.push({ art: 'weg', pkt: [[P[i][0][0], P[i][0][1] - 80], ...P[i], [P[i][zeilen][0], P[i][zeilen][1] + 80]], breite: o.gasse - 30, farbe: o.wegFarbe, rand: o.wegRand });
  for (let j = 0; j <= zeilen; j++) deko.push({ art: 'weg', pkt: [[P[0][j][0] - 80, P[0][j][1]], ...P.map((sp) => sp[j]), [P[spalten][j][0] + 80, P[spalten][j][1]]], breite: o.gasse - 30, farbe: o.wegFarbe, rand: o.wegRand });
  // Fluss oder Schlucht auf einer Rasterlinie, Brücken an den kreuzenden Gassen
  if (o.fluss) {
    const f = o.fluss, dicke = o.gasse + 20, quer = f.achse === 'x';
    const pkt = quer ? P.map((sp) => sp[f.linie]) : P[f.linie];
    const brueckeBei = (k) => f.bruecken.includes(k);
    const lang = (p) => (quer ? p[0] : p[1]), lage = (p) => (quer ? p[1] : p[0]);
    const stueck = (von, bis, a, b2) => {
      if (bis - von < 10) return;
      const lo = Math.min(a, b2) - dicke / 2, hi = Math.max(a, b2) + dicke / 2;
      hindernisse.push(quer ? [von, lo, bis - von, hi - lo, f.art] : [lo, von, hi - lo, bis - von, f.art]);
    };
    stueck(0, lang(pkt[0]) - (brueckeBei(0) ? 110 : 0), lage(pkt[0]), lage(pkt[0]));
    for (let k = 0; k < pkt.length - 1; k++) stueck(lang(pkt[k]) + (brueckeBei(k) ? 110 : 0), lang(pkt[k + 1]) - (brueckeBei(k + 1) ? 110 : 0), lage(pkt[k]), lage(pkt[k + 1]));
    const ende = pkt[pkt.length - 1];
    stueck(lang(ende) + (brueckeBei(pkt.length - 1) ? 110 : 0), quer ? B : H, lage(ende), lage(ende));
    for (const k of f.bruecken) { const [x, y] = pkt[k]; deko.push(quer ? { art: 'bruecke', x: x - 120, y: y - dicke / 2 - 30, b: 240, h: dicke + 60 } : { art: 'bruecke', x: x - dicke / 2 - 30, y: y - 120, b: dicke + 60, h: 240 }); }
  }
  const frei = (x, y, r = 34) => x > r && y > r && x < B - r && y < H - r && !hindernisse.some(([hx, hy, hb, hh]) => x + r > hx && x - r < hx + hb && y + r > hy && y - r < hy + hh);
  const streckeFrei = (a, b2) => { for (let t = 0; t <= 1; t += 0.02) if (!frei(a[0] + (b2[0] - a[0]) * t, a[1] + (b2[1] - a[1]) * t, 24)) return false; return true; };
  const [sx, sy] = P[o.start[0]][o.start[1]];
  const start = { x: sx, y: sy };
  const weit = (p, q, d) => Math.hypot(p[0] - q[0], p[1] - q[1]) >= d;
  // weit verteilt auswählen (immer der Punkt, der am weitesten von den schon gewählten liegt)
  const verteilt = (kandidaten, n, ab) => {
    const aus = [];
    const pool = kandidaten.filter((p) => weit(p, [sx, sy], ab));
    while (aus.length < n && pool.length) {
      let best = 0, bestD = -1;
      pool.forEach((p, i) => { const d = aus.length ? Math.min(...aus.map((q) => Math.hypot(p[0] - q[0], p[1] - q[1]))) : z(); if (d > bestD) { bestD = d; best = i; } });
      aus.push(pool.splice(best, 1)[0]);
    }
    return aus;
  };
  const stellen = verteilt(plaetze.filter((p) => frei(...p, 60)), 5, 500);
  // Fundorte: Kreuzungen und Gassenmitten, nicht an Stationen
  const kandidaten = [];
  const mitte = (a, b2) => [(a[0] + b2[0]) / 2, (a[1] + b2[1]) / 2];
  for (let i = 0; i <= spalten; i++) for (let j = 0; j <= zeilen; j++) {
    kandidaten.push(P[i][j]);
    if (i < spalten) kandidaten.push(mitte(P[i][j], P[i + 1][j]));
    if (j < zeilen) kandidaten.push(mitte(P[i][j], P[i][j + 1]));
  }
  const runen = verteilt(kandidaten.filter((p) => frei(...p, 40) && stellen.every((q) => weit(p, q, 300))), 18, 600);
  // Orks: Runden um einen Block oder Strecken entlang einer Gasse – nie direkt am Start, nie zwei auf derselben Runde
  const gegner = [];
  for (let n = 0; n < 600 && gegner.length < o.orks; n++) {
    let pfad;
    const wahl = z();
    if (wahl < 0.5) {
      const c = Math.floor(z() * spalten), r = Math.floor(z() * zeilen);
      pfad = [P[c][r], P[c + 1][r], P[c + 1][r + 1], P[c][r + 1]];
      if (z() < 0.5) pfad.reverse();
    } else if (wahl < 0.75) {
      const j = Math.floor(z() * (zeilen + 1)), a = Math.floor(z() * (spalten - 2)), l = 2 + Math.floor(z() * 3);
      pfad = P.slice(a, Math.min(spalten, a + l) + 1).map((sp) => sp[j]);
      pfad = [...pfad, ...pfad.slice(1, -1).reverse()];
    } else {
      const i = Math.floor(z() * (spalten + 1)), a = Math.floor(z() * (zeilen - 2)), l = 2 + Math.floor(z() * 2);
      pfad = P[i].slice(a, Math.min(zeilen, a + l) + 1);
      pfad = [...pfad, ...pfad.slice(1, -1).reverse()];
    }
    const ring = [...pfad, pfad[0]];
    if (!pfad.every((p) => frei(...p) && weit(p, [sx, sy], 900))) continue;
    if (!ring.slice(1).every((p, k) => streckeFrei(ring[k], p))) continue;
    if (gegner.some((g) => g.pfad.some((p) => pfad.some((q) => !weit(p, q, 300))))) continue;
    gegner.push({ pfad, ...(o.orkArt?.(pfad, wahl >= 0.5, z) || {}) });
  }
  return { b: B, h: H, start, hindernisse, deko, stellen, runen, gegner };
}

// Bäume, Häuser usw. in einem Block: ein großes Hindernis, bei Bedarf in Teile zerlegt
function teile(liste, x, y, w, h, art, n, z) {
  if (n <= 1 || w < 260) { liste.push([x, y, w, h, art]); return; }
  const luecke = 0, tw = (w - luecke * (n - 1)) / n;
  for (let i = 0; i < n; i++) liste.push([x + i * (tw + luecke), y + z() * 10, tw, h - z() * 20, art]);
}

// ---------- Kleinwurzel: Hobbit-Dorf aus Hügelhäusern, Gärten und kleinen Plätzen ----------
const kleinwurzel = {
  id: 'kleinwurzel', name: 'Kleinwurzel', bild: null,
  ...dorf({
    seed: 11, gasse: 190, wackel: 30, knick: 110, randArt: 'baum', orks: 7, start: [4, 5],
    plan: ['HGHTPM=GH', 'THPHGHHPT', 'HWHHPHTHG', 'GHHTHHPHH', 'HPHGHTHHW', 'THHHGHPHT'],
    arten: { H: 'haus', G: 'garten', T: 'baum', W: 'wasser', M: 'muehle' },
    fluss: { achse: 'x', linie: 4, bruecken: [1, 4, 7], art: 'wasser' },
    wegFarbe: '#d6bd86', wegRand: 'rgba(120,90,50,.35)',
    block(l, art, x, y, w, h, z) {
      if (art === 'haus') { // Hügelhaus vorn, Garten dahinter
        l.push([x, y + h * 0.35, w, h * 0.65, 'haus']);
        l.push([x + w * 0.1, y, w * 0.8, h * 0.35, z() < 0.5 ? 'garten' : 'baum']);
      } else if (art === 'baum') teile(l, x, y, w, h, 'baum', 2, z);
      else l.push([x, y, w, h, art]);
    },
  }),
};
kleinwurzel.male = maler('#7fa84a', [['#8cb455', 520, 30, 5], ['#6e9a3e', 400, 26, 9]]);

// ---------- Hrossmark: Reiterdorf mit Langhäusern, Ställen und Koppeln, ein Fluss mit drei Brücken ----------
const hrossmark = {
  id: 'hrossmark', name: 'Hrossmark', bild: null,
  ...dorf({
    seed: 23, gasse: 210, wackel: 25, knick: 120, randArt: 'baum', orks: 8, start: [2, 6],
    plan: ['TM=SPK=T', 'KSPLLKTS', 'LTK=SPLY', 'SPLSKTLK', 'KLTPLSK=', 'TSLK=PST'],
    arten: { M: 'halle', L: 'langhaus', S: 'stall', K: 'koppel', T: 'baum', Y: 'heu' },
    fluss: { achse: 'y', linie: 5, bruecken: [1, 3, 5], art: 'wasser' },
    wegFarbe: '#d9c08a', wegRand: 'rgba(120,90,50,.3)',
    orkArt: (pfad, strecke) => (strecke ? { art: 'wolfsreiter' } : {}),
    block(l, art, x, y, w, h, z) {
      if (art === 'langhaus') l.push(w > h ? [x, y + h * 0.15, w, h * 0.7, art] : [x + w * 0.15, y, w * 0.7, h, art]);
      else if (art === 'heu') { l.push([x, y, w * 0.45, h * 0.45, 'heu']); l.push([x + w * 0.55, y + h * 0.5, w * 0.45, h * 0.5, 'heu']); }
      else if (art === 'baum') teile(l, x, y, w, h, 'baum', 2, z);
      else l.push([x, y, w, h, art]);
    },
  }),
};
hrossmark.male = maler('#9ab04e', [['#a9bd5c', 600, 34, 25], ['#879e40', 440, 28, 29]]);

// ---------- Zwergenmine: verlassene Hallen mit Säulenwäldern, Felsen, Trümmern und einer Schlucht ----------
const zwergenmine = {
  id: 'zwergenmine', name: 'Zwergenmine', bild: null, dunkel: true,
  ...dorf({
    seed: 37, gasse: 230, wackel: 0, knick: 55, randArt: 'wand', orks: 8, start: [4, 6],
    plan: ['WWPWPWTWW', 'PTWPWGWTP', 'WWPWEWPWT', 'TPWWPWWPW', 'WGPTWPTWP', 'PWWPWWEPW'],
    arten: { W: 'wand', T: 'truemmer', G: 'grube', E: 'esse' },
    fluss: { achse: 'x', linie: 3, bruecken: [2, 5, 8], art: 'grube' },
    wegFarbe: '#6a5a4c', wegRand: 'rgba(0,0,0,.25)',
    block(l, art, x, y, w, h) { l.push([x, y, w, h, art]); },
    // Säulenhalle: vier Säulen in den Ecken, dazwischen frei
    platz(l, x, y, w, h) { for (const [dx, dy] of [[0.1, 0.1], [0.9, 0.1], [0.1, 0.9], [0.9, 0.9]]) l.push([x + w * dx - 35, y + h * dy - 35, 70, 70, 'saeule']); },
  }),
};
zwergenmine.male = maler('#4a3f36', [['#55493e', 520, 40, 31], ['#3e342c', 440, 30, 37]], (g) => {
  // Fackeln an den Säulen; sonst ist es düster
  for (const [x, y, w, , art] of zwergenmine.hindernisse) if (art === 'saeule') {
    const gl = g.createRadialGradient(x + w / 2, y, 5, x + w / 2, y, 180);
    gl.addColorStop(0, 'rgba(255,170,70,.5)'); gl.addColorStop(1, 'rgba(255,140,40,0)');
    g.fillStyle = gl; g.fillRect(x - 140, y - 180, w + 280, 360);
  }
});

export const KARTEN = { kleinwurzel, hrossmark, zwergenmine };
