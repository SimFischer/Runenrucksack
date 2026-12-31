// Bildschirmfotos und Layout-Prüfung in einem echten Browser (headless Chrome oder Edge).
// Für jede Größe (iPad quer) werden die wichtigsten Bildschirme aufgerufen, fotografiert und geprüft:
// - kein seitliches Scrollen (scrollWidth = innerWidth), auf Start, Figurenwahl, Spielfeld und Kampf auch kein senkrechtes;
// - keine Emojis im sichtbaren Text (Ausnahme: Ersatz für fehlende Item-Bilder, Klasse .emoji-ersatz);
// - nichts Bedienbares ist abgeschnitten (abgeschnitten); Kästen zum Scrollen werden nur genannt;
// - wo angegeben (frei): Diese Elemente überlappen sich nicht (getBoundingClientRect);
// - Lerninhalte (Aufgaben, Quiz, Item-Infos, Buch, Regelkarten, Heldencode) stehen nie in der Titelschrift,
//   in Großbuchstaben (text-transform) oder in Kapitälchen.
//
//   node tools/serve.mjs                                        (in einem zweiten Fenster)
//   node tools/bildschirme.mjs [url] [ordner] [größen]
//   z. B. node tools/bildschirme.mjs http://localhost:8080/ docs/screenshots 1180x820
//
// Ohne Ordner werden keine Fotos gespeichert (nur Prüfung). Größen: Komma-Liste, Standard 1024x768,1180x820,1366x1024.
// Exit-Code 1, wenn eine Prüfung fehlschlägt.
import { spawn } from 'node:child_process';
import { existsSync, readFileSync, mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const URL_ = process.argv[2] || 'http://localhost:8080/';
const ORDNER = process.argv[3] && process.argv[3] !== '-' ? process.argv[3] : null;
const GROESSEN = (process.argv[4] || '1024x768,1180x820,1366x1024').split(',').map((g) => g.split('x').map(Number));
const NUR = process.argv[5] ? process.argv[5].split(',') : null; // nur bestimmte Bildschirme

const CHROME = [process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
].find((p) => p && existsSync(p));
if (!CHROME) { console.error('Kein Chrome gefunden. Bitte CHROME=/pfad/zu/chrome setzen.'); process.exit(2); }

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const port = 9300 + Math.floor(Math.random() * 300);
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, '--user-data-dir=' + mkdtempSync(join(tmpdir(), 'rr-fotos-')), '--window-size=1400,1100', 'about:blank']);
let list;
for (let i = 0; i < 50; i++) { try { list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); if (list.some((t) => t.type === 'page')) break; } catch { /* startet noch */ } await sleep(200); }
const ws = new WebSocket(list.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const pending = {}; const jsFehler = [];
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (d.id && pending[d.id]) { pending[d.id](d); delete pending[d.id]; }
  if (d.method === 'Runtime.exceptionThrown') jsFehler.push(JSON.stringify(d.params.exceptionDetails).slice(0, 300));
};
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expr) => {
  const r = await send('Runtime.evaluate', { expression: `(async () => { ${expr} })()`, returnByValue: true, awaitPromise: true });
  if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 400));
  return r.result?.result?.value;
};
await send('Runtime.enable');
await send('Page.enable');

// Gemeinsame Hilfen in der Seite
const HILFEN = `
  window.__s = (ms) => new Promise((r) => setTimeout(r, ms));
  window.__klick = async (sel, warten = 350) => { const e = typeof sel === 'string' ? document.querySelector(sel) : sel; if (!e) throw new Error('fehlt: ' + sel); e.click(); await __s(warten); };
  window.__knopf = async (text, warten = 400) => { const b = [...document.querySelectorAll('button')].find((x) => x.offsetParent && x.textContent.includes(text)); if (!b) throw new Error('Knopf fehlt: ' + text); b.click(); await __s(warten); };
  window.__G = (await import(new URL('js/state.js', location.href).href)).G;
  __G.ohneUebergang = true; // Nacht/Morgen-Übergang nur in den eigenen Szenen
  window.__stimmung = await import(new URL('js/stimmung.js', location.href).href);
`;

async function laden(profil = null) {
  await send('Page.navigate', { url: URL_ });
  for (let i = 0; i < 50; i++) { await sleep(150); if (await ev(`return location.href.startsWith('http') && document.readyState !== 'loading';`)) break; }
  await ev(`localStorage.clear(); ${profil ? `localStorage.setItem('runenrucksack.profil.v1', ${JSON.stringify(JSON.stringify(profil))}); localStorage.setItem('runenrucksack.tutorial', 'fertig');` : ''} return 1;`);
  await send('Page.reload');
  for (let i = 0; i < 600; i++) { await sleep(150); if (await ev(`return !!document.querySelector('#btn-known')?.onclick; /* erst nach dem Laden der Spieldaten */`)) break; }
  await sleep(400);
  await ev(HILFEN + 'return 1;');
}

const PROFIL = { v: 1, klassenstufe: 5, xp: 420, buch: ['komp:feuer+axt', 'stufe:axt:2'], erfolge: [], figuren: [], designs: [], design: 'leder', stats: { laeufe: 2, siege: 9 }, figurSiege: [], tutorial: true, lernstand: {}, regeln: [], klasse: null };

// Satzschmiede: Profil auf Stufe 3 (mit Adverbialen; die Lehrkraft hat Stufe 3 freigegeben) und mit zwei Sprüchen
const PROFIL_SATZ = { ...PROFIL, satzschmiedeGesehen: true, lernstand: { satzglieder: { stufe: 3, sicher: 0 } }, klasse: { themen: { satzglieder: 3 } },
  sprueche: [{ satz: 'Eadrun schlägt den Ork.', verb: 'schlagen', umgestellt: false, werte: 'Schaden 7,5 · alle 4 s' },
    { satz: 'Sofort schützt die Eule uns.', verb: 'schützen', umgestellt: true, werte: 'Block 11 · alle 4,2 s' }] };

// Kapitel 1 ist geschafft: Kapitel 2 ist frei, der Rucksack ist gemerkt
const PROFIL_K2 = { ...PROFIL, kapitel: 2, stats: { laeufe: 4, siege: 22, gewonnen: 1 }, rucksack: { hero: 'eadrun', unterklasse: 'sturmreiterin', begleiter: 'igel', items: [
  { id: 'feuer+schwert', stern: 2 }, { id: 'speer', stern: 2, sockel: { siegel: 'siegel-der', runen: [] } }, { id: 'kettenhemd' }, { id: 'heiltrank' }, { id: 'schild', stern: 2 }, { id: 'brot' }, { id: 'horn' }, { id: 'stiefel', stern: 3 }, { id: 'helm' }] } };
const KAP2_WAHL = `await __klick('#btn-known'); await __klick('#btn-new', 500); await __klick('[data-kapitel="2"]', 500);`;
// Kapitel 2 starten und die Schritte am Morgen selbst bestimmen: __weiter('tor') lädt den Lauf mit dieser Warteschlange neu
const KAP2 = `${KAP2_WAHL} for (const i of [0, 1, 2]) await __klick('[data-nr="' + i + '"]', 60); await __klick('.lieblinge [data-los]', 400); await __klick('#sammlung-layer [data-los]', 1800);
  const __nein = document.querySelector('#aufgabe [data-nein]'); if (__nein) { __nein.click(); await __s(300); }
  const __st = await import(new URL('js/state.js', location.href).href);
  const __weiter = (...q) => { __G.run.queue = q; document.querySelector('#modal').hidden = true; document.querySelectorAll('.raetseltor, .reise').forEach((x) => x.remove()); __st.save(); document.querySelector('#btn-continue').click(); setTimeout(() => document.querySelectorAll('#tip-bubble').forEach((x) => x.remove()), 300); };`;
const ALDAMAR = `${KAP2} __G.run.day = 16; delete __G.run.dunkel; __G.run.mauer = true;`;

// Lauf starten (Figur Eadrun) bis zum Spielfeld
const SATZ = `
      const { zeigeSatzschmiede } = await import(new URL('js/satzschmiede-ui.js', location.href).href);
      if (__G.PROFIL.sprueche) __G.PROFIL.lernstand.satzglieder = { stufe: 3, sicher: 0 };
      __G.run.day = 3; zeigeSatzschmiede(() => {}); await __s(500);
      const satzKarte = async (t) => {
        const el = [...document.querySelectorAll('#satz-layer .satz-karte')].find((k) => k.textContent.trim() === t && !k.classList.contains('benutzt')
          && (!document.querySelector('.satz-hinweis') || k.closest('.satz-leiste')));
        if (!el) return; // Karten werden je Besuch neu gezogen
        const r = el.getBoundingClientRect(), o = { bubbles: true, clientX: r.x + 8, clientY: r.y + 8, pointerId: 1, isPrimary: true };
        el.dispatchEvent(new PointerEvent('pointerdown', o)); window.dispatchEvent(new PointerEvent('pointerup', o)); await __s(150);
      };`;
const LAUF = `
  await __klick('#btn-known'); await __klick('#btn-new', 500);
  // Figurenwahl abwarten (online laden die Bilder langsamer)
  let karte = null;
  for (let t = 0; t < 30 && !karte; t++) { karte = [...document.querySelectorAll('.hero-card, .figur-karte')].find((k) => k.textContent.includes('Eadrun')); if (!karte) await __s(100); }
  await __klick(karte, 500);
  for (let k = 0; k < 5; k++) {
    // Nach der Figur kommen Begleiterwahl (den Igel antippen) und Design-Wahl, dann die Schicksalsrune
    const bk = document.querySelector('.begleiter-karte[data-begleiter="igel"]');
    if (bk && !document.querySelector('#figur-detail:not([hidden]) [data-los]')) { bk.click(); await __s(400); }
    const dw = document.querySelector('#sammlung-layer [data-los]'); if (dw) { dw.click(); await __s(600); continue; }
    const los = [...document.querySelectorAll('button')].find((b) => b.offsetParent && /aufbrechen/i.test(b.textContent));
    if (los) { los.click(); await __s(700); }
  }
  const offen = document.querySelector('#aufgabe [data-nein]'); if (offen) { offen.click(); await __s(400); }
  const go = [...document.querySelectorAll('button')].find((b) => b.offsetParent && /Los geht/.test(b.textContent));
  if (go) { go.click(); await __s(600); }
  // Artefakt zum Start (js/artefakte-ui.js): in den Szenen ohne Artefakt weiter
  for (let t = 0; t < 10 && !document.querySelector('.artefakt-wahl') && __G.run?.queue?.includes('artefakt'); t++) await __s(100);
  if (document.querySelector('.artefakt-wahl')) { __G.run.queue = __G.run.queue.filter((q) => q !== 'artefakt'); delete __G.run.artefaktWahl; (await import(new URL('js/ui.js', location.href).href)).closeModal(); await __s(200); }
  const G = __G;
  G.run.items = [
    { uid: 801, id: 'feuer+schwert', area: 'bag', x: 0, y: 0, rot: 0, stern: 2 },
    { uid: 802, id: 'schild', area: 'bag', x: 1, y: 0, rot: 0 },
    { uid: 803, id: 'rune-scharf', area: 'bag', x: 1, y: 1, rot: 3 },
    { uid: 804, id: 'apfel', area: 'store', x: 0, y: 0, rot: 0 },
    { uid: 805, id: 'heiltrank', area: 'bag', x: 2, y: 0, rot: 0 },
  ];
  G.run.gold = 14;
  const lock = document.querySelector('.lock'); if (lock) { lock.click(); await __s(150); lock.click(); await __s(300); }
  await __s(400); for (const n of document.querySelectorAll('#aufgabe [data-nein]')) { n.click(); await __s(300); }
  document.getElementById('tip-bubble')?.remove();
`;

// Kampf bis zum Ende: Spieler stark oder schwach machen, dann „Überspringen“
const KARTEN = `
  __G.run.items = [
    { uid: 801, id: 'feuer+axt', area: 'bag', x: 0, y: 0, rot: 0, stern: 3, sockel: { siegel: 'siegel-die', runen: ['rune-scharf', 'rune-schwer'] } },
    { uid: 802, id: 'schild', area: 'bag', x: 1, y: 0, rot: 0, stern: 2, sockel: { siegel: 'siegel-der', runen: [] } },
    { uid: 803, id: 'dolch', area: 'bag', x: 3, y: 0, rot: 0, sockel: { siegel: 'siegel-der', runen: ['rune-scharf'] } },
    { uid: 805, id: 'apfel', area: 'bag', x: 3, y: 1, rot: 0 },
    { uid: 806, id: 'eis+bogen', area: 'bag', x: 1, y: 2, rot: 1 },
    { uid: 804, id: 'feuer+schwert', area: 'store', x: 0, y: 0, rot: 0, stern: 2 },
    { uid: 808, id: 'rune-scharf', area: 'store', x: 1, y: 0, rot: 0 },
    { uid: 809, id: 'siegel-das', area: 'store', x: 2, y: 0, rot: 0 },
  ];
  __G.run.gold = 20;
`;

// Satzzauber: Kampf bis zum leuchtenden Knopf, Karten antippen, zaubern
const ZAUBER = `${LAUF} const run = __G.run; run.day = 3; run.queue = []; __G.PROFIL.lernstand = { faelle: { stufe: window.__stufe || 1, sicher: 0 } };
  const __zaubere = async (stufe, worte) => { __G.PROFIL.lernstand.faelle.stufe = stufe; __G.PROFIL.satzzauberGesehen = true; (await import(new URL('js/battle-ui.js', location.href).href)).startNight(() => {}); await __s(300); document.querySelector('#btn-start-battle').click();
    for (let t = 0; t < 300 && !document.querySelector('#btn-zauber.bereit'); t++) await __s(100); await __klick('#btn-zauber', 400); };
  const __lege = (f) => { for (const w of f) { const b = [...document.querySelectorAll('#zauber .zb-karte:not(:disabled)')].find((x) => w.test(x.dataset.v || x.textContent)); if (!b) throw new Error('Karte fehlt: ' + w); b.click(); } };`;
const WEGE = `${LAUF} const __w = await import(new URL('js/wege.js', location.href).href), __l = await import(new URL('js/logic.js', location.href).href);
  const __h = await import(new URL('js/halte.js', location.href).href), __r = await import(new URL('js/reisekarte.js', location.href).href); const run = __G.run;
  run.wege = __w.erzeugeWege(__l.seededRng(4)); const __geh = (bis) => { for (let d = 2; d < bis; d++) if (run.wege.plan[d]) { run.day = d; __w.geheWeg(run, __w.wahlAn(run.wege, d)[0].bahn); } run.day = bis; run.queue = []; };
  const __karte = (waehlen) => __r.zeigeReisekarte(() => {}, { held: __G.HEROES[0], waehlen }); const __halt = async (art) => { __h.zeigeHalt(art, () => { window.__fertig = true; }, () => {}); await __s(500); };`;
const KAMPF = (sieg) => `${LAUF}
  ${sieg ? '' : "__G.run.items = [{ uid: 900, id: 'apfel', area: 'bag', x: 0, y: 0, rot: 0 }];"}
  await __klick('#btn-fight', 800);
  const ok = document.querySelector('#modal:not([hidden]) [data-ok]'); if (ok) { ok.click(); await __s(400); }
`;

const BILDSCHIRME = [
  { name: 'start-erstbesuch', profil: null, ohneScroll: true, schritte: '' },
  { name: 'start', profil: PROFIL, ohneScroll: true, schritte: `await __klick('#btn-known');` },
  { name: 'figurenwahl', profil: PROFIL, ohneScroll: true, schritte: `await __klick('#btn-known'); await __klick('#btn-new', 600);` },
  { name: 'begleiterwahl', profil: PROFIL, ohneScroll: true, schritte: `await __klick('#btn-known'); await __klick('#btn-new', 600);
      let karte = null;
      for (let t = 0; t < 30 && !karte; t++) { karte = [...document.querySelectorAll('.figur-karte')].find((k) => k.textContent.includes('Eadrun')); if (!karte) await __s(100); }
      await __klick(karte, 400);
      await __klick([...document.querySelectorAll('button')].find((b) => b.offsetParent && /aufbrechen/i.test(b.textContent)), 600);` },
  { name: 'begleiter-detail', profil: PROFIL, ohneScroll: true, schritte: `await __klick('#btn-known'); await __klick('#btn-new', 600);
      let karte = null;
      for (let t = 0; t < 30 && !karte; t++) { karte = [...document.querySelectorAll('.figur-karte')].find((k) => k.textContent.includes('Eadrun')); if (!karte) await __s(100); }
      await __klick(karte, 400);
      await __klick([...document.querySelectorAll('button')].find((b) => b.offsetParent && /aufbrechen/i.test(b.textContent)), 600);
      await __klick('.begleiter-karte[data-begleiter="pony"]', 500);` },
  { name: 'begleiter-gesperrt', profil: PROFIL, ohneScroll: true, schritte: `await __klick('#btn-known'); await __klick('#btn-new', 600);
      let karte = null;
      for (let t = 0; t < 30 && !karte; t++) { karte = [...document.querySelectorAll('.figur-karte')].find((k) => k.textContent.includes('Eadrun')); if (!karte) await __s(100); }
      await __klick(karte, 400);
      await __klick([...document.querySelectorAll('button')].find((b) => b.offsetParent && /aufbrechen/i.test(b.textContent)), 600);
      await __klick('.begleiter-karte[data-begleiter="falke"]', 500);` },
  { name: 'begleiter-sammlung', profil: PROFIL, ohneScroll: false, schritte: `await __klick('#btn-known'); await __klick('#btn-sammlung', 500);
      await __klick('#sammlung-layer [data-tab="begleiter"]', 400);` },
  { name: 'figur-detail', profil: PROFIL, ohneScroll: true, schritte: `await __klick('#btn-known'); await __klick('#btn-new', 600);
      const k = [...document.querySelectorAll('.hero-card, .figur-karte')].find((x) => x.textContent.includes('Borga')); await __klick(k, 600);` },
  { name: 'spielfeld', profil: PROFIL, ohneScroll: true, schritte: LAUF },
  // Gegenstandskarten mit Sternen, Kraft-Abzeichen, Sockeln und Nominalgruppe (Rucksack, Lager, Laden)
  { name: 'karten', profil: PROFIL, ohneScroll: true, schritte: `${LAUF}${KARTEN} await __klick('#btn-reroll', 400);` },
  { name: 'menue', profil: PROFIL, ohneScroll: true, schritte: `${LAUF}${KARTEN} await __klick('#btn-menu', 600);` },
  { name: 'menue-kampf', profil: PROFIL, ohneScroll: true, schritte: `${LAUF}${KARTEN} await __klick('#btn-fight', 1200); await __klick('#btn-menu-kampf', 600);` },
  // Übungskampf gegen den Strohpuppen-Ork (wie im Tutorial)
  { name: 'kampf-uebung', profil: PROFIL, ohneScroll: true, schritte: `${LAUF}${KARTEN} __G.run.tutorial = true; await __klick('#btn-fight', 1200);` },
  // Stimmung: Nacht bricht herein, Morgen graut, Händler spricht
  { name: 'nacht', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.ohneUebergang = false; await __klick('#btn-fight', 2000);` },
  { name: 'morgen', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.ohneUebergang = false;
      __stimmung.zeigeUebergang('morgen', __stimmung.morgenText('Kleinwurzel', true, 2, 10, 10), 'assets/hintergrund-kleinwurzel.webp', () => {}); await __s(1300);` },
  { name: 'haendler-spricht', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __stimmung.haendlerSagt('morgen'); await __s(600);` },
  // Kapitel 2 (js/kapitel.js): Wahl des Kapitels, Lieblingsstücke, Duramar
  { name: 'kapitel-wahl', profil: PROFIL_K2, ohneScroll: true, schritte: `await __klick('#btn-known'); await __klick('#btn-new', 900);` },
  { name: 'lieblinge', profil: PROFIL_K2, ohneScroll: true, schritte: `await __klick('#btn-known'); await __klick('#btn-new', 500); await __klick('[data-kapitel="2"]', 500); await __klick('[data-nr="0"]', 100); await __klick('[data-nr="2"]', 300);` },
  { name: 'lieblinge-leihe', profil: { ...PROFIL_K2, rucksack: null }, ohneScroll: true, schritte: `${KAP2_WAHL} await __klick([...document.querySelectorAll('.figur-karte')].find((k) => k.textContent.includes('Eadrun')), 400); await __klick('[data-los]', 400); await __klick('.begleiter-karte[data-begleiter="igel"]', 400); await __klick('#figur-detail [data-los]', 600);` },
  { name: 'duramar-ankunft', profil: PROFIL_K2, schritte: `${KAP2} __weiter('gebiet'); await __s(500);` },
  { name: 'duramar-laden', profil: PROFIL_K2, ohneScroll: true, schritte: `${KAP2} __weiter(); await __s(600);` },
  { name: 'duramar-laden-hell', profil: PROFIL_K2, ohneScroll: true, schritte: `${KAP2} __G.run.licht = { tag: 11, zahl: 3 }; __weiter(); await __s(1500);` },
  { name: 'duramar-tor', profil: PROFIL_K2, ohneScroll: true, schritte: `${KAP2} __weiter('tor'); await __s(600);` },
  { name: 'duramar-karte', profil: PROFIL_K2, ohneScroll: true, schritte: `${KAP2} __G.run.day = 12; __weiter('weg'); await __s(900);` },
  { name: 'duramar-kampf', profil: PROFIL_K2, ohneScroll: true, schritte: `${KAP2} __G.run.licht = { tag: 11, zahl: 4 }; __weiter(); await __s(400); (await import(new URL('js/battle-ui.js', location.href).href)).startNight(() => {}); await __s(900);` },
  // Gegenstände aus Duramar im Laden, im Rucksack (mit Werkzeugtasche) und im Infofenster
  { name: 'duramar-gegenstaende', profil: PROFIL_K2, ohneScroll: true, schritte: `${KAP2} const L = await import(new URL('js/logic.js', location.href).href); __G.run.gold = 30;
      while (L.growBag(__G.run)) {} L.attachTasche(__G.run, __G.DEFS.werkzeugtasche);
      __G.run.items = [['spitzhacke',0,0],['amboss',2,0],['edelstein',4,0],['grubenlampe',5,0,3],['edelstein',5,1]].map(([id,x,y,stern],i)=>({uid:970+i,id,area:'bag',x,y,rot:0,...(stern?{stern}:{})}));
      __G.run.taschen = {}; __G.run.shop = ['spitzhacke','amboss','edelstein','grubenlampe','werkzeugtasche'].map((id) => ({ id, locked: false })); __weiter(); await __s(500);` },
  { name: 'duramar-buch', profil: PROFIL_K2, ohneScroll: true, schritte: `await __klick('#btn-known'); __G.PROFIL.buch = [...__G.PROFIL.buch, 'stufe:amboss:2', 'stufe:spitzhacke:2', 'schatz:werkzeugtasche']; (await import(new URL('js/buch-ui.js', location.href).href)).zeigeBuch(); await __klick('[data-seite="besondere"]', 400);` },
  { name: 'duramar-anfuehrer', profil: PROFIL_K2, ohneScroll: true, schritte: `${KAP2} __G.run.day = 15; __weiter(); await __s(400); (await import(new URL('js/battle-ui.js', location.href).href)).startNight(() => {}); await __s(900);` },
  { name: 'duramar-stark', profil: PROFIL_K2, ohneScroll: true, schritte: `${KAP2} __G.run.day = 13; __G.run.elite = { tag: 13, falle: true }; __weiter(); await __s(400); (await import(new URL('js/battle-ui.js', location.href).href)).startNight(() => {}); await __s(900);` },
  // Aldamar (Tage 16 bis 20): Ankunft, Laden mit der Stadtmauer, Karte, Kämpfe
  { name: 'aldamar-ankunft', profil: PROFIL_K2, schritte: `${ALDAMAR} __weiter('gebiet'); await __s(500);` },
  { name: 'aldamar-laden', profil: PROFIL_K2, ohneScroll: true, schritte: `${ALDAMAR} __G.run.steine = { tag: 16, zahl: 3 }; __weiter(); await __s(900); if (document.querySelectorAll('.mauer i.an').length !== 3) throw new Error('Steine fehlen');` },
  { name: 'aldamar-karte', profil: PROFIL_K2, ohneScroll: true, schritte: `${ALDAMAR} __G.run.day = 17; __weiter('weg'); await __s(900);` },
  { name: 'aldamar-karte-ansehen', profil: PROFIL_K2, ohneScroll: true, schritte: `${ALDAMAR} __weiter(); await __s(400); (await import(new URL('js/reisekarte.js', location.href).href)).zeigeReisekarte(() => {}, { held: __G.HEROES[0] }); await __s(900);` },
  { name: 'aldamar-kampf', profil: PROFIL_K2, ohneScroll: true, schritte: `${ALDAMAR} __G.run.steine = { tag: 16, zahl: 4 }; __weiter(); await __s(400); (await import(new URL('js/battle-ui.js', location.href).href)).startNight(() => {}); await __s(900);` },
  { name: 'aldamar-stark', profil: PROFIL_K2, ohneScroll: true, schritte: `${ALDAMAR} __G.run.day = 18; __G.run.elite = { tag: 18, falle: true }; __weiter(); await __s(400); (await import(new URL('js/battle-ui.js', location.href).href)).startNight(() => {}); await __s(900);` },
  { name: 'aldamar-gegenstaende', profil: PROFIL_K2, ohneScroll: true, schritte: `${ALDAMAR} const L = await import(new URL('js/logic.js', location.href).href); __G.run.gold = 30;
      while (L.growBag(__G.run)) {} L.attachTasche(__G.run, __G.DEFS.rittertasche);
      __G.run.items = [['lanze',0,1],['banner',1,0],['fluegelhelm',2,0],['mauerstein',3,0],['mauerstein',5,2],['fluegelhelm',5,3,3]].map(([id,x,y,stern],i)=>({uid:970+i,id,area:'bag',x,y,rot:0,...(stern?{stern}:{})}));
      __G.run.taschen = {}; __G.run.shop = ['fluegelhelm','lanze','banner','mauerstein','rittertasche'].map((id) => ({ id, locked: false })); __weiter(); await __s(500);` },
  // Klasse 5 und 6: lange Sätze und viele Karten
  { name: 'k5-sortiert', profil: { ...PROFIL, lernstand: { satzbau: { stufe: 2, sicher: 0 } } }, ohneScroll: true, schritte: `${LAUF} (await import(new URL('js/aufgaben/spiel.js', location.href).href)).frageImSpiel({ kandidaten: ['satzbau'], format: 'sortieren', nein: 'Aufgeben' }); await __s(600);
      for (let i = 0; i < 3; i++) { const k = document.querySelector('#aufgabe .af-ablage .af-karte'), r = k.getBoundingClientRect(), o = { clientX: r.left + 20, clientY: r.top + 20, bubbles: true, pointerId: 1, isPrimary: true, button: 0 };
        k.dispatchEvent(new PointerEvent('pointerdown', o)); (k.isConnected ? k : window).dispatchEvent(new PointerEvent('pointerup', o)); await __s(150); document.querySelectorAll('#aufgabe .af-kiste')[i % 2].click(); await __s(250); }
      if (!document.querySelector('#aufgabe .af-kiste-inhalt .af-karte')) throw new Error('nichts einsortiert');` },
  ...[['satzbau', 1, 'sortieren'], ['satzbau', 2, 'sortieren'], ['satzbau', 3, 'auswahl'], ['satzbau', 2, 'luecke'], ['grossklein', 2, 'fehler'], ['pronomen', 1, 'sortieren'], ['wortbildung', 1, 'sortieren'], ['grossklein', 3, 'sortieren'], ['personalformen', 3, 'fehler'], ['satzglieder', 2, 'ordnen'], ['zeitformen', 3, 'auswahl'], ['artikel', 3, 'sortieren'], ['mehrzahl', 3, 'paare'], ['dass', 2, 'auswahl'], ['dass', 3, 'luecke'], ['strategien', 1, 'sortieren'], ['strategien', 2, 'sortieren'], ['strategien', 3, 'auswahl'], ['laute', 1, 'sortieren'], ['dehnung', 2, 'buchstaben'], ['faelle', 3, 'eintippen'], ['faelle', 3, 'paare']].map(([t, s, f]) => ({ name: `k5-${t}-${s}-${f}`, profil: { ...PROFIL, lernstand: { [t]: { stufe: s, sicher: 0 } } }, ohneScroll: true, schritte: `${LAUF} (await import(new URL('js/aufgaben/spiel.js', location.href).href)).frageImSpiel({ kandidaten: ['${t}'], format: '${f}', nein: 'Aufgeben' }); await __s(600); if (!document.querySelector('#aufgabe')) throw new Error('fehlt');` })),
  ...[[1, 'auswahl'], [1, 'sortieren'], [2, 'auswahl'], [2, 'luecke'], [3, 'auswahl'], [3, 'luecke']].map(([s, f]) => ({ name: `rede-${s}-${f}`, profil: { ...PROFIL, lernstand: { rede: { stufe: s, sicher: 0 } } }, ohneScroll: true, schritte: `${LAUF} (await import(new URL('js/aufgaben/spiel.js', location.href).href)).frageImSpiel({ kandidaten: ['rede'], format: '${f}', nein: 'Aufgeben' }); await __s(600); if (!document.querySelector('#aufgabe')) throw new Error('fehlt');` })),
  { name: 'aldamar-brief', profil: PROFIL_K2, ohneScroll: true, schritte: `${ALDAMAR} __G.PROFIL.lernstand.lesen = { stufe: 3, sicher: 0 }; __G.run.day = 17; __weiter('brief'); await __s(900);` },
  { name: 'aldamar-anfuehrer', profil: PROFIL_K2, ohneScroll: true, schritte: `${ALDAMAR} __G.run.day = 20; __weiter(); await __s(400); (await import(new URL('js/battle-ui.js', location.href).href)).startNight(() => {}); await __s(900);` },
  ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ name: 'geschichte-' + n, profil: null, ohneScroll: true, schritte: `__G.ohneUebergang = false; await __klick('#btn-first', 400); await __klick('[data-klasse="5"]', 1500); for (let i = 1; i < ${n}; i++) await __klick('.ge-weiter', 420); await __s(2600); document.getAnimations().forEach((a) => { try { a.finish(); } catch { /* endlos */ } }); await __s(200);` })),
  { name: 'geschichte-ende', profil: null, ohneScroll: true, schritte: `__G.ohneUebergang = false; await __klick('#btn-first', 400); await __klick('[data-klasse="5"]', 800); for (let i = 0; i < 8; i++) await __klick('.ge-weiter', 420); await __s(900); if (document.querySelector('.geschichte') || !__G.run?.tutorial) throw new Error('Tutorial startet nicht nach der Geschichte');` },
  { name: 'geschichte-neu', profil: PROFIL, ohneScroll: true, schritte: `__G.ohneUebergang = false; await __klick('#btn-known'); await __klick('#btn-new', 900); if (!document.querySelector('.geschichte')) throw new Error('Geschichte fehlt'); await __klick('.ge-weg', 900); if (document.querySelector('#heroes').hidden) throw new Error('keine Figurenwahl'); await __klick('[data-held=theron], [data-held=borga]');` },
  { name: 'geschichte-menue', profil: PROFIL, schritte: `await __klick('#btn-known', 600);` },
  { name: 'geschichte-seite', profil: PROFIL, ohneScroll: true, schritte: `const { merkeSeite, zeigeSeite } = await import(new URL('js/geschichte.js', location.href).href); merkeSeite(__G.PROFIL, 'kleinwurzel'); if (merkeSeite(__G.PROFIL, 'kleinwurzel')) throw new Error('doppelt'); merkeSeite(__G.PROFIL, 'hrossmark'); zeigeSeite('hrossmark', () => {}); await __s(3200);` },
  { name: 'duramar-licht', profil: PROFIL_K2, ohneScroll: true, schritte: `${KAP2} __weiter('gebiet'); await __s(700); await __klick('#modal [data-act="go"]', 900);` },
  { name: 'duramar-ende', profil: PROFIL_K2, schritte: `${KAP2} const { zeigeLaufende } = await import(new URL('js/ende-ui.js', location.href).href); const { laufAbschluss } = await import(new URL('js/fortschritt.js', location.href).href); Object.assign(__G.run, { day: 15, wins: 4, over: 'won' }); zeigeLaufende(__G.run, laufAbschluss(__G.PROFIL, __G.run, { achievements: __G.ACH }), { neu() {}, home() {} }); await __s(900);` },
  // Fenwicks Rückblick (js/rueckblick.js): Angebot, erste Übungsrune, Ergebnis
  // Artefakte (js/artefakte.js): Auswahl am Start, nach dem Anführer, Leiste im Info-Feld
  { name: 'artefakt-start', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const { zeigeArtefaktWahl } = await import(new URL('js/artefakte-ui.js', location.href).href); __G.run.artefaktWahl = ['turmschild', 'lebensquell', 'riesenguertel']; zeigeArtefaktWahl(false, () => {}); await __s(900); document.querySelectorAll('.artefakt-karte')[0].click(); await __s(300);` },
  { name: 'artefakt-gross', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const { zeigeArtefaktWahl } = await import(new URL('js/artefakte-ui.js', location.href).href); __G.run.artefakte = ['klee']; __G.run.artefaktWahl = ['berserkerblut', 'klee', 'windstiefel']; zeigeArtefaktWahl(true, () => {}); await __s(900);` },
  { name: 'artefakt-leiste', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const { nimmArtefakt } = await import(new URL('js/artefakte.js', location.href).href); for (const id of ['ewige-glut', 'schlangenzahn', 'drachenatem', 'feuervogelfeder', 'klee']) nimmArtefakt(__G.run, __G.ARTEFAKTE.find((a) => a.id === id)); __G.run.queue = []; window.dispatchEvent(new Event('resize')); await __s(500); document.querySelector('[data-artefakt]')?.click(); await __s(300);` },
  // Glutstufen und Endlos-Wacht (js/glut.js)
  { name: 'glut-wahl', profil: { ...PROFIL, glutFrei: 4, glutWahl: 3 }, ohneScroll: true, schritte: `await __klick('#btn-known'); await __klick('#btn-new', 600);` },
  { name: 'erste-reise-info', profil: { ...PROFIL, stats: {} }, ohneScroll: true, schritte: `${LAUF} await __s(600);` },
  { name: 'feier-artefakte', profil: { ...PROFIL, stats: {} }, ohneScroll: true, schritte: `${LAUF} const { zeigeLaufende } = await import(new URL('js/ende-ui.js', location.href).href); const { laufAbschluss } = await import(new URL('js/fortschritt.js', location.href).href); Object.assign(__G.run, { day: 4, wins: 3, over: 'lost' }); zeigeLaufende(__G.run, { ...laufAbschluss(__G.PROFIL, __G.run, { achievements: __G.ACH }), aufgestiegen: false, stufen: { artefakte: true } }, { neu() {}, home() {} }); await __s(1800);` },
  { name: 'ende-ziel', profil: { ...PROFIL, stats: {} }, ohneScroll: true, schritte: `${LAUF} const { zeigeLaufende } = await import(new URL('js/ende-ui.js', location.href).href); const { laufAbschluss } = await import(new URL('js/fortschritt.js', location.href).href); Object.assign(__G.run, { day: 4, wins: 3, over: 'lost', endeGefeiert: true }); zeigeLaufende(__G.run, { ...laufAbschluss(__G.PROFIL, __G.run, { achievements: __G.ACH }), aufgestiegen: false, stufen: { artefakte: true } }, { neu() {}, home() {} }); await __s(1800);` },
  { name: 'feier-wacht', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const { zeigeLaufende } = await import(new URL('js/ende-ui.js', location.href).href); const { laufAbschluss } = await import(new URL('js/fortschritt.js', location.href).href); Object.assign(__G.run, { day: 4, wins: 3, over: 'lost' }); zeigeLaufende(__G.run, { ...laufAbschluss(__G.PROFIL, __G.run, { achievements: __G.ACH }), aufgestiegen: false, stufen: { wacht: true } }, { neu() {}, home() {} }); await __s(1800);` },
  { name: 'feier-glut', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const { zeigeLaufende } = await import(new URL('js/ende-ui.js', location.href).href); const { laufAbschluss } = await import(new URL('js/fortschritt.js', location.href).href); Object.assign(__G.run, { day: 4, wins: 3, over: 'won' }); zeigeLaufende(__G.run, { ...laufAbschluss(__G.PROFIL, __G.run, { achievements: __G.ACH }), aufgestiegen: false, glutNeu: 2 }, { neu() {}, home() {} }); await __s(1800);` },
  // Verstärkungen im Rucksack: Eule und Igel mit Linien zu den Nachbarn, Feuerschwert mit gesteigerter Kraft (★★)
  { name: 'verstaerkung', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.items = [
      { uid: 961, id: 'begleiter-eule', area: 'bag', x: 1, y: 1, rot: 0 }, { uid: 962, id: 'feuer+schwert', area: 'bag', x: 0, y: 0, rot: 0, kraftStern: 2, sockel: { siegel: 'siegel-das', runen: ['rune-scharf@2'] } },
      { uid: 963, id: 'dolch', area: 'bag', x: 2, y: 1, rot: 0 }, { uid: 964, id: 'begleiter-igel', area: 'bag', x: 3, y: 0, rot: 0 }, { uid: 965, id: 'apfel', area: 'bag', x: 3, y: 1, rot: 0 },
      { uid: 966, id: 'rune-scharf', area: 'store', x: 0, y: 0, rot: 0 }, { uid: 967, id: 'feuer', area: 'store', x: 1, y: 0, rot: 0 }];
      window.dispatchEvent(new Event('resize')); await __s(600);` },
  // Im Gegenstand steigern: „scharf“ auf das scharfe Feuerschwert, Feuer auf das Feuerschwert – es kommt die Aufgabe
  { name: 'innen-rune', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.items = [
      { uid: 962, id: 'feuer+schwert', area: 'bag', x: 0, y: 0, rot: 0, sockel: { siegel: 'siegel-das', runen: ['rune-scharf'] } },
      { uid: 966, id: 'rune-scharf', area: 'store', x: 0, y: 0, rot: 0 }, { uid: 967, id: 'feuer', area: 'store', x: 1, y: 0, rot: 0 }];
      window.dispatchEvent(new Event('resize')); await __s(500);
      const __zieh = async (von, nach) => { const a = document.querySelector('#store [data-tut="item-' + von + '"]') || document.querySelector('[data-tut="item-' + von + '"]'), b = document.querySelector('[data-tut="item-' + nach + '"]');
        const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(), o = (x, y) => ({ clientX: x, clientY: y, bubbles: true, pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0 });
        a.dispatchEvent(new PointerEvent('pointerdown', o(ra.left + ra.width / 2, ra.top + ra.height / 2)));
        for (let k = 1; k <= 8; k++) { window.dispatchEvent(new PointerEvent('pointermove', o(ra.left + ra.width / 2 + (rb.left + rb.width / 2 - ra.left - ra.width / 2) * k / 8, ra.top + ra.height / 2 + (rb.top + rb.height * 0.4 - ra.top - ra.height / 2) * k / 8))); await __s(40); }
        window.dispatchEvent(new PointerEvent('pointerup', o(rb.left + rb.width / 2, rb.top + rb.height * 0.4))); await __s(900); }; await __zieh('rune-scharf', 'feuer+schwert');
      if (!document.querySelector('#aufgabe:not([hidden]), .quick:not([hidden])')) throw new Error('keine Aufgabe');` },
  { name: 'innen-rune-fertig', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.items = [
      { uid: 962, id: 'feuer+schwert', area: 'bag', x: 0, y: 0, rot: 0, sockel: { siegel: 'siegel-das', runen: ['rune-scharf'] } },
      { uid: 966, id: 'rune-scharf', area: 'store', x: 0, y: 0, rot: 0 }, { uid: 967, id: 'feuer', area: 'store', x: 1, y: 0, rot: 0 }];
      window.dispatchEvent(new Event('resize')); await __s(500);
      const __zieh = async (von, nach) => { const a = document.querySelector('#store [data-tut="item-' + von + '"]') || document.querySelector('[data-tut="item-' + von + '"]'), b = document.querySelector('[data-tut="item-' + nach + '"]');
        const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(), o = (x, y) => ({ clientX: x, clientY: y, bubbles: true, pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0 });
        a.dispatchEvent(new PointerEvent('pointerdown', o(ra.left + ra.width / 2, ra.top + ra.height / 2)));
        for (let k = 1; k <= 8; k++) { window.dispatchEvent(new PointerEvent('pointermove', o(ra.left + ra.width / 2 + (rb.left + rb.width / 2 - ra.left - ra.width / 2) * k / 8, ra.top + ra.height / 2 + (rb.top + rb.height * 0.4 - ra.top - ra.height / 2) * k / 8))); await __s(40); }
        window.dispatchEvent(new PointerEvent('pointerup', o(rb.left + rb.width / 2, rb.top + rb.height * 0.4))); await __s(900); }; await __zieh('rune-scharf', 'feuer+schwert');
      const { FORMATE: __F } = await import(new URL('js/aufgaben/formate/index.js', location.href).href); for (const k in __F) __F[k].pruefe = () => ({ richtig: true });
      for (let k = 0; k < 40 && !document.querySelector('[data-weiter]'); k++) { const __alle = [...document.querySelectorAll('.af-karte button, #aufgabe button')].filter((x) => !x.disabled && x.offsetParent && !x.matches('[data-nein]')); const b = (k % 3 === 2 && __alle.find((x) => /Fertig|Prüfen|Fertig/.test(x.textContent))) || __alle[(k * 7) % Math.max(1, __alle.length)]; if (!b) break; b.click(); await __s(120); }
      document.querySelector('[data-weiter]').click(); await __s(1400);` },
  { name: 'innen-kraft', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.items = [
      { uid: 962, id: 'feuer+schwert', area: 'bag', x: 0, y: 0, rot: 0, sockel: { siegel: 'siegel-das', runen: ['rune-scharf'] } },
      { uid: 966, id: 'rune-scharf', area: 'store', x: 0, y: 0, rot: 0 }, { uid: 967, id: 'feuer', area: 'store', x: 1, y: 0, rot: 0 }];
      window.dispatchEvent(new Event('resize')); await __s(500);
      const __zieh = async (von, nach) => { const a = document.querySelector('#store [data-tut="item-' + von + '"]') || document.querySelector('[data-tut="item-' + von + '"]'), b = document.querySelector('[data-tut="item-' + nach + '"]');
        const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(), o = (x, y) => ({ clientX: x, clientY: y, bubbles: true, pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0 });
        a.dispatchEvent(new PointerEvent('pointerdown', o(ra.left + ra.width / 2, ra.top + ra.height / 2)));
        for (let k = 1; k <= 8; k++) { window.dispatchEvent(new PointerEvent('pointermove', o(ra.left + ra.width / 2 + (rb.left + rb.width / 2 - ra.left - ra.width / 2) * k / 8, ra.top + ra.height / 2 + (rb.top + rb.height * 0.4 - ra.top - ra.height / 2) * k / 8))); await __s(40); }
        window.dispatchEvent(new PointerEvent('pointerup', o(rb.left + rb.width / 2, rb.top + rb.height * 0.4))); await __s(900); }; await __zieh('feuer', 'feuer+schwert');
      if (!document.querySelector('#aufgabe:not([hidden]), .quick:not([hidden])')) throw new Error('keine Aufgabe');` },
  { name: 'innen-kraft-fertig', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.items = [
      { uid: 962, id: 'feuer+schwert', area: 'bag', x: 0, y: 0, rot: 0, sockel: { siegel: 'siegel-das', runen: ['rune-scharf'] } },
      { uid: 966, id: 'rune-scharf', area: 'store', x: 0, y: 0, rot: 0 }, { uid: 967, id: 'feuer', area: 'store', x: 1, y: 0, rot: 0 }];
      window.dispatchEvent(new Event('resize')); await __s(500);
      const __zieh = async (von, nach) => { const a = document.querySelector('#store [data-tut="item-' + von + '"]') || document.querySelector('[data-tut="item-' + von + '"]'), b = document.querySelector('[data-tut="item-' + nach + '"]');
        const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(), o = (x, y) => ({ clientX: x, clientY: y, bubbles: true, pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0 });
        a.dispatchEvent(new PointerEvent('pointerdown', o(ra.left + ra.width / 2, ra.top + ra.height / 2)));
        for (let k = 1; k <= 8; k++) { window.dispatchEvent(new PointerEvent('pointermove', o(ra.left + ra.width / 2 + (rb.left + rb.width / 2 - ra.left - ra.width / 2) * k / 8, ra.top + ra.height / 2 + (rb.top + rb.height * 0.4 - ra.top - ra.height / 2) * k / 8))); await __s(40); }
        window.dispatchEvent(new PointerEvent('pointerup', o(rb.left + rb.width / 2, rb.top + rb.height * 0.4))); await __s(900); }; await __zieh('feuer', 'feuer+schwert');
      const { FORMATE: __F } = await import(new URL('js/aufgaben/formate/index.js', location.href).href); for (const k in __F) __F[k].pruefe = () => ({ richtig: true });
      for (let k = 0; k < 40 && !document.querySelector('[data-weiter]'); k++) { const __alle = [...document.querySelectorAll('.af-karte button, #aufgabe button')].filter((x) => !x.disabled && x.offsetParent && !x.matches('[data-nein]')); const b = (k % 3 === 2 && __alle.find((x) => /Fertig|Prüfen|Fertig/.test(x.textContent))) || __alle[(k * 7) % Math.max(1, __alle.length)]; if (!b) break; b.click(); await __s(120); }
      document.querySelector('[data-weiter]').click(); await __s(1400);` },
  { name: 'fehlertext', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __f = await import(new URL('js/fehlertext-ui.js', location.href).href); __f.zeigeFehlertext(() => {}); await __s(500);` },
  { name: 'fehlertext-verbessern', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __f = await import(new URL('js/fehlertext-ui.js', location.href).href); __f.zeigeFehlertext(() => {}); await __s(500); const __ft = __G.run.fehlertext; document.querySelector('.ft-wort[data-s="0"][data-w="' + __ft.saetze[0].ziel + '"]').click(); await __s(200); [...document.querySelectorAll('[data-o]')].find((b) => b.dataset.o === __ft.saetze[0].richtig).click(); await __s(200); document.querySelector('.ft-wort[data-s="1"][data-w="' + __ft.saetze[1].ziel + '"]').click(); await __s(400);` },
  { name: 'fehlertext-7', profil: { ...PROFIL, klassenstufe: 7 }, ohneScroll: true, schritte: `${LAUF} const __f = await import(new URL('js/fehlertext-ui.js', location.href).href); __f.zeigeFehlertext(() => {}); await __s(500);` },
  { name: 'fehlertext-fertig', profil: { ...PROFIL, klassenstufe: 11 }, ohneScroll: true, schritte: `${LAUF} const __f = await import(new URL('js/fehlertext-ui.js', location.href).href); __f.zeigeFehlertext(() => {}); await __s(500); const __ft = __G.run.fehlertext; for (let i = 0; i < __ft.saetze.length; i++) { document.querySelector('.ft-wort[data-s="' + i + '"][data-w="' + __ft.saetze[i].ziel + '"]').click(); await __s(150); [...document.querySelectorAll('[data-o]')].find((b) => b.dataset.o === __ft.saetze[i].richtig).click(); await __s(150); } await __s(300);` },
  { name: 'wacht-angebot', profil: { ...PROFIL, wachtRekord: 7 }, ohneScroll: true, schritte: `${LAUF} const { zeigeLaufende } = await import(new URL('js/ende-ui.js', location.href).href); const { laufAbschluss } = await import(new URL('js/fortschritt.js', location.href).href); Object.assign(__G.run, { day: 10, wins: 8, over: 'won', glut: 2, endeGefeiert: true, rueckblick: { name: 'Fälle', beutel: false, ersteRichtig: 3 } }); zeigeLaufende(__G.run, { ...laufAbschluss(__G.PROFIL, __G.run, { achievements: __G.ACH }), aufgestiegen: false, glutNeu: 3 }, { neu() {}, home() {}, wacht() {} }); await __s(900); document.querySelector('.modal-card .ende-spalten')?.scrollTo(0, 0);` },
  { name: 'wacht-laden', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} Object.assign(__G.run, { day: 10, glut: 3, wacht: { nacht: 4, siege: 4 } }); (await import(new URL('js/main.js', location.href).href)); __G.run.queue = []; document.querySelector('#btn-reroll')?.click(); await __s(200); window.dispatchEvent(new Event('resize')); await __s(600);` },
  { name: 'wacht-kampf', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} Object.assign(__G.run, { day: 10, glut: 3, wacht: { nacht: 4, siege: 4 } }); __G.run.queue = []; (await import(new URL('js/battle-ui.js', location.href).href)).startNight(() => {}); await __s(900);` },
  { name: 'wacht-ende', profil: { ...PROFIL, wachtRekord: 12 }, ohneScroll: true, schritte: `${LAUF} const { zeigeWachtEnde } = await import(new URL('js/ende-ui.js', location.href).href); Object.assign(__G.run, { day: 10, glut: 3, over: 'wacht', wacht: { nacht: 15, siege: 12, rekordAlt: 9, neuerRekord: true } }); zeigeWachtEnde(__G.run, { neu() {}, home() {} }); await __s(1000);` },
  { name: 'rueckblick-angebot', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const { zeigeLaufende } = await import(new URL('js/ende-ui.js', location.href).href); const { laufAbschluss } = await import(new URL('js/fortschritt.js', location.href).href); Object.assign(__G.run, { day: 10, wins: 7, over: 'won', endeGefeiert: true }); __G.run.aufgaben ||= {}; __G.run.aufgaben.ergebnis = { faelle: [6, 3], artikel: [9, 1], mehrzahl: [5, 0] }; zeigeLaufende(__G.run, { ...laufAbschluss(__G.PROFIL, __G.run, { achievements: __G.ACH }), aufgestiegen: false }, { neu() {}, home() {} }); await __s(1200);
      if (!document.querySelector('[data-act="ueben"]')) throw new Error('kein Angebot');` },
  { name: 'rueckblick-uebung', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const { zeigeLaufende } = await import(new URL('js/ende-ui.js', location.href).href); const { laufAbschluss } = await import(new URL('js/fortschritt.js', location.href).href); Object.assign(__G.run, { day: 10, wins: 7, over: 'won', endeGefeiert: true }); __G.run.aufgaben ||= {}; __G.run.aufgaben.ergebnis = { faelle: [6, 3], artikel: [9, 1], mehrzahl: [5, 0] }; zeigeLaufende(__G.run, { ...laufAbschluss(__G.PROFIL, __G.run, { achievements: __G.ACH }), aufgestiegen: false }, { neu() {}, home() {} }); await __s(1200); document.querySelector('[data-act="ueben"]').click(); await __s(1200);` },
  { name: 'rueckblick-ergebnis', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.rueckblick = { name: 'Fälle', beutel: true, ersteRichtig: 5 }; const { zeigeLaufende } = await import(new URL('js/ende-ui.js', location.href).href); const { laufAbschluss } = await import(new URL('js/fortschritt.js', location.href).href); Object.assign(__G.run, { day: 10, wins: 7, over: 'won', endeGefeiert: true }); __G.run.aufgaben ||= {}; __G.run.aufgaben.ergebnis = { faelle: [6, 3], artikel: [9, 1], mehrzahl: [5, 0] }; zeigeLaufende(__G.run, { ...laufAbschluss(__G.PROFIL, __G.run, { achievements: __G.ACH }), aufgestiegen: false }, { neu() {}, home() {} }); await __s(1200);` },
  // Sammelziele der Skins: Titel in der Sammlung und bei der Figurenwahl, Erfolg beim letzten Skin
  { name: 'titel-sammlung', profil: { ...PROFIL, skins: ['borga-glutschmied','borga-bergkoenigin','borga-steinwacht','ysolde-lichtritterin','ysolde-drachenritterin','ysolde-frostritterin'] }, ohneScroll: true, schritte: `await __s(800); const __sa = await import(new URL('js/sammlung-ui.js', location.href).href); __sa.zeigeSammlung(); await __s(300);
      document.querySelector('[data-tab="skins"]').click(); await __s(800);
      if (!document.querySelector('.sam-titel')) throw new Error('kein Titel');` },
  { name: 'titel-erfolge', profil: { ...PROFIL, skins: ['borga-glutschmied','borga-bergkoenigin','borga-steinwacht','ysolde-lichtritterin','ysolde-drachenritterin','ysolde-frostritterin'], erfolge: ['skins-borga', 'skins-ysolde'] }, ohneScroll: true, schritte: `await __s(800); const __sa = await import(new URL('js/sammlung-ui.js', location.href).href); __sa.zeigeSammlung(); await __s(300);
      document.querySelector('[data-tab="erfolge"]').click(); await __s(500); const __g = document.querySelector('.sam-grid'); __g.scrollTop = __g.scrollHeight; await __s(500);` },
  { name: 'titel-figurenwahl', profil: { ...PROFIL, skins: ['borga-glutschmied','borga-bergkoenigin','borga-steinwacht'] }, ohneScroll: true, schritte: `await __klick('#btn-known'); await __klick('#btn-new', 600);
      if (!document.querySelector('.figur-titel')) throw new Error('kein Titel bei der Figurenwahl');` },
  { name: 'kapitel-frei', profil: PROFIL, schritte: `${LAUF} const { zeigeLaufende } = await import(new URL('js/ende-ui.js', location.href).href); const { laufAbschluss } = await import(new URL('js/fortschritt.js', location.href).href); Object.assign(__G.run, { day: 10, wins: 7, over: 'won' }); zeigeLaufende(__G.run, { ...laufAbschluss(__G.PROFIL, __G.run, { achievements: __G.ACH }), aufgestiegen: false, kapitelNeu: __G.KAPITEL[1] }, { neu() {}, home() {} }); await __s(1500);` },
  { name: 'reisekarte', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.day = 7; await __klick('#stat-day', 900);` },
  { name: 'reisekarte-anfang', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} await __klick('#stat-day', 900);` },
  { name: 'reisekarte-wandert', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.ohneUebergang = false; __G.run.day = 5;
      (await import(new URL('js/reisekarte.js', location.href).href)).zeigeReisekarte(() => {}, { held: __G.HEROES?.[0], wandern: true, auto: 9000 }); await __s(700);` },
  // Runenspiel der höheren Klassen: den längsten Stein tragen, falsch und richtig abgeben
  ...[[7, 'adv', 'kleinwurzel'], [7, 'attr', 'hrossmark'], [11, 'advsatz', 'kleinwurzel'], [11, 'mittel', 'hrossmark'], [11, 'gliedsatz', 'zwergenmine']].map(([k, stufe, ort]) => ({ name: 'runen-oben-' + stufe, profil: { ...PROFIL, klassenstufe: k }, ohneScroll: true, schritte: `${LAUF} __G.run.begleiter = 'eule'; const __m = await import(new URL('js/minispiel.js', location.href).href);
      const rs = window.__rs = __m.starteRunen(() => {}, { ort: '${ort}', stufe: '${stufe}' }); await __s(1200); rs.welt.gegner.forEach((q) => { q.weg = true; });
      const st = [...rs.steine].sort((a, b) => b.rune.wort.length - a.rune.wort.length)[0], nimm = async () => { rs.welt.setze(st.x, st.y + 20); await __s(700); };
      const gib = async (z) => { rs.welt.setze(z.x, z.y + 20); await __s(500); };
      await nimm(); if (document.querySelector('.rs-trage').hidden) throw new Error('Stein nicht genommen');
      await gib(rs.stationen.find((x) => x.key !== st.rune.ziel)); if (st.fehler !== 1 || !/gehört nicht/.test(document.querySelector('.rs-nachricht').textContent)) throw new Error('falsche Station');
      await __s(1300); await nimm(); document.querySelector('.rs-eule-frage').click(); await __s(200); if (!/Stationen/.test(document.querySelector('.rs-eule').textContent)) throw new Error('Eule');
      const z = rs.stationen.find((x) => x.key === st.rune.ziel); await gib(z); if (st.zustand !== 'fertig') throw new Error('richtige Station');
      const naechster = rs.steine.find((x) => x.zustand === 'liegt' && x !== st); rs.welt.setze(naechster.x, naechster.y + 20); await __s(700); rs.welt.setze(z.x - 260, z.y + 60); await __s(500);` })),
  { name: 'runen-markt', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1 }); await __s(1500);` },
  { name: 'runen-tragen', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'hrossmark', stufe: 2 }); await __s(1500); const __st = window.__rs.steine[0]; window.__rs.welt.setze(__st.x, __st.y + 20); await __s(800);` },
  { name: 'runen-mine', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'zwergenmine', stufe: 3 }); await __s(1500); const __st = window.__rs.steine[0]; window.__rs.welt.setze(__st.x, __st.y + 20); await __s(800);` },
  { name: 'welt-rucksack', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __m = await import(new URL('js/minispiel.js', location.href).href); const __h = await import(new URL('js/main.js', location.href).href); __G.run.queue = []; window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1, rucksack: __h.rucksackAusWelt }); await __s(1500); document.querySelector('.rs-rucksack').click(); await __s(900);` },
  { name: 'welt-truhe-voll', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __L = await import(new URL('js/logic.js', location.href).href); for (let i = 0; i < 300 && __L.addItem(__G.run, __G.DEFS, 'apfel'); i++); const __m = await import(new URL('js/minispiel.js', location.href).href); const __h = await import(new URL('js/main.js', location.href).href); __G.run.queue = []; window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1, rucksack: __h.rucksackAusWelt }); await __s(1500); const __t = window.__rs.truhen[0]; window.__rs.welt.setze(__t.x + 40, __t.y + 20); await __s(1200);` },
  { name: 'welt-truhe-zurueck', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __L = await import(new URL('js/logic.js', location.href).href); for (let i = 0; i < 300 && __L.addItem(__G.run, __G.DEFS, 'apfel'); i++); const __m = await import(new URL('js/minispiel.js', location.href).href); const __h = await import(new URL('js/main.js', location.href).href); __G.run.queue = []; window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1, rucksack: __h.rucksackAusWelt }); await __s(1500); const __t = window.__rs.truhen[0]; window.__rs.welt.setze(__t.x + 40, __t.y + 20); await __s(1200); document.querySelector('[data-act=packen]').click(); await __s(600); const __a = __G.run.items.find((p) => p.id === 'apfel'); __G.run.items = __G.run.items.filter((p) => p !== __a); document.querySelector('#btn-fight').click(); await __s(1200);` },
  { name: 'runen-schatz-kleinwurzel', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1, probe: true }); await __s(1500); const __t = window.__rs.truhen[0]; window.__rs.welt.setze(__t.x + 60, __t.y + 30); await __s(900);` },
  { name: 'runen-schatz-hrossmark', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'hrossmark', stufe: 1, probe: true }); await __s(1500); const __t = window.__rs.truhen[0]; window.__rs.welt.setze(__t.x + 60, __t.y + 30); await __s(900);` },
  { name: 'runen-schatz-zwergenmine', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'zwergenmine', stufe: 1, probe: true }); await __s(1500); const __t = window.__rs.truhen[0]; window.__rs.welt.setze(__t.x + 60, __t.y + 30); await __s(900);` },
  { name: 'runen-hrossmark-halle', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'hrossmark', stufe: 1, probe: true }); await __s(1200); window.__rs.welt.setze(3150, 1250); window.__rs.welt.gegner.forEach((q) => { q.weg = true; }); await __s(1500);` },
  { name: 'runen-hrossmark-furt', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'hrossmark', stufe: 1, probe: true }); await __s(1200); window.__rs.welt.setze(1150, 680); window.__rs.welt.gegner.forEach((q) => { q.weg = true; }); await __s(1500);` },
  // Ecke unten rechts: Die kleine Karte weicht aus, der Stein darunter lässt sich antippen; Tippen auf die Karte lässt die Figur laufen
  // Geheime Truhen mit Rucksack-Designs
  { name: 'geheim-kleinwurzel', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __m = await import(new URL('js/minispiel.js', location.href).href); window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1, probe: true }); await __s(1200);
      window.__rs.welt.gegner.forEach((q) => { q.weg = true; }); const __t = window.__rs.geheim; window.__rs.welt.setze(__t.x - 190, __t.y + 60); await __s(2600);` },
  { name: 'geheim-hrossmark', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __m = await import(new URL('js/minispiel.js', location.href).href); window.__rs = __m.starteRunen(() => {}, { ort: 'hrossmark', stufe: 1, probe: true }); await __s(1200);
      window.__rs.welt.gegner.forEach((q) => { q.weg = true; }); const __t = window.__rs.geheim; window.__rs.welt.setze(__t.x - 190, __t.y + 60); await __s(2600);` },
  { name: 'geheim-zwergenmine', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __m = await import(new URL('js/minispiel.js', location.href).href); window.__rs = __m.starteRunen(() => {}, { ort: 'zwergenmine', stufe: 1, probe: true }); await __s(1200);
      window.__rs.welt.gegner.forEach((q) => { q.weg = true; }); const __t = window.__rs.geheim; window.__rs.welt.setze(__t.x - 190, __t.y + 60); await __s(2600);` },
  { name: 'geheim-frage', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __m = await import(new URL('js/minispiel.js', location.href).href); window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1, probe: true }); await __s(1200);
      window.__rs.welt.gegner.forEach((q) => { q.weg = true; }); const __t = window.__rs.geheim; window.__rs.welt.setze(__t.x - 60, __t.y + 30); await __s(1500); if (!document.querySelector('#aufgabe')) throw new Error('keine Aufgabe');` },
  { name: 'geheim-fund', profil: { ...PROFIL, designs: [], klasse: { themen: {"artikel":1,"mehrzahl":0,"wortarten":0,"grossklein":0,"personalformen":0,"zeitformen":0,"steigerung":0,"verlaengerung":0,"ableitung":0,"doppel":0,"ie":0,"tzck":0,"komposita":0,"satzglieder":0,"faelle":0,"wortfelder":0,"lesen":0} } }, ohneScroll: true, schritte: `${LAUF} __G.run.gold = 50; const __m = await import(new URL('js/minispiel.js', location.href).href); const rs = window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1 }); await __s(1200);
      rs.welt.gegner.forEach((q) => { q.weg = true; }); rs.welt.setze(rs.geheim.x - 60, rs.geheim.y + 30); await __s(1500);
      for (let i = 0; i < 40 && !document.querySelector('#aufgabe [data-weiter]'); i++) { const k = [...document.querySelectorAll('#aufgabe .af-inhalt button')];
        if (k.length) { k[i % k.length].click(); await __s(300); continue; } // Sortieren: weggehen und wiederkommen, bis eine Auswahlaufgabe kommt
        document.querySelector('#aufgabe [data-nein]').click(); await __s(200); rs.welt.setze(rs.geheim.x - 600, rs.geheim.y + 60); await __s(400); rs.welt.setze(rs.geheim.x - 60, rs.geheim.y + 30); await __s(600); }
      document.querySelector('#aufgabe [data-weiter]').click(); await __s(700);
      if (!__G.PROFIL.designs.includes('festtuch')) throw new Error('nicht gefunden');
      if (!document.querySelector('[data-act="an"]')) throw new Error('kein Fenster');` },
  ...['festtuch', 'nachtleder', 'kristallglanz', 'drachenleder'].map((d) => ({ name: `design-${d}`, profil: { ...PROFIL, design: d, designs: [d] }, ohneScroll: true, schritte: `${LAUF} if (document.body.dataset.design !== '${d}') throw new Error('Design fehlt');` })),
  { name: 'design-wahl', profil: { ...PROFIL, design: 'zwergenstahl', designs: ['zwergenstahl', 'elbenseide', 'reiterleder', 'silberbanner', 'festtuch', 'nachtleder', 'kristallglanz', 'drachenleder'] }, ohneScroll: true, schritte: `(await import(new URL('js/sammlung-ui.js', location.href).href)).zeigeDesignWahl(() => {}); await __s(500);
      const b = [...document.querySelectorAll('.sam-design')].map((x) => getComputedStyle(x).backgroundImage); if (new Set(b).size !== 9) throw new Error('gleiche Bilder');` },
  { name: 'runen-ecke-karte', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'hrossmark', stufe: 1, probe: true }); await __s(1200); const __st = window.__rs.steine[0]; __st.x = 4600; __st.y = 3040; window.__rs.welt.gegner.forEach((q) => { q.weg = true; }); window.__rs.welt.setze(4150, 2900); await __s(1500); const __k = document.querySelector('.rs-mini');
      if (!__k.classList.contains('links')) throw new Error('kleine Karte weicht nicht aus');
      const __r = __k.getBoundingClientRect(), __x0 = window.__rs.welt.held.x; __k.dispatchEvent(new PointerEvent('pointerdown', { clientX: __r.left + __r.width * 0.5, clientY: __r.top + __r.height * 0.9, bubbles: true })); await __s(600);
      if (window.__rs.welt.held.x > __x0 - 60) throw new Error('Tippen auf die kleine Karte wirkt nicht'); window.__rs.welt.setze(4150, 2900); await __s(900);` },
  { name: 'kampf-wuetend', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.day = 2; __G.run.items = [['feuer+schwert',0,0],['feuer+axt',1,0],['gift+dolch',2,0]].filter(([id]) => __G.DEFS[id]).map(([id,x,y],i)=>({uid:970+i,id,area:'bag',x,y,rot:0,stern:3}));
      await __klick('#btn-fight', 900); if (!document.querySelector('#fighter-enemy.wuetend')) throw new Error('Ork ist nicht wütend');` },
  { name: 'runen-hrossmark-tor', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'hrossmark', stufe: 1, probe: true }); await __s(1200); window.__rs.welt.setze(3080, 2480); window.__rs.welt.gegner.forEach((q) => { q.weg = true; }); await __s(1500);` },
  { name: 'runen-hrossmark-koppel', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'hrossmark', stufe: 1, probe: true }); await __s(1200); window.__rs.welt.setze(1650, 1230); window.__rs.welt.gegner.forEach((q) => { q.weg = true; }); await __s(1500);` },
  { name: 'runen-hrossmark-dahinter', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'hrossmark', stufe: 1, probe: true }); await __s(1200); window.__rs.welt.gegner.forEach((q) => { q.weg = true; }); window.__rs.welt.setze(3250, 745); await __s(1800);` },
  { name: 'runen-kleinwurzel-buehl', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1, probe: true }); await __s(1200); window.__rs.welt.gegner.forEach((q) => { q.weg = true; }); window.__rs.welt.setze(1600, 800); await __s(1500);` },
  { name: 'runen-kleinwurzel-weiher', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1, probe: true }); await __s(1200); window.__rs.welt.gegner.forEach((q) => { q.weg = true; }); window.__rs.welt.setze(2250, 2430); await __s(1500);` },
  { name: 'runen-kleinwurzel-festbaum', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1, probe: true }); await __s(1200); window.__rs.welt.gegner.forEach((q) => { q.weg = true; }); window.__rs.welt.setze(1000, 2260); await __s(1500);` },
  { name: 'runen-kleinwurzel-muehle', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1, probe: true }); await __s(1200); window.__rs.welt.gegner.forEach((q) => { q.weg = true; }); window.__rs.welt.setze(3700, 1640); await __s(1500);` },
  { name: 'runen-bruecke-kaputt', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1, probe: true }); await __s(1200); window.__rs.welt.gegner.forEach((q) => { q.weg = true; }); window.__rs.bruecke.gefragt = true; window.__rs.welt.setze(3381 - 200, 1718); await __s(1500);` },
  { name: 'runen-bruecke-aufgabe', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1, probe: true }); await __s(1200); window.__rs.welt.gegner.forEach((q) => { q.weg = true; }); const __l = async (falsch) => { const p = window.__rs.bruecke.planken[window.__rs.bruecke.fertig]; for (const m of ['kasus', 'numerus', 'genus']) { const w = falsch ? [...document.querySelectorAll('[data-m="' + m + '"]')].map((b) => b.dataset.w).find((x) => x !== p[m]) : p[m]; document.querySelector('[data-m="' + m + '"][data-w="' + w + '"]').click(); } document.querySelector('.rs-bruecke [data-ok]').click(); await __s(100); }; window.__rs.welt.setze(3381 - 140, 1718); await __s(600); await __l(); await __l(true);` },
  { name: 'runen-bruecke-hilfe', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1, probe: true }); await __s(1200); window.__rs.welt.gegner.forEach((q) => { q.weg = true; }); const __l = async (falsch) => { const p = window.__rs.bruecke.planken[window.__rs.bruecke.fertig]; for (const m of ['kasus', 'numerus', 'genus']) { const w = falsch ? [...document.querySelectorAll('[data-m="' + m + '"]')].map((b) => b.dataset.w).find((x) => x !== p[m]) : p[m]; document.querySelector('[data-m="' + m + '"][data-w="' + w + '"]').click(); } document.querySelector('.rs-bruecke [data-ok]').click(); await __s(100); }; window.__rs.welt.setze(3381 - 140, 1718); await __s(600); await __l(); await __l(true); await __l(true); document.querySelector('[data-hilfe]').click(); await __s(200);` },
  { name: 'runen-bruecke-ganz', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1, probe: true }); await __s(1200); window.__rs.welt.gegner.forEach((q) => { q.weg = true; }); const __l = async (falsch) => { const p = window.__rs.bruecke.planken[window.__rs.bruecke.fertig]; for (const m of ['kasus', 'numerus', 'genus']) { const w = falsch ? [...document.querySelectorAll('[data-m="' + m + '"]')].map((b) => b.dataset.w).find((x) => x !== p[m]) : p[m]; document.querySelector('[data-m="' + m + '"][data-w="' + w + '"]').click(); } document.querySelector('.rs-bruecke [data-ok]').click(); await __s(100); }; window.__rs.welt.setze(3381 - 140, 1718); await __s(600); await __l(); await __l(); await __l(); document.querySelector('.rs-bruecke [data-zu]').click(); window.__rs.welt.setze(3381, 1718); await __s(1800);` },
  // Runenbeutel in den begehbaren Welten: Brücke repariert (echtes Spiel, kein Probelauf), Mine geschafft
  { name: 'beutel-bruecke', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1 }); await __s(1200); window.__rs.welt.gegner.forEach((q) => { q.weg = true; }); const __l = async () => { const p = window.__rs.bruecke.planken[window.__rs.bruecke.fertig]; for (const m of ['kasus', 'numerus', 'genus']) document.querySelector('[data-m="' + m + '"][data-w="' + p[m] + '"]').click(); document.querySelector('.rs-bruecke [data-ok]').click(); await __s(100); }; window.__rs.welt.setze(3381 - 140, 1718); await __s(600); await __l(); await __l(); await __l(); document.querySelector('.rs-bruecke [data-zu]').click(); await __s(900);
      if (!__G.run.beutel?.bereit) throw new Error('kein Beutel nach der Brücke');` },
  { name: 'beutel-mine-ende', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'zwergenmine', stufe: 1 }); await __s(1200); window.__rs.steine.forEach((s) => { s.zustand = 'fertig'; }); window.__rs.ende(); await __s(900);
      if (!__G.run.beutel?.bereit) throw new Error('kein Beutel in der Mine');` },
  { name: 'runen-festschmaus', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1, probe: true }); await __s(1200); window.__rs.welt.gegner.forEach((q) => { q.weg = true; }); const __l = async (falsch) => { const p = window.__rs.bruecke.planken[window.__rs.bruecke.fertig]; for (const m of ['kasus', 'numerus', 'genus']) { const w = falsch ? [...document.querySelectorAll('[data-m="' + m + '"]')].map((b) => b.dataset.w).find((x) => x !== p[m]) : p[m]; document.querySelector('[data-m="' + m + '"][data-w="' + w + '"]').click(); } document.querySelector('.rs-bruecke [data-ok]').click(); await __s(100); }; window.__rs.steine.forEach((x) => { x.zustand = 'fertig'; }); window.__rs.welt.setze(3381 - 140, 1718); await __s(600); await __l(); await __l(); await __l(); document.querySelector('.rs-bruecke [data-zu]').click(); await __s(600);` },
  { name: 'runen-mine-bruecke', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'zwergenmine', stufe: 1, probe: true }); await __s(1200); window.__rs.welt.gegner.forEach((q) => { q.weg = true; }); window.__rs.welt.setze(2652, 1400); await __s(1500);` },
  { name: 'runen-mine-esse', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'zwergenmine', stufe: 1, probe: true }); await __s(1200); window.__rs.welt.gegner.forEach((q) => { q.weg = true; }); window.__rs.welt.setze(2184, 1330); await __s(1500);` },
  { name: 'runen-mine-grube', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'zwergenmine', stufe: 1, probe: true }); await __s(1200); window.__rs.welt.gegner.forEach((q) => { q.weg = true; }); window.__rs.welt.setze(2640, 1060); await __s(1500);` },
  { name: 'runen-mine-tor', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'zwergenmine', stufe: 1, probe: true }); await __s(1200); window.__rs.welt.gegner.forEach((q) => { q.weg = true; }); window.__rs.welt.setze(2184, 3030); await __s(1500);` },
  { name: 'runen-tier-eule', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.begleiter = 'eule'; const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1 }); await __s(1200); const __w = window.__rs.welt; __w.gegner.forEach((q) => { q.weg = true; }); __w.setze(2700, 1790); await __s(900);
      const __t = document.querySelector('.laufwelt canvas'), __k = __w.kamera(), __r = __t.getBoundingClientRect(); __t.dispatchEvent(new PointerEvent('pointerdown', { clientX: __r.left + (__w.held.x + 450 - __k.x + __k.sichtB / 2) * __r.width / __k.sichtB, clientY: __r.top + (__w.held.y + 20 - __k.y + __k.sichtH / 2) * __r.height / __k.sichtH, bubbles: true, cancelable: true, pointerId: 1, isPrimary: true })); await __s(1100);` },
  { name: 'runen-tier-igel', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.begleiter = 'igel'; const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1 }); await __s(1200); const __w = window.__rs.welt; __w.gegner.forEach((q) => { q.weg = true; }); __w.setze(3000, 1780); await __s(900);
      const __t = document.querySelector('.laufwelt canvas'), __k = __w.kamera(), __r = __t.getBoundingClientRect(); __t.dispatchEvent(new PointerEvent('pointerdown', { clientX: __r.left + (__w.held.x + -500 - __k.x + __k.sichtB / 2) * __r.width / __k.sichtB, clientY: __r.top + (__w.held.y + 0 - __k.y + __k.sichtH / 2) * __r.height / __k.sichtH, bubbles: true, cancelable: true, pointerId: 1, isPrimary: true })); await __s(1100);` },
  { name: 'runen-tier-pony', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.begleiter = 'pony'; const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'hrossmark', stufe: 1 }); await __s(1200); const __w = window.__rs.welt; __w.gegner.forEach((q) => { q.weg = true; }); __w.setze(2400, 2900); await __s(900);
      const __t = document.querySelector('.laufwelt canvas'), __k = __w.kamera(), __r = __t.getBoundingClientRect(); __t.dispatchEvent(new PointerEvent('pointerdown', { clientX: __r.left + (__w.held.x + 0 - __k.x + __k.sichtB / 2) * __r.width / __k.sichtB, clientY: __r.top + (__w.held.y + -420 - __k.y + __k.sichtH / 2) * __r.height / __k.sichtH, bubbles: true, cancelable: true, pointerId: 1, isPrimary: true })); await __s(1100);` },
  { name: 'runen-tier-fuchs', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.begleiter = 'fuchs'; const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1 }); await __s(1200); const __w = window.__rs.welt; __w.gegner.forEach((q) => { q.weg = true; }); __w.setze(2700, 1790); await __s(900);
      const __t = document.querySelector('.laufwelt canvas'), __k = __w.kamera(), __r = __t.getBoundingClientRect(); __t.dispatchEvent(new PointerEvent('pointerdown', { clientX: __r.left + (__w.held.x + 450 - __k.x + __k.sichtB / 2) * __r.width / __k.sichtB, clientY: __r.top + (__w.held.y + 20 - __k.y + __k.sichtH / 2) * __r.height / __k.sichtH, bubbles: true, cancelable: true, pointerId: 1, isPrimary: true })); await __s(1100);` },
  { name: 'runen-tier-rabe', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.begleiter = 'rabe'; const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'zwergenmine', stufe: 1 }); await __s(1200); const __w = window.__rs.welt; __w.gegner.forEach((q) => { q.weg = true; }); __w.setze(2184, 3030); await __s(900);
      const __t = document.querySelector('.laufwelt canvas'), __k = __w.kamera(), __r = __t.getBoundingClientRect(); __t.dispatchEvent(new PointerEvent('pointerdown', { clientX: __r.left + (__w.held.x + 0 - __k.x + __k.sichtB / 2) * __r.width / __k.sichtB, clientY: __r.top + (__w.held.y + -450 - __k.y + __k.sichtH / 2) * __r.height / __k.sichtH, bubbles: true, cancelable: true, pointerId: 1, isPrimary: true })); await __s(1100);` },
  { name: 'runen-tier-falke', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.begleiter = 'falke'; const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'zwergenmine', stufe: 1 }); await __s(1200); const __w = window.__rs.welt; __w.gegner.forEach((q) => { q.weg = true; }); __w.setze(2652, 1300); await __s(900);
      const __t = document.querySelector('.laufwelt canvas'), __k = __w.kamera(), __r = __t.getBoundingClientRect(); __t.dispatchEvent(new PointerEvent('pointerdown', { clientX: __r.left + (__w.held.x + 0 - __k.x + __k.sichtB / 2) * __r.width / __k.sichtB, clientY: __r.top + (__w.held.y + 500 - __k.y + __k.sichtH / 2) * __r.height / __k.sichtH, bubbles: true, cancelable: true, pointerId: 1, isPrimary: true })); await __s(1100);` },
  { name: 'schwert-karte', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.begleiter = 'igel'; const __m = await import(new URL('js/minispiel.js', location.href).href);
      const rs = window.__rs = __m.starteRunen(() => {}, { ort: 'hrossmark', stufe: 2 }); await __s(1200); const w = rs.welt; w.gegner.forEach((q) => { q.weg = true; }); const kl = async (s) => { document.querySelector(s).click(); await __s(60); }; const loese = async (falsch) => { const t = rs.schwert.teile.find((x) => !x.da), a = t.aufgaben[t.runde]; if (a.art === 'klinge') await kl('[data-satz="' + a.saetze.findIndex((s) => (s.kasus === a.eins) !== falsch) + '"]'); else if (a.art === 'stange') { await kl('[data-artikel="' + a.artikel + '"]'); await kl('[data-nomen="' + (falsch ? a.formen.find((f) => f !== a.nomen) : a.nomen) + '"]'); } else { await kl('[data-wort="' + a.stelle + '"]'); await kl('[data-artikel="' + (falsch ? a.falsch : a.richtig) + '"]'); } await kl('[data-ok]'); }; w.setze(2560, 950); await __s(900);` },
  { name: 'schwert-hirtin', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.begleiter = 'eule'; const __m = await import(new URL('js/minispiel.js', location.href).href);
      const rs = window.__rs = __m.starteRunen(() => {}, { ort: 'hrossmark', stufe: 2 }); await __s(1200); const w = rs.welt; w.gegner.forEach((q) => { q.weg = true; }); const kl = async (s) => { document.querySelector(s).click(); await __s(60); }; const loese = async (falsch) => { const t = rs.schwert.teile.find((x) => !x.da), a = t.aufgaben[t.runde]; if (a.art === 'klinge') await kl('[data-satz="' + a.saetze.findIndex((s) => (s.kasus === a.eins) !== falsch) + '"]'); else if (a.art === 'stange') { await kl('[data-artikel="' + a.artikel + '"]'); await kl('[data-nomen="' + (falsch ? a.formen.find((f) => f !== a.nomen) : a.nomen) + '"]'); } else { await kl('[data-wort="' + a.stelle + '"]'); await kl('[data-artikel="' + (falsch ? a.falsch : a.richtig) + '"]'); } await kl('[data-ok]'); }; w.setze(1830, 1400); await __s(900);` },
  { name: 'schwert-grab', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.begleiter = 'igel'; const __m = await import(new URL('js/minispiel.js', location.href).href);
      const rs = window.__rs = __m.starteRunen(() => {}, { ort: 'hrossmark', stufe: 2 }); await __s(1200); const w = rs.welt; w.gegner.forEach((q) => { q.weg = true; }); const kl = async (s) => { document.querySelector(s).click(); await __s(60); }; const loese = async (falsch) => { const t = rs.schwert.teile.find((x) => !x.da), a = t.aufgaben[t.runde]; if (a.art === 'klinge') await kl('[data-satz="' + a.saetze.findIndex((s) => (s.kasus === a.eins) !== falsch) + '"]'); else if (a.art === 'stange') { await kl('[data-artikel="' + a.artikel + '"]'); await kl('[data-nomen="' + (falsch ? a.formen.find((f) => f !== a.nomen) : a.nomen) + '"]'); } else { await kl('[data-wort="' + a.stelle + '"]'); await kl('[data-artikel="' + (falsch ? a.falsch : a.richtig) + '"]'); } await kl('[data-ok]'); }; w.setze(2790, 3030); await __s(900);` },
  { name: 'schwert-schmied', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.begleiter = 'igel'; const __m = await import(new URL('js/minispiel.js', location.href).href);
      const rs = window.__rs = __m.starteRunen(() => {}, { ort: 'hrossmark', stufe: 2 }); await __s(1200); const w = rs.welt; w.gegner.forEach((q) => { q.weg = true; }); const kl = async (s) => { document.querySelector(s).click(); await __s(60); }; const loese = async (falsch) => { const t = rs.schwert.teile.find((x) => !x.da), a = t.aufgaben[t.runde]; if (a.art === 'klinge') await kl('[data-satz="' + a.saetze.findIndex((s) => (s.kasus === a.eins) !== falsch) + '"]'); else if (a.art === 'stange') { await kl('[data-artikel="' + a.artikel + '"]'); await kl('[data-nomen="' + (falsch ? a.formen.find((f) => f !== a.nomen) : a.nomen) + '"]'); } else { await kl('[data-wort="' + a.stelle + '"]'); await kl('[data-artikel="' + (falsch ? a.falsch : a.richtig) + '"]'); } await kl('[data-ok]'); }; w.setze(3895, 1170); await __s(900);` },
  // Begründen (js/begruenden.js): Klasse 7 an der Brücke, Oberstufe an der Klinge; Math.random hoch: erst bei der letzten Gelegenheit
  { name: 'begruenden-bruecke', profil: { ...PROFIL, klassenstufe: 7 }, ohneScroll: true, schritte: `${LAUF} const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1 }); await __s(1200); window.__rs.welt.gegner.forEach((q) => { q.weg = true; }); const __z = Math.random; Math.random = () => 0.9; const __l = async () => { const p = window.__rs.bruecke.planken[window.__rs.bruecke.fertig]; for (const m of ['kasus', 'numerus', 'genus']) document.querySelector('[data-m="' + m + '"][data-w="' + p[m] + '"]').click(); document.querySelector('.rs-bruecke [data-ok]').click(); await __s(100); }; window.__rs.welt.setze(3381 - 140, 1718); await __s(600); await __l(); await __l(); await __l(); Math.random = __z; await __s(300);
      if (!document.querySelector('.rs-begruenden')) throw new Error('keine Begründung');` },
  { name: 'begruenden-bruecke-falsch', profil: { ...PROFIL, klassenstufe: 7 }, ohneScroll: true, schritte: `${LAUF} const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1 }); await __s(1200); window.__rs.welt.gegner.forEach((q) => { q.weg = true; }); const __z = Math.random; Math.random = () => 0.9; const __l = async () => { const p = window.__rs.bruecke.planken[window.__rs.bruecke.fertig]; for (const m of ['kasus', 'numerus', 'genus']) document.querySelector('[data-m="' + m + '"][data-w="' + p[m] + '"]').click(); document.querySelector('.rs-bruecke [data-ok]').click(); await __s(100); }; window.__rs.welt.setze(3381 - 140, 1718); await __s(600); await __l(); await __l(); await __l(); Math.random = __z; await __s(300);
      const __o = [...document.querySelectorAll('.rs-begruenden [data-o]')]; __o.find((b) => !b.classList.contains('primary') && b.dataset.o !== '0' ? true : b.dataset.o === '1').click(); await __s(300);` },
  { name: 'begruenden-klinge', profil: { ...PROFIL, klassenstufe: 11 }, ohneScroll: true, schritte: `${LAUF} __G.run.begleiter = 'igel'; const __m = await import(new URL('js/minispiel.js', location.href).href);
      const rs = window.__rs = __m.starteRunen(() => {}, { ort: 'hrossmark', stufe: 2 }); await __s(1200); const w = rs.welt; w.gegner.forEach((q) => { q.weg = true; }); const kl = async (s) => { document.querySelector(s).click(); await __s(60); }; const __z = Math.random; Math.random = () => 0.1; w.setze(2560, 850); await __s(500); const t = rs.schwert.teile.find((x) => !x.da), a = t.aufgaben[t.runde]; if (a.art !== 'klinge') throw new Error('hier liegt nicht die Klinge: ' + a.art); await kl('[data-satz="' + a.saetze.findIndex((s) => s.kasus === a.eins) + '"]'); await kl('[data-ok]'); Math.random = __z; await __s(300);
      if (!document.querySelector('.rs-begruenden')) throw new Error('keine Begründung');` },
  { name: 'schwert-klinge', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.begleiter = 'igel'; const __m = await import(new URL('js/minispiel.js', location.href).href);
      const rs = window.__rs = __m.starteRunen(() => {}, { ort: 'hrossmark', stufe: 2 }); await __s(1200); const w = rs.welt; w.gegner.forEach((q) => { q.weg = true; }); const kl = async (s) => { document.querySelector(s).click(); await __s(60); }; const loese = async (falsch) => { const t = rs.schwert.teile.find((x) => !x.da), a = t.aufgaben[t.runde]; if (a.art === 'klinge') await kl('[data-satz="' + a.saetze.findIndex((s) => (s.kasus === a.eins) !== falsch) + '"]'); else if (a.art === 'stange') { await kl('[data-artikel="' + a.artikel + '"]'); await kl('[data-nomen="' + (falsch ? a.formen.find((f) => f !== a.nomen) : a.nomen) + '"]'); } else { await kl('[data-wort="' + a.stelle + '"]'); await kl('[data-artikel="' + (falsch ? a.falsch : a.richtig) + '"]'); } await kl('[data-ok]'); }; w.setze(2560, 850); await __s(500); await loese(true); await loese(true); await kl('[data-hilfe]');` },
  { name: 'schwert-stange', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.begleiter = 'igel'; const __m = await import(new URL('js/minispiel.js', location.href).href);
      const rs = window.__rs = __m.starteRunen(() => {}, { ort: 'hrossmark', stufe: 2 }); await __s(1200); const w = rs.welt; w.gegner.forEach((q) => { q.weg = true; }); const kl = async (s) => { document.querySelector(s).click(); await __s(60); }; const loese = async (falsch) => { const t = rs.schwert.teile.find((x) => !x.da), a = t.aufgaben[t.runde]; if (a.art === 'klinge') await kl('[data-satz="' + a.saetze.findIndex((s) => (s.kasus === a.eins) !== falsch) + '"]'); else if (a.art === 'stange') { await kl('[data-artikel="' + a.artikel + '"]'); await kl('[data-nomen="' + (falsch ? a.formen.find((f) => f !== a.nomen) : a.nomen) + '"]'); } else { await kl('[data-wort="' + a.stelle + '"]'); await kl('[data-artikel="' + (falsch ? a.falsch : a.richtig) + '"]'); } await kl('[data-ok]'); }; rs.schwert.teile[0].da = true; w.setze(1830, 1250); await __s(500); await loese(false); await loese(true); await loese(true); await kl('[data-hilfe]');` },
  { name: 'schwert-griff', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.begleiter = 'igel'; const __m = await import(new URL('js/minispiel.js', location.href).href);
      const rs = window.__rs = __m.starteRunen(() => {}, { ort: 'hrossmark', stufe: 2 }); await __s(1200); const w = rs.welt; w.gegner.forEach((q) => { q.weg = true; }); const kl = async (s) => { document.querySelector(s).click(); await __s(60); }; const loese = async (falsch) => { const t = rs.schwert.teile.find((x) => !x.da), a = t.aufgaben[t.runde]; if (a.art === 'klinge') await kl('[data-satz="' + a.saetze.findIndex((s) => (s.kasus === a.eins) !== falsch) + '"]'); else if (a.art === 'stange') { await kl('[data-artikel="' + a.artikel + '"]'); await kl('[data-nomen="' + (falsch ? a.formen.find((f) => f !== a.nomen) : a.nomen) + '"]'); } else { await kl('[data-wort="' + a.stelle + '"]'); await kl('[data-artikel="' + (falsch ? a.falsch : a.richtig) + '"]'); } await kl('[data-ok]'); }; rs.schwert.teile[0].da = rs.schwert.teile[1].da = true; w.setze(2790, 2925); await __s(500); await loese(true); await loese(true); await kl('[data-hilfe]'); await kl('[data-wort="1"]');` },
  { name: 'schwert-fund', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.begleiter = 'igel'; const __m = await import(new URL('js/minispiel.js', location.href).href);
      const rs = window.__rs = __m.starteRunen(() => {}, { ort: 'hrossmark', stufe: 2 }); await __s(1200); const w = rs.welt; w.gegner.forEach((q) => { q.weg = true; }); const kl = async (s) => { document.querySelector(s).click(); await __s(60); }; const loese = async (falsch) => { const t = rs.schwert.teile.find((x) => !x.da), a = t.aufgaben[t.runde]; if (a.art === 'klinge') await kl('[data-satz="' + a.saetze.findIndex((s) => (s.kasus === a.eins) !== falsch) + '"]'); else if (a.art === 'stange') { await kl('[data-artikel="' + a.artikel + '"]'); await kl('[data-nomen="' + (falsch ? a.formen.find((f) => f !== a.nomen) : a.nomen) + '"]'); } else { await kl('[data-wort="' + a.stelle + '"]'); await kl('[data-artikel="' + (falsch ? a.falsch : a.richtig) + '"]'); } await kl('[data-ok]'); }; w.setze(2560, 850); await __s(500); await loese(false); await loese(false);` },
  { name: 'schwert-fertig', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.begleiter = 'igel'; const __m = await import(new URL('js/minispiel.js', location.href).href);
      const rs = window.__rs = __m.starteRunen(() => {}, { ort: 'hrossmark', stufe: 2 }); await __s(1200); const w = rs.welt; w.gegner.forEach((q) => { q.weg = true; }); const kl = async (s) => { document.querySelector(s).click(); await __s(60); }; const loese = async (falsch) => { const t = rs.schwert.teile.find((x) => !x.da), a = t.aufgaben[t.runde]; if (a.art === 'klinge') await kl('[data-satz="' + a.saetze.findIndex((s) => (s.kasus === a.eins) !== falsch) + '"]'); else if (a.art === 'stange') { await kl('[data-artikel="' + a.artikel + '"]'); await kl('[data-nomen="' + (falsch ? a.formen.find((f) => f !== a.nomen) : a.nomen) + '"]'); } else { await kl('[data-wort="' + a.stelle + '"]'); await kl('[data-artikel="' + (falsch ? a.falsch : a.richtig) + '"]'); } await kl('[data-ok]'); }; for (const t of rs.schwert.teile) { w.setze(t.x, t.y + 20); await __s(400); await loese(false); await loese(false); await kl('[data-zu]'); await __s(150); } if (rs.schwert.teile.some((t) => !t.da)) throw new Error('Teil fehlt'); w.setze(3895, 1170); await __s(2600); if (!rs.schwert.fertig || !JSON.parse(localStorage.getItem('runenrucksack.lauf.v2')).items.some((p) => p.id === 'reiterschwert')) throw new Error('Schwert fehlt');` },
  { name: 'tier-falke', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.begleiter = 'falke'; const __m = await import(new URL('js/minispiel.js', location.href).href);
      const rs = window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1 }); await __s(1200); const w = rs.welt; w.setze(2700, 1790); await __s(900); document.querySelector('.rs-nachricht').hidden = true;` },
  { name: 'tier-fuchs', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.begleiter = 'fuchs'; const __m = await import(new URL('js/minispiel.js', location.href).href);
      const rs = window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1 }); await __s(1200); const w = rs.welt; w.gegner.forEach((q) => { q.weg = true; }); w.setze(2000, 1700); await __s(1300); document.querySelector('.rs-nachricht').hidden = true;` },
  { name: 'tier-rabe', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.begleiter = 'rabe'; const __m = await import(new URL('js/minispiel.js', location.href).href);
      const rs = window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1 }); await __s(1200); const w = rs.welt; w.gegner.forEach((q) => { q.weg = true; }); w.setze(rs.muenzen[0].x - 110, rs.muenzen[0].y + 60); await __s(1200);` },
  { name: 'tier-eule', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.begleiter = 'eule'; const __m = await import(new URL('js/minispiel.js', location.href).href);
      const rs = window.__rs = __m.starteRunen(() => {}, { ort: 'hrossmark', stufe: 3 }); await __s(1200); const w = rs.welt; w.gegner.forEach((q) => { q.weg = true; }); const kl = async (s) => { document.querySelector(s).click(); await __s(60); }; w.setze(rs.steine[0].x, rs.steine[0].y + 20); await __s(500); await kl('.rs-eule-frage'); await __s(400);` },
  { name: 'tier-igel', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.begleiter = 'igel'; const __m = await import(new URL('js/minispiel.js', location.href).href);
      const rs = window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1 }); await __s(1200); const w = rs.welt; const q = w.gegner[0]; w.setze(q.x + 30, q.y + 10); await __s(400); if (!q.weg || document.querySelector('.rs-kampf')) throw new Error('Igel');` },
  { name: 'ork-unterwegs', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.day = 4; __G.run.begleiter = null; const __m = await import(new URL('js/minispiel.js', location.href).href);
      const rs = window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1 }); await __s(1200); const w = rs.welt; const q = w.gegner[0]; w.setze(q.x + 30, q.y + 10); await __s(500); if (document.querySelectorAll('.rs-ork-kampf .f-pose').length !== 2) throw new Error('Posen fehlen');` },
  { name: 'ork-unterwegs-aufgabe', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.day = 4; __G.run.begleiter = null; const __m = await import(new URL('js/minispiel.js', location.href).href);
      const rs = window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1 }); await __s(1200); const w = rs.welt; const q = w.gegner[0]; w.setze(q.x + 30, q.y + 10); await __s(500); await __klick('.rs-ork-kampf [data-aufgabe]', 500); if (!document.querySelector('#aufgabe')) throw new Error('Aufgabe fehlt');` },
  { name: 'ork-unterwegs-ende', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.day = 4; __G.run.begleiter = null; __G.ohneUebergang = false; const __m = await import(new URL('js/minispiel.js', location.href).href);
      const rs = window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1 }); await __s(1200); const w = rs.welt; const q = w.gegner[0]; w.setze(q.x + 30, q.y + 10); await __s(500); await __klick('.rs-ork-kampf [data-aufgabe]', 400);
      for (let i = 0; i < 4 && document.querySelector('#aufgabe') && !document.querySelector('#aufgabe [data-weiter]'); i++) { document.querySelector('#aufgabe .af-inhalt button').click(); await __s(300); }
      await __klick('#aufgabe [data-weiter]', 300); for (let i = 0; i < 160 && !document.querySelector('.rs-ork-kampf .besiegt'); i++) await __s(100);
      if (!document.querySelector('.rs-ork-kampf .besiegt')) throw new Error('Kampf endet nicht'); await __s(700);` },
  { name: 'ork-unterwegs-kampf', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.day = 4; __G.run.begleiter = null; const __m = await import(new URL('js/minispiel.js', location.href).href);
      const rs = window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1 }); await __s(1200); const w = rs.welt; const q = w.gegner[0]; w.setze(q.x + 30, q.y + 10); await __s(500); await __klick('.rs-ork-kampf [data-los]', 1100);` },
  { name: 'wege-anfang', profil: PROFIL, ohneScroll: true, schritte: `${WEGE} __geh(2); __karte(true); await __s(700);` },
  { name: 'wege-wahl', profil: PROFIL, ohneScroll: true, schritte: `${WEGE} __geh(3); __karte(true); await __s(500); document.querySelector('[data-bahn]').click(); await __s(300);` },
  { name: 'wege-spaet', profil: PROFIL, ohneScroll: true, schritte: `${WEGE} __geh(8); __karte(true); await __s(700);` },
  { name: 'wege-ansehen', profil: PROFIL, ohneScroll: true, schritte: `${WEGE} __geh(7); __karte(false); await __s(700);` },
  { name: 'wege-einfach', profil: PROFIL, ohneScroll: true, schritte: `${WEGE} run.wege = __w.erzeugeWege(__l.seededRng(4), true); __geh(3); __karte(true); await __s(700);` },
  { name: 'halt-haendler', profil: PROFIL, ohneScroll: true, schritte: `${WEGE} run.gold = 5; run.halt = { tag: run.day, ids: ['speer', 'horn', 'hammer'], gefeilscht: true }; await __halt('haendler');` },
  { name: 'halt-feuer', profil: PROFIL, ohneScroll: true, schritte: `${WEGE} run.hearts = 3; run.halt = { tag: run.day, geloest: true }; await __halt('feuer');` },
  { name: 'halt-schatz', profil: PROFIL, ohneScroll: true, schritte: `${WEGE} run.halt = { tag: run.day, offen: 1 }; await __halt('schatz');` },
  { name: 'halt-schatz-aufgabe', profil: PROFIL, ohneScroll: true, schritte: `${WEGE} await __halt('schatz'); document.querySelector('[data-k]').click(); await __s(700);` },
  { name: 'halt-elite', profil: PROFIL, ohneScroll: true, schritte: `${WEGE} await __halt('elite');` },
  // Runenbeutel (js/runenbeutel-ui.js): Runen in der Leiste, Beutel zu, Karten verdeckt, umgedreht, Skin im Kampf und im Minispiel
  // Runenbeutel ohne Platz: Hinweis, im Rucksack Platz schaffen, zurück und nehmen
  { name: 'beutel-voll', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __L = await import(new URL('js/logic.js', location.href).href), __rb = await import(new URL('js/runenbeutel-ui.js', location.href).href); for (let i = 0; i < 300 && __L.addItem(__G.run, __G.DEFS, 'apfel'); i++);
      __G.run.beutel = { an: 5, bereit: true, offen: 1, inhalt: [{ id: 'drachenfeuerschwert' }, { id: 'apfel' }, { id: 'dolch' }] }; let __fertig = 0; __rb.zeigeBeutel(() => { __fertig++; }, true); await __s(900);
      document.querySelector('.rb-karte[data-i="0"]').click(); await __s(400); if (document.querySelector('[data-platz]').hidden) throw new Error('kein Hinweis');` },
  { name: 'beutel-voll-rucksack', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __L = await import(new URL('js/logic.js', location.href).href), __rb = await import(new URL('js/runenbeutel-ui.js', location.href).href); for (let i = 0; i < 300 && __L.addItem(__G.run, __G.DEFS, 'apfel'); i++);
      __G.run.beutel = { an: 5, bereit: true, offen: 1, inhalt: [{ id: 'drachenfeuerschwert' }, { id: 'apfel' }, { id: 'dolch' }] }; let __fertig = 0; __rb.zeigeBeutel(() => { __fertig++; }, true); await __s(900);
      document.querySelector('.rb-karte[data-i="0"]').click(); await __s(400); if (document.querySelector('[data-platz]').hidden) throw new Error('kein Hinweis'); document.querySelector('[data-platz]').click(); await __s(700); if (!/Zurück zum Runenbeutel/.test(document.querySelector('#btn-fight').textContent)) throw new Error('kein Rückweg');` },
  { name: 'beutel-voll-zurueck', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __L = await import(new URL('js/logic.js', location.href).href), __rb = await import(new URL('js/runenbeutel-ui.js', location.href).href); for (let i = 0; i < 300 && __L.addItem(__G.run, __G.DEFS, 'apfel'); i++);
      __G.run.beutel = { an: 5, bereit: true, offen: 1, inhalt: [{ id: 'drachenfeuerschwert' }, { id: 'apfel' }, { id: 'dolch' }] }; let __fertig = 0; __rb.zeigeBeutel(() => { __fertig++; }, true); await __s(900);
      document.querySelector('.rb-karte[data-i="0"]').click(); await __s(400); if (document.querySelector('[data-platz]').hidden) throw new Error('kein Hinweis'); document.querySelector('[data-platz]').click(); await __s(700); if (!/Zurück zum Runenbeutel/.test(document.querySelector('#btn-fight').textContent)) throw new Error('kein Rückweg'); __G.run.items = __G.run.items.filter((p) => p.area !== 'bag'); document.querySelector('#btn-fight').click(); await __s(900);
      if (document.querySelectorAll('.rb-karte.verdeckt').length || document.querySelectorAll('.rb-karte').length !== 3) throw new Error('Karten nicht offen'); if (document.body.classList.contains('aus-welt') || /Runenbeutel/.test(document.querySelector('#btn-fight').textContent)) throw new Error('Knopf nicht zurückgesetzt');` },
  { name: 'beutel-voll-genommen', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __L = await import(new URL('js/logic.js', location.href).href), __rb = await import(new URL('js/runenbeutel-ui.js', location.href).href); for (let i = 0; i < 300 && __L.addItem(__G.run, __G.DEFS, 'apfel'); i++);
      __G.run.beutel = { an: 5, bereit: true, offen: 1, inhalt: [{ id: 'drachenfeuerschwert' }, { id: 'apfel' }, { id: 'dolch' }] }; let __fertig = 0; __rb.zeigeBeutel(() => { __fertig++; }, true); await __s(900);
      document.querySelector('.rb-karte[data-i="0"]').click(); await __s(400); if (document.querySelector('[data-platz]').hidden) throw new Error('kein Hinweis'); document.querySelector('[data-platz]').click(); await __s(700); if (!/Zurück zum Runenbeutel/.test(document.querySelector('#btn-fight').textContent)) throw new Error('kein Rückweg'); __G.run.items = __G.run.items.filter((p) => p.area !== 'bag'); document.querySelector('#btn-fight').click(); await __s(900);
      document.querySelector('.rb-karte[data-i="0"]').click(); await __s(500); if (!__G.run.items.some((p) => p.id === 'drachenfeuerschwert' && p.area === 'bag') || __G.run.beutel.bereit || __fertig !== 1) throw new Error('nicht genommen'); window.dispatchEvent(new Event('resize')); await __s(500);` },
  { name: 'beutel-leiste', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __rb = await import(new URL('js/runenbeutel-ui.js', location.href).href); const __lock = async () => { const l = document.querySelector('.lock'); if (l) { l.click(); await __s(150); l.click(); await __s(300); } }; __G.run.beutel = { an: 3, offen: 0 }; await __lock();` },
  { name: 'beutel-bereit', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __rb = await import(new URL('js/runenbeutel-ui.js', location.href).href); const __lock = async () => { const l = document.querySelector('.lock'); if (l) { l.click(); await __s(150); l.click(); await __s(300); } }; __G.run.beutel = { an: 5, bereit: true, offen: 0 }; await __lock(); await __s(300);` },
  { name: 'beutel-zu', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __rb = await import(new URL('js/runenbeutel-ui.js', location.href).href); const __lock = async () => { const l = document.querySelector('.lock'); if (l) { l.click(); await __s(150); l.click(); await __s(300); } }; __G.run.beutel = { an: 5, bereit: true, gemeldet: true, offen: 0, inhalt: window.__inhalt || [{ skin: 'eadrun-sonnenross' }, { id: 'horn' }, { id: 'speer' }] }; __rb.zeigeBeutel(() => { window.__fertig = true; }); await __s(500);` },
  // Öffnen: Aufladen, Aufplatzen, Herausfliegen, Umdrehen (Animation angehalten)
  { name: 'beutel-laedt', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __rb = await import(new URL('js/runenbeutel-ui.js', location.href).href); const __lock = async () => { const l = document.querySelector('.lock'); if (l) { l.click(); await __s(150); l.click(); await __s(300); } }; __G.run.beutel = { an: 5, bereit: true, gemeldet: true, offen: 0, inhalt: window.__inhalt || [{ skin: 'eadrun-sonnenross' }, { id: 'horn' }, { id: 'speer' }] }; __rb.zeigeBeutel(() => { window.__fertig = true; }); __G.ohneUebergang = false; await __s(500); await __klick('.rb-beutel', 1000); document.getAnimations().forEach((x) => x.pause());` },
  { name: 'beutel-platzt', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __rb = await import(new URL('js/runenbeutel-ui.js', location.href).href); const __lock = async () => { const l = document.querySelector('.lock'); if (l) { l.click(); await __s(150); l.click(); await __s(300); } }; __G.run.beutel = { an: 5, bereit: true, gemeldet: true, offen: 0, inhalt: window.__inhalt || [{ skin: 'eadrun-sonnenross' }, { id: 'horn' }, { id: 'speer' }] }; __rb.zeigeBeutel(() => { window.__fertig = true; }); __G.ohneUebergang = false; await __s(500); await __klick('.rb-beutel', 1750); document.getAnimations().forEach((x) => x.pause());` },
  { name: 'beutel-heraus', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __rb = await import(new URL('js/runenbeutel-ui.js', location.href).href); const __lock = async () => { const l = document.querySelector('.lock'); if (l) { l.click(); await __s(150); l.click(); await __s(300); } }; __G.run.beutel = { an: 5, bereit: true, gemeldet: true, offen: 0, inhalt: window.__inhalt || [{ skin: 'eadrun-sonnenross' }, { id: 'horn' }, { id: 'speer' }] }; __rb.zeigeBeutel(() => { window.__fertig = true; }); __G.ohneUebergang = false; await __s(500); await __klick('.rb-beutel', 2750); document.getAnimations().forEach((x) => x.pause());` },
  { name: 'beutel-dreht', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __rb = await import(new URL('js/runenbeutel-ui.js', location.href).href); const __lock = async () => { const l = document.querySelector('.lock'); if (l) { l.click(); await __s(150); l.click(); await __s(300); } }; __G.run.beutel = { an: 5, bereit: true, gemeldet: true, offen: 0, inhalt: window.__inhalt || [{ skin: 'eadrun-sonnenross' }, { id: 'horn' }, { id: 'speer' }] }; __rb.zeigeBeutel(() => { window.__fertig = true; }); __G.ohneUebergang = false; await __s(500); await __klick('.rb-beutel', 3300); await __klick(document.querySelectorAll('.rb-karte')[0], 280); document.getAnimations().forEach((x) => x.pause());` },
  { name: 'beutel-karten', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __rb = await import(new URL('js/runenbeutel-ui.js', location.href).href); const __lock = async () => { const l = document.querySelector('.lock'); if (l) { l.click(); await __s(150); l.click(); await __s(300); } }; __G.run.beutel = { an: 5, bereit: true, gemeldet: true, offen: 0, inhalt: window.__inhalt || [{ skin: 'eadrun-sonnenross' }, { id: 'horn' }, { id: 'speer' }] }; __rb.zeigeBeutel(() => { window.__fertig = true; }); await __s(500); await __klick('.rb-beutel', 3200);` },
  { name: 'beutel-offen', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __rb = await import(new URL('js/runenbeutel-ui.js', location.href).href); const __lock = async () => { const l = document.querySelector('.lock'); if (l) { l.click(); await __s(150); l.click(); await __s(300); } }; __G.run.beutel = { an: 5, bereit: true, gemeldet: true, offen: 0, inhalt: window.__inhalt || [{ skin: 'eadrun-sonnenross' }, { id: 'horn' }, { id: 'speer' }] }; __rb.zeigeBeutel(() => { window.__fertig = true; }); await __s(500); await __klick('.rb-beutel', 3200); for (const k of document.querySelectorAll('.rb-karte')) await __klick(k, 200); await __s(900);` },
  { name: 'beutel-tier', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __rb = await import(new URL('js/runenbeutel-ui.js', location.href).href); const __lock = async () => { const l = document.querySelector('.lock'); if (l) { l.click(); await __s(150); l.click(); await __s(300); } }; window.__inhalt = [{ id: 'drachenfeuerschwert' }, { skin: 'igel-ritter' }, { id: 'apfel' }]; __G.run.beutel = { an: 5, bereit: true, gemeldet: true, offen: 0, inhalt: window.__inhalt || [{ skin: 'eadrun-sonnenross' }, { id: 'horn' }, { id: 'speer' }] }; __rb.zeigeBeutel(() => { window.__fertig = true; }); await __s(500); await __klick('.rb-beutel', 3200); for (const k of document.querySelectorAll('.rb-karte')) await __klick(k, 200); await __s(900);` },
  { name: 'beutel-genommen', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __rb = await import(new URL('js/runenbeutel-ui.js', location.href).href); const __lock = async () => { const l = document.querySelector('.lock'); if (l) { l.click(); await __s(150); l.click(); await __s(300); } }; __G.run.beutel = { an: 5, bereit: true, gemeldet: true, offen: 0, inhalt: window.__inhalt || [{ skin: 'eadrun-sonnenross' }, { id: 'horn' }, { id: 'speer' }] }; __rb.zeigeBeutel(() => { window.__fertig = true; }); await __s(500); await __klick('.rb-beutel', 3200); for (const k of document.querySelectorAll('.rb-karte')) await __klick(k, 200); await __s(500);
      await __klick([...document.querySelectorAll('.rb-karte')].find((k) => k.classList.contains('r-skin')), 400); await __lock(); if (!__G.PROFIL.skins?.includes('eadrun-sonnenross') || __G.PROFIL.skinWahl?.eadrun !== 'eadrun-sonnenross' || __G.run.beutel.bereit) throw new Error('Skin nicht genommen');` },
  { name: 'beutel-skin-kampf', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.PROFIL.skins = ['eadrun-nachtreiterin', 'igel-kristall']; __G.PROFIL.skinWahl = { eadrun: 'eadrun-nachtreiterin', igel: 'igel-kristall' }; (await import(new URL('js/battle-ui.js', location.href).href)).startNight(() => {}); await __s(1500);
      if (!document.querySelector('#fighter-player .f-pose, #fighter-player .f-img').style.filter.includes('drop-shadow')) throw new Error('kein Glanz');` },
  { name: 'beutel-skin-runen', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.PROFIL.skins = ['eadrun-nachtreiterin', 'igel-kristall']; __G.PROFIL.skinWahl = { eadrun: 'eadrun-nachtreiterin', igel: 'igel-kristall' }; const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1, probe: true }); await __s(1500);` },
  { name: 'beutel-sammlung', profil: { ...PROFIL, skins: ['eadrun-nachtreiterin', 'borga-glutschmied', 'igel-ritter', 'pony-schlachtross'], skinWahl: { eadrun: 'eadrun-nachtreiterin' } }, ohneScroll: true, schritte: `await __s(800); const __sa = await import(new URL('js/sammlung-ui.js', location.href).href); __sa.zeigeSammlung(); await __s(300);
      document.querySelector('[data-tab="skins"]').click(); await __s(500);` },
  { name: 'beutel-code', profil: { ...PROFIL, skins: ['eadrun-nachtreiterin', 'igel-ritter'] }, ohneScroll: true, schritte: `await __s(800); const __c = await import(new URL('js/code-ui.js', location.href).href); __c.zeigeCode?.(); await __s(500);
      if (!document.querySelector('.code-kasten.lang')) throw new Error('kein langer Code');` },
  // Gemalte Skins (Borga): Kampf, Minispiel, Sammlung
  { name: 'skin-borga-kampf', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.PROFIL.skins = ['borga-glutschmied', 'borga-bergkoenigin', 'borga-steinwacht']; __G.PROFIL.skinWahl = { borga: window.__skin || 'borga-bergkoenigin' }; __G.run.hero = 'borga'; (await import(new URL('js/battle-ui.js', location.href).href)).startNight(() => {}); await __s(1500);
      if (!document.querySelector('#fighter-player .f-pose').style.backgroundImage.includes('borga-bergkoenigin')) throw new Error('Skin fehlt im Kampf');` },
  { name: 'skin-borga-kampf-glut', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} window.__skin = 'borga-glutschmied'; __G.PROFIL.skins = ['borga-glutschmied', 'borga-bergkoenigin', 'borga-steinwacht']; __G.PROFIL.skinWahl = { borga: window.__skin || 'borga-bergkoenigin' }; __G.run.hero = 'borga'; (await import(new URL('js/battle-ui.js', location.href).href)).startNight(() => {}); await __s(1500);` },
  { name: 'skin-borga-kampf-stein', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} window.__skin = 'borga-steinwacht'; __G.PROFIL.skins = ['borga-glutschmied', 'borga-bergkoenigin', 'borga-steinwacht']; __G.PROFIL.skinWahl = { borga: window.__skin || 'borga-bergkoenigin' }; __G.run.hero = 'borga'; (await import(new URL('js/battle-ui.js', location.href).href)).startNight(() => {}); await __s(1500);` },
  { name: 'skin-borga-runen', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.PROFIL.skins = ['borga-glutschmied', 'borga-bergkoenigin', 'borga-steinwacht']; __G.PROFIL.skinWahl = { borga: window.__skin || 'borga-bergkoenigin' }; __G.run.hero = 'borga'; const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1, probe: true }); await __s(1500);` },
  { name: 'skin-borga-sammlung', profil: { ...PROFIL, skins: ['borga-glutschmied', 'borga-bergkoenigin', 'borga-steinwacht'], skinWahl: { borga: 'borga-steinwacht' } }, ohneScroll: true, schritte: `await __s(800); const __sa = await import(new URL('js/sammlung-ui.js', location.href).href); __sa.zeigeSammlung(); await __s(300);
      document.querySelector('[data-tab="skins"]').click(); await __s(800);` },
  // Gemalte Skins (Eadrun)
  { name: 'skin-eadrun-sonne', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.PROFIL.skins = ['eadrun-sonnenross']; __G.PROFIL.skinWahl = { eadrun: 'eadrun-sonnenross' }; __G.run.hero = 'eadrun'; (await import(new URL('js/battle-ui.js', location.href).href)).startNight(() => {}); await __s(1500);
      if (!document.querySelector('#fighter-player .f-pose').style.backgroundImage.includes('eadrun-sonnenross')) throw new Error('Skin fehlt im Kampf');` },
  { name: 'skin-eadrun-nacht', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.PROFIL.skins = ['eadrun-nachtreiterin']; __G.PROFIL.skinWahl = { eadrun: 'eadrun-nachtreiterin' }; __G.run.hero = 'eadrun'; (await import(new URL('js/battle-ui.js', location.href).href)).startNight(() => {}); await __s(1500);
      if (!document.querySelector('#fighter-player .f-pose').style.backgroundImage.includes('eadrun-nachtreiterin')) throw new Error('Skin fehlt im Kampf');` },
  { name: 'skin-eadrun-sturm', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.PROFIL.skins = ['eadrun-sturmkriegerin']; __G.PROFIL.skinWahl = { eadrun: 'eadrun-sturmkriegerin' }; __G.run.hero = 'eadrun'; (await import(new URL('js/battle-ui.js', location.href).href)).startNight(() => {}); await __s(1500);
      if (!document.querySelector('#fighter-player .f-pose').style.backgroundImage.includes('eadrun-sturmkriegerin')) throw new Error('Skin fehlt im Kampf');` },
  { name: 'skin-eadrun-runen', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.PROFIL.skins = ['eadrun-nachtreiterin']; __G.PROFIL.skinWahl = { eadrun: 'eadrun-nachtreiterin' }; __G.run.hero = 'eadrun'; const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1, probe: true }); await __s(1500);` },
  // Gemalte Skins (Theron)
  { name: 'skin-theron-stern', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.PROFIL.skins = ['theron-sternwacht']; __G.PROFIL.skinWahl = { theron: 'theron-sternwacht' }; __G.run.hero = 'theron'; (await import(new URL('js/battle-ui.js', location.href).href)).startNight(() => {}); await __s(1500);
      if (!document.querySelector('#fighter-player .f-pose').style.backgroundImage.includes('theron-sternwacht')) throw new Error('Skin fehlt im Kampf');` },
  { name: 'skin-theron-garde', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.PROFIL.skins = ['theron-koenigsgarde']; __G.PROFIL.skinWahl = { theron: 'theron-koenigsgarde' }; __G.run.hero = 'theron'; (await import(new URL('js/battle-ui.js', location.href).href)).startNight(() => {}); await __s(1500);
      if (!document.querySelector('#fighter-player .f-pose').style.backgroundImage.includes('theron-koenigsgarde')) throw new Error('Skin fehlt im Kampf');` },
  { name: 'skin-theron-schatten', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.PROFIL.skins = ['theron-schattenhauptmann']; __G.PROFIL.skinWahl = { theron: 'theron-schattenhauptmann' }; __G.run.hero = 'theron'; (await import(new URL('js/battle-ui.js', location.href).href)).startNight(() => {}); await __s(1500);
      if (!document.querySelector('#fighter-player .f-pose').style.backgroundImage.includes('theron-schattenhauptmann')) throw new Error('Skin fehlt im Kampf');` },
  { name: 'skin-theron-runen', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.PROFIL.skins = ['theron-koenigsgarde']; __G.PROFIL.skinWahl = { theron: 'theron-koenigsgarde' }; __G.run.hero = 'theron'; const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1, probe: true }); await __s(1500);` },
  // Gemalte Skins (Faelith)
  { name: 'skin-faelith-mond', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.PROFIL.skins = ['faelith-mondsilber']; __G.PROFIL.skinWahl = { faelith: 'faelith-mondsilber' }; __G.run.hero = 'faelith'; (await import(new URL('js/battle-ui.js', location.href).href)).startNight(() => {}); await __s(1500);
      if (!document.querySelector('#fighter-player .f-pose').style.backgroundImage.includes('faelith-mondsilber')) throw new Error('Skin fehlt im Kampf');` },
  { name: 'skin-faelith-herbst', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.PROFIL.skins = ['faelith-herbstlaub']; __G.PROFIL.skinWahl = { faelith: 'faelith-herbstlaub' }; __G.run.hero = 'faelith'; (await import(new URL('js/battle-ui.js', location.href).href)).startNight(() => {}); await __s(1500);
      if (!document.querySelector('#fighter-player .f-pose').style.backgroundImage.includes('faelith-herbstlaub')) throw new Error('Skin fehlt im Kampf');` },
  { name: 'skin-faelith-stern', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.PROFIL.skins = ['faelith-sternenbogen']; __G.PROFIL.skinWahl = { faelith: 'faelith-sternenbogen' }; __G.run.hero = 'faelith'; (await import(new URL('js/battle-ui.js', location.href).href)).startNight(() => {}); await __s(1500);
      if (!document.querySelector('#fighter-player .f-pose').style.backgroundImage.includes('faelith-sternenbogen')) throw new Error('Skin fehlt im Kampf');` },
  { name: 'skin-faelith-runen', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.PROFIL.skins = ['faelith-herbstlaub']; __G.PROFIL.skinWahl = { faelith: 'faelith-herbstlaub' }; __G.run.hero = 'faelith'; const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1, probe: true }); await __s(1500);` },
  // Gemalte Skins (Ysolde)
  { name: 'skin-ysolde-licht', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.PROFIL.skins = ['ysolde-lichtritterin']; __G.PROFIL.skinWahl = { ysolde: 'ysolde-lichtritterin' }; __G.run.hero = 'ysolde'; (await import(new URL('js/battle-ui.js', location.href).href)).startNight(() => {}); await __s(1500);
      if (!document.querySelector('#fighter-player .f-pose').style.backgroundImage.includes('ysolde-lichtritterin')) throw new Error('Skin fehlt im Kampf');` },
  { name: 'skin-ysolde-drache', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.PROFIL.skins = ['ysolde-drachenritterin']; __G.PROFIL.skinWahl = { ysolde: 'ysolde-drachenritterin' }; __G.run.hero = 'ysolde'; (await import(new URL('js/battle-ui.js', location.href).href)).startNight(() => {}); await __s(1500);
      if (!document.querySelector('#fighter-player .f-pose').style.backgroundImage.includes('ysolde-drachenritterin')) throw new Error('Skin fehlt im Kampf');` },
  { name: 'skin-ysolde-frost', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.PROFIL.skins = ['ysolde-frostritterin']; __G.PROFIL.skinWahl = { ysolde: 'ysolde-frostritterin' }; __G.run.hero = 'ysolde'; (await import(new URL('js/battle-ui.js', location.href).href)).startNight(() => {}); await __s(1500);
      if (!document.querySelector('#fighter-player .f-pose').style.backgroundImage.includes('ysolde-frostritterin')) throw new Error('Skin fehlt im Kampf');` },
  { name: 'skin-ysolde-runen', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.PROFIL.skins = ['ysolde-frostritterin']; __G.PROFIL.skinWahl = { ysolde: 'ysolde-frostritterin' }; __G.run.hero = 'ysolde'; const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1, probe: true }); await __s(1500);` },
  { name: 'skin-alle-sammlung', profil: { ...PROFIL, skins: ['borga-glutschmied','borga-bergkoenigin','borga-steinwacht','eadrun-sonnenross','eadrun-nachtreiterin','eadrun-sturmkriegerin','faelith-mondsilber','faelith-herbstlaub','faelith-sternenbogen','theron-sternwacht','theron-koenigsgarde','theron-schattenhauptmann','ysolde-lichtritterin','ysolde-drachenritterin','ysolde-frostritterin'] }, ohneScroll: true, schritte: `await __s(800); const __sa = await import(new URL('js/sammlung-ui.js', location.href).href); __sa.zeigeSammlung(); await __s(300);
      document.querySelector('[data-tab="skins"]').click(); await __s(800); document.querySelector('.sam-grid').scrollTop = 1180; await __s(500);` },
  // Gemalte Tier-Skins: Sammlung und Runenspiel
  { name: 'skin-tiere-sammlung', profil: { ...PROFIL, skins: ['eule-schneerune','eule-sternenhut','igel-kristall','igel-ritter','pony-silbermaehne','pony-schlachtross','fuchs-glut','fuchs-wanderer','rabe-sturm','rabe-bote','falke-gold','falke-waechter'] }, ohneScroll: true, schritte: `await __s(800); const __sa = await import(new URL('js/sammlung-ui.js', location.href).href); __sa.zeigeSammlung(); await __s(300);
      document.querySelector('[data-tab="skins"]').click(); await __s(800); document.querySelector('.sam-grid').scrollTop = 99999; await __s(800);` },
  { name: 'skin-tiere-sammlung2', profil: { ...PROFIL, skins: ['eule-schneerune','eule-sternenhut','igel-kristall','igel-ritter','pony-silbermaehne','pony-schlachtross','fuchs-glut','fuchs-wanderer','rabe-sturm','rabe-bote','falke-gold','falke-waechter'] }, ohneScroll: true, schritte: `await __s(800); const __sa = await import(new URL('js/sammlung-ui.js', location.href).href); __sa.zeigeSammlung(); await __s(300);
      document.querySelector('[data-tab="skins"]').click(); await __s(800); const __g = document.querySelector('.sam-grid'); __g.scrollTop = __g.scrollHeight - 2 * __g.clientHeight + 60; await __s(800);` },
  { name: 'skin-igel-runen', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.PROFIL.skins = ['igel-ritter']; __G.PROFIL.skinWahl = { igel: 'igel-ritter' }; __G.run.begleiter = 'igel'; const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1, probe: true }); await __s(1500);` },
  { name: 'skin-pony-runen', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.PROFIL.skins = ['pony-schlachtross']; __G.PROFIL.skinWahl = { pony: 'pony-schlachtross' }; __G.run.begleiter = 'pony'; const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1, probe: true }); await __s(1500);` },
  { name: 'skin-fuchs-runen', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.PROFIL.skins = ['fuchs-wanderer']; __G.PROFIL.skinWahl = { fuchs: 'fuchs-wanderer' }; __G.run.begleiter = 'fuchs'; const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1, probe: true }); await __s(1500);` },
  { name: 'skin-rabe-runen', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.PROFIL.skins = ['rabe-sturm']; __G.PROFIL.skinWahl = { rabe: 'rabe-sturm' }; __G.run.begleiter = 'rabe'; const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1, probe: true }); await __s(1500);` },
  { name: 'skin-falke-runen', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.PROFIL.skins = ['falke-waechter']; __G.PROFIL.skinWahl = { falke: 'falke-waechter' }; __G.run.begleiter = 'falke'; const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1, probe: true }); await __s(1500);` },
  { name: 'halt-beute', profil: PROFIL, ohneScroll: true, schritte: `${WEGE} run.beute = ['speer', 'horn', 'hammer']; __h.zeigeBeute(() => {}, () => {}); await __s(500);` },
  { name: 'kampf-stark', profil: PROFIL, ohneScroll: true, schritte: `${WEGE} run.day = 3; run.queue = []; run.elite = { tag: 3, falle: true }; (await import(new URL('js/battle-ui.js', location.href).href)).startNight(() => {}); await __s(900);` },
  { name: 'zauber-legen', profil: PROFIL, ohneScroll: true, schritte: `${ZAUBER} __G.ohneUebergang = true; await __zaubere(1);` },
  { name: 'zauber-schwer', profil: PROFIL, ohneScroll: true, schritte: `${ZAUBER} await __zaubere(3); __lege([/^den .* Ork/, /^schaden/]); await __s(200);` },
  { name: 'zauber-treffer', profil: PROFIL, ohneScroll: true, schritte: `${ZAUBER} await __zaubere(1); __lege([/^den Ork/, /^schaden/, /^der (Fuchs|Igel|Zauberer|Zwerg|Adler)/]); __G.ohneUebergang = false; document.querySelector('#zauber [data-los]').click(); await __s(1950);` },
  { name: 'helfer-adler', profil: PROFIL, ohneScroll: true, schritte: `${ZAUBER} const { HELFER } = await import(new URL('js/satzzauber.js', location.href).href); HELFER.splice(0, 99, { ...HELFER.find((h) => h.id === 'adler'), ab: 1 }); await __zaubere(1); __lege([/^den Ork/, /^schaden/, /^(der|die) (?!Ork)/]); __G.ohneUebergang = false; document.querySelector('#zauber [data-los]').click(); await __s(1480); document.getAnimations().forEach((x) => x.pause());` },
  // Helfer-Pose (hilft): neuer Adler und ein Tier im getragenen Skin
  { name: 'helfer-adler-hilft', profil: PROFIL, ohneScroll: true, schritte: `${ZAUBER} const { HELFER } = await import(new URL('js/satzzauber.js', location.href).href); HELFER.splice(0, 99, { ...HELFER.find((h) => h.id === 'adler'), ab: 1 }); await __zaubere(1); __lege([/^den Ork/, /^schaden/, /^(der|die) (?!Ork)/]); __G.ohneUebergang = false; document.querySelector('#zauber [data-los]').click(); await __s(1480); document.getAnimations().forEach((x) => x.cancel()); const { setzePose } = await import(new URL('js/posen.js', location.href).href); const __p = document.querySelector('.zb-pose[data-figur^="helfer/"]'); if (__p) setzePose(__p, __p.dataset.figur, 2); await __s(300);` },
  { name: 'helfer-skin-rabe', profil: { ...PROFIL, skins: ['rabe-sturm'], skinWahl: { rabe: 'rabe-sturm' } }, ohneScroll: true, schritte: `${ZAUBER} const { HELFER } = await import(new URL('js/satzzauber.js', location.href).href); HELFER.splice(0, 99, { ...HELFER.find((h) => h.id === 'rabe'), ab: 1 }); await __zaubere(1); __lege([/^den Ork/, /^schaden/, /^(der|die) (?!Ork)/]); __G.ohneUebergang = false; document.querySelector('#zauber [data-los]').click(); await __s(1480); document.getAnimations().forEach((x) => x.cancel()); const { setzePose } = await import(new URL('js/posen.js', location.href).href); const __p = document.querySelector('.zb-pose[data-figur^="helfer/"]'); if (__p) setzePose(__p, __p.dataset.figur, 2); await __s(300);` },
  { name: 'helfer-skin-igel', profil: { ...PROFIL, skins: ['igel-ritter'], skinWahl: { igel: 'igel-ritter' } }, ohneScroll: true, schritte: `${ZAUBER} const { HELFER } = await import(new URL('js/satzzauber.js', location.href).href); HELFER.splice(0, 99, { ...HELFER.find((h) => h.id === 'igel'), ab: 1 }); await __zaubere(1); __lege([/^den Ork/, /^schaden/, /^(der|die) (?!Ork)/]); __G.ohneUebergang = false; document.querySelector('#zauber [data-los]').click(); await __s(1480); document.getAnimations().forEach((x) => x.cancel()); const { setzePose } = await import(new URL('js/posen.js', location.href).href); const __p = document.querySelector('.zb-pose[data-figur^="helfer/"]'); if (__p) setzePose(__p, __p.dataset.figur, 2); await __s(300);` },
  // Die größten Helfer zu dritt und schützend neben der Heldin
  { name: 'helfer-drei', profil: PROFIL, ohneScroll: true, schritte: `${ZAUBER} const { HELFER } = await import(new URL('js/satzzauber.js', location.href).href); HELFER.splice(0, 99, { ...HELFER.find((h) => h.id === 'baumriese'), ab: 1 }); const __r = Math.random; Math.random = () => 0.3; await __zaubere(2); Math.random = __r; __lege([/^die Baumriesen/, /^schaden-mz/, /^den Ork/]); __G.ohneUebergang = false; document.querySelector('#zauber [data-los]').click(); await __s(1300); document.getAnimations().forEach((x) => x.pause());` },
  { name: 'helfer-schutz', profil: PROFIL, ohneScroll: true, schritte: `${ZAUBER} const { HELFER } = await import(new URL('js/satzzauber.js', location.href).href); HELFER.splice(0, 99, { ...HELFER.find((h) => h.id === 'baer'), ab: 1 }); for (let i = 0; i < 1; i++) { await __zaubere(1); } const __v = document.querySelector('#zauber .zb-karte[data-v^=block], #zauber .zb-karte[data-v^=heilung]'); __lege([/^mich/]); __v.click(); __lege([/^der (?!Ork)/]); __G.ohneUebergang = false; document.querySelector('#zauber [data-los]').click(); await __s(2300); document.getAnimations().forEach((x) => x.pause());` },
  { name: 'helfer-zwerg', profil: PROFIL, ohneScroll: true, schritte: `${ZAUBER} const { HELFER } = await import(new URL('js/satzzauber.js', location.href).href); HELFER.splice(0, 99, { ...HELFER.find((h) => h.id === 'zwerg'), ab: 1 }); await __zaubere(1); __lege([/^den Ork/, /^schaden/, /^(der|die) (?!Ork)/]); __G.ohneUebergang = false; document.querySelector('#zauber [data-los]').click(); await __s(1480); document.getAnimations().forEach((x) => x.pause());` },
  { name: 'helfer-baer', profil: PROFIL, ohneScroll: true, schritte: `${ZAUBER} const { HELFER } = await import(new URL('js/satzzauber.js', location.href).href); HELFER.splice(0, 99, { ...HELFER.find((h) => h.id === 'baer'), ab: 1 }); await __zaubere(1); __lege([/^den Ork/, /^schaden/, /^(der|die) (?!Ork)/]); __G.ohneUebergang = false; document.querySelector('#zauber [data-los]').click(); await __s(1480); document.getAnimations().forEach((x) => x.pause());` },
  { name: 'helfer-elfe', profil: PROFIL, ohneScroll: true, schritte: `${ZAUBER} const { HELFER } = await import(new URL('js/satzzauber.js', location.href).href); HELFER.splice(0, 99, { ...HELFER.find((h) => h.id === 'elfe'), ab: 1 }); await __zaubere(1); __lege([/^den Ork/, /^schaden/, /^(der|die) (?!Ork)/]); __G.ohneUebergang = false; document.querySelector('#zauber [data-los]').click(); await __s(1500); document.getAnimations().forEach((x) => x.pause());` },
  { name: 'helfer-baumriese', profil: PROFIL, ohneScroll: true, schritte: `${ZAUBER} const { HELFER } = await import(new URL('js/satzzauber.js', location.href).href); HELFER.splice(0, 99, { ...HELFER.find((h) => h.id === 'baumriese'), ab: 1 }); await __zaubere(1); __lege([/^den Ork/, /^schaden/, /^(der|die) (?!Ork)/]); __G.ohneUebergang = false; document.querySelector('#zauber [data-los]').click(); await __s(1480); document.getAnimations().forEach((x) => x.pause());` },
  { name: 'helfer-zauberer', profil: PROFIL, ohneScroll: true, schritte: `${ZAUBER} const { HELFER } = await import(new URL('js/satzzauber.js', location.href).href); HELFER.splice(0, 99, { ...HELFER.find((h) => h.id === 'zauberer'), ab: 1 }); await __zaubere(1); __lege([/^den Ork/, /^schaden/, /^(der|die) (?!Ork)/]); __G.ohneUebergang = false; document.querySelector('#zauber [data-los]').click(); await __s(1500); document.getAnimations().forEach((x) => x.pause());` },
  { name: 'zauber-falscher', profil: PROFIL, ohneScroll: true, schritte: `${ZAUBER} await __zaubere(1); __lege([/^den (Fuchs|Igel|Zauberer|Zwerg|Adler)/, /^schaden/, /^der Ork/]); __G.ohneUebergang = false; document.querySelector('#zauber [data-los]').click(); await __s(1850);` },
  { name: 'zauber-plural', profil: PROFIL, ohneScroll: true, schritte: `${ZAUBER} for (let i = 0; i < 12; i++) { await __zaubere(2); if (/die (Füchse|Igel|Zauberer|Zwerge|Adler|Raben|Falken|Bären|Baumriesen|Eulen|Elfen|Ponys)/.test(document.querySelector('#zauber').textContent)) break; document.querySelector('#zauber').remove(); }
      const viele = [...document.querySelectorAll('#zauber [data-v^=schaden]')].find((x) => x.dataset.v.endsWith('mz')); __lege([/^den Ork/, /^die /]); viele.click(); __G.ohneUebergang = false; document.querySelector('#zauber [data-los]').click(); await __s(2050);` },
  { name: 'zauber-schutz', profil: PROFIL, ohneScroll: true, schritte: `${ZAUBER} for (let i = 0; i < 12; i++) { await __zaubere(1); if (document.querySelector('#zauber [data-v^=block]')) break; document.querySelector('#zauber').remove(); }
      __lege([/^mich/, /^block/, /^der (Fuchs|Igel|Zauberer|Zwerg|Adler)/]); __G.ohneUebergang = false; document.querySelector('#zauber [data-los]').click(); await __s(2000);` },
  { name: 'zauber-hinweis', profil: PROFIL, ohneScroll: true, schritte: `${ZAUBER} await __zaubere(1); __lege([/^der Ork/, /^schaden/, /^der (Fuchs|Igel|Zauberer|Zwerg|Adler)/]); document.querySelector('#zauber [data-los]').click(); await __s(900);` },
  { name: 'zauber-verpufft', profil: PROFIL, ohneScroll: true, schritte: `${ZAUBER} await __zaubere(2); for (const _ of [1, 2]) { __lege([/^der Ork/, /^schaden/, /^den Ork/]); document.querySelector('#zauber [data-los]').click(); await __s(1000); } if (!document.querySelector('#zauber [data-weiter]')) throw new Error('keine Auflösung'); ` },
  { name: 'runen-kampf', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const __m = await import(new URL('js/minispiel.js', location.href).href);
      window.__rs = __m.starteRunen(() => {}, { ort: 'kleinwurzel', stufe: 1 }); await __s(1500); __G.ohneUebergang = false; const __o = window.__rs.welt.gegner[0]; window.__rs.welt.setze(__o.x + 40, __o.y); await __s(1100);` },
  { name: 'lehrkraft-themen', profil: PROFIL, ohneScroll: true, schritte: `await __klick('#btn-lehrkraft', 300);
      document.querySelector('#lk-layer .code-input').value = __G.LEHRKRAFT.code; await __klick('#lk-layer [data-ok]', 500); await __klick('#lk-layer [data-wege="0"]', 200);` },
  { name: 'lehrkraft-kapitel2', profil: PROFIL, ohneScroll: true, schritte: `await __klick('#btn-lehrkraft', 300);
      document.querySelector('#lk-layer .code-input').value = __G.LEHRKRAFT.code; await __klick('#lk-layer [data-ok]', 500); await __klick('#lk-layer [data-kap="1"]', 200); document.querySelector('#lk-layer [data-kap="1"]').scrollIntoView({ block: 'center' }); await __s(200);` },
  // Klassen-Code mit Kapitel 2 auf einem frischen iPad eintippen: Danach steht Kapitel 2 zur Wahl
  { name: 'klassencode-kapitel2', profil: PROFIL, ohneScroll: true, schritte: `await __klick('#btn-lehrkraft', 300);
      document.querySelector('#lk-layer .code-input').value = __G.LEHRKRAFT.code; await __klick('#lk-layer [data-ok]', 500); await __klick('#lk-layer [data-kap="1"]', 200);
      const code = document.querySelector('#lk-layer .lk-code-text').textContent.trim(); document.querySelector('#lk-layer').remove(); if (__G.PROFIL.klasse) throw new Error('schon gesetzt');
      await __klick('#btn-known'); await __klick('#btn-code-ein', 400); const i = document.querySelector('#code-layer .code-input'); i.value = code.replace(/^THEMEN-?/, 'THEMEN-'); i.dispatchEvent(new Event('input')); await __klick('#code-layer [data-lesen]', 500);
      await __klick('[data-ja]', 300); if (__G.PROFIL.klasse?.kapitel !== 2) throw new Error('Kapitel 2 nicht frei: ' + code + ' ' + document.querySelector('#code-layer')?.innerText.slice(0, 160));
      document.querySelector('#code-layer')?.remove(); await __klick('#btn-new', 700); if (!document.querySelector('[data-kapitel="2"]')) throw new Error('keine Wahl');` },
  { name: 'lehrkraft-minispiel', profil: PROFIL, ohneScroll: true, schritte: `await __klick('#btn-lehrkraft', 300);
      document.querySelector('#lk-layer .code-input').value = __G.LEHRKRAFT.code; await __klick('#lk-layer [data-ok]', 300);
      await __klick('#lk-layer [data-minispiel]', 300); await __klick('#lk-layer [data-wert="hrossmark"]', 100); await __klick('#lk-layer [data-wert="3"]', 200);` },
  { name: 'lehrkraft-minispiel-los', profil: PROFIL, ohneScroll: true, schritte: `await __klick('#btn-lehrkraft', 300);
      document.querySelector('#lk-layer .code-input').value = __G.LEHRKRAFT.code; await __klick('#lk-layer [data-ok]', 300);
      await __klick('#lk-layer [data-minispiel]', 300); await __klick('#lk-layer [data-wert="zwergenmine"]', 100); await __klick('#lk-layer [data-wert="2"]', 100);
      await __klick('#lk-layer [data-los]', 1500);` },
  { name: 'karten-kampf', profil: PROFIL, ohneScroll: true, schritte: `${LAUF}${KARTEN} await __klick('#btn-fight', 1200);` },
  { name: 'wuerfeln-teuer', profil: PROFIL, ohneScroll: true, schritte: `${LAUF}
      __G.run.gold = 30; for (let k = 0; k < 3; k++) await __klick('#btn-reroll', 250); await __s(300);` },
  { name: 'haendler-stufe', profil: PROFIL, ohneScroll: true, frei: ['.shop-head h2', '#haendler-stufe', '#amboss', '#shop-gold', '#btn-vertrauen', '#btn-reroll'], schritte: `${LAUF}
      __G.run.gold = 30; await __klick('#btn-vertrauen', 1500);` },
  { name: 'haendler-tafel', profil: PROFIL, ohneScroll: true, schritte: `${LAUF}
      __G.run.haendler = 3; __G.run.gold = 30; await __klick('#haendler-stufe', 500);` },
  { name: 'schmied-tafel', profil: PROFIL, ohneScroll: true, schritte: `${LAUF}
      __G.run.gold = 60; const it = document.querySelector('#grid-bag .item'), rr = it.getBoundingClientRect(); for (const t of ['pointerdown', 'pointerup']) it.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: rr.x + 12, clientY: rr.y + 12, pointerId: 1, isPrimary: true, pointerType: 'touch' })); await __s(300); await __klick('#amboss', 600);` },
  { name: 'schmied-aufgabe', profil: PROFIL, ohneScroll: true, schritte: `${LAUF}
      __G.run.gold = 120; const it = document.querySelector('#grid-bag .item'), rr = it.getBoundingClientRect(); for (const t of ['pointerdown', 'pointerup']) it.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: rr.x + 12, clientY: rr.y + 12, pointerId: 1, isPrimary: true, pointerType: 'touch' })); await __s(300); await __klick('#amboss', 600); await __klick('#modal [data-act="los"]', 900);` },
  { name: 'schmied-abbruch', profil: PROFIL, ohneScroll: true, schritte: `${LAUF}
      __G.run.gold = 120; const it = document.querySelector('#grid-bag .item'), rr = it.getBoundingClientRect(); for (const t of ['pointerdown', 'pointerup']) it.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: rr.x + 12, clientY: rr.y + 12, pointerId: 1, isPrimary: true, pointerType: 'touch' })); await __s(300); await __klick('#amboss', 600); await __klick('#modal [data-act="los"]', 900); await __klick('#aufgabe [data-nein]', 500);` },
  { name: 'schmied-wenig-gold', profil: PROFIL, ohneScroll: true, schritte: `${LAUF}
      __G.run.gold = 5; const it = document.querySelector('#grid-bag .item'), rr = it.getBoundingClientRect(); for (const t of ['pointerdown', 'pointerup']) it.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: rr.x + 12, clientY: rr.y + 12, pointerId: 1, isPrimary: true, pointerType: 'touch' })); await __s(300); await __klick('#amboss', 600);` },
  { name: 'hilfe', profil: PROFIL, ohneScroll: false, schritte: `${LAUF} await __klick('#btn-menu', 400); await __klick('#modal [data-act="help"]', 500);
      for (const e of document.querySelectorAll('#help-layer, #help-layer *')) if (e.scrollHeight > e.clientHeight + 4) e.scrollTop = e.scrollHeight;` },
  { name: 'begleiter-rucksack', profil: PROFIL, ohneScroll: true, schritte: `${LAUF}
      __G.run.begleiter = 'eule';
      __G.run.items.push({ uid: 990, id: 'begleiter-eule', area: 'bag', x: 2, y: 1, rot: 0 });
      await __klick('#btn-reroll', 300);
      const it = document.querySelector('#grid-bag .item[data-uid="990"]'), rr = it.getBoundingClientRect();
      for (const t of ['pointerdown', 'pointerup']) it.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: rr.x + 12, clientY: rr.y + 12, pointerId: 1, isPrimary: true, pointerType: 'touch' }));
      await __s(400);` },
  { name: 'brief-zu', profil: PROFIL, ohneScroll: true, schritte: `${LAUF}
      const { zeigeBrief } = await import(new URL('js/brief-ui.js', location.href).href);
      __G.run.day = 3; zeigeBrief(() => {}, () => 0.05); await __s(500);` },
  { name: 'brief-frage', profil: PROFIL, ohneScroll: true, frei: ['.brief-text', '.brief-fragen'], schritte: `${LAUF}
      const { zeigeBrief } = await import(new URL('js/brief-ui.js', location.href).href);
      __G.run.day = 3; zeigeBrief(() => {}, () => 0.05); await __s(500);
      await __klick('#brief-layer .btn[data-oeffnen]', 500);` },
  { name: 'brief-falsch', profil: PROFIL, ohneScroll: true, frei: ['.brief-text', '.brief-fragen'], schritte: `${LAUF}
      const { zeigeBrief } = await import(new URL('js/brief-ui.js', location.href).href);
      __G.run.day = 3; zeigeBrief(() => {}, () => 0.05); await __s(500);
      await __klick('#brief-layer .btn[data-oeffnen]', 500);
      const brief = __G.BOTSCHAFTEN.find((b) => b.id === __G.run.brief.id);
      const falsch = [...document.querySelectorAll('#brief-layer [data-a]')].find((b) => b.textContent !== brief.fragen[0].richtig);
      falsch.click(); await __s(500);` },
  // Briefe für 7/8 und Oberstufe: jeder passt ohne Scrollen auf den Bildschirm, auch mit Antwort und Beleg
  ...JSON.parse(readFileSync(new URL('../botschaften-oben.json', import.meta.url))).briefe.map((b) => ({ name: 'brief-' + b.id, profil: { ...PROFIL, klassenstufe: b.klasse }, ohneScroll: true, frei: ['.brief-text', '.brief-fragen'], schritte: `${LAUF}
      const { zeigeBrief } = await import(new URL('js/brief-ui.js', location.href).href), B = __G.BOTSCHAFTEN.find((x) => x.id === '${b.id}');
      __G.run.brief = { tag: __G.run.day, id: B.id }; zeigeBrief(() => {}); await __s(300); await __klick('#brief-layer .btn[data-oeffnen]', 300);
      const eng = (wo) => { for (const e of document.querySelectorAll('.brief-text, .brief-fragen')) if (e.scrollHeight > e.clientHeight + 2) throw new Error(wo + ' zu lang: ' + e.className + ' ' + e.scrollHeight + '/' + e.clientHeight); };
      const tippe = (t) => [...document.querySelectorAll('#brief-layer [data-a]')].find((x) => x.textContent === t).click();
      eng('Frage 1'); tippe(B.fragen[0].richtig); await __s(150); eng('Beleg 1');
      const s = [...document.querySelectorAll('[data-satz]')].find((x) => B.fragen[0].textstelle.includes(x.textContent)); s.click(); await __s(150); eng('Antwort 1'); if (!document.querySelector('.af-rueck.richtig')) throw new Error('Beleg nicht angenommen');
      await __klick('#brief-layer [data-weiter]', 150); eng('Frage 2'); tippe(B.fragen[1].antworten.find((x) => x !== B.fragen[1].richtig)); await __s(300); eng('Falsch 2');` })),
  // Satzschmiede der höheren Klassen: Karten passen auf den Bildschirm, Fehler, Spruchrolle, Umstellprobe
  ...[[7, 2], [7, 3], [11, 3]].flatMap(([k, stufe]) => ['karten', 'fehler', 'fertig', 'umgestellt'].slice(0, stufe === 2 ? 3 : 4).map((was) => ({ name: `satz-oben-${k}-${stufe}-${was}`, profil: { ...PROFIL_SATZ, klasse: undefined, klassenstufe: k, lernstand: { satzglieder: { stufe, sicher: 0 } } }, ohneScroll: true, frei: ['.satz-card'], schritte: `${LAUF}
      const { zeigeSatzschmiede } = await import(new URL('js/satzschmiede-ui.js', location.href).href), { pruefeSatz, erfuellt } = await import(new URL('js/satzschmiede.js', location.href).href);
      __G.run.day = 3; __G.run.gold = 10; __G.run.bestellungen = __G.SATZSCHMIEDE.bestellungenOben.filter((b) => b.klasse === ${k} && b.id !== '${was === 'umgestellt' ? (k === 7 ? 'gefuege-umstellen' : 'gefuege-meister') : k === 7 ? (stufe === 2 ? 'absicht' : 'gefuege-lang') : 'zwei-nebensaetze'}').map((b) => b.id);
      zeigeSatzschmiede(() => {}); await __s(300); await __klick('#satz-layer [data-rein]', 400);
      const passt = () => { const c = document.querySelector('.satz-card'); if (c.scrollHeight > c.clientHeight + 2) throw new Error('zu hoch: ' + c.scrollHeight + '/' + c.clientHeight); if (c.getBoundingClientRect().bottom > innerHeight) throw new Error('ragt hinaus'); }; passt();
      const daten = __G.SATZSCHMIEDE, ws = __G.WORTSCHATZ, B = daten.bestellungenOben.find((b) => b.id === __G.run.bestellungen.at(-1)), texte = (g) => [...document.querySelectorAll('.satz-pool .satz-karte.g-' + g)].map((e) => e.textContent);
      const tippe = async (t, g, wo = '.satz-pool') => { const e = [...document.querySelectorAll(wo + ' .satz-karte.g-' + g)].find((x) => x.textContent === t), r = e.getBoundingClientRect(), o = { bubbles: true, clientX: r.left + 5, clientY: r.top + 5 }; e.dispatchEvent(new PointerEvent('pointerdown', o)); window.dispatchEvent(new PointerEvent('pointerup', o)); await __s(40); };
      const { karten } = await import(new URL('js/satzschmiede.js', location.href).href), alle = karten({ daten, ws, figur: { kurz: 'Eadrun' }, verben: Object.keys(daten.verben), stufe: ${stufe}, weitere: true, klasse: ${k} });
      const K = (g) => texte(g).flatMap((t) => alle.filter((x) => x.glied === g && x.text === t).slice(0, 1)), s = K('subjekt').find((x) => x.text === 'Eadrun');
      const ns = K('konj').filter((x) => x.text !== 'sodass').flatMap((a) => K('neben').map((b) => [a, b])), art = B.bedingung.mindestens ? K('art') : [null]; let loes = null;
      for (const p of K('praedikat')) for (const o of K('objekt')) for (const a of art) for (const n of ns) for (const m of B.bedingung.zwei ? ns : [[]]) { if (loes) break; const l = m.length ? [...n, p, s, o, ...m] : [s, p, o, ...(a ? [a] : []), ...n]; if (new Set(l).size < l.length) continue; const r = pruefeSatz(l, { daten, ws }); if (r.gueltig && erfuellt(B, r, l, true)) loes = l; }
      if (!loes) throw new Error('unlösbar: ' + B.id);
      const was = '${was}';
      if (was === 'fehler') { const i = loes.findIndex((x) => x.glied === 'neben'), f = K('neben').find((x) => x.falsch); loes[i] = f; }
      for (const x of loes) await tippe(x.text, x.glied); passt();
      if (was !== 'karten') { await __klick('[data-schmieden]', 300); passt(); if (!!document.querySelector('.satz-ergebnis') !== (was !== 'fehler')) throw new Error('Prüfung: ' + document.querySelector('.satz-meldung').textContent); }
      if (was === 'umgestellt') { await __klick('[data-umstellen]', 200); passt(); const n = loes.at(-1); for (let i = 0; i < 2; i++) await tippe(n.text, 'neben', '.satz-leiste');
        // Nebensatz und Prädikat stehen vorn, jetzt das Subjekt hinter das Prädikat
        for (let i = 0; i < 4 && document.querySelector('.satz-leiste .satz-karte').className.includes('g-konj') === false; i++) await tippe(n.text, 'neben', '.satz-leiste');
        if (![...document.querySelectorAll('.satz-leiste .satz-karte')][2].className.includes('g-praedikat')) await tippe(loes[1].text, 'praedikat', '.satz-leiste');
        await __klick('[data-pruefen]', 300); passt(); if (!/bestanden/.test(document.querySelector('.satz-meldung').textContent)) throw new Error(document.querySelector('.satz-meldung').textContent); }` }))),
  { name: 'satz-tuer', profil: PROFIL, ohneScroll: true, schritte: `${LAUF}${SATZ}` },
  { name: 'satz-stufe1', profil: PROFIL, ohneScroll: true, schritte: `${LAUF}${SATZ}
      await __klick('#satz-layer [data-rein]', 400); await satzKarte('Eadrun'); await satzKarte('schlägt');` },
  { name: 'satz-stufe3', profil: PROFIL_SATZ, ohneScroll: true, schritte: `${LAUF}${SATZ}
      await __klick('#satz-layer [data-rein]', 400); for (const t of ['Eadrun', 'schlägt', 'den Ork']) await satzKarte(t);` },
  { name: 'satz-fehler', profil: PROFIL_SATZ, ohneScroll: true, schritte: `${LAUF}${SATZ}
      await __klick('#satz-layer [data-rein]', 400); for (const t of ['Eadrun', 'schlägt', 'der Ork']) await satzKarte(t);
      await __klick('#satz-layer [data-schmieden]', 400);` },
  { name: 'satz-ergebnis', profil: PROFIL_SATZ, ohneScroll: true, schritte: `${LAUF}${SATZ}
      await __klick('#satz-layer [data-rein]', 400); for (const t of ['Eadrun', 'schlägt', 'den Ork', 'sofort']) await satzKarte(t);
      await __klick('#satz-layer [data-schmieden]', 400);` },
  { name: 'buch-sprueche', profil: PROFIL_SATZ, ohneScroll: true, schritte: `await __klick('#btn-known'); await __klick('#btn-buch', 500); await __klick('.buch-tab[data-seite="sprueche"]', 300);` },
  { name: 'woche-start', profil: PROFIL, ohneScroll: true, schritte: `await __klick('#btn-known'); await __klick('#btn-woche', 500);` },
  { name: 'woche-lauf', profil: PROFIL, ohneScroll: true, schritte: `await __klick('#btn-known'); await __klick('#btn-woche', 500); await __klick('#woche-layer [data-los]', 900);
      for (let i = 0; i < 4; i++) { const b = [...document.querySelectorAll('#modal:not([hidden]) button, .enc-choice')].find((x) => x.offsetParent); if (!b) break; b.click(); await __s(500); }
      document.title = JSON.stringify({ woche: __G.run.woche?.woche, held: __G.run.hero, begleiter: __G.run.begleiter });` },
  { name: 'woche-ergebnis', profil: PROFIL, ohneScroll: true, schritte: `await __klick('#btn-known');
      const { zeigeWochenErgebnis } = await import(new URL('js/wochenrune-ui.js', location.href).href);
      zeigeWochenErgebnis({ wins: 7, hearts: 2, day: 10, prog: { erster: 23 }, woche: { jahr: 2026, woche: 44, seed: 1 } }, () => {}); await __s(500);` },
  { name: 'woche-pruefen', profil: PROFIL, ohneScroll: true, schritte: `await __klick('#btn-known');
      const { zeigeSiegelPruefung } = await import(new URL('js/wochenrune-ui.js', location.href).href);
      const { ergebnisSiegel } = await import(new URL('js/wochenrune.js', location.href).href);
      zeigeSiegelPruefung(); await __s(300);
      const werte = [['AB', ergebnisSiegel(44, 1135)], ['MK', ergebnisSiegel(44, 1420)], ['LT', 'K7QZ']];
      const kuerzel = [...document.querySelectorAll('.woche-kuerzel')], siegel = [...document.querySelectorAll('.woche-siegel-ein')];
      werte.forEach(([k, s], i) => { kuerzel[i].value = k; kuerzel[i].dispatchEvent(new Event('change')); });
      for (const [i, [, s]] of werte.entries()) { const e = [...document.querySelectorAll('.woche-siegel-ein')].find((x) => +x.dataset.i === i); e.value = s; e.dispatchEvent(new Event('change')); }
      await __s(300);` },
  { name: 'kampf', profil: PROFIL, ohneScroll: true, frei: ['#btn-start-battle', '#armor-word', '#fighter-player .f-figur', '#fighter-enemy .f-figur', '#fighter-player .f-rucksack', '#fighter-enemy .f-rucksack', '#fighter-player .f-band', '#fighter-enemy .f-band', '#battle .vs'], schritte: `${KAMPF(true)} await __s(300);` },
  { name: 'kampf-gross', profil: PROFIL, ohneScroll: true, frei: ['#btn-start-battle', '#armor-word', '#fighter-player .f-figur', '#fighter-enemy .f-figur', '#fighter-player .f-rucksack', '#fighter-enemy .f-rucksack', '#fighter-player .f-band', '#fighter-enemy .f-band', '#battle .vs'], schritte: `${LAUF}
      // größter Rucksack: 5×4 und beide Taschen
      const L = await import(new URL('js/logic.js', location.href).href);
      while (L.growBag(__G.run)) {}
      for (const t of ['gartentasche', 'satteltasche']) L.attachTasche(__G.run, __G.DEFS[t]);
      __G.run.items = [
        { uid: 960, id: 'feuer+schwert', area: 'bag', x: 0, y: 0, rot: 0, stern: 2 }, { uid: 961, id: 'schild', area: 'bag', x: 1, y: 0, rot: 0 },
        { uid: 962, id: 'apfel', area: 'bag', x: 5, y: 0, rot: 0 }, { uid: 963, id: 'heiltrank', area: 'bag', x: 4, y: 3, rot: 0 },
        { uid: 964, id: 'bogen', area: 'bag', x: 0, y: 2, rot: 1 }];
      await __klick('#btn-fight', 800);
      const ok = document.querySelector('#modal:not([hidden]) [data-ok]'); if (ok) { ok.click(); await __s(400); }` },
  { name: 'kampf-laeuft', profil: PROFIL, ohneScroll: true, frei: ['#btn-start-battle', '#armor-word', '#fighter-player .f-figur', '#fighter-enemy .f-figur', '#fighter-player .f-rucksack', '#fighter-enemy .f-rucksack', '#fighter-player .f-band', '#fighter-enemy .f-band', '#battle .vs'], schritte: `${KAMPF(true)} await __klick('#btn-start-battle', 2600);` },
  { name: 'pose-schutz', profil: PROFIL, ohneScroll: true, schritte: `${KAMPF(true)} const __p = await import(new URL('js/posen.js', location.href).href); __p.kampfPose('player', 4); __p.kampfPose('enemy', 4); __p.folgeAuf('player', 'tempo', 0.1); __p.folgeAuf('enemy', 'feuer', 0.1); await __s(900);` },
  { name: 'pose-kraft', profil: PROFIL, ohneScroll: true, schritte: `${KAMPF(true)} const __p = await import(new URL('js/posen.js', location.href).href); __p.kampfPose('player', 5); __p.kampfPose('enemy', 7); __p.folgeAuf('player', 'glueck', 0.1); __p.folgeAuf('enemy', 'eis', 0.1); await __s(900);` },
  { name: 'pose-gift', profil: PROFIL, ohneScroll: true, schritte: `${KAMPF(true)} const __p = await import(new URL('js/posen.js', location.href).href); __p.kampfPose('player', 6); __p.kampfPose('enemy', 5); __p.folgeAuf('enemy', 'gift', 0.1); await __s(1000);` },
  { name: 'begegnung-reaktion', profil: PROFIL, ohneScroll: false, schritte: `${LAUF}
      const { runEncounter } = await import(new URL('js/encounters.js', location.href).href);
      __G.run.begegnung = { tag: __G.run.day, ids: ['zwerg', 'eule', 'haendler'] };
      runEncounter(() => {}, () => {}); await __s(400); await __klick('[data-id="haendler"]', 300); await __klick('#modal [data-go]', 600);
      for (let i = 0; i < 4; i++) { const f = document.querySelector('.af-fenster'); if (f.dataset.lage !== 'offen') break; const b = [...f.querySelectorAll('.af-inhalt button')]; b[i].click(); await __s(300); }
      if (!document.querySelector('.enc-pose.klein')) throw new Error('Pose fehlt');` },
  { name: 'sieg', profil: PROFIL, ohneScroll: true, schritte: `${KAMPF(true)} await __klick('#btn-start-battle', 200); await __klick('#btn-skip', 3200);` },
  { name: 'niederlage', profil: PROFIL, ohneScroll: true, schritte: `${KAMPF(false)} await __klick('#btn-start-battle', 200); await __klick('#btn-skip', 3200);` },
  { name: 'buch', profil: PROFIL, ohneScroll: false, schritte: `await __klick('#btn-known'); await __klick('#btn-buch', 500);` },
  { name: 'heldencode', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} await __klick('#btn-menu', 400); await __klick('#modal [data-act="code"]', 500);` },
  { name: 'code-eingabe', profil: PROFIL, ohneScroll: true, schritte: `await __klick('#btn-known'); await __klick('#btn-code-ein', 400);
      const i = document.querySelector('#code-layer .code-input'); i.value = 'k7q-m2x'; i.dispatchEvent(new Event('input')); await __klick('#code-layer [data-lesen]', 300);` },
  { name: 'lehrkraft', profil: PROFIL, ohneScroll: false, schritte: `await __klick('#btn-known'); await __klick('#btn-lehrkraft', 400);
      document.querySelector('#lk-layer .code-input').value = 'EULE-2026'; await __klick('#lk-layer [data-ok]', 500);` },
  { name: 'begegnung', profil: PROFIL, ohneScroll: false, schritte: `${LAUF}
      const { runEncounter } = await import(new URL('js/encounters.js', location.href).href);
      __G.run.begegnung = { tag: __G.run.day, ids: ['eule', 'zwerg', 'haendler'] };
      runEncounter(() => {}, () => {}); await __s(600);` },
  { name: 'begegnung-fenster', profil: PROFIL, ohneScroll: false, schritte: `${LAUF}
      const { runEncounter } = await import(new URL('js/encounters.js', location.href).href);
      __G.run.begegnung = { tag: __G.run.day, ids: ['hirtin', 'zwerg', 'haendler'] };
      runEncounter(() => {}, () => {}); await __s(500); await __klick('[data-id="hirtin"]', 500);` },
  { name: 'begegnung-aufgabe', profil: PROFIL, ohneScroll: false, schritte: `${LAUF}
      const { runEncounter } = await import(new URL('js/encounters.js', location.href).href);
      __G.run.begegnung = { tag: __G.run.day, ids: ['zwerg', 'eule', 'haendler'] };
      runEncounter(() => {}, () => {}); await __s(500); await __klick('[data-id="zwerg"]', 500); await __klick('#modal [data-go]', 800);` },
  // Die vier Fälle: Fundbüro und die Aufgaben je Stufe
  { name: 'fundbuero', profil: PROFIL, ohneScroll: false, schritte: `${LAUF}
      const { runEncounter } = await import(new URL('js/encounters.js', location.href).href);
      __G.run.begegnung = { tag: __G.run.day, ids: ['fundbuero', 'zwerg', 'haendler'] };
      runEncounter(() => {}, () => {}); await __s(500); await __klick('[data-id="fundbuero"]', 500);` },
  { name: 'fundbuero-aufgabe', profil: PROFIL, ohneScroll: false, schritte: `${LAUF}
      const { runEncounter } = await import(new URL('js/encounters.js', location.href).href);
      __G.run.begegnung = { tag: __G.run.day, ids: ['fundbuero', 'zwerg', 'haendler'] };
      runEncounter(() => {}, () => {}); await __s(500); await __klick('[data-id="fundbuero"]', 500); await __klick('#modal [data-go]', 800);` },
  { name: 'fall-frage', profil: PROFIL, ohneScroll: false, schritte: `${LAUF}
      __G.PROFIL.lernstand = { ...(__G.PROFIL.lernstand || {}), faelle: { stufe: 1, sicher: 0 } };
      const { frageImSpiel } = await import(new URL('js/aufgaben/spiel.js', location.href).href);
      frageImSpiel({ kandidaten: ['faelle'], format: 'auswahl', nein: 'Aufgeben' }); await __s(700);` },
  { name: 'fall-antippen', profil: PROFIL, ohneScroll: false, schritte: `${LAUF}
      __G.PROFIL.lernstand = { ...(__G.PROFIL.lernstand || {}), faelle: { stufe: 2, sicher: 0 } };
      const { frageImSpiel } = await import(new URL('js/aufgaben/spiel.js', location.href).href);
      frageImSpiel({ kandidaten: ['faelle'], format: 'ordnen', nein: 'Aufgeben' }); await __s(700);` },
  { name: 'fall-luecke', profil: PROFIL, ohneScroll: false, schritte: `${LAUF}
      __G.PROFIL.lernstand = { ...(__G.PROFIL.lernstand || {}), faelle: { stufe: 3, sicher: 0 } };
      const { frageImSpiel } = await import(new URL('js/aufgaben/spiel.js', location.href).href);
      frageImSpiel({ kandidaten: ['faelle'], format: 'luecke', nein: 'Aufgeben' }); await __s(700);` },
  { name: 'fall-fehler', profil: PROFIL, ohneScroll: false, schritte: `${LAUF}
      __G.PROFIL.lernstand = { ...(__G.PROFIL.lernstand || {}), faelle: { stufe: 3, sicher: 0 } };
      const { frageImSpiel } = await import(new URL('js/aufgaben/spiel.js', location.href).href);
      frageImSpiel({ kandidaten: ['faelle'], format: 'fehler', nein: 'Aufgeben' }); await __s(700);` },
  { name: 'sieg-anfuehrer', profil: PROFIL, ohneScroll: true, schritte: `${LAUF}
      __G.run.day = 5;
      __G.run.items = [0, 1, 2].map((k) => ({ uid: 950 + k, id: 'feuer+schwert', area: 'bag', x: k, y: 0, rot: 0, stern: 4 }));
      await __klick('#btn-fight', 800);
      const ok = document.querySelector('#modal:not([hidden]) [data-ok]'); if (ok) { ok.click(); await __s(400); }
      await __klick('#btn-start-battle', 200); await __klick('#btn-skip', 3200);` },
  { name: 'aufgabe', profil: PROFIL, ohneScroll: false, schritte: `${LAUF}
      const { frageImSpiel } = await import(new URL('js/aufgaben/spiel.js', location.href).href);
      frageImSpiel({ format: 'sortieren', nein: 'Aufgeben' }); await __s(700);` },
  // Nach einem Fehler beim Sortieren: Die neue Aufgabe muss wieder Karten zum Einsortieren zeigen (früher hing sie)
  { name: 'sortieren-nach-fehler', profil: PROFIL, ohneScroll: false, schritte: `${LAUF}
      const { frageImSpiel } = await import(new URL('js/aufgaben/spiel.js', location.href).href);
      frageImSpiel({ kandidaten: ['artikel'], format: 'sortieren', nein: 'Aufgeben' }); await __s(700);
      const kiste = () => document.querySelector('#aufgabe .af-kiste');
      for (let k = 0; k < 8; k++) { const karte = document.querySelector('#aufgabe .af-ablage .af-karte'); if (!karte) break; karte.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); window.dispatchEvent(new PointerEvent('pointerup')); await __s(80); kiste().click(); await __s(120); }
      await __s(700);` },
  { name: 'aufgabe-neben', profil: PROFIL, ohneScroll: true, frei: ['#aufgabe .af-fenster', '#grid-bag'], schritte: `${LAUF}
      const { frageImSpiel } = await import(new URL('js/aufgaben/spiel.js', location.href).href);
      const items = [...document.querySelectorAll('#grid-bag .item')];
      frageImSpiel({ art: 'nomen', anker: items[0], beteiligt: items.slice(0, 2), nein: 'Nicht verbinden' }); await __s(700);` },
  { name: 'aufgabe-satz', profil: PROFIL, ohneScroll: true, frei: ['#aufgabe .af-fenster', '#grid-bag'], schritte: `${LAUF}
      const { frageImSpiel } = await import(new URL('js/aufgaben/spiel.js', location.href).href);
      const items = [...document.querySelectorAll('#grid-bag .item')];
      frageImSpiel({ art: 'verb', format: 'luecke', anker: items[0], beteiligt: items.slice(0, 2), nein: 'Nicht verbinden' }); await __s(700);` },
  // Satzglieder Klasse 5 (abgeglichen mit der Unterrichtsreihe): zweiteiliges Prädikat, Objekte, Adverbiale
  { name: 'satzglieder-praedikat', profil: PROFIL, ohneScroll: true, frei: ['#aufgabe .af-fenster'], schritte: `${LAUF}
      const { frageImSpiel } = await import(new URL('js/aufgaben/spiel.js', location.href).href);
      let __k = 0; do { document.querySelector('#aufgabe')?.remove?.(); frageImSpiel({ kandidaten: ['satzglieder'], stufe: 1, format: 'fehler' }); await __s(500); } while (document.querySelectorAll('.af-tippwort').length < 4 && ++__k < 30);` },
  { name: 'satzglieder-objekt', profil: PROFIL, ohneScroll: true, frei: ['#aufgabe .af-fenster'], schritte: `${LAUF}
      const { frageImSpiel } = await import(new URL('js/aufgaben/spiel.js', location.href).href);
      let __k = 0; do { document.querySelector('#aufgabe')?.remove?.(); frageImSpiel({ kandidaten: ['satzglieder'], stufe: 2, format: 'auswahl' }); await __s(500); } while (false && ++__k < 30);` },
  { name: 'satzglieder-adverbiale', profil: PROFIL, ohneScroll: true, frei: ['#aufgabe .af-fenster'], schritte: `${LAUF}
      const { frageImSpiel } = await import(new URL('js/aufgaben/spiel.js', location.href).href);
      let __k = 0; do { document.querySelector('#aufgabe')?.remove?.(); frageImSpiel({ kandidaten: ['satzglieder'], stufe: 3, format: 'ordnen' }); await __s(500); } while (false && ++__k < 30);` },
  // Buchstaben-Lücken: eingetippte Buchstaben auf der Schriftlinie
  { name: 'buchstaben-linie', profil: PROFIL, ohneScroll: true, frei: ['#aufgabe .af-fenster'], schritte: `${LAUF}
      const { frageImSpiel } = await import(new URL('js/aufgaben/spiel.js', location.href).href);
      frageImSpiel({ kandidaten: ['steigerung'], format: 'buchstaben' }); await __s(600);
      const __t = [...document.querySelectorAll('.af-tastatur button')]; __t[0]?.click(); await __s(200); if (document.querySelectorAll('.af-luecke').length > 2) { __t[1]?.click(); await __s(200); }` },
  // Erster Skin: wo man ihn anzieht
  { name: 'skin-erklaerung-1', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const { zeigeSkinErklaerung } = await import(new URL('js/beutel-erklaerung.js', location.href).href); const { SKIN } = await import(new URL('js/skins.js', location.href).href); zeigeSkinErklaerung(SKIN['eadrun-sonnenross'], 'assets/' + __G.BILDER.figuren['eadrun-sonnenross']); await __s(300);
      for (let k = 1; k < 1; k++) { document.querySelector('[data-be="weiter"]').click(); await __s(200); } await __s(1600);` },
  { name: 'skin-erklaerung-2', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const { zeigeSkinErklaerung } = await import(new URL('js/beutel-erklaerung.js', location.href).href); const { SKIN } = await import(new URL('js/skins.js', location.href).href); zeigeSkinErklaerung(SKIN['eadrun-sonnenross'], 'assets/' + __G.BILDER.figuren['eadrun-sonnenross']); await __s(300);
      for (let k = 1; k < 2; k++) { document.querySelector('[data-be="weiter"]').click(); await __s(200); } await __s(1600);` },
  { name: 'skin-erklaerung-3', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const { zeigeSkinErklaerung } = await import(new URL('js/beutel-erklaerung.js', location.href).href); const { SKIN } = await import(new URL('js/skins.js', location.href).href); zeigeSkinErklaerung(SKIN['eadrun-sonnenross'], 'assets/' + __G.BILDER.figuren['eadrun-sonnenross']); await __s(300);
      for (let k = 1; k < 3; k++) { document.querySelector('[data-be="weiter"]').click(); await __s(200); } await __s(1600);` },
  // Fenwick erklärt den Runenbeutel (js/beutel-erklaerung.js): vier Bilder
  { name: 'beutel-erklaerung-1', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const { zeigeBeutelErklaerung } = await import(new URL('js/beutel-erklaerung.js', location.href).href); zeigeBeutelErklaerung(); await __s(300);
      for (let k = 1; k < 1; k++) { document.querySelector('[data-be="weiter"]').click(); await __s(200); } await __s(3800);` },
  { name: 'beutel-erklaerung-2', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const { zeigeBeutelErklaerung } = await import(new URL('js/beutel-erklaerung.js', location.href).href); zeigeBeutelErklaerung(); await __s(300);
      for (let k = 1; k < 2; k++) { document.querySelector('[data-be="weiter"]').click(); await __s(200); } await __s(3800);` },
  { name: 'beutel-erklaerung-3', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const { zeigeBeutelErklaerung } = await import(new URL('js/beutel-erklaerung.js', location.href).href); zeigeBeutelErklaerung(); await __s(300);
      for (let k = 1; k < 3; k++) { document.querySelector('[data-be="weiter"]').click(); await __s(200); } await __s(3800);` },
  { name: 'beutel-erklaerung-4', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} const { zeigeBeutelErklaerung } = await import(new URL('js/beutel-erklaerung.js', location.href).href); zeigeBeutelErklaerung(); await __s(300);
      for (let k = 1; k < 4; k++) { document.querySelector('[data-be="weiter"]').click(); await __s(200); } await __s(3800);` },
  { name: 'beutel-erklaerung-auto', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.beutel = { an: 1, offen: 0 }; delete __G.PROFIL.beutelErklaert; window.dispatchEvent(new Event('resize')); document.getElementById('stat-gold')?.click?.(); await __s(300);
      const __ui = await import(new URL('js/runenbeutel-ui.js', location.href).href); __ui.beutelLeiste(document.getElementById('stat-beutel'), () => {}); await __s(2500);
      if (!document.querySelector('.be-karte')) throw new Error('keine Erklärung bei der ersten Rune');` },
  { name: 'aufgabe-gross-neben', profil: PROFIL, ohneScroll: true, frei: ['#aufgabe .af-fenster', '#grid-bag'], schritte: `${LAUF}
      const { frageImSpiel } = await import(new URL('js/aufgaben/spiel.js', location.href).href);
      const items = [...document.querySelectorAll('#grid-bag .item')];
      frageImSpiel({ kandidaten: ['artikel'], format: 'sortieren', anker: items[0], nein: 'Nicht verbinden' }); await __s(700);` },
  // Klassenstufen: die Wahl beim ersten Start, der Knopf im Startmenü und alle Aufgaben für Klasse 7 und 8 neben dem Rucksack
  { name: 'klassenwahl', profil: null, ohneScroll: true, schritte: `__G.ohneUebergang = false; await __klick('#btn-known', 600); if (document.querySelectorAll('[data-klasse]').length !== 3) throw new Error('Klassenwahl fehlt');` },
  { name: 'klassenwahl-aendern', profil: PROFIL, ohneScroll: true, schritte: `await __klick('#btn-known', 400); await __klick('#btn-klasse', 400); await __klick('[data-klasse="7"]', 400); if (__G.PROFIL.klassenstufe !== 7 || !document.querySelector('#btn-klasse').textContent.includes('7')) throw new Error('nicht geändert');` },
  { name: 'lehrkraft-klasse7', profil: { ...PROFIL, klassenstufe: 7 }, ohneScroll: true, schritte: `await __klick('#btn-known'); await __klick('#btn-lehrkraft', 300); document.querySelector('.code-input').value = __G.LEHRKRAFT.code; await __klick('[data-ok]', 400); if (!document.querySelector('[data-thema="passiv"]') || document.querySelector('[data-thema="mehrzahl"]')) throw new Error('falsche Themen');` },
  { name: 'buch-klasse7', profil: { ...PROFIL, klassenstufe: 7, regeln: ['passiv-bilden', 'dass-ersatz', 'attr-arten'] }, ohneScroll: true, schritte: `await __klick('#btn-known'); await __klick('#btn-buch', 300); await __klick('[data-seite="regeln"]', 400);` },
  ...[['passiv', 1, 'auswahl'], ['passiv', 1, 'sortieren'], ['passiv', 2, 'luecke'], ['passiv', 2, 'auswahl'], ['passiv', 3, 'auswahl'], ['passiv', 3, 'luecke'], ['zeiten', 1, 'auswahl'], ['zeiten', 1, 'sortieren'], ['zeiten', 2, 'luecke'], ['zeiten', 2, 'paare'], ['zeiten', 3, 'auswahl'], ['zeiten', 3, 'paare'], ['zeiten', 3, 'luecke'], ['konjunktiv', 1, 'luecke'], ['konjunktiv', 1, 'sortieren'], ['konjunktiv', 1, 'auswahl'], ['konjunktiv', 2, 'auswahl'], ['konjunktiv', 2, 'paare'], ['konjunktiv', 2, 'sortieren'], ['konjunktiv', 3, 'luecke'], ['konjunktiv', 3, 'auswahl'], ['dass', 1, 'luecke'], ['dass', 1, 'fehler'], ['dass', 2, 'luecke'], ['dass', 2, 'fehler'], ['dass', 3, 'luecke'], ['dass', 3, 'fehler'], ['nebensatz', 1, 'sortieren'], ['nebensatz', 1, 'auswahl'], ['nebensatz', 2, 'luecke'], ['nebensatz', 3, 'auswahl'], ['nebensatz', 3, 'luecke'], ['adverbiale', 1, 'auswahl'], ['adverbiale', 1, 'sortieren'], ['adverbiale', 2, 'auswahl'], ['adverbiale', 2, 'sortieren'], ['adverbiale', 3, 'ordnen'], ['attribute', 1, 'ordnen'], ['attribute', 1, 'sortieren'], ['attribute', 2, 'auswahl'], ['attribute', 2, 'sortieren'], ['attribute', 3, 'auswahl'], ['attribute', 3, 'luecke'], ['adverbiale', 3, 'auswahl'], ['grossfaelle', 1, 'luecke'], ['grossfaelle', 3, 'fehler'], ['getrennt', 1, 'sortieren'], ['getrennt', 2, 'sortieren'], ['getrennt', 3, 'luecke'], ['schwierig', 2, 'fehler'], ['schwierig', 3, 'luecke']]
    .map(([thema, stufe, format]) => ({ name: `k7-${thema}-${stufe}-${format}`, profil: { ...PROFIL, klassenstufe: 7, lernstand: { [thema]: { stufe, sicher: 0 } }, klasse: { themen: { [thema]: stufe } } }, ohneScroll: true, frei: ['#aufgabe .af-fenster', '#grid-bag'], schritte: `${LAUF}
      const { frageImSpiel } = await import(new URL('js/aufgaben/spiel.js', location.href).href);
      const items = [...document.querySelectorAll('#grid-bag .item')];
      frageImSpiel({ kandidaten: ['${thema}'], format: '${format}', bereich: [${stufe}, ${stufe}], anker: items[0], beteiligt: items.slice(0, 2), nein: 'Nicht verbinden' }); await __s(700);` })),
  ...[['dass', 2, 'luecke'], ['dass', 2, 'fehler'], ['dass', 2, 'auswahl'], ['dass', 3, 'luecke'], ['dass', 3, 'fehler'], ['dass', 3, 'auswahl'], ['stilmittel', 1, 'auswahl'], ['stilmittel', 1, 'paare'], ['stilmittel', 1, 'sortieren'], ['stilmittel', 2, 'auswahl'], ['stilmittel', 2, 'paare'], ['stilmittel', 3, 'auswahl'], ['stilmittel', 3, 'paare'], ['satzgefuege', 1, 'auswahl'], ['satzgefuege', 1, 'sortieren'], ['satzgefuege', 2, 'auswahl'], ['satzgefuege', 3, 'auswahl'], ['nominalstil', 1, 'paare'], ['nominalstil', 1, 'sortieren'], ['nominalstil', 2, 'auswahl'], ['nominalstil', 2, 'luecke'], ['nominalstil', 3, 'auswahl'], ['nominalstil', 3, 'luecke'], ['indirekt', 1, 'luecke'], ['indirekt', 2, 'luecke'], ['indirekt', 2, 'sortieren'], ['indirekt', 3, 'auswahl'], ['komma', 1, 'luecke'], ['komma', 2, 'luecke'], ['komma', 3, 'auswahl'], ['fremdwort', 1, 'auswahl'], ['fremdwort', 1, 'paare'], ['fremdwort', 2, 'auswahl'], ['fremdwort', 2, 'paare'], ['fremdwort', 3, 'auswahl'], ['fremdwort', 3, 'paare'], ['stil', 1, 'luecke'], ['stil', 1, 'fehler'], ['stil', 2, 'luecke'], ['stil', 2, 'fehler'], ['stil', 3, 'luecke'], ['stil', 3, 'fehler']]
    .map(([thema, stufe, format]) => ({ name: `k11-${thema}-${stufe}-${format}`, profil: { ...PROFIL, klassenstufe: 11, lernstand: { [thema]: { stufe, sicher: 0 } }, klasse: { themen: { [thema]: stufe } } }, ohneScroll: true, frei: ['#aufgabe .af-fenster', '#grid-bag'], schritte: `${LAUF}
      const { frageImSpiel } = await import(new URL('js/aufgaben/spiel.js', location.href).href);
      const items = [...document.querySelectorAll('#grid-bag .item')];
      frageImSpiel({ kandidaten: ['${thema}'], format: '${format}', bereich: [${stufe}, ${stufe}], anker: items[0], beteiligt: items.slice(0, 2), nein: 'Nicht verbinden' }); await __s(700);` })),
  { name: 'lehrkraft-oberstufe', profil: { ...PROFIL, klassenstufe: 11 }, ohneScroll: true, schritte: `await __klick('#btn-known'); await __klick('#btn-lehrkraft', 300); document.querySelector('.code-input').value = __G.LEHRKRAFT.code; await __klick('[data-ok]', 400); if (!document.querySelector('[data-thema="stilmittel"]') || document.querySelector('[data-thema="passiv"]')) throw new Error('falsche Themen');` },
  { name: 'buch-oberstufe', profil: { ...PROFIL, klassenstufe: 11, regeln: ['mittel-bild', 'gefuege-sinn', 'komma-paare', 'nominal-umformen'] }, ohneScroll: true, schritte: `await __klick('#btn-known'); await __klick('#btn-buch', 300); await __klick('[data-seite="regeln"]', 400);` },
  { name: 'aufgabe-luecke', profil: PROFIL, ohneScroll: false, schritte: `${LAUF}
      const { frageImSpiel } = await import(new URL('js/aufgaben/spiel.js', location.href).href);
      frageImSpiel({ format: 'luecke', nein: 'Aufgeben' }); await __s(700);` },
  // Die volle Tastatur muss ganz ins Fenster passen (früher fehlten auf dem iPad Q, A, Ü und Ä)
  { name: 'tastatur', profil: PROFIL, ohneScroll: true, schritte: `${LAUF}
      const { stelleAufgabe } = await import(new URL('js/aufgaben/host.js', location.href).href);
      const items = [...document.querySelectorAll('#grid-bag .item')];
      stelleAufgabe({ format: 'eintippen', stufe: 3, frage: 'Schreib den Superlativ von „scharf“ mit „am“:', loesung: 'am schärfsten', merke: 'Positiv scharf, Komparativ schärfer, Superlativ am schärfsten.' }, { anker: items[0], beteiligt: items.slice(0, 2), nein: 'Nicht verbinden', gold: () => 14, zahle: () => true });
      await __s(500); const tasten = [...document.querySelectorAll('#aufgabe .af-taste')];
      for (const t of 'schär') tasten.find((b) => b.textContent === t).click(); tasten.find((b) => /Fertig/.test(b.textContent)).click(); await __s(400);
      for (const b of document.querySelectorAll('#aufgabe .af-taste, #aufgabe [data-nein]')) { const r = b.getBoundingClientRect(), f = b.closest('.af-fenster').getBoundingClientRect();
        if (r.left < f.left + 4 || r.right > f.right - 4 || r.top < 0 || r.bottom > innerHeight || document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest('button') !== b) throw new Error('Taste nicht erreichbar: ' + b.textContent); }` },
  // Alle Aufgabenformate neben dem Rucksack: Kein Knopf ragt seitlich aus dem Fenster
  { name: 'formate-breite', profil: PROFIL, ohneScroll: true, schritte: `${LAUF}
      const { FORMATE } = await import(new URL('js/aufgaben/formate/index.js', location.href).href), { frageImSpiel } = await import(new URL('js/aufgaben/spiel.js', location.href).href);
      for (const st of Object.values(__G.PROFIL.lernstand || {})) st.stufe = 3;
      const schlecht = [], gesehen = new Set();
      for (const id of Object.keys(FORMATE)) for (let n = 0; n < 4; n++) {
        const items = [...document.querySelectorAll('#grid-bag .item')];
        Promise.resolve(frageImSpiel({ format: id, anker: items[0], beteiligt: items.slice(0, 2), nein: 'Nicht verbinden' })).catch(() => {}); await __s(80);
        const f = document.querySelector('#aufgabe .af-fenster'); if (!f) continue;
        gesehen.add(id); const r = f.getBoundingClientRect();
        for (const b of f.querySelectorAll('button, .af-karte, .af-wort, .af-text, .af-satz')) { const q = b.getBoundingClientRect(); if (q.left < r.left - 1 || q.right > r.right + 1) schlecht.push(id + ': ' + b.textContent.slice(0, 20)); }
        if (r.right > innerWidth + 1 || r.bottom > innerHeight + 1) schlecht.push(id + ': Fenster');
      }
      if (schlecht.length) throw new Error([...new Set(schlecht)].join(' | ')); if (gesehen.size < 4) throw new Error('nur ' + [...gesehen]);` },
  // Vollbild-Knopf in jeder Kopfleiste
  { name: 'vollbild-kampf', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} await __klick('#btn-fight', 900);
      for (const id of ['game', 'battle']) if (!document.querySelector('#' + id + ' .vollbild-knopf svg')) throw new Error('Vollbild fehlt: ' + id);
      for (const b of document.querySelectorAll('#battle .topbar > *')) if (b.getBoundingClientRect().right > innerWidth) throw new Error('Kopfleiste zu breit');` },
  // Minispiel anhalten, ins Hauptmenü, weiterspielen: derselbe Stand
  { name: 'tor-frage', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.day = 7; __G.run.queue = ['tor']; __G.run.tor = { tag: 7, fragen: [{ id: 'zeit-2', folge: [1, 0, 2] }, { id: 'satz-3', folge: [2, 1, 0] }, { id: 'grossklein-2', folge: [0, 2, 1] }], nr: 0, versuch: 0, geloest: [], lohn: 0 }; (await import(new URL('js/state.js', location.href).href)).save(); const a = async (i) => { document.querySelector('.rt-antwort[data-a="' + i + '"]').click(); await __s(60); }, w = async () => { document.querySelector('[data-weiter]').click(); await __s(60); }; window.__torStart = async () => { (await import(new URL('js/raetseltor.js', location.href).href)).zeigeRaetseltor(() => { window.__torFertig = true; }, { hauptmenue: () => {} }); await __s(500); }; await __torStart(); ` },
  { name: 'tor-indirekt-2', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.day = 7; __G.run.queue = ['tor']; __G.run.tor = { tag: 7, fragen: [{ id: 'indirekt-2', folge: [1, 0, 2] }, { id: 'satz-3', folge: [2, 1, 0] }, { id: 'grossklein-2', folge: [0, 2, 1] }], nr: 0, versuch: 0, geloest: [], lohn: 0 }; (await import(new URL('js/state.js', location.href).href)).save(); const a = async (i) => { document.querySelector('.rt-antwort[data-a="' + i + '"]').click(); await __s(60); }, w = async () => { document.querySelector('[data-weiter]').click(); await __s(60); }; window.__torStart = async () => { (await import(new URL('js/raetseltor.js', location.href).href)).zeigeRaetseltor(() => { window.__torFertig = true; }, { hauptmenue: () => {} }); await __s(500); }; await __torStart();  await __s(4500); document.querySelectorAll('#toasts > *, .toast').forEach((x) => x.remove());` },
  { name: 'tor-indirekt-1', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.day = 7; __G.run.queue = ['tor']; __G.run.tor = { tag: 7, fragen: [{ id: 'indirekt-1', folge: [1, 0, 2] }, { id: 'satz-3', folge: [2, 1, 0] }, { id: 'grossklein-2', folge: [0, 2, 1] }], nr: 0, versuch: 0, geloest: [], lohn: 0 }; (await import(new URL('js/state.js', location.href).href)).save(); const a = async (i) => { document.querySelector('.rt-antwort[data-a="' + i + '"]').click(); await __s(60); }, w = async () => { document.querySelector('[data-weiter]').click(); await __s(60); }; window.__torStart = async () => { (await import(new URL('js/raetseltor.js', location.href).href)).zeigeRaetseltor(() => { window.__torFertig = true; }, { hauptmenue: () => {} }); await __s(500); }; await __torStart();  await __s(4500); document.querySelectorAll('#toasts > *, .toast').forEach((x) => x.remove());` },
  { name: 'tor-nominalstil-2', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.day = 7; __G.run.queue = ['tor']; __G.run.tor = { tag: 7, fragen: [{ id: 'nominalstil-2', folge: [1, 0, 2] }, { id: 'satz-3', folge: [2, 1, 0] }, { id: 'grossklein-2', folge: [0, 2, 1] }], nr: 0, versuch: 0, geloest: [], lohn: 0 }; (await import(new URL('js/state.js', location.href).href)).save(); const a = async (i) => { document.querySelector('.rt-antwort[data-a="' + i + '"]').click(); await __s(60); }, w = async () => { document.querySelector('[data-weiter]').click(); await __s(60); }; window.__torStart = async () => { (await import(new URL('js/raetseltor.js', location.href).href)).zeigeRaetseltor(() => { window.__torFertig = true; }, { hauptmenue: () => {} }); await __s(500); }; await __torStart();  await __s(4500); document.querySelectorAll('#toasts > *, .toast').forEach((x) => x.remove());` },
  { name: 'tor-passiv-2', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.day = 7; __G.run.queue = ['tor']; __G.run.tor = { tag: 7, fragen: [{ id: 'passiv-2', folge: [1, 0, 2] }, { id: 'satz-3', folge: [2, 1, 0] }, { id: 'grossklein-2', folge: [0, 2, 1] }], nr: 0, versuch: 0, geloest: [], lohn: 0 }; (await import(new URL('js/state.js', location.href).href)).save(); const a = async (i) => { document.querySelector('.rt-antwort[data-a="' + i + '"]').click(); await __s(60); }, w = async () => { document.querySelector('[data-weiter]').click(); await __s(60); }; window.__torStart = async () => { (await import(new URL('js/raetseltor.js', location.href).href)).zeigeRaetseltor(() => { window.__torFertig = true; }, { hauptmenue: () => {} }); await __s(500); }; await __torStart();  await __s(4500); document.querySelectorAll('#toasts > *, .toast').forEach((x) => x.remove());` },
  { name: 'tor-nominalstil-1', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.day = 7; __G.run.queue = ['tor']; __G.run.tor = { tag: 7, fragen: [{ id: 'nominalstil-1', folge: [1, 0, 2] }, { id: 'satz-3', folge: [2, 1, 0] }, { id: 'grossklein-2', folge: [0, 2, 1] }], nr: 0, versuch: 0, geloest: [], lohn: 0 }; (await import(new URL('js/state.js', location.href).href)).save(); const a = async (i) => { document.querySelector('.rt-antwort[data-a="' + i + '"]').click(); await __s(60); }, w = async () => { document.querySelector('[data-weiter]').click(); await __s(60); }; window.__torStart = async () => { (await import(new URL('js/raetseltor.js', location.href).href)).zeigeRaetseltor(() => { window.__torFertig = true; }, { hauptmenue: () => {} }); await __s(500); }; await __torStart();  await __s(4500); document.querySelectorAll('#toasts > *, .toast').forEach((x) => x.remove());` },
  { name: 'tor-dass-4', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.day = 7; __G.run.queue = ['tor']; __G.run.tor = { tag: 7, fragen: [{ id: 'dass-4', folge: [1, 0, 2] }, { id: 'satz-3', folge: [2, 1, 0] }, { id: 'grossklein-2', folge: [0, 2, 1] }], nr: 0, versuch: 0, geloest: [], lohn: 0 }; (await import(new URL('js/state.js', location.href).href)).save(); const a = async (i) => { document.querySelector('.rt-antwort[data-a="' + i + '"]').click(); await __s(60); }, w = async () => { document.querySelector('[data-weiter]').click(); await __s(60); }; window.__torStart = async () => { (await import(new URL('js/raetseltor.js', location.href).href)).zeigeRaetseltor(() => { window.__torFertig = true; }, { hauptmenue: () => {} }); await __s(500); }; await __torStart();  await __s(4500); document.querySelectorAll('#toasts > *, .toast').forEach((x) => x.remove());` },
  { name: 'tor-indirekt-2-tipp', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.day = 7; __G.run.queue = ['tor']; __G.run.tor = { tag: 7, fragen: [{ id: 'indirekt-2', folge: [1, 0, 2] }, { id: 'satz-3', folge: [2, 1, 0] }, { id: 'grossklein-2', folge: [0, 2, 1] }], nr: 0, versuch: 0, geloest: [], lohn: 0 }; (await import(new URL('js/state.js', location.href).href)).save(); const a = async (i) => { document.querySelector('.rt-antwort[data-a="' + i + '"]').click(); await __s(60); }, w = async () => { document.querySelector('[data-weiter]').click(); await __s(60); }; window.__torStart = async () => { (await import(new URL('js/raetseltor.js', location.href).href)).zeigeRaetseltor(() => { window.__torFertig = true; }, { hauptmenue: () => {} }); await __s(500); }; await __torStart(); await a(1); await __s(500); await a(2); await __s(500);  await __s(4500); document.querySelectorAll('#toasts > *, .toast').forEach((x) => x.remove());` },
  { name: 'tor-nominalstil-2-tipp', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.day = 7; __G.run.queue = ['tor']; __G.run.tor = { tag: 7, fragen: [{ id: 'nominalstil-2', folge: [1, 0, 2] }, { id: 'satz-3', folge: [2, 1, 0] }, { id: 'grossklein-2', folge: [0, 2, 1] }], nr: 0, versuch: 0, geloest: [], lohn: 0 }; (await import(new URL('js/state.js', location.href).href)).save(); const a = async (i) => { document.querySelector('.rt-antwort[data-a="' + i + '"]').click(); await __s(60); }, w = async () => { document.querySelector('[data-weiter]').click(); await __s(60); }; window.__torStart = async () => { (await import(new URL('js/raetseltor.js', location.href).href)).zeigeRaetseltor(() => { window.__torFertig = true; }, { hauptmenue: () => {} }); await __s(500); }; await __torStart(); await a(1); await __s(500); await a(2); await __s(500);  await __s(4500); document.querySelectorAll('#toasts > *, .toast').forEach((x) => x.remove());` },
  { name: 'tor-tipp', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.day = 7; __G.run.queue = ['tor']; __G.run.tor = { tag: 7, fragen: [{ id: 'zeit-2', folge: [1, 0, 2] }, { id: 'satz-3', folge: [2, 1, 0] }, { id: 'grossklein-2', folge: [0, 2, 1] }], nr: 0, versuch: 0, geloest: [], lohn: 0 }; (await import(new URL('js/state.js', location.href).href)).save(); const a = async (i) => { document.querySelector('.rt-antwort[data-a="' + i + '"]').click(); await __s(60); }, w = async () => { document.querySelector('[data-weiter]').click(); await __s(60); }; window.__torStart = async () => { (await import(new URL('js/raetseltor.js', location.href).href)).zeigeRaetseltor(() => { window.__torFertig = true; }, { hauptmenue: () => {} }); await __s(500); }; await __torStart(); await a(1); await __s(500);` },
  { name: 'tor-richtig', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.day = 7; __G.run.queue = ['tor']; __G.run.tor = { tag: 7, fragen: [{ id: 'zeit-2', folge: [1, 0, 2] }, { id: 'satz-3', folge: [2, 1, 0] }, { id: 'grossklein-2', folge: [0, 2, 1] }], nr: 0, versuch: 0, geloest: [], lohn: 0 }; (await import(new URL('js/state.js', location.href).href)).save(); const a = async (i) => { document.querySelector('.rt-antwort[data-a="' + i + '"]').click(); await __s(60); }, w = async () => { document.querySelector('[data-weiter]').click(); await __s(60); }; window.__torStart = async () => { (await import(new URL('js/raetseltor.js', location.href).href)).zeigeRaetseltor(() => { window.__torFertig = true; }, { hauptmenue: () => {} }); await __s(500); }; await __torStart(); await a(0); await w(); await a(1); await a(2); await __s(800);` },
  { name: 'tor-offen', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.day = 7; __G.run.queue = ['tor']; __G.run.tor = { tag: 7, fragen: [{ id: 'zeit-2', folge: [1, 0, 2] }, { id: 'satz-3', folge: [2, 1, 0] }, { id: 'grossklein-2', folge: [0, 2, 1] }], nr: 0, versuch: 0, geloest: [], lohn: 0 }; (await import(new URL('js/state.js', location.href).href)).save(); const a = async (i) => { document.querySelector('.rt-antwort[data-a="' + i + '"]').click(); await __s(60); }, w = async () => { document.querySelector('[data-weiter]').click(); await __s(60); }; window.__torStart = async () => { (await import(new URL('js/raetseltor.js', location.href).href)).zeigeRaetseltor(() => { window.__torFertig = true; }, { hauptmenue: () => {} }); await __s(500); }; await __torStart(); await a(0); await w(); await a(0); await w(); await a(0); await w(); await __s(3200);` },
  { name: 'tor-schwingt', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.day = 7; __G.run.queue = ['tor']; __G.run.tor = { tag: 7, fragen: [{ id: 'zeit-2', folge: [1, 0, 2] }, { id: 'satz-3', folge: [2, 1, 0] }, { id: 'grossklein-2', folge: [0, 2, 1] }], nr: 0, versuch: 0, geloest: [], lohn: 0 }; (await import(new URL('js/state.js', location.href).href)).save(); const a = async (i) => { document.querySelector('.rt-antwort[data-a="' + i + '"]').click(); await __s(60); }, w = async () => { document.querySelector('[data-weiter]').click(); await __s(60); }; window.__torStart = async () => { (await import(new URL('js/raetseltor.js', location.href).href)).zeigeRaetseltor(() => { window.__torFertig = true; }, { hauptmenue: () => {} }); await __s(500); }; await __torStart(); await a(0); await w(); await a(0); await w(); await a(0); await w(); await __s(1250); document.getAnimations().forEach((x) => x.pause());` },
  { name: 'tor-zu', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.day = 7; __G.run.queue = ['tor']; __G.run.tor = { tag: 7, fragen: [{ id: 'zeit-2', folge: [1, 0, 2] }, { id: 'satz-3', folge: [2, 1, 0] }, { id: 'grossklein-2', folge: [0, 2, 1] }], nr: 0, versuch: 0, geloest: [], lohn: 0 }; (await import(new URL('js/state.js', location.href).href)).save(); const a = async (i) => { document.querySelector('.rt-antwort[data-a="' + i + '"]').click(); await __s(60); }, w = async () => { document.querySelector('[data-weiter]').click(); await __s(60); }; window.__torStart = async () => { (await import(new URL('js/raetseltor.js', location.href).href)).zeigeRaetseltor(() => { window.__torFertig = true; }, { hauptmenue: () => {} }); await __s(500); }; await __torStart(); for (let i = 0; i < 3; i++) { await a(1); await a(2); await w(); } await __s(500);` },
  { name: 'runen-angehalten', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.day = 5; __G.run.queue = ['runen']; (await import(new URL('js/state.js', location.href).href)).save();
      document.querySelector('#btn-menu').click(); await __s(200); await __knopf('Zum Hauptmenü', 400); await __klick('#btn-continue', 1500);
      const R = () => __G.run.runenStand; if (!document.querySelector('#runenspiel') || !R()) throw new Error('kein Minispiel');
      R().steine[0].zustand = 'fertig'; R().steine[1].zustand = 'fertig'; R().ersterVersuch = 2; R().held = { x: 2700, y: 1790 }; const worte = R().steine.map((x) => x.rune.wort).join();
      const alt = JSON.stringify(R()); window.dispatchEvent(new Event('x')); await __klick('.rs-pause', 300); __G.run.runenStand = JSON.parse(alt); await __knopf('Zum Hauptmenü', 400);
      if (document.querySelector('#runenspiel') || document.querySelector('#start').hidden) throw new Error('nicht im Hauptmenü');
      await __klick('#btn-continue', 1500);
      if (R().steine.map((x) => x.rune.wort).join() !== worte || !/2 von/.test(document.querySelector('.rs-zaehler').textContent)) throw new Error('Stand verloren: ' + document.querySelector('.rs-zaehler').textContent);
      await __klick('.rs-pause', 400);` },
  { name: 'runen-beendet', profil: PROFIL, ohneScroll: true, schritte: `${LAUF} __G.run.day = 5; __G.run.queue = ['runen']; __G.run.gold = 10;
      document.querySelector('#btn-menu').click(); await __s(200); await __knopf('Zum Hauptmenü', 400); await __klick('#btn-continue', 1500);
      await __klick('.rs-pause', 300); await __knopf('Suche beenden', 300); if (!__G.run.runenStand.fertig) throw new Error('Lohn nicht gemerkt');
      await __klick('.rs-weiter', 500); if (__G.run.runenStand || __G.run.queue.length || document.querySelector('#runenspiel')) throw new Error('nicht weiter');` },
  { name: 'aufgabe-auswahl', profil: PROFIL, ohneScroll: false, schritte: `${LAUF}
      const { frageImSpiel } = await import(new URL('js/aufgaben/spiel.js', location.href).href);
      frageImSpiel({ format: 'auswahl', nein: 'Aufgeben' }); await __s(700);` },
  { name: 'tutorial', profil: null, ohneScroll: true, schritte: `await __klick('#btn-first', 1200); const n = document.querySelector('#tut-next'); if (n && !n.hidden) { n.click(); await __s(900); }` },
];

const PRUEFEN = (ohneScroll, frei = []) => `
  const emojiRe = /\\p{Extended_Pictographic}/u;
  const emojis = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement;
    if (!el || el.closest('.emoji-ersatz, [hidden], script, style')) continue;
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
    if (getComputedStyle(el).visibility === 'hidden') continue;
    const m = n.textContent.match(emojiRe); if (m) emojis.push(n.textContent.trim().slice(0, 40));
  }
  const de = document.documentElement;
  return {
    breit: de.scrollWidth - innerWidth, hoch: ${ohneScroll} ? Math.max(de.scrollHeight, document.body.scrollHeight) - innerHeight : 0,
    emojis: [...new Set(emojis)].slice(0, 12),
    titelschrift: (() => {
      const LERN = '#aufgabe *, #quick *, #info *, .satz-karte, .satz-leiste *, .satz-zeilen *, .satz-meldung, .spruch-karte b, .code-kasten *, .buch-neu *, .buch-card *, .lern, .lern *, .opt-btn, .genus-btn, .enc-q, .enc-hint, .bad-word';
      const out = [];
      for (const e of document.querySelectorAll(LERN)) {
        if (e.closest('h2:not(.lern, .enc-q)')) continue; // Überschriften ohne Lerninhalt dürfen die Titelschrift tragen
        const text = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
        if (!text || !e.getClientRects().length) continue;
        const c = getComputedStyle(e);
        if (/cinzel/i.test(c.fontFamily) || c.textTransform !== 'none' || c.fontVariantCaps !== 'normal') out.push(text.slice(0, 30));
      }
      return [...new Set(out)].slice(0, 10);
    })(),
    // Bedienelemente und Lerntexte, die aus dem Bildschirm ragen oder von einem Kasten abgeschnitten werden, in dem man nicht scrollen kann
    abgeschnitten: (() => {
      const out = [];
      for (const e of document.querySelectorAll('button, input, select, textarea, [role=button], [data-act], h2, h3, p, .karte, .af-option, .satz-karte, .zb-karte')) {
        const c = getComputedStyle(e);
        if (!e.getClientRects().length || c.visibility === 'hidden' || +c.opacity === 0 || c.position === 'absolute' && e.offsetWidth < 4) continue;
        const b = e.getBoundingClientRect(); if (b.width < 4 || b.height < 4) continue;
        let x0 = 0, y0 = 0, x1 = innerWidth, y1 = innerHeight, rollt = false;
        if (c.position !== 'fixed') for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) {
          const d = getComputedStyle(p), q = p.getBoundingClientRect();
          const rx = /auto|scroll/.test(d.overflowX) && p.scrollWidth > p.clientWidth + 1, ry = /auto|scroll/.test(d.overflowY) && p.scrollHeight > p.clientHeight + 1;
          if (rx || ry) { rollt = true; break; }
          if (d.overflowX !== 'visible') { x0 = Math.max(x0, q.left); x1 = Math.min(x1, q.right); }
          if (d.overflowY !== 'visible') { y0 = Math.max(y0, q.top); y1 = Math.min(y1, q.bottom); }
          if (d.position === 'fixed') break;
        }
        if (rollt) continue;
        const weg = Math.round(Math.max(x0 - b.left, b.right - x1, y0 - b.top, b.bottom - y1));
        const name = (e.id ? '#' + e.id : e.tagName.toLowerCase() + '.' + String(e.className.baseVal ?? e.className).split(' ').slice(0, 2).join('.')) + ' „' + (e.textContent || '').trim().slice(0, 24) + '“';
        if (weg > 3) out.push(name + ' ' + weg + 'px');
        else if (e.tagName === 'BUTTON' && (e.scrollWidth > e.clientWidth + 4 && c.overflowX !== 'visible')) out.push(name + ' Text zu breit');
      }
      return [...new Set(out)].slice(0, 6);
    })(),
    rollt: (() => [...document.querySelectorAll('body *')].filter((p) => p.clientHeight > 60 && p.scrollHeight > p.clientHeight + 6 && /auto|scroll/.test(getComputedStyle(p).overflowY) && p.getClientRects().length).map((p) => (p.id ? '#' + p.id : '.' + String(p.className).split(' ')[0]) + ' ' + (p.scrollHeight - p.clientHeight) + 'px').slice(0, 4))(),
    ueberlappt: (() => {
      const teile = ${JSON.stringify(frei)}.flatMap((sel) => [...document.querySelectorAll(sel)].filter((e) => e.offsetParent || e.getClientRects().length).map((e, k) => ({ name: sel + (k ? '#' + k : ''), r: e.getBoundingClientRect() })));
      const out = [];
      for (let a = 0; a < teile.length; a++) for (let b = a + 1; b < teile.length; b++) {
        const p = teile[a].r, q = teile[b].r;
        const x = Math.min(p.right, q.right) - Math.max(p.left, q.left), y = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
        if (x > 2 && y > 2) out.push(teile[a].name + ' ∩ ' + teile[b].name);
      }
      return out;
    })(),
  };`;

const ergebnisse = [];
let fehler = 0;
if (ORDNER) mkdirSync(ORDNER, { recursive: true });
for (const [w, h] of GROESSEN) {
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: Number(process.env.DPR) || 1, mobile: false });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  for (const b of BILDSCHIRME) {
    if (NUR && !NUR.includes(b.name)) continue;
    let r;
    try {
      await laden(b.profil);
      await ev(b.schritte + ' return 1;');
      await sleep(500);
      r = await ev(PRUEFEN(b.ohneScroll, b.frei));
    } catch (e) { r = { fehler: String(e.message).slice(0, 200) }; }
    const ok = !r.fehler && r.breit <= 0 && r.hoch <= 0 && !r.emojis.length && !r.ueberlappt?.length && !r.titelschrift?.length && !r.abgeschnitten?.length;
    if (!ok) fehler++;
    ergebnisse.push({ groesse: `${w}x${h}`, bildschirm: b.name, ...r, ok });
    console.log(`${ok ? '✓' : '✗'} ${w}x${h} ${b.name}${r.fehler ? ' – ' + r.fehler : ''}${r.breit > 0 ? ` – ${r.breit}px zu breit` : ''}${r.hoch > 0 ? ` – ${r.hoch}px zu hoch` : ''}${r.emojis?.length ? ' – Emojis: ' + r.emojis.join(' | ') : ''}${r.ueberlappt?.length ? ' – überlappt: ' + r.ueberlappt.join(', ') : ''}${r.abgeschnitten?.length ? ' – abgeschnitten: ' + r.abgeschnitten.join(', ') : ''}${r.rollt?.length ? ' – (lässt sich scrollen: ' + r.rollt.join(', ') + ')' : ''}${r.titelschrift?.length ? ' – Titelschrift/Großbuchstaben: ' + r.titelschrift.join(' | ') : ''}`);
    if (ORDNER) {
      const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 72 });
      writeFileSync(join(ORDNER, `${b.name}-${w}x${h}.jpg`), Buffer.from(shot.result.data, 'base64'));
    }
  }
}
if (jsFehler.length) { console.log('JS-Fehler:\n' + jsFehler.slice(0, 5).join('\n')); fehler++; }
ws.close(); chrome.kill();
console.log(fehler ? `\n${fehler} Prüfung(en) fehlgeschlagen.` : '\nAlles in Ordnung.');
process.exit(fehler ? 1 : 0);
