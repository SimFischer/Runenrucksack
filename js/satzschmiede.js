// Satzschmiede (satzschmiede.json), ohne Darstellung und testbar: Satzglied-Karten, Satzprüfung und die Wirkung
// der Spruchrolle. Ein Satz ist gültig, wenn er ein Aussagesatz mit dem Prädikat an zweiter Stelle ist, Subjekt und
// Prädikat übereinstimmen, das Objekt im richtigen Fall steht und Objekt und Adverbiale zum Verb passen.
// Ungültige Sätze ergeben keine Spruchrolle – ein falscher Satz ist also nie stärker als ein richtiger.

import { starDef } from './grammar.js';

export const THEMA_SATZ = 'satzglieder';
const MAX_STERN = 4;
// Die Spruchrolle: ein Gegenstand, dessen Werte aus dem Satz kommen (stehen am Gegenstand im Lauf: p.spruch)
export const SPRUCH_DEF = {
  id: 'spruchrolle', art: 'spruch', name: 'Spruchrolle', artikel: 'die', w: 2, h: 1, seltenheit: 'episch', preis: 4, laden: false,
  bild: 'ui/satzschmiede/spruchrolle.webp',
};
export const ADVERBIAL = ['zeit', 'art', 'ort'];
export const GLIED_NAME = { subjekt: 'Subjekt', praedikat: 'Prädikat', objekt: 'Objekt', zeit: 'Adverbiale der Zeit', art: 'Adverbiale der Art und Weise', ort: 'Adverbiale des Ortes', konj: 'Konjunktion', neben: 'Rest des Nebensatzes' };
export const GLIED_FRAGE = { subjekt: 'Wer?', praedikat: 'Was tut?', objekt: 'Wen?', zeit: 'Wann?', art: 'Wie?', ort: 'Wo?', konj: 'leitet den Nebensatz ein', neben: 'folgt auf die Konjunktion' };
// Welche Satzglieder gibt es auf dieser Stufe? Klasse 7 und 8 und die Oberstufe bauen Satzgefüge (stufenOben)
export const stufeVon = (daten, stufe, klasse = 5) => daten.stufenOben?.[klasse]?.[stufe] || daten.stufen[stufe];

const PERSONEN = ['er', 'ich', 'wir', 'sie'];
const gross = (t) => t.charAt(0).toUpperCase() + t.slice(1);

// Karten für die Schmiede. verben: Infinitive der Verb-Rollen im Rucksack (die zur Schmiede passen), höchstens zwei.
// figur: { kurz }, begleiter: { id, name, artikel } oder null. stufe 1–3 bestimmt, welche Satzglieder vorkommen.
// weitere: auch die zusätzlichen Subjekte (daten.weitereSubjekte: der Zwerg, die Ritter …).
export function karten({ daten, ws, figur, begleiter = null, verben, stufe = 1, weitere = false, klasse = 5 }) {
  const glieder = stufeVon(daten, stufe, klasse).glieder;
  const out = [];
  let n = 0;
  const neu = (k) => out.push({ id: `k${++n}`, ...k });
  // Subjekte: die Figur, ich, wir, der Begleiter
  neu({ glied: 'subjekt', text: figur.kurz, person: 'er', wer: 'figur' });
  neu({ glied: 'subjekt', text: 'ich', person: 'ich', wer: 'ich' });
  neu({ glied: 'subjekt', text: 'wir', person: 'wir', wer: 'wir' });
  if (begleiter) neu({ glied: 'subjekt', text: `${begleiter.artikel} ${begleiter.name}`, person: 'er', wer: 'begleiter', begleiter: begleiter.id });
  if (weitere) for (const w of daten.weitereSubjekte || []) neu({ glied: 'subjekt', text: w.text, person: w.person, wer: 'andere', bonus: w.bonus });
  // Prädikate: je Verb die Formen für er, ich, wir – dazu eine falsche Personalform (du), wenn es sie gibt
  for (const inf of verben) {
    const v = ws.verben.find((x) => x.infinitiv === inf);
    const formen = [...new Set(PERSONEN.map((p) => v.praesens[p]))];
    for (const f of formen) neu({ glied: 'praedikat', text: f, verb: inf });
    if (!formen.includes(v.praesens.du)) neu({ glied: 'praedikat', text: v.praesens.du, verb: inf });
  }
  // Objekte (ab Stufe 2): passende Objekte der Verben, dazu Karten im falschen Fall
  if (glieder.includes('objekt')) {
    const objekte = [...new Set(verben.flatMap((inf) => daten.verben[inf].objekte))];
    for (const o of objekte) neu({ glied: 'objekt', text: o });
    for (const [falsch, richtig] of Object.entries(daten.falscherFall)) if (objekte.includes(richtig)) neu({ glied: 'objekt', text: falsch, falsch: true });
  }
  // Adverbiale (ab Stufe 3)
  for (const typ of ADVERBIAL) {
    if (!glieder.includes(typ)) continue;
    for (const a of [...new Set(verben.flatMap((inf) => daten.verben[inf][typ]))]) neu({ glied: typ, text: a });
  }
  // Nebensatz (ab Klasse 7): Konjunktion und Rest, der Rest auch mit dem Verb an der falschen Stelle
  if (glieder.includes('konj')) {
    for (const k of daten.nebensatz.konjunktionen) if (k.klasse === klasse) neu({ glied: 'konj', text: k.text, sinn: k.sinn });
    for (const s of daten.nebensatz.saetze) {
      neu({ glied: 'neben', text: s.text, sinn: s.sinn, sinnHeilen: s.sinnHeilen || [] });
      neu({ glied: 'neben', text: s.falsch, falsch: true, richtig: s.text });
    }
  }
  return out;
}

// Satzglieder der Leiste: Jede Karte ist eins, Konjunktion und Rest des Nebensatzes gehören zusammen
export function bloecke(leiste) {
  const out = [];
  for (const k of leiste) {
    const letzter = out[out.length - 1];
    if (k.glied === 'neben' && letzter?.length === 1 && letzter[0].glied === 'konj') letzter.push(k);
    else out.push([k]);
  }
  return out;
}
export const istNebensatz = (block) => block?.[0].glied === 'konj';
// Nach welchen Karten steht ein Komma? Vor und nach jedem Nebensatz
export function kommaNach(leiste) {
  const b = bloecke(leiste);
  return new Set(b.slice(0, -1).filter((x, i) => istNebensatz(x) || istNebensatz(b[i + 1])).map((x) => x[x.length - 1]));
}

// Der Satz aus der Leiste (Reihenfolge der Karten), mit großem Anfangsbuchstaben und Punkt
export const satzText = (leiste) => {
  const komma = kommaNach(leiste);
  return leiste.length ? gross(leiste.map((k) => k.text + (komma.has(k) ? ',' : '')).join(' ')) + '.' : '';
};

// Satzprüfung. Ergebnis: { gueltig, fehler (freundliche Erklärung), satz, verb, subjekt, objekt, adverbiale }
export function pruefeSatz(leiste, { daten, ws }) {
  const satz = satzText(leiste);
  const nein = (fehler) => ({ gueltig: false, fehler, satz });
  const von = (g) => leiste.filter((k) => k.glied === g);
  const pr = von('praedikat'), su = von('subjekt'), ob = von('objekt');
  if (!pr.length) return nein('Es fehlt das Prädikat – das Verb, das sagt, was jemand tut.');
  if (pr.length > 1) return nein('Ein Satz braucht genau ein Prädikat.');
  if (!su.length) return nein('Es fehlt das Subjekt. Frag: Wer tut etwas?');
  if (su.length > 1) return nein('Ein Satz braucht genau ein Subjekt.');
  const p = pr[0], s = su[0];
  // Nebensätze zuerst für sich prüfen
  const glieder = bloecke(leiste), stelle = glieder.findIndex((b) => b[0] === p);
  const nebensaetze = glieder.filter(istNebensatz);
  for (const [i, b] of glieder.entries()) {
    if (b[0].glied === 'neben') return nein(`Vor „${b[0].text}“ fehlt die Konjunktion, die den Nebensatz einleitet.`);
    if (!istNebensatz(b)) continue;
    const [k, n] = b;
    if (!n) return nein(`Nach „${k.text}“ muss gleich der Rest des Nebensatzes folgen.`);
    if (n.falsch) return nein(`Im Nebensatz steht das gebeugte Verb am Ende: „… ${n.richtig}“.`);
    if (i > 0 && i < glieder.length - 1) return nein('Stell den Nebensatz ganz an den Anfang oder ganz ans Ende.');
    const sinn = daten.nebensatz.sinn[k.sinn];
    if (!n.sinn.includes(k.sinn) && !(p.verb === 'heilen' && n.sinnHeilen.includes(k.sinn))) return nein(`„${k.text}“ nennt ${sinn.nennt}. Das passt hier nicht zu „${n.text}“.`);
    if (k.sinn === 'konsekutiv' && i === 0) return nein('Ein Konsekutivsatz mit „sodass“ kann nicht vor dem Hauptsatz stehen: Erst kommt die Ursache, dann die Folge.');
    if (k.sinn === 'temporal' && von('zeit').length) return nein('Das sind zwei Zeitangaben. Nimm die Adverbiale der Zeit oder den Temporalsatz.');
  }
  if (stelle !== 1) {
    if (istNebensatz(glieder[0])) return nein('Ein Nebensatz am Anfang ist das erste Satzglied. Gleich danach steht das Prädikat.');
    return nein(stelle === 0
      ? 'Steht das Prädikat vorn, wird der Satz zur Frage. Im Aussagesatz steht es an zweiter Stelle.'
      : 'Im Aussagesatz steht das Prädikat an zweiter Stelle.');
  }
  const v = ws.verben.find((x) => x.infinitiv === p.verb);
  const passend = v.praesens[s.person];
  if (p.text !== passend) return nein(`„${s.text}“ und „${p.text}“ passen nicht zusammen. Es heißt: ${s.text} ${passend}.`);
  const regeln = daten.verben[p.verb];
  if (ob.length > 1) return nein('Ein Objekt reicht – nimm nur eins.');
  const o = ob[0] || null;
  if (o?.falsch) return nein(`Nach „${p.verb}“ fragt man „Wen?“ – es heißt „${daten.falscherFall[o.text]}“, nicht „${o.text}“.`);
  if (o && !regeln.objekte.includes(o.text)) return nein(`„${p.verb}“ passt nicht zu „${o.text}“ – überleg, wen man ${p.verb} möchte.`);
  const adverbiale = {};
  for (const typ of ADVERBIAL) {
    const a = von(typ);
    if (a.length > 1) return nein(`Nimm nur eine Karte für „${GLIED_FRAGE[typ]}“.`);
    if (a[0] && !regeln[typ].includes(a[0].text)) return nein(`„${a[0].text}“ passt nicht gut zu „${p.verb}“.`);
    if (a[0]) adverbiale[typ] = a[0].text;
  }
  return { gueltig: true, fehler: '', satz, verb: p.verb, subjekt: s, objekt: o?.text || null, adverbiale, nebensaetze: nebensaetze.map(([k, n]) => ({ sinn: k.sinn, text: `${k.text} ${n.text}` })) };
}

// Umstellprobe: ein Satzglied an den Anfang stellen. Das Prädikat bleibt an zweiter Stelle, die übrigen Satzglieder
// folgen in ihrer Reihenfolge. Stellt man das Prädikat selbst nach vorn, wird der Satz zur Frage (ungültig).
export function umstellen(leiste, i) {
  const p = leiste.find((k) => k.glied === 'praedikat');
  if (!p || leiste[i] === p) return [leiste[i], ...leiste.filter((_, k) => k !== i)];
  return [leiste[i], p, ...leiste.filter((k, n) => n !== i && k !== p)];
}
// Ist neu eine gelungene Umstellung von alt? Dieselben Karten, ein anderes Satzglied vorn, und der Satz ist gültig.
export function istUmstellung(alt, neu, ctx) {
  if (alt.length !== neu.length || !neu.every((k) => alt.includes(k)) || neu[0] === alt[0]) return false;
  return pruefeSatz(neu, ctx).gueltig;
}

// Werte der Spruchrolle aus dem geprüften Satz. verbDef: die Verb-Rolle aus items.json, stern: deren Sternstufe im
// Rucksack (so wächst die Spruchrolle mit dem Lauf). Die Umstellprobe macht sie eine Sternstufe stärker.
// Ergebnis: { werte (wie bei einem Gegenstand: schaden, block, heilung, abklingzeit, startblock, glueck, sofort,
//   verzoegerung), zeilen (Erklärung je Satzglied), stufe (Sternstufe der Spruchrolle) }
export function spruchWerte(r, { daten, verbDef, stern = 1, umgestellt = false, applyMod, bestellung = null }) {
  let prozent = 0, abk = 0, startblock = 0, glueck = 0, sofort = false, verzoegerung = 0;
  const zeilen = [`Prädikat „${r.verb}“: ${verbDef.schaden ? 'Schaden' : verbDef.heilung ? 'Heilung' : 'Block'} wie die Rolle „${verbDef.name}“ ${'★'.repeat(Math.min(MAX_STERN, stern))}`];
  const nimm = (w, text) => {
    prozent += w.prozent || 0; abk += w.abklingzeit || 0; startblock += w.startblock || 0; glueck += w.glueck || 0;
    if (w.sofort) sofort = true;
    verzoegerung = Math.max(verzoegerung, w.verzoegerung || 0);
    zeilen.push(text);
  };
  const sb = r.subjekt.bonus || (r.subjekt.wer === 'begleiter' ? daten.subjektBonus.begleiter[r.subjekt.begleiter] : daten.subjektBonus[r.subjekt.wer]);
  if (sb) nimm(sb, `Subjekt „${r.subjekt.text}“: ${sb.text}`);
  if (r.objekt) nimm(daten.objektBonus, `Objekt „${r.objekt}“: ${daten.objektBonus.text}`);
  for (const typ of ADVERBIAL) {
    const a = r.adverbiale[typ];
    if (a) nimm(daten.adverbiale[a].wirkung, `${GLIED_NAME[typ]} „${a}“: ${daten.adverbiale[a].text}`);
  }
  for (const n of r.nebensaetze || []) nimm(daten.nebensatz.sinn[n.sinn].wirkung, `${daten.nebensatz.sinn[n.sinn].name} „${n.text}“: ${daten.nebensatz.sinn[n.sinn].text}`);
  if (bestellung) nimm(bestellung.wirkung, `Bestellung erfüllt: ${wirkungText(bestellung.wirkung)}`);
  const stufe = Math.min(MAX_STERN, stern + (umgestellt ? 1 : 0));
  if (umgestellt) zeilen.push(daten.umstellBonus.text);
  const sd = starDef(verbDef, stufe);
  const basis = { abklingzeit: sd.abklingzeit };
  for (const k of ['schaden', 'block', 'heilung', 'gift', 'brand', 'kaelte', 'regeneration']) if (sd[k]) basis[k] = sd[k];
  const werte = applyMod(basis, { prozent, abklingzeit: abk });
  if (startblock) werte.startblock = startblock;
  if (glueck) werte.glueck = glueck;
  if (sofort) werte.sofort = true;
  if (verzoegerung) werte.verzoegerung = verzoegerung;
  return { werte, zeilen, stufe };
}

const wirkungText = (w) => [w.prozent && `+${w.prozent} %`, w.abklingzeit && `${-w.abklingzeit} % schneller`].filter(Boolean).join(', ');

// ---------- Besuch mit Bestellung ----------

// Darf die Schmiede heute unter den Begegnungen sein? Ab Tag 2, höchstens alle drei Tage, höchstens dreimal im Lauf.
export function schmiedeOffen(run, daten) {
  const b = daten.besuch;
  if (run.day < b.abTag || (run.satzschmiedeBesuche || 0) >= b.hoechstens) return false;
  return run.satzschmiedeTag == null || run.day - run.satzschmiedeTag >= b.abstand;
}

// Eine Bestellung passend zur Stufe, möglichst eine, die es in diesem Lauf noch nicht gab
export function waehleBestellung(daten, stufe, run, rng = Math.random, klasse = 5) {
  const eigene = daten.stufenOben?.[klasse] ? daten.bestellungenOben.filter((b) => b.klasse === klasse) : daten.bestellungen;
  const moeglich = eigene.filter((b) => b.stufe <= stufe && (!b.bedingung.begleiter || run.begleiter));
  const neu = moeglich.filter((b) => !(run.bestellungen || []).includes(b.id));
  const liste = neu.length ? neu : moeglich;
  // höhere Stufen bevorzugt: Bestellungen der eigenen Stufe doppelt so oft
  const gewichtet = liste.flatMap((b) => (b.stufe === stufe ? [b, b] : [b]));
  return gewichtet[Math.floor(rng() * gewichtet.length)];
}

const PLURAL_OBJEKTE = ['die Orks', 'auf die Orks'];
const SCHADEN_VERBEN = ['schlagen', 'stechen', 'schießen', 'stürmen'];

// Erfüllt der (gültige) Satz die Bestellung? umgestellt: die Umstellprobe ist bestanden.
export function erfuellt(bestellung, r, leiste, umgestellt = false) {
  const b = bestellung.bedingung;
  if (b.nichtFigur && r.subjekt.wer === 'figur') return false;
  if (b.begleiter && r.subjekt.wer !== 'begleiter') return false;
  if (b.subjekt && r.subjekt.text !== b.subjekt) return false;
  if (b.mehrzahl && !['wir', 'sie'].includes(r.subjekt.person)) return false;
  if (b.wirkung === 'schaden' && !SCHADEN_VERBEN.includes(r.verb)) return false;
  if (b.wirkung === 'schutz' && SCHADEN_VERBEN.includes(r.verb)) return false;
  if (b.objekt && !r.objekt) return false;
  if (b.objektPlural && !PLURAL_OBJEKTE.includes(r.objekt)) return false;
  if (b.objektText && r.objekt !== b.objektText) return false;
  if (b.glied && !r.adverbiale[b.glied]) return false;
  if (b.adverbialVorn && !ADVERBIAL.includes(leiste[0]?.glied)) return false;
  if (b.mindestens && bloecke(leiste).length < b.mindestens) return false;
  const ns = r.nebensaetze || [];
  if (b.nebensatz && !ns.length) return false;
  if (b.sinn && !ns.some((n) => n.sinn === b.sinn)) return false;
  if (b.nebensatzVorn) { const erster = bloecke(leiste)[0]; if (!istNebensatz(erster) || (b.sinn && erster[0].sinn !== b.sinn)) return false; }
  if (b.zwei && new Set(ns.map((n) => n.sinn)).size < 2) return false;
  if (b.umstellung && !umgestellt) return false;
  return true;
}

// Karten für einen Besuch ziehen: aus dem großen Vorrat eine wechselnde Auswahl, die zur Bestellung passt.
// Die Figur, ein passendes Prädikat und (wenn nötig) passende Objekte und Adverbiale sind immer dabei.
export function zieheKarten(pool, bestellung, rng = Math.random) {
  const misch = (l) => l.map((x) => [rng(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const von = (g) => pool.filter((k) => k.glied === g);
  const b = bestellung?.bedingung || {};
  const subj = von('subjekt');
  const pflicht = subj.filter((k) => k.wer === 'figur' || (b.begleiter && k.wer === 'begleiter') || (b.subjekt && k.text === b.subjekt));
  const mehr = b.mehrzahl ? misch(subj.filter((k) => ['wir', 'sie'].includes(k.person))).slice(0, 1) : [];
  const subjekte = [...new Set([...pflicht, ...mehr, ...misch(subj)])].slice(0, 5);
  const out = [...subjekte];
  // Prädikate: alle Formen der Verben (die Personalformen der gezogenen Subjekte sind so sicher dabei)
  out.push(...von('praedikat'));
  const obj = von('objekt');
  if (obj.length) {
    const richtig = obj.filter((k) => !k.falsch), falsch = obj.filter((k) => k.falsch);
    const muss = richtig.filter((k) => (b.objektPlural && PLURAL_OBJEKTE.includes(k.text)) || (b.objektText && k.text === b.objektText));
    out.push(...new Set([...muss, ...misch(richtig)].slice(0, Math.max(4, muss.length))), ...misch(falsch).slice(0, 2));
  }
  for (const typ of ADVERBIAL) {
    const a = von(typ);
    if (a.length) out.push(...misch(a).slice(0, 2));
  }
  const konj = von('konj');
  if (konj.length) { // Platz für die Nebensätze: nur vier Subjekte, ein Objekt im falschen Fall und eine Adverbiale der Art und Weise
    const weg = (l) => l.forEach((k) => out.splice(out.indexOf(k), 1));
    weg(subjekte.slice(Math.max(4, pflicht.length)));
    weg(out.filter((k) => k.glied === 'art').slice(1));
    weg(misch(out.filter((k) => k.glied === 'objekt' && k.falsch)).slice(1));
    // vier Konjunktionen, drei richtige Reste und einer mit falscher Verbstellung
    const reste = misch(von('neben').filter((k) => !k.falsch)), falsch = misch(von('neben').filter((k) => k.falsch));
    const ziele = b.sinn ? [b.sinn] : b.zwei ? ['kausal', 'final'] : [misch(['kausal', 'konzessiv', 'final'])[0]];
    const mussK = konj.filter((k) => ziele.includes(k.sinn)), mussR = ziele.map((z) => reste.find((r) => r.sinn.includes(z)));
    out.push(...[...new Set([...mussK, ...misch(konj)])].slice(0, 4));
    const gewaehlt = [...new Set([...mussR, ...reste])].slice(0, 3);
    out.push(...gewaehlt, falsch.find((f) => f.richtig === mussR[0].text));
  }
  return out;
}

// Lernstand im Thema Satzglieder: zweimal gleich ein gültiger Satz → nächste Stufe (wie bei den Aufgaben)
// min: unterste Stufe des Themas in dieser Klassenstufe
export function verbucheSatz(profil, gleichRichtig, min = 1) {
  profil.lernstand ||= {};
  const l = (profil.lernstand[THEMA_SATZ] ||= { stufe: 1, sicher: 0 });
  l.stufe = Math.max(l.stufe, min);
  let aufgestiegen = false;
  if (gleichRichtig) {
    l.sicher++;
    if (l.sicher >= 2 && l.stufe < 3) { l.stufe++; l.sicher = 0; aufgestiegen = true; }
  } else l.sicher = 0;
  delete l.geschaetzt;
  return { aufgestiegen, stufe: l.stufe };
}

// Grund-Sternstufe der Spruchrolle: die der Verb-Rolle im Rucksack (die beste, wenn es mehrere gibt), mindestens
// die Stufe des Tages (daten.sternAbTag) – so bleibt die Spruchrolle bis zum Ende der Reise nützlich.
export function schmiedeStern(run, defs, inf, daten = {}) {
  const st = run.items.filter((p) => p.area === 'bag' && defs[p.id]?.art === 'verb' && defs[p.id].name === inf).map((p) => p.stern || 1);
  const tag = Math.max(1, ...Object.entries(daten.sternAbTag || {}).filter(([t]) => (run.day || 1) >= +t).map(([, s]) => s));
  return Math.max(tag, ...st);
}

// Verben im Rucksack, aus denen man schmieden kann (sonst die Grundverben), höchstens zwei
export function schmiedeVerben(run, defs, daten) {
  const imRucksack = [...new Set(run.items.filter((p) => p.area === 'bag' && defs[p.id]?.art === 'verb').map((p) => defs[p.id].name))]
    .filter((inf) => daten.verben[inf]);
  return (imRucksack.length ? imRucksack : daten.grundverben).slice(0, 2);
}
