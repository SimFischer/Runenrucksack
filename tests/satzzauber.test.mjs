// Satzzauber: Deutung der Sätze (wer tut was mit wem), Karten je Stufe, Wirkung im Kampf, Balance
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { zauberKarten, deute, erklaerung, satzText, loesung, wirke, zauberAn, HELFER, ZAUBER } from '../js/satzzauber.js';
import { seededRng } from '../js/logic.js';
import { prepareData, simulateMany, summarize } from '../js/sim.js';

const json = (f) => JSON.parse(readFileSync(new URL('../' + f, import.meta.url)));
const n = (text, wer, faelle, plural = false) => ({ text, wer, faelle, plural });
const fuchs = n('der Fuchs', 'helfer', ['nom']), denFuchs = n('den Fuchs', 'helfer', ['akk']), eule = n('die Eule', 'helfer', ['nom', 'akk']), raben = n('die Raben', 'helfer', ['nom', 'akk'], true);
const ork = n('der Ork', 'ork', ['nom']), denOrk = n('den Ork', 'ork', ['akk']), demOrk = n('dem Ork', 'ork', ['dat']), mich = n('mich', 'ich', ['akk']), mir = n('mir', 'ich', ['dat']);
const v = (text, wirkung, fall = 'akk', plural = false) => ({ text, wirkung, fall, plural, grund: text });
const beisst = v('beißt', 'schaden'), beissen = v('beißen', 'schaden', 'akk', true), schuetzt = v('beschützt', 'block'), hilft = v('hilft', 'heilung', 'dat');

test('Der Fall entscheidet, nicht die Stellung', () => {
  for (const [a, b, um] of [[fuchs, denOrk, false], [denOrk, fuchs, true]]) {
    const d = deute(a, beisst, b);
    assert.ok(d.gueltig && d.hilft && d.subjekt === fuchs && d.umgestellt === um);
  }
  for (const [a, b] of [[denFuchs, ork], [ork, denFuchs], [eule, ork], [ork, eule], [mich, ork]]) {
    const d = deute(a, beisst, b);
    assert.ok(d.gueltig && !d.hilft && d.subjekt === ork, 'der Ork ist der Täter');
  }
  assert.ok(deute(denOrk, beisst, eule).hilft);
  assert.ok(deute(mich, schuetzt, eule).hilft);
  assert.ok(deute(mir, hilft, fuchs).hilft);
});
test('Wer den Ork beschützt oder sich selbst beißen lässt, bekommt keine Hilfe, aber einen richtigen Satz', () => {
  for (const d of [deute(fuchs, schuetzt, denOrk), deute(fuchs, beisst, mich), deute(fuchs, beisst, denFuchs)]) assert.ok(d.gueltig && !d.hilft);
});
test('Falsche Sätze: mit passendem Grund', () => {
  for (const [a, vb, b, grund] of [
    [fuchs, beisst, ork, 'zweiNominative'], [denFuchs, beisst, denOrk, 'keinNominativ'], [mich, schuetzt, denFuchs, 'keinNominativ'],
    [raben, beisst, denOrk, 'zahl'], [denOrk, beisst, raben, 'zahl'], [fuchs, beissen, denOrk, 'zahl'],
    [fuchs, beisst, demOrk, 'fall'], [eule, beisst, demOrk, 'fall'], [fuchs, hilft, mich, 'fall'], [mich, hilft, eule, 'fall'],
  ]) {
    const d = deute(a, vb, b);
    assert.equal(d.gueltig, false, satzText(a, vb, b));
    assert.equal(d.grund, grund, satzText(a, vb, b));
    assert.ok(erklaerung(d, vb).length > 20 && !/undefined/.test(erklaerung(d, vb)));
  }
  assert.ok(deute(raben, beissen, denOrk).hilft);
});
test('Karten: auf jeder Stufe immer lösbar, für jede Wirkung gibt es einen richtigen Satz', () => {
  for (const stufe of [1, 2, 3]) for (let s = 1; s <= 400; s++) {
    const k = zauberKarten(stufe, 'Ork', seededRng(s));
    const l = loesung(k), d = deute(l.erst, l.verb, l.zweit);
    assert.ok(d.hilft && d.umgestellt, satzText(l.erst, l.verb, l.zweit));
    for (const w of new Set(k.verben.map((x) => x.wirkung))) {
      const geht = k.verben.filter((x) => x.wirkung === w).some((vb) => k.nomen.some((a) => k.nomen.some((b) => a !== b && deute(a, vb, b).hilft)));
      assert.ok(geht, `${stufe} ${w}`);
    }
    for (const vb of k.verben) for (const a of k.nomen) for (const b of k.nomen) if (a !== b) assert.ok(!/undefined/.test(erklaerung(deute(a, vb, b), vb)));
    assert.ok(k.nomen.length <= 7 && k.verben.length <= 4);
    if (stufe === 1) assert.ok(!k.plural && k.helfer.nom.startsWith('der ') && !k.nomen.some((x) => x.faelle.includes('dat')));
  }
});
test('Für jeden Helfer ist das Bild da', () => {
  for (const h of HELFER) assert.ok(existsSync(new URL(`../assets/${h.bild[0] === 'figur' ? `figur-${h.bild[1]}` : `ui/${h.bild[0]}/${h.bild[1]}`}.webp`, import.meta.url)), h.id);
});
test('Wirkung: Schaden kann den Kampf beenden, Heilung und Block haben Grenzen', () => {
  const kampf = () => ({ result: null, sides: { player: { hp: 50, maxHp: 100, block: 45 }, enemy: { hp: 10, maxHp: 100, betaeubt: 1 } }, checkEnd() { if (this.sides.enemy.hp <= 0) this.result = 'win'; } });
  let b = kampf(); wirke(b, 'schaden', 1); assert.equal(b.result, 'win');
  b = kampf(); wirke(b, 'heilung', 1.25); assert.equal(b.sides.player.hp, 70);
  b = kampf(); wirke(b, 'block', 1); assert.equal(b.sides.player.block, 50);
  b = kampf(); wirke(b, 'betaeubung', 1.25); assert.equal(b.sides.enemy.betaeubt, 2);
});
test('Nur wenn die Fälle eingeschaltet sind, ab Tag 2 und nicht im Tutorial', () => {
  assert.ok(zauberAn({ day: 2 }, null));
  assert.ok(!zauberAn({ day: 1 }, null));
  assert.ok(!zauberAn({ day: 5, tutorial: true }, null));
  assert.ok(!zauberAn({ day: 5 }, { themen: { faelle: 0 } }));
});
test('Balance: Mit Satzzauber bleibt die Reise ungefähr so schwer wie ohne', (t) => {
  const H = json('heroes.json');
  const data = prepareData({
    items: json('items.json').items, recipes: json('recipes.json'), regions: json('regions.json').gebiete, enemies: json('enemies.json').gegner, heroes: H.helden, fates: H.schicksalsrunen,
    encounters: json('encounters.json'), exercises: json('exercises.json'), begleiter: json('begleiter.json').begleiter, botschaften: json('botschaften.json').briefe,
    satzschmiede: json('satzschmiede.json'), wortschatz: json('wortschatz.json'), pakete: json('gegenstandspakete.json'),
  });
  for (const strategie of ['zufall', 'gut']) {
    const r = {};
    for (const zauber of [false, true]) {
      r[zauber] = summarize(simulateMany(data, 500, 11, { strategie, bestand: 'alles', wege: true, zauber }));
      t.diagnostic(`${strategie} ${zauber ? 'mit' : 'ohne'} Satzzauber: ${r[zauber].siegeDurchschnitt.toFixed(2)} Siege, Reise ${r[zauber].reiseGeschafft} %`);
    }
    assert.ok(Math.abs(r.true.siegeDurchschnitt - r.false.siegeDurchschnitt) <= 0.8, `${strategie}: Siege`);
    assert.ok(Math.abs(r.true.reiseGeschafft - r.false.reiseGeschafft) <= 12, `${strategie}: Reise`);
  }
  assert.ok(ZAUBER.ausgleich > 1);
});
