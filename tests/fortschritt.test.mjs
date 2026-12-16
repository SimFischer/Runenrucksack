// Fortschritt zwischen den Läufen: Antworten merken, Erfahrung, Rang, Statistik am Ende eines Laufs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { neuesProfil, merkeAntwort, laufStand, erfahrungFuer, rangVon, laufAbschluss, verstecktesDesign, bedingungText, pruefeFreischaltungen } from '../js/fortschritt.js';

const json = (f) => JSON.parse(readFileSync(new URL('../' + f, import.meta.url)));
const ACH = json('achievements.json');

test('Erfahrung: pro Sieg, pro Entdeckung, pro Frage beim ersten Versuch richtig', () => {
  const run = { wins: 7, over: 'lost', hero: 'borga' };
  merkeAntwort(run, 'mehrzahl', true, true);
  merkeAntwort(run, 'artikel', false);
  merkeAntwort(run, 'artikel', true, false); // zweiter Versuch: richtig, aber ohne Erfahrung
  laufStand(run).neu.push('komp:feuer+axt', 'stufe:axt:2');
  assert.deepEqual(run.prog.regeln, { mehrzahl: [1, 0], artikel: [1, 1] });
  const xp = erfahrungFuer(run, ACH.erfahrung);
  assert.deepEqual(xp, { siege: 70, entdeckungen: 10, ersterVersuch: 2, gesamt: 82 });

  const p = neuesProfil();
  const a = laufAbschluss(p, run, { achievements: ACH });
  assert.equal(p.xp, 82);
  assert.deepEqual(p.stats, { laeufe: 1, siege: 7, richtig: 1 });
  assert.equal(a.aufgestiegen, false);
  assert.deepEqual(p.figurSiege, [], 'verloren: kein Figuren-Sieg');

  const sieg = { wins: 10, over: 'won', hero: 'eadrun' };
  laufStand(sieg).orkFehler = 3;
  const b = laufAbschluss(p, sieg, { achievements: ACH });
  assert.equal(p.stats.ohneFehler, 1, 'gewonnen ohne Fehlversuch');
  assert.equal(p.stats.orkFehler, 3);
  assert.deepEqual(p.figurSiege, ['eadrun']);
  assert.equal(b.nachher.nr, 1);
});

test('Erfolge: mindestens 15, jeder erreichbar geprüft; Silberbanner ab dem höchsten Rang', async () => {
  const { pruefeErfolge, pruefeFreischaltungen } = await import('../js/fortschritt.js');
  const { baueBuch } = await import('../js/buch.js');
  const { buildCompounds, buildRuneLevels } = await import('../js/grammar.js');
  const H = json('heroes.json').helden;
  const items = json('items.json').items;
  const R = json('recipes.json');
  const defs = Object.fromEntries(items.map((d) => [d.id, d]));
  for (const d of buildCompounds(defs, R)) defs[d.id] = d;
  for (const d of buildRuneLevels(defs)) defs[d.id] = d;
  const buch = baueBuch(defs, items, R);
  const ctx = { achievements: ACH, buch, heroes: H };
  assert.ok(ACH.erfolge.length >= 15);
  assert.equal(new Set(ACH.erfolge.map((e) => e.id)).size, ACH.erfolge.length);
  for (const n of ['Erstes Kompositum', 'Erste ★★★★', 'Fehlerjäger', 'Satzbauer', 'Ohne Fehlversuch', 'Alle Helden', 'Feuermeister']) {
    assert.ok(ACH.erfolge.some((e) => e.name === n), n);
  }
  for (const e of ACH.erfolge) if (e.bedingung.muster) assert.ok(buch.eintraege.some((x) => x.id.includes(e.bedingung.muster)), e.id);

  const p = neuesProfil();
  assert.deepEqual(pruefeErfolge(p, ctx), []);
  p.stats = { komposita: 1, orkFehler: 10 };
  p.buch = buch.eintraege.filter((x) => x.id.startsWith('komp:feuer+')).map((x) => x.id);
  assert.deepEqual(pruefeErfolge(p, ctx).sort(), ['erstes-kompositum', 'fehlerjaeger', 'feuer-komposita', 'wortsammler']);
  assert.deepEqual(pruefeErfolge(p, ctx), [], 'jeder nur einmal');
  p.figurSiege = H.map((h) => h.id);
  assert.deepEqual(pruefeErfolge(p, ctx), ['alle-figuren']);
  assert.ok(!pruefeFreischaltungen(p, ctx).designs.includes('silberbanner'));
  p.xp = 4000;
  assert.ok(pruefeFreischaltungen(p, ctx).designs.includes('silberbanner'));
});

test('Lernbericht: Das sitzt schon / Das üben wir noch – ohne Prozentzahlen', async () => {
  const { lernbericht } = await import('../js/fortschritt.js');
  const run = { wins: 5 };
  merkeAntwort(run, 'mehrzahl', true, true);
  merkeAntwort(run, 'mehrzahl', true, true);
  merkeAntwort(run, 'artikel', false);
  merkeAntwort(run, 'artikel', true, false);
  merkeAntwort(run, 'rechtschreibung', true, true);
  const b = lernbericht(run);
  assert.deepEqual(b.sitzt.map((r) => r.regel), ['mehrzahl', 'rechtschreibung']);
  assert.deepEqual(b.ueben.map((r) => r.regel), ['artikel']);
  assert.match(b.ueben[0].tipp, /das letzte Wort den Artikel/);
  const text = JSON.stringify(b);
  assert.ok(!/%|Note/.test(text), 'keine Prozentzahlen und keine Noten');
});

test('Rucksack-Designs: geheime Truhen und Drachenwurm', () => {
  const ach = JSON.parse(readFileSync(new URL('../achievements.json', import.meta.url))), p = neuesProfil();
  for (const ort of ['kleinwurzel', 'hrossmark', 'zwergenmine']) {
    const d = verstecktesDesign(p, ach, ort);
    assert.ok(d, ort);
    assert.match(bedingungText(d.freischaltung, { achievements: ach }), /geheimen Truhe/);
    p.designs.push(d.id);
    assert.equal(verstecktesDesign(p, ach, ort), null, 'nur einmal');
  }
  const ctx = { heroes: [], achievements: ach };
  assert.deepEqual(pruefeFreischaltungen(p, ctx).designs, []);
  laufAbschluss(p, { wins: 1, over: 'lost', history: [{ day: 15, won: false, enemy: 'Drachenwurm' }] }, ctx);
  assert.ok(!pruefeFreischaltungen(p, ctx).designs.includes('drachenleder'));
  laufAbschluss(p, { wins: 5, over: 'won', kapitel: 2, history: [{ day: 15, won: true, enemy: 'Drachenwurm' }] }, ctx);
  assert.ok(pruefeFreischaltungen(p, ctx).designs.includes('drachenleder'));
});
