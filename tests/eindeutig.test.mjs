// Eine richtige Antwort darf nie als falsch gelten: einzelne Wörter ohne Satz müssen eindeutig groß oder klein sein
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { erzeugeInhalt, mitRegeln } from '../js/aufgaben/themen.js';
import { FORMATE } from '../js/aufgaben/formate/index.js';

const json = (f) => JSON.parse(readFileSync(new URL('../' + f, import.meta.url)));
const themen = json('themen.json'), ws = mitRegeln(json('wortschatz.json'), themen);
const ctx = () => ({ ws, rng: Math.random, felder: [], benutzt: new Set() });
const infinitive = new Set(ws.verben.map((v) => v.infinitiv));
const verbformen = new Set(ws.verben.flatMap((v) => [v.infinitiv, v.praeteritum, v.partizip, ...Object.values(v.praesens), v.infinitiv.replace(/e?n$/, ''), v.infinitiv.replace(/n$/, '')]));
const nomen = new Set(ws.nomen.flatMap((n) => [n.wort.toLowerCase(), n.plural?.toLowerCase()]));
const adjektive = new Set(ws.adjektive.map((a) => a.positiv));

test('Groß oder klein, Stufe 1: keine Grundform (das Weinen, die Fragen) und kein Wort, das es groß und klein gibt', () => {
  for (let i = 0; i < 1500; i++) {
    const a = erzeugeInhalt(themen, 'grossklein', 1, ctx(), i % 2 ? 'auswahl' : 'sortieren');
    const gross = a.karten ? a.karten.filter((k) => k.kiste === 'gross').map((k) => k.text) : [a.richtig];
    const klein = a.karten ? a.karten.filter((k) => k.kiste === 'klein').map((k) => k.text) : a.optionen.filter((o) => o !== a.richtig);
    assert.ok(gross.length && klein.length === 3);
    for (const w of klein) { assert.ok(!infinitive.has(w), `${w}: auch „das ${w}“`); assert.ok(!nomen.has(w), `${w}: auch ein Nomen`); }
    for (const w of gross) assert.ok(!verbformen.has(w) && !adjektive.has(w), `${w}: auch klein möglich`);
  }
});

test('Doppelformen: glatter und glätter zählen beim Eintippen beide; „sie“ ist als Mehrzahl gekennzeichnet', () => {
  let n = 0;
  for (let i = 0; i < 4000; i++) {
    const a = erzeugeInhalt(themen, 'steigerung', 1 + (i % 3), ctx(), 'eintippen');
    if (a.format !== 'eintippen') continue;
    for (const x of a.auch || []) { n++; assert.ok(FORMATE.eintippen.pruefe(a, x).richtig, x); }
    assert.ok(FORMATE.eintippen.pruefe(a, a.loesung).richtig);
  }
  assert.ok(n > 0);
  for (let i = 0; i < 400; i++) assert.ok(!/ sie … /.test(erzeugeInhalt(themen, 'personalformen', 3, ctx(), 'eintippen').frage));
});
