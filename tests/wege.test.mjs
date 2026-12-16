// Wege auf der Reisekarte: Regeln des Plans, Wahl am Morgen, starker Ork mit Beute, Klassen-Code und Balance
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ABSCHNITTE, HALTE, KANTEN, PLAETZE, ELITE, erzeugeWege, abschnittGut, wahlAn, erreichbar, geheWeg, eliteFaktor, besondere, glanzFuerAlle, halberPreis } from '../js/wege.js';
import { newRun, finishBattle, seededRng, shopPool, CFG, kapitelVon } from '../js/logic.js';
import { klassenCode, leseKlassenCode, registryAus } from '../js/code.js';
import { prepareData, simulateMany, summarize } from '../js/sim.js';

const json = (f) => JSON.parse(readFileSync(new URL('../' + f, import.meta.url)));
const ITEMS = json('items.json').items, REGIONS = json('regions.json').gebiete;
const lauf = (seed, einfach = false) => newRun(ITEMS, REGIONS, { wege: erzeugeWege(seededRng(seed), einfach), rng: seededRng(seed) });

test('Jeder Plan hält die Regeln ein: am starken Ork kommt man immer vorbei, vor dem Anführer brennt ein Lagerfeuer', () => {
  for (const kapitel of [1, 2]) for (let s = 1; s <= 400; s++) {
    const w = erzeugeWege(seededRng(s), false, kapitel);
    for (const tage of ABSCHNITTE.filter(([t]) => kapitelVon(t) === kapitel)) {
      assert.ok(abschnittGut(tage, w.plan));
      assert.equal(tage.flatMap((t) => w.plan[t]).filter((n) => n.art === 'elite').length, 1);
      for (const t of tage) for (const n of w.plan[t]) {
        assert.ok(HALTE[n.art] && n.zu.length >= 1);
        if (t === tage.at(-1)) continue;
        assert.ok(n.zu.every((b) => Math.abs(b - n.bahn) <= 1), 'nur zur Nachbarbahn');
        // keine zwei Wege kreuzen sich
        for (const m of w.plan[t]) if (m.bahn === n.bahn + 1) assert.ok(!(n.zu.includes(m.bahn) && m.zu.includes(n.bahn)));
      }
    }
  }
});
test('Jeder Weg des Plans ist auf der Karte gemalt, auch im einfachen Plan', () => {
  const bahnen = (t) => PLAETZE[t].length;
  for (const kapitel of [1, 2]) for (const einfach of [false, true]) for (let s = 1; s <= 50; s++) {
    const { plan } = erzeugeWege(seededRng(s), einfach, kapitel);
    for (const [t, l] of Object.entries(plan)) for (const n of l) {
      assert.ok(n.bahn < bahnen(t));
      for (const z of n.zu) assert.ok(KANTEN[t].some(([a, b]) => a === n.bahn && b === (bahnen(+t + 1) > 1 ? z : 0)), `Tag ${t}: ${n.bahn} nach ${z}`);
    }
  }
});
test('Gleicher Zufall, gleiche Wege (Rune der Woche)', () => {
  assert.deepEqual(erzeugeWege(seededRng(7)), erzeugeWege(seededRng(7)));
});
test('Erste Läufe: je Gebiet nur eine Gabelung', () => {
  const w = erzeugeWege(seededRng(3), true);
  for (const tage of ABSCHNITTE.filter(([t]) => kapitelVon(t) === 1)) assert.equal(tage.filter((t) => w.plan[t].length > 1).length, 1);
  assert.ok(w.plan[7].some((n) => n.art === 'elite') && w.plan[7].some((n) => n.art !== 'elite'));
});

test('Ein ganzer Lauf: jeden Morgen gibt es etwas zu wählen, der Schritt wird ersetzt, nie hängt der Ablauf', () => {
  for (let s = 1; s <= 200; s++) {
    const rng = seededRng(s), run = lauf(s, s % 2 === 0);
    assert.deepEqual(run.queue, ['gebiet']);
    while (!run.over) {
      const weg = run.queue.includes('weg');
      assert.equal(weg, !!run.wege.plan[run.day], `Tag ${run.day}`);
      if (weg) {
        const wahl = wahlAn(run.wege, run.day), offen = erreichbar(run.wege, run.day);
        assert.ok(wahl.length >= 1 && wahl.every((n) => offen.has(`${run.day}-${n.bahn}`)));
        const falsch = [0, 1, 2].find((b) => !wahl.some((n) => n.bahn === b));
        if (falsch !== undefined) assert.equal(geheWeg(run, falsch), null, 'nicht erreichbar');
        const n = wahl[Math.floor(rng() * wahl.length)];
        geheWeg(run, n.bahn);
        assert.ok(!run.queue.includes('weg'));
        assert.equal(run.queue.at(-1), ['begegnung', 'brief'].includes(n.art) ? n.art : `halt-${n.art}`);
      } else if (run.day > 1) assert.ok(['begegnung', 'brief'].includes(run.queue.at(-1)));
      finishBattle(run, ITEMS, REGIONS, true, 'Ork', rng);
    }
    assert.equal(run.day, CFG.lastDay);
  }
});
test('Starker Ork: stärker, mit Falle weniger; Beute nur nach einem Sieg', () => {
  for (const sieg of [true, false]) {
    const run = lauf(5);
    run.day = 3;
    run.elite = { tag: 3, falle: false };
    assert.equal(eliteFaktor(run), ELITE.staerke);
    run.elite.falle = true;
    assert.ok(eliteFaktor(run) > 1 && eliteFaktor(run) < ELITE.staerke);
    finishBattle(run, ITEMS, REGIONS, sieg, 'Ork');
    assert.equal(eliteFaktor(run), 1, 'am nächsten Tag wieder normal');
    assert.equal(run.queue[0], sieg ? 'beute' : 'weg');
  }
});
test('Händler und Beute: drei verschiedene besondere Gegenstände, in beiden Gebieten genug da', () => {
  for (const day of [2, 7]) {
    const run = { ...lauf(1), day };
    const ids = besondere(shopPool(run, ITEMS, REGIONS), 3, seededRng(day));
    assert.equal(new Set(ids).size, 3);
    for (const id of ids) { const d = ITEMS.find((x) => x.id === id); assert.ok(['selten', 'episch'].includes(d.seltenheit) && halberPreis(d) >= 1 && halberPreis(d) < d.preis); }
  }
});
test('Glanz vom Lagerfeuer: alles im Rucksack, nicht im Lager, nicht das Tier', () => {
  const run = { items: [{ id: 'axt', area: 'bag' }, { id: 'axt', area: 'store' }, { id: 'begleiter-igel', area: 'bag' }] };
  glanzFuerAlle(run);
  assert.deepEqual(run.items.map((p) => !!p.glanz), [true, false, false]);
});
test('Ohne Wege läuft alles wie früher', () => {
  const run = newRun(ITEMS, REGIONS, {});
  for (let d = 1; d < CFG.lastDay; d++) { finishBattle(run, ITEMS, REGIONS, true, 'Ork'); assert.ok(!run.queue.includes('weg')); }
});
test('Klassen-Code: Wege aus steht im Code, alte Codes bleiben gleich', () => {
  const reg = registryAus(json('registry.json')), themen = { faelle: 3, satzglieder: 0 };
  const an = klassenCode({ themen }, reg), aus = klassenCode({ themen, wege: false }, reg);
  assert.equal(klassenCode({ themen, wege: true }, reg), an);
  assert.notEqual(aus, an);
  assert.equal(leseKlassenCode(an, reg).wege, undefined);
  assert.equal(leseKlassenCode(aus, reg).wege, false);
  assert.deepEqual(leseKlassenCode(aus, reg).themen, leseKlassenCode(an, reg).themen);
  assert.equal(leseKlassenCode('THEMEN-DE95F-Y2PJM-9', reg).themen.satzglieder, 0, 'Code der Klasse vom Dezember 2026');
});

test('Balance: Mit Wegen bleibt die Reise ungefähr so schwer wie ohne', (t) => {
  const H = json('heroes.json');
  const data = prepareData({
    items: ITEMS, recipes: json('recipes.json'), regions: REGIONS, enemies: json('enemies.json').gegner, heroes: H.helden, fates: H.schicksalsrunen,
    encounters: json('encounters.json'), exercises: json('exercises.json'), begleiter: json('begleiter.json').begleiter, botschaften: json('botschaften.json').briefe,
    satzschmiede: json('satzschmiede.json'), wortschatz: json('wortschatz.json'), pakete: json('gegenstandspakete.json'),
  });
  for (const strategie of ['zufall', 'gut']) {
    const r = {};
    for (const wege of [false, true]) {
      const laeufe = simulateMany(data, 500, 11, { strategie, bestand: 'alles', wege });
      r[wege] = summarize(laeufe);
      const stark = laeufe.flatMap((l) => l.days).filter((d) => d.stark);
      t.diagnostic(`${strategie} ${wege ? 'mit' : 'ohne'} Wege: ${r[wege].siegeDurchschnitt.toFixed(2)} Siege, Reise ${r[wege].reiseGeschafft} %, starke Orks ${stark.length}${stark.length ? `, besiegt ${Math.round(100 * stark.filter((d) => d.won).length / stark.length)} %` : ''}`);
    }
    assert.ok(Math.abs(r.true.siegeDurchschnitt - r.false.siegeDurchschnitt) <= 0.8, `${strategie}: Siege`);
    assert.ok(Math.abs(r.true.reiseGeschafft - r.false.reiseGeschafft) <= 12, `${strategie}: Reise`);
  }
});
