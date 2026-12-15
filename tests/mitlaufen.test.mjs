// Das Begleiter-Tier im Minispiel: Für jedes Tier gibt es einen Laufbogen, und es folgt der Figur, ohne sie zu behindern.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { TIERE, erstelleTier } from '../js/mitlaufen.js';

test('Jeder Begleiter hat Maße und einen Laufbogen', () => {
  const bilder = JSON.parse(readFileSync('assets/zuordnung.json', 'utf8')).ui.flaechen;
  for (const b of JSON.parse(readFileSync('begleiter.json', 'utf8')).begleiter) {
    assert.ok(TIERE[b.id], b.id);
    assert.ok(existsSync('assets/' + bilder['laufen/tier-' + b.id]), b.id);
  }
  assert.equal(erstelleTier('drache', { x: 0, y: 0 }), null);
});

test('Das Tier folgt mit Abstand, bleibt stehen, wenn die Figur steht, und kommt nach einem Sprung mit', () => {
  for (const id of Object.keys(TIERE)) {
    const P = { x: 500, y: 500 }, t = erstelleTier(id, P), ab = TIERE[id].abstand;
    const laufe = (dx, dy, sek) => { for (let i = 0; i < sek * 60; i++) { P.x += (dx * 330) / 60; P.y += (dy * 330) / 60; t.weiter(1 / 60); } };
    laufe(1, 0, 3);
    assert.equal(t.schaut, 'rechts');
    assert.ok(P.x - t.x > ab * 0.8 && P.x - t.x < ab + 60, `${id}: ${P.x - t.x}`);
    laufe(0, 1, 2);
    assert.equal(t.schaut, 'unten');
    assert.ok(Math.abs(t.x - P.x) > 45, `${id} ist nicht verdeckt`);
    laufe(0, 0, 2);
    assert.equal(t.laeuft, false);
    const vorher = [t.x, t.y];
    laufe(0, 0, 1);
    assert.deepEqual([t.x, t.y].map(Math.round), vorher.map(Math.round));
    P.x = 3000; P.y = 200;
    t.weiter(1 / 60);
    assert.ok(Math.hypot(t.x - P.x, t.y - P.y) < ab + 70);
  }
});

test('Seitlich versetzt geht das Tier nur, wo Platz ist', () => {
  const P = { x: 100, y: 0 }, t = erstelleTier('igel', P, (x) => x > 80 && x < 120);
  for (let i = 0; i < 200; i++) { P.y += 5; t.weiter(1 / 60); assert.ok(t.x > 80 && t.x < 120); }
});
