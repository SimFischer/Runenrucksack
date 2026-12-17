// Klassenstufen: Jede Klassenstufe bekommt nur ihre Themen, überall im Spiel und nie unter der eigenen Mindeststufe.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KLASSENSTUFEN, ITEM_THEMEN, ITEM_THEMEN_7, themenDer, minStufe, einstellungenFuer, waehleAufgabe, verbucheAufgabe, stufenBereich, stufeFuer } from '../js/aufgaben/wahl.js';
import { mitRegeln } from '../js/aufgaben/themen.js';
import { RAETSEL, TOR, waehleRaetsel } from '../js/raetsel.js';
import { runenStufe } from '../js/runen.js';
import { PASSIV, KOMMA, DASS, ATTR_SAETZE, KONJ_SINN, KONJUNKTION } from '../js/aufgaben/klasse7-saetze.js';
import { aktivSatz, passivSatz } from '../js/aufgaben/klasse7.js';
import { seededRng } from '../js/logic.js';

const json = (f) => JSON.parse(readFileSync(new URL('../' + f, import.meta.url)));
const THEMEN = json('themen.json'), WS = mitRegeln(json('wortschatz.json'), THEMEN);
const ids = (k) => themenDer(THEMEN, k).map((t) => t.id);

test('Klasse 5 und 6 behält ihre Themen, Klasse 7 und 8 bekommt die sieben neuen', () => {
  const neu = ['passiv', 'zeiten', 'konjunktiv', 'dass', 'nebensatz', 'adverbiale', 'attribute'];
  assert.deepEqual(KLASSENSTUFEN.map((k) => k.id), [5, 7]);
  for (const id of neu) { assert.ok(!ids(5).includes(id), id); assert.ok(ids(7).includes(id), id); }
  for (const id of ['artikel', 'mehrzahl', 'ie']) { assert.ok(ids(5).includes(id)); assert.ok(!ids(7).includes(id)); }
  assert.deepEqual(themenDer(THEMEN).map((t) => t.id), ids(5), 'ohne Wahl gilt Klasse 5 und 6');
  for (const [k, tabelle] of [[5, ITEM_THEMEN], [7, ITEM_THEMEN_7]]) for (const t of Object.values(tabelle).flat()) assert.ok(ids(k).includes(t), `${k}: ${t}`);
});

test('Jede Aufgabe passt zur Klassenstufe, auch bei festen Formaten und Begegnungen', () => {
  for (const { id: k } of KLASSENSTUFEN) {
    const einst = einstellungenFuer(THEMEN, null, k), min = Object.fromEntries(THEMEN.themen.map((t) => [t.id, minStufe(t, k)]));
    for (let seed = 1; seed <= 12; seed++) {
      const rng = seededRng(seed), run = {}, profil = { lernstand: {} };
      for (let i = 0; i < 40; i++) {
        const art = [...Object.keys(ITEM_THEMEN), undefined][i % 7], format = i % 4 === 3 ? ['sortieren', 'baukasten', 'passtnicht', 'fehler', 'luecke'][i % 5] : undefined;
        const a = waehleAufgabe({ themen: THEMEN, ws: WS, profil, einst, run, rng, art, format, bereich: stufenBereich(2 + (i % 3)) });
        assert.ok(min[a.thema] > 0, `Klasse ${k}: ${a.thema}`);
        assert.ok(a.stufe >= min[a.thema], `Klasse ${k}: ${a.thema} auf Stufe ${a.stufe}`);
        verbucheAufgabe({ run, profil, aufgabe: a, ergebnis: { richtig: rng() < 0.7, ersterVersuch: true }, rng, min: min[a.thema] });
        assert.ok(profil.lernstand[a.thema].stufe >= min[a.thema]);
      }
    }
  }
});

test('Einstellungen der Lehrkraft gelten auch in Klasse 7 und 8', () => {
  const einst = einstellungenFuer(THEMEN, { themen: { passiv: 0, zeiten: 1 }, wege: false }, 7);
  assert.equal(einst.themen.passiv, 0);
  assert.equal(einst.wege, false);
  assert.equal(stufeFuer({ lernstand: {} }, einst, 'zeiten', [3, 3]), 1);
  assert.equal(stufeFuer({ lernstand: {} }, einst, 'faelle', [1, 3]), 2, 'mindestens Stufe 2');
});

test('Rätseltor und Runenspiel finden in jeder Klassenstufe genug Stoff', () => {
  for (const { id: k } of KLASSENSTUFEN) {
    const e = einstellungenFuer(THEMEN, null, k);
    const w = waehleRaetsel((t) => e.themen[t] > 0 && e.min[t] === 1, [], seededRng(3));
    assert.equal(w.length, TOR.raetsel);
    for (const x of w) assert.ok(ids(k).includes(RAETSEL.find((r) => r.id === x.id).t));
  }
  const e7 = einstellungenFuer(THEMEN, null, 7);
  assert.equal(runenStufe(5, (t) => e7.themen[t] > 0, (t) => stufeFuer({}, e7, t, [1, 3])), 2);
  assert.equal(runenStufe(8, (t) => e7.themen[t] > 0, (t) => stufeFuer({}, e7, t, [1, 3])), 3);
});

test('Sätze für Klasse 7 und 8 sind vollständig', () => {
  for (const z of PASSIV) for (const zeit of ['Präsens', 'Präteritum', 'Perfekt', 'Futur I']) for (const s of [aktivSatz(z, zeit), passivSatz(z, zeit)]) assert.match(s, /^[A-ZÄÖÜ][^_|{}]+\.$/, s);
  for (const z of PASSIV) assert.ok(!/undefined/.test(JSON.stringify(z)) && !/^Den /.test(passivSatz(z, 'Präsens')), z.inf);
  for (const z of DASS) assert.equal(z.satz.split('___').length, 2, z.satz);
  for (const z of ATTR_SAETZE) assert.ok(/\{.+\}/.test(z.satz) && z.satz.includes(z.nomen), z.satz);
  for (const z of KONJUNKTION) assert.ok(KONJ_SINN[z.konj], z.konj);
  for (const s of KOMMA) assert.ok(s.includes(','), s);
});
