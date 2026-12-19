// Minispiel „Die verstreuten Runen“ (Konzept: MINISPIEL.md). Die Figur läuft über eine große Karte, sammelt
// Runensteine mit Wörtern ein und bringt sie zur passenden Station. Orks laufen Runden – wer in einen hineinläuft,
// kann ihn mit einer Aufgabe schwächen und kämpft dann kurz mit dem eigenen Rucksack gegen ihn (ohne Herzverlust).
import { G, hero, figurBild, save, saveProfil, skinGlanz } from './state.js';
import { verstecktesDesign } from './fortschritt.js';
import { wendeDesignAn } from './sammlung-ui.js';
import { erstelleWelt, bildLaden } from './laufwelt.js';
import { KARTEN } from './laufkarten.js';
import { baukastenVollstaendig, baukastenHindernisse, erstelleBaukasten } from './baukasten.js';
import { STATIONEN, stationenFuer, runenWoerter, falschText, runenLohn, RUNEN_ANZAHL, STUFEN_TEXT } from './runen.js';
import { brueckeVon, runduebers, waehlePlanken, zeigeBruecke, PLANKEN } from './bruecke.js';
import { schwertVon, zeigeSchwertaufgabe, zeigeSchmieden, SCHMIED, SCHWERT_HINDERNISSE } from './schwert.js';
import { fundstueckVon } from './fundstuecke.js';
import { kurzerKampf, effektFuer } from './battle-ui.js';
import { kampfPosen, nutzeBuehne, posenStart, kampfPose, kampfSchlag, kampfTreffer, kampfKurz, folgeAuf, GETROFFEN, SCHUETZT, JUBELT, ERSCHOEPFT, VERWIRRT, posenBild } from './posen.js';
import { frageImSpiel, freieThemen, einstellungen } from './aufgaben/spiel.js';
import { themaAn } from './aufgaben/wahl.js';
import { shopPool, rarityWeights, randomShopItem, addItem } from './logic.js';
import { sym, bild } from './symbole.js';
import { zaehleBeutel, schenkeBeutel } from './runenbeutel.js';
import { fullName, nameAkk, modal } from './ui.js';
import { vollbildMenueKnopf, vollbildSymbolKnopf } from './vollbild.js';

const SCHRIFT = 'Andika, "Andika New Basic", sans-serif';
const mische = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

// Welche Orks auf welcher Karte (Bilder aus assets/gegner, bis es Laufbögen gibt)
// id: Gegner für den Kampf (enemies.json), bogen: Laufbogen (assets/ui/laufen)
const ORKS = {
  kleinwurzel: () => ({ id: 'spaeher', bogen: 'spaeher', tempo: 120, hoehe: 125 }),
  hrossmark: (q) => (q.art === 'wolfsreiter' ? { id: 'wolfsreiter', bogen: 'wolfsreiter', tempo: 165, hoehe: 210, schattenBreite: 0.42 } : { id: 'spaeher', bogen: 'spaeher', tempo: 125, hoehe: 125 }),
  zwergenmine: () => ({ id: 'schildork', bogen: 'hoehlenork', tempo: 115, hoehe: 170 }),
};
const uiBild = (gruppe, id) => (G.BILDER.ui?.[gruppe]?.[id] ? 'assets/' + G.BILDER.ui[gruppe][id] : null);
// Steine, Stationen und Schatz passen zur Welt (Bogen assets/roh/ui/runen-<ort>.png); fehlt er, gilt der allgemeine Bogen
let weltOrt = 'kleinwurzel';
const runenBild = (id) => uiBild('runen-' + weltOrt, id) || uiBild('runen', id);
const bogenVon = (id) => posenBild('laufen/' + id);

// Ein Schild mit Text (Pergament, Andika). Zeilen: [text, groesse, farbe]
function schild(g, x, y, zeilen, opts = {}) {
  g.save();
  let b = 0, h = 18;
  for (const [t, gr] of zeilen) { g.font = `${opts.fett === false ? '' : 'bold '}${gr}px ${SCHRIFT}`; b = Math.max(b, g.measureText(t).width); h += gr * 1.2; }
  b += 36;
  const ox = x - b / 2, oy = y - h;
  g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.roundRect(ox + 4, oy + 6, b, h, 14); g.fill();
  g.fillStyle = opts.hell || '#f6e8c6'; g.beginPath(); g.roundRect(ox, oy, b, h, 14); g.fill();
  g.strokeStyle = opts.rand || '#6b4423'; g.lineWidth = 4; g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'top';
  let ty = oy + 10;
  for (const [t, gr, f] of zeilen) { g.font = `${opts.fett === false ? '' : 'bold '}${gr}px ${SCHRIFT}`; g.fillStyle = f || '#3a2410'; g.fillText(t, x, ty); ty += gr * 1.2; }
  g.restore();
}

function maleStein(g, x, y, t, hell) {
  const puls = 0.5 + Math.sin(t * 3 + x) * 0.5;
  const im = bildLaden(runenBild(hell ? 'stein-hell' : 'stein'));
  if (im) { // Feld 443 × 443: die Platte liegt etwa zwischen 30 % und 80 % der Höhe
    const b = 130, h = (b * im.height) / im.width;
    g.save();
    g.shadowColor = 'rgba(120, 200, 255, ' + (0.5 + puls * 0.4) + ')';
    g.shadowBlur = 18 + puls * 12;
    g.drawImage(im, x - b / 2, y - h * 0.78, b, h);
    g.restore();
    return;
  }
  const gl = g.createRadialGradient(x, y - 10, 4, x, y - 10, 70);
  gl.addColorStop(0, `rgba(120,200,255,${0.45 + puls * 0.25 + (hell ? 0.3 : 0)})`); gl.addColorStop(1, 'rgba(120,200,255,0)');
  g.fillStyle = gl; g.fillRect(x - 80, y - 90, 160, 160);
  g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x + 4, y + 6, 34, 12, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#8d8f95'; g.beginPath(); g.ellipse(x, y - 8, 34, 22, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#7fd0ff'; g.lineWidth = 4; g.stroke();
  g.fillStyle = '#a9acb3'; g.beginPath(); g.ellipse(x - 6, y - 14, 18, 9, 0, 0, Math.PI * 2); g.fill();
}

// Schätze passend zum Ort: Vorratsfass der Kleinwurzler, Waffenkiste der Reiter, Truhe der Zwerge mit Edelsteinen
const SCHAETZE = {
  fass: { text: (ding) => `Ein Vorratsfass der Kleinwurzler! Zwischen Äpfeln und Brot liegt: <b>${ding}</b>.` },
  waffen: { text: (ding) => `Eine Waffenkiste der Reiter! Darin liegt: <b>${ding}</b>.` },
  truhe: { text: (ding) => `Eine Truhe der Zwerge, voller Edelsteine! Ganz unten liegt: <b>${ding}</b>.` },
};
// Geheime Truhe: goldener Schein und Funken, die man schon von weitem sieht
function maleGeheim(g, x, y, offen, t) {
  if (!offen) {
    const gl = g.createRadialGradient(x, y - 50, 10, x, y - 50, 210);
    gl.addColorStop(0, `rgba(255,225,130,${0.5 + Math.sin(t * 3) * 0.15})`); gl.addColorStop(1, 'rgba(255,200,90,0)');
    g.fillStyle = gl; g.fillRect(x - 210, y - 260, 420, 420);
  }
  maleSchatz(g, 'truhe', x, y, offen, t);
  if (offen) return;
  g.fillStyle = '#fff3c0';
  for (let i = 0; i < 7; i++) {
    const p = (t * 0.45 + i / 7) % 1, r = 5 * Math.sin(p * Math.PI), fx = x + Math.sin(i * 2.4) * 85, fy = y - 20 - p * 150;
    g.beginPath(); g.moveTo(fx, fy - r * 2); g.lineTo(fx + r * 0.6, fy); g.lineTo(fx, fy + r * 2); g.lineTo(fx - r * 0.6, fy); g.fill();
  }
}
// gemaltes Bild aus dem Bogen der Welt, sonst eine Zeichnung
function maleSchatz(g, art, x, y, offen, t) {
  g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x + 4, y + 4, 62, 16, 0, 0, Math.PI * 2); g.fill();
  if (!offen) { // Glitzern, damit man den Schatz von Weitem sieht
    const p = 0.5 + Math.sin(t * 2.5 + x) * 0.5;
    const gl = g.createRadialGradient(x, y - 40, 6, x, y - 40, 110);
    gl.addColorStop(0, `rgba(255,220,110,${0.35 + p * 0.3})`); gl.addColorStop(1, 'rgba(255,220,110,0)');
    g.fillStyle = gl; g.fillRect(x - 120, y - 150, 240, 220);
  }
  const im = bildLaden(uiBild('runen-' + weltOrt, `schatz-${offen ? 'offen' : 'zu'}`));
  if (im) { const b = 160, h = (b * im.height) / im.width; g.drawImage(im, x - b / 2, y - h * 0.9, b, h); return; }
  g.lineWidth = 4; g.strokeStyle = '#2a1a0c';
  const kugeln = (farben, y0) => farben.forEach((f, i) => { g.fillStyle = f; g.beginPath(); g.arc(x - 30 + i * 15, y0 + (i % 2) * 6, 9, 0, Math.PI * 2); g.fill(); });
  if (art === 'fass') { // Fass von schräg oben: Bauch mit Reifen, oben der Deckel – offen voller Äpfel und Brot
    g.fillStyle = '#8b5a2e'; g.beginPath(); g.roundRect(x - 42, y - 92, 84, 92, 26); g.fill(); g.stroke();
    g.strokeStyle = '#4a3020'; g.lineWidth = 6; for (const dy of [-74, -22]) { g.beginPath(); g.moveTo(x - 41, y + dy); g.lineTo(x + 41, y + dy); g.stroke(); }
    g.lineWidth = 4; g.strokeStyle = '#2a1a0c';
    g.fillStyle = offen ? '#3a2412' : '#a7713e'; g.beginPath(); g.ellipse(x, y - 92, 40, 14, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    if (offen) kugeln(['#c0392b', '#e0b54a', '#c0392b', '#d98b3a', '#8fb33a'], y - 96);
  } else if (art === 'waffen') { // lange Holzkiste mit Seil – offen ragen Speer und Schwert heraus
    if (offen) { g.strokeStyle = '#b9c0c8'; g.lineWidth = 7; for (const [a, b] of [[-40, -130], [10, -120]]) { g.beginPath(); g.moveTo(x + a, y - 40); g.lineTo(x + a + 30, y + b); g.stroke(); } g.lineWidth = 4; g.strokeStyle = '#2a1a0c'; }
    g.fillStyle = '#7a5230'; g.beginPath(); g.roundRect(x - 68, y - 56, 136, 56, 4); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(40,20,10,.6)'; g.lineWidth = 3; for (const dy of [-38, -19]) { g.beginPath(); g.moveTo(x - 66, y + dy); g.lineTo(x + 66, y + dy); g.stroke(); }
    g.lineWidth = 4; g.strokeStyle = '#2a1a0c';
    if (!offen) { g.fillStyle = '#946437'; g.beginPath(); g.roundRect(x - 72, y - 76, 144, 22, 4); g.fill(); g.stroke(); g.fillStyle = '#d9c08a'; g.fillRect(x - 6, y - 78, 12, 78); }
  } else { // Zwergentruhe mit Goldbeschlägen – offen voller Edelsteine
    g.fillStyle = '#5a3a26'; g.beginPath(); g.roundRect(x - 55, y - 60, 110, 60, 6); g.fill(); g.stroke();
    if (offen) { g.fillStyle = '#6a4a30'; g.beginPath(); g.roundRect(x - 55, y - 112, 110, 48, 10); g.fill(); g.stroke(); kugeln(['#3fb8e0', '#e04a6a', '#5ad07a', '#f0d040', '#a060e0'], y - 64); }
    else { g.fillStyle = '#6a4a30'; g.beginPath(); g.roundRect(x - 57, y - 92, 114, 40, [18, 18, 4, 4]); g.fill(); g.stroke(); }
    g.fillStyle = '#e2b23c';
    for (const dx of [-38, 30]) g.fillRect(x + dx, offen ? y - 60 : y - 92, 9, offen ? 60 : 92);
    if (!offen) { g.beginPath(); g.roundRect(x - 11, y - 62, 22, 22, 4); g.fill(); g.strokeStyle = '#6b4a10'; g.lineWidth = 3; g.stroke(); }
  }
}

// Platzhalter für die Stationen, bis runen-stationen.png da ist
function maleStation(g, x, y, figur) {
  const im = bildLaden(runenBild(figur));
  if (im) { // Feld 443 × 443, Boden bei etwa 93 %
    const b = 250, h = (b * im.height) / im.width;
    g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x + 6, y + 6, 100, 26, 0, 0, Math.PI * 2); g.fill();
    g.drawImage(im, x - b / 2, y - h * 0.93, b, h);
    return;
  }
  g.save();
  g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(x + 6, y + 8, 80, 26, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#2a1a0c'; g.lineWidth = 5;
  if (figur === 'truhe') {
    g.fillStyle = '#8a5a2b'; g.fillRect(x - 70, y - 70, 140, 74); g.strokeRect(x - 70, y - 70, 140, 74);
    g.fillStyle = '#6e4420'; g.beginPath(); g.moveTo(x - 74, y - 70); g.lineTo(x - 60, y - 118); g.lineTo(x + 60, y - 118); g.lineTo(x + 74, y - 70); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#ffd77a'; g.fillRect(x - 62, y - 74, 124, 8);
    g.fillStyle = '#c9a24e'; for (const dx of [-48, 40]) g.fillRect(x + dx, y - 70, 10, 74);
  } else if (figur === 'schmiede') {
    const gl = g.createRadialGradient(x + 40, y - 40, 4, x + 40, y - 40, 90); gl.addColorStop(0, 'rgba(255,160,60,.8)'); gl.addColorStop(1, 'rgba(255,120,30,0)');
    g.fillStyle = gl; g.fillRect(x - 60, y - 140, 200, 200);
    g.fillStyle = '#5a524a'; g.fillRect(x + 10, y - 90, 70, 90); g.strokeRect(x + 10, y - 90, 70, 90);
    g.fillStyle = '#ff9a3c'; g.fillRect(x + 24, y - 50, 42, 30);
    g.fillStyle = '#3c3a3a'; g.beginPath(); g.moveTo(x - 80, y - 46); g.lineTo(x, y - 46); g.lineTo(x - 14, y - 26); g.lineTo(x - 50, y - 26); g.lineTo(x - 50, y); g.lineTo(x - 70, y); g.lineTo(x - 70, y - 30); g.closePath(); g.fill(); g.stroke();
  } else if (figur === 'farben') {
    g.fillStyle = '#8a5a34'; g.fillRect(x - 80, y - 50, 160, 54); g.strokeRect(x - 80, y - 50, 160, 54);
    ['#c0392b', '#2e86c1', '#f1c40f', '#27ae60'].forEach((f, i) => { g.fillStyle = f; g.beginPath(); g.arc(x - 54 + i * 36, y - 58, 15, 0, Math.PI * 2); g.fill(); g.stroke(); });
    for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#7d3cb0' : '#e67e22'; g.fillRect(x - 80 + i * 27, y - 130, 27, 44); }
    g.strokeRect(x - 80, y - 130, 160, 44);
  } else if (figur === 'siegel') {
    g.fillStyle = '#8f8a80'; g.fillRect(x - 40, y - 80, 80, 84); g.strokeRect(x - 40, y - 80, 80, 84);
    g.fillStyle = '#e8b23a'; g.beginPath(); g.arc(x, y - 96, 26, 0, Math.PI * 2); g.fill(); g.stroke();
  } else {
    g.fillStyle = '#7a4a26'; g.fillRect(x - 8, y - 140, 16, 144); g.strokeRect(x - 8, y - 140, 16, 144);
    for (const [dy, r] of [[-130, 1], [-96, -1], [-62, 1]]) { g.beginPath(); g.moveTo(x, dy + y); g.lineTo(x + 70 * r, dy + y); g.lineTo(x + 86 * r, dy + y + 13); g.lineTo(x + 70 * r, dy + y + 26); g.lineTo(x, dy + y + 26); g.closePath(); g.fillStyle = '#a8743f'; g.fill(); g.stroke(); }
  }
  g.restore();
}

// bruecke: false → die Brücke ist ganz (Lehrkraft hat die Fälle ausgeschaltet)
// stand: zwischengespeicherter Stand (G.run.runenStand), hauptmenue(): verlässt das Spiel über „Anhalten“
// fertig(lohn) – nach dem Abschlussfenster. opts: { ort, stufe, probe: true → kein Gold, nichts speichern (Lehrkraft) }
export function starteRunen(fertig, { ort = 'kleinwurzel', stufe = 1, probe = false, bruecke: mitBruecke = true, stand = null, hauptmenue = null, rucksack = null } = {}) {
  // die gemalte Karte in Kacheln (assets/zuordnung.json → ui.welt); fehlt sie, zeichnet die Welt den Platzhalter
  const kw = G.BILDER.ui?.welt?.[ort];
  const karte = { ...KARTEN[ort], bild: null, kacheln: kw ? { ...kw, pfad: 'assets/' + kw.pfad } : null };
  let bruecke = null, schwert = null; // die Aufgabe des Ortes
  // Liegen alle Teile des Baukastens vor, setzt das Spiel die Karte daraus zusammen
  const teile = G.BILDER.ui?.['bau-' + ort];
  if (baukastenVollstaendig(ort, teile)) {
    karte.hindernisse = baukastenHindernisse(karte.hindernisse);
    bruecke = mitBruecke ? brueckeVon(karte) : null;
    if (bruecke) {
      const kaputt = { ...bruecke.deko, kaputt: true };
      karte.deko = karte.deko.map((d) => (d === bruecke.deko ? kaputt : d));
      karte.gegner = karte.gegner.filter((q) => !runduebers(q.pfad, bruecke)); // sonst liefe ein Ork über das Wasser
      Object.assign(bruecke, { deko: kaputt, planken: waehlePlanken(Math.random, einstellungen().klassenstufe), fertig: 0, fehler: 0, hilfeFrei: false, gold: 0, gefragt: false }, stand?.bruecke);
      if (bruecke.fertig < PLANKEN) karte.hindernisse.push(bruecke.luecke); else kaputt.kaputt = false;
    }
    schwert = mitBruecke ? schwertVon(karte, Math.random, einstellungen().klassenstufe) : null;
    if (schwert && stand?.schwert) {
      const { teile: alteTeile, ...rest } = stand.schwert;
      Object.assign(schwert, rest);
      schwert.teile.forEach((t, i) => Object.assign(t, alteTeile[i]));
    }
    // App mitten im Minispiel geschlossen und neu geöffnet: Das Schwert gibt es nur einmal pro Lauf
    if (schwert && !probe && G.run?.reiterschwert) schwert.fertig = true;
    if (schwert) karte.hindernisse = [...karte.hindernisse, ...SCHWERT_HINDERNISSE];
    karte.baukasten = erstelleBaukasten(karte, Object.fromEntries(Object.entries(teile).map(([id, p]) => [id, 'assets/' + p])));
  }
  weltOrt = ort;
  const h = hero();
  const held = { bogen: h && posenBild('laufen/' + h.id), bild: h && figurBild(h.id), hoehe: 150, filter: h && skinGlanz(h.id) }; // Skin aus dem Runenbeutel
  // Das gewählte Begleiter-Tier kommt mit (beim Ausprobieren durch die Lehrkraft der Igel)
  const tierId = G.run?.begleiter || (probe ? 'igel' : null), tierBogen = tierId && posenBild('laufen/tier-' + tierId);
  const kann = (id) => tierId === id; // was das Tier im Minispiel kann (Texte: begleiter.json, Feld „minispiel“)
  let eulenTipps = stand?.eulenTipps ?? (kann('eule') ? 2 : 0), igelBereit = stand?.igelBereit ?? kann('igel');
  const tier = tierBogen ? { id: tierId, bogen: tierBogen, filter: skinGlanz(tierId) } : null;

  const arten = stationenFuer(stufe);
  const stationen = arten.map((key, i) => ({ key, x: karte.stellen[i][0], y: karte.stellen[i][1], ...STATIONEN[key], wackel: 0 }));
  const woerter = stand ? [] : runenWoerter(stufe, G.WORTSCHATZ ? { ...G.WORTSCHATZ } : null, Math.random, RUNEN_ANZAHL);
  const steine = stand?.steine || mische(karte.runen).slice(0, woerter.length).map(([x, y], i) => ({ x, y, ox: x, oy: y, rune: woerter[i], zustand: 'liegt', fehler: 0 }));
  const truhen = stand?.truhen || (karte.schaetze || []).map(([x, y]) => ({ x, y, offen: false }));
  // Geheime Truhe: steht nicht auf der kleinen Karte. Wer sie findet und das Rätselschloss löst, bekommt ein Rucksack-Design
  const design = karte.geheim && verstecktesDesign(G.PROFIL, G.ACH, ort);
  const geheim = design ? { x: karte.geheim[0], y: karte.geheim[1], offen: false, gesehen: false, gefragt: false } : null;
  // Fundorte, an denen kein Stein liegt: Dort gräbt der Fuchs einen Schatz aus, und der Rabe entdeckt Münzen
  const freiePlaetze = mische(karte.runen).filter(([x, y]) => !steine.some((s) => s.ox === x && s.oy === y));
  if (!stand && kann('fuchs') && freiePlaetze.length) { const [x, y] = freiePlaetze.pop(); truhen.push({ x, y, offen: false, fuchs: true }); }
  const muenzen = stand?.muenzen || (kann('rabe') ? freiePlaetze.slice(0, 5).map(([x, y]) => ({ x, y, da: true })) : []);
  const fund = fundstueckVon(ort), brueckeOffen = () => !!bruecke && bruecke.fertig < PLANKEN, schwertOffen = () => !!schwert && !schwert.fertig;
  const aufgabeOffen = () => brueckeOffen() || schwertOffen();
  const schwertTeile = () => schwert.teile.filter((t) => t.da).length;
  const bauBild = (id) => (teile?.[id] ? 'assets/' + teile[id] : uiBild('begegnung', id));
  const runenFertig = () => steine.every((x) => x.zustand === 'fertig');
  const goldJetzt = () => runenLohn(ersterVersuch, orksBesiegt) + (bruecke?.gold || 0) + (schwert?.gold || 0) + muenzen.filter((m) => !m.da).length;
  let getragen = steine[stand?.getragen] || null, ersterVersuch = stand?.ersterVersuch || 0, orksBesiegt = stand?.orksBesiegt || 0, zeit = 0, vorbei = false, sperre = 0;

  const el = document.createElement('div');
  el.id = 'runenspiel';
  el.className = 'runenspiel';
  el.innerHTML = `
    <div class="rs-oben">
      <div class="rs-titel">${sym('stern')} <span class="rs-titel-text"><span class="rs-titel-lang">Die verstreuten Runen · </span>${karte.name}</span></div>
      <div class="rs-zaehler"></div>
      ${vollbildSymbolKnopf()}
      ${rucksack && !probe ? `<button class="btn rs-rucksack">${sym('truhe')} Rucksack</button>` : ''}
      <button class="btn rs-pause">Anhalten</button>
    </div>
    <div class="rs-nachricht" hidden></div>
    <div class="rs-trage" hidden></div>
    <canvas class="rs-mini"></canvas>`;
  document.body.appendChild(el);
  const $q = (s) => el.querySelector(s);

  let nachrichtTimer = 0;
  function nachricht(html, art = '', ms = 5200) {
    const n = $q('.rs-nachricht');
    n.innerHTML = html;
    n.className = 'rs-nachricht ' + art;
    n.hidden = false;
    clearTimeout(nachrichtTimer);
    if (ms) nachrichtTimer = setTimeout(() => { n.hidden = true; }, ms);
  }
  // Alles, was sich ändert, steht im Lauf: Nach „Zum Hauptmenü“ oder geschlossener App geht es genau hier weiter
  function merke() {
    if (probe || vorbei || !G.run) return;
    const { planken, fertig: ganz, fehler, hilfeFrei, gold } = bruecke || {};
    G.run.runenStand = {
      tag: G.run.day, ort, stufe, steine, getragen: steine.indexOf(getragen), truhen, muenzen, ersterVersuch, orksBesiegt, eulenTipps, igelBereit,
      held: { x: Math.round(welt.held.x), y: Math.round(welt.held.y) }, gegnerWeg: welt.gegner.map((q) => !!q.weg),
      bruecke: bruecke && { planken, fertig: ganz, fehler, hilfeFrei, gold },
      schwert: schwert && { fertig: schwert.fertig, gold: schwert.gold, teile: schwert.teile.map((t) => ({ aufgaben: t.aufgaben, runde: t.runde, fehler: t.fehler, hilfeFrei: t.hilfeFrei, da: t.da })) },
    };
    save();
  }
  const beimVerlassen = () => { if (document.hidden) merke(); };
  document.addEventListener('visibilitychange', beimVerlassen);
  window.addEventListener('pagehide', merke);
  function abbauen() {
    vorbei = true;
    nutzeBuehne(null);
    document.removeEventListener('visibilitychange', beimVerlassen);
    window.removeEventListener('pagehide', merke);
    clearTimeout(nachrichtTimer);
    welt.zerstoere();
    el.remove();
  }

  function zaehler() {
    merke();
    const fertigZahl = steine.filter((s) => s.zustand === 'fertig').length;
    $q('.rs-zaehler').innerHTML = `Runen: <b>${fertigZahl} von ${steine.length}</b>${bruecke ? ` · Brücke: <b>${bruecke.fertig} von ${PLANKEN}</b>` : ''}${schwert ? ` · Schwert: <b>${schwert.fertig ? 'fertig' : `${schwertTeile()} von 3`}</b>` : ''} · ${sym('gold')} ${goldJetzt()}`;
    const t = $q('.rs-trage');
    if (getragen) {
      t.hidden = false;
      t.innerHTML = getragen.rune.satz ? `Du trägst: „<b>${getragen.rune.wort}</b>“<span>${getragen.rune.satz.replace(getragen.rune.wort, `<u>${getragen.rune.wort}</u>`)}</span>` : `Du trägst: „<b>${getragen.rune.wort}</b>“`;
      if (eulenTipps || getragen.tipp) {
        t.insertAdjacentHTML('beforeend', getragen.tipp ? `<span class="rs-eule">Die Eule sagt: ${getragen.tipp}</span>` : `<button class="btn small rs-eule-frage">Eule fragen (noch ${eulenTipps})</button>`);
        const b = t.querySelector('.rs-eule-frage');
        if (b) b.onclick = () => { eulenTipps--; getragen.tipp = eulenTipp(getragen.rune); zaehler(); };
      }
    } else t.hidden = true;
  }

  const gegner = karte.gegner.map((q) => {
    const o = ORKS[ort](q);
    return { ...q, foeId: o.id, tempo: q.tempo || o.tempo, hoehe: o.hoehe || 140, schattenBreite: o.schattenBreite, bogen: bogenVon(o.bogen), bild: `assets/gegner/${o.id}.webp`, schautNativLinks: true, sicht: 260 };
  });

  const welt = erstelleWelt({
    karte, held, gegner, tier, tempo: kann('pony') ? 400 : 330,
    objekte: () => [
      ...(kann('falke') ? [{ y: -1e6, male: maleOrkWege }] : []),
      ...muenzen.filter((m) => m.da).map((m) => ({ y: m.y, male: (g) => maleMuenze(g, m.x, m.y, zeit) })),
      ...(schwert ? schwertObjekte() : []),
      ...stationen.map((s) => ({ y: s.y, male: (g) => {
        const w = s.wackel > 0 ? Math.sin(s.wackel * 40) * 6 : 0;
        maleStation(g, s.x + w, s.y, s.figur);
      } })),
      ...(brueckeOffen() && teile.mueller ? [{ y: bruecke.y - 70, male: (g) => { const im = bildLaden('assets/' + teile.mueller); if (im) { const hh = 130, b = (hh * im.width) / im.height; g.drawImage(im, bruecke.x - 200 - b / 2, bruecke.y - 70 - hh, b, hh); } } }] : []),
      ...truhen.map((t) => ({ y: t.y, male: (g) => maleSchatz(g, karte.schatz || 'truhe', t.x, t.y, t.offen, zeit) })),
      ...(geheim ? [{ y: geheim.y, male: (g) => maleGeheim(g, geheim.x, geheim.y, geheim.offen, zeit) }] : []),
      ...steine.filter((s) => s.zustand === 'liegt').map((s) => ({ y: s.y, male: (g) => maleStein(g, s.x, s.y, zeit, false) })),
    ],
    ueberHeld: (g, P) => {
      if (!getragen) return;
      const y = P.y - 185 - Math.abs(Math.sin(zeit * 4)) * 4;
      maleStein(g, P.x, y + 20, zeit, true);
    },
    ueberAllem: (g, { kamera, sichtB, sichtH }) => {
      if (karte.dunkel) { // Mine: nur um die Figur, an Fackeln und Feuern ist es hell
        const P = welt.held;
        const gl = g.createRadialGradient(P.x, P.y - 60, 120, P.x, P.y - 60, 620);
        gl.addColorStop(0, 'rgba(10,6,4,0)'); gl.addColorStop(1, 'rgba(10,6,4,.62)');
        g.fillStyle = gl; g.fillRect(kamera.x - sichtB, kamera.y - sichtH, sichtB * 2, sichtH * 2);
        karte.baukasten?.lichter(g, { x0: kamera.x - sichtB / 2, x1: kamera.x + sichtB / 2, y0: kamera.y - sichtH / 2, y1: kamera.y + sichtH / 2 }, zeit);
      }
      // Schilder liegen über Bäumen und Häusern: Die Wörter müssen immer lesbar sein
      const blau = { hell: '#eaf6ff', rand: '#4a7fa8' };
      for (const s of stationen) schild(g, s.x, s.y - 215, [[s.art, 34, s.key.length === 1 ? '#7a2e1e' : '#3a2410'], [s.frage, 24, '#6b4423']]);
      for (const s of steine) if (s.zustand === 'liegt') schild(g, s.x, s.y - 62, [[s.rune.wort, 30]], blau);
      if (brueckeOffen()) schild(g, bruecke.x, bruecke.y - 105, [['Kaputte Brücke', 30, '#7a2e1e'], ['Hilf dem Müller!', 24, '#6b4423']], { hell: '#ffe9b0', rand: '#b8432f' });
      if (schwertOffen()) {
        for (const t of schwert.teile) if (!t.da) schild(g, t.x + (t.figur ? t.figur.dx / 2 : 0), t.y - 160, [[`${t.name} des Schwertes`, 30, '#7a2e1e'], [t.schild, 24, '#6b4423']], { hell: '#ffe9b0', rand: '#b8432f' });
        schild(g, SCHMIED.x, SCHMIED.y - 250, [['Der Schmied', 30, '#7a2e1e'], [schwertTeile() === 3 ? 'Lass das Schwert schmieden!' : 'Bring mir die drei Schwertteile!', 24, '#6b4423']], { hell: '#ffe9b0', rand: '#b8432f' });
      }
      if (kann('fuchs') && welt.tier) witterung(g);
      if (getragen) schild(g, welt.held.x, welt.held.y - 225 - Math.abs(Math.sin(zeit * 4)) * 4, [[getragen.rune.wort, 32]], blau);
      mini(kamera, sichtB, sichtH);
    },
    beiSchritt: (P, dt) => {
      zeit += dt;
      if (sperre > 0) sperre -= dt;
      for (const s of stationen) if (s.wackel > 0) s.wackel -= dt;
      for (const t of truhen) if (t.gefragt && Math.hypot(t.x - P.x, t.y - P.y) > 160) t.gefragt = false; // erst weggehen, dann fragt sie wieder
      const truhe = truhen.find((t) => !t.offen && !t.gefragt && Math.hypot(t.x - P.x, t.y - P.y) < 90);
      if (truhe) oeffne(truhe);
      if (geheim && !geheim.offen && beimGeheimnis(P)) return;
      if (brueckeOffen()) {
        const d = Math.hypot(bruecke.x - P.x, bruecke.y - P.y);
        if (d > 260) bruecke.gefragt = false;
        else if (d < 150 && !bruecke.gefragt) { repariere(); return; }
      }
      const muenze = muenzen.find((m) => m.da && Math.hypot(m.x - P.x, m.y - P.y) < 70);
      if (muenze) { muenze.da = false; nachricht(`${sym('gold')} Der Rabe hat eine Goldmünze entdeckt! Gold +1`, 'gut', 2400); zaehler(); }
      if (schwertOffen() && beimSchwert(P)) return;
      if (!getragen) {
        const s = steine.find((x) => x.zustand === 'liegt' && Math.hypot(x.x - P.x, x.y - P.y) < 70);
        if (s) {
          getragen = s; s.zustand = 'getragen';
          nachricht(stufe !== 3 && s.rune.satz ? `Wohin gehört „<b>${s.rune.wort}</b>“? Lies auch den ganzen Satz.` : s.rune.satz ? `Bring „<b>${s.rune.wort}</b>“ zum passenden Fall. Frag im Satz danach.` : `Wohin gehört „<b>${s.rune.wort}</b>“? Bring den Stein zur passenden Station.`, '', 3800);
          zaehler();
        }
      } else if (sperre <= 0) {
        const st = stationen.find((x) => Math.hypot(x.x - P.x, x.y - P.y) < 115);
        if (st) abgeben(st);
      }
    },
    beiTreffen: (q) => kampf(q),
  });
  el.prepend(welt.el);

  // Schatz: ein Gegenstand wie aus dem Laden, nur etwas besser – er kommt gleich in den Rucksack (oder ins Lager)
  // und hilft schon im nächsten Kampf gegen einen Ork
  function oeffne(t) {
    t.offen = true;
    const pool = G.run && G.ITEMS ? shopPool(G.run, G.ITEMS, G.REGIONS).filter((d) => d.art !== 'tasche') : [];
    const def = t.fund ? G.DEFS[t.fund] : pool.length ? randomShopItem(pool, rarityWeights((G.run.day || 1) + 2), Math.random) : null;
    const p = def && addItem(G.run, G.DEFS, def.id);
    if (!p && def && rucksack && !probe) { // alles voll: Der Fund bleibt in der Truhe, bis Platz ist
      Object.assign(t, { offen: false, fund: def.id, gefragt: true });
      merke();
      welt.pause();
      modal(`<div class="big-emoji">${sym('truhe', 'gross')}</div><h2>Kein Platz mehr</h2>
        <p>In der Truhe liegt ${nameAkk(def)}. Dein Rucksack und dein Lager sind aber voll.</p>
        <p>Öffne deinen Rucksack und verkaufe etwas. Dann kommt der Fund hinein.</p>
        <div class="row"><button class="btn primary big" data-act="packen">Rucksack öffnen</button><button class="btn big" data-act="lassen">Liegen lassen</button></div>`, {
        packen: () => zumRucksack(() => oeffne(t)),
        lassen: () => { nachricht('Die Truhe bleibt zu. Komm wieder, wenn du Platz hast.', '', 3500); welt.weiter(); },
      });
      return;
    }
    if (!p) { nachricht('Hier ist nichts mehr drin – oder dein Rucksack und dein Lager sind schon voll.', '', 3500); return; }
    delete t.fund;
    merke();
    const ding = ['verb', 'siegel', 'rune'].includes(def.art) ? nameAkk(def) : fullName(def); // Schriftrolle, Siegel, Rune: gleiche Form
    const wo = p.area === 'bag' ? 'in deinen Rucksack' : 'in dein Lager';
    nachricht(`${sym('truhe')} ${(SCHAETZE[karte.schatz] || SCHAETZE.truhe).text(ding)} Das kommt sofort ${wo} – damit bist du stärker gegen die Orks.`, 'gut', 5600);
  }

  // Geheime Truhe: in der Nähe ein Hinweis, direkt davor das Rätselschloss (eine Aufgabe wie im Laden)
  function beimGeheimnis(P) {
    const d = Math.hypot(geheim.x - P.x, geheim.y - P.y);
    if (d > 260) geheim.gefragt = false;
    if (d < 620 && !geheim.gesehen) { geheim.gesehen = true; nachricht('Hier in der Nähe glitzert etwas. Was mag das sein?', 'gut', 4200); }
    if (d > 105 || geheim.gefragt) return false;
    geheim.gefragt = true;
    raetselschloss();
    return true;
  }
  async function raetselschloss() {
    welt.pause();
    $q('.rs-nachricht').hidden = true;
    const r = await frageImSpiel({ kandidaten: freieThemen(), kopf: 'Geheime Truhe mit Rätselschloss', nein: 'Später' });
    if (vorbei) return;
    if (r?.richtig) {
      geheim.offen = true;
      if (!probe && !G.PROFIL.designs.includes(design.id)) { G.PROFIL.designs.push(design.id); saveProfil(); }
      merke();
      modal(`<h2>Neuer Rucksack gefunden!</h2><div class="sam-design feier-design" data-design-vorschau="${design.id}"></div>
        <p><b>${design.name}</b><br>${design.text}</p><button class="btn primary big" data-act="an">Gleich tragen</button> <button class="btn big" data-act="weiter">Später</button>`, {
        an: () => { if (!probe) { G.PROFIL.design = design.id; saveProfil(); wendeDesignAn(); } welt.weiter(); },
        weiter: () => welt.weiter(),
      });
      return;
    }
    welt.weiter();
    nachricht('Das Schloss bleibt zu. Geh ein Stück weg und komm wieder, dann kannst du es noch einmal versuchen.', '', 4600);
  }

  function abgeben(st) {
    const s = getragen;
    getragen = null;
    if (s.rune.ziel === st.key) {
      s.zustand = 'fertig';
      if (!s.fehler) ersterVersuch++;
      beutelRune(true, !s.fehler);
      nachricht(`Richtig! „<b>${s.rune.wort}</b>“ ist ${STATIONEN[s.rune.ziel].eins}.${s.fehler ? '' : ` ${sym('gold')} +1`}`, 'gut', 2600);
      zaehler();
      if (runenFertig()) {
        if (!aufgabeOffen()) setTimeout(() => ende(true), 900);
        else if (schwert) nachricht(schwertTeile() === 3 ? 'Alle Runen sind zurück! Bring jetzt die drei Schwertteile zum Schmied.' : `Alle Runen sind zurück! Jetzt ${3 - schwertTeile() === 1 ? 'fehlt noch ein Schwertteil' : `fehlen noch ${3 - schwertTeile()} Schwertteile`}. Auf der kleinen Karte zeigt dir ein rotes Ausrufezeichen den Weg.`, 'gut', 0);
        else nachricht(`Alle Runen sind zurück! Jetzt wartet noch der Müller an der kaputten Brücke. Hilf ihm, dann bekommst du ${fund.artikel === 'der' ? 'den' : fund.artikel} <b>${fund.name}</b>.`, 'gut', 0);
      }
    } else {
      s.fehler++;
      beutelRune(false, false);
      s.zustand = 'liegt'; s.x = s.ox; s.y = s.oy; // der Stein fliegt an seinen Fundort zurück
      st.wackel = 0.5;
      sperre = 1;
      nachricht(`${falschText(s.rune, st.key)}<br><small>Der Stein ist an seinen Fundort zurückgeflogen.</small>`, 'falsch', 7000);
      zaehler();
    }
  }

  // ---------- Der Runenbeutel (js/runenbeutel.js) ----------
  // Jede Rune, die gleich an der richtigen Station landet, lässt eine Rune an der Schnur leuchten, wie im Kampf.
  // Wer die Aufgabe des Ortes schafft (Brücke, Schwert, in der Mine alle Runen), findet einen ganzen Beutel.
  // Geöffnet wird er nach dem Minispiel (js/main.js).
  let beutelFunde = 0;
  function beutelRune(richtig, erster) {
    if (probe || !G.run) return;
    if (zaehleBeutel(G.run, richtig, erster)) setTimeout(() => { if (!vorbei) nachricht('Fünf Runen leuchten! Der Knoten am Runenbeutel ist aufgegangen. Du öffnest ihn nach der Suche.', 'gut', 5000); }, 2700);
  }
  function findeBeutel() {
    if (probe || !G.run) return '';
    schenkeBeutel(G.run);
    beutelFunde++;
    save();
    return ' Dabei findest du einen <b>Runenbeutel</b>! Du öffnest ihn nach der Suche.';
  }

  // Die kaputte Brücke: Kasus, Numerus und Genus bestimmen (js/bruecke.js)
  function repariere() {
    bruecke.gefragt = true; // erst wieder fragen, wenn man weggegangen ist
    welt.pause();
    $q('.rs-nachricht').hidden = true;
    zeigeBruecke(el, bruecke, {
      bild: teile.mueller ? 'assets/' + teile.mueller : null,
      planke: teile.planke ? 'assets/' + teile.planke : null,
      gold: () => { bruecke.gold++; },
      klasse: einstellungen().klassenstufe, rune: () => beutelRune(true, true),
      zurueck: () => {
        zaehler();
        if (!brueckeOffen()) {
          bruecke.deko.kaputt = false;
          karte.baukasten.neuMalen();
          welt.oeffneWeg(bruecke.luecke);
          const funde = findeBeutel() && ' Zum Dank schenkt dir der Müller einen <b>Runenbeutel</b>. Du öffnest ihn nach der Suche.';
          if (runenFertig()) { ende(true); return; }
          nachricht(`Die Brücke ist wieder ganz!${funde} Bring noch alle Runen zurück, dann bekommst du den <b>${fund.name}</b>.`, 'gut', 7000);
        }
        welt.schutz(2);
        welt.weiter();
      },
    });
  }

  // ---------- Das zerbrochene Schwert (js/schwert.js) ----------
  function maleBild(g, id, x, y, hoehe, schatten = true) {
    const im = bildLaden(bauBild(id));
    if (!im) return;
    const b = (hoehe * im.width) / im.height;
    if (schatten) { g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(x, y, b * 0.4, hoehe * 0.07, 0, 0, Math.PI * 2); g.fill(); }
    g.drawImage(im, x - b / 2, y - hoehe, b, hoehe);
  }
  function schwertObjekte() {
    const aus = [
      { y: SCHMIED.y, male: (g) => maleBild(g, 'schmiede', SCHMIED.x, SCHMIED.y, 250) },
      { y: SCHMIED.y + 15, male: (g) => maleBild(g, 'schmied', SCHMIED.x + SCHMIED.figur, SCHMIED.y + 15, 150) },
    ];
    for (const t of schwert.teile) {
      if (t.figur) aus.push({ y: t.y, male: (g) => maleBild(g, t.figur.bild, t.x + t.figur.dx, t.y, t.figur.hoehe) });
      if (!t.da) aus.push({ y: t.y, male: (g) => { // schwebt und leuchtet
        const p = 0.5 + Math.sin(zeit * 2.5 + t.x) * 0.5, gl = g.createRadialGradient(t.x, t.y - 60, 6, t.x, t.y - 60, 95);
        gl.addColorStop(0, `rgba(255,225,120,${0.5 + p * 0.3})`); gl.addColorStop(1, 'rgba(255,225,120,0)');
        g.fillStyle = gl; g.fillRect(t.x - 100, t.y - 160, 200, 200);
        g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(t.x, t.y, 30, 8, 0, 0, Math.PI * 2); g.fill();
        maleBild(g, t.id, t.x, t.y - 18 - p * 8, 84, false);
      } });
    }
    return aus;
  }
  // Steht die Figur an einem Schwertteil oder beim Schmied? Dann geht das Fenster auf (erst wieder, wenn man weggegangen ist)
  function beimSchwert(P) {
    for (const t of schwert.teile) {
      const d = Math.hypot(t.x - P.x, t.y - P.y);
      if (d > 230) t.gefragt = false;
      else if (d < 95 && !t.gefragt && !t.da) { schwertaufgabe(t); return true; }
    }
    const d = Math.hypot(SCHMIED.x - P.x, SCHMIED.y + 40 - P.y);
    if (d > 300) schwert.gefragt = false;
    else if (d < 140 && !schwert.gefragt) {
      schwert.gefragt = true;
      const n = schwertTeile();
      if (n === 3) { schmieden(); return true; }
      nachricht(`Der Schmied sagt: „Das Schwert der Reiter ist zerbrochen! Klinge, Parierstange und Griff liegen irgendwo in Hrossmark.${n ? ` ${n === 1 ? 'Ein Teil hast' : 'Zwei Teile hast'} du schon.` : ''}“`, '', 6500);
    }
    return false;
  }
  function schwertaufgabe(t) {
    t.gefragt = true;
    welt.pause();
    $q('.rs-nachricht').hidden = true;
    zeigeSchwertaufgabe(el, t, {
      bild: t.figur ? bauBild(t.figur.bild) : null, teilBild: bauBild(t.id),
      gold: () => { schwert.gold++; },
      klasse: einstellungen().klassenstufe, rune: () => beutelRune(true, true),
      zurueck: () => {
        zaehler();
        if (t.da) nachricht(schwertTeile() === 3 ? 'Du hast alle drei Teile! Lauf jetzt zum Schmied hinter dem Palisadenzaun.' : `Du hast ${schwertTeile()} von 3 Schwertteilen. Die anderen findest du auf der kleinen Karte.`, 'gut', 6000);
        welt.schutz(2);
        welt.weiter();
      },
    });
  }
  function schmieden() {
    welt.pause();
    $q('.rs-nachricht').hidden = true;
    const p = G.run && addItem(G.run, G.DEFS, fund.id);
    if (!p) schwert.gold += fund.preis; // kein Platz mehr: sein Wert in Gold
    if (G.run) G.run.reiterschwert = true;
    const funde = findeBeutel();
    if (p && !probe) save();
    schwert.fertig = true;
    zaehler();
    zeigeSchmieden(el, {
      schmied: bauBild('schmied'), teile: schwert.teile.map((t) => bauBild(t.id)), schwert: 'assets/' + fund.bild,
      text: p ? `„Nimm es, du hast es verdient!“, sagt der Schmied. Das <b>Reiterschwert</b> gibt es nur in Hrossmark. Es liegt jetzt ${p.area === 'bag' ? 'in deinem Rucksack' : 'in deinem Lager'}.` : `Dein Rucksack und dein Lager sind voll. Der Schmied behält das Schwert und gibt dir dafür ${fund.preis} Gold.`,
      zurueck: () => {
        if (runenFertig()) { ende(); return; }
        if (funde) nachricht(`Der Schmied gibt dir noch etwas:${funde.replace(' Dabei findest du', '')}`, 'gut', 6000);
        welt.schutz(2); welt.weiter();
      },
    });
  }

  // ---------- Was die Begleiter können ----------
  // Die Eule verrät die Frage, mit der man die Station findet
  function eulenTipp(r) {
    if (typeof stufe === 'string') return `Es gehört zu einer von diesen Stationen: ${mische([r.ziel, mische(arten.filter((x) => x !== r.ziel))[0]]).map((x) => `„${STATIONEN[x].art}“`).join(' oder ')}.`;
    return r.satz ? `Such im Satz die Antwort auf eine dieser Fragen: ${mische([r.ziel, mische(['N', 'G', 'D', 'A'].filter((x) => x !== r.ziel))[0]]).map((x) => `„${STATIONEN[x].frage}“`).join(' oder ')}` : r.hilfe;
  }
  // Der Falke hat die Runden der Orks gesehen: gestrichelte Linien auf dem Boden und auf der kleinen Karte
  function wegLinie(c, pfad, f) { c.beginPath(); pfad.forEach(([x, y], i) => (i ? c.lineTo(x * f, y * f) : c.moveTo(x * f, y * f))); c.closePath(); c.stroke(); }
  function maleOrkWege(g) {
    g.save();
    g.strokeStyle = 'rgba(196,48,32,.6)'; g.lineWidth = 9; g.lineCap = 'round'; g.setLineDash([4, 30]); g.lineDashOffset = -zeit * 40;
    for (const q of welt.gegner) if (!q.weg) wegLinie(g, q.pfad, 1);
    g.restore();
  }
  function maleMuenze(g, x, y, t) {
    const b = 22 * Math.abs(Math.cos(t * 2.2 + x)) + 5;
    g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x, y, 18, 6, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f4c542'; g.strokeStyle = '#8a5a10'; g.lineWidth = 4;
    g.beginPath(); g.ellipse(x, y - 34, b, 26, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,245,200,.9)'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y - 34, b * 0.6, 16, 0, 0, Math.PI * 2); g.stroke();
  }
  // Der Fuchs wittert den nächsten Schatz: goldene Pfotenspuren zeigen die Richtung
  function witterung(g) {
    const T = welt.tier, z = truhen.filter((t) => !t.offen).map((t) => ({ t, d: Math.hypot(t.x - T.x, t.y - T.y) })).sort((a, b) => a.d - b.d)[0];
    if (!z || z.d < 130) return;
    const w = Math.atan2(z.t.y - T.y, z.t.x - T.x);
    for (let i = 0; i < 3; i++) {
      g.save();
      g.translate(T.x + Math.cos(w) * (90 + i * 52), T.y - 12 + Math.sin(w) * (90 + i * 52)); g.rotate(w + Math.PI / 2); g.translate(i % 2 ? 10 : -10, 0); g.scale(1.6, 1.6);
      g.globalAlpha = 0.65 + 0.35 * Math.max(0, Math.sin(zeit * 4 - i * 0.9));
      g.fillStyle = '#ff9d2e'; g.strokeStyle = '#4a2408'; g.lineWidth = 2.4;
      for (const [px, py, r] of [[0, 4, 8], [-10, -7, 4.2], [-3.5, -12, 4.2], [3.5, -12, 4.2], [10, -7, 4.2]]) { g.beginPath(); g.arc(px, py, r, 0, Math.PI * 2); g.fill(); g.stroke(); }
      g.restore();
    }
  }

  // ---------- Übersichtskarte ----------
  const mc = $q('.rs-mini'), mg = mc.getContext('2d');
  // Antippen: Die Figur läuft an diese Stelle der Welt
  mc.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const r = mc.getBoundingClientRect();
    welt.gehe(((e.clientX - r.left) / r.width) * karte.b, ((e.clientY - r.top) / r.height) * karte.h);
  });
  // In den unteren Ecken der Welt bleibt die Kamera stehen. Liegt dort etwas unter der kleinen Karte (oder steht die
  // Figur darunter), wechselt sie auf die andere Seite – sonst käme man nicht heran.
  function miniAusweichen(kamera, sichtB, sichtH) {
    const links = mc.classList.contains('links'), w = el.clientWidth, hh = el.clientHeight;
    if (!w || kamera.y < karte.h - sichtH / 2 - 60) return;
    if (links ? kamera.x > sichtB / 2 + 60 : kamera.x < karte.b - sichtB / 2 - 60) return;
    const breit = ((mc.offsetWidth + 40) / w) * sichtB, oben = kamera.y + sichtH / 2 - ((mc.offsetHeight + 40) / hh) * sichtH;
    const drunter = (p) => p.y > oben && (links ? p.x < kamera.x - sichtB / 2 + breit : p.x > kamera.x + sichtB / 2 - breit);
    const dinge = [welt.held, ...stationen, ...steine.filter((s) => s.zustand === 'liegt'), ...truhen.filter((t) => !t.offen), ...muenzen.filter((m) => m.da),
      ...(brueckeOffen() ? [bruecke] : []), ...(schwertOffen() ? [SCHMIED, ...schwert.teile.filter((t) => !t.da)] : [])];
    if (dinge.some(drunter)) mc.classList.toggle('links', !links);
  }
  function mini(kamera, sichtB, sichtH) {
    const b = mc.clientWidth, hh = mc.clientHeight;
    if (!b) return;
    miniAusweichen(kamera, sichtB, sichtH);
    if (mc.width !== b * 2) { mc.width = b * 2; mc.height = hh * 2; }
    const f = mc.width / karte.b;
    mg.clearRect(0, 0, mc.width, mc.height);
    mg.fillStyle = karte.dunkel ? 'rgba(40,30,24,.85)' : 'rgba(70,96,46,.85)';
    mg.fillRect(0, 0, mc.width, mc.height);
    mg.fillStyle = 'rgba(0,0,0,.35)';
    for (const [x, y, w, h2] of karte.hindernisse) mg.fillRect(x * f, y * f, w * f, h2 * f);
    mg.strokeStyle = 'rgba(255,255,255,.7)'; mg.lineWidth = 2;
    mg.strokeRect((kamera.x - sichtB / 2) * f, (kamera.y - sichtH / 2) * f, sichtB * f, sichtH * f);
    const punkt = (x, y, r, farbe) => { mg.fillStyle = farbe; mg.beginPath(); mg.arc(x * f, y * f, r, 0, Math.PI * 2); mg.fill(); };
    for (const s of stationen) { mg.fillStyle = '#ffd77a'; mg.fillRect(s.x * f - 6, s.y * f - 6, 12, 12); }
    for (const s of steine) if (s.zustand === 'liegt') punkt(s.x, s.y, 5, '#8fdcff');
    for (const t of truhen) if (!t.offen) { mg.fillStyle = '#f0b93a'; mg.save(); mg.translate(t.x * f, t.y * f); mg.rotate(Math.PI / 4); mg.fillRect(-5, -5, 10, 10); mg.restore(); }
    for (const m of muenzen) if (m.da) punkt(m.x, m.y, 5, '#ffe14d');
    if (kann('falke')) { mg.save(); mg.strokeStyle = 'rgba(255,90,70,.9)'; mg.lineWidth = 3; mg.setLineDash([5, 5]); for (const q of welt.gegner) if (!q.weg) wegLinie(mg, q.pfad, f); mg.restore(); }
    const ruf = (x, y) => { punkt(x, y, 11, '#b8432f'); mg.fillStyle = '#fff'; mg.font = 'bold 18px Andika, sans-serif'; mg.textAlign = 'center'; mg.textBaseline = 'middle'; mg.fillText('!', x * f, y * f); };
    if (brueckeOffen()) ruf(bruecke.x, bruecke.y);
    if (schwertOffen()) { for (const t of schwert.teile) if (!t.da) ruf(t.x, t.y); if (schwertTeile() === 3) ruf(SCHMIED.x, SCHMIED.y); }
    for (const q of welt.gegner) if (!q.weg) punkt(q.x, q.y, 5, '#e74c3c');
    punkt(welt.held.x, welt.held.y, 7, '#fff');
  }

  // ---------- Kurzer Kampf ----------
  function kampf(q) {
    if (igelBereit) { // der Igel rollt sich zusammen, der Ork sticht sich und läuft weg
      igelBereit = false; q.weg = true;
      welt.schutz(1.5);
      nachricht('Autsch! Dein Igel hat sich zusammengerollt, und der Ork hat sich gestochen. Er rennt davon!', 'gut', 4200);
      return;
    }
    welt.pause();
    $q('.rs-nachricht').hidden = true;
    const k = kurzerKampf(q.foeId);
    const figur = (id, bild) => (id && kampfPosen(id)) || (bild ? `<img src="${bild}" alt="">` : '');
    const box = document.createElement('div');
    box.className = 'rs-kampf rs-ork-kampf';
    box.innerHTML = `
      <div class="rs-kampf-karte">
        <h2>${k.wuetend ? `Der ${k.name} hat dich entdeckt und ist wütend!` : `Der ${k.name} stellt sich dir in den Weg!`}</h2>
        <div class="rs-kampf-buehne">
          <div class="rs-kaempfer held" data-seite="player"><div class="rs-figur">${figur(k.heldId, k.heldBild)}</div><div class="hpbar"><div class="fill"></div></div></div>
          <div class="rs-gegen">${sym('kampf')}</div>
          <div class="rs-kaempfer ork" data-seite="enemy"><div class="rs-figur">${figur(k.foeId, k.bild)}</div><div class="hpbar"><div class="fill"></div></div></div>
        </div>
        <p class="rs-kampf-text">Löse schnell eine Aufgabe: Ist sie richtig, verliert der Ork sofort Kraft.</p>
        <div class="row rs-kampf-wahl"><button class="btn primary big" data-aufgabe>Aufgabe lösen</button><button class="btn" data-los>Gleich kämpfen</button></div>
      </div>`;
    el.appendChild(box);
    nutzeBuehne(box);
    posenStart();
    const fills = box.querySelectorAll('.fill');
    const kaempfer = { player: box.querySelector('.held'), enemy: box.querySelector('.ork') };
    const text = box.querySelector('.rs-kampf-text'), wahl = box.querySelector('.rs-kampf-wahl');
    const { battle } = k;
    const balken = () => ['player', 'enemy'].forEach((s, n) => { const f = battle.sides[s]; fills[n].style.width = Math.max(0, (f.hp / f.maxHp) * 100) + '%'; });
    const zahl = (seite, inhalt, cls) => {
      if (kaempfer[seite].querySelectorAll('.rs-zahl').length > 3) return;
      const z = document.createElement('span');
      z.className = 'rs-zahl ' + cls; z.textContent = inhalt; z.style.left = 25 + Math.random() * 40 + '%';
      kaempfer[seite].append(z);
      setTimeout(() => z.remove(), 900);
    };
    balken();
    wahl.querySelector('[data-los]').onclick = () => los();
    wahl.querySelector('[data-aufgabe]').onclick = async () => {
      wahl.hidden = true;
      const kandidaten = freieThemen();
      const r = await frageImSpiel({ kandidaten, format: mische(['auswahl', 'auswahl', 'luecke'])[0], einVersuch: true, kopf: `<span class="af-wer">${k.name} · nur ein Versuch!</span>` });
      if (vorbei || !box.isConnected) return;
      if (r.richtig) {
        const f = battle.sides.enemy, anteil = k.schwaeche(), weg = Math.round(f.maxHp * anteil);
        f.hp -= weg;
        kampfKurz('enemy', VERWIRRT, 1500);
        folgeAuf('enemy', 'blitz');
        zahl('enemy', `-${weg}`, 'gross');
        balken();
        if (anteil >= 1) battle.result = 'win';
        text.innerHTML = `<b>Richtig!</b> ${anteil >= 1 ? 'Der Ork bekommt einen großen Schreck.' : 'Der Ork ist geschwächt. Jetzt kämpft dein Rucksack!'}`;
      } else text.innerHTML = 'Der Ork bleibt so stark wie vorher. Jetzt kämpft dein Rucksack!';
      setTimeout(() => los(true), G.ohneUebergang ? 300 : 1600);
    };

    let t0 = 0, raf = 0;
    const TEMPO = 3; // dreimal so schnell wie der Nachtkampf
    function los(mitText = false) {
      if (vorbei) return;
      wahl.hidden = true;
      if (!mitText) text.textContent = 'Dein Rucksack kämpft …';
      raf = requestAnimationFrame(schritt);
    }
    function zeige(ev) {
      const gegen = ev.side === 'player' ? 'enemy' : 'player';
      if (ev.type === 'trigger') {
        const def = battle.sides[ev.side].items.find((x) => x.uid === ev.uid)?.def, w = effektFuer(def);
        if (w?.ziel === 'gegner') {
          kampfSchlag(ev.side, TEMPO, def.art === 'kraft');
          folgeAuf(gegen, { treffer: 'hieb', pfeil: 'einschlag', blitz: 'blitz', feuer: 'feuer', giftwolke: 'gift', eis: 'eis' }[w.bild], TEMPO);
        } else if (w) folgeAuf(ev.side, w.bild === 'heilung' ? 'heilung' : 'schutz', TEMPO);
      } else if (ev.type === 'damage' && ev.amount > 0) {
        zahl(ev.side, `-${ev.amount}`, '');
        if (ev.kind === 'schaden') kampfTreffer(ev.side, TEMPO);
      } else if (ev.type === 'damage' && ev.blocked > 0) kampfKurz(ev.side, SCHUETZT, 450, TEMPO);
    }
    function schritt(t) {
      if (vorbei) return;
      const dt = t0 ? Math.min(0.05, (t - t0) / 1000) : 0;
      t0 = t;
      if (!battle.result) {
        for (const ev of battle.advance(dt * TEMPO)) zeige(ev);
        if (battle.time > 40 && !battle.result) battle.result = battle.sides.player.hp / battle.sides.player.maxHp >= battle.sides.enemy.hp / battle.sides.enemy.maxHp ? 'win' : 'lose';
      }
      balken();
      if (battle.result) { aus(battle.result === 'win'); return; }
      raf = requestAnimationFrame(schritt);
    }
    function aus(sieg) {
      cancelAnimationFrame(raf);
      posenStart(); // laufende Posen beenden
      kampfPose('player', sieg ? JUBELT : ERSCHOEPFT);
      kampfPose('enemy', sieg ? GETROFFEN : JUBELT);
      kaempfer[sieg ? 'enemy' : 'player'].classList.add('besiegt');
      if (sieg) {
        orksBesiegt++;
        text.innerHTML = `Gewonnen! Der ${k.name} rennt davon, der Weg ist frei.`;
      } else {
        text.innerHTML = `Der ${k.name} war stärker. Du kehrst zum Startplatz zurück${getragen ? ', und dein Stein fliegt an seinen Fundort zurück' : ''}.`;
      }
      setTimeout(() => {
        nutzeBuehne(null);
        box.remove();
        if (sieg) q.weg = true;
        else {
          if (getragen) { getragen.zustand = 'liegt'; getragen.x = getragen.ox; getragen.y = getragen.oy; getragen = null; }
          welt.setze(karte.start.x, karte.start.y);
        }
        welt.schutz(2.2);
        zaehler();
        if (!vorbei) welt.weiter();
      }, G.ohneUebergang ? 0 : 2300);
    }
  }

  // ---------- Ende ----------
  function ende() {
    if (vorbei) return;
    const alle = runenFertig();
    vorbei = true;
    nutzeBuehne(null);
    welt.pause();
    $q('.rs-nachricht').hidden = true;
    let lohn = goldJetzt();
    if (alle && ort === 'zwergenmine') findeBeutel(); // in der Mine ist die Aufgabe: alle Runen zurück
    // Fundstück des Ortes: nur wenn alles geschafft ist. Ist kein Platz mehr, gibt es seinen Wert in Gold.
    const geschafft = alle && bruecke && !brueckeOffen() && fund && G.run; // das Schwert gibt der Schmied selbst aus
    const platz = geschafft && addItem(G.run, G.DEFS, fund.id);
    if (geschafft && !platz) lohn += fund.preis;
    // Der Lohn ist sofort gespeichert, auch wenn die App auf diesem Fenster geschlossen wird
    if (G.run && !probe) { G.run.gold += lohn; G.run.runenStand = { tag: G.run.day, ort, fertig: true }; save(); }
    const fertigZahl = steine.filter((s) => s.zustand === 'fertig').length;
    const box = document.createElement('div');
    box.className = 'rs-kampf rs-ende';
    box.innerHTML = `
      <div class="rs-kampf-karte">
        <h2>${alle ? 'Alle Runen sind zurück!' : 'Für heute genug gesucht'}</h2>
        <p>Du hast <b>${fertigZahl} von ${steine.length}</b> Runen an die richtige Station gebracht, <b>${ersterVersuch}</b> davon gleich beim ersten Versuch.</p>
        ${orksBesiegt ? `<p>Du hast ${orksBesiegt === 1 ? 'einen Ork' : `${orksBesiegt} Orks`} in die Flucht geschlagen.</p>` : ''}
        ${geschafft ? `<div class="rs-fund"><img src="assets/${fund.bild}" alt=""><p>${platz ? `Die Kleinwurzler schenken dir ${fund.artikel === 'der' ? 'den' : fund.artikel} <b>${fund.name}</b>! Ihn gibt es nur in ${karte.name}. Er heilt dich im Kampf und liegt jetzt ${platz.area === 'bag' ? 'in deinem Rucksack' : 'in deinem Lager'}.` : `Dein Rucksack und dein Lager sind voll. Statt des Geschenks bekommst du ${fund.preis} Gold mehr.`}</p></div>` : schwert?.fertig ? '<p>Der Schmied hat dir das <b>Reiterschwert</b> geschmiedet.</p>' : alle && schwertOffen() ? '<p>Das zerbrochene Schwert liegt noch in Hrossmark. Bring dem Schmied beim nächsten Mal alle drei Teile!</p>' : alle && brueckeOffen() ? `<p>Hilf beim nächsten Mal auch dem Müller an der Brücke, dann wartet ein besonderes Geschenk auf dich.</p>` : ''}
        ${beutelFunde ? `<div class="rs-fund">${G.BILDER.ui?.halte?.['runenbeutel-zu'] ? `<img src="${bild('halte', 'runenbeutel-zu')}" alt="">` : ''}<p>Du hast ${beutelFunde === 1 ? 'einen <b>Runenbeutel</b>' : `<b>${beutelFunde} Runenbeutel</b>`} gefunden! Gleich darfst du ihn öffnen.</p></div>` : ''}
        <p class="rs-lohn">${sym('gold')} ${lohn} Gold</p>
        <button class="btn primary rs-weiter">Weiter</button>
      </div>`;
    el.appendChild(box);
    box.querySelector('.rs-weiter').onclick = () => {
      abbauen();
      fertig(lohn);
    };
  }
  // Rucksack: Die Welt hält an, der normale Rucksack-Bildschirm kommt (umräumen, aus dem Lager holen, verkaufen, kaufen)
  function zumRucksack(danach) {
    if (vorbei || !rucksack) return;
    welt.pause();
    merke();
    el.style.display = 'none';
    rucksack(() => { el.style.display = ''; zaehler(); merke(); if (danach) danach(); else welt.weiter(); });
  }
  if (rucksack && !probe) $q('.rs-rucksack').onclick = () => zumRucksack();
  // Anhalten: Die Orks bleiben stehen. Von hier geht es weiter, ins Hauptmenü (mit gespeichertem Stand) oder ans Ende
  $q('.rs-pause').onclick = () => {
    if (vorbei) return;
    welt.pause();
    merke();
    const fertigZahl = steine.filter((s) => s.zustand === 'fertig').length;
    modal(`
      <h2>Angehalten</h2>
      <p>Du hast <b>${fertigZahl} von ${steine.length}</b> Runen zurückgebracht.${hauptmenue ? ' Dein Stand ist gespeichert.' : ''}</p>
      <div class="menue-haupt">
        <button class="btn primary big" data-act="weiter">Weiterspielen</button>
        ${hauptmenue ? '<button class="btn big" data-act="haupt">Zum Hauptmenü</button>' : ''}
        <button class="btn big" data-act="ende">Suche beenden</button>
      </div>
      <p class="rs-pause-hinweis">Beendest du die Suche, bekommst du ${goldJetzt()} Gold und reist weiter.</p>
      <div class="menue-symbole">${vollbildMenueKnopf()}</div>`, {
      weiter: () => welt.weiter(),
      haupt: () => { abbauen(); hauptmenue(); },
      ende: () => ende(),
    }, 'menue-karte');
  };

  if (stand) {
    welt.setze(stand.held.x, stand.held.y);
    welt.gegner.forEach((q, i) => { q.weg = !!stand.gegnerWeg[i]; });
    welt.schutz(3);
  }
  zaehler();
  if (runenFertig() && !aufgabeOffen()) setTimeout(() => ende(), 900);
  const extra = `${bruecke ? `<br>Reparierst du auch die Brücke bei der Mühle, bekommst du am Ende den <b>${fund.name}</b>.` : schwert ? '<br>Das Schwert der Reiter ist zerbrochen. Finde die drei Teile und bring sie zum <b>Schmied</b>!' : ''}`;
  const tierText = tier && G.BEGLEITER?.find((b) => b.id === tierId)?.minispiel;
  const liste = stationen.map((s) => `<b>${s.art}</b>`).join(', ').replace(/, ([^,]*)$/, ' und $1');
  nachricht(`${STUFEN_TEXT[stufe]}: ${liste}. Tippe dorthin, wo du hinlaufen willst. Weiche den Orks aus: Sie sind hier stärker als sonst!${extra}`, getragen ? '' : 'oben', 14000);
  // Was das Tier kann, steht danach – außer es ist inzwischen etwas anderes zu lesen
  const start = $q('.rs-nachricht').innerHTML;
  if (tierText) setTimeout(() => { const n = $q('.rs-nachricht'); if (n && !vorbei && n.innerHTML === start) nachricht(tierText, 'gut', 6000); }, 13500);
  bildLaden(held.bogen);
  return { welt, steine, stationen, truhen, geheim, ende, bruecke, schwert, muenzen, merke };
}
