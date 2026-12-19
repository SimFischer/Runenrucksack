// Artefakte (js/artefakte.js) und Mindest-Kampfdauer (js/herausforderung.js)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { artefaktAngebot, nimmArtefakt, artefaktKontext, ARTEFAKT_WAHL } from '../js/artefakte.js';
import { Battle, makeFighter, runToEnd } from '../js/battle.js';
import { dauerFaktor, verlaengere, DAUER } from '../js/herausforderung.js';
import { newRun, finishBattle, seededRng } from '../js/logic.js';
import { playerContext, evaluateBag } from '../js/mods.js';

const lies = (f) => JSON.parse(readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
const A = lies('artefakte.json').artefakte;
const itemData = lies('items.json'), ITEMS = itemData.items, REGIONS = lies('regions.json').gebiete;
const DEFS = Object.fromEntries(ITEMS.map((d) => [d.id, d]));
const SYMBOLE = ['brand', 'gift', 'kaelte', 'betaeubung', 'block', 'heilung', 'tempo', 'glueck', 'herz', 'kampf', 'stern', 'buch', 'eule', 'gold', 'truhe', 'wuerfel'];

test('Artefakte: Daten vollständig, Bilder vorhanden, Texte kindgerecht', () => {
  assert.ok(A.length >= 20);
  assert.equal(new Set(A.map((a) => a.id)).size, A.length);
  for (const a of A) {
    assert.ok(['gewoehnlich', 'selten', 'legendaer'].includes(a.seltenheit), a.id);
    assert.ok(a.text.endsWith('.') && a.text.length < 140, a.id);
    if (a.symbol.startsWith('item:')) assert.ok(DEFS[a.symbol.slice(5)], a.id + ' ' + a.symbol);
    else assert.ok(SYMBOLE.includes(a.symbol), a.id + ' ' + a.symbol);
  }
});

test('Angebot: drei verschiedene, ohne eigene; legendäre nur nach Anführern', () => {
  const rng = seededRng(7);
  for (let i = 0; i < 40; i++) {
    const w = artefaktAngebot(A, { artefakte: ['klee'] }, false, rng);
    assert.equal(w.length, ARTEFAKT_WAHL);
    assert.equal(new Set(w).size, 3);
    assert.ok(!w.some((a) => a.id === 'klee' || a.seltenheit === 'legendaer'));
    const g = artefaktAngebot(A, {}, true, rng);
    assert.notEqual(g[0].seltenheit, 'gewoehnlich');
  }
});

test('Nehmen: Gold, Würfel und Rucksack wirken sofort oder jeden Morgen', () => {
  const run = newRun(ITEMS, REGIONS, {});
  const felder = run.bagCells.length;
  for (const id of ['geldbeutel', 'zinsstein', 'gluckswuerfel', 'zauberfaden']) nimmArtefakt(run, A.find((a) => a.id === id));
  assert.equal(run.bagCells.length, felder + 2);
  assert.equal(run.freiWuerfe, 1);
  run.gold = 40;
  const vorher = run.gold;
  const ohne = newRun(ITEMS, REGIONS, {}); ohne.gold = 40;
  finishBattle(run, ITEMS, REGIONS, true, 'Ork'); finishBattle(ohne, ITEMS, REGIONS, true, 'Ork');
  assert.equal(run.gold - vorher, ohne.gold - 40 + 3 + 4);
});

test('Kontext und Nachbarn: Banner der Sippe stärkt gleiche Kräfte nebeneinander', () => {
  const run = { artefakte: ['sippenbanner', 'riesenguertel', 'klee', 'ewige-glut'], items: [] };
  const ctx = playerContext(run, { artefakte: A });
  assert.equal(ctx.lebenProzent, 30);
  assert.equal(ctx.glueck, 15);
  assert.ok(ctx.regeln.brandBleibt);
  const placed = [{ uid: 1, id: 'feuer', x: 0, y: 0, rot: 0 }, { uid: 2, id: 'feuer', x: 1, y: 0, rot: 0 }];
  const mit = evaluateBag(placed, DEFS, ctx), ohne = evaluateBag(placed, DEFS, playerContext({ items: [] }, { artefakte: A }));
  const wert = (i) => Object.values(i.get(1).def).filter((v) => typeof v === 'number').reduce((s, v) => s + v, 0);
  assert.ok(wert(mit) > wert(ohne));
  assert.ok(mit.get(1).boni.some((b) => b.includes('Banner der Sippe')));
});

test('Kampfregeln: Ewige Glut, Turmschild, Feder des Feuervogels', () => {
  const schwert = [{ uid: 1, id: 'schwert', x: 0, y: 0, rot: 0 }];
  const feuer = [{ uid: 1, id: 'feuer', x: 0, y: 0, rot: 0 }];
  const b = new Battle(makeFighter('A', schwert, DEFS, 3, { regeln: { brandBleibt: true, startBrand: 5 } }), makeFighter('B', feuer, DEFS, 3));
  b.advance(3.01);
  assert.equal(b.sides.enemy.brand, 5, 'Brand bleibt');
  const c = new Battle(makeFighter('A', schwert, DEFS, 3, { regeln: { wiederaufstehen: 0.5 } }), makeFighter('B', schwert, DEFS, 3));
  c.sides.player.hp = 1;
  c.hurt('player', c.sides.player, 50, 'schaden', [], true);
  assert.equal(c.sides.player.hp, Math.round(c.sides.player.maxHp * 0.5));
  assert.ok(c.sides.player.aufgestanden);
});

test('Mindest-Kampfdauer: ein übermächtiger Rucksack bekommt einen längeren Kampf', () => {
  const stark = [{ uid: 1, id: 'axt', x: 0, y: 0, rot: 0, stern: 4 }, { uid: 2, id: 'schwert', x: 2, y: 0, rot: 0, stern: 4 }];
  const schwach = [{ uid: 1, id: 'dolch', x: 0, y: 0, rot: 0 }];
  const sp = () => makeFighter('A', stark, DEFS, 2, { rng: seededRng(1) }), ge = () => makeFighter('B', schwach, DEFS, 2, { rng: seededRng(2) });
  const f = dauerFaktor(sp, ge);
  assert.ok(f > 1, 'Faktor ' + f);
  const p = sp(), e = ge();
  verlaengere([p, e], f);
  const b = new Battle(p, e);
  runToEnd(b);
  assert.equal(b.result, 'win');
  assert.ok(b.time >= DAUER.ziel * 0.6, 'Dauer ' + b.time);
});
