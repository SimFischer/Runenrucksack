// Laufwelt: eine große Karte in Draufsicht, durch die die Figur per Antippen läuft (Vorbild: walk.js aus
// „Rettet das Krippenspiel“). Neu: Die Karte ist größer als der Bildschirm – die Kamera folgt der Figur weich.
//
// Welt-Koordinaten wie die Karte (z. B. 3200 × 2000). Hindernisse sind Rechtecke [x, y, b, h, art].
// Bilder werden genutzt, sobald es sie gibt; bis dahin zeichnet der Platzhalter (karte.male).
// Gemalte Karten kommen in Kacheln (karte.kacheln, siehe tools/zerschneide.mjs): Erst liegt eine kleine Übersicht darunter,
// darüber werden nur die sichtbaren Kacheln in voller Auflösung gezeichnet – scharf und trotzdem sparsam mit dem Speicher.

import { erstelleTier } from './mitlaufen.js';

const BILD = {};
export function bildLaden(src) {
  if (!src) return null;
  if (BILD[src] === undefined) {
    BILD[src] = null;
    const im = new Image();
    im.onload = () => { BILD[src] = im; };
    im.onerror = () => { BILD[src] = false; };
    im.src = src;
  }
  return BILD[src] || null;
}
const bildFehlt = (src) => BILD[src] === false;

const ZELLE = 40, R = 20; // Raster für die Wegsuche, Radius der Figur
export const SICHT_H = 1350; // so viel Welt-Höhe zeigt der Bildschirm (Rest scrollt)
const SCHRITT_LAENGE = 40; // Weg (Welt-Einheiten) je Bild der Laufanimation

// Die Bild-App setzt die Figur nicht in jedem Feld an dieselbe Stelle (bis zu 40 px Versatz) – ohne Ausgleich springt
// sie bei jedem Schritt zur Seite. Deshalb wird jedes Feld einmal ausgemessen: Füße (unterste Zeile) und die Mitte von
// Kopf und Oberkörper (Median der Spalten im oberen Teil). Gezeichnet wird so, dass diese Punkte immer gleich liegen.
const ANKER = new WeakMap();
function ankerVon(bogen) {
  if (ANKER.has(bogen)) return ANKER.get(bogen);
  const W = bogen.width, H = bogen.height, fw = Math.floor(W / 3), fh = Math.floor(H / 4);
  let felder = null;
  try {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const cg = c.getContext('2d', { willReadFrequently: true });
    cg.drawImage(bogen, 0, 0);
    const d = cg.getImageData(0, 0, W, H).data;
    const deckt = (x, y) => d[(y * W + x) * 4 + 3] > 80;
    felder = [];
    for (let r = 0; r < 4; r++) {
      const reihe = [];
      for (let s = 0; s < 3; s++) {
        let oben = -1, unten = -1;
        for (let y = r * fh; y < (r + 1) * fh && oben < 0; y++) for (let x = s * fw; x < (s + 1) * fw; x += 2) if (deckt(x, y)) { oben = y; break; }
        for (let y = (r + 1) * fh - 1; y >= r * fh && unten < 0; y--) for (let x = s * fw; x < (s + 1) * fw; x += 2) if (deckt(x, y)) { unten = y; break; }
        if (oben < 0) { reihe.push({ mx: fw / 2, unten: fh, hoehe: fh }); continue; }
        const xs = [];
        const bis = oben + (unten - oben) * 0.5;
        for (let y = Math.round(oben + (unten - oben) * 0.08); y < bis; y += 2) for (let x = s * fw; x < (s + 1) * fw; x += 2) if (deckt(x, y)) xs.push(x - s * fw);
        xs.sort((a, b) => a - b);
        reihe.push({ mx: xs[Math.floor(xs.length / 2)] ?? fw / 2, unten: unten - r * fh, hoehe: unten - oben });
      }
      felder.push(reihe);
    }
  } catch { felder = null; } // z. B. Bild von fremder Adresse
  const a = { fw, fh, felder, hoehe: felder?.[0][0].hoehe || fh };
  ANKER.set(bogen, a);
  return a;
}

// Laufbogen 3 × 4 (Reihen: unten, links, rechts, oben; Spalten: Stand, Schritt 1, Schritt 2)
// oder ersatzweise ein einzelnes Figurenbild, das beim Laufen wippt und sich zur Laufrichtung dreht.
// hoehe: sichtbare Höhe der stehenden Figur in Welt-Einheiten (so passen die Größen zueinander)
export function maleFigur(g, f, x, y, hoehe, laeuft, schritt, schaut) {
  const bogen = bildLaden(f.bogen);
  if (bogen) {
    const a = ankerVon(bogen);
    const reihe = { unten: 0, links: 1, rechts: 2, oben: 3 }[schaut] ?? 0;
    const spalte = laeuft ? [1, 0, 2, 0][Math.floor(schritt / SCHRITT_LAENGE) % 4] : 0;
    const feld = a.felder?.[reihe][spalte] || { mx: a.fw / 2, unten: a.fh - 10 };
    const s = hoehe / a.hoehe;
    g.fillStyle = 'rgba(0,0,0,.28)';
    g.beginPath(); g.ellipse(x, y + 2, hoehe * (f.schattenBreite || 0.24), hoehe * 0.07, 0, 0, Math.PI * 2); g.fill();
    g.drawImage(bogen, spalte * a.fw, reihe * a.fh, a.fw, a.fh, x - feld.mx * s, y - feld.unten * s, a.fw * s, a.fh * s);
    return;
  }
  const im = bildLaden(f.bild);
  const wipp = laeuft ? Math.abs(Math.sin(schritt / 16)) * 7 : 0;
  // Schatten
  g.fillStyle = 'rgba(0,0,0,.28)';
  g.beginPath(); g.ellipse(x, y + 4, hoehe * 0.22, hoehe * 0.07, 0, 0, Math.PI * 2); g.fill();
  if (!im) {
    g.fillStyle = f.farbe || '#c0392b';
    g.beginPath(); g.arc(x, y - hoehe * 0.4 - wipp, hoehe * 0.25, 0, Math.PI * 2); g.fill();
    return;
  }
  const s = hoehe / im.height, w = im.width * s;
  const links = f.schautNativLinks ? schaut === 'rechts' : schaut === 'links';
  g.save();
  g.translate(x, y - wipp);
  if (laeuft) g.rotate(Math.sin(schritt / 16) * 0.05);
  if (links) g.scale(-1, 1);
  g.drawImage(im, -w / 2, -hoehe, w, hoehe);
  g.restore();
}

export function erstelleWelt(o) {
  const k = o.karte;
  const box = document.createElement('div');
  box.className = 'laufwelt';
  const cv = document.createElement('canvas');
  box.appendChild(cv);
  const g = cv.getContext('2d');

  const P = { x: k.start.x, y: k.start.y, schaut: 'unten', schritt: 0, laeuft: false, schutz: 0 };
  let route = null, pause = false, raf = 0, zuletzt = 0, lebt = true;
  const tasten = new Set();
  const kamera = { x: P.x, y: P.y };

  // Gegner auf Runden (pfad) – sie jagen kurz, wenn die Figur nah ist
  const gegner = (o.gegner || []).map((q, i) => ({ ...q, nr: i, i: 0, x: q.pfad[0][0], y: q.pfad[0][1], schaut: 'unten', schritt: 0, jagt: 0, weg: false }));

  // ---------- Hindernisse und Wegsuche ----------
  const spalten = Math.ceil(k.b / ZELLE), zeilen = Math.ceil(k.h / ZELLE);
  const frei = new Uint8Array(spalten * zeilen);
  const trifft = (x, y, r) => x < r || y < r || x > k.b - r || y > k.h - r
    || k.hindernisse.some(([hx, hy, hb, hh]) => x + r > hx && x - r < hx + hb && y + r > hy && y - r < hy + hh);
  const messeFrei = () => { for (let zy = 0; zy < zeilen; zy++) for (let zx = 0; zx < spalten; zx++) frei[zy * spalten + zx] = trifft(zx * ZELLE + ZELLE / 2, zy * ZELLE + ZELLE / 2, R) ? 0 : 1; };
  messeFrei();
  const ok = (zx, zy) => zx >= 0 && zy >= 0 && zx < spalten && zy < zeilen && frei[zy * spalten + zx] === 1;
  function naechsteZelle(x, y) {
    const sx = Math.floor(x / ZELLE), sy = Math.floor(y / ZELLE);
    for (let r = 0; r < 40; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      if (ok(sx + dx, sy + dy)) return [sx + dx, sy + dy];
    }
    return null;
  }
  function linieFrei(a, b) {
    const d = Math.hypot(b.x - a.x, b.y - a.y), n = Math.ceil(d / 10);
    for (let i = 1; i <= n; i++) { const t = i / n; if (trifft(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, R - 3)) return false; }
    return true;
  }
  function weg(von, zx, zy) {
    const s = naechsteZelle(von.x, von.y), z = naechsteZelle(zx, zy);
    if (!s || !z) return null;
    const key = (x, y) => y * spalten + x, vor = new Int32Array(spalten * zeilen).fill(-2);
    const q = [s]; vor[key(...s)] = -1;
    let gefunden = false;
    for (let n = 0; n < q.length; n++) {
      const [x, y] = q[n];
      if (x === z[0] && y === z[1]) { gefunden = true; break; }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (!ok(nx, ny) || vor[key(nx, ny)] !== -2) continue;
        if (dx && dy && (!ok(x + dx, y) || !ok(x, y + dy))) continue;
        vor[key(nx, ny)] = key(x, y);
        q.push([nx, ny]);
      }
    }
    if (!gefunden) return null;
    const pkt = [];
    for (let n = key(...z); n !== -1; n = vor[n]) pkt.unshift({ x: (n % spalten) * ZELLE + ZELLE / 2, y: Math.floor(n / spalten) * ZELLE + ZELLE / 2 });
    // glätten: nur Ecken behalten, die nötig sind
    const aus = [];
    let a = { x: von.x, y: von.y };
    for (let i = 1; i < pkt.length; i++) if (!linieFrei(a, pkt[i])) { aus.push(pkt[i - 1]); a = pkt[i - 1]; }
    aus.push(pkt[pkt.length - 1]);
    return aus;
  }

  // ---------- Größe und Kamera ----------
  let mass = 1, dpr = 1, sichtB = 0, sichtH = 0;
  function groesse() {
    const r = box.getBoundingClientRect();
    if (!r.width) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(r.width * dpr);
    cv.height = Math.round(r.height * dpr);
    // Mindestens SICHT_H Welt-Höhe, auf breiten Bildschirmen nicht mehr als 2500 Breite (sonst wäre alles winzig)
    mass = Math.max(r.height / SICHT_H, r.width / 2500) * dpr;
    sichtB = cv.width / mass;
    sichtH = cv.height / mass;
  }
  const ro = new ResizeObserver(groesse);
  ro.observe(box);
  const kameraZiel = () => ({
    x: Math.max(sichtB / 2, Math.min(k.b - sichtB / 2, P.x)),
    y: Math.max(sichtH / 2, Math.min(k.h - sichtH / 2, P.y - 40)),
  });

  // ---------- Eingabe ----------
  const zuWelt = (e) => {
    const r = cv.getBoundingClientRect();
    return { x: kamera.x - sichtB / 2 + ((e.clientX - r.left) * dpr) / mass, y: kamera.y - sichtH / 2 + ((e.clientY - r.top) * dpr) / mass };
  };
  let marke = null;
  cv.addEventListener('pointerdown', (e) => {
    if (pause) return;
    e.preventDefault();
    const w = zuWelt(e);
    route = weg(P, w.x, w.y);
    marke = { x: w.x, y: w.y, t: 0.6 };
  });
  const runter = (e) => {
    const t = { ArrowUp: 'o', w: 'o', W: 'o', ArrowDown: 'u', s: 'u', S: 'u', ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r' }[e.key];
    if (t) { tasten.add(t); route = null; e.preventDefault(); }
  };
  const hoch = (e) => {
    const t = { ArrowUp: 'o', w: 'o', W: 'o', ArrowDown: 'u', s: 'u', S: 'u', ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r' }[e.key];
    if (t) tasten.delete(t);
  };
  window.addEventListener('keydown', runter);
  window.addEventListener('keyup', hoch);

  // ---------- Bewegung ----------
  const richtung = (dx, dy) => (Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'rechts' : 'links') : dy > 0 ? 'unten' : 'oben');
  function schiebe(f, dx, dy) {
    if (!trifft(f.x + dx, f.y, R)) f.x += dx;
    if (!trifft(f.x, f.y + dy, R)) f.y += dy;
  }
  // Begleiter-Tier (o.tier: { id, bogen }), folgt der Figur
  const tier = o.tier ? erstelleTier(o.tier.id, P, (x, y) => !trifft(x, y, R)) : null;
  function schritt(dt) {
    const tempo = o.tempo || 330;
    const kx = (tasten.has('r') ? 1 : 0) - (tasten.has('l') ? 1 : 0), ky = (tasten.has('u') ? 1 : 0) - (tasten.has('o') ? 1 : 0);
    P.laeuft = false;
    if (kx || ky) {
      const n = Math.hypot(kx, ky), vx = P.x, vy = P.y;
      schiebe(P, (kx / n) * tempo * dt, (ky / n) * tempo * dt);
      P.schaut = richtung(kx, ky);
      const d = Math.hypot(P.x - vx, P.y - vy);
      if (d > 0.1) { P.laeuft = true; P.schritt += d; }
    } else if (route?.length) {
      const z = route[0], ex = z.x - P.x, ey = z.y - P.y, d = Math.hypot(ex, ey), st = tempo * dt;
      P.schaut = richtung(ex, ey);
      if (d <= st) { P.x = z.x; P.y = z.y; route.shift(); } else { P.x += (ex / d) * st; P.y += (ey / d) * st; }
      P.laeuft = true;
      P.schritt += Math.min(d, st);
    }
    tier?.weiter(dt, tempo);
    if (P.schutz > 0) P.schutz -= dt;

    // Gegner: laufen ihre Runde; ist die Figur nah und frei zu sehen, jagen sie ein Stück hinterher
    for (const q of gegner) {
      if (q.weg) continue;
      const nah = Math.hypot(P.x - q.x, P.y - q.y);
      if (q.jagt <= 0 && nah < (q.sicht || 300) && P.schutz <= 0 && linieFrei(q, P)) q.jagt = 2.6;
      let zx, zy, v = q.tempo || 120;
      if (q.jagt > 0) { q.jagt -= dt; zx = P.x; zy = P.y; v = (q.tempo || 120) * 1.55; } else { [zx, zy] = q.pfad[q.i]; }
      const ex = zx - q.x, ey = zy - q.y, d = Math.hypot(ex, ey), st = v * dt;
      if (d > 1) { q.schaut = richtung(ex, ey); const vx = q.x, vy = q.y; schiebe(q, (ex / d) * Math.min(st, d), (ey / d) * Math.min(st, d)); q.schritt += Math.hypot(q.x - vx, q.y - vy); }
      if (q.jagt <= 0 && d <= st + 2) q.i = (q.i + 1) % q.pfad.length;
      // Zusammenstoß
      if (nah < 62 && P.schutz <= 0 && o.beiTreffen) { o.beiTreffen(q); return; }
    }
    if (marke) { marke.t -= dt; if (marke.t <= 0) marke = null; }
    o.beiSchritt?.(P, dt);
  }

  // ---------- Zeichnen ----------
  let hintergrund = null;
  let hgFertig = false;
  function maleHintergrund() {
    // Gemalte Karte: Übersicht (darüber die Kacheln) oder ein ganzes Bild – sonst der Platzhalter (halbe Auflösung)
    const quelle = k.kacheln ? k.kacheln.pfad + 'klein.webp' : k.bild;
    const im = bildLaden(quelle);
    if (quelle && im === null && !bildFehlt(quelle)) return; // lädt noch
    if (im) hintergrund = im;
    else {
      hintergrund = document.createElement('canvas');
      hintergrund.width = k.b / 2;
      hintergrund.height = k.h / 2;
      const hg = hintergrund.getContext('2d');
      hg.scale(0.5, 0.5);
      k.male(hg);
    }
    hgFertig = true;
  }
  // nur die Kacheln, die man gerade sieht (mit einem Rand, damit beim Laufen nichts aufblitzt)
  function maleKacheln() {
    const t = k.kacheln, f = k.b / t.breite, rand = 200;
    const x0 = kamera.x - sichtB / 2 - rand, x1 = kamera.x + sichtB / 2 + rand, y0 = kamera.y - sichtH / 2 - rand, y1 = kamera.y + sichtH / 2 + rand;
    for (let r = 0; r < t.zeilen; r++) for (let s = 0; s < t.spalten; s++) {
      const sx = s * t.kachel, sy = r * t.kachel, sw = Math.min(t.kachel, t.breite - sx), sh = Math.min(t.kachel, t.hoehe - sy);
      const wx = sx * f, wy = sy * f, ww = sw * f, wh = sh * f;
      if (wx > x1 || wx + ww < x0 || wy > y1 || wy + wh < y0) continue;
      const im = bildLaden(`${t.pfad}${r}-${s}.webp`);
      if (im) g.drawImage(im, wx, wy, ww + 0.6, wh + 0.6); // ein Hauch Überlappung gegen feine Fugen
    }
  }
  function male() {
    const bau = k.baukasten?.bereit() ? k.baukasten : null;
    if (!bau && !hgFertig) maleHintergrund();
    const c = kameraZiel();
    kamera.x += (c.x - kamera.x) * 0.14;
    kamera.y += (c.y - kamera.y) * 0.14;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#1b120b';
    g.fillRect(0, 0, cv.width, cv.height);
    g.setTransform(mass, 0, 0, mass, (-kamera.x + sichtB / 2) * mass, (-kamera.y + sichtH / 2) * mass);
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    const sicht = { x0: kamera.x - sichtB / 2, x1: kamera.x + sichtB / 2, y0: kamera.y - sichtH / 2, y1: kamera.y + sichtH / 2 };
    if (bau) bau.boden(g, sicht, mass, !P.laeuft);
    else if (hgFertig) {
      g.drawImage(hintergrund, 0, 0, k.b, k.h);
      if (k.kacheln && hintergrund !== null) maleKacheln();
    }
    if (marke) {
      g.strokeStyle = `rgba(255, 214, 120, ${marke.t * 1.5})`;
      g.lineWidth = 6;
      g.beginPath(); g.arc(marke.x, marke.y, 40 - marke.t * 30, 0, Math.PI * 2); g.stroke();
    }
    // Dinge und Figuren von hinten nach vorn (nach y)
    const dinge = [...(bau ? bau.stehend(sicht, P).map((d) => ({ y: d.y, male: () => d.male(g) })) : []), ...(o.objekte?.() || []).map((d) => ({ y: d.y, male: () => d.male(g) })),
      ...gegner.filter((q) => !q.weg).map((q) => ({ y: q.y, male: () => {
        if (q.jagt > 0) { g.fillStyle = '#c0392b'; g.font = 'bold 54px Andika, sans-serif'; g.textAlign = 'center'; g.fillText('!', q.x, q.y - (q.hoehe || 130) - 14); }
        maleFigur(g, q, q.x, q.y, q.hoehe || 130, true, q.schritt, q.schaut);
      } })),
      { y: P.y, male: () => {
        if (P.schutz > 0 && Math.floor(P.schutz * 8) % 2) return; // blinkt nach einem Kampf kurz
        if (o.held.filter) g.filter = o.held.filter; // Skin aus dem Runenbeutel, noch ohne Bild: die Figur leuchtet
        maleFigur(g, o.held, P.x, P.y, o.held.hoehe || 190, P.laeuft, P.schritt, P.schaut);
        g.filter = 'none';
        o.ueberHeld?.(g, P);
      } }];
    if (tier) dinge.push({ y: tier.y, male: () => { if (o.tier.filter) g.filter = o.tier.filter; tier.male(g, bildLaden(o.tier.bogen)); g.filter = 'none'; } });
    dinge.sort((a, b) => a.y - b.y).forEach((d) => d.male());
    o.ueberAllem?.(g, { kamera, sichtB, sichtH });
  }

  function loop(t) {
    if (!lebt) return;
    const dt = Math.min(0.05, (t - (zuletzt || t)) / 1000);
    zuletzt = t;
    if (!pause) schritt(dt);
    male();
    raf = requestAnimationFrame(loop);
  }
  raf = requestAnimationFrame(loop);

  return {
    el: box,
    held: P,
    tier,
    gegner,
    karte: k,
    kamera: () => ({ ...kamera, sichtB, sichtH }),
    pause: () => { pause = true; route = null; tasten.clear(); },
    weiter: () => { pause = false; zuletzt = 0; },
    oeffneWeg: (h) => { k.hindernisse = k.hindernisse.filter((x) => x !== h); messeFrei(); }, // z. B. die reparierte Brücke
    gehe: (x, y) => { if (pause) return; route = weg(P, x, y); marke = { x, y, t: 0.6 }; },
    setze: (x, y) => { P.x = x; P.y = y; route = null; tier?.setze(); },
    schutz: (s) => { P.schutz = s; },
    zerstoere: () => { lebt = false; cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('keydown', runter); window.removeEventListener('keyup', hoch); box.remove(); },
  };
}
