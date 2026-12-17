// Minispiel „Die verstreuten Runen“: Karten begehbar, Wörter passend, Stufen nach Lehrkraft und Lernstand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KARTEN } from '../js/laufkarten.js';
import { runenWoerter, runenStufe, stationenFuer, falschText, STATIONEN, RUNEN_ANZAHL, STUFEN_NAMEN, STUFEN_TEXT } from '../js/runen.js';

const ws = JSON.parse(readFileSync('wortschatz.json', 'utf8'));
const ZELLE = 40, R = 20;

// gleiche Regeln wie js/laufwelt.js: Rasterzellen frei, 8 Richtungen, keine Ecken schneiden
function erreichbar(k) {
  const sp = Math.ceil(k.b / ZELLE), ze = Math.ceil(k.h / ZELLE);
  const trifft = (x, y) => x < R || y < R || x > k.b - R || y > k.h - R || k.hindernisse.some(([hx, hy, hb, hh]) => x + R > hx && x - R < hx + hb && y + R > hy && y - R < hy + hh);
  const frei = (zx, zy) => zx >= 0 && zy >= 0 && zx < sp && zy < ze && !trifft(zx * ZELLE + ZELLE / 2, zy * ZELLE + ZELLE / 2);
  const gesehen = new Set();
  const s = [Math.floor(k.start.x / ZELLE), Math.floor(k.start.y / ZELLE)];
  assert.ok(frei(...s), `${k.id}: Startplatz liegt in einem Hindernis`);
  const q = [s];
  gesehen.add(s.join());
  while (q.length) {
    const [x, y] = q.pop();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = [x + dx, y + dy];
      if (frei(...n) && !gesehen.has(n.join())) { gesehen.add(n.join()); q.push(n); }
    }
  }
  return (x, y) => gesehen.has([Math.floor(x / ZELLE), Math.floor(y / ZELLE)].join());
}

test('Runen-Karten: Start, alle Fundorte, Stationen und Ork-Runden sind erreichbar', () => {
  for (const k of Object.values(KARTEN)) {
    const ok = erreichbar(k);
    assert.ok(k.runen.length >= RUNEN_ANZAHL, `${k.id}: zu wenig Fundorte`);
    assert.ok(k.stellen.length >= 5, `${k.id}: Platz für fünf Stationen`);
    for (const [x, y] of k.runen) assert.ok(ok(x, y), `${k.id}: Rune bei ${x}, ${y} nicht erreichbar`);
    for (const [x, y] of k.stellen) assert.ok(ok(x, y), `${k.id}: Station bei ${x}, ${y} nicht erreichbar`);
    assert.equal(k.schaetze.length, 3, `${k.id}: drei Schatzkisten`);
    for (const [x, y] of k.schaetze) assert.ok(ok(x, y), `${k.id}: Schatzkiste bei ${x}, ${y} nicht erreichbar`);
    assert.ok(k.geheim && ok(...k.geheim), `${k.id}: geheime Truhe nicht erreichbar`);
    assert.ok(Math.hypot(k.geheim[0] - k.start.x, k.geheim[1] - k.start.y) > 2000, `${k.id}: geheime Truhe zu nah am Start`);
    for (const g of k.gegner) for (const [x, y] of g.pfad) assert.ok(ok(x, y), `${k.id}: Ork-Wegpunkt ${x}, ${y} liegt im Hindernis`);
    // Die Karte ist größer als der Bildschirm (die Kamera folgt)
    assert.ok(k.b >= 2400 && k.h >= 1600);
  }
});

test('Runen-Wörter: acht Steine, jede Station kommt vor, keine doppelten Wörter', () => {
  for (const stufe of [1, 2, 3, 'adv', 'attr', 'advsatz', 'gliedsatz', 'mittel']) {
    assert.ok(STUFEN_NAMEN[stufe] && STUFEN_TEXT[stufe]);
    for (let i = 0; i < 40; i++) {
      const r = runenWoerter(stufe, ws);
      assert.equal(r.length, RUNEN_ANZAHL);
      assert.equal(new Set(r.map((x) => x.wort.toLowerCase())).size, r.length);
      const ziele = new Set(r.map((x) => x.ziel));
      for (const s of stationenFuer(stufe)) assert.ok(ziele.has(s), `Stufe ${stufe}: keine Rune für ${s}`);
      for (const x of r) {
        assert.ok(STATIONEN[x.ziel] && x.hilfe);
        if ([3, 'attr', 'advsatz', 'gliedsatz'].includes(stufe)) assert.ok(x.satz.includes(x.wort), 'Satzglied steht im Satz');
        assert.ok(stufe !== 'attr' || new RegExp(`(^|[ ,])${x.wort}[ ,]`).exec(x.satz).index <= x.satz.indexOf(x.wort), x.satz);
        assert.ok(x.wort.length <= 34 && !/[{}|]|undefined/.test(x.wort + (x.satz || '') + x.hilfe), JSON.stringify(x));
      }
    }
  }
});

test('Runen-Stufe: Lehrkraft-Themen und Lernstand entscheiden', () => {
  const alle = () => true;
  assert.equal(runenStufe(4, alle, () => 1), 1);
  assert.equal(runenStufe(4, alle, () => 2), 2);
  assert.equal(runenStufe(8, alle, () => 1), 2);
  assert.equal(runenStufe(8, alle, () => 2), 3);
  assert.equal(runenStufe(4, (t) => t === 'faelle', () => 1), 3);
  assert.equal(runenStufe(4, () => false, () => 1), 0);
});

test('Runen: Die Station erklärt kurz, wohin der Stein gehört', () => {
  const t = falschText({ wort: 'Garten', ziel: 'nomen', hilfe: 'Man kann „der“ davorsetzen: der Garten.' }, 'verb');
  assert.equal(t, '„Garten“ gehört nicht zu den Verben. Man kann „der“ davorsetzen: der Garten. Es ist ein Nomen.');
});
