// Begründen statt raten, Fenwicks Rückblick und die Sammelziele der Skins
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { frageprobe, artikelprobe, begruendungFuer, sollBegruenden } from '../js/begruenden.js';
import { uebungsThema, uebungFertig, rueckblickText, UEBUNG } from '../js/rueckblick.js';
import { SKINS, skinsVollstaendig, skinTitel } from '../js/skins.js';
import { erfolgErfuellt } from '../js/fortschritt.js';
import { BRUECKEN_SAETZE } from '../js/bruecke.js';
import { KLINGE_SAETZE } from '../js/schwert.js';
import { SAETZE_OBEN } from '../js/faelle-oben.js';

const ALLE = [...BRUECKEN_SAETZE, ...KLINGE_SAETZE, ...Object.values(SAETZE_OBEN).flat()];

test('Frageprobe: zu jedem Satz drei verschiedene Fragen, genau eine ist die richtige', () => {
  for (const s of ALLE) for (const r of [0.1, 0.5, 0.9]) {
    const b = frageprobe(s, () => r);
    assert.ok(b, s.satz);
    assert.equal(b.optionen.length, 3);
    assert.equal(new Set(b.optionen).size, 3, s.satz);
    assert.equal(b.optionen[b.richtig], s.frage.split('?')[0] + '?');
    // Keine Antwort verrät sich durch ihre Länge: alle mit oder alle ohne „oder was“ (außer „wessen“)
    if (/oder was/i.test(b.optionen[b.richtig])) assert.ok(b.optionen.filter((o) => /oder was/i.test(o)).length >= 2, b.optionen.join(' | '));
  }
});

test('Artikelprobe: der, die, das mit demselben Nomen, richtig ist die Grundform', () => {
  for (const s of ALLE) {
    const b = artikelprobe(s, Math.random);
    assert.deepEqual(b.optionen.map((o) => o.split(' ')[0]).sort(), ['das', 'der', 'die']);
    assert.equal(b.optionen[b.richtig], s.grund);
  }
  assert.equal(begruendungFuer(ALLE[0], { mitArtikel: false }, () => 0).art, 'frage', 'an der Klinge nur die Frageprobe');
});

test('Begründen nur ab Klasse 7, mindestens einmal je Aufgabe', () => {
  assert.equal(sollBegruenden(5, { letzte: true }, () => 0), false);
  assert.equal(sollBegruenden(7, { letzte: false }, () => 0.9), false);
  assert.equal(sollBegruenden(7, { letzte: true, schonGefragt: 0 }, () => 0.9), true);
  assert.equal(sollBegruenden(11, { letzte: true, schonGefragt: 1 }, () => 0.9), false);
  const mini = readFileSync(new URL('../js/minispiel.js', import.meta.url), 'utf8');
  assert.equal((mini.match(/klasse: einstellungen\(\)\.klassenstufe, rune: \(\) => beutelRune\(true, true\)/g) || []).length, 2, 'Brücke und Schwert');
});

test('Rückblick: Thema mit den meisten Fehlern ab zwei, fünf Übungsrunen, Beutel nur ohne Fehler', () => {
  assert.equal(uebungsThema([{ id: 'a', name: 'A', fehler: 1 }]), null);
  assert.deepEqual(uebungsThema([{ id: 'a', name: 'A', fehler: 2 }, { id: 'b', name: 'B', fehler: 4 }]), { id: 'b', name: 'B', fehler: 4 });
  assert.match(rueckblickText({ name: 'Die vier Fälle', fehler: 3 }), /dreimal/);
  const p = {};
  assert.equal(uebungFertig(p, UEBUNG.aufgaben - 1).beutel, false);
  assert.equal(p.beutelGutschrift, undefined);
  assert.equal(uebungFertig(p, UEBUNG.aufgaben).beutel, true);
  assert.equal(p.beutelGutschrift, 1);
  const main = readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
  assert.match(main, /G\.PROFIL\.beutelGutschrift && !G\.run\.tutorial/, 'die Gutschrift wird am Anfang der nächsten Reise eingelöst');
});

test('Sammelziele: alle Skins einer Figur geben einen Erfolg mit Titel', () => {
  const ach = JSON.parse(readFileSync(new URL('../achievements.json', import.meta.url), 'utf8'));
  const borga = SKINS.filter((s) => s.ziel === 'borga').map((s) => s.id);
  const p = { skins: borga.slice(0, 2), erfolge: [] };
  assert.equal(skinsVollstaendig(p, 'borga'), false);
  assert.equal(skinTitel(p, 'borga', ach.erfolge), '');
  p.skins.push(borga[2]);
  assert.equal(skinsVollstaendig(p, 'borga'), true);
  assert.equal(skinTitel(p, 'borga', ach.erfolge), 'Meisterin der Esse');
  assert.equal(erfolgErfuellt({ skins: 'borga' }, p, {}), true);
  assert.equal(erfolgErfuellt({ skins: 'tiere' }, p, {}), false);
  assert.equal(skinsVollstaendig({ skins: SKINS.map((s) => s.id) }, 'alle'), true);
  for (const h of ['borga', 'eadrun', 'faelith', 'theron', 'ysolde']) assert.ok(ach.erfolge.some((e) => e.bedingung?.skins === h), h);
});

test('Satzglieder Klasse 5: jeder Satz hat ein Subjekt, das Prädikat an zweiter Stelle und höchstens zwei Prädikatsteile', async () => {
  const { gliederSatz } = await import('../js/aufgaben/themen.js');
  const ws = JSON.parse(readFileSync(new URL('../wortschatz.json', import.meta.url), 'utf8'));
  const saetze = ws.satzglieder.map(gliederSatz);
  assert.ok(saetze.length >= 40);
  for (const s of saetze) {
    const r = s.glieder.map((g) => g.rolle);
    assert.equal(r.filter((x) => x === 'S').length, 1, s.text);
    assert.equal(r[1], 'P', `Prädikat an zweiter Stelle: ${s.text}`);
    const p = r.filter((x) => x === 'P').length;
    assert.ok(p <= 2, s.text);
    if (p === 2) assert.equal(r.at(-1), 'P', `der zweite Teil steht am Ende: ${s.text}`);
    assert.equal(s.glieder.map((g) => g.text).join(' ') + '.', s.text);
    assert.match(s.text, /^[A-ZÄÖÜ]/);
  }
  // genug Übungsmaterial je Stufe: Dativ- und Akkusativobjekte, zweiteilige Prädikate, alle vier Adverbiale
  const zahl = (x) => saetze.filter((s) => s.glieder.some((g) => g.rolle === x)).length;
  for (const x of ['A', 'D', 'Z', 'O', 'G', 'W']) assert.ok(zahl(x) >= 5, `${x}: ${zahl(x)} Sätze`);
  assert.ok(saetze.filter((s) => s.glieder.filter((g) => g.rolle === 'P').length === 2).length >= 8);
});

test('Runenbeutel-Erklärung: einmal von selbst bei der ersten Rune, nie im Tutorial; Antippen des Beutels zeigt sie auch', async () => {
  const { sollBeutelErklaeren, SCHRITTE } = await import('../js/beutel-erklaerung.js');
  assert.equal(SCHRITTE.length, 4);
  assert.equal(sollBeutelErklaeren({}, { beutel: { an: 0 } }), false);
  assert.equal(sollBeutelErklaeren({}, { beutel: { an: 1 } }), true);
  assert.equal(sollBeutelErklaeren({ beutelErklaert: true }, { beutel: { an: 1 } }), false);
  assert.equal(sollBeutelErklaeren({}, { tutorial: true, beutel: { an: 1 } }), false);
  const ui = readFileSync(new URL('../js/runenbeutel-ui.js', import.meta.url), 'utf8');
  assert.match(ui, /bereit \? oeffnen\(\) : zeigeBeutelErklaerung\(\)/);
});

test('Adler: neuer Bogen ohne gehobenen Flügel; Satzzauber-Bögen für alle Tier-Skins', async () => {
  const p = readFileSync(new URL('../js/posen.js', import.meta.url), 'utf8');
  assert.match(p, /export const ERSATZ = \{\};/);
  const z = JSON.parse(readFileSync(new URL('../assets/zuordnung.json', import.meta.url), 'utf8'));
  for (const s of SKINS.filter((x) => x.fuer !== 'held')) assert.ok(z.ui.flaechen['helfer/' + s.id], 'helfer/' + s.id);
});

test('Eintippen: Nomen erscheinen von selbst groß, nur wenn der Buchstabe stimmt', async () => {
  const { grossWieLoesung } = await import('../js/aufgaben/formate/eintippen.js');
  assert.equal(grossWieLoesung('drachenschuppe', 'Drachenschuppe'), 'Drachenschuppe');
  assert.equal(grossWieLoesung('dr', 'Drachenschuppe'), 'Dr');
  assert.equal(grossWieLoesung('trachen', 'Drachen'), 'trachen');
  assert.equal(grossWieLoesung('schlage', 'schlage'), 'schlage');
});

test('Erster Skin: Fenwick zeigt einmal, wo man Skins anzieht', async () => {
  const { SKIN_SCHRITTE } = await import('../js/beutel-erklaerung.js');
  assert.equal(SKIN_SCHRITTE.length, 3);
  assert.match(SKIN_SCHRITTE.map((s) => s.text).join(' '), /Sammlung.*Skins.*Tragen/s);
  const ui = readFileSync(new URL('../js/runenbeutel-ui.js', import.meta.url), 'utf8');
  assert.match(ui, /if \(!G\.PROFIL\.skinErklaert\) \{ G\.PROFIL\.skinErklaert = true;/);
});

test('Wörtliche Rede gehört erst zu Klasse 7 und 8', async () => {
  const themen = JSON.parse(readFileSync(new URL('../themen.json', import.meta.url), 'utf8'));
  const { minStufe } = await import('../js/aufgaben/wahl.js');
  const rede = themen.themen.find((t) => t.id === 'rede');
  assert.equal(minStufe(rede, 5), 0);
  assert.equal(minStufe(rede, 7), 1);
});
