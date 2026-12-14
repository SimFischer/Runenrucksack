// Karten für „Die verstreuten Runen“: Kleinwurzel, Hrossmark, Zwergenmine (je 3200 × 2000 Welt-Einheiten).
// hindernisse: [x, y, b, h, art] – blockieren. deko: nur gemalt (Wege, Plätze, Brücken, Schienen).
// stellen: Plätze für die Stationen, runen: mögliche Fundorte, gegner: Runden der Orks.
// bild: gemalte Karte (sobald vorhanden, siehe BILDER-OFFEN.md) – sonst zeichnet male() den Platzhalter.

const B = 3200, H = 2000;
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
    case 'muehle': case 'halle': case 'stall': case 'esse': {
      const dach = { muehle: '#9a6a3a', halle: '#c9a24e', stall: '#8a5a34', esse: '#5a524a' }[art];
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
    case 'wand':
      g.fillStyle = '#3a2f28'; g.fillRect(x, y, b, h);
      flecken(g, 'rgba(0,0,0,.15)', 0, 0, 1);
      break;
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

// ---------- Kleinwurzel: Marktplatz zwischen Hobbithöhlen ----------
const kleinwurzel = {
  id: 'kleinwurzel', name: 'Marktplatz von Kleinwurzel', b: B, h: H, bild: null,
  start: { x: 1600, y: 1110 },
  hindernisse: [
    ...rand(B, H, 'baum'),
    [250, 200, 420, 260, 'haus'], [820, 170, 380, 240, 'haus'], [2300, 180, 420, 260, 'haus'], [2860, 300, 230, 280, 'haus'],
    [250, 1330, 360, 240, 'haus'], [2500, 1470, 420, 280, 'haus'], [1350, 1620, 360, 230, 'haus'],
    [1540, 900, 120, 110, 'brunnen'], [2080, 1230, 150, 150, 'baum'], [1450, 120, 220, 220, 'muehle'],
    [1270, 690, 190, 90, 'stand'], [1720, 1260, 190, 90, 'stand'], [1980, 640, 190, 90, 'stand'],
    [0, 1150, 700, 110, 'wasser'], [700, 1150, 110, 330, 'wasser'], [700, 1610, 110, 390, 'wasser'],
    [1000, 470, 260, 24, 'zaun'], [2000, 470, 280, 24, 'zaun'], [2040, 1500, 24, 240, 'zaun'],
    [2700, 900, 120, 90, 'fels'], [1040, 960, 100, 80, 'fels'], [380, 760, 90, 70, 'fels'],
    [2600, 760, 110, 110, 'baum'], [2860, 800, 110, 110, 'baum'], [2620, 1080, 110, 110, 'baum'], [2880, 1120, 110, 110, 'baum'],
  ],
  deko: [
    { art: 'blumen', farbe: '#e8c84a', n: 90, seed: 7 }, { art: 'blumen', farbe: '#d86a8a', n: 70, seed: 11 },
    { art: 'weg', pkt: [[1600, 1000], [1600, 420], [1560, 300]] },
    { art: 'weg', pkt: [[1600, 1000], [900, 1000], [500, 900], [150, 900]] },
    { art: 'weg', pkt: [[1600, 1000], [2400, 1000], [3100, 960]] },
    { art: 'weg', pkt: [[1600, 1000], [1250, 1350], [760, 1545], [300, 1700]] },
    { art: 'weg', pkt: [[1600, 1000], [2100, 1600], [2300, 1880]] },
    { art: 'platz', x: 1600, y: 980, rx: 430, ry: 330 },
    { art: 'bruecke', x: 660, y: 1480, b: 190, h: 130 },
  ],
  stellen: [[1310, 1010], [1890, 1010], [1600, 760], [1420, 1230], [2240, 960]],
  runen: [[400, 640], [1050, 520], [1920, 360], [2700, 640], [2980, 1020], [2720, 1290], [2200, 1800], [1250, 1470], [420, 1780],
    [1000, 1820], [300, 1000], [2420, 880], [1100, 720], [2950, 1780], [700, 560], [3000, 200]],
  gegner: [
    { pfad: [[450, 1020], [980, 1020]] },
    { pfad: [[2380, 560], [2380, 1380]] },
    { pfad: [[900, 1460], [2300, 1460]] },
    { pfad: [[2540, 650], [3020, 650], [3020, 1320], [2540, 1320]] },
  ],
};
kleinwurzel.male = maler('#7fa84a', [['#8cb455', 260, 30, 5], ['#6e9a3e', 200, 26, 9]]);

// ---------- Hrossmark: Pferdesteppe mit Langhalle, Fluss und Koppeln ----------
const hrossmark = {
  id: 'hrossmark', name: 'Hrossmark', b: B, h: H, bild: null,
  start: { x: 1600, y: 640 },
  hindernisse: [
    ...rand(B, H, 'baum'),
    [1300, 160, 600, 340, 'halle'], [400, 230, 380, 220, 'stall'], [2480, 230, 420, 220, 'stall'],
    [0, 1000, 900, 110, 'wasser'], [1060, 1000, 1140, 110, 'wasser'], [2360, 1000, 840, 110, 'wasser'],
    [300, 600, 520, 24, 'zaun'], [300, 600, 24, 280, 'zaun'], [796, 600, 24, 280, 'zaun'],
    [2400, 600, 520, 24, 'zaun'], [2896, 600, 24, 280, 'zaun'], [2400, 600, 24, 280, 'zaun'],
    [1150, 640, 110, 100, 'heu'], [1960, 660, 110, 100, 'heu'], [1500, 1500, 140, 110, 'heu'],
    [600, 1350, 110, 110, 'baum'], [2700, 1400, 110, 110, 'baum'], [2000, 1700, 110, 110, 'baum'], [1050, 1650, 120, 100, 'fels'], [2950, 1700, 120, 100, 'fels'],
  ],
  deko: [
    { art: 'blumen', farbe: '#d8c060', n: 110, seed: 21 }, { art: 'blumen', farbe: '#b890d0', n: 50, seed: 23 },
    { art: 'weg', pkt: [[150, 820], [1600, 760], [3050, 820]] },
    { art: 'weg', pkt: [[980, 760], [980, 1350], [600, 1800]] },
    { art: 'weg', pkt: [[2280, 800], [2280, 1350], [2700, 1850]] },
    { art: 'weg', pkt: [[1600, 760], [1600, 520]] },
    { art: 'weg', pkt: [[980, 1350], [2280, 1350]] },
    { art: 'bruecke', x: 880, y: 970, b: 200, h: 170 }, { art: 'bruecke', x: 2180, y: 970, b: 200, h: 170 },
  ],
  stellen: [[1360, 640], [1840, 640], [1600, 1320], [700, 1500], [2500, 1530]],
  runen: [[500, 520], [560, 760], [2650, 760], [2950, 480], [300, 1300], [800, 1800], [1300, 1250], [1900, 1250], [2500, 1250],
    [3000, 1250], [2300, 1800], [1700, 1850], [1200, 860], [2050, 860], [200, 200], [3000, 160]],
  gegner: [
    { pfad: [[200, 840], [3000, 840]], tempo: 165, art: 'wolfsreiter' },
    { pfad: [[980, 1450], [2280, 1450]], tempo: 150, art: 'wolfsreiter' },
    { pfad: [[300, 1250], [300, 1850], [800, 1850], [800, 1250]] },
    { pfad: [[2600, 1200], [3050, 1200], [3050, 1850], [2600, 1850]] },
  ],
};
hrossmark.male = maler('#9ab04e', [['#a9bd5c', 300, 34, 25], ['#879e40', 220, 28, 29]]);

// ---------- Zwergenmine: Hallen mit Säulen, Grube und Bach ----------
const SAEULEN = [];
for (const x of [500, 1050, 2050, 2600]) for (const y of [420, 1450]) SAEULEN.push([x, y, 130, 130, 'saeule']);
const zwergenmine = {
  id: 'zwergenmine', name: 'Zwergenmine', b: B, h: H, bild: null, dunkel: true,
  start: { x: 1600, y: 1700 },
  hindernisse: [
    ...rand(B, H, 'wand'),
    ...SAEULEN,
    [1250, 820, 700, 330, 'grube'],
    [2350, 90, 100, 700, 'wasser'], [2350, 1000, 100, 910, 'wasser'],
    [300, 1580, 280, 220, 'esse'], [2720, 1520, 220, 170, 'kristall'], [700, 180, 180, 140, 'kristall'], [2800, 260, 200, 150, 'fels'],
  ],
  deko: [
    { art: 'schienen', pkt: [[150, 1000], [1150, 1000], [1250, 1300], [2200, 1300], [3050, 1300]] },
    { art: 'schienen', pkt: [[1600, 150], [1600, 700]] },
    { art: 'bruecke', x: 2310, y: 790, b: 180, h: 210 },
  ],
  stellen: [[1100, 1320], [2100, 1340], [1600, 700], [650, 900], [2800, 800]],
  runen: [[300, 300], [1000, 250], [1400, 450], [2000, 300], [2950, 600], [3000, 1100], [2900, 1800], [2200, 1750], [900, 1750],
    [250, 1200], [600, 650], [1900, 600], [1300, 1400], [2650, 1100], [1000, 1150], [150, 1850]],
  gegner: [
    { pfad: [[300, 1000], [1150, 1000]], art: 'hoehlenork' },
    { pfad: [[1200, 1300], [2200, 1300]], art: 'hoehlenork' },
    { pfad: [[2600, 700], [3000, 700], [3000, 1300], [2600, 1300]], art: 'hoehlenork' },
    { pfad: [[800, 600], [2100, 600]], art: 'hoehlenork' },
  ],
};
zwergenmine.male = maler('#5a4c40', [['#665648', 260, 40, 31], ['#4c4036', 220, 30, 37]], (g) => {
  // Fackeln an den Säulen
  for (const [x, y] of SAEULEN) {
    const gl = g.createRadialGradient(x + 65, y - 10, 5, x + 65, y - 10, 160);
    gl.addColorStop(0, 'rgba(255,180,80,.55)'); gl.addColorStop(1, 'rgba(255,140,40,0)');
    g.fillStyle = gl; g.fillRect(x - 100, y - 170, 330, 330);
  }
});

export const KARTEN = { kleinwurzel, hrossmark, zwergenmine };
