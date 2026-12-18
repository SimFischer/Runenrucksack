// Das zerbrochene Schwert in Hrossmark: Sätze, Aufgaben und Plätze auf der Karte
import test from 'node:test';
import assert from 'node:assert/strict';
import { KLINGE_SAETZE, STANGE_NOMEN, INSCHRIFTEN, SCHWERTTEILE, SCHMIED, SCHWERT_HINDERNISSE, RUNDEN, ARTIKEL, ARTIKEL_WAHL, stangeAufgabe, schwertVon, pruefeTeil, klingeFrage } from '../js/schwert.js';
import { KARTEN } from '../js/laufkarten.js';
import { baukastenHindernisse } from '../js/baukasten.js';

const I = ['N', 'G', 'D', 'A'];
test('Klinge: Artikel und Kasusfrage passen zum Satz', () => {
  for (const s of KLINGE_SAETZE) {
    assert.equal(s.gruppe.split(' ')[0], ARTIKEL[s.numerus === 'pl' ? 'pl' : s.genus][I.indexOf(s.kasus)], s.satz);
    assert.match(s.frage, { N: /^(Wer|Was) /, G: /^Wessen /, D: /^Wem /, A: /^(Wen|Was) / }[s.kasus], s.satz);
    assert.ok(klingeFrage(s).startsWith({ N: 'Wer oder was ', G: 'Wessen ', D: 'Wem ', A: 'Wen oder was ' }[s.kasus]));
  }
});
test('Klinge: genau eine Wortgruppe steht in einem anderen Kasus, vier verschiedene Sätze', () => {
  for (let i = 0; i < 300; i++) for (const a of schwertVon(KARTEN.hrossmark).teile[0].aufgaben) {
    assert.equal(a.saetze.length, 4);
    assert.equal(new Set(a.saetze.map((s) => s.satz)).size, 4);
    assert.equal(a.saetze.filter((s) => s.kasus === a.drei).length, 3);
    assert.equal(a.saetze.filter((s, n) => pruefeTeil(a, n)).length, 1);
  }
});
test('Parierstange: genau eine richtige Form, und sie unterscheidet sich vom Ausgangswort', () => {
  for (let i = 0; i < 300; i++) for (const a of schwertVon(KARTEN.hrossmark).teile[1].aufgaben) {
    assert.notEqual(a.gegeben, `${a.artikel} ${a.nomen}`);
    assert.ok(a.formen.length >= 2);
    assert.equal(ARTIKEL_WAHL.flatMap((artikel) => a.formen.map((nomen) => pruefeTeil(a, { artikel, nomen }))).filter(Boolean).length, 1);
  }
  for (const n of STANGE_NOMEN) assert.equal(n.sg.length + n.pl.length, 8);
  const r = stangeAufgabe(STANGE_NOMEN[0], 'pl', 'D');
  assert.equal(`${r.artikel} ${r.nomen}`, 'den Reitern');
});
test('Griff: die Inschrift hat einen falschen Artikel und vier verschiedene zur Wahl', () => {
  for (const s of INSCHRIFTEN) {
    assert.equal(s.woerter[s.stelle], s.falsch);
    assert.equal(new Set(s.wahl).size, 4, s.ganz);
    assert.ok(s.wahl.includes(s.richtig) && !/[{}|]/.test(s.ganz + s.woerter.join('')));
    assert.ok(pruefeTeil(s, { stelle: s.stelle, artikel: s.richtig }) && !pruefeTeil(s, { stelle: s.stelle, artikel: s.falsch }));
  }
  for (let i = 0; i < 100; i++) assert.equal(new Set(schwertVon(KARTEN.hrossmark).teile[2].aufgaben.map((a) => a.kasus)).size, RUNDEN);
});
test('Alle Teile, der Schmied und alles andere sind erreichbar', () => {
  const k = KARTEN.hrossmark, Z = 40, hind = [...baukastenHindernisse(k.hindernisse), ...SCHWERT_HINDERNISSE];
  const frei = (x, y) => x >= 20 && y >= 20 && x <= k.b - 20 && y <= k.h - 20 && !hind.some(([hx, hy, hb, hh]) => x + 20 > hx && x - 20 < hx + hb && y + 20 > hy && y - 20 < hy + hh);
  const start = [Math.floor(k.start.x / Z), Math.floor(k.start.y / Z)], gesehen = new Set([start.join()]), q = [start];
  while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [x + dx, y + dy]; if (!gesehen.has(n.join()) && frei(n[0] * Z + 20, n[1] * Z + 20)) { gesehen.add(n.join()); q.push(n); } } }
  const da = ([x, y], r) => [...gesehen].some((g) => { const [a, b] = g.split(',').map((v) => v * Z + 20); return Math.hypot(a - x, b - y) < r; });
  for (const t of SCHWERTTEILE) assert.ok(da([t.x, t.y], 60), t.id);
  assert.ok(da([SCHMIED.x, SCHMIED.y + 50], 50), 'Schmied');
  for (const p of [...k.runen, ...k.schaetze, ...k.stellen]) assert.ok(da(p, 60), `nicht erreichbar: ${p}`);
  for (const t of SCHWERTTEILE) for (const p of [...k.runen, ...k.stellen, ...k.schaetze]) assert.ok(Math.hypot(t.x - p[0], t.y - p[1]) > 200, `${t.id} zu nah an ${p}`);
  for (const g of k.gegner) g.pfad.forEach(([x, y], i) => { // kein Ork bleibt an der Schmiede oder einer Figur hängen
    const [u, v] = g.pfad[(i + 1) % g.pfad.length];
    for (let t = 0; t <= 1; t += 0.02) for (const [hx, hy, hb, hh] of SCHWERT_HINDERNISSE) assert.ok(!(x + (u - x) * t + 22 > hx && x + (u - x) * t - 22 < hx + hb && y + (v - y) * t + 22 > hy && y + (v - y) * t - 22 < hy + hh));
  });
  assert.equal(schwertVon(KARTEN.kleinwurzel), null);
});

test('Klasse 7 und 8 und Oberstufe: schwierigere Fälle an Brücke und Schwert', async () => {
  const { SAETZE_OBEN, NOMEN_OBEN } = await import('../js/faelle-oben.js');
  const { waehlePlanken } = await import('../js/bruecke.js');
  const { INSCHRIFTEN_STUFE } = await import('../js/schwert.js');
  const W = { N: /\b(wer|was)\b/i, G: /\bwessen\b/i, D: /\bwem\b/i, A: /\b(wen|was)\b/i };
  for (const k of [7, 11]) {
    for (const s of SAETZE_OBEN[k]) {
      assert.equal(s.gruppe.split(' ')[0], ARTIKEL[s.numerus === 'pl' ? 'pl' : s.genus][I.indexOf(s.kasus)], s.satz);
      assert.match(s.frage, W[s.kasus], s.satz);
    }
    for (const x of I) assert.ok(SAETZE_OBEN[k].filter((s) => s.kasus === x && s.numerus === 'sg').length >= 3, k + x);
    for (let i = 0; i < 200; i++) {
      const t = waehlePlanken(Math.random, k);
      assert.ok(t.every((p) => SAETZE_OBEN[k].includes(p)));
      for (const f of ['kasus', 'genus', 'grund']) assert.equal(new Set(t.map((p) => p[f])).size, 3);
      const s = schwertVon(KARTEN.hrossmark, Math.random, k);
      for (const a of s.teile[0].aufgaben) { assert.equal(new Set(a.saetze.map((q) => q.satz)).size, 4); assert.equal(a.saetze.filter((q, n) => pruefeTeil(a, n)).length, 1); assert.ok(a.saetze.every((q) => SAETZE_OBEN[k].includes(q))); }
      for (const a of s.teile[1].aufgaben) { assert.equal(a.numerus, 'sg'); assert.notEqual(a.gegeben, a.artikel + ' ' + a.nomen); assert.equal(ARTIKEL_WAHL.flatMap((artikel) => a.formen.map((nomen) => pruefeTeil(a, { artikel, nomen }))).filter(Boolean).length, 1); }
      assert.equal(new Set(s.teile[1].aufgaben.map((a) => a.kasus)).size, 2);
      assert.ok(s.teile[2].aufgaben.every((a) => INSCHRIFTEN_STUFE[k].some((q) => q.ganz === a.ganz)));
    }
    for (const n of NOMEN_OBEN[k]) assert.ok(n.sg.length === 4 && n.pl.length === 4 && n.beispiel.length === 4);
    for (const s of INSCHRIFTEN_STUFE[k]) {
      assert.equal(s.woerter[s.stelle], s.falsch);
      assert.equal(new Set(s.wahl).size, 4, s.ganz);
      assert.ok(pruefeTeil(s, { stelle: s.stelle, artikel: s.richtig }));
    }
  }
});
