// Offline: Jede Skript-Datei und jede Datendatei, die das Spiel lädt, steht in der Liste des Service Workers.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { baue, swInhalt } from '../tools/packen.mjs';
import { SKINS } from '../js/skins.js';
const SKIN_IDS = SKINS.map((s) => s.id);

const datei = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const SW = datei('sw.js');
const liste = new Set([...SW.matchAll(/^\s+'([^']+)',?$/gm)].map((m) => m[1]));

function jsDateien(ordner) {
  return readdirSync(new URL('../' + ordner, import.meta.url), { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? jsDateien(`${ordner}/${e.name}`) : e.name.endsWith('.js') ? [`${ordner}/${e.name}`] : []);
}

test('Service Worker kennt alle Skripte und Daten', () => {
  // js/sim.js gehört nur zu den Tests (Balance-Simulation), nicht ins Spiel
  const fehlt = jsDateien('js').filter((f) => f !== 'js/sim.js' && !liste.has(f));
  const daten = [...datei('js/state.js').matchAll(/get\('([^']+\.json)'\)/g)].map((m) => m[1]);
  fehlt.push(...daten.filter((f) => !liste.has(f)));
  assert.deepEqual(fehlt, [], 'in sw.js ergänzen, dann node tools/packen.mjs');
});

test('Service Worker kennt Oberflächen-Bilder, Schriften und Stylesheets – aber nicht die Rohbilder', () => {
  const alle = (ordner) => readdirSync(new URL('../' + ordner, import.meta.url), { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? alle(`${ordner}/${e.name}`) : [`${ordner}/${e.name}`]);
  const noetig = [
    // Skins aus dem Runenbeutel (js/skins.js) lädt das iPad erst, wenn sie getragen werden: nicht vorab
    ...alle('assets/ui').filter((f) => f.endsWith('.webp') && !SKIN_IDS.some((id) => f.endsWith('/' + id + '.webp') || f.endsWith('/tier-' + id + '.webp'))),
    ...alle('schrift').filter((f) => /\.(woff2|css)$/.test(f)),
    ...[...datei('index.html').matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map((m) => m[1]),
  ];
  assert.deepEqual(noetig.filter((f) => !liste.has(f)), [], 'in sw.js ergänzen, dann node tools/packen.mjs');
  assert.ok(![...liste].some((f) => f.includes('assets/roh/')), 'Rohbilder gehören nicht in den Service Worker');
});

test('Die Pakete passen zu den Dateien (sonst bekämen die iPads einen alten Stand)', () => {
  const { STAND, KERN } = swInhalt(), pakete = baue();
  const soll = Object.fromEntries(Object.entries(pakete).map(([n, p]) => [n, p.summe]));
  assert.deepEqual(Object.fromEntries(Object.entries(STAND).map(([n, [summe]]) => [n, summe])), soll, 'node tools/packen.mjs aufrufen');
  const da = readdirSync(new URL('../pakete/', import.meta.url)).sort();
  assert.deepEqual(da, Object.values(pakete).map((p) => p.datei(p.summe)).sort(), 'node tools/packen.mjs aufrufen');
  for (const [n, p] of Object.entries(pakete)) assert.ok(readFileSync(new URL('../pakete/' + p.datei(p.summe), import.meta.url)).equals(p.daten), n);
  assert.ok(KERN.every((k) => STAND[k]));
});

test('Eine Klasse lädt mit wenigen Anfragen: höchstens 12 Pakete, und vor dem Lader lädt nichts einzeln', () => {
  assert.ok(Object.keys(swInhalt().STAND).length <= 12);
  const sofort = datei('index.html').replace(/<template[\s\S]*?<\/template>/g, '');
  assert.deepEqual(sofort.match(/<(img|script src|link rel="stylesheet")[^>]*>/g) || [], []);
});
