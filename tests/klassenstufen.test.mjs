// Klassenstufen: Jede Klassenstufe bekommt nur ihre Themen, überall im Spiel und nie unter der eigenen Mindeststufe.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KLASSENSTUFEN, ITEM_THEMEN, ITEM_THEMEN_7, ITEM_THEMEN_11, themenDer, minStufe, einstellungenFuer, waehleAufgabe, verbucheAufgabe, stufenBereich, stufeFuer } from '../js/aufgaben/wahl.js';
import { mitRegeln, erzeugeInhalt } from '../js/aufgaben/themen.js';
import { RAETSEL, TOR, waehleRaetsel } from '../js/raetsel.js';
import { runenStufe } from '../js/runen.js';
import { PASSIV, KOMMA, DASS, ATTR_SAETZE, KONJ_SINN, KONJUNKTION } from '../js/aufgaben/klasse7-saetze.js';
import { aktivSatz, passivSatz } from '../js/aufgaben/klasse7.js';
import { MITTEL, MITTEL_BEISPIELE, KOMMA_SAETZE } from '../js/aufgaben/oberstufe-saetze.js';
import { GROSS_KLEIN, GROSS_KLEIN_MERKE, GETRENNT, SCHWIERIG } from '../js/aufgaben/schreiben-saetze.js';
import { kommaFassungen } from '../js/aufgaben/oberstufe.js';
import { seededRng } from '../js/logic.js';

const json = (f) => JSON.parse(readFileSync(new URL('../' + f, import.meta.url)));
const THEMEN = json('themen.json'), WS = mitRegeln(json('wortschatz.json'), THEMEN);
const ids = (k) => themenDer(THEMEN, k).map((t) => t.id);

test('Klasse 5 und 6 behält ihre Themen, Klasse 7 und 8 bekommt eigene; das/dass gibt es in beiden', () => {
  const neu = ['passiv', 'zeiten', 'konjunktiv', 'nebensatz', 'adverbiale', 'attribute'];
  assert.ok(ids(5).includes('dass') && ids(7).includes('dass'));
  assert.deepEqual(KLASSENSTUFEN.map((k) => k.id), [5, 7, 11]);
  for (const id of neu) { assert.ok(!ids(5).includes(id), id); assert.ok(ids(7).includes(id), id); }
  for (const id of ['artikel', 'mehrzahl', 'ie']) { assert.ok(ids(5).includes(id)); assert.ok(!ids(7).includes(id)); }
  assert.deepEqual(themenDer(THEMEN).map((t) => t.id), ids(5), 'ohne Wahl gilt Klasse 5 und 6');
  for (const [k, tabelle] of [[5, ITEM_THEMEN], [7, ITEM_THEMEN_7], [11, ITEM_THEMEN_11]]) for (const t of Object.values(tabelle).flat()) assert.ok(ids(k).includes(t), `${k}: ${t}`);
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

test('Oberstufe: sieben eigene Themen, jede Aufgabe ist vollständig und eindeutig', () => {
  const neu = ['stilmittel', 'satzgefuege', 'nominalstil', 'indirekt', 'komma', 'fremdwort', 'stil'];
  for (const id of neu) { assert.ok(ids(11).includes(id)); assert.ok(!ids(5).includes(id) && !ids(7).includes(id), id); }
  for (const t of THEMEN.themen.filter((x) => neu.includes(x.id))) t.stufen.forEach((s, i) => s.formate.forEach((format) => {
    for (let seed = 1; seed <= 60; seed++) {
      const a = erzeugeInhalt(THEMEN, t.id, i + 1, { ws: WS, rng: seededRng(seed), felder: [], benutzt: new Set() }, format), wo = `${t.id} ${i + 1} ${format}: ${JSON.stringify(a)}`;
      assert.equal(a.format, format, wo);
      assert.ok(t.regeln.some((r) => r.id === a.regel) && a.merke.length > 10 && !/undefined|___|[{}|]/.test(a.merke), wo);
      if (a.optionen) { assert.equal(new Set(a.optionen).size, a.optionen.length, wo); assert.ok(a.optionen.length >= 2, wo); if (a.richtig) assert.ok(a.optionen.includes(a.richtig), wo); }
      if (a.paare) assert.ok(a.paare.length === 4 && new Set(a.paare.flat()).size === 8, wo);
      if (format === 'luecke') assert.equal(a.satz.split('___').length, 2, wo);
      if (format === 'fehler') assert.notEqual(a.woerter[a.ziele[0]], a.korrektur[a.ziele[0]], wo);
    }
  }));
  for (const s of KOMMA_SAETZE) assert.ok(kommaFassungen(s).length >= 2, s);
  const namen = MITTEL.map((m) => m.name);
  for (const m of namen) assert.ok(MITTEL_BEISPIELE.some((b) => b.name === m), m);
  for (const b of MITTEL_BEISPIELE) for (const n of [b.name, ...b.nicht.split(';').filter(Boolean)]) assert.ok(namen.includes(n), n);
});

test('Klasse 7 und 8 und die neuen Rechtschreibthemen: jede Aufgabe ist vollständig und eindeutig', () => {
  for (const id of ['grossfaelle', 'getrennt', 'schwierig']) assert.ok(ids(7).includes(id) && ids(11).includes(id) && !ids(5).includes(id), id);
  for (const t of THEMEN.themen.filter((x) => minStufe(x, 7))) t.stufen.forEach((s, i) => s.formate.forEach((format) => {
    for (let seed = 1; seed <= 60; seed++) {
      const a = erzeugeInhalt(THEMEN, t.id, i + 1, { ws: WS, rng: seededRng(seed), felder: [], benutzt: new Set() }, format), wo = `${t.id} ${i + 1} ${format}: ${JSON.stringify(a)}`;
      assert.ok(t.regeln.some((r) => r.id === a.regel) && !/undefined|___|[{}|]/.test(a.merke), wo);
      if (a.optionen) assert.equal(new Set(a.optionen).size, a.optionen.length, wo);
      if (a.richtig !== undefined && a.optionen) assert.ok(a.optionen.includes(a.richtig), wo);
    }
  }));
  for (const z of [...GROSS_KLEIN, ...GETRENNT, ...SCHWIERIG]) assert.ok(z.satz.split('___').length === 2 && /[.!?]$/.test(z.satz), z.satz);
  for (const z of [...GROSS_KLEIN, ...SCHWIERIG]) assert.ok(/___( |[.!?]$)/.test(z.satz), 'Im Format fehler darf kein Komma am Wort hängen: ' + z.satz);
  for (const z of GROSS_KLEIN) assert.ok(GROSS_KLEIN_MERKE[z.art], z.satz);
  for (const z of GETRENNT) assert.ok('gz'.includes(z.r) && z.g.replace(' ', '').toLowerCase() === z.z.toLowerCase(), z.satz);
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
    const w = waehleRaetsel((t) => e.themen[t] > 0 && (k === 5 || e.min[t] === 1), [], seededRng(3));
    assert.equal(w.length, TOR.raetsel);
    for (const x of w) assert.ok(ids(k).includes(RAETSEL.find((r) => r.id === x.id).t));
  }
  const e7 = einstellungenFuer(THEMEN, null, 7);
  const an = (t) => e7.themen[t] > 0, e11 = einstellungenFuer(THEMEN, null, 11);
  assert.deepEqual([5, 8, 13].map((t) => runenStufe(t, an, () => 1, 7)), ['adv', 'attr', 3]);
  assert.deepEqual([5, 8, 13].map((t) => runenStufe(t, (x) => e11.themen[x] > 0, () => 1, 11)), ['advsatz', 'mittel', 'gliedsatz']);
  assert.equal(runenStufe(5, (t) => t === 'attribute', () => 1, 7), 'attr', 'nur eingeschaltete Themen');
  assert.equal(runenStufe(5, (t) => t === 'wortarten', () => 1, 7), 1, 'sonst wie in Klasse 5');
  assert.equal(runenStufe(5, () => false, () => 1, 11), 0);
});

test('Sätze für Klasse 7 und 8 sind vollständig', () => {
  for (const z of PASSIV) for (const zeit of ['Präsens', 'Präteritum', 'Perfekt', 'Futur I']) for (const s of [aktivSatz(z, zeit), passivSatz(z, zeit)]) assert.match(s, /^[A-ZÄÖÜ][^_|{}]+\.$/, s);
  for (const z of PASSIV) assert.ok(!/undefined/.test(JSON.stringify(z)) && !/^Den /.test(passivSatz(z, 'Präsens')), z.inf);
  for (const z of DASS) assert.equal(z.satz.split('___').length, 2, z.satz);
  for (const z of ATTR_SAETZE) assert.ok(/\{.+\}/.test(z.satz) && z.satz.includes(z.nomen), z.satz);
  for (const z of KONJUNKTION) assert.ok(KONJ_SINN[z.konj], z.konj);
  for (const s of KOMMA) assert.ok(s.includes(','), s);
});
