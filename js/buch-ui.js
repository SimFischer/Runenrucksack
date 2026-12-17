// Buch der Wörter: Bildschirm mit Seiten, Fortschrittsbalken und Karten; Einblendung bei neuen Entdeckungen.
import { G, emit } from './state.js';
import { seitenStand } from './buch.js';
import { freieItems } from './fortschritt.js';
import { imBestand } from './pakete.js';
import { kapitelFrei } from './kapitel.js';
import { iconHtml, genusChip, abzeichenHtml } from './ui.js';
import { sym } from './symbole.js';
import { themenDer } from './aufgaben/wahl.js';

let seiteAktiv = 'komposita';

// Seite „Regeln“: Regelkarten aus den Aufgaben (themen.json), gesammelt in G.PROFIL.regeln – zählt nicht zu den Buch-Einträgen.
const regelSeite = () => ({
  id: 'regeln', symbol: 'buch', titel: 'Regeln', text: 'Regelkarten: Jede Regel, die du beim Lösen einer Aufgabe richtig angewendet hast, landet hier.',
  eintraege: themenDer(G.THEMEN, G.PROFIL.klassenstufe).flatMap((t) => t.regeln.map((r) => ({ id: `regel:${r.id}`, regel: r, thema: t }))),
});

// Seite „Sprüche“: alle Sätze aus der Satzschmiede (G.PROFIL.sprueche, nur auf dem Gerät)
const spruchSeite = () => ({
  id: 'sprueche', symbol: 'stern', titel: 'Sprüche', text: 'Alle Sätze, die du in der Satzschmiede geschmiedet hast. Sie bleiben nur auf diesem Gerät.',
  eintraege: (G.PROFIL.sprueche || []).map((s, i) => ({ id: `spruch:${i}`, spruch: s })),
});

export function zeigeBuch(zurueck = null) {
  document.getElementById('buch-layer')?.remove();
  const box = document.createElement('div');
  box.id = 'buch-layer';
  document.body.append(box);
  const zeichne = () => {
    const entdeckt = new Set([...G.PROFIL.buch, ...(G.PROFIL.regeln || []).map((id) => `regel:${id}`), ...spruchSeite().eintraege.map((e) => e.id)]);
    // Gesperrte Gegenstände (Pakete oder Kapitel, die noch nicht frei sind) erscheinen noch nicht im Buch
    const frei = freieItems(G.PROFIL, G.ITEMS, { achievements: G.ACH, buch: G.BUCH, heroes: G.HEROES });
    const sichtbar = (e) => !e.def || (kapitelFrei(G.PROFIL, e.def.kapitel || 1) && imBestand(e.def, frei, G.DEFS));
    const gesamt = G.BUCH.eintraege.filter(sichtbar).length;
    const seiten = [...G.BUCH.seiten.map((s) => ({ ...s, eintraege: s.eintraege.filter(sichtbar) })).filter((s) => s.eintraege.length), regelSeite(), spruchSeite()];
    const seite = { ...(seiten.find((s) => s.id === seiteAktiv) || seiten[0]) };
    const stand = seitenStand(seite, entdeckt);
    box.innerHTML = `
      <div class="buch-card" data-tut="buch-fenster">
        <header class="buch-head">
          <h2>${sym('buch')} Buch der Wörter</h2>
          <span class="buch-total">${G.PROFIL.buch.length} von ${gesamt} entdeckt · ${(G.PROFIL.regeln || []).length} Regeln</span>
          <button class="btn primary" data-close>Schließen</button>
        </header>
        <nav class="buch-tabs">${seiten.map((s) => {
          const st = seitenStand(s, entdeckt);
          return `<button class="buch-tab${s.id === seiteAktiv ? ' on' : ''}${st.voll && st.gesamt ? ' voll' : ''}" data-seite="${s.id}">
            <span>${sym(s.symbol)} ${s.titel}</span>
            <span class="buch-bar"><i style="width:${st.gesamt ? Math.round((st.gefunden / st.gesamt) * 100) : 0}%"></i></span>
            <small>${st.gefunden}/${st.gesamt}</small></button>`;
        }).join('')}</nav>
        <p class="buch-intro">${seite.text}</p>
        <div class="buch-grid${seite.id === 'sprueche' ? ' sprueche' : ''}">${seite.eintraege.map((e) => karte(e, entdeckt.has(e.id))).join('')
          || (seite.id === 'sprueche' ? '<p class="buch-leer">Noch keine Sprüche. Die Satzschmiede findest du manchmal bei den Begegnungen am Morgen.</p>' : '')}</div>
      </div>`;
    box.querySelector('[data-close]').onclick = () => { box.remove(); emit('buchZu'); zurueck?.(); };
    box.querySelectorAll('[data-seite]').forEach((b) => { b.onclick = () => { seiteAktiv = b.dataset.seite; zeichne(); }; });
  };
  zeichne();
  emit('buchAuf');
}

function karte(e, da) {
  if (e.spruch) {
    return `<div class="buch-eintrag spruch-karte"><img src="assets/ui/satzschmiede/spruchrolle.webp" alt="">
      <span><b>${e.spruch.satz}</b><small>${e.spruch.werte}${e.spruch.umgestellt ? ' · Umstellprobe bestanden' : ''}</small></span></div>`;
  }
  if (e.regel) {
    return da ? `<div class="buch-eintrag regel-karte"><span class="regel-emoji">${sym('buch')}</span><b>${e.thema.name}</b><small>${e.regel.text}</small></div>`
      : `<div class="buch-eintrag regel-karte dunkel"><span class="regel-emoji">${sym('menue')}</span><b>???</b><small>${e.thema.name}</small></div>`;
  }
  const sterne = e.stern && e.seite === 'stufen' ? `<em class="buch-sterne">${'★'.repeat(e.stern)}</em>` : '';
  const bild = e.seite === 'saetze'
    ? `<span class="buch-pair">${iconHtml(e.subjekt, 'buch-img')}<b>+</b>${iconHtml(e.def, 'buch-img')}</span>`
    : `<span class="buch-pic${e.stern === 4 ? ' legendaer' : ''}"${e.def.leuchten ? ` style="--glow:${e.def.leuchten}"` : ''}>${iconHtml(e.def, 'buch-img')}${sterne}${e.def.abzeichen && e.seite === 'komposita' ? `<em class="buch-kraft">${abzeichenHtml(e.def)}</em>` : ''}</span>`;
  if (!da) return `<div class="buch-eintrag dunkel">${bild}<b>???</b></div>`;
  return `<div class="buch-eintrag">${bild}
    <b>${e.artikel ? genusChip(e.artikel) + ' ' : ''}${e.name}</b>
    ${e.wirkung ? `<small class="buch-wirkung">${e.wirkung}</small>` : ''}
    ${e.hinweis ? `<small class="buch-hinweis">${e.hinweis}</small>` : ''}</div>`;
}

// Neuer Erfolg während des Laufs: dieselbe Einblendung, nur golden beschriftet.
export function meldeRegel(thema, regel) {
  warteschlange.push({ regel: { thema, regel } });
  if (!zeigt) naechste();
}

export function meldeErfolg(e) {
  if (!e) return;
  warteschlange.push({ erfolg: e });
  if (!zeigt) naechste();
}

// Kurze Einblendung „Neu im Buch der Wörter!“ mit Glanz – hält das Spiel nicht an.
const warteschlange = [];
let zeigt = false;
export function meldeNeu(ids) {
  for (const id of ids) {
    const e = G.BUCH.byId.get(id);
    if (e) warteschlange.push(e);
  }
  if (!zeigt) naechste();
}

function naechste() {
  const e = warteschlange.shift();
  if (!e) { zeigt = false; return; }
  zeigt = true;
  const n = document.createElement('div');
  n.className = 'buch-neu';
  if (e.regel) n.innerHTML = `<span class="buch-neu-pic">${sym('menue')}</span><span><small>Neue Regelkarte im Buch!</small><b>${e.regel.thema.name}</b></span>`;
  else if (e.erfolg) n.innerHTML = `<span class="buch-neu-pic">${sym('pokal')}</span><span><small>Neuer Erfolg!</small><b>${e.erfolg.name}</b></span>`;
  else n.innerHTML = `<span class="buch-neu-pic">${iconHtml(e.def, 'buch-img')}</span>
    <span><small>Neu im Buch der Wörter!</small><b>${e.seite === 'stufen' ? '★'.repeat(e.stern) + ' ' : ''}${e.artikel ? e.artikel + ' ' : ''}${e.name}</b></span>`;
  document.body.append(n);
  setTimeout(() => n.remove(), 2400);
  setTimeout(naechste, warteschlange.length ? 900 : 2400);
}
