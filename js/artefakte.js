// Artefakte (ohne Darstellung, testbar): Schätze, die einen ganzen Lauf verändern (Vorbild: Relikte in Rogue-likes).
// Daten in artefakte.json. Man wählt eins von dreien: am Anfang der Reise, nach jedem Anführer und in der Endlos-Wacht
// (zu Beginn und nach jedem Wächter). Legendäre gibt es nur nach Anführern und Wächtern.
//
// WIRKUNGEN (artefakte.json, wirkung):
//   regeln     – Kampfregeln für deine Seite (js/battle.js): brandBleibt, giftJeTreffer, kaelteStark, betaeubungMax,
//                blockBleibt, blockMax (Anteil des Lebens), ueberheilungBlock, halbGeladen, startBrand, startGift,
//                wiederaufstehen (Anteil des Lebens, einmal je Kampf)
//   werte      – { schaden: 35, heilung: -50 }: einzelne Werte aller Gegenstände in Prozent
//   mod        – ein Modifikator wie bei Figuren (js/mods.js), Filter auch kompositum, mitSternen
//   nachbarn   – { gleicheKraft: %, traeger: % } je passendem Nachbarn im Rucksack
//   tempo, glueck, lebenProzent, runenFaktor, siegelBonus, ruestung (Anteil beim Rüstungsfehler)
//   goldProTag, zinsen (höchstens so viel Gold), freiWuerfe, rucksack (Felder, sofort)
import { growBag } from './logic.js';

export const ARTEFAKT_WAHL = 3;
const GEWICHT = { gewoehnlich: 6, selten: 4, legendaer: 2.5 };

// Drei verschiedene Artefakte, die man noch nicht hat. gross: nach Anführer oder Wächter (auch legendäre, eins sicher selten+)
export function artefaktAngebot(alle, run, gross = false, rng = Math.random) {
  const hat = new Set(run.artefakte || []);
  let frei = alle.filter((a) => !hat.has(a.id) && (gross || a.seltenheit !== 'legendaer'));
  const wahl = [];
  while (wahl.length < ARTEFAKT_WAHL && frei.length) {
    const pool = gross && !wahl.length ? frei.filter((a) => a.seltenheit !== 'gewoehnlich') : frei;
    const liste = pool.length ? pool : frei;
    let r = rng() * liste.reduce((s, a) => s + GEWICHT[a.seltenheit], 0), a = liste[0];
    for (const x of liste) { if (r < GEWICHT[x.seltenheit]) { a = x; break; } r -= GEWICHT[x.seltenheit]; }
    wahl.push(a);
    frei = frei.filter((x) => x !== a);
  }
  return wahl;
}

// Artefakt nehmen: Was sofort oder jeden Morgen wirkt, steht danach am Lauf (finishBattle liest artGold und zinsen)
export function nimmArtefakt(run, a) {
  run.artefakte = [...(run.artefakte || []), a.id];
  const w = a.wirkung || {};
  if (w.goldProTag) run.artGold = (run.artGold || 0) + w.goldProTag;
  if (w.zinsen) run.zinsen = Math.max(run.zinsen || 0, w.zinsen);
  if (w.freiWuerfe) { run.freiWuerfeProTag = (run.freiWuerfeProTag || 0) + w.freiWuerfe; run.freiWuerfe = (run.freiWuerfe || 0) + w.freiWuerfe; }
  for (let i = 0; i < (w.rucksack || 0); i++) growBag(run);
}

// Gold am Morgen aus Artefakten
export const artefaktGold = (run) => (run.artGold || 0) + Math.min(run.zinsen || 0, Math.floor(Math.max(0, run.gold) / 10));

// Wirkung aller Artefakte auf den Spieler-Kontext (js/mods.js, playerContext)
export function artefaktKontext(ctx, run, alle = []) {
  for (const id of run?.artefakte || []) {
    const a = alle.find((x) => x.id === id);
    if (!a) continue;
    const w = a.wirkung || {};
    if (w.regeln) ctx.regeln = { ...ctx.regeln, ...w.regeln };
    if (w.werte) ctx.mods.push({ werte: w.werte, text: `${a.name}` });
    if (w.mod) ctx.mods.push(w.mod);
    if (w.nachbarn) for (const [k, v] of Object.entries(w.nachbarn)) ctx.nachbarn = { ...ctx.nachbarn, [k]: (ctx.nachbarn?.[k] || 0) + v, [k + 'Name']: a.name };
    if (w.tempo) ctx.tempo += w.tempo;
    if (w.glueck) ctx.glueck = (ctx.glueck || 0) + w.glueck;
    if (w.lebenProzent) ctx.lebenProzent = (ctx.lebenProzent || 0) + w.lebenProzent;
    if (w.runenFaktor) ctx.runeMult *= w.runenFaktor;
    if (w.siegelBonus) ctx.siegelBonus = Math.max(ctx.siegelBonus || 0, w.siegelBonus);
    if (w.ruestung) ctx.ruestung = Math.max(ctx.ruestung || 0, w.ruestung);
  }
  return ctx;
}

// Kraft eines Gegenstands (Kristall selbst oder Bestimmungswort eines Kompositums) und ob er eine Waffe (Träger) ist
export const kraftVon = (d) => (d.art === 'kraft' ? d.id : d.teile?.kraft || null);
export const istWaffe = (d) => d.art === 'traeger' || !!d.teile?.traeger;

// Nachbarschafts-Boni (für evaluateBag). nachbarnVon(p) liefert die Nachbarn im Rucksack.
export function nachbarBoni(info, placed, nachbarnVon, n = {}, applyMod) {
  if (!n.gleicheKraft && !n.traeger) return;
  for (const p of placed) {
    const i = info.get(p.uid), d = i.base, nbP = nachbarnVon(p).filter((q) => info.get(q.uid)), nb = nbP.map((q) => info.get(q.uid).base);
    const k = kraftVon(d);
    // Für die Anzeige: Linie zwischen beiden (gegenseitig, die Zahl gilt je Nachbar)
    const link = (pruef, prozent) => nbP.forEach((q, j) => { if (pruef(nb[j])) (info.links ||= []).push({ von: q.uid, zu: p.uid, kurz: `+${prozent} %`, gegenseitig: true }); });
    const gleich = k && n.gleicheKraft ? nb.filter((x) => kraftVon(x) === k).length : 0;
    if (gleich) link((x) => kraftVon(x) === k, n.gleicheKraft);
    if (gleich) { i.def = applyMod(i.def, { prozent: n.gleicheKraft * gleich }); i.boni.push(`${n.gleicheKraftName}: ${gleich} Nachbar${gleich > 1 ? 'n' : ''} mit derselben Kraft, +${n.gleicheKraft * gleich} %`); }
    const waffen = istWaffe(d) && n.traeger ? nb.filter(istWaffe).length : 0;
    if (waffen) link(istWaffe, n.traeger);
    if (waffen) { i.def = applyMod(i.def, { prozent: n.traeger * waffen }); i.boni.push(`${n.traegerName}: ${waffen} Waffe${waffen > 1 ? 'n' : ''} daneben, +${n.traeger * waffen} %`); }
  }
}
