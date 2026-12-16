// Die Geschichte „Das zerrissene Buch“ (geschichte.json, js/geschichte.js)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const lies = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const g = JSON.parse(lies('geschichte.json')), regions = JSON.parse(lies('regions.json')), helden = JSON.parse(lies('heroes.json')).helden;

test('Vorgeschichte: acht Bilder mit kurzen Texten, alle Bilder sind offline dabei', () => {
  assert.equal(g.vorgeschichte.length, 8);
  const sw = lies('sw.js');
  for (const b of g.vorgeschichte) {
    const bild = `assets/ui/geschichte/${b.bild}.webp`;
    assert.ok(existsSync(new URL('../' + bild, import.meta.url)) && sw.includes(`'${bild}'`), bild);
    assert.ok(b.text.length <= 140, `zu lang: ${b.text}`);
  }
});

test('Jede Figur hat einen Grund, jedes Gebiet eine gerettete Seite', () => {
  for (const h of helden) assert.ok(g.gruende[h.id], h.id);
  for (const r of [...regions.gebiete, ...regions.kapitel.flatMap((k) => k.gebiete)]) assert.ok(g.seiten[r.id], r.id);
});
