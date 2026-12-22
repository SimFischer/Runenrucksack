// Klasse 5 und 6: Nach dem Tutorial keine Grundschulaufgaben mehr, die neuen Wörter und Sätze sind vollständig und eindeutig.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ITEM_THEMEN, ITEM_THEMEN_TUTORIAL, themenDer, minStufe, einstellungenFuer, waehleAufgabe, stufenBereich } from '../js/aufgaben/wahl.js';
import { mitRegeln, erzeugeInhalt } from '../js/aufgaben/themen.js';
import { lueckenStelle } from '../js/aufgaben/klasse5.js';
import * as D from '../js/aufgaben/klasse5-saetze.js';
import { RAETSEL } from '../js/raetsel.js';
import { pruefeInhalt } from './themen.test.mjs';
import { seededRng } from '../js/logic.js';

const json = (f) => JSON.parse(readFileSync(new URL('../' + f, import.meta.url)));
const THEMEN = json('themen.json'), WS = mitRegeln(json('wortschatz.json'), THEMEN), K5 = themenDer(THEMEN, 5).filter((t) => !t.spiel);

test('Klasse 5: jede Aufgabe ab der Mindeststufe ist vollständig und eindeutig', () => {
  for (const t of K5) for (let s = minStufe(t, 5); s <= 3; s++) for (const format of t.stufen[s - 1].formate) for (let seed = 1; seed <= 80; seed++) {
    const a = erzeugeInhalt(THEMEN, t.id, s, { ws: WS, rng: seededRng(seed), felder: [], benutzt: new Set() }, format), wo = `${t.id} ${s} ${format}: ${JSON.stringify(a)}`;
    assert.equal(pruefeInhalt(a), null, wo);
    if (t.id !== 'satzglieder') assert.equal(a.format, format, wo); // dort wechselt die Teilaufgabe
    assert.ok(!/undefined|___|[{}|*_]|\.\.(?!\.)/.test(a.merke), wo);
    if (a.format === 'luecke') assert.equal(a.satz.split('___').length, 2, wo);
    if (a.format === 'fehler' && a.modus === 'verbessern') assert.notEqual(a.woerter[a.ziele[0]], a.korrektur[a.ziele[0]], wo);
    if (a.format === 'eintippen') assert.ok(a.loesung.length <= 20, wo);
  }
});

test('Klasse 5: nach dem Tutorial nie unter der Mindeststufe, im Tutorial leicht', () => {
  const einst = einstellungenFuer(THEMEN, null, 5), leicht = ['artikel', 'mehrzahl', 'personalformen', 'steigerung', 'wortarten', 'grossklein', 'doppel', 'ie', 'komposita'];
  for (const id of leicht) assert.equal(einst.min[id], 2, id);
  for (let seed = 1; seed <= 40; seed++) for (const art of Object.keys(ITEM_THEMEN)) {
    const o = { themen: THEMEN, ws: WS, profil: { lernstand: {} }, einst, rng: seededRng(seed), art, bereich: stufenBereich(2) };
    const a = waehleAufgabe({ ...o, run: {} });
    assert.ok(a.stufe >= einst.min[a.thema], `${a.thema} ${a.stufe}`);
    if (!ITEM_THEMEN_TUTORIAL[art]) continue;
    const b = waehleAufgabe({ ...o, run: { tutorial: true } });
    assert.ok(ITEM_THEMEN_TUTORIAL[art].includes(b.thema) && b.stufe === 1, `Tutorial: ${b.thema} ${b.stufe}`);
  }
});

test('Klasse 5: Wortlisten ohne Lücken, Rechtschreib-Wörter stehen einmal im Satz', () => {
  for (const [name, l] of Object.entries(D)) if (Array.isArray(l)) assert.equal(new Set(l.map((x) => JSON.stringify(x))).size, l.length, name + ' ohne Doppelte');
  for (const l of Object.values(D.RECHTSCHREIBUNG)) for (const z of l) {
    assert.equal(z.satz.split(z.wort).length, 2, z.satz);
    assert.notEqual(z.wort, z.falsch);
    const x = lueckenStelle(z.wort, z.falsch, seededRng(1));
    assert.ok(x.luecken.length >= 1 && x.luecken.length <= 3 && x.luecken.every((i) => x.tasten.includes(z.wort[i].toLowerCase())), z.wort);
  }
  for (const t of K5) assert.ok(RAETSEL.some((r) => r.t === t.id) || ['faelle', 'satzglieder', 'lesen'].includes(t.id), 'Rätsel zu ' + t.id);
});
