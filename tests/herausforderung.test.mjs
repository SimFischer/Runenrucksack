// Wütende Orks (js/herausforderung.js): starke Rucksäcke bekommen knappe Kämpfe, schwache merken nichts davon.
// Dazu die Hänger im Tutorial, die am 16.12.2026 beim Durchspielen aufgefallen sind.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeFighter, Battle, runToEnd } from '../js/battle.js';
import { orkKraft, orkSchwaeche, kraftMax, VORSPRUNG } from '../js/herausforderung.js';
import { checkStep } from '../js/tutorial-logic.js';

const json = (f) => JSON.parse(readFileSync(new URL('../' + f, import.meta.url)));
const DEFS = Object.fromEntries(json('items.json').items.map((d) => [d.id, d]));
const bau = (ids, opts = {}) => makeFighter('x', ids.map((id, i) => ({ uid: i + 1, id, x: i, y: 0, rot: 0 })), DEFS, 5, { rng: () => 0.99, ...opts });
const stark = () => bau(['schwert', 'axt', 'schwert', 'axt', 'schild']), schwach = () => bau(['dolch']);

test('Ein starker Rucksack trifft auf einen wütenden Ork, und der Kampf wird knapp', () => {
  const gegner = (kraft) => bau(['schwert', 'schild'], { kraft });
  const k = orkKraft(stark, gegner, 'nacht', 5, () => 0.5);
  assert.ok(k > 1.2, `Kraft ${k}`);
  const rest = (kraft) => { const b = new Battle(stark(), gegner(kraft)); runToEnd(b); return [b.sides.player.hp / b.sides.player.maxHp, b.time]; };
  assert.ok(rest(k)[0] < rest(1)[0] - 0.1, 'bleibt weniger Leben übrig');
  assert.ok(rest(k)[1] > rest(1)[1], 'dauert länger');
});

test('Ein schwacher Rucksack merkt nichts, und am ersten Tag bleibt es sanft', () => {
  assert.equal(orkKraft(schwach, (kraft) => bau(['schwert', 'axt'], { kraft }), 'nacht', 5, () => 0.5), 1);
  assert.ok(orkKraft(stark, (kraft) => bau(['dolch'], { kraft }), 'nacht', 1, () => 0) <= kraftMax(1));
  assert.ok(VORSPRUNG.minispiel[0] + VORSPRUNG.minispiel[1] < 0, 'unterwegs lohnt sich Ausweichen');
});

test('Tutorial: Schwert schon ausgewählt – das Antippen dreht es, und es geht trotzdem weiter', () => {
  const schritt = json('tutorial.json').schritte.find((s) => s.id === 'info');
  assert.deepEqual(checkStep(schritt, { items: [] }, DEFS, {}, { typ: 'drehen', id: 'schwert' }), { ok: true });
  assert.deepEqual(checkStep(schritt, { items: [] }, DEFS, {}, { typ: 'auswahl', id: 'schwert' }), { ok: true });
});

test('Tutorial: Was im Lager landet, kommt zurück in den Laden (das Lager ist in diesen Schritten gesperrt)', () => {
  for (const s of json('tutorial.json').schritte) for (const f of s.falsch || []) {
    if (f.wenn.bereich === 'store' && !s.ziel.includes('lager')) assert.ok(f.zuruecksetzen, s.id);
  }
});

test('Unterwegs hilft eine richtige Aufgabe immer: starke Rucksäcke brauchen weniger, bei ganz schwachen flieht der Ork', () => {
  const ork = () => bau(['schwert', 'schild']);
  const s = orkSchwaeche(stark, ork), w = orkSchwaeche(schwach, ork);
  assert.equal(s, 0.35);
  assert.ok(w > s && w <= 1, `schwach: ${w}`);
  assert.equal(orkSchwaeche(schwach, () => bau(['axt', 'axt', 'schwert', 'schwert', 'schild', 'schild'], { kraft: 4 })), 1);
});
