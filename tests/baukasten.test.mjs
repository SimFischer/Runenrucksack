// Baukasten für die Minispiel-Karten: Zeichenliste, Bildbögen und Grundriss passen zusammen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BAUKASTEN, baukastenVollstaendig, baukastenHindernisse, stehendeTeile } from '../js/baukasten.js';
import { BOEGEN } from '../tools/baukasten.mjs';
import { KARTEN } from '../js/laufkarten.js';

for (const [ort, b] of Object.entries(BAUKASTEN)) {
  test(`${ort}: die Bildbögen liefern genau die Teile, die das Spiel braucht`, () => {
    assert.deepEqual(BOEGEN[ort].boegen.filter((s) => !s.zusatz).flatMap((s) => s.reihen.flat()).filter(Boolean).sort(), [...b.teile].sort());
    assert.deepEqual([...BOEGEN[ort].muster, ...Object.keys(BOEGEN[ort].leihen || {})].sort(), [...b.muster].sort());
  });
  test(`${ort}: jedes Hindernis bekommt ein Bild, und jedes Bild gibt es`, () => {
    const k = { ...KARTEN[ort], hindernisse: baukastenHindernisse(KARTEN[ort].hindernisse) };
    const teile = stehendeTeile(k), ids = new Set(teile.flatMap((t) => [t.id, ...(t.inhalt || []).map((i) => i.id)]));
    for (const id of ids) assert.ok(b.teile.includes(id), id);
    for (const [x, y, w, h, art] of k.hindernisse) {
      if (art === 'unsichtbar' || art === 'wasser' || art === 'grube') continue; // Wasser ist Teil des Bodens
      assert.ok(teile.some((t) => t.x >= x - 20 && t.x <= x + w + 20 && t.y >= y && t.y <= y + h + 1), `${art} bei ${x}/${y} ohne Bild`);
    }
  });
  test(`${ort}: fehlt ein Teil, bleibt die gemalte Karte`, () => {
    const alle = Object.fromEntries([...b.muster, ...b.teile].map((id) => [id, id]));
    assert.ok(baukastenVollstaendig(ort, alle));
    delete alle[b.teile[0]];
    assert.ok(!baukastenVollstaendig(ort, alle));
    assert.ok(!baukastenVollstaendig(ort, undefined));
  });
}
