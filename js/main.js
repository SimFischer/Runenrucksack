// Runenrucksack – Ablauf eines Laufs, Laden, Rucksack (Ziehen und Drehen) und Info-Feld.
import {
  CFG, herzenMax, income, baseHp, sellValue, newRun, reroll, finishBattle, wuerfelPreis, WUERFEL,
  HAENDLER, haendlerStufe, vertrauenKosten, vertrauenSperre, vertrauenErhoehen, SCHMIED, laufRng, seededRng, hashText, einstiegFaktor,
  canPlace, overlapping, findSpot, sizeOf, shuffle, attachTasche, ownedCount, MAX_STERN, STERN_FAKTOR, preisVon, runenTageFuer, RUNEN_ORT, rollShop,
} from './logic.js';
import { zeigeArtefaktWahl, artefaktLeiste, artefaktLeisteAn } from './artefakte-ui.js';
import { GLUT, glutNachSieg, glutEinkommen, starteWacht, wachtMoeglich, merkeWacht, WACHT, istWaechter, artefakteFrei, wachtFrei, neueStufen } from './glut.js';
import {
  GENUS, SIEGEL_BONUS, findFusions, wrongOrderNeighbor, canRotate, nextRot, isNoun, isRune, isVerb, runeBase, starDef, nextLevelId,
} from './grammar.js';
import {
  canMerge, compoundPartner, placeNew, findeVerbindung, fuehreAus, frageFuer, sameKind, nichtVerbinden, kompositumAus,
  schmiedZiel, schmiedPreis, schmiedSperre, schmiedAufwerten, innenSteigern, innenAlsPaar,
} from './sterne.js';
import {
  G, loadData, save, loadRun, placedOf, itemsIn, gridOf, region, hero, playerCtx, emit, onEvent, figurBild, hintergrundBild, setPref, saveProfil,
  tagHeute, tageGesamt, skinGlanz } from './state.js';
import { evaluateBag, GLANZ_BONUS } from './mods.js';
import { istSockelTeil, kannEinsetzen, einsetzen, herausnehmen, sockelVon, sockelPlaetze } from './sockel.js';
import { sym, symbolPfad } from './symbole.js';
import { zeigeReisekarte } from './reisekarte.js';
import { erzeugeWege } from './wege.js';
import { griffZiel } from './griff.js';
import { folge } from './posen.js';
import { zeigeRaetseltor } from './raetseltor.js';
import { zeigeHalt, zeigeBeute } from './halte.js';
import { zeigeBeutel, beutelLeiste } from './runenbeutel-ui.js';
import { schenkeBeutel } from './runenbeutel.js';
import { skinTitel } from './skins.js';
import { zeigeUebergang, nachtText, morgenText, schwebelicht, haendlerAufstellen, haendlerSagt } from './stimmung.js';
import {
  $, fmt, fullName, genusChip, toast, bump, openModal, closeModal, modal, itemEl, buildGrid, drawItems, mergeAnimation, syncGold, iconHtml, baenderEinpassen,
  openQuick, closeQuick, sternVon, abzeichenHtml,
} from './ui.js';
import { startNight, zeigeKampfErgebnis, battleControl } from './battle-ui.js';
import { frageImSpiel, wortschatz, einstellungen, lernStufe } from './aufgaben/spiel.js';
import { BEGLEITER_PREFIX, begleiterFrei, istBegleiter } from './begleiter.js';
import { stufenBereich, stufeFuer, aufgabenStand, schaetzeLernstand, themaAn } from './aufgaben/wahl.js';
import { zeigeBrief } from './brief-ui.js';
import { zeigeFehlertext } from './fehlertext-ui.js';
import { wochenKnopfHtml, zeigeWochenStart, zeigeWochenErgebnis } from './wochenrune-ui.js';
import { verbSatz, verbSatzInhalt, PERSONEN_FOLGE, kurzName } from './aufgaben/verbsatz.js';
import { runEncounter } from './encounters.js';
import { starteRunen } from './minispiel.js';
import { runenStufe } from './runen.js';
import { initTutorial, startTutorial, tutorialDone, showHelp, tipsOn, setTips, tutorialDarf, tutorialAbgebrochen } from './tutorial.js';
import { zurueckInLaden } from './tutorial-logic.js';
import { entdeckungenIn } from './buch.js';
import {
  entdecke, merkeAntwort, laufStand, laufAbschluss, rangVon, pruefeFreischaltungen, figurFrei, freieItems, bedingungText, pruefeErfolge,
} from './fortschritt.js';
import { zeigeSammlung, wendeDesignAn, fortschrittCtx, zeigeDesignWahl } from './sammlung-ui.js';
import { pfadItems } from './pakete.js';
import { zeigeBuch, meldeNeu, meldeErfolg } from './buch-ui.js';
import { zeigeLaufende, zeigeWachtEnde } from './ende-ui.js';
import { zeigeCode, zeigeEingabe, uebernehmen, neuBeginnen } from './code-ui.js';
import { zeigeLehrkraft } from './lehrkraft-ui.js';
import { zeigeVorgeschichte, vorgeschichteFalls, merkeSeite, zeigeSeite } from './geschichte.js';
import { kapitelFrei, lieblingsAuswahl, LIEBLINGE, merkeRucksack, wertVon, tageImKapitel, LICHT, lichtHeute, MAUER, steineHeute } from './kapitel.js';
import { zeigeKlassenwahl, klassenwahlFalls, klassenName } from './klassenwahl.js';
import { initVollbild, vollbildMenueKnopf } from './vollbild.js';

let selected = null;   // { src: 'bag'|'store'|'shop', uid?, slot? }
let drag = null;
let bagInfo = new Map(); // wirksame Werte im Rucksack (Siegel, Runen, Boni)
let cell = 96, mini = 56;

// ---------- Start ----------

async function boot() {
  await loadData();
  G.run = loadRun();
  $('btn-continue').onclick = continueSaved;
  $('btn-new').onclick = () => vorgeschichteFalls(neuerLauf);
  $('heroes').addEventListener('click', (e) => {
    if (e.target.closest('#figur-detail, .figur-karte')) return;
    $('figur-detail').hidden = true;
    document.querySelectorAll('.figur-karte.gewaehlt').forEach((k) => k.classList.remove('gewaehlt'));
  });
  $('btn-tutorial').onclick = startTutorial;
  $('btn-klasse').onclick = () => zeigeKlassenwahl(showStart);
  $('btn-first').onclick = () => klassenwahlFalls(() => (G.GESCHICHTE && !G.ohneUebergang ? zeigeVorgeschichte(startTutorial) : startTutorial()));
  $('btn-geschichte').onclick = () => zeigeVorgeschichte();
  $('btn-known').onclick = () => klassenwahlFalls(showStart);
  $('btn-help').onclick = () => showHelp();
  $('btn-buch').onclick = () => zeigeBuch();
  $('btn-sammlung').onclick = () => zeigeSammlung();
  $('btn-woche').onclick = () => zeigeWochenStart(startWochenrune);
  $('btn-code-ein').onclick = () => zeigeEingabe({ geladen: codeGeladen, zurueck: showStart });
  $('btn-lehrkraft').onclick = () => zeigeLehrkraft();
  $('btn-neu-beginnen').onclick = () => neuBeginnen(() => { wendeDesignAn(); showAsk(); });
  pruefeErfolge(G.PROFIL, fortschrittCtx());
  pruefeFreischaltungen(G.PROFIL, fortschrittCtx());
  wendeDesignAn();
  $('btn-buch-spiel').onclick = () => zeigeBuch();
  initTutorial({ render, showGame, showStart, showHeroes, continueSaved, hasSavedRun: () => !!loadRun() });
  showAsk();
  $('btn-reroll').onclick = onReroll;
  $('btn-vertrauen').onclick = onVertrauen;
  $('haendler-stufe').onclick = zeigeHaendler;
  $('amboss').onclick = onAmboss;
  $('btn-fight').onclick = onFight;
  haendlerAufstellen($('shop'));
  $('stat-day').onclick = () => { if (G.run && !G.run.tutorial) zeigeReisekarte(() => {}, { held: hero() }); }; // der Händler hinter seinem Stand (rechts, die Angebote liegen links)
  $('btn-menu').onclick = () => openMenu();
  $('btn-menu-kampf').onclick = () => { battleControl.pause(); openMenu(true); };

  document.addEventListener('pointerdown', onDown, { passive: false });
  window.addEventListener('pointermove', onMove, { passive: false });
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onCancel);
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  fastTap();
  initVollbild();

  layout();
  window.addEventListener('resize', layout);
  setInterval(syncGold, 200); // Gold ändert sich auch in Fenstern (Versuche, Belohnungen)
  // Belohnungen aus Begegnungen verbinden sich sofort mit gleichen Items.
  onEvent((ev) => { if (ev.typ === 'neuesItem') pruefe({ uid: ev.uid, paar: true }); });
}

// Schnelles Tippen: Knöpfe reagieren schon, wenn der Finger losgelassen wird. Manche Browser verschlucken
// sonst den Klick, solange gerade Münzen fliegen. Der danach eventuell noch kommende echte Klick wird
// ignoriert – auch auf einem Knopf, der inzwischen an derselben Stelle steht (keine doppelte Antwort).
// Erkannt wird er an der Finger-Nummer (pointerId); ohne sie nur in einem kurzen Zeitfenster.
function fastTap() {
  let down = null, done = { id: null, t: -1e9 };
  document.addEventListener('pointerdown', (e) => { down = e.pointerType === 'touch' ? e.target.closest('button:not([data-echt])') : null; }, true);
  document.addEventListener('pointerup', (e) => {
    const b = e.target.closest?.('button');
    const ok = down && b === down && !b.disabled;
    down = null;
    if (!ok) return;
    done = { id: e.pointerId, t: performance.now() };
    b.click();
  }, true);
  document.addEventListener('click', (e) => {
    if (!e.isTrusted) return;
    const recent = performance.now() - done.t < 400;
    const same = e.pointerId > 0 ? e.pointerId === done.id && recent : recent;
    if (same) { e.stopPropagation(); e.preventDefault(); done = { id: null, t: -1e9 }; }
  }, true);
}

// Startbildschirm: zuerst die Frage, ob man zum ersten Mal hier ist.
function showAsk() {
  showScreen('start');
  $('start-ask').hidden = false;
  $('start-menu').hidden = true;
  // Auf diesem Gerät schon gelernt? Dann ist „Ich kenne das schon“ hervorgehoben.
  $('btn-known').classList.toggle('primary', tutorialDone());
  $('btn-first').classList.toggle('primary', !tutorialDone());
}

// Normales Startmenü (Weiterspielen, Neuer Lauf).
function showStart() {
  G.run = G.run?.tutorial ? loadRun() : G.run || loadRun();
  showScreen('start');
  $('start-ask').hidden = true;
  $('start-menu').hidden = false;
  $('btn-continue').hidden = !G.run;
  $('btn-woche').innerHTML = wochenKnopfHtml();
  $('btn-new').classList.toggle('primary', !G.run);
  $('btn-klasse').textContent = klassenName();
  zeigeRang();
}

// Rang und Erfahrung im Startmenü
function zeigeRang() {
  const r = rangVon(G.PROFIL.xp, G.ACH.raenge);
  const box = $('start-rang');
  const pct = r.naechster ? Math.round(((G.PROFIL.xp - r.stufeAb) / (r.naechster.ab - r.stufeAb)) * 100) : 100;
  box.innerHTML = `<span class="rang-emoji">${sym('stern')}</span><span><b>${r.name}</b>
    <span class="rang-bar"><i style="width:${pct}%"></i></span>
    <small>${r.naechster ? `${G.PROFIL.xp} Erfahrung · noch ${r.bisNaechster} bis ${r.naechster.name}` : `${G.PROFIL.xp} Erfahrung · höchster Rang!`}</small></span>`;
}

// Ein eingelesener Heldencode: Erfahrung und Tutorial übernehmen; Rang, Figuren und Designs folgen daraus.
function codeGeladen(r) {
  uebernehmen(r);
  pruefeErfolge(G.PROFIL, fortschrittCtx());
  pruefeFreischaltungen(G.PROFIL, fortschrittCtx());
  wendeDesignAn();
  toast('Willkommen zurück! Dein Fortschritt ist geladen.');
  showStart();
}

function continueSaved() {
  G.run = loadRun();
  if (!G.run) { showStart(); return; }
  showGame();
  continueFlow();
}

// Vor jedem Lauf: Figur wählen. Karten zeigen nur Bild, Name und Rolle; Antippen öffnet die Detailtafel.
// Gesperrte Figuren sind dunkle Silhouetten mit Schloss und einer Zeile, wie man sie freischaltet.
// Pokal in der Kartenecke: Mit dieser Figur wurde die Reise schon geschafft (ab zweimal mit Anzahl)
function pokalAbzeichen(id) {
  if (!G.PROFIL.figurSiege.includes(id)) return '';
  const n = G.PROFIL.figurSiegeZahl?.[id] || 1;
  return `<span class="figur-pokal" title="Reise mit dieser Figur geschafft">${sym('pokal')}${n > 1 ? `<b>${n}</b>` : ''}</span>`;
}

// Neuer Lauf: Ist Kapitel 2 schon frei, wählt man zuerst das Kapitel (js/kapitel.js)
let zielKapitel = 1;
function neuerLauf() {
  zielKapitel = 1;
  if (!kapitelFrei(G.PROFIL, 2)) { showHeroes(); return; }
  const box = $('hero-cards');
  $('figur-detail').hidden = true;
  document.querySelector('#heroes .figuren-titel').textContent = 'Wohin geht die Reise?';
  box.innerHTML = G.KAPITEL.map((k) => `<button class="figur-karte kapitel-karte" data-kapitel="${k.nr}">
      <div class="figur-bild">${hintergrundBild(k.bild) ? `<img src="${hintergrundBild(k.bild)}" alt="">` : ''}</div>
      <small class="kapitel-nr">Kapitel ${k.nr} · ${tageImKapitel(k.gebiete)} Tage</small>
      <div class="figur-name">${k.name}</div>
      <div class="figur-rolle">${k.text}</div>
    </button>`).join('');
  box.querySelectorAll('[data-kapitel]').forEach((b) => {
    b.onclick = (e) => {
      e.stopPropagation();
      zielKapitel = +b.dataset.kapitel;
      // Wer Kapitel 1 geschafft hat, zieht gleich mit derselben Figur weiter
      const r = G.PROFIL.rucksack, held = r && G.HEROES.find((h) => h.id === r.hero);
      if (zielKapitel > 1 && held) zeigeLieblinge(held, G.BEGLEITER.find((x) => x.id === r.begleiter) || null);
      else showHeroes();
    };
  });
  showScreen('heroes');
}

// Vor Kapitel 2: drei Lieblingsstücke mitnehmen, aus dem Rucksack der letzten geschafften Reise oder als Leihgabe der Zwerge
function zeigeLieblinge(h, b) {
  const { leihe, stuecke } = lieblingsAuswahl(G.PROFIL, G.DEFS, G.ITEMS), box = $('hero-cards'), an = new Set(), tafel = $('figur-detail');
  document.querySelector('#heroes .figuren-titel').textContent = 'Nimm drei Stücke mit';
  tafel.hidden = true;
  box.innerHTML = `<div class="lieblinge tafel">
      <p>${leihe ? 'Die Zwerge von Duramar leihen dir drei Gegenstände.' : 'Der Weg in den Berg ist eng. Nur drei deiner Gegenstände passen in den Rucksack.'}</p>
      <div class="lieblinge-liste">${stuecke.map((p, i) => `<button class="liebling" data-nr="${i}">${iconHtml(G.DEFS[p.id], 'figur-item')}<span><b>${fullName(G.DEFS[p.id])}</b><i>${'★'.repeat(sternVon(p))}</i></span></button>`).join('')}</div>
      <div class="row"><button class="btn big primary" data-los></button><button class="btn" data-figur>Andere Figur</button></div>
    </div>`;
  const los = box.querySelector('[data-los]');
  const zeichne = () => {
    box.querySelectorAll('[data-nr]').forEach((k) => { k.classList.toggle('an', an.has(+k.dataset.nr)); k.setAttribute('aria-pressed', an.has(+k.dataset.nr)); });
    los.disabled = an.size < LIEBLINGE.anzahl;
    los.textContent = an.size < LIEBLINGE.anzahl ? `Noch ${LIEBLINGE.anzahl - an.size} auswählen` : `Mit ${h.kurz} aufbrechen`;
  };
  box.querySelectorAll('[data-nr]').forEach((k) => {
    k.onclick = () => {
      const i = +k.dataset.nr;
      if (an.has(i)) an.delete(i);
      else { if (an.size >= LIEBLINGE.anzahl) an.delete([...an][0]); an.add(i); } // ein viertes ersetzt das erste
      zeichne();
    };
  });
  los.onclick = () => zeigeDesignWahl(() => startNewRun(h, b, { lieblinge: [...an].map((i) => stuecke[i]) }));
  box.querySelector('[data-figur]').onclick = showHeroes;
  zeichne();
  showScreen('heroes');
}

function showHeroes() {
  const box = $('hero-cards');
  box.innerHTML = '';
  document.querySelector('#heroes .figuren-titel').textContent = 'Wähle deine Figur';
  $('figur-detail').hidden = true;
  for (const h of G.HEROES) {
    const frei = figurFrei(G.PROFIL, h);
    const card = document.createElement('button');
    card.className = 'figur-karte' + (frei ? '' : ' gesperrt');
    card.dataset.held = h.id;
    card.innerHTML = `
      <div class="figur-bild">${figurBild(h.id) ? `<img src="${figurBild(h.id)}" alt="">` : ''}${frei ? '' : `<span class="figur-schloss">${sym('schloss')}</span>`}</div>
      ${pokalAbzeichen(h.id)}
      <div class="figur-name">${frei ? h.kurz : '???'}</div>
      ${frei && skinTitel(G.PROFIL, h.id, G.ACH.erfolge) ? `<div class="figur-titel">${skinTitel(G.PROFIL, h.id, G.ACH.erfolge)}</div>` : ''}
      <div class="figur-rolle">${frei ? h.rolle : bedingungText(h.freischaltung, fortschrittCtx())}</div>`;
    card.onclick = (e) => { e.stopPropagation(); zeigeFigur(h, frei); };
    box.append(card);
  }
  showScreen('heroes');
}

// Breite Detailtafel über der Szene: großes Bild, Herkunft, Fähigkeit, Start-Gegenstände, Goldknopf.
function zeigeFigur(h, frei) {
  const tafel = $('figur-detail');
  document.querySelectorAll('.figur-karte').forEach((k) => k.classList.toggle('gewaehlt', k.dataset.held === h.id));
  tafel.innerHTML = frei ? `
    <div class="figur-detail-bild">${figurBild(h.id) ? `<img src="${figurBild(h.id)}" alt="">` : ''}</div>
    <div class="figur-detail-text">
      <h2 class="titel">${h.name}</h2>
      <p class="figur-herkunft">${h.volk}</p>
      ${G.GESCHICHTE?.gruende[h.id] ? `<p class="figur-grund">„${G.GESCHICHTE.gruende[h.id]}“</p>` : ''}
      <p class="figur-faehigkeit">${h.faehigkeit || h.staerke}</p>
      <div class="figur-start">${h.start.map((s) => `<span>${iconHtml(G.DEFS[s.id], 'figur-item')}<small>${fullName(G.DEFS[s.id])}</small></span>`).join('')}</div>
      <button class="btn big primary" data-los>Mit ${h.kurz} aufbrechen</button>
    </div>` : `
    <div class="figur-detail-bild gesperrt">${figurBild(h.id) ? `<img src="${figurBild(h.id)}" alt="">` : ''}</div>
    <div class="figur-detail-text">
      <h2 class="titel">${sym('schloss')} ???</h2>
      <p class="figur-faehigkeit">${bedingungText(h.freischaltung, fortschrittCtx())}</p>
    </div>`;
  tafel.hidden = false;
  tafel.querySelector('[data-los]')?.addEventListener('click', () => showBegleiter(h));
}

// Nach der Figur: Begleiter wählen – gleiche Karten wie bei den Figuren, gesperrte als Silhouette mit Hinweis.
const begleiterBild = (id) => `assets/ui/begleiter/${id}.webp`;
const rangNr = () => rangVon(G.PROFIL.xp, G.ACH.raenge).nr;
function showBegleiter(h) {
  const box = $('hero-cards');
  box.innerHTML = '';
  $('figur-detail').hidden = true;
  document.querySelector('#heroes .figuren-titel').textContent = 'Wähle deinen Begleiter';
  for (const b of G.BEGLEITER) {
    const frei = begleiterFrei(b, G.PROFIL.xp);
    const card = document.createElement('button');
    card.className = 'figur-karte begleiter-karte' + (frei ? '' : ' gesperrt');
    card.dataset.begleiter = b.id;
    card.innerHTML = `
      <div class="figur-bild"><img src="${begleiterBild(b.id)}" alt="">${frei ? '' : `<span class="figur-schloss">${sym('schloss')}</span>`}</div>
      <div class="figur-name">${frei ? b.name : '???'}</div>
      <div class="figur-rolle">${frei ? b.rolle : bedingungText(b.freischaltung, fortschrittCtx())}</div>`;
    card.onclick = (e) => { e.stopPropagation(); zeigeBegleiter(h, b, frei); };
    box.append(card);
  }
  showScreen('heroes');
  emit('begleiterWahl');
}

function zeigeBegleiter(h, b, frei) {
  const tafel = $('figur-detail');
  document.querySelectorAll('.figur-karte').forEach((k) => k.classList.toggle('gewaehlt', k.dataset.begleiter === b.id));
  tafel.innerHTML = frei ? `
    <div class="figur-detail-bild"><img src="${begleiterBild(b.id)}" alt=""></div>
    <div class="figur-detail-text">
      <h2 class="titel">${fullName(b)}</h2>
      <p class="figur-herkunft">${b.rolle} · liegt im Rucksack (1 Feld)</p>
      <p class="figur-faehigkeit">${b.text}${b.minispiel ? `<br><b>Bei den verstreuten Runen:</b> ${b.minispiel}` : ''}</p>
      <div class="row"><button class="btn big primary" data-los>Mit ${b.artikel === 'das' ? 'dem' : b.artikel === 'die' ? 'der' : 'dem'} ${b.name} aufbrechen</button><button class="btn" data-zurueck>Andere Figur</button></div>
    </div>` : `
    <div class="figur-detail-bild gesperrt"><img src="${begleiterBild(b.id)}" alt=""></div>
    <div class="figur-detail-text">
      <h2 class="titel">${sym('schloss')} ???</h2>
      <p class="figur-faehigkeit">${bedingungText(b.freischaltung, fortschrittCtx())}</p>
      <div class="row"><button class="btn" data-zurueck>Andere Figur</button></div>
    </div>`;
  tafel.hidden = false;
  tafel.querySelector('[data-los]')?.addEventListener('click', () => (zielKapitel > 1 ? zeigeLieblinge(h, b) : zeigeDesignWahl(() => startNewRun(h, b))));
  tafel.querySelector('[data-zurueck]').onclick = showHeroes;
}

// Rune der Woche: Figur, Begleiter und aller Zufall des Laufs stehen fest (laufRng). Alle Items mit Freischaltung
// sind im Laden möglich, damit alle Kinder dieselben Angebote bekommen.
function startWochenrune(l) {
  zielKapitel = 1;
  startNewRun(l.held, l.begleiter, {
    freieItems: G.ITEMS.filter((d) => d.freischaltung).map((d) => d.id),
    rng: seededRng(hashText(`${l.seed}|start`)),
    woche: { jahr: l.jahr, woche: l.woche, seed: l.seed },
  });
}

function startNewRun(h, b = null, extra = {}) {
  if (!h?.id) { showHeroes(); return; }
  // Bestand: freigeschaltete Gegenstände, dazu das größere Paket eines höheren Pfads (G.PROFIL.pfad)
  const frei = extra.freieItems || [...new Set([...freieItems(G.PROFIL, G.ITEMS, fortschrittCtx()), ...pfadItems(G.PAKETE, G.PROFIL.pfad || 'lehrling')])];
  const kapitel = extra.lieblinge ? zielKapitel : 1, alt = G.PROFIL.rucksack;
  G.run = newRun(G.ITEMS, G.KAPITEL[kapitel - 1].gebiete, { hero: h, fates: G.FATES, freieItems: frei, defs: G.DEFS,
    ...(kapitel > 1 ? { lieblinge: extra.lieblinge, mitgebracht: wertVon(extra.lieblinge, G.DEFS), unterklasse: alt?.hero === h.id ? alt.unterklasse : null } : {}),
    begleiter: b ? G.DEFS[BEGLEITER_PREFIX + b.id] : null, rng: extra.rng, neuImLaden: extra.woche ? [] : G.PROFIL.neuImLaden || [],
    // Die ersten Läufe sind leichter (nicht bei der Rune der Woche, die für alle gleich ist)
    // Wege auf der Reisekarte; in den ersten beiden Läufen gabeln sie sich nur einmal je Gebiet
    wege: einstellungen()?.wege === false ? null : erzeugeWege(extra.woche ? seededRng(hashText(`${extra.woche.seed}|wege`)) : Math.random, !extra.woche && (G.PROFIL.stats?.laeufe || 0) < 2, kapitel),
    einstieg: extra.woche ? 1 : einstiegFaktor(G.PROFIL.stats?.laeufe || 0),
    glut: extra.woche ? 0 : Math.min(G.PROFIL.glutWahl || 0, G.PROFIL.glutFrei || 0) });
  // Eine begehbare Welt je Reise: in Kapitel 1 abwechselnd Kleinwurzel und Hrossmark, in Kapitel 2 die Zwergenmine
  if (!G.run.tutorial) {
    G.run.runenTage = runenTageFuer(kapitel, G.PROFIL.reisenKapitel1 || 0);
    if (kapitel === 1) { G.PROFIL.reisenKapitel1 = (G.PROFIL.reisenKapitel1 || 0) + 1; saveProfil(); }
  }
  if (G.PROFIL.neuImLaden?.length && !extra.woche) { delete G.PROFIL.neuImLaden; saveProfil(); }
  // Artefakt zum Start: eins aus drei (js/artefakte.js), nach Gebiet, Schicksalsrune usw.
  if (!G.run.tutorial && G.ARTEFAKTE?.length && artefakteFrei(G.PROFIL)) { G.run.mitArtefakten = true; G.run.queue.push('artefakt'); } // ab der zweiten Reise
  if (extra.woche) G.run.woche = extra.woche;
  // Runenbeutel aus Fenwicks Rückblick der letzten Reise (js/rueckblick.js): wartet gleich am Anfang
  if (G.PROFIL.beutelGutschrift && !G.run.tutorial) { for (let i = 0; i < G.PROFIL.beutelGutschrift; i++) schenkeBeutel(G.run); delete G.PROFIL.beutelGutschrift; saveProfil(); }
  schaetzeLernstand(G.PROFIL, rangVon(G.PROFIL.xp, G.ACH.raenge).nr, G.THEMEN.themen.map((t) => t.id));
  selected = null;
  showGame();
  // Start-Items, die schon richtig liegen (z. B. Feuer links neben der Axt), verbinden sich gleich.
  pruefe(...G.run.items.map((p) => ({ uid: p.uid })));
  continueFlow();
}

// Glutstufe wählen (js/glut.js): oben rechts auf dem Bildschirm der Figurenwahl, sobald Stufe 1 frei ist
function zeichneGlut() {
  const el = $('glut-wahl'), frei = G.PROFIL.glutFrei || 0;
  el.hidden = !frei;
  $('heroes').classList.toggle('mit-glut', !!frei);
  if (!frei) return;
  const g = Math.min(G.PROFIL.glutWahl || 0, frei);
  el.innerHTML = `<button class="btn rund klein" data-glut="-1" aria-label="Glut niedriger"${g ? '' : ' disabled'}>&lsaquo;</button>
    <div class="glut-mitte"><b class="glut-stufe g${g}">Glut ${g}</b><small>${g ? GLUT[g].text + (g > 1 ? ' Und alles davor.' : '') : 'Die Reise wie immer.'}</small>
    ${g ? '<small class="glut-lohn">Im Runenbeutel öfter Skins. Nach dem Sieg wartet ein Runenbeutel.</small>' : ''}</div>
    <button class="btn rund klein" data-glut="1" aria-label="Glut höher"${g < frei ? '' : ' disabled'}>&rsaquo;</button>`;
  el.querySelectorAll('[data-glut]').forEach((b) => { b.onclick = (e) => {
    e.stopPropagation();
    G.PROFIL.glutWahl = Math.max(0, Math.min(frei, g + +b.dataset.glut)); saveProfil(); zeichneGlut();
  }; });
}

function showScreen(name) {
  for (const id of ['start', 'heroes', 'game', 'battle']) $(id).hidden = id !== name;
  if (name === 'heroes') zeichneGlut();
  schwebelicht({ game: 'tag', battle: 'nacht' }[name] || null);
}

function showGame() {
  pending.length = 0; // offene Prüfungen gehören zum vorigen Lauf
  merging = false;
  closeQuick();
  showScreen('game');
  layout();
}

// ---------- Ablauf: Schritte am Morgen, dann Laden ----------

// Eine gerettete Seite (js/geschichte.js) kommt gleich nach dem Kampf – oder beim Weiterspielen, wenn das Spiel dazwischen geschlossen wurde
function seiteDann(weiter) {
  const id = G.run.seite;
  if (!id) { weiter(); return; }
  delete G.run.seite;
  save();
  zeigeSeite(id, weiter);
}

function continueFlow() {
  if (G.run.seite) { seiteDann(continueFlow); return; }
  if (G.run.beutel?.bereit && !G.run.tutorial) { zeigeBeutel(continueFlow); return; } // alle fünf Runen leuchten (js/runenbeutel-ui.js)
  save();
  render();
  const step = G.run.queue?.[0];
  if (!step) return;
  const next = () => { G.run.queue.shift(); continueFlow(); };
  if (step === 'gebiet') showRegion(next);
  else if (step === 'schicksal') showFate(next);
  else if (step === 'unterklasse') chooseSubclass(next);
  else if (step === 'begegnung') runEncounter(next, render);
  else if (step === 'weg') zeigeReisekarte(continueFlow, { held: hero(), waehlen: true }); // geheWeg ersetzt den Schritt
  else if (step.startsWith('halt-')) zeigeHalt(step.slice(5), next, render);
  else if (step === 'beute') zeigeBeute(next, render);
  else if (step === 'runen') zeigeRunenspiel(next);
  else if (step === 'artefakt' || step === 'artefakt-gross') zeigeArtefaktWahl(step === 'artefakt-gross', next); // js/artefakte-ui.js
  else if (step === 'tor') zeigeRaetseltor(() => { render(); next(); }, { hauptmenue: zumHauptmenue });
  // Brief statt Begegnung – hat die Lehrkraft das Leseverständnis ausgeschaltet, kommt doch eine Begegnung
  else if (step === 'brief') {
    // Brief oder Pips Schreibheft (Fehlertext, js/fehlertext.js) – etwa jeder zweite; ist das Lesen aus, immer der Fehlertext
    const lesen = themaAn(einstellungen(), 'lesen') && G.BOTSCHAFTEN?.length, run = G.run;
    const fehler = run.fehlertext?.tag === run.day || (run.brief?.tag !== run.day && (!lesen || laufRng(run, 'fehlertext')() < 0.5));
    if (!(fehler && zeigeFehlertext(next))) (lesen ? zeigeBrief(next, laufRng(run, 'brief')) : runEncounter(next, render));
  }
  else next(); // z. B. „verschmelzen“ aus älteren Spielständen – Komposita entstehen jetzt sofort
}

// Minispiel „Die verstreuten Runen“: je Reise eine Welt (logic.js runenTage): Kleinwurzel, Hrossmark oder in Kapitel 2 die Zwergenmine.
// Hat die Lehrkraft Wortarten und Fälle ausgeschaltet, fällt es aus.
function zeigeRunenspiel(weiter, ort = null) {
  const run = G.run;
  const stand = run.runenStand?.tag === run.day ? run.runenStand : null; // mittendrin gespeichert (Anhalten, App geschlossen)
  const fertig = () => { delete run.runenStand; render(); weiter(); };
  if (stand?.fertig) { fertig(); return; } // der Lohn ist schon gezahlt
  const stufe = stand?.stufe || runenStufe(run.day, (t) => themaAn(einstellungen(), t), lernStufe, einstellungen().klassenstufe);
  if (run.tutorial || !stufe || !G.WORTSCHATZ) { weiter(); return; }
  ort ||= stand?.ort || RUNEN_ORT[run.day] || (run.kapitel > 1 ? 'zwergenmine' : run.day < 6 ? 'kleinwurzel' : 'hrossmark');
  starteRunen(fertig, { ort, stufe, stand, bruecke: themaAn(einstellungen(), 'faelle'), hauptmenue: zumHauptmenue, rucksack: rucksackAusWelt });
}

// Aus der freien Welt kurz in den Rucksack: derselbe Bildschirm wie sonst, nur führt der große Knopf zurück in die Welt
// knopf: Beschriftung des Kampf-Knopfs, solange man im Rucksack ist (aus der Welt oder vom Runenbeutel)
export function rucksackAusWelt(zurueck, knopf = `${sym('karte')} Zurück in die Welt`) {
  const b = $('btn-fight'), alt = b.innerHTML, altKlick = b.onclick, schonWelt = document.body.classList.contains('aus-welt');
  document.body.classList.add('aus-welt');
  render();
  b.innerHTML = knopf;
  b.onclick = () => { b.innerHTML = alt; b.onclick = altKlick; document.body.classList.toggle('aus-welt', schonWelt); $('toast').hidden = true; save(); zurueck(); };
  toast('Tippe einen Gegenstand an, um ihn zu verkaufen. Ziehe ihn, um ihn umzuräumen.');
}

function applyTheme() {
  const s = region().stimmung;
  const root = document.documentElement.style;
  root.setProperty('--bg-top', s.oben);
  root.setProperty('--bg-bottom', s.unten);
  root.setProperty('--accent', s.akzent);
  const bg = hintergrundBild(region().id);
  root.setProperty('--bg-image', bg ? `url("${bg}")` : 'none');
}

function showRegion(next) {
  const reg = region();
  if (reg.tage[0] > 1 && G.run.kapitel !== 2) emit('tipp', { key: 'gebiet' });
  const boss = G.ENEMIES.find((e) => e.id === reg.boss);
  applyTheme();
  modal(`
    <div class="region-card">
      ${hintergrundBild(reg.id) ? `<img class="region-img" src="${hintergrundBild(reg.id)}" alt="">` : ''}
      <p class="region-over">${reg.tage[0] === 1 ? 'Deine Reise beginnt in' : 'Du erreichst'}</p>
      <h2>${reg.name}</h2>
      <p>${reg.text}</p>
      <p class="region-facts">${sym('buch')} Wortfeld: <b>${reg.wortfeldName}</b><br>
      ${sym('kampf')} Am ${tagHeute(reg.tage[1])}. Tag wartet: <b>${boss.name}</b></p>
      <div class="row"><button class="btn primary big" data-act="go">Los geht's</button></div>
    </div>`, { go: () => { if (reg.dunkel) emit('tipp', { key: 'licht' }); else if (reg.mauer) emit('tipp', { key: 'mauer' }); next(); } }, 'region');
}

function showFate(next) {
  const f = playerCtx().fate;
  if (!f) { next(); return; }
  modal(`
    <p class="region-over">Die Schicksalsrune für deine Reise</p>
    <div class="big-emoji fate-rune">${sym('stern', 'gross')}</div>
    <h2>${f.name}</h2>
    <p class="fate-text">${f.text}</p>
    <p class="muted">Sie gilt für den ganzen Lauf. Im Info-Feld siehst du sie jederzeit.</p>
    <div class="row"><button class="btn primary big" data-act="go">Aufbrechen</button></div>`, { go: next });
}

// Ankunft in Hrossmark: Unterklasse aus zwei Angeboten passend zur Figur.
function chooseSubclass(next) {
  const h = hero();
  if (!h?.unterklassen?.length || G.run.unterklasse) { next(); return; }
  emit('tipp', { key: 'unterklasse' });
  const card = openModal(`
    <div class="enc-top">${h.name}</div>
    <h2>Wähle deinen Weg</h2>
    <p>${region().id === 'hrossmark' ? 'In Hrossmark' : `In ${region().name}`} lernst du dazu. Welche Unterklasse nimmst du?</p>
    <div class="enc-choices">${h.unterklassen.map((u) => `
      <button class="enc-choice" data-id="${u.id}">
        <span class="enc-emoji">${sym('kampf', 'gross')}</span><b>${u.name}</b>
        <span class="enc-reward">${u.text}</span>
      </button>`).join('')}
    </div>`, 'wide');
  card.querySelectorAll('[data-id]').forEach((b) => {
    b.onclick = () => {
      G.run.unterklasse = b.dataset.id;
      closeModal();
      toast(`Du bist jetzt ${h.unterklassen.find((u) => u.id === b.dataset.id).name}!`);
      next();
    };
  });
}

// ---------- Größen ----------

function layout() {
  computeCell();
  if (!$('game').hidden) render();
}

// Feldgröße aus Fenstergröße und aktueller Rucksackgröße.
function computeCell() {
  const w = window.innerWidth, h = window.innerHeight;
  const bag = G.run ? gridOf('bag') : { cols: 4, rows: 3 };
  const byW = (w - 416) / (bag.cols + CFG.storeCols); // rechts bleiben 230 px für die Info-Tafel
  const byH = (h - 280) / (Math.max(bag.rows, CFG.storeRows) + 1.1);
  cell = Math.max(52, Math.min(130, Math.floor(Math.min(byW, byH))));
  document.documentElement.style.setProperty('--cell', cell + 'px');
}

// ---------- Hilfsfunktionen ----------

const defOf = (ref) => (ref.src === 'shop' ? G.DEFS[G.run.shop[ref.slot].id] : G.DEFS[placedOf(ref.uid).id]);
const sameRef = (a, b) => a && b && a.src === b.src && a.uid === b.uid && a.slot === b.slot;

// ---------- Darstellung Tag ----------

function render() {
  if (!G.run) return;
  applyTheme();
  computeCell();
  bagInfo = evaluateBag(itemsIn('bag'), G.DEFS, playerCtx());
  renderTop();
  renderGrid('bag');
  renderGrid('store');
  renderShop();
  renderInfo();
  save();
  pruefeBuch();
  emit('render');
  setTimeout(checkMerges, 0);
}

// Neue Kombinationen im Rucksack oder Lager? → ins Buch der Wörter (mit kurzer Einblendung).
function pruefeBuch() {
  const neu = entdecke(G.PROFIL, entdeckungenIn(G.run, G.DEFS, G.BUCH));
  if (!neu.length) return;
  G.run.prog ||= {};
  (G.run.prog.neu ||= []).push(...neu);
  meldeNeu(neu);
  // Erfolge rund ums Buch („Wortsammler“) gleich melden
  for (const id of pruefeErfolge(G.PROFIL, fortschrittCtx())) meldeErfolg(G.ACH.erfolge.find((e) => e.id === id));
  saveProfil();
  emit('entdeckt', { ids: neu });
}

// In der Mine: eine Laterne für jede richtig gelöste Aufgabe des Tages
let lichtVorher = 0; // die neu angezündete Laterne leuchtet kurz auf
const lichtHtml = (run) => `<span class="licht" title="Jede richtig gelöste Aufgabe zündet eine Laterne an. Im Licht ist der Gegner schwächer.">${Array.from({ length: LICHT.max }, (_, i) => `<img src="${symbolPfad(i < lichtHeute(run) ? 'laterneAn' : 'laterneAus')}" alt=""${i >= lichtVorher && i < lichtHeute(run) ? ' class="neu"' : ''}>`).join('')}</span>`;

// In Aldamar: ein Stück Stadtmauer mit vier Lücken
let steineVorher = 0;
const mauerHtml = (run) => `<span class="mauer" title="Jede richtig gelöste Aufgabe setzt einen Stein in die Mauer. Jeder Stein schützt dich im nächsten Kampf.">${Array.from({ length: MAUER.max }, (_, i) => `<i class="${i < steineHeute(run) ? 'an' : ''}${i >= steineVorher && i < steineHeute(run) ? ' neu' : ''}"></i>`).join('')}</span>`;

function renderTop() {
  const run = G.run, reg = region();
  const c = playerCtx();
  $('stat-hero').innerHTML = `${hero() && figurBild(hero().id) ? `<img class="stat-bild" src="${figurBild(hero().id)}" alt="" style="filter:${skinGlanz(hero().id) || 'none'}">` : ''}${hero()?.kurz || ''}`;
  $('stat-hero').title = [c.unterklasse?.name, c.fate?.name].filter(Boolean).join(' · ');
  $('stat-hero').hidden = !hero();
  $('stat-day').innerHTML = `${sym('karte')}<span class="stat-gebiet">${reg.name}</span> ${run.wacht ? `<span class="stat-tag wacht">${sym('nacht')}Wacht ${run.wacht.nacht + 1}</span>` : `<span class="stat-tag">${sym('tag')}${tagHeute()}/${tageGesamt()}</span>`}${run.glut ? `<span class="stat-glut" title="Glutstufe">${sym('brand')}${run.glut}</span>` : ''}${run.dunkel ? lichtHtml(run) : run.mauer ? mauerHtml(run) : ''}`;
  $('game').style.setProperty('--dunkel', run.dunkel ? 1 - lichtHeute(run) / LICHT.max : 0);
  lichtVorher = lichtHeute(run);
  steineVorher = steineHeute(run);
  $('stat-hearts').innerHTML = sym('herz').repeat(Math.max(0, run.hearts)) + sym('herz', 'leer').repeat(herzenMax(run) - Math.max(0, run.hearts));
  $('stat-wins').innerHTML = `${sym('pokal')}${run.wins}`;
  beutelLeiste($('stat-beutel'), () => zeigeBeutel(render));
  syncGold();
  // Neu würfeln: Der Knopf zeigt immer den aktuellen Preis
  const wp = wuerfelPreis(run);
  $('btn-reroll').disabled = run.gold < wp;
  $('btn-reroll').querySelector('.price').innerHTML = `${wp} ${sym('gold', 'klein')}`;
  $('btn-reroll').classList.toggle('teuer', wp > WUERFEL.preis);
  renderHaendler();
}

function renderGrid(area) {
  const el = $('grid-' + area);
  const grid = gridOf(area);
  buildGrid(el, grid, cell);
  const placed = itemsIn(area);
  const els = drawItems(el, grid, placed, cell, area === 'bag' ? bagInfo : null, area);
  for (const p of placed) {
    const it = els[p.uid];
    it.dataset.src = area;
    it.dataset.uid = p.uid;
    if (sameRef(selected, { src: area, uid: p.uid })) it.classList.add('selected');
  }
}

function renderShop() {
  const run = G.run;
  const box = $('shop-slots');
  box.innerHTML = '';
  // Item-Größe im Laden an den verfügbaren Platz anpassen.
  // Jedes Fach ist so breit wie sein Angebot (1 oder 2 Felder) – so bleiben die Angebote groß, obwohl rechts der Händler steht.
  const n = run.shop.length;
  const felder = run.shop.reduce((sum, s) => sum + (s ? G.DEFS[s.id].w : 1), 0);
  const proFeld = (box.clientWidth - (n - 1) * 10 - n * 16) / felder;
  mini = Math.max(36, Math.floor(Math.min(proFeld, (box.clientHeight - 48) / 2, cell * 0.85)));
  document.documentElement.style.setProperty('--mini', mini + 'px');
  run.shop.forEach((s, i) => {
    const slot = document.createElement('div');
    slot.className = 'slot';
    if (!s) {
      slot.classList.add('empty');
      slot.textContent = run.tutorial ? '' : 'verkauft';
      box.append(slot);
      return;
    }
    const def = G.DEFS[s.id];
    slot.style.flex = `${def.w} 1 0`;
    const holder = document.createElement('div');
    holder.className = 'holder';
    // Kleine Gegenstände (ein Feld) größer zeichnen, damit man sie mit dem Finger gut trifft
    const gr = def.w === 1 && def.h === 1 ? Math.max(mini, Math.floor(Math.min(mini * 1.35, proFeld))) : mini;
    const it = itemEl(def, 0, gr);
    it.dataset.src = 'shop';
    it.dataset.slot = i;
    it.dataset.tut = 'laden-' + def.id;
    if (sameRef(selected, { src: 'shop', slot: i })) it.classList.add('selected');
    const preis = preisVon(run, def);
    if (run.gold < preis) it.classList.add('cant');
    holder.append(it);
    // Abzeichen sitzen an der Ecke des Items (Größe für CSS)
    holder.style.setProperty('--iw', `${def.w * gr}px`);
    holder.style.setProperty('--ih', `${def.h * gr}px`);
    // Sammeln: Besitzt du schon ein gleiches, wird es beim Kaufen sofort ★★ – das Item leuchtet.
    const n = canMerge(def) ? ownedCount(run, def.id) : 0;
    if (n > 0) {
      const badge = document.createElement('span');
      badge.className = 'collect almost';
      badge.dataset.tut = 'sammeln-' + def.id;
      badge.textContent = '1/2';
      holder.append(badge);
      it.classList.add('almost');
    }
    // Ketten-Symbol: ergibt mit etwas im Rucksack ein Kompositum
    const fern = playerCtx().fernsicht;
    const cp = compoundPartner(def, fern ? G.run.items.filter((p) => p.area !== 'neu') : itemsIn('bag'), G.DEFS, G.RECIPES);
    // Band über dem Angebot: „→ Eisdolch“. Antippen lässt den passenden Gegenstand aufleuchten.
    if (cp) {
      const band = document.createElement('button');
      band.className = 'komp-band';
      band.textContent = '→ ' + G.DEFS[cp.id].name;
      band.title = fern ? 'Ergibt mit etwas, das du besitzt, ein Kompositum' : 'Ergibt mit etwas in deinem Rucksack ein Kompositum';
      band.onpointerdown = (e) => e.stopPropagation();
      band.onclick = (e) => { e.stopPropagation(); partnerZeigen(cp.mit.id); };
      slot.prepend(band);
    }

    const price = document.createElement('div');
    price.className = 'price-tag' + (run.gold < preis ? ' cant' : '') + (preis < def.preis ? ' rabatt' : '');
    price.innerHTML = `${preis}${sym('gold')}`;
    if (n > 0) {
      price.classList.add('merge-hint');
      price.innerHTML = `${preis}${sym('gold')} <small>= ★★</small>`;
      price.title = 'Kaufen = sofort ★★';
    }

    const lock = document.createElement('button');
    lock.className = 'lock' + (s.locked ? ' on' : '');
    lock.innerHTML = sym('schloss');
    lock.setAttribute('aria-label', s.locked ? 'Reservierung aufheben' : 'Reservieren');
    lock.onclick = () => { s.locked = !s.locked; render(); };

    slot.append(holder, price, lock);
    box.append(slot);
  });
  baenderEinpassen(box);
}

const STAT_ROWS = [
  ['abklingzeit', `${sym('sanduhr')} Abklingzeit`, (v) => `${fmt(v)} s`],
  ['schaden', `${sym('kampf')} Schaden`, fmt],
  ['block', `${sym('block')} Block`, fmt],
  ['heilung', `${sym('heilung')} Heilung`, fmt],
  ['gift', `${sym('gift')} Gift`, (v) => `+${fmt(v)} je Treffer`],
  ['brand', `${sym('brand')} Brand`, (v) => `+${fmt(v)} je Treffer`],
  ['kaelte', `${sym('kaelte')} Kälte`, (v) => `${fmt(v)} s`],
  ['betaeubung', `${sym('betaeubung')} Betäubung`, (v) => `${fmt(v)} s`],
  ['regeneration', `${sym('heilung')} Heilung über Zeit`, (v) => `+${fmt(v)}`],
  ['glueck', `${sym('glueck')} Glück`, (v) => `${fmt(v)} %`],
  ['tempo', `${sym('tempo')} Tempo`, (v) => `+${fmt(v)} %`],
  ['leben', `${sym('herz')} Leben`, (v) => `+${fmt(v)}`],
  ['startblock', `${sym('block')} Startblock`, (v) => `+${fmt(v)}`],
];

const EXPLAIN = {
  gift: 'Gift schadet dem Gegner jede Sekunde und geht durch Block.',
  brand: 'Brand schadet jede Sekunde und wird dabei schwächer.',
  kaelte: 'Kälte macht die Items des Gegners langsamer.',
  betaeubung: 'Betäubung hält die Items des Gegners kurz ganz an.',
  regeneration: 'Heilung über Zeit heilt jede Sekunde und wird dabei schwächer.',
  glueck: 'Glück ist die Chance, dass ein Item doppelt wirkt.',
};

function renderInfo() {
  const box = $('info');
  box.innerHTML = '';
  if (selected && !refExists(selected)) selected = null;
  if (!selected) { renderSummary(box); return; }

  const base = defOf(selected);
  const inBag = selected.src === 'bag';
  const ana = inBag ? bagInfo.get(selected.uid) : null;
  const pl = selected.uid ? placedOf(selected.uid) : null;
  // Spruchrolle: Werte kommen aus dem geschmiedeten Satz
  const roh = pl?.spruch ? { ...base, ...pl.spruch.werte } : starDef(base, pl?.stern || 1, pl?.kraftStern || 1);
  const def = ana ? ana.def : roh;
  const s = sizeOf(base, 0);
  const rar = G.RAR[base.seltenheit] || {};

  const title = ana?.phrase
    ? `<span class="phrase">${ana.phrase}</span>`
    : `${base.artikel ? `<span class="art">${base.artikel}</span> ` : ''}${base.name}`;
  const icon = base.art === 'siegel'
    ? `<span class="seal-icon" style="--genus:${GENUS[base.genus].farbe}">${base.name}</span>`
    : `${iconHtml(base, 'info-img')}${base.abzeichen ? `<span class="badge">${abzeichenHtml(base)}</span>` : ''}`;
  box.insertAdjacentHTML('beforeend', `
    <div class="info-head">
      <div class="info-emoji">${icon}</div>
      <div>
        <div class="info-name${base.name.length > 10 ? ' lang' : ''}">${title}</div>
        <div class="info-rar" style="color:${istBegleiter(base) ? 'var(--gold-dunkel)' : rar.farbe}">${istBegleiter(base) ? 'Begleiter' : rar.name || ''} · ${s.w}×${s.h}${istBegleiter(base) ? '' : ` · ${artLabel(base)}`}</div>
      </div>
    </div>`);

  const ul = document.createElement('ul');
  ul.className = 'stats';
  for (const [key, label, f] of STAT_ROWS) {
    if (key === 'abklingzeit' && !def.abklingzeit) continue;
    if (!def[key]) continue;
    const diff = def[key] - ((ana?.base || roh)[key] || 0);
    const extra = Math.abs(diff) > 1e-9 ? ` <span class="${diff > 0 === (key !== 'abklingzeit') ? 'plus' : 'minus'}">(${diff > 0 ? '+' : '−'}${fmt(Math.round(Math.abs(diff) * 10) / 10)})</span>` : '';
    ul.insertAdjacentHTML('beforeend', `<li><span>${label}</span><b>${f(def[key])}${extra}</b></li>`);
  }
  if (ul.children.length) box.append(ul);

  const notes = [];
  if (!['siegel', 'rune', 'tasche', 'begleiter', 'spruch'].includes(base.art) && !base.abklingzeit) notes.push('Passiv: wirkt den ganzen Kampf, solange es im Rucksack liegt.');
  if (base.abklingzeit && base.tempo) notes.push('Tempo: Dieses Item lädt schneller auf.');
  if (base.aura?.tempo) notes.push(`Wirkt außerdem auf den ganzen Rucksack: +${base.aura.tempo} % Tempo.`);
  if (base.aura?.glueck) notes.push(`Wirkt außerdem auf den ganzen Rucksack: +${base.aura.glueck} % Glück.`);
  for (const k of Object.keys(EXPLAIN)) if (def[k]) notes.push(EXPLAIN[k]);
  for (const n of notes) box.insertAdjacentHTML('beforeend', `<p class="muted">${n}</p>`);
  for (const b of ana?.boni || []) box.insertAdjacentHTML('beforeend', `<p class="gram ok">${b}</p>`);
  const cursed = selected.uid && placedOf(selected.uid)?.fluch;
  if (cursed) box.insertAdjacentHTML('beforeend', `<p class="gram bad">Verflucht: Der Kobold hat den Namen falsch geschrieben („${cursed}“). Solange es im Rucksack liegt, kostet es dich zu Kampfbeginn 2 Leben.</p>`);

  if (base.art === 'tasche') {
    box.insertAdjacentHTML('beforeend', `<p class="gram">Wird außen an den Rucksack genäht: +${base.tasche.felder.length} Felder. Items aus dem Wortfeld <b>${G.WORTFELDER[base.wortfeld]}</b> darin wirken ${base.tasche.bonus} % stärker.</p>`);
  } else if (base.wortfeld) {
    box.insertAdjacentHTML('beforeend', `<p class="muted">${sym('buch')} Wortfeld: ${G.WORTFELDER[base.wortfeld] || base.wortfeld}</p>`);
  }
  if (ana?.tasche && !ana.tasche.ok) {
    box.insertAdjacentHTML('beforeend', `<p class="gram bad">✗ Liegt in der ${ana.tasche.def.name}, gehört aber nicht zum Wortfeld ${G.WORTFELDER[ana.tasche.def.wortfeld]} – kein Bonus.</p>`);
  }
  for (const n of collectNotes(base, selected)) box.insertAdjacentHTML('beforeend', n);
  const gram = grammarNotes(base, ana, selected);
  if (gram.length) {
    box.insertAdjacentHTML('beforeend', '<h3>Grammatik</h3>');
    for (const g of gram) box.insertAdjacentHTML('beforeend', `<p class="gram ${g.cls || ''}">${g.html}</p>`);
  }

  const actions = document.createElement('div');
  actions.className = 'actions';
  const btn = (text, fn, cls = '') => {
    const b = document.createElement('button');
    b.className = 'btn ' + cls;
    b.innerHTML = text;
    b.onclick = fn;
    actions.append(b);
    return b;
  };
  if (selected.src === 'shop') {
    const slot = selected.slot;
    const preis = preisVon(G.run, base);
    btn(`Kaufen <span class="price">${preis} ${sym('gold')}</span>`, () => buyAuto(slot), 'primary').disabled = G.run.gold < preis;
  } else {
    const uid = selected.uid;
    if (canRotate(base)) btn(isVerb(base) ? '⟳ Pfeil drehen' : '⟳ Drehen', () => rotateInPlace(uid));
    if (selected.src === 'bag') btn(`${sym('truhe')} Ins Lager`, () => moveAuto(uid, 'store'));
    else if (!istSockelTeil(base)) btn('In den Rucksack', () => moveAuto(uid, 'bag'));
    const sk = sockelVon(placedOf(uid));
    if (sk.siegel) btn(`Siegel „${G.DEFS[sk.siegel].genus}“ herausnehmen`, () => nimmHeraus(uid, 'siegel'));
    sk.runen.forEach((id, k) => btn(`Rune „${G.DEFS[id].name}“ herausnehmen`, () => nimmHeraus(uid, k)));
    if (!istBegleiter(base)) btn(`Verkaufen <span class="price">+${sellValue(G.DEFS[placedOf(uid).id], placedOf(uid).stern || 1)} ${sym('gold')}</span>`, () => sell(uid), 'danger');
    if (schmiedZiel(placedOf(uid), G.DEFS) && !G.run.tutorial) btn('<span class="amboss klein"></span> Schmied', () => zeigeSchmied(uid));
  }
  box.append(actions);
}

// Sternstufe, Sammelstand und mögliches Kompositum für das Info-Feld.
function collectNotes(base, ref) {
  const out = [];
  if (istBegleiter(base)) return [`<p class="gram">${base.text}</p>`];
  const p = ref.uid ? placedOf(ref.uid) : null;
  if (p?.spruch) return [`<p class="spruch-satz">${p.spruch.satz}</p>`, `<ul class="spruch-zeilen">${p.spruch.zeilen.map((z) => `<li>${z}</li>`).join('')}</ul>`];
  const stern = p?.stern || 1;
  if (canMerge(base, stern) && !isRune(base)) {
    const next = starDef(base, stern + 1);
    const keys = ['schaden', 'block', 'heilung', 'gift', 'brand', 'regeneration', 'tempo', 'leben', 'startblock'].filter((k) => base[k]);
    const vorschau = keys.slice(0, 3).map((k) => `${STAT_ROWS.find((r) => r[0] === k)[1]} ${fmt(next[k])}`).join(' · ');
    out.push(`<p class="gram star-line"><b class="star-big">${'★'.repeat(stern)}${'☆'.repeat(MAX_STERN - stern)}</b> Stufe ${stern} von ${MAX_STERN}<br>Zwei gleiche ergeben sofort ${'★'.repeat(stern + 1)} – ${fmt(STERN_FAKTOR[stern + 1])}-fache Wirkung${vorschau && !isVerb(base) ? `: ${vorschau}` : ''}</p>`);
  } else if (!isRune(base) && stern === MAX_STERN) {
    out.push(`<p class="gram star-line"><b class="star-big">★★★★</b> Höchste Stufe – legendär!</p>`);
  } else if (isRune(base) && base.steigerung) {
    out.push(`<p class="gram star-line">Zwei gleiche Runen werden sofort gesteigert: ${base.steigerung.komparativ} → ${base.steigerung.superlativ} → Krone</p>`);
  }
  if (ref.src === 'shop' && canMerge(base)) {
    if (ownedCount(G.run, base.id) > 0) out.push('<p class="gram ok"><b>1/2 – Du hast schon eins davon. Kaufen = sofort ★★!</b></p>');
    const c = compoundPartner(base, playerCtx().fernsicht ? G.run.items.filter((p) => p.area !== 'neu') : itemsIn('bag'), G.DEFS, G.RECIPES);
    if (c) out.push(`<p class="gram ok">Mit ${dativ(c.mit).replace(/^(dem|der) /, (m) => m === 'dem ' ? 'deinem ' : 'deiner ')} wird daraus sofort: <b>${fullName(G.DEFS[c.id])}</b></p>`);
  }
  return out;
}

function artLabel(d) {
  return {
    traeger: 'Nomen · Träger', nomen: 'Nomen', kraft: 'Nomen · Kraft', kompositum: 'Kompositum',
    verb: 'Verb', siegel: 'Artikel-Siegel', rune: 'Adjektiv-Rune', tasche: 'Tasche', spruch: 'Satz',
  }[d.art] || '';
}

const dativ = (d) => fullName(d).replace(/^der /, 'dem ').replace(/^die /, 'der ').replace(/^das /, 'dem ');

// Erklärungen zu Genus, Siegeln, Runen und Komposita für das Info-Feld.
// Der Satz einer Verb-Rolle zum Gegenstand, wie er jetzt ist (gemerkte Person und Vorlage).
function rollenSatz(base, ana, ref) {
  const v = ana?.verb;
  const s = ref?.uid ? placedOf(ref.uid)?.satz : null;
  if (!v?.subjekt || !s?.person) return v?.satz;
  return verbSatz({ verbDef: base, subjDef: v.subjekt.def, stern: v.subjekt.stern, defs: G.DEFS, ws: wortschatz(), person: s.person, figur: s.figur, vorlage: s.vorlage }).satz;
}

function grammarNotes(base, ana, ref) {
  const out = [];
  const where = ref.src === 'bag' ? '' : ' (wirkt nur im Rucksack)';
  const bag = itemsIn('bag');

  if (isNoun(base)) {
    out.push({ html: `${genusChip(base.artikel)} <b>${base.name}</b> – Genus ${GENUS[base.artikel].name}` });
  }
  if (isVerb(base) && base.formen) {
    const v = ana?.verb;
    out.push({ html: `Verben sagen, was passiert. Dreh den Pfeil der Rolle auf einen Gegenstand – damit handelt deine Figur.` });
    if (v?.status === 'ok') out.push({ cls: 'ok', html: `✓ <b>„${rollenSatz(base, ana, ref)}“</b> Die Rolle wirkt voll.${v.bonus ? ` ${v.bonus}!` : ''}` });
    else if (v?.status === 'falsch') out.push({ cls: 'bad', html: `✗ Richtig wäre: „${rollenSatz(base, ana, ref)}“. Die Rolle wirkt nur halb – zeig mit ihr auf einen anderen Gegenstand für einen neuen Versuch.` });
    else if (v?.status === 'offen') out.push({ cls: 'bad', html: 'Gleich fragt das Spiel nach der richtigen Form.' });
    else if (ana) out.push({ cls: 'bad', html: '✗ Der Pfeil zeigt auf kein Nomen. Ohne Subjekt wirkt die Rolle nur halb. Tippe zweimal, um sie zu drehen.' });
  }
  if (base.art === 'kompositum') {
    const k = G.DEFS[base.teile.kraft], t = G.DEFS[base.teile.traeger];
    out.push({ html: `${k.name} + ${t.name} = ${base.name}. Das letzte Wort bestimmt den Artikel: ${fullName(t)} → ${fullName(base)}.` });
    const ks = ref.uid ? placedOf(ref.uid)?.kraftStern || 1 : 1;
    if (ks > 1) out.push({ cls: 'ok', html: `Aus einem ${'★'.repeat(ks)}-Kristall: Die Kraft wirkt ${fmt(STERN_FAKTOR[ks])}-fach.` });
    if (ref.uid && ks < MAX_STERN) out.push({ html: `Zieh noch einen ${ks > 1 ? '★'.repeat(ks) + '-' : ''}${k.name}-Kristall darauf, dann steigt die Kraft auf ${'★'.repeat(ks + 1)}.` });
  }
  if (base.art === 'kraft') {
    const fus = null, wrong = null; // Kristalle werden auf den Träger gezogen (kein Legen nebeneinander mehr)
    if (fus) {
      out.push({ cls: 'ok', html: `✓ Liegt richtig: ${base.name} + ${G.DEFS[fus.traeger.id].name} = <b>${G.DEFS[fus.id].name}</b>. Zieh den Kristall noch einmal hierher, dann verbinden sich beide.` });
    } else if (wrong) {
      const t = G.DEFS[wrong.id];
      out.push({ cls: 'bad', html: `✗ Liegt rechts neben oder unter ${dativ(t)}. So entstünde „${t.name}${base.name.toLowerCase()}“. Das Bestimmungswort steht vorne: Lege ${fullName(base)} links neben oder über das Item.` });
    } else {
      out.push({ html: `Zieh ${fullName(base)} auf einen Träger (Schwert, Bogen, Schild …). Dann entsteht sofort das Kompositum.` });
    }
  }
  if (base.art === 'siegel') {
    const bonus = Math.round((playerCtx().siegelBonus ?? SIEGEL_BONUS) * 100);
    out.push({ html: `Zieh es auf ein Nomen, das „${base.genus}“ heißt: Im Artikel-Sockel gibt es +${bonus} % Wirkung.` });
  }
  if (isRune(base)) {
    const parts = Object.entries(base.adjektiv.bonus || {}).map(([k, v]) => {
      const label = STAT_ROWS.find((r) => r[0] === k)?.[1].replace(/<[^>]*>/g, '').trim() || k; // nur der Name, ohne Symbol-Bild
      return k === 'tempo' ? `+${fmt(v)} % ${label}` : `+${fmt(v)} ${label}`;
    });
    if (base.adjektiv.bonusProzent) parts.push(`alle Wirkungen +${base.adjektiv.bonusProzent} %`);
    out.push({ html: `Zieh sie auf ein passendes Nomen (${base.adjektiv.passtText}) – sie kommt in den Adjektiv-Sockel. Wirkung: ${parts.join(', ')}.` });
    const b0 = G.DEFS[runeBase(base)];
    if (b0.steigerung) {
      const lv = base.stufe || 1;
      out.push({ html: `Steigerung: ${b0.name} → ${b0.steigerung.komparativ} → ${b0.steigerung.superlativ}. ${lv >= 4 ? 'Das ist die höchste Stufe: der Superlativ mit Krone.' : lv === 3 ? 'Superlativ! Noch eine gleiche Rune, dann bekommt sie die Krone.' : 'Zwei gleiche Runen werden sofort gesteigert.'}` });
    }
  }
  if (ana && isNoun(base)) {
    if (ana.siegel.some((s) => s.ok)) out.push({ cls: 'ok', html: `✓ Siegel ${genusChip(base.artikel)} im Sockel: mehr Wirkung` });
    if (ana.adjektive.length) out.push({ cls: 'ok', html: `✓ Im Sockel: <b>${ana.phrase}</b>` });
  }
  // Sockel-Übersicht für alle Nomen (auch im Lager)
  if (isNoun(base) && ref.uid) {
    const p = placedOf(ref.uid), s = sockelVon(p), pl = sockelPlaetze(base, p.stern || 1, extraRunen());
    const adj = Array.from({ length: pl.runen }, (_, k) => (s.runen[k] ? 'belegt' : 'frei'));
    out.push({ html: `<b>Sockel:</b> Artikel ${s.siegel ? 'belegt' : 'frei'} · ${adj.length > 1 ? adj.map((x, k) => `Adjektiv ${k + 1} ${x}`).join(' · ') : `Adjektiv ${adj[0]}`}`
      + (s.siegel && s.runen.length >= pl.runen ? '' : '<br><small>Zieh ein passendes Siegel oder eine Rune auf diesen Gegenstand.</small>') });
  }
  return out;
}

function refExists(ref) {
  if (ref.src === 'shop') return !!G.run.shop[ref.slot];
  const p = placedOf(ref.uid);
  return !!p && p.area === ref.src;
}

function renderSummary(box) {
  const run = G.run;
  const ctx = playerCtx();
  const bag = itemsIn('bag').map((p) => bagInfo.get(p.uid).def);
  let leben = baseHp(run.day) + (ctx.leben || 0), startblock = 0, tempo = ctx.tempo || 0, glueck = ctx.glueck || 0;
  const perSec = { schaden: 0, block: 0, heilung: 0, gift: 0, brand: 0 };
  for (const d of bag) {
    leben += d.leben || 0;
    startblock += d.startblock || 0;
    if (!d.abklingzeit) { tempo += d.tempo || 0; glueck += d.glueck || 0; }
    tempo += d.aura?.tempo || 0;
    glueck += d.aura?.glueck || 0;
  }
  for (const d of bag) {
    if (!d.abklingzeit) continue;
    const speed = (1 + tempo / 100) * (1 + (d.tempo || 0) / 100);
    for (const k in perSec) perSec[k] += ((d[k] || 0) / d.abklingzeit) * speed;
  }
  const rows = [
    [`${sym('herz')} Leben`, ctx.lebenProzent ? Math.round(leben * (1 + ctx.lebenProzent / 100)) : leben],
    [`${sym('block')} Startblock`, startblock],
    [`${sym('tempo')} Tempo`, `+${tempo} %`],
    [`${sym('kampf')} Schaden pro s`, fmt(perSec.schaden)],
    [`${sym('block')} Block pro s`, fmt(perSec.block)],
    [`${sym('heilung')} Heilung pro s`, fmt(perSec.heilung)],
  ];
  if (!artefakteFrei(G.PROFIL) && !run.wacht) { // erste Reise: nur das Wichtigste
    rows.splice(0, rows.length, rows[0], [`${sym('kampf')} Schaden pro s`, fmt(perSec.schaden)], [`${sym('block')} Block`, `${startblock} + ${fmt(perSec.block)} pro s`]);
  } else {
  if (glueck) rows.push([`${sym('glueck')} Glück`, `${glueck} %`]);
  if (perSec.gift) rows.push([`${sym('gift')} Gift pro s`, fmt(perSec.gift)]);
  if (perSec.brand) rows.push([`${sym('brand')} Brand pro s`, fmt(perSec.brand)]);
  }

  const reg = region();
  const boss = G.ENEMIES.find((e) => e.id === reg.boss);
  box.innerHTML = `
    <h2>Dein Rucksack</h2>
    ${ctx.hero ? `<p class="gram">${figurBild(ctx.hero.id) ? `<img class="gram-bild" src="${figurBild(ctx.hero.id)}" alt="">` : ''}<b>${ctx.hero.kurz || ctx.hero.name}</b>: ${ctx.hero.staerke}</p>` : ''}
    ${ctx.unterklasse ? `<p class="gram"><b>${ctx.unterklasse.name}</b>: ${ctx.unterklasse.text}</p>` : ''}
    ${ctx.fate ? `<p class="gram">${sym('stern')} <b>Schicksalsrune</b>: ${ctx.fate.text}</p>` : ''}
    ${artefaktLeiste(run)}
    <ul class="stats">${rows.map(([a, b]) => `<li><span>${a}</span><b>${b}</b></li>`).join('')}</ul>
    ${run.wacht ? (istWaechter(run.wacht.nacht + 1) ? `<p class="gram bad">${sym('kampf')} <b>Heute Nacht: ein Wächter!</b> Besiegst du ihn, bekommst du einen Runenbeutel.</p>` : `<p class="muted">${sym('kampf')} Nächster Wächter in Nacht ${Math.ceil((run.wacht.nacht + 1) / WACHT.waechterAlle) * WACHT.waechterAlle}</p>`)
      : run.day === reg.tage[1] ? `<p class="gram bad">${sym('kampf')} <b>Heute Nacht: ${boss.name}!</b></p>` : `<p class="muted">${sym('kampf')} ${boss.name} am ${tagHeute(reg.tage[1])}. Tag</p>`}
    <p class="muted">${run.wacht ? `${sym('nacht')} Endlos-Wacht · Rekord: ${G.PROFIL.wachtRekord || 0}` : tagHeute() < tageGesamt() ? `${sym('tag')} Morgen +${income(run.day + 1) + (run.goldBonus || 0)} ${sym('gold')}` : 'Letzter Tag der Reise!'}</p>`;
  artefaktLeisteAn(box);
}

// ---------- Aktionen ----------

// ---------- Händler-Vertrauen ----------

// Eine Laterne pro Stufe: angezündet bis zur jetzigen Stufe (Bilder aus assets/ui/symbole/)
const laternen = (stufe) => Array.from({ length: HAENDLER.max }, (_, i) => `<img class="laterne${i < stufe ? ' an' : ''}" src="${symbolPfad(i < stufe ? 'laterneAn' : 'laterneAus')}" alt="" draggable="false">`).join('');
const SPERRE_TEXT = { max: 'Höchste Stufe', heute: 'morgen' };

// Laternen am Stand (eine pro Stufe) und der Knopf mit Preis
function renderHaendler() {
  const run = G.run, stufe = haendlerStufe(run), sperre = vertrauenSperre(run);
  const box = $('haendler-stufe');
  box.innerHTML = laternen(stufe);
  box.title = `Händler-Vertrauen: Stufe ${stufe} von ${HAENDLER.max}`;
  const knopf = $('btn-vertrauen');
  knopf.disabled = !!sperre; // im Tutorial bleibt er bedienbar, kauft aber nichts (onVertrauen)
  knopf.querySelector('.price').innerHTML = SPERRE_TEXT[sperre] || `${vertrauenKosten(run)} ${sym('gold', 'klein')}`;
  knopf.classList.toggle('gesperrt', sperre === 'max' || sperre === 'heute');
  // Erste-Mal-Tipp zum Schmied, sobald er sich für einen Gegenstand im Rucksack leisten lässt
  if (!run.tutorial && run.day >= 2 && $('modal').hidden
    && itemsIn('bag').some((p) => !schmiedSperre(run, p, G.DEFS))) emit('tipp', { key: 'schmied' });
}

// Tafel beim Antippen der Laternen: Was bringt die aktuelle, was die nächste Stufe? (in Worten, ohne Prozente)
function zeigeHaendler() {
  const run = G.run, stufe = haendlerStufe(run), sperre = vertrauenSperre(run), kosten = vertrauenKosten(run);
  const hinweis = { max: 'Der Händler vertraut dir voll und ganz.', heute: 'Heute hat der Händler dir schon mehr vertraut – morgen wieder.',
    gold: `Dir fehlen noch ${(kosten || 0) - run.gold} Gold.` }[sperre] || 'Der jetzige Laden bleibt – ab dem nächsten Neu-Würfeln und dem nächsten Tag gilt die neue Stufe.';
  modal(`
    <h2>Händler-Vertrauen</h2>
    <div class="haendler-gross">${laternen(stufe)}</div>
    <div class="haendler-stufen">
      <p class="pergament"><b>Jetzt – Stufe ${stufe}</b><br>${HAENDLER.texte[stufe]}</p>
      ${stufe < HAENDLER.max ? `<p class="pergament naechste"><b>Stufe ${stufe + 1}</b><br>${HAENDLER.texte[stufe + 1]}</p>` : ''}
    </div>
    <p class="muted">${hinweis} Höchstens eine Stufe pro Tag; jeder Lauf beginnt wieder bei Stufe 1.</p>
    <div class="row">
      ${stufe < HAENDLER.max ? `<button class="btn primary" data-act="mehr" ${sperre || run.tutorial ? 'disabled' : ''}>Vertrauen erhöhen · ${kosten} ${sym('gold', 'klein')}</button>` : ''}
      <button class="btn" data-act="close">Schließen</button>
    </div>`, { mehr: onVertrauen });
  emit('haendlerTafel');
}

function onVertrauen() {
  const run = G.run;
  if (run.tutorial) { toast('Im Tutorial schaust du es dir nur an.'); return; }
  const sperre = vertrauenSperre(run);
  if (sperre === 'gold') { toast(`Dir fehlen noch ${vertrauenKosten(run) - run.gold} Gold.`); return; }
  if (!vertrauenErhoehen(run)) return;
  bump('stat-gold');
  haendlerSagt('vertrauen');
  render();
  // Belohnung: Der Stand leuchtet auf, die neue Laterne geht an
  const neu = $('haendler-stufe').querySelectorAll('.laterne')[run.haendler - 1];
  neu?.classList.add('neu');
  $('shop').classList.remove('stand-leuchtet');
  void $('shop').offsetWidth;
  $('shop').classList.add('stand-leuchtet');
  setTimeout(() => $('shop').classList.remove('stand-leuchtet'), 1400);
  toast(`Der Händler vertraut dir mehr – Stufe ${run.haendler}!`);
  emit('vertrauen', { stufe: run.haendler });
}

// ---------- Schmied ----------

// Amboss antippen: mit ausgewähltem Gegenstand gleich zur Tafel, sonst kurz erklären
function onAmboss() {
  if (G.run.tutorial) { toast('Den Schmied lernst du später kennen.'); return; }
  if (selected && selected.src !== 'shop') { zeigeSchmied(selected.uid); return; }
  toast('Zieh einen Gegenstand aus Rucksack oder Lager auf den Amboss.');
}

// Werte eines Gegenstands auf einer Stufe (bei Runen: die nächste Steigerung) für den Vergleich
function schmiedWerte(p, ziel) {
  const d = G.DEFS[p.id];
  if (isRune(d)) {
    const id = ziel > (d.stufe || 1) ? nextLevelId(d) : d.id;
    return { def: G.DEFS[id], stern: G.DEFS[id].stufe || 1 };
  }
  return { def: starDef(d, ziel, p.kraftStern || 1), stern: ziel };
}

const SCHMIED_TEXT = {
  art: 'Artikel-Siegel und Taschen kann der Schmied nicht aufwerten.',
  max: '★★★★ (legendär) gibt es nur durch Verbinden.',
  heute: 'Der Schmied hat heute schon gearbeitet – morgen wieder.',
};

function zeigeSchmied(uid) {
  const run = G.run, p = placedOf(uid);
  if (!p) return;
  const d = G.DEFS[p.id];
  const sperre = schmiedSperre(run, p, G.DEFS);
  if (sperre === 'art' || sperre === 'max') { toast(SCHMIED_TEXT[sperre]); return; }
  const ziel = schmiedZiel(p, G.DEFS), preis = schmiedPreis(p, G.DEFS);
  const jetzt = schmiedWerte(p, ziel - 1), danach = schmiedWerte(p, ziel);
  const keys = STAT_ROWS.filter(([k]) => k !== 'abklingzeit' && (jetzt.def[k] || danach.def[k])).slice(0, 4);
  const sterne = (n) => `<b class="schmied-sterne">${'★'.repeat(n)}${'☆'.repeat(MAX_STERN - n)}</b>`;
  const spalte = (w, cls) => `<div class="schmied-seite pergament ${cls}">
      <span class="schmied-bild">${iconHtml(w.def, 'ic')}</span><b class="schmied-name">${w.def.name}</b>${sterne(w.stern)}
      <ul class="stats">${keys.map(([k, label, f]) => `<li><span>${label}</span><b>${w.def[k] ? f(w.def[k]) : '–'}</b></li>`).join('')}</ul>
    </div>`;
  const hinweis = sperre === 'heute' ? SCHMIED_TEXT.heute : sperre === 'gold' ? `Dir fehlen noch ${preis - run.gold} Gold.` : '';
  modal(`
    <h2><span class="amboss"></span> Schmied</h2>
    <p>Der Schmied macht deinen Gegenstand eine Stufe stärker – ganz ohne zweites Exemplar. Vorher kommt eine Aufgabe.</p>
    <div class="schmied-vergleich">${spalte(jetzt, 'jetzt')}<span class="schmied-pfeil">➜</span>${spalte(danach, 'danach')}</div>
    ${hinweis ? `<p class="schmied-hinweis">${hinweis}</p>` : `<p class="muted">Höchstens einmal pro Tag. Bei „Abbrechen“ bezahlst du nichts.</p>`}
    <div class="row">
      <button class="btn primary" data-act="los" ${sperre ? 'disabled' : ''}>Aufwerten · ${preis} ${sym('gold', 'klein')}</button>
      <button class="btn" data-act="close">Abbrechen</button>
    </div>`, { los: () => schmieden(uid) }, 'schmied-karte');
  emit('schmiedTafel');
}

// Die passende Aufgabe wie beim Verbinden (Mehrzahl, Steigerung, Präteritum …); erst danach wird bezahlt.
async function schmieden(uid) {
  const run = G.run, p = placedOf(uid);
  const d = G.DEFS[p.id];
  const ziel = schmiedZiel(p, G.DEFS);
  const art = isRune(d) ? 'rune' : d.art === 'verb' ? 'verb' : 'nomen';
  const kopf = `<span class="quick-eq"><span class="amboss klein"></span>${iconHtml(d, 'ic small')}<b>➜</b><em class="goal-stars">${'★'.repeat(ziel)}</em></span>`;
  const r = await frageImSpiel({ art, bereich: stufenBereich(ziel), anker: itemNode(uid), beteiligt: [itemNode(uid)], kopf,
    itemWort: art === 'nomen' ? d.name : null, nein: 'Abbrechen' });
  if (!r.richtig) { toast('Abgebrochen – du hast nichts bezahlt.'); render(); return; }
  if (!schmiedAufwerten(run, p, G.DEFS)) { toast(`Zu wenig Gold – dir fehlen ${schmiedPreis(p, G.DEFS) - run.gold}.`); render(); return; }
  if (r.glanz) p.glanz = 1;
  bump('stat-gold');
  selected = { src: p.area, uid };
  render();
  itemNode(uid)?.classList.add('pulse');
  toast(`Der Schmied hat ${G.DEFS[p.id].name} auf ${'★'.repeat(ziel)} gebracht!`);
  emit('geschmiedet', { id: p.id, stern: ziel });
}

function onReroll() {
  // Im Tutorial bleibt der Laden fest
  if (G.run.tutorial) { toast('Im Tutorial bleibt der Laden, wie er ist.'); return; }
  if (!reroll(G.run, G.ITEMS, G.REGIONS)) { toast('Zu wenig Gold'); return; }
  if (G.run.wuerfe === WUERFEL.billig) {
    // Beim ersten Mal erklärt es Fenwick, sonst ein kurzer Hinweis
    emit('tipp', { key: 'wuerfeln' });
    if (!document.getElementById('tip-bubble')) toast(`Ab jetzt kostet Neu würfeln ${WUERFEL.teuer} Gold.`);
  }
  if (selected?.src === 'shop') selected = null;
  bump('stat-gold');
  haendlerSagt('wuerfeln');
  render();
}

function buyAuto(slot) {
  const def = G.DEFS[G.run.shop[slot].id];
  if (G.run.gold < preisVon(G.run, def)) { toast('Zu wenig Gold'); haendlerSagt('arm'); return; }
  if (def.art === 'tasche') { buyTasche(slot); return; }
  // Rucksack, sonst Lager – und ist alles voll, aber ein gleiches da, wird es trotzdem sofort verbunden.
  const p = placeNew(G.run, G.DEFS, def.id);
  if (!p) { toast('Kein Platz mehr – verkaufe etwas'); return; }
  if (p.area === 'store') toast('Rucksack voll – ins Lager gelegt');
  paid(slot, p);
}

// Kauf an eine bestimmte Stelle (Ziehen aus dem Laden). mit: uid eines gleichen Items, auf das es fällt.
function buy(slot, area, spot, mit = null) {
  const def = G.DEFS[G.run.shop[slot].id];
  const p = placeNew(G.run, G.DEFS, def.id, mit ? { area: 'neu', x: 0, y: 0 } : { area, ...spot });
  paid(slot, p, mit);
}

function paid(slot, p, mit = null) {
  const run = G.run;
  const def = G.DEFS[p.id];
  const preis = preisVon(run, def), rabatt = preis < def.preis;
  run.gold -= preis;
  if (rabatt) run.rabatt--;
  run.shop[slot] = null;
  selected = run.tutorial || p.area === 'neu' ? null : { src: p.area, uid: p.uid }; // im Tutorial zeigt erst das Antippen die Infos
  bump('stat-gold');
  haendlerSagt('kauf');
  // Gibt es schon ein gleiches? Dann verbinden sie sich sofort.
  pruefe(mit ? { uid: p.uid, mit, kauf: { slot, id: def.id, preis, rabatt } } : { uid: p.uid, paar: true, kauf: { slot, id: def.id, preis, rabatt } });
  render();
}

// Taschen liegen nicht im Raster: Sie werden außen an den Rucksack genäht.
function buyTasche(slot) {
  const run = G.run;
  const def = G.DEFS[run.shop[slot].id];
  if (run.gold < def.preis) { toast('Zu wenig Gold'); render(); return; }
  run.gold -= def.preis;
  run.shop[slot] = null;
  attachTasche(run, def);
  selected = null;
  bump('stat-gold');
  toast(`${def.name} angenäht: +${def.tasche.felder.length} Felder!`);
  render();
}

// Ritterin Ysolde: ein Adjektiv-Sockel mehr
const extraRunen = () => ((playerCtx().runenZiele || 1) >= 2 ? 1 : 0);

// Siegel oder Rune (aus Laden oder Lager) in ein Nomen einsetzen. Vorher die Aufgabe wie beim Verbinden;
// beim ersten Versuch richtig glänzt der Gegenstand. Abbrechen: nichts passiert (ein Kauf wird nicht bezahlt).
async function setzeEin(ref, hostUid) {
  const run = G.run, host = placedOf(hostUid);
  const id = ref.src === 'shop' ? run.shop[ref.slot].id : placedOf(ref.uid).id;
  const d = G.DEFS[id], hd = G.DEFS[host.id];
  if (!run.tutorial) {
    const kopf = `<span class="quick-eq">${iconHtml(d, 'ic small')}<b>➜</b>${iconHtml(hd, 'ic small')}</span>`;
    const r = await frageImSpiel({ art: d.art === 'siegel' ? 'siegel' : 'rune', bereich: stufenBereich(sternVon(host) + 1), anker: itemNode(hostUid),
      beteiligt: [itemNode(hostUid)], kopf, itemWort: null, nein: 'Nicht einsetzen' });
    if (r.abgebrochen) { render(); return; }
    if (r.glanz) host.glanz = 1;
  }
  let teil;
  if (ref.src === 'shop') {
    const preis = preisVon(run, d);
    if (run.gold < preis) { toast('Zu wenig Gold'); render(); return; }
    run.gold -= preis;
    if (preis < d.preis) run.rabatt--;
    run.shop[ref.slot] = null;
    bump('stat-gold');
    teil = { uid: -1, id };
  } else teil = placedOf(ref.uid);
  einsetzen(run, host, teil, G.DEFS);
  selected = { src: host.area, uid: hostUid };
  render();
  itemNode(hostUid)?.classList.add('pulse');
  const phrase = bagInfo.get(hostUid)?.phrase;
  toast(phrase ? `Eingesetzt: ${phrase}` : `${d.name} eingesetzt`);
  emit('eingesetzt', { id, ziel: host.id });
}

// Beim Ziehen: passende Träger (für Kristalle) und passende freie Sockel (für Siegel und Runen) leuchten,
// unpassende Nomen werden ausgegraut.
function zieleZeigen(def) {
  const kristall = !!G.RECIPES.komposita.kraefte[def.id];
  const teil = istSockelTeil(def);
  if (!kristall && !teil) return;
  const gezogen = drag?.ref?.uid ? placedOf(drag.ref.uid) : { id: def.id };
  for (const p of G.run.items.filter((q) => q.area === 'bag' || q.area === 'store')) {
    const el = itemNode(p.uid);
    if (!el) continue;
    if (!G.run.tutorial && innenSteigern(gezogen, p, G.DEFS)) { el.classList.add('ziel-passt'); continue; } // dasselbe steckt schon darin: steigern
    if (kristall) { if (kompositumAus({ id: def.id }, p, G.DEFS, G.RECIPES)) el.classList.add('ziel-passt'); continue; }
    if (!isNoun(G.DEFS[p.id])) continue;
    const ok = kannEinsetzen(p, G.DEFS, def.id, extraRunen()).ok;
    el.classList.add(ok ? 'ziel-passt' : 'ziel-nein');
    if (ok) el.querySelector(`.mulde.${def.art === 'siegel' ? 'artikel' : 'adjektiv'}:not(.voll)`)?.classList.add('leuchtet');
  }
}

// Den Partner eines Kompositums im Rucksack (oder Lager) kurz aufleuchten lassen
function partnerZeigen(id) {
  const p = G.run.items.find((q) => q.id === id && q.area === 'bag') || G.run.items.find((q) => q.id === id && q.area === 'store');
  const el = p && itemNode(p.uid);
  if (!el) return;
  el.classList.add('ziel-passt', 'pulse');
  setTimeout(() => el.classList.remove('ziel-passt', 'pulse'), 1600);
}

// Kristall auf einen Träger gezogen (aus Laden, Lager oder Rucksack): Aufgabe, dann sofort das Kompositum.
// Aus dem Laden wird er dabei gekauft; bei „Nicht verbinden“ wird der Kauf zurückgenommen.
function aufTraeger(ref, traegerUid, wie = 'auf') {
  const run = G.run;
  let uid = ref.uid, kauf = null;
  if (ref.src === 'shop') {
    const def = G.DEFS[run.shop[ref.slot].id];
    const preis = preisVon(run, def), rabatt = preis < def.preis;
    if (run.gold < preis) { toast('Zu wenig Gold'); render(); return; }
    const p = placeNew(run, G.DEFS, def.id, { area: 'neu', x: 0, y: 0 });
    run.gold -= preis;
    if (rabatt) run.rabatt--;
    run.shop[ref.slot] = null;
    bump('stat-gold');
    kauf = { slot: ref.slot, id: def.id, preis, rabatt };
    uid = p.uid;
  }
  if (wie === 'auf') emit('aufTraeger', { kraft: placedOf(uid).id, traeger: placedOf(traegerUid).id });
  pruefe({ uid, [wie]: traegerUid, kauf });
  render();
}

// Siegel oder Rune aus dem Sockel ins Lager zurücklegen
function nimmHeraus(uid, wo) {
  const run = G.run, host = placedOf(uid);
  const id = sockelVon(host)[wo === 'siegel' ? 'siegel' : 'runen'][wo === 'siegel' ? 0 : wo];
  const spot = findSpot(itemsIn('store'), G.DEFS, G.DEFS[id || sockelVon(host).siegel], gridOf('store'));
  if (!spot) { toast('Kein Platz im Lager'); return; }
  const raus = herausnehmen(host, wo);
  run.items.push({ uid: run.nextUid++, id: raus, area: 'store', ...spot, rot: 0 });
  render();
}

function sell(uid) {
  const p = placedOf(uid);
  const def = G.DEFS[p.id];
  if (istBegleiter(def)) { toast(`${fullName(def)} bleibt bei dir – Begleiter verkauft man nicht.`); render(); return; }
  // Eingesetzte Siegel und Runen bleiben: Sie kommen ins Lager (ohne Platz gehen sie mit)
  const s = sockelVon(p);
  for (const id of [s.siegel, ...s.runen].filter(Boolean)) placeNew(G.run, G.DEFS, id);
  const wert = sellValue(def, p.stern || 1);
  G.run.items = G.run.items.filter((i) => i !== p);
  G.run.gold += wert;
  selected = null;
  toast(`${fullName(def)} verkauft: +${wert} Gold`);
  haendlerSagt('verkauf');
  bump('stat-gold');
  render();
}

function moveAuto(uid, area) {
  const p = placedOf(uid);
  const spot = findSpot(itemsIn(area), G.DEFS, G.DEFS[p.id], gridOf(area));
  if (!spot) { toast(area === 'bag' ? 'Kein Platz im Rucksack' : 'Kein Platz im Lager'); return; }
  Object.assign(p, { area, ...spot });
  selected = { src: area, uid };
  pruefe({ uid });
  render();
}

function rotateInPlace(uid) {
  const p = placedOf(uid);
  const def = G.DEFS[p.id];
  if (!canRotate(def)) return;
  const rot = nextRot(def, p.rot || 0);
  pruefe({ uid }); // gedreht kann ein Kristall jetzt richtig an einem Träger liegen
  const grid = gridOf(p.area);
  const others = itemsIn(p.area, uid);
  for (const [dx, dy] of [[0, 0], [-1, 0], [0, -1], [-1, -1], [1, 0], [0, 1]]) {
    if (canPlace(others, G.DEFS, def, p.x + dx, p.y + dy, rot, grid)) {
      Object.assign(p, { x: p.x + dx, y: p.y + dy, rot });
      render();
      emit('drehen', { id: p.id });
      return;
    }
  }
  toast('Kein Platz zum Drehen');
  document.querySelector(`.item[data-uid="${uid}"]`)?.classList.add('shake');
}

function onFight() {
  if (!itemsIn('bag').length) {
    modal(`
      <div class="big-emoji">${sym('truhe', 'gross')}</div>
      <h2>Dein Rucksack ist leer</h2>
      <p>Ohne Items im Rucksack kannst du nicht kämpfen. Items im Lager wirken nicht.</p>
      <div class="row"><button class="btn primary" data-act="close">Zurück</button></div>`);
    return;
  }
  selected = null;
  const los = () => { startNight(battleOver); emit('kampfStart'); };
  if (G.run.tutorial) { los(); return; } // im Tutorial führt Fenwick ohne Pause weiter
  // Erst bricht die Nacht herein, dann beginnt der Kampf
  const reg = region(), boss = G.run.day === reg.tage[1] ? G.ENEMIES.find((e) => e.id === reg.boss) : null;
  zeigeUebergang('nacht', nachtText(reg.name, boss?.name), hintergrundBild(reg.id), los);
}

// Menü: oben der Stand, dann die drei großen Knöpfe, darunter gleich große Symbolknöpfe, der Schalter für die
// Erste-Mal-Tipps und ganz unten klein „Neu beginnen“. Im Kampf ist der Kampf so lange angehalten.
function openMenu(imKampf = false) {
  const run = G.run, l = run.lernen;
  const zurueck = () => openMenu(imKampf);
  const knopf = (act, symbol, text) => `<button class="btn menue-symbol" data-act="${act}">${sym(symbol, 'gross')}<span>${text}</span></button>`;
  modal(`
    <h2>Menü</h2>
    <p class="menue-status">${region().name} · ${run.wacht ? `Endlos-Wacht, Nacht ${run.wacht.nacht + 1}` : `Tag ${tagHeute()}`}${run.glut ? ` · Glut ${run.glut}` : ''} · ${run.wins} Siege · ${run.hearts} Herzen${l.richtig + l.falsch ? ` · Aufgaben: ${l.richtig} richtig, ${l.falsch} daneben` : ''}</p>
    <div class="menue-haupt">
      <button class="btn primary big" data-act="weiter">Weiterspielen</button>
      ${run.tutorial ? '' : '<button class="btn big" data-act="haupt">Zum Hauptmenü</button>'}
      ${imKampf ? '' : '<button class="btn big danger" data-act="new">Neuer Lauf</button>'}
    </div>
    <div class="menue-symbole">
      ${knopf('buch', 'buch', 'Buch der Wörter')}${knopf('sammlung', 'pokal', 'Sammlung')}${knopf('code', 'schloss', 'Heldencode')}
      ${knopf('help', 'menue', 'So geht’s')}${imKampf ? '' : knopf('tutorial', 'stern', 'Tutorial')}${vollbildMenueKnopf()}
    </div>
    <div class="menue-schalter">Erste-Mal-Tipps
      <button class="schalter${tipsOn() ? ' an' : ''}" data-act="tips" role="switch" aria-checked="${tipsOn()}"><i></i><span>${tipsOn() ? 'an' : 'aus'}</span></button></div>
    <button class="menue-loeschen" data-act="neustart">Fortschritt löschen und neu beginnen …</button>`, {
    weiter: () => { if (imKampf) battleControl.resume(); },
    new: () => confirmNew(),
    tutorial: startTutorial,
    help: () => showHelp(zurueck),
    buch: () => zeigeBuch(zurueck),
    sammlung: () => zeigeSammlung(zurueck),
    code: () => zeigeCode({ zurueck: G.run?.tutorial ? null : zurueck }), // im Tutorial führt Fenwick weiter
    // Zum Hauptmenü: Der Lauf bleibt auf diesem iPad gespeichert (Weiterspielen auf dem Startbildschirm)
    haupt: () => (imKampf ? zumHauptmenueImKampf() : zumHauptmenue()),
    neustart: () => neuBeginnen(() => { wendeDesignAn(); showAsk(); }),
    tips: () => { setTips(!tipsOn()); zurueck(); },
  }, 'menue-karte');
}

function zumHauptmenue() {
  save();
  showStart();
  toast('Dein Lauf ist gespeichert. Mit „Weiterspielen“ geht es weiter.');
}

// Im Kampf: Der Kampf wird nicht gewertet, der Lauf geht vor diesem Kampf weiter
function zumHauptmenueImKampf() {
  modal(`
    <h2>Kampf verlassen?</h2>
    <p>Der Kampf wird abgebrochen. Wenn du weiterspielst, beginnt der Tag wieder vor diesem Kampf.</p>
    <div class="row">
      <button class="btn" data-act="nein">Weiterkämpfen</button>
      <button class="btn primary" data-act="ja">Zum Hauptmenü</button>
    </div>`, {
    nein: () => battleControl.resume(),
    ja: () => { battleControl.abbrechen(); zumHauptmenue(); },
  });
}

function confirmNew() {
  modal(`
    <h2>Wirklich neu anfangen?</h2>
    <p>Der laufende Lauf geht verloren.</p>
    <div class="row">
      <button class="btn" data-act="close">Abbrechen</button>
      <button class="btn danger" data-act="yes">Neuer Lauf</button>
    </div>`, { yes: neuerLauf });
}

// ---------- Verbinden: zwei gleiche ergeben sofort die nächste Stufe ----------

let merging = false;
const pending = []; // Prüfungen { uid, paar, mit, kauf } – werden nacheinander abgearbeitet
const itemNode = (uid) => document.querySelector(`.board .item[data-uid="${uid}"]`);

function pruefe(...checks) {
  pending.push(...checks);
  setTimeout(checkMerges, 0);
}

// Nach jeder Änderung: offene Verbindungen nacheinander abarbeiten (Ketten mit eigener Animation),
// danach Verb-Rollen, die auf ein neues Subjekt zeigen.
function checkMerges() {
  if (merging || !G.run || G.run.over || !$('modal').hidden || drag || $('game').hidden) return;
  while (pending.length) {
    const c = pending.shift();
    const a = findeVerbindung(G.run, G.DEFS, G.RECIPES, c);
    // Im Tutorial nur die Verbindung des aktuellen Schritts (sonst ein Hinweis von Fenwick)
    if (a && G.run.tutorial && !tutorialDarf(a.typ, a.typ === 'kompositum' ? { kraft: a.kraft.id, traeger: a.traeger.id } : { id: a.alt.id })) continue;
    if (a) { merging = true; askMerge(a, c); return; }
  }
  const offen = itemsIn('bag').find((p) => {
    const v = bagInfo.get(p.uid)?.verb;
    return v?.status === 'offen' && (!G.run.tutorial || tutorialDarf('verb', { verb: p.id, subjekt: v.subjekt.id }));
  });
  if (offen) { merging = true; askVerb(offen); }
}

// Kleines Frage-Fenster direkt am Item: große Antwortknöpfe, ein Tipp genügt. Erster Versuch frei,
// jeder weitere kostet 1 Gold (im Tutorial nicht). opts: { q, anchor, beteiligt, kopf, richtig(ersterVersuch), trotzdem, nein, neinText }
function quiz(opts) {
  const run = G.run, q = opts.q;
  let tries = 0, feedback = '';
  const wrong = new Set();
  const draw = () => {
    const extra = tries > 0 && !run.tutorial;
    const broke = extra && run.gold < 1;
    const cost = run.tutorial ? (tries ? 'Probier es noch einmal!' : '') : extra ? `Nächster Versuch: 1 ${sym('gold')} (du hast ${run.gold})` : 'Erster Versuch frei';
    const card = openQuick(`
      <div class="quick-head">${opts.kopf || ''}<span class="quick-title">${q.titel}</span></div>
      <div class="quick-q">${q.prompt}</div>
      <div class="quick-opts">${q.options.map((o, k) => `<button class="btn opt-btn${q.genus ? ' genus-btn' : ''}" data-k="${k}"${q.genus ? ` style="--genus:${GENUS[o].farbe}"` : ''}${wrong.has(k) || broke ? ' disabled' : ''}>${o}</button>`).join('')}</div>
      ${feedback ? `<p class="quick-fb">${feedback}</p>` : ''}
      <div class="quick-foot"><span class="cost">${cost}</span>
        ${broke && opts.trotzdem ? '<button class="btn small primary" data-anyway>Trotzdem verbinden</button>' : ''}
        ${opts.nein ? `<button class="btn small quick-no" data-no>${opts.neinText || 'Nicht verbinden'}</button>` : ''}</div>`, opts.anchor, opts.beteiligt);
    card.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => guess(+b.dataset.k); });
    card.querySelector('[data-anyway]')?.addEventListener('click', () => opts.trotzdem());
    card.querySelector('[data-no]')?.addEventListener('click', () => opts.nein());
  };
  const guess = (k) => {
    if (tries > 0 && !run.tutorial) {
      if (run.gold < 1) return;
      run.gold -= 1;
      bump('stat-gold');
    }
    tries++;
    const right = q.options[k] === q.correct;
    merkeAntwort(run, opts.regel, right, tries === 1);
    if (right) { run.lernen.richtig++; opts.richtig(tries === 1); return; }
    run.lernen.falsch++;
    wrong.add(k);
    feedback = `✗ ${q.explain}`;
    save();
    draw();
  };
  draw();
}

// Zwei gleiche oder Kristall + Träger gefunden: Aufgabe stellen, bei richtiger Antwort sofort verbinden.
// Das Item bestimmt das Thema (Nomen, Kompositum, Verb, Rune), die Ziel-Stufe den Bereich der Aufgabenstufe.
// Im Tutorial bleibt die feste Frage zum Item-Wort.
function askMerge(a, c) {
  const run = G.run;
  const q = frageFuer(a, G.DEFS, Math.random, wortschatz());
  if (a.typ === 'paar') emit('tipp', { key: isRune(G.DEFS[a.alt.id]) ? 'steigerung' : 'sterne' });
  if (!q) { doMerge(a); return; } // Superlativ → Krone: ohne neue Frage
  const b = a.typ === 'innen' ? innenAlsPaar(a) : a; // im Gegenstand steigern: wie zwei gleiche
  let kopf;
  if (a.typ === 'kompositum') {
    const kd = G.DEFS[a.kraft.id], td = G.DEFS[a.traeger.id], cd = G.DEFS[a.id];
    kopf = `<span class="quick-eq">${iconHtml(kd, 'ic small')}<b>+</b>${iconHtml(td, 'ic small')}<b>=</b><span class="glowing quick-goal" style="--glow:${cd.leuchten}">${iconHtml(td, 'ic small')}</span></span>`;
  } else {
    const d = G.DEFS[b.alt.id];
    kopf = `<span class="quick-eq">${iconHtml(d, 'ic small')}<b>+</b>${iconHtml(d, 'ic small')}<b>=</b><em class="goal-stars">${'★'.repeat(sternVon(b.alt) + 1)}</em></span>`;
  }
  const anchor = itemNode(a.typ === 'kompositum' ? a.traeger.uid : a.typ === 'innen' ? a.host.uid : a.alt.uid);
  const beteiligt = (a.typ === 'kompositum' ? [a.kraft, a.traeger] : a.typ === 'innen' ? [a.host, a.neu] : [a.alt, a.neu]).map((p) => p && itemNode(p.uid));
  if (run.tutorial) {
    // Abbrechen: Der neue Gegenstand geht zurück in den Laden, der Schritt beginnt neu.
    const neu = a.typ === 'kompositum' ? a.kraft : a.neu;
    quiz({ q, regel: q.art, anchor, beteiligt, kopf, richtig: () => doMerge(a), trotzdem: () => doMerge(a), neinText: 'Abbrechen',
      nein: () => { closeQuick(); zurueckInLaden(run, neu, G.DEFS); merging = false; render(); tutorialAbgebrochen('Kein Problem – der Gegenstand liegt wieder im Laden. Probier es noch einmal.'); } });
    return;
  }
  const d = G.DEFS[a.typ === 'kompositum' ? a.traeger.id : b.alt.id];
  const art = a.typ === 'kompositum' ? 'kompositum' : isRune(d) ? 'rune' : d.art === 'verb' ? 'verb' : 'nomen';
  const ziel = a.typ === 'kompositum' ? 2 : sternVon(b.alt) + 1;
  const frage = () => frageImSpiel({ art, bereich: stufenBereich(ziel), anker: anchor, beteiligt, kopf, itemWort: art === 'nomen' ? d.name : null, nein: 'Nicht verbinden', trotzdem: true });
  (async () => {
    let r = await frage();
    // ★★★★: Stufe 3 – oder zwei Aufgaben, wenn die Stufe 3 (noch) nicht erlaubt ist
    if (ziel >= 4 && r.richtig && r.aufgabe.stufe < 3) r = await frage();
    if (r.abgebrochen) { dontMerge(a, c); return; }
    doMerge(a, r.glanz);
  })();
}

// „Nicht verbinden“: Das Item wird ohne Verbinden abgelegt (beim Kaufen ins Lager, falls kein Platz).
function dontMerge(a, c) {
  const run = G.run;
  closeQuick();
  if (!nichtVerbinden(run, G.DEFS, a)) {
    if (c?.kauf) {
      // Nirgends Platz: Kauf zurücknehmen
      run.gold += c.kauf.preis;
      if (c.kauf.rabatt) run.rabatt = (run.rabatt || 0) + 1;
      if (!run.shop[c.kauf.slot]) run.shop[c.kauf.slot] = { id: c.kauf.id, locked: false };
      toast(a.typ !== 'paar' ? 'Nicht verbunden – der Kauf wurde zurückgenommen.' : 'Kein Platz – der Kauf wurde zurückgenommen.');
    } else toast('Kein Platz – das Item bleibt beim Händler.');
  } else if (a.typ === 'paar') {
    if (a.neu.area === 'store' && c?.kauf) toast('Ins Lager gelegt');
    pending.unshift({ uid: a.neu.uid }); // liegt es vielleicht richtig neben einem Träger?
  }
  merging = false;
  render();
}

// Was das Verbinden bringt, für die aufsteigende Zahl: „+120 % Schaden“, „+3 Brand“.
const GEWINN = [['schaden', 'Schaden'], ['block', 'Block'], ['heilung', 'Heilung'], ['gift', 'Gift'], ['brand', 'Brand'],
  ['regeneration', 'Heilung'], ['leben', 'Leben'], ['startblock', 'Startblock'], ['tempo', 'Tempo'], ['glueck', 'Glück']];
function gewinnText(a, p) {
  const nd = G.DEFS[p.id];
  if (a.typ === 'innen') {
    const s = a.kraft ? p.kraftStern : G.DEFS[sockelVon(p).runen[a.rune]].stufe;
    return `+${Math.round((STERN_FAKTOR[s] / STERN_FAKTOR[s - 1] - 1) * 100)} % ${a.kraft ? 'Kraft' : 'Wirkung'}`;
  }
  if (a.typ === 'kompositum') {
    const alt = starDef(G.DEFS[a.traeger.id], p.stern || 1), neu = starDef(nd, p.stern || 1, p.kraftStern || 1);
    const k = GEWINN.find(([key]) => (neu[key] || 0) > (alt[key] || 0));
    if (!k) return '';
    return alt[k[0]] ? `+${Math.round((neu[k[0]] / alt[k[0]] - 1) * 100)} % ${k[1]}` : `+${fmt(neu[k[0]])} ${k[1]}`;
  }
  const s = sternVon(p);
  const pct = Math.round((STERN_FAKTOR[s] / STERN_FAKTOR[s - 1] - 1) * 100);
  if (isRune(nd)) return `+${pct} % Wirkung`;
  const k = GEWINN.find(([key]) => nd[key]);
  return `+${pct} % ${k ? k[1] : 'Wirkung'}`;
}

function doMerge(a, glanz = false) {
  const run = G.run;
  const teile = a.typ === 'kompositum' ? [a.kraft, a.traeger] : a.typ === 'innen' ? [a.neu, a.host] : [a.neu, a.alt];
  const from = teile.map((p) => itemNode(p.uid)?.getBoundingClientRect()).filter(Boolean);
  const icon = iconHtml(G.DEFS[teile[0].id], 'fly-img');
  closeQuick();
  const p = fuehreAus(run, a, G.DEFS);
  if (glanz) p.glanz = 1;
  selected = run.tutorial ? null : { src: p.area, uid: p.uid };
  render();
  const nd = G.DEFS[p.id];
  const st = sternVon(p);
  const gross = a.typ !== 'innen' && st >= 4;
  if (a.typ === 'kompositum') laufStand(run).komposita++;
  if (gross) laufStand(run).sterne4++;
  const ziel = itemNode(p.uid)?.getBoundingClientRect();
  if (ziel) setTimeout(() => folge('verschmelzen', ziel.left + ziel.width / 2, ziel.top + ziel.height / 2, Math.max(ziel.width, ziel.height) * (gross ? 2.6 : 2), { ms: 800 }), 260);
  mergeAnimation(from, itemNode(p.uid), { icon, sterne: a.typ === 'paar' ? st : 0, gewinn: gewinnText(a, p), gross });
  if (gross) toast(isRune(nd) ? `${nd.name}! Die Rune trägt jetzt die Krone.` : `★★★★ ${nd.name} – legendär!`);
  if (a.typ === 'innen') toast(a.kraft ? `${G.DEFS[a.neu.id].name} im ${nd.name} gesteigert: jetzt ${'★'.repeat(p.kraftStern)}!` : `Rune gesteigert: ${bagInfo.get(p.uid)?.phrase || G.DEFS[sockelVon(p).runen[a.rune]].name}!`);
  else if (gross) { /* Feier-Toast steht oben */ } else if (a.typ === 'kompositum') toast(`${fullName(nd)} ist entstanden!`);
  else toast(isRune(nd) ? `Rune gesteigert: ${nd.name}${nd.krone ? ' mit Krone' : ''}!` : `${'★'.repeat(p.stern)} ${nd.name}: jetzt viel stärker!`);
  if (glanz) setTimeout(() => toast(`${nd.name} glänzt: +${GLANZ_BONUS} % im nächsten Kampf!`), 1300);
  emit('verschmolzen', { id: p.id, stern: sternVon(p), art: a.typ });
  // Kette: Gibt es zum neuen Item wieder ein gleiches? Erst nach der Animation weiter.
  pending.unshift({ uid: p.uid, paar: true });
  setTimeout(() => { merging = false; checkMerges(); }, gross ? 1900 : 1250);
}

// „Eadrun ___ mit dem Eisspeer auf die Orks zu.“ – gefragt wird nur, wenn die Rolle zum ersten Mal auf diesen
// Gegenstand zeigt; die Antwort bleibt beim Aufwerten, beim Kompositum und beim Verschieben erhalten.
function askVerb(p) {
  const run = G.run;
  const d = G.DEFS[p.id];
  const v = bagInfo.get(p.uid).verb;
  emit('tipp', { key: 'verben' });
  // Die Personen wechseln der Reihe nach (ich, du, die Figur, wir, ihr, zwei Figuren); im Tutorial fest „du“.
  const stand = aufgabenStand(run);
  const k = stand.verbPerson || 0;
  if (!run.tutorial) stand.verbPerson = k + 1;
  const wahl = {
    person: run.tutorial ? 'du' : PERSONEN_FOLGE[k % PERSONEN_FOLGE.length], figur: kurzName(hero()?.name),
    vorlage: run.tutorial ? 0 : Math.floor(Math.random() * 3),
  };
  const inhalt = verbSatzInhalt({
    verbDef: d, subjDef: v.subjekt.def, stern: v.subjekt.stern, defs: G.DEFS, ws: wortschatz(), ...wahl,
    stufe: run.tutorial ? 1 : stufeFuer(G.PROFIL, einstellungen(), 'personalformen', [1, 3]),
  });
  const store = (ok) => {
    // Person und Vorlage gemerkt: Der Satz passt sich später dem Gegenstand an (★★ → „mit den Speeren“, Eisspeer)
    p.satz = { uid: v.subjekt.uid, id: v.subjekt.id, stern: v.subjekt.stern, ok, text: inhalt.satzVoll, ...wahl };
    closeQuick();
    merging = false;
    render();
    emit('satz', { ok, verb: p.id, subjekt: v.subjekt.id });
    if (ok) { toast(`„${inhalt.satzVoll}“ – jetzt wirkt die Rolle voll!`); laufStand(run).saetze++; }
  };
  const kopf = `<span class="quick-eq">${iconHtml(d, 'ic small')}<b>➤</b>${iconHtml(v.subjekt.def, 'ic small')}</span>`;
  const beteiligt = [itemNode(p.uid), itemNode(v.subjekt.uid)];
  if (run.tutorial) {
    quiz({
      regel: 'personalform',
      q: { titel: 'Welche Form passt?', prompt: inhalt.satz.replace('___', '<span class="blank">___</span>'), options: inhalt.optionen, correct: inhalt.richtig, explain: inhalt.merke },
      anchor: itemNode(p.uid), beteiligt, kopf, richtig: () => store(true), neinText: 'Abbrechen',
      // Abbrechen: Die Rolle dreht sich eins weiter, dann einfach wieder auf das Ziel drehen.
      nein: () => { closeQuick(); p.rot = ((p.rot || 0) + 1) % 4; merging = false; render(); tutorialAbgebrochen('Kein Problem – dreh die Rolle noch einmal auf dein Feuerschwert.'); },
    });
    return;
  }
  // Sitzen die Personalformen (Stufe 3) oder ab Klasse 7 kommt stattdessen eine Aufgabe zu Zeitformen, Satzgliedern, Passiv …
  frageImSpiel({ ...(einstellungen().klassenstufe >= 7 || inhalt.stufe >= 3 ? { art: 'verb' } : { inhalt }), anker: itemNode(p.uid), beteiligt, kopf, nein: 'So lassen (wirkt nur halb)' }).then((r) => store(!!r.richtig));
}

// ---------- Ziehen, Tippen, Drehen ----------

function onDown(e) {
  if (drag) {
    // Zweiter Finger während des Ziehens: drehen.
    if (e.pointerId !== drag.pointerId) {
      e.preventDefault();
      if (drag.started) rotateDrag();
    }
    return;
  }
  if ($('game').hidden || !$('modal').hidden || $('quick') || $('aufgabe')) return;
  const el = griffZiel(e);
  if (!el) {
    if (selected && e.target.closest('.board') && !e.target.closest('.info-panel, .btn, .lock')) {
      selected = null;
      render();
    }
    return;
  }
  e.preventDefault();
  const src = el.dataset.src;
  const ref = src === 'shop' ? { src, slot: +el.dataset.slot } : { src, uid: +el.dataset.uid };
  const r = el.getBoundingClientRect();
  drag = {
    pointerId: e.pointerId, ref, el,
    def: defOf(ref),
    rot: ref.uid ? placedOf(ref.uid).rot || 0 : 0,
    sx: e.clientX, sy: e.clientY, px: e.clientX, py: e.clientY,
    // neben der Karte gegriffen: so, als wäre es an ihrem Rand gewesen
    fx: Math.max(0.1, Math.min(0.9, (e.clientX - r.left) / r.width)), fy: Math.max(0.1, Math.min(0.9, (e.clientY - r.top) / r.height)),
    hoch: e.pointerType === 'touch' ? cell * 0.45 : 0, // mit dem Finger schwebt der Gegenstand etwas darüber, sonst sieht man ihn nicht
    started: false, target: null, ghost: null, preview: null,
  };
}

function onMove(e) {
  if (!drag || e.pointerId !== drag.pointerId) return;
  e.preventDefault();
  drag.px = e.clientX;
  drag.py = e.clientY;
  if (!drag.started) {
    if (Math.hypot(drag.px - drag.sx, drag.py - drag.sy) < 8) return;
    startDrag();
  }
  positionGhost();
  updateTarget();
}

function onUp(e) {
  if (!drag || e.pointerId !== drag.pointerId) return;
  const d = drag;
  endDrag();
  if (!d.started) tap(d.ref);
  else drop(d);
}

function onCancel(e) {
  if (!drag || e.pointerId !== drag.pointerId) return;
  endDrag();
  render();
}

function startDrag() {
  drag.started = true;
  drag.el.classList.add('dragging');
  zieleZeigen(drag.def);
  makeGhost();
  if (drag.ref.src !== 'shop') $('shop').classList.add('selling');
}

function makeGhost() {
  drag.ghost?.remove();
  drag.ghost = itemEl(drag.def, drag.rot, cell, drag.ref.uid ? sternVon(placedOf(drag.ref.uid)) : 1);
  drag.ghost.classList.add('ghost');
  document.body.append(drag.ghost);
}

function rotateDrag() {
  if (!canRotate(drag.def)) return;
  drag.rot = nextRot(drag.def, drag.rot);
  if (drag.def.w !== drag.def.h) [drag.fx, drag.fy] = [drag.fy, drag.fx];
  makeGhost();
  positionGhost();
  updateTarget();
}

function ghostBox() {
  const s = sizeOf(drag.def, drag.rot);
  const gw = s.w * cell - 6, gh = s.h * cell - 6;
  return { s, left: drag.px - drag.fx * gw, top: drag.py - drag.fy * gh - drag.hoch };
}

function positionGhost() {
  const { left, top } = ghostBox();
  drag.ghost.style.left = left + 'px';
  drag.ghost.style.top = top + 'px';
}

function updateTarget() {
  drag.preview?.remove();
  drag.preview = null;
  drag.target = null;
  const shop = $('shop');
  shop.classList.remove('hot');
  $('amboss').classList.remove('hot');

  const { s, left, top } = ghostBox();
  for (const area of ['bag', 'store']) {
    const g = $('grid-' + area);
    const r = g.getBoundingClientRect();
    const ox = r.left + 3, oy = r.top + 3; // innerhalb des Rahmens
    const cx = left - 3 + (s.w * cell) / 2, cy = top - 3 + (s.h * cell) / 2;
    if (cx < r.left - cell / 2 || cx > r.right + cell / 2 || cy < r.top - cell / 2 || cy > r.bottom + cell / 2) continue;
    const grid = gridOf(area);
    let x = Math.max(0, Math.min(grid.cols - s.w, Math.round((left - 3 - ox) / cell)));
    let y = Math.max(0, Math.min(grid.rows - s.h, Math.round((top - 3 - oy) / cell)));
    drag.target = { area, x, y, ...evaluate(area, x, y, s) };
    // Der Finger selbst liegt auf einem passenden Ziel (Kristall auf Schwert, Siegel auf Nomen, gleicher Gegenstand): das zählt auch
    const verbindet = ['merge', 'kompositum', 'sockel'];
    if (drag.hoch && !verbindet.includes(drag.target.status) && drag.px >= r.left && drag.px <= r.right && drag.py >= r.top && drag.py <= r.bottom) {
      const fx = Math.max(0, Math.min(grid.cols - s.w, Math.floor((drag.px - ox) / cell))), fy = Math.max(0, Math.min(grid.rows - s.h, Math.floor((drag.py - oy) / cell)));
      const beim = evaluate(area, fx, fy, s);
      if (verbindet.includes(beim.status)) { x = fx; y = fy; drag.target = { area, x, y, ...beim }; }
    }

    const pv = document.createElement('div');
    pv.className = 'preview ' + drag.target.status;
    pv.style.left = x * cell + 'px';
    pv.style.top = y * cell + 'px';
    pv.style.width = s.w * cell + 'px';
    pv.style.height = s.h * cell + 'px';
    g.append(pv);
    drag.preview = pv;
    return;
  }
  if (drag.ref.src !== 'shop' && !istBegleiter(drag.def)) {
    const a = $('amboss').getBoundingClientRect(), rand = 14;
    if (drag.px >= a.left - rand && drag.px <= a.right + rand && drag.py >= a.top - rand && drag.py <= a.bottom + rand) {
      drag.target = { schmied: true };
      $('amboss').classList.add('hot');
      return;
    }
    const r = shop.getBoundingClientRect();
    if (drag.px >= r.left && drag.px <= r.right && drag.py >= r.top && drag.py <= r.bottom) {
      drag.target = { sell: true };
      shop.classList.add('hot');
    }
  }
}

// Darf das gezogene Item hier hin? Direkt auf einem gleichen Item verbinden sich beide;
// im Rucksack werden andere überdeckte Items ins Lager geschoben.
function evaluate(area, x, y, s) {
  const selfUid = drag.ref.uid;
  if (drag.ref.src === 'shop' && G.run.gold < preisVon(G.run, drag.def)) return { status: 'bad', reason: 'gold' };
  if (drag.def.art === 'tasche') return area === 'bag' ? { status: 'ok' } : { status: 'bad' };
  const grid = gridOf(area);
  const list = itemsIn(area, selfUid);
  const hit = overlapping(list, G.DEFS, x, y, s.w, s.h);
  const me = selfUid ? placedOf(selfUid) : { id: drag.def.id };
  if (hit.length === 1 && sameKind(hit[0], me) && canMerge(drag.def, sternVon(me))) return { status: 'merge', mit: hit[0].uid };
  // Rune oder Kristall auf einen Gegenstand, in dem dasselbe schon steckt: dort steigern
  if (hit.length === 1 && !G.run.tutorial && innenSteigern(me, hit[0], G.DEFS)) return { status: 'innen', host: hit[0].uid };
  // Kristall auf einen Träger: Kompositum
  if (hit.length === 1 && kompositumAus({ id: drag.def.id }, hit[0], G.DEFS, G.RECIPES)) return { status: 'kompositum', traeger: hit[0].uid };
  // Siegel und Runen: auf ein Nomen ziehen und dort einsetzen – im Rucksack belegen sie kein Feld
  if (istSockelTeil(drag.def)) {
    if (hit.length === 1) {
      const k = kannEinsetzen(hit[0], G.DEFS, drag.def.id, extraRunen());
      return k.ok ? { status: 'sockel', host: hit[0].uid } : { status: 'bad', reason: 'sockel', text: k.text };
    }
    if (area === 'bag') return { status: 'bad', reason: 'sockel', text: 'Zieh es direkt auf ein Nomen – dort hat es einen Sockel.' };
  }
  if (canPlace(list, G.DEFS, drag.def, x, y, drag.rot, grid)) return { status: 'ok' };
  if (area !== 'bag') return { status: 'bad' };
  // Felder müssen trotzdem zum Rucksack gehören.
  if (!canPlace([], G.DEFS, drag.def, x, y, drag.rot, grid)) return { status: 'bad' };

  // Im Tutorial wird nichts ins Lager geschoben: Der Gegenstand rutscht auf den nächsten freien Platz
  if (G.run.tutorial) { const frei = findSpot(list, G.DEFS, drag.def, grid); return frei ? { status: 'ok', ...frei } : { status: 'bad' }; }
  const store = itemsIn('store', selfUid);
  const moves = [];
  for (const o of hit) {
    const spot = findSpot(store, G.DEFS, G.DEFS[o.id], gridOf('store'));
    if (!spot) return { status: 'bad' };
    store.push({ ...o, ...spot });
    moves.push({ uid: o.uid, ...spot });
  }
  return { status: 'push', moves };
}

function endDrag() {
  if (!drag) return;
  document.querySelectorAll('.ziel-passt, .ziel-nein, .mulde.leuchtet').forEach((x) => x.classList.remove('ziel-passt', 'ziel-nein', 'leuchtet'));
  drag.ghost?.remove();
  drag.preview?.remove();
  drag.el.classList.remove('dragging');
  $('shop').classList.remove('selling', 'hot');
  $('amboss').classList.remove('hot');
  drag = null;
}

function drop(d) {
  const t = d.target;
  // Im Tutorial bleibt alles, wo es liegt (sonst fehlt es in einem späteren Schritt): Verschieben zählt dort wie Antippen
  if (G.run.tutorial && d.ref.src !== 'shop') { render(); tap(d.ref); return; }
  if (!t) { render(); return; }
  if (t.sell) { sell(d.ref.uid); return; }
  if (t.schmied) { render(); zeigeSchmied(d.ref.uid); return; }
  if (d.def.art === 'tasche') { buyTasche(d.ref.slot); return; }
  if (t.status === 'bad') {
    if (t.reason === 'gold') toast('Zu wenig Gold');
    if (t.reason === 'sockel') toast(t.text);
    render();
    return;
  }
  if (t.status === 'sockel') { setzeEin(d.ref, t.host); return; }
  if (t.status === 'kompositum') { aufTraeger(d.ref, t.traeger); return; }
  if (t.status === 'innen') { aufTraeger(d.ref, t.host, 'innen'); return; }
  if (t.status === 'merge') {
    // Direkt auf ein gleiches Item gelegt: beide verbinden sich.
    if (d.ref.src === 'shop') { buy(d.ref.slot, null, null, t.mit); return; }
    pruefe({ uid: d.ref.uid, mit: t.mit });
    render();
    return;
  }
  for (const m of t.moves || []) Object.assign(placedOf(m.uid), { area: 'store', x: m.x, y: m.y });
  if (t.moves?.length) toast(t.moves.length === 1 ? '1 Item ins Lager geschoben' : `${t.moves.length} Items ins Lager geschoben`);
  const spot = { x: t.x, y: t.y, rot: t.rot ?? d.rot };
  if (d.ref.src === 'shop') { buy(d.ref.slot, t.area, spot); return; }
  Object.assign(placedOf(d.ref.uid), { area: t.area, ...spot });
  selected = { src: t.area, uid: d.ref.uid };
  pruefe({ uid: d.ref.uid }); // Kristall neben Träger gelegt? → sofort Kompositum
  render();
}

function tap(ref) {
  if (sameRef(selected, ref) && ref.src !== 'shop') rotateInPlace(ref.uid);
  else {
    selected = ref;
    render();
    if (ref.src !== 'shop') emit('auswahl', { id: placedOf(ref.uid).id, area: ref.src });
  }
}

// ---------- Nach dem Kampf ----------

let letzteNachtGewonnen = true;
function battleOver(won, enemyName) {
  const run = G.run;
  letzteNachtGewonnen = won;
  const seite = won && !run.tutorial && !run.wacht && run.day === region().tage[1] && merkeSeite(G.PROFIL, region().id);
  if (seite) { run.seite = seite; saveProfil(); }
  finishBattle(run, G.ITEMS, G.REGIONS, won, enemyName);
  if (run.over && !run.tutorial && !run.abgeschlossen) {
    run.abgeschlossen = true;
    const war2 = kapitelFrei(G.PROFIL, 2);
    if (run.over === 'won' && !run.woche) G.PROFIL.rucksack = merkeRucksack(run, G.DEFS); // für die Lieblingsstücke im nächsten Kapitel
    const vorher = { artefakte: artefakteFrei(G.PROFIL), wacht: wachtFrei(G.PROFIL) };
    G.abschluss = laufAbschluss(G.PROFIL, run, { achievements: G.ACH });
    G.abschluss.kapitelNeu = !war2 && kapitelFrei(G.PROFIL, 2) ? G.KAPITEL[1] : null;
    G.abschluss.erfolge = pruefeErfolge(G.PROFIL, fortschrittCtx());
    // Glutstufen (js/glut.js): Sieg schaltet die nächste frei; ab Glut 1 wartet nach dem Sieg ein Runenbeutel
    G.abschluss.glutNeu = glutNachSieg(G.PROFIL, run);
    G.abschluss.stufen = neueStufen(G.PROFIL, run, vorher); // Artefakte, Endlos-Wacht: neu freigeschaltet?
    if (run.over === 'won' && run.glut > 0 && !run.woche) G.PROFIL.beutelGutschrift = (G.PROFIL.beutelGutschrift || 0) + 1;
    G.abschluss.frei = pruefeFreischaltungen(G.PROFIL, fortschrittCtx(), G.PROFIL.xp - (G.abschluss.xp?.gesamt || 0));
    // Neu im Laden: Im nächsten Lauf erscheint mindestens einer davon
    if (G.abschluss.frei.items.length) G.PROFIL.neuImLaden = [...G.abschluss.frei.items];
    saveProfil();
  }
  // Endlos-Wacht: Wächter besiegt gibt einen Runenbeutel; ohne Herzen ist die Wacht vorbei (Rekord nur auf dem Gerät)
  if (run.wacht?.beutel) { for (let i = 0; i < run.wacht.beutel; i++) schenkeBeutel(run); delete run.wacht.beutel; }
  if (run.over === 'wacht' && run.wacht.rekordAlt === undefined) {
    run.wacht.rekordAlt = G.PROFIL.wachtRekord || 0;
    run.wacht.neuerRekord = merkeWacht(G.PROFIL, run);
    saveProfil();
  }
  save();
  const heartsLeft = Math.max(0, run.hearts);
  zeigeKampfErgebnis({ won, wins: run.wins, hearts: heartsLeft, maxHearts: herzenMax(run), gold: run.gold, weiter: afterBattle });
  emit('kampfEnde', { won });
}

function afterBattle() {
  if (G.run.tutorial) { showGame(); render(); emit('nachKampf'); return; } // das Tutorial führt weiter
  if (G.run.seite) { seiteDann(afterBattle); return; }
  if (G.run.over) { showRunEnd(); return; }
  showGame();
  // Der Morgen graut – danach Begegnung, Gebiet usw. und der Händler grüßt
  const reg = region();
  const gold = Math.max(1, income(G.run.day) + (G.run.goldBonus || 0) + glutEinkommen(G.run));
  if (G.run.wacht) { // Endlos-Wacht: keine Reisekarte, der Tag bleibt
    const n = G.run.wacht.nacht, bisWaechter = WACHT.waechterAlle - (n % WACHT.waechterAlle);
    zeigeUebergang('morgen', { titel: `Endlos-Wacht: ${n} ${n === 1 ? 'Nacht' : 'Nächte'} überstanden`,
      unter: `${letzteNachtGewonnen ? 'Die Orks weichen zurück.' : 'Das war knapp.'} ${bisWaechter === 1 ? 'Heute Nacht kommt ein Wächter!' : `Noch ${bisWaechter} Nächte bis zum Wächter.`} · +${gold} Gold` },
      hintergrundBild(reg.id), () => { continueFlow(); haendlerSagt('morgen'); });
    return;
  }
  // … dann die Reisekarte: Die Figur wandert ein Stück weiter
  zeigeUebergang('morgen', morgenText(reg.name, letzteNachtGewonnen, tagHeute(), tageGesamt(), gold), hintergrundBild(reg.id), () => {
    const los = () => { continueFlow(); haendlerSagt('morgen'); };
    if (G.run.queue.includes('weg')) { los(); return; } // die Karte kommt gleich mit der Wahl des Wegs
    zeigeReisekarte(los, { held: hero(), wandern: true, auto: 3400 });
  });
}

function showRunEnd() {
  // Rune der Woche: zuerst Punkte und Ergebnis-Siegel, danach der normale Abschluss
  if (G.run.woche && !G.run.wocheGezeigt) { G.run.wocheGezeigt = true; zeigeWochenErgebnis(G.run, showRunEnd); return; }
  if (G.run.over === 'wacht') { zeigeWachtEnde(G.run, { neu: neuerLauf, home: () => { G.run = null; showStart(); } }); return; }
  zeigeLaufende(G.run, G.abschluss, {
    wacht: wachtMoeglich(G.run) ? beginneWacht : null,
    neu: neuerLauf,
    home: () => {
      G.run = null;
      showStart();
    },
  });
}

// Endlos-Wacht beginnt (js/glut.js): gleicher Rucksack, Herzen voll, ein frischer Laden; die Orks wachsen jede Nacht
function beginneWacht() {
  const run = G.run;
  starteWacht(run, herzenMax(run));
  rollShop(run, G.ITEMS, G.REGIONS, true);
  run.mitArtefakten = true;
  run.queue.push('artefakt-gross'); // Lohn für die geschaffte Reise
  save();
  showGame();
  zeigeUebergang('morgen', { titel: 'Die Endlos-Wacht beginnt', unter: `Wie viele Nächte hältst du die Orks auf? Jede ${WACHT.waechterAlle}. Nacht kommt ein Wächter.` },
    hintergrundBild(region().id), () => { continueFlow(); haendlerSagt('morgen'); });
}

boot();
