// Runenbeutel (js/runenbeutel.js) und legendäre Skins (js/skins.js)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BEUTEL, zaehleBeutel, packeBeutel, beutelGeleert } from '../js/runenbeutel.js';
import { SKINS, SKIN, skinFuer, moeglicheSkins, mitSkin } from '../js/skins.js';

const json = (f) => JSON.parse(readFileSync(new URL('../' + f, import.meta.url)));
const ITEMS = json('items.json').items;
let s = 7; const rng = () => ((s = (s * 16807) % 2147483647) / 2147483647);

test('Runen: erster Versuch richtig zündet eine an, ein Fehler löscht eine, bei fünf geht der Knoten auf', () => {
  const run = {};
  assert.equal(zaehleBeutel(run, true, true), false); assert.equal(run.beutel.an, 1);
  zaehleBeutel(run, true, false); assert.equal(run.beutel.an, 1); // richtig, aber nicht beim ersten Versuch: nichts
  zaehleBeutel(run, false, false); assert.equal(run.beutel.an, 0);
  zaehleBeutel(run, false, false); assert.equal(run.beutel.an, 0); // nie unter null
  for (let i = 0; i < BEUTEL.runen - 1; i++) assert.equal(zaehleBeutel(run, true, true), false);
  assert.equal(zaehleBeutel(run, true, true), true);
  assert.ok(run.beutel.bereit);
  zaehleBeutel(run, false, false); assert.equal(run.beutel.an, BEUTEL.runen); // wartet aufs Öffnen
  beutelGeleert(run); assert.deepEqual([run.beutel.an, run.beutel.bereit, run.beutel.offen], [0, false, 1]);
  const tut = { tutorial: true }; zaehleBeutel(tut, true, true); assert.equal(tut.beutel, undefined);
});

test('Inhalt: drei verschiedene Dinge, mindestens eins episch oder besser, Skins selten und nur für die eigenen Figuren', () => {
  const pool = ITEMS.filter((d) => ['selten', 'episch'].includes(d.seltenheit) && d.laden !== false && !d.freischaltung && d.art !== 'tasche');
  const legendaer = ITEMS.filter((d) => d.seltenheit === 'legendaer');
  const run = { hero: 'borga', begleiter: 'eule' };
  const zahl = { skin: 0, legendaer: 0 };
  for (let i = 0; i < 4000; i++) {
    const inhalt = packeBeutel({ pool, legendaer, skins: moeglicheSkins(run) }, rng);
    assert.equal(inhalt.length, BEUTEL.auswahl);
    assert.equal(new Set(inhalt.map((x) => x.id || x.skin)).size, BEUTEL.auswahl);
    const sel = inhalt.map((x) => (x.skin ? 'skin' : ITEMS.find((d) => d.id === x.id).seltenheit));
    assert.ok(sel.some((x) => x !== 'selten'));
    for (const x of inhalt.filter((y) => y.skin)) assert.ok(['borga', 'eule'].includes(SKIN[x.skin].ziel));
    if (sel.includes('skin')) zahl.skin++;
    if (sel.includes('legendaer')) zahl.legendaer++;
  }
  assert.ok(zahl.skin > 4000 * BEUTEL.skin * 0.8 && zahl.skin < 4000 * BEUTEL.skin * 1.2, 'Skins ' + zahl.skin);
  assert.ok(zahl.legendaer > 4000 * BEUTEL.legendaer * 0.8 && zahl.legendaer < 4000 * BEUTEL.legendaer * 1.2, 'legendär ' + zahl.legendaer);
  // Ohne mögliche Skins kommt keiner
  for (let i = 0; i < 300; i++) assert.ok(packeBeutel({ pool, legendaer, skins: [] }, rng).every((x) => !x.skin));
});

test('Skins: einer für jeden Helden und jedes Tier, nur für die laufende Reise, Bilder mit Skin-id', () => {
  const helden = json('heroes.json').helden.map((h) => h.id), tiere = json('begleiter.json').begleiter.map((b) => b.id);
  for (const id of helden) assert.ok(SKINS.some((s) => s.fuer === 'held' && s.ziel === id), id);
  for (const id of tiere) assert.ok(SKINS.some((s) => s.fuer === 'tier' && s.ziel === id), id);
  for (const s of SKINS) { assert.ok(s.id.startsWith(s.ziel + '-')); assert.match(s.platzhalter, /drop-shadow/); assert.ok(s.text.endsWith('.')); }
  const run = { hero: 'eadrun', begleiter: 'igel' };
  assert.deepEqual(moeglicheSkins(run).map((s) => s.id).sort(), ['eadrun-sonnenross', 'igel-kristall']);
  run.skins = { held: 'eadrun-sonnenross' };
  assert.deepEqual(moeglicheSkins(run).map((s) => s.id), ['igel-kristall']);
  assert.equal(skinFuer(run, 'eadrun').id, 'eadrun-sonnenross');
  assert.equal(skinFuer(run, 'igel'), null);
  const da = new Set(['kampf/eadrun-sonnenross', 'laufen/tier-igel-kristall']);
  assert.equal(mitSkin(run, 'kampf/eadrun', (n) => da.has(n)), 'kampf/eadrun-sonnenross');
  assert.equal(mitSkin(run, 'kampf2/eadrun', (n) => da.has(n)), 'kampf2/eadrun'); // noch nicht gemalt: das normale Bild
  assert.equal(mitSkin(run, 'kampf/borga', (n) => da.has(n)), 'kampf/borga');
  run.skins.tier = 'igel-kristall';
  assert.equal(mitSkin(run, 'laufen/tier-igel', (n) => da.has(n)), 'laufen/tier-igel-kristall');
  assert.equal(mitSkin({}, 'eadrun', () => true), 'eadrun');
});

test('Runenbeutel: Dateien im Service Worker, Antworten zählen in merkeAntwort', () => {
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  for (const f of ['js/runenbeutel.js', 'js/runenbeutel-ui.js', 'js/skins.js']) assert.ok(sw.includes(`'${f}'`), f);
  assert.match(readFileSync(new URL('../js/fortschritt.js', import.meta.url), 'utf8'), /zaehleBeutel\(run, richtig, ersterVersuch\)/);
});
