// Die kaputte Brücke und die Fundstücke im Minispiel
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { BRUECKEN_SAETZE, MERKMALE, PLANKEN, waehlePlanken, pruefePlanke, brueckeVon, runduebers } from '../js/bruecke.js';
import { FUNDSTUECKE, fundstueckVon } from '../js/fundstuecke.js';
import { KARTEN } from '../js/laufkarten.js';
import { baukastenHindernisse } from '../js/baukasten.js';
import { pluralOf, isNoun } from '../js/grammar.js';

test('Brücke: Der Artikel passt zu Kasus, Numerus und Genus', () => {
  const ARTIKEL = { N: { m: 'der', f: 'die', n: 'das', pl: 'die' }, G: { m: 'des', f: 'der', n: 'des', pl: 'der' }, D: { m: 'dem', f: 'der', n: 'dem', pl: 'den' }, A: { m: 'den', f: 'die', n: 'das', pl: 'die' } };
  for (const s of BRUECKEN_SAETZE) {
    assert.equal(s.gruppe.split(' ')[0].toLowerCase(), ARTIKEL[s.kasus][s.numerus === 'pl' ? 'pl' : s.genus], s.satz);
    const frage = { N: /^(Wer|Was) /, G: /^Wessen /, D: /^Wem /, A: /^(Wen|Was) / }[s.kasus];
    assert.match(s.frage, frage, s.satz);
    assert.match(s.satz, /^[A-ZÄÖÜ{].*\.$/);
  }
});

test('Brücke: drei Planken mit verschiedenen Fällen und Genera, eine im Plural', () => {
  for (let i = 0; i < 200; i++) {
    const t = waehlePlanken();
    assert.equal(t.length, PLANKEN);
    for (const f of ['kasus', 'genus', 'grund']) assert.equal(new Set(t.map((p) => p[f])).size, 3);
    assert.equal(t.filter((p) => p.numerus === 'pl').length, 1);
    for (const p of t) {
      assert.deepEqual(pruefePlanke(p, p), []);
      const falsch = Object.fromEntries(MERKMALE.map((m) => [m.id, m.werte.find(([w]) => w !== p[m.id])[0]]));
      assert.deepEqual(pruefePlanke(p, falsch).map((h) => h.id), ['kasus', 'numerus', 'genus']);
    }
  }
});

test('Brücke: Solange sie kaputt ist, bleibt auf der Karte alles erreichbar, und kein Ork läuft darüber', () => {
  const k = KARTEN.kleinwurzel, b = brueckeVon(k), Z = 40;
  const hind = [...baukastenHindernisse(k.hindernisse), b.luecke];
  const frei = (x, y) => x >= 20 && y >= 20 && x <= k.b - 20 && y <= k.h - 20 && !hind.some(([hx, hy, hb, hh]) => x + 20 > hx && x - 20 < hx + hb && y + 20 > hy && y - 20 < hy + hh);
  const start = [Math.floor(k.start.x / Z), Math.floor(k.start.y / Z)], gesehen = new Set([start.join()]), q = [start];
  while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [x + dx, y + dy]; if (!gesehen.has(n.join()) && frei(n[0] * Z + 20, n[1] * Z + 20)) { gesehen.add(n.join()); q.push(n); } } }
  const da = ([x, y]) => gesehen.has([Math.floor(x / Z), Math.floor(y / Z)].join());
  assert.ok(!da([b.x, b.y]), 'die Lücke ist zu');
  for (const p of [...k.runen, ...k.schaetze, ...k.stellen, [b.x - 130, b.y], [b.x + 130, b.y]]) assert.ok(da(p), `nicht erreichbar: ${p}`);
  const orks = k.gegner.filter((g) => !runduebers(g.pfad, b));
  assert.ok(orks.length >= 5);
  for (const g of orks) for (const p of g.pfad) assert.ok(da(p), `Ork-Wegpunkt ${p}`);
  assert.equal(brueckeVon(KARTEN.hrossmark), null);
});

test('Fundstücke: nur im Minispiel, mit Bild und Mehrzahl', () => {
  const items = JSON.parse(readFileSync('items.json', 'utf8')).items;
  for (const d of FUNDSTUECKE) {
    assert.ok(KARTEN[d.ort] && fundstueckVon(d.ort) === d);
    assert.ok(!items.some((i) => i.id === d.id), 'nicht im Laden und nicht bei den Orks');
    assert.equal(d.laden, false);
    assert.ok(existsSync('assets/' + d.bild));
    assert.ok(isNoun(d) && pluralOf(d, {}).richtig);
  }
});
