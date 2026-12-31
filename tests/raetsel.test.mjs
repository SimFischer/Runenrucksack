// Rätseltor: Rätsel vollständig, Auswahl nach Themen, der Halt kommt genau einmal
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RAETSEL, TOR, waehleRaetsel } from '../js/raetsel.js';
import { newRun, finishBattle } from '../js/logic.js';

const json = (f) => JSON.parse(readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));

test('Jedes Rätsel hat ein echtes Thema, drei verschiedene Antworten und einen Tipp, und es passt auf die Tafel', () => {
  const themen = new Set(json('themen.json').themen.map((t) => t.id));
  assert.equal(new Set(RAETSEL.map((r) => r.id)).size, RAETSEL.length);
  for (const r of RAETSEL) {
    assert.ok(themen.has(r.t), r.id);
    assert.equal(new Set(r.a).size, 3, r.id);
    assert.ok(r.h.length > 10 && r.h.length < 110, `${r.id}: Tipp`);
    assert.match(r.f, /\?$|^(Forme|„.+Wandle) .+/, `${r.id}: Klare Frage oder klarer Auftrag`);
    assert.doesNotMatch(r.f, /(Wer|Was) bin ich/, `${r.id}: Die Frage sagt nicht, was gesucht ist`);
    assert.ok(r.f.length <= 110, `${r.id}: ${r.f.length} Zeichen`);
  }
});

test('Auswahl: drei Rätsel nur aus eingeschalteten Themen, neue zuerst; bei zu wenigen Themen fällt das Tor aus', () => {
  for (let i = 0; i < 50; i++) {
    const w = waehleRaetsel(() => true);
    assert.equal(w.length, TOR.raetsel);
    assert.equal(new Set(w.map((x) => RAETSEL.find((r) => r.id === x.id).t)).size, 3);
    assert.deepEqual([...w[0].folge].sort(), [0, 1, 2]);
    assert.ok(waehleRaetsel((t) => t === 'zeitformen').every((x) => x.id.startsWith('zeit-')));
  }
  assert.deepEqual(waehleRaetsel((t) => t === 'ie'), []);
  const alt = RAETSEL.slice(0, -6).map((r) => r.id);
  assert.ok(waehleRaetsel(() => true, alt).every((x) => !alt.includes(x.id)));
});

test('Das Rätseltor kommt genau einmal: am Morgen von Tag 7', () => {
  const items = json('items.json').items || json('items.json'), gebiete = json('regions.json').gebiete || json('regions.json').regionen || json('regions.json');
  const run = newRun(items, gebiete), tage = [];
  while (!run.over) { if (run.queue?.includes('tor')) tage.push(run.day); finishBattle(run, items, gebiete, true, 'Ork'); }
  assert.deepEqual(tage, [7]);
});
