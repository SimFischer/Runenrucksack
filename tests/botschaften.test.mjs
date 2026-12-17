// Botschaften lesen: Briefe mit Fragen zum Leseverständnis. Jede Frage hat genau eine richtige Antwort, die im Text
// belegt ist (textstelle), die Texte haben die richtige Länge und alle Belohnungen gibt es wirklich.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const json = (f) => JSON.parse(readFileSync(new URL('../' + f, import.meta.url)));
const B = json('botschaften.json').briefe, OBEN = json('botschaften-oben.json').briefe, ALLE = [...B, ...OBEN];
const ITEMS = new Set(json('items.json').items.map((d) => d.id));
const REGIONEN = [json('regions.json').gebiete, ...json('regions.json').kapitel.map((k) => k.gebiete)].flat();
const GEBIETE = REGIONEN.map((g) => g.id);
const woerter = (t) => t.split(/\s+/).filter((w) => /[A-Za-zÄÖÜäöüß0-9]/.test(w)).length;

test('Mindestens 30 Briefe, verteilt auf alle Gebiete und Schwierigkeiten 1–3', () => {
  assert.ok(B.length >= 30, `${B.length} Briefe`);
  assert.equal(new Set(B.map((b) => b.id)).size, B.length, 'ids eindeutig');
  for (const g of GEBIETE) for (const s of [1, 2, 3]) {
    assert.ok(B.some((b) => b.gebiet === g && b.schwierigkeit === s), `${g}, Schwierigkeit ${s}`);
  }
  for (const b of B) assert.ok(GEBIETE.includes(b.gebiet), b.id);
});

test('Texte: 60–120 Wörter (Schwierigkeit 3 bis 180), kurze Sätze, mit Absender', () => {
  for (const b of B) {
    const n = woerter(b.text);
    assert.ok(n >= 60 && n <= (b.schwierigkeit === 3 ? 180 : 120), `${b.id}: ${n} Wörter`);
    assert.ok(b.absender, b.id);
    const saetze = b.text.split(/[.!?]+\s/).filter(Boolean);
    const laengster = Math.max(...saetze.map(woerter));
    assert.ok(laengster <= 22, `${b.id}: ein Satz mit ${laengster} Wörtern ist zu lang`);
  }
});

test('Briefe für 7/8 und Oberstufe: jede Klassenstufe bekommt nur ihre eigenen, in jedem Gebiet mindestens drei', async () => {
  const { briefeFuer, waehleBriefMerk } = await import('../js/botschaften.js');
  assert.equal(new Set(ALLE.map((b) => b.id)).size, ALLE.length, 'ids eindeutig');
  assert.deepEqual(briefeFuer(ALLE).map((b) => b.id), B.map((b) => b.id), 'Klasse 5 und 6: alles wie bisher');
  for (const k of [7, 11]) for (const g of GEBIETE) {
    const l = briefeFuer(ALLE, k).filter((b) => b.gebiet === g);
    assert.ok(l.length >= 3 && l.some((b) => b.schwierigkeit === 3) && (k === 11 || l.some((b) => b.schwierigkeit === 2)), `${k} ${g}`);
    // Reihum, bis alle der Stufe dran waren
    let merkliste = [];
    const schwer = l.filter((b) => b.schwierigkeit === 3), gesehen = new Set();
    for (let i = 0; i < schwer.length; i++) { const w = waehleBriefMerk(briefeFuer(ALLE, k), { gebiet: g, stufe: 3, merkliste, rng: () => 0.5 }); merkliste = w.merkliste; gesehen.add(w.brief.id); }
    assert.equal(gesehen.size, schwer.length);
  }
  for (const b of OBEN) {
    const n = woerter(b.text), laengster = Math.max(...b.text.split(/[.!?]+\s/).filter(Boolean).map(woerter));
    assert.ok(b.text.length <= 800 && n >= 70, `${b.id}: ${b.text.length} Zeichen, ${n} Wörter`);
    assert.ok(laengster <= (b.klasse === 11 ? 28 : 22), `${b.id}: Satz mit ${laengster} Wörtern`);
    assert.equal(b.fragen.length, 2, b.id);
    for (const f of b.fragen) {
      assert.ok(f.antworten.length === 4 && new Set(f.antworten).size === 4 && f.antworten.includes(f.richtig), b.id);
      assert.ok(f.belohnung.typ === 'gold' ? f.belohnung.menge <= 3 : ITEMS.has(f.belohnung.id), b.id);
    }
  }
});

test('Brief statt Begegnung: frühestens ab Tag 2, nie zwei Tage hintereinander, etwa jeden dritten Tag', async () => {
  const { newRun, finishBattle, seededRng } = await import('../js/logic.js');
  const items = json('items.json').items, regions = json('regions.json').gebiete;
  let briefe = 0, tage = 0;
  for (let s = 1; s <= 300; s++) {
    const rng = seededRng(s);
    const run = newRun(items, regions, { rng });
    let gestern = false;
    while (!run.over) {
      finishBattle(run, items, regions, true, 'Ork', rng);
      if (run.over) break;
      const heute = run.queue.includes('brief');
      assert.ok(!(heute && run.queue.includes('begegnung')), 'Brief statt, nicht zusätzlich zur Begegnung');
      assert.ok(!(heute && gestern), `Seed ${s}, Tag ${run.day}: zwei Briefe hintereinander`);
      briefe += heute ? 1 : 0; tage++;
      gestern = heute;
    }
  }
  const anteil = briefe / tage;
  assert.ok(anteil > 0.25 && anteil < 0.42, `Anteil Brief-Tage: ${anteil.toFixed(2)}`);
});

test('Briefwahl nach Gebiet und Lernstand; Auswertung mit Belohnung, Trost und markierter Textstelle', async () => {
  const { waehleBrief, werteAus, verbucheBrief } = await import('../js/botschaften.js');
  const b = waehleBrief(B, { gebiet: 'hrossmark', stufe: 3, gelesen: [], rng: () => 0 });
  assert.equal(b.gebiet, 'hrossmark');
  assert.equal(b.schwierigkeit, 3);
  const gelesen = B.filter((x) => x.gebiet === 'hrossmark' && x.schwierigkeit === 3).map((x) => x.id);
  assert.equal(waehleBrief(B, { gebiet: 'hrossmark', stufe: 3, gelesen, rng: () => 0 }).gebiet, 'hrossmark', 'alle gelesen: andere Schwierigkeit');
  const mila = B.find((x) => x.id === 'kw-mila-eis');
  const richtig = werteAus(mila, mila.fragen.map((f) => f.richtig));
  assert.deepEqual(richtig.belohnungen, mila.fragen.map((f) => f.belohnung));
  assert.deepEqual(richtig.belohnungen[0], { typ: 'item', id: 'eis' }, 'Orks fürchten Eis → Eis-Kristall');
  const falsch = werteAus(mila, ['Feuer und Rauch', mila.fragen[1].richtig]);
  assert.deepEqual(falsch.falsch.map((x) => x.textstelle), [mila.fragen[0].textstelle]);
  assert.ok(falsch.belohnungen.includes(mila.trost) && !falsch.belohnungen.includes(mila.fragen[0].belohnung));
  const profil = { lernstand: {} };
  verbucheBrief(profil, true);
  assert.equal(verbucheBrief(profil, true).stufe, 2, 'zwei Briefe ganz richtig → nächste Stufe');
  verbucheBrief(profil, false);
  assert.equal(profil.lernstand.lesen.sicher, 0);
});

test('Belegen: Jede Textstelle steht wörtlich im Brief und gehört zu 1–3 antippbaren Sätzen', async () => {
  const { saetzeVon, satzInStelle, belegRichtig, mitBeleg, werteAus, BELEG_GOLD } = await import('../js/botschaften.js');
  for (const b of ALLE) {
    const saetze = saetzeVon(b.text);
    assert.equal(saetze.join(' ').replace(/ +/g, ' '), b.text.replace(/ +/g, ' ').trim(), `${b.id}: Sätze ergeben den Text`);
    for (const f of b.fragen) {
      assert.ok(b.text.includes(f.textstelle), `${b.id}: Textstelle wörtlich im Text`);
      const treffer = saetze.filter((s) => satzInStelle(s, f.textstelle)).length;
      assert.ok(treffer >= 1 && treffer <= 3, `${b.id}: ${treffer} Sätze passen zu „${f.textstelle}“`);
    }
  }
  const ole = B.find((x) => x.id === 'kw-ole-pluenderer');
  const f = ole.fragen[0];
  assert.ok(mitBeleg(ole, f), 'Schwierigkeit 3: Beleg verlangt');
  assert.ok(!mitBeleg(B.find((x) => x.schwierigkeit === 1), f), 'Schwierigkeit 1: kein Beleg');
  const nr = saetzeVon(ole.text).findIndex((s) => s.startsWith('Als ein Blitz'));
  assert.ok(belegRichtig(ole, f, nr));
  assert.ok(!belegRichtig(ole, f, 0), 'Anrede ist kein Beleg');
  const alle = ole.fragen.map((q) => q.richtig);
  const mit = werteAus(ole, alle, [true, true]);
  assert.ok(mit.alleRichtig);
  assert.equal(mit.belohnungen.filter((x) => x.typ === 'gold' && x.menge === BELEG_GOLD).length, 2, 'je Beleg 1 Gold');
  const ohne = werteAus(ole, alle, [true, false]);
  assert.equal(ohne.alleRichtig, false, 'ohne Beleg nicht „ganz richtig“ (kein Aufstieg)');
  assert.equal(ohne.ohneBeleg, 1);
  assert.ok(!ohne.belohnungen.includes(ole.trost), 'kein Trost nötig: die Antworten stimmen');
});

test('Hinweise: gültige Gegner und Kräfte, wirken nur gegen den genannten Gegner und nur mit passender Kraft', async () => {
  const { merkeHinweis, hinweisMods, hinweiseImKampf } = await import('../js/botschaften.js');
  const { matches } = await import('../js/mods.js');
  const items = json('items.json').items;
  const kraefte = new Set(items.filter((d) => d.art === 'kraft').map((d) => d.id));
  const E = json('enemies.json');
  const gegnerListe = (E.gegner || E.enemies || Object.values(E).find(Array.isArray));
  const regionen = REGIONEN;
  const mit = ALLE.filter((b) => b.hinweis);
  assert.ok(mit.length >= 6, `${mit.length} Briefe mit Hinweis`);
  for (const b of mit) {
    const h = b.hinweis;
    assert.ok(kraefte.has(h.kraft), `${b.id}: Kraft ${h.kraft}`);
    assert.ok(h.prozent >= 10 && h.prozent <= 40, `${b.id}: ${h.prozent} %`);
    if (h.gegner !== 'alle') {
      assert.ok(gegnerListe.some((e) => e.id === h.gegner), `${b.id}: Gegner ${h.gegner}`);
      const reg = regionen.find((r) => r.id === b.gebiet);
      const spaeter = regionen.slice(regionen.indexOf(reg));
      assert.ok(spaeter.some((r) => r.gegner.includes(h.gegner) || r.boss === h.gegner), `${b.id}: ${h.gegner} kommt nach dem Brief noch vor`);
    }
  }
  const run = {};
  const ole = B.find((x) => x.id === 'kw-ole-pluenderer');
  merkeHinweis(run, ole);
  merkeHinweis(run, ole);
  assert.equal(run.hinweise.length, 1, 'derselbe Brief zählt einmal');
  assert.equal(hinweisMods(run, 'spaeher').length, 0, 'gilt nicht gegen andere Gegner');
  const [mod] = hinweisMods(run, 'pluenderer');
  assert.ok(matches(mod.filter, { id: 'blitz' }), 'Blitz-Kristall');
  assert.ok(matches(mod.filter, { id: 'blitz+schwert', teile: { kraft: 'blitz', traeger: 'schwert' } }), 'Blitzschwert');
  assert.ok(!matches(mod.filter, { id: 'feuer+schwert', teile: { kraft: 'feuer', traeger: 'schwert' } }), 'Feuerschwert nicht');
  assert.ok(!matches(mod.filter, { id: 'schwert' }), 'Schwert ohne Kraft nicht');
  assert.deepEqual(hinweiseImKampf(run, 'pluenderer', [{ id: 'schwert' }]).map((x) => x.genutzt), [false]);
  assert.deepEqual(hinweiseImKampf(run, 'pluenderer', [{ id: 'blitz' }]).map((x) => x.genutzt), [true]);
});
