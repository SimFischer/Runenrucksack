// Im Gegenstand steigern (Rune auf das Nomen mit derselben Rune, Kristall auf das Kompositum mit derselben Kraft)
// und die Verstärkungs-Linien zwischen Nachbarn (Eule, Pony, Igel, Artefakte).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { newRun } from '../js/logic.js';
import { buildCompounds, buildRuneLevels, starDef } from '../js/grammar.js';
import { findeVerbindung, frageFuer, verbindeAlles, innenSteigern, nichtVerbinden } from '../js/sterne.js';
import { evaluateBag } from '../js/mods.js';
import { begleiterDefs, BEGLEITER_PREFIX } from '../js/begleiter.js';

const json = (f) => JSON.parse(readFileSync(new URL('../' + f, import.meta.url)));
const ITEMS = json('items.json').items;
const RECIPES = json('recipes.json');
const DEFS = Object.fromEntries(ITEMS.map((d) => [d.id, d]));
for (const d of buildCompounds(DEFS, RECIPES)) DEFS[d.id] = d;
for (const d of buildRuneLevels(DEFS)) DEFS[d.id] = d;
for (const d of begleiterDefs(json('begleiter.json').begleiter)) DEFS[d.id] = d;
const lauf = (items) => Object.assign(newRun(ITEMS, json('regions.json').gebiete), { items, nextUid: 100 });
const at = (id, x, y, uid, extra = {}) => ({ uid, id, area: 'bag', x, y, rot: 0, ...extra });

test('Rune auf das Nomen mit derselben Rune: die eingesetzte Rune steigt (scharf → schärfer)', () => {
  const schwert = at('feuer+schwert', 0, 0, 1, { sockel: { siegel: null, runen: ['rune-scharf'] } });
  const rune = { uid: 2, id: 'rune-scharf', area: 'store', x: 0, y: 0, rot: 0 };
  const run = lauf([schwert, rune]);
  assert.deepEqual(innenSteigern(rune, schwert, DEFS), { rune: 0 });
  const a = findeVerbindung(run, DEFS, RECIPES, { uid: 2, innen: 1 });
  assert.equal(a.typ, 'innen');
  assert.equal(frageFuer(a, DEFS).art, 'steigerung', 'Frage wie beim Steigern zweier Runen');
  verbindeAlles(run, DEFS, RECIPES, [{ uid: 2, innen: 1 }]);
  assert.deepEqual(schwert.sockel.runen, ['rune-scharf@2']);
  assert.ok(!run.items.some((p) => p.uid === 2), 'die gezogene Rune ist verbraucht');
  // Andere Stufe: kein Steigern
  assert.equal(innenSteigern({ uid: 3, id: 'rune-scharf' }, schwert, DEFS), null);
});

test('Kristall auf das Kompositum mit derselben Kraft: die Kraft steigt (Feuer ★★ im Feuerschwert)', () => {
  const schwert = at('feuer+schwert', 0, 0, 1);
  const kristall = { uid: 2, id: 'feuer', area: 'store', x: 0, y: 0, rot: 0 };
  const run = lauf([schwert, kristall]);
  assert.deepEqual(innenSteigern(kristall, schwert, DEFS), { kraft: true });
  assert.equal(innenSteigern({ uid: 3, id: 'eis' }, schwert, DEFS), null, 'andere Kraft');
  assert.equal(innenSteigern({ uid: 3, id: 'feuer', stern: 2 }, schwert, DEFS), null, 'andere Stufe');
  verbindeAlles(run, DEFS, RECIPES, [{ uid: 2, innen: 1 }]);
  assert.equal(schwert.kraftStern, 2);
  assert.ok(starDef(DEFS['feuer+schwert'], 1, 2).brand > DEFS['feuer+schwert'].brand || starDef(DEFS['feuer+schwert'], 1, 2).schaden > DEFS['feuer+schwert'].schaden);
  // jetzt passt ein ★★-Kristall
  assert.deepEqual(innenSteigern({ uid: 4, id: 'feuer', stern: 2 }, schwert, DEFS), { kraft: true });
  // Nicht verbinden beim Kauf (Bereich „neu“): der Kristall verschwindet wieder, sonst bleibt er liegen
  const neu = { uid: 5, id: 'feuer', area: 'neu', x: 0, y: 0, rot: 0, stern: 2 };
  run.items.push(neu);
  assert.equal(nichtVerbinden(run, DEFS, { typ: 'innen', neu, host: schwert, kraft: true }), false);
  assert.ok(!run.items.includes(neu));
});

test('Verstärkungen zwischen Nachbarn stehen als Linien in info.links', () => {
  const eule = BEGLEITER_PREFIX + 'eule';
  const info = evaluateBag([at(eule, 1, 0, 1), at('dolch', 0, 0, 2), at('dolch', 3, 2, 3)], DEFS, {});
  assert.deepEqual(info.links, [{ von: 1, zu: 2, kurz: '+10 %', gegenseitig: false }]);
  const igel = evaluateBag([at(BEGLEITER_PREFIX + 'igel', 1, 0, 1), at('dolch', 0, 0, 2), at('dolch', 2, 0, 3)], DEFS, {});
  assert.equal(igel.links.length, 2);
  assert.ok(igel.links.every((l) => l.zu === 1), 'Linien zum Igel');
  // Artefakt „Kette der Waffenbrüder“: gegenseitig
  const w = evaluateBag([at('dolch', 0, 0, 1), at('dolch', 1, 0, 2)], DEFS, { nachbarn: { traeger: 12, traegerName: 'Kette' } });
  assert.ok(w.links.length >= 1 && w.links.every((l) => l.gegenseitig && l.kurz === '+12 %'));
  assert.equal(evaluateBag([at('dolch', 0, 0, 1)], DEFS, {}).links, undefined, 'ohne Verstärkung keine Linien');
});
