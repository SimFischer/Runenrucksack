// Kapitel 2: Freischaltung, Tage, Lieblingsstücke, Laternen, Heldencode und Schwierigkeit
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { enemyPool, shopPool, attachTasche, newRun, finishBattle, seededRng, KAPITEL2, CFG, pickEnemy, income, baseHp } from '../js/logic.js';
import { kapitelFrei, tagImKapitel, tageImKapitel, lieblingsAuswahl, merkeRucksack, wertVon, zuendeAn, lichtHeute, lichtFaktor, steineHeute, mauerBlock, MAUER, LICHT, LIEBLINGE } from '../js/kapitel.js';
import { neuesProfil, laufAbschluss, merkeAntwort } from '../js/fortschritt.js';
import { heldencode, leseCode, klassenCode, leseKlassenCode, registryAus } from '../js/code.js';
import { erzeugeWege, wahlAn, geheWeg, ergaenzeWege } from '../js/wege.js';
import { evaluateBag, playerContext } from '../js/mods.js';
import { prepareData, simulateMany, simulateRun, summarize } from '../js/sim.js';

const json = (f) => JSON.parse(readFileSync(new URL('../' + f, import.meta.url)));
const H = json('heroes.json'), R = json('regions.json'), K2 = R.kapitel[0].gebiete, ENEMIES = json('enemies.json').gegner, REG = registryAus(json('registry.json'));
const data = prepareData({
  items: json('items.json').items, recipes: json('recipes.json'), regions: R.gebiete, kapitel2: K2, enemies: ENEMIES, heroes: H.helden, fates: H.schicksalsrunen,
  encounters: json('encounters.json'), exercises: json('exercises.json'), begleiter: json('begleiter.json').begleiter, botschaften: json('botschaften.json').briefe,
  satzschmiede: json('satzschmiede.json'), wortschatz: json('wortschatz.json'), pakete: json('gegenstandspakete.json'),
});

test('Kapitel 2 wird frei: nach einem Sieg in Kapitel 1, durch den Heldencode oder die Lehrkraft', () => {
  const p = neuesProfil();
  assert.ok(kapitelFrei(p, 1) && !kapitelFrei(p, 2));
  assert.ok(kapitelFrei({ ...p, klasse: { themen: {}, kapitel: 2 } }, 2));
  laufAbschluss(p, { wins: 8, over: 'lost' }, { achievements: json('achievements.json') });
  assert.ok(!kapitelFrei(p, 2), 'verloren: noch zu');
  laufAbschluss(p, { wins: 8, over: 'won' }, { achievements: json('achievements.json') });
  assert.ok(kapitelFrei(p, 2));
  const c = leseCode(heldencode(p), REG);
  assert.equal(c.kapitel, 2);
  assert.equal(c.xp, p.xp);
  assert.equal(leseCode(heldencode({ ...neuesProfil(), xp: 500 }), REG).kapitel, undefined);
  for (const einst of [{ kapitel: 2 }, { wege: false, kapitel: 2 }, { wege: false }, {}]) {
    const { themen, ...rest } = leseKlassenCode(klassenCode({ themen: {}, ...einst }, REG), REG);
    assert.deepEqual(rest, einst);
  }
});

test('Ein Lauf in Kapitel 2: zehn Tage, Rätseltor am Anfang, Minispiel in der Mine, Drachenwurm und Kriegsherr', () => {
  for (let s = 1; s <= 60; s++) {
    const run = newRun(data.items, K2, { hero: H.helden[0], rng: seededRng(s), wege: erzeugeWege(seededRng(s), s % 2 === 0, 2) });
    assert.equal(tagImKapitel(run.day), 1);
    assert.equal(run.hearts, KAPITEL2.herzen);
    assert.deepEqual(run.queue, ['gebiet', 'unterklasse', 'tor']);
    let runen = 0;
    for (let d = 1; d <= 10; d++) {
      const id = pickEnemy(run.day, K2, ENEMIES, seededRng(s)).id;
      assert.equal(id === 'drachenwurm', d === 5);
      assert.equal(id === 'kriegsherr', d === 10);
      assert.equal(!!run.dunkel, d <= 5);
      assert.equal(!!run.mauer, d > 5);
      if (d === 3) run.hearts = 1;
      if (d === 6) assert.equal(run.hearts, KAPITEL2.herzen, 'in Aldamar sind alle Herzen wieder da');
      runen += run.queue.includes('runen') ? 1 : 0;
      if (run.queue.includes('weg')) geheWeg(run, wahlAn(run.wege, run.day)[0].bahn);
      assert.ok(!run.queue.includes('weg'));
      finishBattle(run, data.items, K2, true, 'Ork', seededRng(s + d));
    }
    assert.equal(run.over, 'won');
    assert.equal(runen, 1);
  }
  assert.equal(tageImKapitel(K2), 10);
  assert.ok(income(11) < income(15) && baseHp(11) < baseHp(15) && baseHp(15) <= baseHp(10));
  assert.equal(newRun(data.items, R.gebiete, {}).gold, CFG.startGold, 'Kapitel 1 bleibt, wie es war');
});

test('Lieblingsstücke: aus dem letzten Rucksack mit Sternen und Sockeln, sonst acht Leihgaben', () => {
  const run = { hero: 'borga', unterklasse: null, begleiter: 'igel', items: [
    { id: 'axt', area: 'bag', stern: 3, sockel: { siegel: 'siegel-die', runen: [] } }, { id: 'helm', area: 'bag' }, { id: 'brot', area: 'bag', stern: 2 },
    { id: 'schild', area: 'bag' }, { id: 'schwert', area: 'store' }, { id: 'begleiter-igel', area: 'bag' }, { id: 'gartentasche', area: 'bag' }] };
  const rucksack = merkeRucksack(run, data.defs);
  assert.deepEqual(rucksack.items.map((p) => p.id), ['axt', 'helm', 'brot', 'schild']);
  const a = lieblingsAuswahl({ rucksack }, data.defs, data.items);
  assert.equal(a.stuecke[0].id, 'axt', 'wertvolle zuerst');
  const drei = a.stuecke.slice(0, LIEBLINGE.anzahl);
  const neu = newRun(data.items, K2, { hero: H.helden[0], defs: data.defs, lieblinge: drei, mitgebracht: wertVon(drei, data.defs), rng: seededRng(1) });
  const axt = neu.items.find((p) => p.id === 'axt' && p.stern === 3);
  assert.deepEqual(axt.sockel, { siegel: 'siegel-die', runen: [] });
  assert.equal(neu.items.length, H.helden[0].start.length + 3);
  const l = lieblingsAuswahl({}, data.defs, data.items, seededRng(4));
  assert.ok(l.leihe && l.stuecke.length === LIEBLINGE.leihgaben && new Set(l.stuecke.map((p) => p.id)).size === LIEBLINGE.leihgaben);
});

test('Laternen: jede richtige Antwort eine, höchstens vier, am nächsten Tag wieder dunkel', () => {
  const run = { day: 11, dunkel: true };
  merkeAntwort(run, 'artikel', false, true);
  assert.equal(lichtHeute(run), 0);
  for (let i = 0; i < 6; i++) merkeAntwort(run, 'artikel', true, true);
  assert.equal(lichtHeute(run), LICHT.max);
  assert.equal(zuendeAn(run), false);
  assert.ok(Math.abs(lichtFaktor(run) - 0.84) < 1e-9);
  run.day = 12;
  assert.equal(lichtHeute(run), 0);
  const draussen = { day: 3 };
  merkeAntwort(draussen, 'artikel', true, true);
  assert.equal(draussen.licht, undefined);
});

test('Stadtmauer: jede richtige Antwort ein Stein, höchstens vier, am nächsten Tag wieder Lücken; alte Läufe bekommen die Wege dazu', () => {
  const run = { day: 16, mauer: true };
  merkeAntwort(run, 'artikel', false, true);
  assert.equal(mauerBlock(run, 400), 0);
  for (let i = 0; i < 6; i++) merkeAntwort(run, 'artikel', true, true);
  assert.equal(steineHeute(run), MAUER.max);
  assert.equal(mauerBlock(run, 400), 64);
  run.day = 17;
  assert.equal(mauerBlock(run, 400), 0);
  const alt = { kapitel: 2, wege: erzeugeWege(seededRng(1), false, 2) };
  for (const t of [17, 18, 19]) delete alt.wege.plan[t];
  ergaenzeWege(alt);
  assert.equal(wahlAn(alt.wege, 17).length, 3);
});

test('Gegenstände aus Duramar: im Laden und bei Gegnern nur in Kapitel 2, Werkzeugtasche mit Bonus für Schmiede-Wörter', () => {
  const burg = ['fluegelhelm', 'lanze', 'banner', 'mauerstein', 'rittertasche'];
  const neu = ['spitzhacke', 'amboss', 'edelstein', 'grubenlampe', 'werkzeugtasche'];
  assert.deepEqual(data.items.filter((d) => d.kapitel === 2).map((d) => d.id), [...neu, ...burg]);
  for (const d of data.items) assert.equal(!!d.kapitel, !!d.gebiete?.some((g) => ['duramar', 'aldamar'].includes(g)), d.id);
  const eins = newRun(data.items, R.gebiete, {}), zwei = newRun(data.items, K2, { hero: H.helden[0] });
  for (const day of [1, 10]) assert.ok(!shopPool({ ...eins, day }, data.items, R.gebiete).some((d) => d.kapitel), 'Tag ' + day);
  assert.deepEqual(shopPool({ ...zwei, day: 16 }, data.items, K2).filter((d) => d.kapitel).map((d) => d.id), burg);
  assert.equal(enemyPool(data.items, [], 16).filter((d) => d.kapitel).length, 8);
  assert.equal(shopPool(zwei, data.items, K2).filter((d) => neu.includes(d.id)).length, 5);
  assert.ok(!enemyPool(data.items, [], 10).some((d) => d.kapitel));
  assert.equal(enemyPool(data.items, [], 11).filter((d) => d.kapitel).length, 4, 'ohne die Tasche');
  const vorher = zwei.bagCells.length;
  attachTasche(zwei, data.defs.werkzeugtasche);
  assert.equal(zwei.bagCells.length, vorher + 2);
  zwei.items = [{ uid: 1, id: 'grubenlampe', area: 'bag', x: 5, y: 0, rot: 0 }, { uid: 2, id: 'apfel', area: 'bag', x: 5, y: 1, rot: 0 }];
  const info = evaluateBag(zwei.items, data.defs, playerContext(zwei));
  assert.ok(info.get(1).def.heilung > data.defs.grubenlampe.heilung);
  assert.equal(info.get(2).tasche.ok, false);
});

test('Schwierigkeit von Kapitel 2: mit eigenem Rucksack und mit Leihgaben fair', (t) => {
  const opts = { strategie: 'gut', satzschmiede: 3, wege: true, zauber: true };
  const ruck = simulateMany(data, 300, 77, opts).map((r) => r.rucksack).filter(Boolean);
  const lauf = (strategie, eigen) => summarize(Array.from({ length: 500 }, (_, i) => {
    const rng = seededRng(9000 + i);
    const lieblinge = lieblingsAuswahl(eigen ? { rucksack: ruck[i % ruck.length] } : {}, data.defs, data.items, rng).stuecke.filter((_, k) => (eigen ? k < 3 : [0, 4, 5].includes(k))); // Leihgaben: ein Schutz, zwei Waffen
    return simulateRun(data, rng, { ...opts, strategie, satzschmiede: strategie === 'gut' ? 3 : 1, kapitel: 2, lieblinge });
  }));
  for (const [name, s, eigen, min, max] of [['gut, eigener Rucksack', 'gut', true, 55, 80], ['gut, Leihgaben', 'gut', false, 55, 85], ['Zufall, eigener Rucksack', 'zufall', true, 25, 50]]) {
    const x = lauf(s, eigen);
    t.diagnostic(`${name}: je Tag ${Object.values(x.siegquoteProTag).join(' ')} % · Kriegsherr besiegt ${x.reiseGeschafft} % · ${x.minutenDurchschnitt.toFixed(1)} min`);
    assert.ok(x.reiseGeschafft >= min && x.reiseGeschafft <= max, `${name}: ${x.reiseGeschafft} %`);
  }
});
