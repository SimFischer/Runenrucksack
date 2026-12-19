// Glutstufen und Endlos-Wacht (js/glut.js)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GLUT, GLUT_MAX, glutWerte, glutKraft, glutNachSieg, glutGewicht, wachtKraft, istWaechter, starteWacht, wachtGegner, merkeWacht, wachtMoeglich } from '../js/glut.js';
import { newRun, finishBattle, preisVon, wuerfelPreis, herzenMax, CFG } from '../js/logic.js';

const items = JSON.parse(readFileSync(new URL('../items.json', import.meta.url), 'utf8'));
const ITEMS = items.items || items;
const kapitel = JSON.parse(readFileSync(new URL('../regions.json', import.meta.url), 'utf8'));
const REGIONS = kapitel.gebiete;

test('Glut: zehn Stufen, jede mit Text, Erschwernisse zählen zusammen', () => {
  assert.equal(GLUT.length, GLUT_MAX + 1);
  for (let g = 1; g <= GLUT_MAX; g++) assert.ok(GLUT[g].text.endsWith('.'));
  assert.equal(glutWerte(0).ork, 0);
  assert.equal(glutWerte(2).preis, 1);
  assert.equal(glutWerte(10).herzen, -1);
  assert.ok(glutKraft({ glut: 10 }, 'boss') > glutKraft({ glut: 10 }, 'nacht'));
  assert.equal(glutKraft({ glut: 5, woche: { seed: 1 } }), 1, 'Rune der Woche ohne Glut');
});

test('Glut im Lauf: Startgold, Herzen, Preise, Würfeln, Einkommen', () => {
  const r0 = newRun(ITEMS, REGIONS, {}), r = newRun(ITEMS, REGIONS, { glut: 9 });
  assert.equal(r.glut, 9);
  assert.equal(r.gold, r0.gold - 4);
  assert.equal(r.hearts, CFG.hearts - 1);
  assert.equal(herzenMax(r), CFG.hearts - 1);
  const def = ITEMS.find((d) => d.art === 'traeger');
  assert.equal(preisVon(r, def), preisVon(r0, def) + 1);
  assert.equal(wuerfelPreis(r), wuerfelPreis(r0) + 1);
  const g0 = r0.gold, g = r.gold;
  finishBattle(r0, ITEMS, REGIONS, true, 'Ork'); finishBattle(r, ITEMS, REGIONS, true, 'Ork');
  assert.equal(r.gold - g, r0.gold - g0 - 1);
});

test('Glut: Sieg schaltet die nächste Stufe frei, nur auf der höchsten', () => {
  const p = {};
  assert.equal(glutNachSieg(p, { over: 'won', glut: 0 }), 1);
  assert.equal(glutNachSieg(p, { over: 'won', glut: 0 }), 0);
  assert.equal(glutNachSieg(p, { over: 'lost', glut: 1 }), 0);
  assert.equal(glutNachSieg(p, { over: 'won', glut: 1, woche: {} }), 0);
  assert.equal(glutNachSieg(p, { over: 'won', glut: 1 }), 2);
  const gw = glutGewicht({ gewoehnlich: 38, selten: 32, episch: 20, legendaer: 7, skin: 3 }, 10);
  assert.ok(gw.skin > 3 && gw.legendaer > 7);
});

test('Endlos-Wacht: Tag bleibt, Nächte zählen, Wächter jede fünfte Nacht, Ende ohne Herzen', () => {
  const run = newRun(ITEMS, REGIONS, {});
  run.day = REGIONS.at(-1).tage[1];
  finishBattle(run, ITEMS, REGIONS, true, 'Anführer');
  assert.equal(run.over, 'won');
  assert.ok(wachtMoeglich(run));
  starteWacht(run, herzenMax(run));
  assert.equal(run.over, null);
  const tag = run.day;
  for (let i = 0; i < 4; i++) finishBattle(run, ITEMS, REGIONS, true, 'Ork');
  assert.equal(run.day, tag);
  assert.equal(run.wacht.nacht, 4);
  assert.ok(istWaechter(5) && !istWaechter(4));
  const reg = REGIONS.at(-1), enemies = JSON.parse(readFileSync(new URL('../enemies.json', import.meta.url), 'utf8'));
  const E = enemies.gegner;
  assert.equal(wachtGegner(run, reg, E).id, reg.boss);
  run.wacht.waechterHeute = true;
  finishBattle(run, ITEMS, REGIONS, true, 'Wächter');
  assert.equal(run.wacht.beutel, 1);
  assert.ok(wachtKraft(20) > wachtKraft(10) * 1.5);
  while (run.hearts > 0) finishBattle(run, ITEMS, REGIONS, false, 'Ork');
  assert.equal(run.over, 'wacht');
  const p = { wachtRekord: 3 };
  assert.equal(merkeWacht(p, run), true);
  assert.equal(p.wachtRekord, 5);
  assert.equal(merkeWacht(p, run), false);
});

test('Wacht und Glut sind im Spiel verdrahtet', () => {
  const b = readFileSync(new URL('../js/battle-ui.js', import.meta.url), 'utf8');
  assert.match(b, /run\.wacht \? wachtKraft\(wachtNacht\(run\)\)/);
  const m = readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
  assert.match(m, /wacht: wachtMoeglich\(G\.run\) \? beginneWacht : null/);
  assert.match(m, /glut: extra\.woche \? 0 :/);
});

test('Schritt für Schritt: Artefakte ab der zweiten Reise, Wacht nach dem ersten Sieg, immer ein nächstes Ziel', async () => {
  const { artefakteFrei, wachtFrei, neueStufen, naechstesZiel } = await import('../js/glut.js');
  const p = { stats: {} };
  assert.ok(!artefakteFrei(p) && !wachtFrei(p));
  assert.match(naechstesZiel(p), /erste Reise/);
  const vorher = { artefakte: artefakteFrei(p), wacht: wachtFrei(p) };
  assert.deepEqual(neueStufen(p, { over: 'lost' }, vorher), { artefakte: true, wacht: false });
  assert.ok(artefakteFrei(p) && !wachtFrei(p));
  assert.match(naechstesZiel(p), /ganze Reise/);
  assert.deepEqual(neueStufen(p, { over: 'won' }, { artefakte: true, wacht: false }), { artefakte: false, wacht: true });
  p.glutFrei = 1;
  assert.match(naechstesZiel(p), /Glut 1/);
  assert.deepEqual(neueStufen(p, { over: 'won', tutorial: true }, { artefakte: true, wacht: true }), {}, 'Tutorial zählt nicht');
});
