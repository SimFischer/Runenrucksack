// Karten für „Die verstreuten Runen“: Kleinwurzel, Hrossmark, Zwergenmine (je 4800 × 3200 Welt-Einheiten, etwa drei
// Bildschirme hoch und vier breit). Kleinwurzel und Hrossmark sind Landschaften: Die Wiese ist begehbar, Hindernisse sind
// nur Häuser, Hecken, Zäune, Bäume und Wasser – man kann um jedes Haus herumlaufen. Die Zwergenmine ist ein Netz aus
// Gängen zwischen Felsmassen. Nirgends gibt es einen zentralen Platz, in dem ein Ork einen fangen kann.
// Der Grundriss entsteht hier im Code (fester Zufall); daraus wird die Vorlagen-Skizze für die gemalte Karte
// (tools/kartenvorlage.mjs, BILDER-OFFEN.md). So passen Bild und Hindernisse zusammen.
// hindernisse: [x, y, b, h, art] – blockieren. deko: nur gemalt. stellen: Plätze für Stationen, runen: Fundorte,
// bild: Kennung der gemalten Karte (Kacheln in assets/zuordnung.json, ui.welt). gegner: Runden der Orks, schaetze: Fundorte der Schätze (schatz: Fass, Waffenkiste oder Truhe – passend zum Ort). bild: gemalte Karte (sobald vorhanden) – sonst zeichnet male() den Platzhalter.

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
    case 'haus': // Hügelhaus: grüner Hügel mit runder Tür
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
    case 'unsichtbar': break; // Fluss und Palisade blockieren in kleinen Stücken, gemalt werden sie als Linie (maleDeko)
    case 'hecke': { // Hecke: dunkelgrüne, buschige Reihe
      g.fillStyle = 'rgba(0,0,0,.22)'; rund(g, x + 8, y + 12, b, h, Math.min(b, h) / 2); g.fill();
      g.fillStyle = '#3d6b2c'; rund(g, x, y, b, h, Math.min(b, h) / 2); g.fill(); umriss();
      const n = Math.max(2, Math.round(Math.max(b, h) / 45));
      g.fillStyle = '#4e8236';
      for (let i = 0; i < n; i++) { g.beginPath(); g.arc(b > h ? x + (i + 0.5) * (b / n) : x + b / 2, b > h ? y + h / 2 : y + (i + 0.5) * (h / n), Math.min(b, h) * 0.32, 0, Math.PI * 2); g.fill(); }
      break;
    }
    case 'grabhuegel': { // Hügelgrab mit weißen Blumen
      g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x + b / 2 + 8, y + h / 2 + 12, b / 2, h / 2, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#6f9a3c'; g.beginPath(); g.ellipse(x + b / 2, y + h / 2, b / 2, h / 2, 0, 0, Math.PI * 2); g.fill(); umriss();
      const z = zufall(Math.round(x * 3 + y * 5 + 7));
      g.fillStyle = '#f4f1e4';
      for (let i = 0; i < 14; i++) { const a = z() * Math.PI * 2, d = Math.sqrt(z()) * 0.8; g.beginPath(); g.arc(x + b / 2 + Math.cos(a) * d * b / 2, y + h / 2 + Math.sin(a) * d * h / 2, 5, 0, Math.PI * 2); g.fill(); }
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
  else if (d.art === 'fluss') { // Bach oder Fluss: Ufer, Wasser, Wellen
    weg(g, d.pkt, d.dicke + 10, '#3f7fb0', 'rgba(70,60,30,.55)');
    g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 4;
    for (let i = 2; i < d.pkt.length - 1; i += 3) { const [x, y] = d.pkt[i]; g.beginPath(); g.moveTo(x - 18, y); g.quadraticCurveTo(x, y - 10, x + 18, y); g.stroke(); }
  }
  else if (d.art === 'palisade') { // Holzpalisade: Pfähle von oben, Torpfosten an den Lücken
    const offen = (p) => d.luecken.some((l) => Math.hypot(p[0] - l[0], p[1] - l[1]) < d.lueckeLang);
    for (const p of d.pkt) if (!offen(p)) {
      g.fillStyle = '#7a5230'; g.beginPath(); g.arc(p[0], p[1], d.dicke / 2, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#2a1a0c'; g.lineWidth = 4; g.stroke();
      g.fillStyle = '#a77a48'; g.beginPath(); g.arc(p[0] - 4, p[1] - 4, d.dicke / 5, 0, Math.PI * 2); g.fill();
    }
    for (const l of d.luecken) for (const p of d.pkt.filter((q) => !offen(q) && Math.hypot(q[0] - l[0], q[1] - l[1]) < d.lueckeLang + 30)) {
      const w = d.dicke * 1.4;
      g.fillStyle = '#5a3a1e'; g.fillRect(p[0] - w / 2, p[1] - w / 2, w, w);
      g.strokeStyle = '#2a1a0c'; g.lineWidth = 4; g.strokeRect(p[0] - w / 2, p[1] - w / 2, w, w);
    }
  }
  else if (d.art === 'huegel') { // sanfter Hügel: heller, mit Höhenlinien
    const gl = g.createRadialGradient(d.x - d.rx * 0.2, d.y - d.ry * 0.3, 10, d.x, d.y, Math.max(d.rx, d.ry));
    gl.addColorStop(0, d.hell || 'rgba(255,255,200,.28)'); gl.addColorStop(1, 'rgba(255,255,200,0)');
    g.fillStyle = gl; g.beginPath(); g.ellipse(d.x, d.y, d.rx, d.ry, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(60,70,20,.25)'; g.lineWidth = 5;
    for (const f of [1, 0.72, 0.45]) { g.beginPath(); g.ellipse(d.x, d.y, d.rx * f, d.ry * f, 0, 0, Math.PI * 2); g.stroke(); }
  }
  else if (d.art === 'feld') { // Acker oder Kornfeld (begehbar)
    g.fillStyle = d.farbe || '#d8b85a'; rund(g, d.x, d.y, d.b, d.h, 20); g.fill();
    g.strokeStyle = 'rgba(110,80,20,.35)'; g.lineWidth = 6;
    for (let i = 20; i < d.h; i += 34) { g.beginPath(); g.moveTo(d.x + 14, d.y + i); g.lineTo(d.x + d.b - 14, d.y + i); g.stroke(); }
  }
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
    deko.push({ art: 'schlucht', pkt, dicke }); // für den Baukasten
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
  // drei Schatzkisten auf Kreuzungen, weit weg vom Start, von Runen und Stationen
  const schaetze = verteilt(kandidaten.filter((p) => frei(...p, 60) && [...stellen, ...runen].every((q) => weit(p, q, 250))), 3, 1100);
  // Geheime Truhe mit einem Rucksack-Design: weit weg vom Start und von allem anderen, nicht auf der kleinen Karte
  const geheim = kandidaten.filter((p) => frei(...p, 60) && [...stellen, ...runen, ...schaetze, ...(o.belegt || [])].every((q) => weit(p, q, 240)))
    .sort((a, b) => Math.hypot(b[0] - start.x, b[1] - start.y) - Math.hypot(a[0] - start.x, a[1] - start.y))[0] || null;
  return { b: B, h: H, start, hindernisse, deko, stellen, runen, gegner, schaetze, geheim };
}

// Bäume, Häuser usw. in einem Block: ein großes Hindernis, bei Bedarf in Teile zerlegt
function teile(liste, x, y, w, h, art, n, z) {
  if (n <= 1 || w < 260) { liste.push([x, y, w, h, art]); return; }
  const luecke = 0, tw = (w - luecke * (n - 1)) / n;
  for (let i = 0; i < n; i++) liste.push([x + i * (tw + luecke), y + z() * 10, tw, h - z() * 20, art]);
}

// ---------- Landschaft: Dörfer mit begehbarer Wiese ----------
// Für Kleinwurzel und Hrossmark. Wahrzeichen (Hügel, Halle, Mühle, Bach, Palisade …) stehen von Hand an ihrem Platz;
// die geschwungenen Wege sind gemalt, Häuser säumen sie (fester Zufall), dazwischen Bäume, Hecken und Felsen.
// Zwischen zwei Hindernissen bleibt immer mindestens LUFT frei, damit man überall durchkommt.

// Kurve durch Stützpunkte (Catmull-Rom), als Punktliste etwa alle „schritt“ Einheiten
function kurve(pkt, schritt = 30) {
  const aus = [];
  for (let i = 0; i < pkt.length - 1; i++) {
    const p0 = pkt[i - 1] || pkt[i], p1 = pkt[i], p2 = pkt[i + 1], p3 = pkt[i + 2] || p2;
    const n = Math.max(1, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / schritt));
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      aus.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  aus.push(pkt[pkt.length - 1]);
  return aus;
}
const abstand = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const rechteckAbstand = ([x, y, b, h], [px, py]) => Math.hypot(Math.max(x - px, 0, px - x - b), Math.max(y - py, 0, py - y - h));
// Punkte auf einer Ellipse (für Ork-Runden und die Palisade)
const ellipse = (x, y, rx, ry, n = 12, von = 0) => Array.from({ length: n }, (_, i) => { const a = von + (i / n) * Math.PI * 2; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry]; });
// der Punkt einer Linie, der einer Höhe (y) oder Breite (x) am nächsten liegt – dort kommen Brücken und Tore hin
const naechster = (k, wert, achse = 1) => k.reduce((b, p) => (Math.abs(p[achse] - wert) < Math.abs(b[achse] - wert) ? p : b));

const LUFT = 90;
function landschaft(o) {
  const z = zufall(o.seed);
  const hindernisse = rand(B, H, o.randArt).map(([x, y, b2, h2, art]) => [x, y, b2 === B ? B : RAND, h2 === H ? H : RAND, art]);
  const deko = [], wege = [], plaetze = [];
  const ueberlappt = (r, luft) => hindernisse.some(([hx, hy, hb, hh]) => r[0] - luft < hx + hb && r[0] + r[2] + luft > hx && r[1] - luft < hy + hh && r[1] + r[3] + luft > hy);
  const amWeg = (r, luft) => wege.some((w) => w.pkt.some((p) => rechteckAbstand(r, p) < w.breite / 2 + luft));
  const aufPlatz = (r) => plaetze.some(([x, y, rr]) => rechteckAbstand(r, [x, y]) < rr);
  const imBild = (r) => r[0] > RAND + 30 && r[1] > RAND + 30 && r[0] + r[2] < B - RAND - 30 && r[1] + r[3] < H - RAND - 30;
  const passt = (r, luft = LUFT) => imBild(r) && !ueberlappt(r, luft) && !amWeg(r, 35) && !aufPlatz(r);
  const a = {
    z,
    // Hindernis um einen Mittelpunkt; mit pruefen nur, wenn dort Platz ist
    setze(x, y, b, h, art, pruefen = false) {
      const r = [x - b / 2, y - h / 2, b, h, art];
      if (pruefen && !passt(r)) return false;
      hindernisse.push(r);
      return true;
    },
    weg(pkt, breite = 120) { const k = kurve(pkt); wege.push({ pkt: k, breite }); deko.push({ art: 'weg', pkt: k, breite, farbe: o.wegFarbe, rand: o.wegRand }); return k; },
    // Fluss oder Palisade: als Linie gemalt, blockiert in kleinen Stücken – außer an den Lücken (Brücken, Furten, Tore)
    linie(k, dicke, art, luecken = [], lueckeLang = 120) {
      for (const p of k) if (!luecken.some((l) => abstand(p, l) < lueckeLang)) hindernisse.push([p[0] - dicke / 2, p[1] - dicke / 2, dicke, dicke, 'unsichtbar']);
      deko.unshift({ art, pkt: k, dicke, luecken, lueckeLang });
    },
    deko(d, unten = true) { if (unten) deko.unshift(d); else deko.push(d); },
    // freier Platz (dort bleibt alles frei, Stationen können hin)
    platz(x, y, r = 170) { plaetze.push([x, y, r]); },
    // Häuser säumen einen Weg: alle paar Schritte links oder rechts, wo Platz ist; dahinter auf Wunsch Garten oder Baum
    saeume(k, breite, wahl, { alle = 300, dahinter } = {}) {
      let s = alle / 2;
      for (let i = 1; i < k.length - 1; i++) {
        s += abstand(k[i], k[i - 1]);
        if (s < alle) continue;
        const dx = k[i + 1][0] - k[i - 1][0], dy = k[i + 1][1] - k[i - 1][1], l = Math.hypot(dx, dy) || 1;
        const nx = -dy / l, ny = dx / l;
        const seiten = z() < 0.5 ? [1, -1] : [-1, 1];
        for (const sg of seiten) {
          if (z() < 0.25) continue;
          const [art, b, h] = wahl(z);
          const d = breite / 2 + 55 + Math.abs(nx) * (b / 2) + Math.abs(ny) * (h / 2);
          const cx = k[i][0] + sg * nx * d, cy = k[i][1] + sg * ny * d;
          if (!a.setze(cx, cy, b, h, art, true)) continue;
          s = 0;
          const hinten = dahinter?.(z);
          if (hinten) {
            const [art2, b2, h2] = hinten;
            const d2 = Math.abs(nx) * (b / 2 + b2 / 2) + Math.abs(ny) * (h / 2 + h2 / 2) + LUFT + 5;
            a.setze(cx + sg * nx * d2, cy + sg * ny * d2, b2, h2, art2, true);
          }
        }
      }
    },
    // verstreut in einem Bereich (Bäume, Felsen, Heu …)
    streue(art, n, [gmin, gmax], bereich = [0, 0, B, H], form = 1) {
      for (let v = 0, gesetzt = 0; v < n * 40 && gesetzt < n; v++) {
        const g2 = gmin + z() * (gmax - gmin);
        if (a.setze(bereich[0] + z() * bereich[2], bereich[1] + z() * bereich[3], g2 * form, g2, art, true)) gesetzt++;
      }
    },
  };
  o.bau(a);

  const frei = (x, y, r = 34) => x > r && y > r && x < B - r && y < H - r && !hindernisse.some(([hx, hy, hb, hh]) => x + r > hx && x - r < hx + hb && y + r > hy && y - r < hy + hh);
  const streckeFrei = (p, q) => { for (let t = 0; t <= 1; t += 0.02) if (!frei(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, 28)) return false; return true; };
  const start = { x: o.start[0], y: o.start[1] };
  const weit = (p, q, d) => abstand(p, q) >= d;
  const verteilt = (kandidaten, n, ab) => {
    const aus = [], pool = kandidaten.filter((p) => weit(p, o.start, ab));
    while (aus.length < n && pool.length) {
      let best = 0, bestD = -1;
      pool.forEach((p, i) => { const d = aus.length ? Math.min(...aus.map((q) => abstand(p, q))) : z(); if (d > bestD) { bestD = d; best = i; } });
      aus.push(pool.splice(best, 1)[0]);
    }
    return aus;
  };
  const stellen = plaetze.map(([x, y]) => [x, y]).filter((p) => frei(...p, 100));
  // Fundorte: überall, wo frei ist – auf Wegen und Wiesen, weit verteilt
  // Im Baukasten ragen Häuser und Kronen nach oben über ihren Grundriss: Dahinter liegt nichts, was man finden soll
  const zaeune = deko.filter((d) => d.art === 'palisade').flatMap((d) => d.pkt);
  const verdeckt = ([x, y]) => o.hoch && (zaeune.some(([px, py]) => Math.abs(px - x) < 70 && y > py - 170 && y < py + 20) || hindernisse.some(([hx, hy, hb, hh, art]) => art === 'baum' && hb > 200 && hb < 300 && x > hx - 130 && x < hx + hb + 70 && y > hy - 230 && y <= hy + hh) || hindernisse.some(([hx, hy, hb, hh, art]) => art !== 'unsichtbar' && hb < 1000 && hh < 1000 && x > hx - 60 && x < hx + hb + 60 && y > hy - 150 && y <= hy + hh));
  const kandidaten = [];
  for (let x = 200; x < B - 150; x += 110) for (let y = 200; y < H - 150; y += 110) kandidaten.push([x + (z() - 0.5) * 40, y + (z() - 0.5) * 40]);
  const runen = verteilt(kandidaten.filter((p) => frei(...p, 45) && !verdeckt(p) && stellen.every((q) => weit(p, q, 300))), 18, 600);
  // Orks: Runden um Wahrzeichen (o.runden) oder Strecken auf den Wegen – nie nah am Start, nie zwei auf derselben Strecke
  const gegner = [], benutzt = new Set();
  for (let v = 0; v < 1500 && gegner.length < o.orks; v++) {
    let pfad, runde = false;
    if (o.runden?.length && z() < 0.4) {
      const nr = Math.floor(z() * o.runden.length);
      if (benutzt.has(nr)) continue;
      pfad = o.runden[nr]; runde = true;
      if (z() < 0.5) pfad = [...pfad].reverse();
      if (pfad.every((p) => frei(...p)) && pfad.every((p, i) => streckeFrei(p, pfad[(i + 1) % pfad.length])) && pfad.every((p) => weit(p, o.start, 900))) benutzt.add(nr);
    } else {
      const w = wege[Math.floor(z() * wege.length)];
      const lang = 30 + Math.floor(z() * 25), von = Math.floor(z() * Math.max(1, w.pkt.length - lang));
      const teil = w.pkt.slice(von, von + lang).filter((_, i) => i % 5 === 0);
      if (teil.length < 4) continue;
      pfad = [...teil, ...teil.slice(1, -1).reverse()];
    }
    const ring = [...pfad, pfad[0]];
    if (!pfad.every((p) => frei(...p) && weit(p, o.start, 900))) continue;
    if (!ring.slice(1).every((p, i) => streckeFrei(ring[i], p))) continue;
    if (gegner.some((g) => g.pfad.some((p) => pfad.some((q) => !weit(p, q, 350))))) continue;
    gegner.push({ pfad: pfad.map(([x, y]) => [Math.round(x), Math.round(y)]), ...(o.orkArt?.(runde, z, pfad) || {}) });
  }
  // drei Schatzkisten: weit weg vom Start, von Runen und Stationen
  const schaetze = verteilt(kandidaten.filter((p) => frei(...p, 60) && !verdeckt(p) && [...stellen, ...runen].every((q) => weit(p, q, 250))), 3, 1100);
  // Geheime Truhe mit einem Rucksack-Design: weit weg vom Start und von allem anderen, nicht auf der kleinen Karte
  const geheim = kandidaten.filter((p) => frei(...p, 60) && !verdeckt(p) && [...stellen, ...runen, ...schaetze, ...(o.belegt || [])].every((q) => weit(p, q, 240)))
    .sort((a, b) => Math.hypot(b[0] - start.x, b[1] - start.y) - Math.hypot(a[0] - start.x, a[1] - start.y))[0] || null;
  return { b: B, h: H, start, hindernisse, deko, stellen, runen, gegner, schaetze, geheim };
}

// ---------- Kleinwurzel: Dorf im grünen Hügelland ----------
// Der Bühl mit Höhlen in Terrassen und dem großen Haus oben, die Festwiese mit dem alten Baum, der Bach mit Mühle und drei
// Brücken, ein Weiher, Obstgarten und Felder. Wege schlängeln sich zwischen den runden Türen hindurch.
const kleinwurzel = {
  id: 'kleinwurzel', name: 'Kleinwurzel', bild: 'welt/kleinwurzel', schatz: 'fass',
  ...landschaft({
    seed: 11, hoch: true, randArt: 'baum', orks: 7, start: [420, 1560],
    wegFarbe: '#d6bd86', wegRand: 'rgba(120,90,50,.35)',
    runden: [ellipse(2250, 2650, 360, 250, 10), ellipse(950, 2060, 250, 230, 9), ellipse(4320, 1420, 330, 260, 10)],
    orkArt: () => ({}),
    bau(a) {
      const z = a.z;
      // Bach von Norden nach Süden mit drei Brücken
      const bach = kurve([[3300, -60], [3170, 500], [3420, 950], [3260, 1450], [3480, 1950], [3330, 2450], [3560, 2850], [3460, 3260]], 20);
      const br = [900, 1720, 2470].map((y) => naechster(bach, y));
      a.linie(bach, 150, 'fluss', br, 130);
      for (const [x, y] of br) a.deko({ art: 'bruecke', x: x - 150, y: y - 85, b: 300, h: 170 }, false);
      // der Bühl: Hügel mit Höhlen in Terrassen
      a.deko({ art: 'huegel', x: 1700, y: 950, rx: 820, ry: 520 });
      a.setze(1550, 450, 320, 180, 'haus'); // das große Haus oben am Bühl
      a.setze(1900, 300, 150, 150, 'baum');
      a.setze(1220, 470, 200, 130, 'garten');
      // Festwiese mit dem alten Baum
      a.setze(950, 2060, 240, 240, 'baum');
      // Mühle am Bach, Gasthaus an der Kreuzung, Weiher
      a.setze(3650, 1300, 270, 220, 'muehle');
      a.setze(2250, 2650, 440, 260, 'wasser');
      // Felder östlich des Bachs (begehbar)
      a.deko({ art: 'feld', x: 3850, y: 2080, b: 420, h: 260, farbe: '#c9b14f' });
      a.deko({ art: 'feld', x: 4150, y: 600, b: 380, h: 240, farbe: '#b9a24a' });
      // Plätze für die Stationen
      a.platz(1180, 2120); a.platz(1720, 1080, 150); a.platz(3800, 1580); a.platz(2650, 2700); a.platz(4450, 1050); a.platz(2650, 560); a.platz(1250, 2850);
      // Wege
      const haupt = a.weg([[-60, 1560], [600, 1560], [1250, 1450], [1900, 1580], [2500, 1420], [2950, 1050], br[0], [3900, 1000], [4400, 820], [4860, 780]], 130);
      const buehl = a.weg([[1250, 1450], [1150, 1300], [1650, 1330], [2200, 1250], [2350, 950], [1850, 800], [1350, 830], [1150, 720], [1500, 690]], 110);
      const sued = a.weg([[1900, 1580], [1650, 1950], [1150, 2300], [750, 2550], [500, 2900], [420, 3260]], 110);
      const mitte = a.weg([[2500, 1420], [2750, 1800], br[1], [3950, 1760], [4350, 2050], [4860, 2150]], 110);
      const unten = a.weg([[1650, 1950], [2250, 2200], [2750, 2400], br[2], [3950, 2600], [4300, 2900], [4420, 3260]], 110);
      const ost = a.weg([[3900, 1000], [4000, 1400], [3950, 1760]], 100);
      const nord = a.weg([[1500, 690], [2200, 430], [2800, 360], [3050, 120]], 100);
      // Höhlen säumen die Wege; am Bühl dichter
      const hoehle = (zz) => ['haus', 190 + zz() * 70, 125 + zz() * 30];
      const garten = (zz) => (zz() < 0.55 ? ['garten', 150 + zz() * 50, 100 + zz() * 30] : zz() < 0.5 ? ['baum', 120, 120] : null);
      a.saeume(buehl, 110, hoehle, { alle: 200, dahinter: garten });
      for (let v = 0, n = 0; v < 600 && n < 6; v++) if (a.setze(1700 + (a.z() - 0.5) * 1400, 950 + (a.z() - 0.5) * 800, ...hoehle(a.z).slice(1), 'haus', true)) n++;
      for (const w of [haupt, sued, mitte, unten, nord]) a.saeume(w, 120, hoehle, { alle: 330, dahinter: garten });
      a.saeume(ost, 100, (zz) => (zz() < 0.5 ? ['heu', 100, 100] : ['garten', 180, 120]), { alle: 260 });
      // Obstgarten: Bäume in Reihen
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) a.setze(4200 + i * 180, 1280 + j * 170, 100, 100, 'baum', true);
      // Hecken an Wiesen und Gärten, Bäume und Büsche überall, ein paar Felsen und Heuhaufen
      for (let i = 0; i < 18; i++) { const quer = z() < 0.5; a.streue('hecke', 1, [quer ? 50 : 200, quer ? 50 : 260], [150, 150, B - 300, H - 300], quer ? 4.5 : 0.25); }
      a.streue('baum', 55, [100, 170]);
      a.streue('heu', 5, [90, 110], [3600, 1800, 1100, 1300]);
      a.streue('fels', 6, [60, 90]);
    },
  }),
};
kleinwurzel.male = maler('#7fa84a', [['#8cb455', 520, 30, 5], ['#6e9a3e', 400, 26, 9], ['#e9d46a', 160, 7, 13], ['#f4f1e4', 120, 6, 17]]);

// ---------- Hrossmark: Reiterstadt auf dem Hügel, ringsum weites Grasland ----------
// Eine Holzpalisade mit vier Toren umschließt den Hügel; oben die goldene Halle mit Vorplatz und Brunnen, ein Serpentinenweg
// führt hinauf, Langhäuser und Ställe säumen ihn. Draußen: Koppeln mit Pferden, Kornfelder, Hügelgräber mit weißen Blumen
// am Südweg, im Westen ein Fluss mit zwei Brücken und einer Furt.
const hrossmark = {
  id: 'hrossmark', name: 'Hrossmark', bild: 'welt/hrossmark', schatz: 'waffen',
  ...landschaft({
    seed: 23, hoch: true, randArt: 'baum', orks: 8, start: [260, 1450],
    wegFarbe: '#d9c08a', wegRand: 'rgba(120,90,50,.3)',
    runden: [ellipse(1650, 1000, 400, 260, 10), ellipse(1700, 2250, 400, 270, 10), ellipse(4250, 2800, 390, 250, 10), ellipse(4300, 380, 330, 200, 9)],
    orkArt: (runde, z) => (runde || z() < 0.3 ? { art: 'wolfsreiter' } : {}),
    bau(a) {
      // Fluss im Westen: Furt im Norden, Brücken in der Mitte und im Süden
      const fluss = kurve([[900, -60], [1060, 650], [860, 1350], [1010, 2050], [800, 2750], [950, 3260]], 20);
      const ue = [650, 1500, 2580].map((y) => naechster(fluss, y));
      a.linie(fluss, 170, 'fluss', ue, 140);
      for (const [x, y] of ue.slice(1)) a.deko({ art: 'bruecke', x: x - 165, y: y - 90, b: 330, h: 180 }, false);
      // die Stadt auf dem Hügel, von einer Palisade mit vier Toren umschlossen
      const C = [3100, 1480], RX = 1150, RY = 930;
      a.deko({ art: 'huegel', x: C[0], y: C[1] - 40, rx: 1050, ry: 840, hell: 'rgba(255,240,170,.3)' });
      const ring = kurve([...ellipse(C[0], C[1], RX, RY, 36), ellipse(C[0], C[1], RX, RY, 36)[0]], 40);
      const tor = (grad) => naechster(ring.map((p) => [Math.atan2((p[1] - C[1]) / RY, (p[0] - C[0]) / RX), p]), (grad * Math.PI) / 180, 0)[1];
      const tore = [tor(90), tor(180), tor(-45), tor(30)];
      a.linie(ring, 46, 'palisade', tore, 125);
      // goldene Halle mit Vorplatz und Brunnen
      a.setze(3150, 900, 560, 280, 'halle');
      a.setze(2820, 1170, 110, 110, 'brunnen');
      a.platz(3150, 1190, 160);
      // Koppeln draußen, Hügelgräber am Südweg, Kornfelder
      a.setze(1650, 1000, 500, 280, 'koppel');
      a.setze(1700, 2250, 520, 300, 'koppel');
      a.setze(4250, 2800, 500, 290, 'koppel');
      for (const x of [2690, 2890, 3310, 3510]) for (const y of [2800, 2970]) a.setze(x, y, 150, 100, 'grabhuegel');
      a.deko({ art: 'feld', x: 240, y: 300, b: 500, h: 320, farbe: '#d8b85a' });
      a.deko({ art: 'feld', x: 200, y: 2050, b: 460, h: 300, farbe: '#d1ad4e' });
      a.deko({ art: 'feld', x: 4250, y: 1500, b: 380, h: 260, farbe: '#d8b85a' });
      // Plätze für die Stationen
      a.platz(2480, 1880, 160); a.platz(3100, 3020, 110); a.platz(1300, 1800); a.platz(4380, 1100); a.platz(1500, 420); a.platz(3700, 1650, 150); a.platz(2150, 2900);
      // Wege: Serpentine vom Südtor zur Halle, Straßen zu den anderen Toren, Feldwege draußen
      const haupt = a.weg([[3100, 3260], [3100, 2700], tore[0], [2550, 2080], [3500, 1720], [3150, 1300]], 130);
      const west = a.weg([[-60, 1450], [500, 1450], ue[1], [1500, 1500], tore[1], [2400, 1560], [2900, 1500], [3150, 1300]], 120);
      const nordost = a.weg([[3150, 1300], [3550, 1180], tore[2], [4300, 560], [4860, 450]], 110);
      const suedost = a.weg([[3500, 1720], [3850, 1850], tore[3], [4450, 2200], [4860, 2300]], 110);
      const suedweg = a.weg([[3080, 2560], [2500, 2680], [1500, 2650], ue[2], [400, 2600], [-60, 2600]], 110);
      const nordweg = a.weg([[-60, 700], ue[0], [1500, 640], [2300, 420], [3150, 330], [3900, 300], [4300, 560]], 100);
      const innen = a.weg([[2400, 1600], [2330, 1200], [2550, 870], [2750, 760]], 100);
      // Langhäuser und Ställe säumen die Straßen in der Stadt, draußen Höfe
      const haus = (z) => (z() < 0.6 ? ['langhaus', 250 + z() * 50, 140] : ['stall', 200, 170]);
      for (const w of [haupt, west, nordost, suedost, innen]) a.saeume(w, 125, haus, { alle: 290 });
      for (const w of [suedweg, nordweg]) a.saeume(w, 110, haus, { alle: 520, dahinter: (z) => (z() < 0.6 ? ['heu', 100, 100] : null) });
      // die Stadt dicht bebaut: Langhäuser und Ställe kreuz und quer zwischen den Straßen
      for (let v = 0, n = 0; v < 4000 && n < 18; v++) {
        const w = a.z() * Math.PI * 2, d = Math.sqrt(a.z()) * 0.86;
        const [art, b, h] = haus(a.z);
        const quer = a.z() < 0.3;
        if (a.setze(C[0] + Math.cos(w) * d * RX, C[1] + Math.sin(w) * d * RY, quer ? h : b, quer ? b : h, art, true)) n++;
      }
      // Grasland: einzelne Bäume, Heu, Felsen
      // Grasland: Birken, Felsen und Heu stehen dort, wo die gemalte Karte sie zeigt (welt-hrossmark.png)
      for (const [x, y] of [[541, 398], [622, 806], [551, 1193], [2468, 224], [3815, 490], [2264, 1683], [4417, 1642], [3947, 1601], [1234, 2224], [255, 2060], [306, 2417], [3743, 2581], [2417, 2897], [4141, 2285], [3774, 2836], [428, 2774]]) a.setze(x, y, 110, 120, 'baum');
      for (const [x, y] of [[2958, 204], [2207, 612], [465, 1887], [1244, 2030], [4406, 1408], [2872, 2122]]) a.setze(x, y, 70, 60, 'fels');
      for (const [x, y] of [[279, 241], [1744, 1948], [541, 2132], [4417, 2407], [204, 2805], [1520, 2866]]) a.setze(x, y, 90, 90, 'heu');
    },
  }),
};
hrossmark.male = maler('#a3b14f', [['#b5bd5e', 600, 34, 25], ['#8d9d42', 440, 28, 29], ['#d7c96a', 260, 18, 33]]);

// ---------- Zwergenmine: verlassene Hallen mit Säulenwäldern, Felsen, Trümmern und einer Schlucht ----------
const zwergenmine = {
  id: 'zwergenmine', name: 'Zwergenmine', bild: 'welt/zwergenmine', dunkel: true, schatz: 'truhe',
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
