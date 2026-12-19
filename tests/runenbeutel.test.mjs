// Runenbeutel (js/runenbeutel.js), legendäre Skins (js/skins.js) und Skins im Heldencode (js/code.js)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BEUTEL, GEWICHT, zaehleBeutel, packeBeutel, beutelGeleert, schenkeBeutel } from '../js/runenbeutel.js';
import { SKINS, SKIN, SKIN_BITS, skinFuer, moeglicheSkins, skinGefunden, mitSkin, skinsZuZahl, zahlZuSkins } from '../js/skins.js';
import { heldencode, leseCode, ALPHABET, saeubern } from '../js/code.js';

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

test('Inhalt: alle Seltenheiten von gewöhnlich bis Skin, drei verschiedene Dinge, Skins selten', () => {
  const pool = ITEMS.filter((d) => ['gewoehnlich', 'selten', 'episch'].includes(d.seltenheit) && !d.freischaltung && d.art !== 'tasche');
  const legendaer = ITEMS.filter((d) => d.seltenheit === 'legendaer');
  const profil = { skins: [] }, run = { hero: 'borga', begleiter: 'eule' };
  const zahl = {}, N = 3000;
  for (let i = 0; i < N; i++) {
    const inhalt = packeBeutel({ pool, legendaer, skins: moeglicheSkins(profil, run) }, rng);
    assert.equal(inhalt.length, BEUTEL.auswahl);
    assert.equal(new Set(inhalt.map((x) => x.id || x.skin)).size, BEUTEL.auswahl);
    assert.ok(inhalt.filter((x) => x.skin).length <= 1);
    for (const x of inhalt) { const k = x.skin ? 'skin' : ITEMS.find((d) => d.id === x.id).seltenheit; zahl[k] = (zahl[k] || 0) + 1; }
  }
  const summe = Object.values(GEWICHT).reduce((a, b) => a + b, 0);
  for (const [k, w] of Object.entries(GEWICHT)) {
    const erwartet = (N * 3 * w) / summe;
    assert.ok(zahl[k] > erwartet * 0.75 && zahl[k] < erwartet * 1.25, `${k}: ${zahl[k]} statt etwa ${Math.round(erwartet)}`);
  }
  // Alle Skins gefunden: keiner mehr im Beutel
  const alle = { skins: SKINS.map((x) => x.id) };
  for (let i = 0; i < 300; i++) assert.ok(packeBeutel({ pool, legendaer, skins: moeglicheSkins(alle, run) }, rng).every((x) => !x.skin));
});

test('Skins: mehrere je Held, mindestens zwei je Tier, jeder mit eigenem Namen und Text', () => {
  const helden = json('heroes.json').helden.map((h) => h.id), tiere = json('begleiter.json').begleiter.map((b) => b.id);
  for (const id of helden) assert.ok(SKINS.filter((x) => x.fuer === 'held' && x.ziel === id).length >= 3, id);
  for (const id of tiere) assert.ok(SKINS.filter((x) => x.fuer === 'tier' && x.ziel === id).length >= 2, id);
  assert.ok(SKINS.length <= SKIN_BITS, 'zu viele Skins für den Heldencode');
  assert.equal(new Set(SKINS.map((x) => x.id)).size, SKINS.length);
  assert.equal(new Set(SKINS.map((x) => x.name)).size, SKINS.length);
  for (const x of SKINS) { assert.ok(x.id.startsWith(x.ziel + '-')); assert.match(x.platzhalter, /drop-shadow/); assert.ok(x.text.endsWith('.') || x.text.endsWith('!'), x.id); }
});

test('Skins gehören zum Profil: gefunden, getragen, gewechselt; Bilder mit Skin-id', () => {
  const profil = { skins: [], skinWahl: {} }, run = { hero: 'eadrun', begleiter: 'igel' };
  assert.equal(moeglicheSkins(profil, run).eigene.length, 5);
  skinGefunden(profil, 'eadrun-nachtreiterin', run); // eigener Held: gleich getragen
  skinGefunden(profil, 'borga-glutschmied', run); // andere Figur: nur in der Sammlung
  assert.deepEqual(profil.skins, ['eadrun-nachtreiterin', 'borga-glutschmied']);
  assert.equal(skinFuer(profil, 'eadrun').id, 'eadrun-nachtreiterin');
  assert.equal(skinFuer(profil, 'borga'), null);
  assert.ok(!moeglicheSkins(profil, run).alle.some((x) => profil.skins.includes(x.id)));
  assert.equal(skinFuer({ skins: [], skinWahl: { eadrun: 'eadrun-sonnenross' } }, 'eadrun'), null); // nicht gefunden: nicht tragbar
  const da = new Set(['kampf/eadrun-nachtreiterin', 'laufen/tier-igel-kristall']);
  assert.equal(mitSkin(profil, 'kampf/eadrun', (n) => da.has(n)), 'kampf/eadrun-nachtreiterin');
  assert.equal(mitSkin(profil, 'kampf2/eadrun', (n) => da.has(n)), 'kampf2/eadrun'); // noch nicht gemalt: das normale Bild
  skinGefunden(profil, 'igel-kristall', run);
  assert.equal(mitSkin(profil, 'laufen/tier-igel', (n) => da.has(n)), 'laufen/tier-igel-kristall');
  assert.equal(mitSkin({}, 'eadrun', () => true), 'eadrun');
});

test('Heldencode: ohne Skins 6 Zeichen, mit Skins 12; alles kommt zurück, Tippfehler und Dreher fallen auf', () => {
  assert.match(heldencode({ xp: 1234, tutorial: true }), /^[^-]{3}-[^-]{3}$/);
  for (let i = 0; i < 300; i++) {
    const skins = SKINS.filter(() => rng() < 0.3).map((x) => x.id);
    if (i === 0) skins.splice(0, skins.length, ...SKINS.map((x) => x.id)); // alle
    const profil = { xp: Math.floor(rng() * 5000), tutorial: rng() < 0.5, kapitel: 1 + Math.floor(rng() * 3), skins };
    const code = heldencode(profil);
    const r = leseCode(code);
    assert.equal(r.xp, profil.xp); assert.equal(r.tutorial, profil.tutorial);
    assert.deepEqual([...r.skins].sort(), [...skins].sort());
    if (!skins.length) continue;
    assert.match(code, /^([^-]{3}-){3}[^-]{3}$/);
    const roh = saeubern(code);
    for (let k = 0; k < roh.length; k++) { // jeder einzelne Tippfehler
      const falsch = roh.slice(0, k) + ALPHABET[(ALPHABET.indexOf(roh[k]) + 1 + Math.floor(rng() * 30)) % 31] + roh.slice(k + 1);
      assert.throws(() => leseCode(falsch), undefined, falsch);
    }
    for (let k = 0; k < roh.length - 1; k++) if (roh[k] !== roh[k + 1]) { // jeder Dreher zweier Nachbarn
      assert.throws(() => leseCode(roh.slice(0, k) + roh[k + 1] + roh[k] + roh.slice(k + 2)));
    }
    assert.throws(() => leseCode(roh.slice(0, 9)));
  }
  assert.deepEqual(zahlZuSkins(skinsZuZahl(['igel-ritter', 'borga-glutschmied'])), ['borga-glutschmied', 'igel-ritter']);
});

test('Runenbeutel: Dateien im Service Worker, Antworten zählen in merkeAntwort', () => {
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  for (const f of ['js/runenbeutel.js', 'js/runenbeutel-ui.js', 'js/skins.js']) assert.ok(sw.includes(`'${f}'`), f);
  assert.match(readFileSync(new URL('../js/fortschritt.js', import.meta.url), 'utf8'), /zaehleBeutel\(run, richtig, ersterVersuch\)/);
});

test('Fund in den begehbaren Welten: ein geschenkter Beutel nimmt keine Runen weg, zwei warten nacheinander', () => {
  const run = { beutel: { an: 2, offen: 0 } };
  schenkeBeutel(run);
  assert.equal(run.beutel.bereit, true);
  assert.equal(run.beutel.an, BEUTEL.runen, 'zum Öffnen leuchten alle Runen');
  schenkeBeutel(run); // zweiter Fund, während der erste noch wartet
  assert.equal(run.beutel.extra, 1);
  beutelGeleert(run);
  assert.equal(run.beutel.bereit, true, 'der zweite Beutel wartet');
  assert.equal(run.beutel.extra, undefined);
  beutelGeleert(run);
  assert.equal(run.beutel.bereit, false);
  assert.equal(run.beutel.an, 2, 'die zwei Runen von vorher leuchten wieder');
  assert.equal(run.beutel.offen, 2);
  // Ein verdienter Beutel (fünf Runen) setzt danach auf null zurück
  for (let i = 0; i < BEUTEL.runen; i++) zaehleBeutel(run, true, true);
  beutelGeleert(run);
  assert.equal(run.beutel.an, 0);
  // Im Tutorial gibt es keine Beutel
  const t = { tutorial: true };
  schenkeBeutel(t);
  assert.equal(t.beutel, undefined);
  // Das Minispiel verschenkt Beutel bei Brücke, Schwert und in der Mine und zählt die Runen-Antworten
  const mini = readFileSync(new URL('../js/minispiel.js', import.meta.url), 'utf8');
  assert.equal((mini.match(/findeBeutel\(\)/g) || []).length - 1, 3, "Brücke, Schwert, Mine (ohne die Definition)");
  assert.match(mini, /beutelRune\(true, !s\.fehler\)/);
});
