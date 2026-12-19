// Fehlertexte (Pips Schreibheft) und Wiederholung mit Abstand (1, 3, 7 Tage)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { erzeugeFehlertext, fehlertextGold, FEHLERTEXT } from '../js/fehlertext.js';
import { mitRegeln } from '../js/aufgaben/themen.js';
import { einstellungenFuer, waehleAufgabe, verbucheAufgabe } from '../js/aufgaben/wahl.js';
import { merkeWiederholung, faelligeWiederholung, tagNr, ABSTAND } from '../js/aufgaben/wiederholung.js';

const json = (f) => JSON.parse(readFileSync(new URL('../' + f, import.meta.url)));
const THEMEN = json('themen.json');
const WS = mitRegeln(json('wortschatz.json'), THEMEN);
const TAG = 86400000;

test('Fehlertext: in jeder Klassenstufe drei Sätze mit je genau einem Fehler aus verschiedenen Themen', () => {
  for (const k of [5, 7, 11]) {
    const einst = einstellungenFuer(THEMEN, null, k);
    for (let n = 0; n < 15; n++) {
      const f = erzeugeFehlertext({ themen: THEMEN, ws: WS, profil: { lernstand: {} }, einst });
      assert.ok(f, `Klasse ${k}: kein Fehlertext`);
      assert.equal(f.saetze.length, FEHLERTEXT.saetze);
      for (const s of f.saetze) {
        assert.ok(s.optionen.includes(s.richtig) && s.optionen.includes(s.woerter[s.ziel]), 'richtige und falsche Form stehen zur Wahl');
        assert.notEqual(s.woerter[s.ziel], s.richtig, 'das Wort ist wirklich falsch');
        assert.ok(THEMEN.themen.find((t) => t.id === s.thema).klassen?.[k] || (k === 5 && !THEMEN.themen.find((t) => t.id === s.thema).klassen), `${s.thema} passt zu Klasse ${k}`);
      }
      assert.ok(new Set(f.saetze.map((s) => s.wort)).size === f.saetze.length, 'kein Satz doppelt');
    }
  }
  assert.equal(fehlertextGold(3, 3, true), 5);
  assert.equal(fehlertextGold(2, 3, false), 2);
});

test('Wiederholung: Fehler kommt nach 1, 3 und 7 Tagen wieder, dann ist das Thema sicher', () => {
  const p = {}, t0 = Date.UTC(2026, 11, 1, 10);
  const a = { thema: 'faelle', stufe: 2, wort: 'n:Pferd' };
  merkeWiederholung(p, a, false, t0);
  assert.equal(faelligeWiederholung(p, ['faelle'], t0), null, 'nicht am selben Tag');
  assert.ok(faelligeWiederholung(p, ['faelle'], t0 + TAG));
  assert.equal(faelligeWiederholung(p, ['artikel'], t0 + TAG), null, 'nur für passende Themen');
  let t = t0 + TAG;
  for (const [i, tage] of ABSTAND.entries()) {
    assert.ok(faelligeWiederholung(p, ['faelle'], t), `fällig nach Abstand ${i}`);
    merkeWiederholung(p, a, true, t);
    if (i < ABSTAND.length - 1) { assert.equal(faelligeWiederholung(p, ['faelle'], t + (ABSTAND[i + 1] - 1) * TAG), null); t += ABSTAND[i + 1] * TAG; }
  }
  assert.equal(p.wiederholung.length, 0, 'nach dem letzten Abstand erledigt');
  // wieder falsch: von vorn
  merkeWiederholung(p, a, false, t0); merkeWiederholung(p, a, true, t0 + TAG); merkeWiederholung(p, a, false, t0 + 2 * TAG);
  assert.equal(p.wiederholung[0].box, 0);
  assert.equal(p.wiederholung[0].faellig, tagNr(t0 + 3 * TAG));
});

test('Wiederholung: eine fällige Aufgabe kommt bei der Aufgabenwahl dran und wird verbucht', () => {
  const einst = einstellungenFuer(THEMEN, null, 5), jetzt = Date.now();
  const profil = { lernstand: {}, wiederholung: [{ thema: 'mehrzahl', stufe: 1, wort: 'n:Pferd', box: 0, faellig: tagNr(jetzt) - 1 }] };
  const run = {};
  const a = waehleAufgabe({ themen: THEMEN, ws: WS, profil, einst, run, rng: Math.random, kandidaten: ['artikel', 'mehrzahl'], jetzt });
  assert.equal(a.thema, 'mehrzahl');
  assert.ok(a.ausFrueher);
  verbucheAufgabe({ run, profil, aufgabe: a, ergebnis: { richtig: true, ersterVersuch: true }, jetzt });
  assert.equal(profil.wiederholung[0].box, 1);
  assert.notEqual(waehleAufgabe({ themen: THEMEN, ws: WS, profil, einst, run, rng: () => 0, kandidaten: ['artikel', 'mehrzahl'], jetzt }).ausFrueher, true, 'heute nicht noch einmal');
});

test('Fehlertext: Satzzeichen am falschen Wort bleibt erhalten (Oberstufe, Stil)', () => {
  const einst = einstellungenFuer(THEMEN, null, 11);
  for (let n = 0; n < 40; n++) {
    for (const s of erzeugeFehlertext({ themen: THEMEN, ws: WS, profil: { lernstand: {} }, einst }).saetze) {
      assert.ok(s.optionen.includes(s.woerter[s.ziel]), `${s.woerter[s.ziel]} steht zur Wahl`);
      assert.ok(!/[.,;:!?]$/.test(s.richtig) || s.nach === '', 'kein doppeltes Satzzeichen');
    }
  }
});
