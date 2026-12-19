// Sammlung: alle Figuren und Rucksack-Designs (später auch Erfolge); gesperrte mit Hinweis, wie man sie bekommt.
import { G, figurBild, saveProfil } from './state.js';
import { figurFrei, designFrei, bedingungText, rangVon, freieItems } from './fortschritt.js';
import { begleiterFrei } from './begleiter.js';
import { toast, iconHtml } from './ui.js';
import { sym } from './symbole.js';
import { SKINS, skinTitel } from './skins.js';
import { skinGlanz } from './state.js';

export const fortschrittCtx = () => ({ achievements: G.ACH, buch: G.BUCH, heroes: G.HEROES, begleiter: G.BEGLEITER, items: G.ITEMS });

// Gewähltes Rucksack-Design anwenden (nur Optik).
export function wendeDesignAn() {
  document.body.dataset.design = G.PROFIL.design || 'leder';
}

let tab = 'figuren';

export function zeigeSammlung(zurueck = null) {
  document.getElementById('sammlung-layer')?.remove();
  const box = document.createElement('div');
  box.id = 'sammlung-layer';
  document.body.append(box);
  const ctx = fortschrittCtx();
  const rang = rangVon(G.PROFIL.xp, G.ACH.raenge).nr;
  const tabs = [['figuren', 'Figuren'], ['begleiter', 'Begleiter'], ['gegenstaende', 'Gegenstände'], ['designs', 'Rucksäcke'], ['skins', 'Skins'], ...(G.ACH.erfolge ? [['erfolge', 'Erfolge']] : [])];
  const frei = new Set(freieItems(G.PROFIL, G.ITEMS, ctx));
  const zeichne = () => {
    let inhalt = '';
    if (tab === 'figuren') {
      inhalt = G.HEROES.map((h) => {
        const frei = figurFrei(G.PROFIL, h);
        const bild = figurBild(h.id) ? `<img src="${figurBild(h.id)}" alt="">` : '';
        const sieg = G.PROFIL.figurSiege.includes(h.id) ? `<span class="sam-sieg" title="Mit dieser Figur schon einen Lauf gewonnen">${sym('pokal')}</span>` : '';
        return `<div class="sam-karte${frei ? '' : ' gesperrt'}" style="--hero:${h.farbe}">
          <div class="sam-bild">${bild}${frei ? '' : `<span class="sam-schloss">${sym('schloss')}</span>`}${sieg}</div>
          <b>${h.name}</b><small>${h.volk}</small>
          <p>${frei ? h.staerke : bedingungText(h.freischaltung, ctx)}</p></div>`;
      }).join('');
    } else if (tab === 'begleiter') {
      inhalt = G.BEGLEITER.map((b) => {
        const frei = begleiterFrei(b, G.PROFIL.xp);
        return `<div class="sam-karte${frei ? '' : ' gesperrt'}">
          <div class="sam-bild"><img src="assets/ui/begleiter/${b.id}.webp" alt="">${frei ? '' : `<span class="sam-schloss">${sym('schloss')}</span>`}</div>
          <b>${frei ? b.name : '???'}</b><small>${frei ? b.rolle : ''}</small>
          <p>${frei ? b.text : bedingungText(b.freischaltung, ctx)}</p></div>`;
      }).join('');
    } else if (tab === 'gegenstaende') {
      // Startpaket und Pakete in der Reihenfolge der Freischaltung; gesperrte als Silhouette mit Schwelle
      const gruppe = (titel, ids, offen, hinweis) => `<div class="sam-paket${offen ? '' : ' gesperrt'}">
          <header><span>${offen ? titel : `${sym('schloss')} ${titel}`}</span><small>${hinweis}</small></header>
          <div class="sam-paket-items">${ids.map((id) => G.DEFS[id]).filter(Boolean).map((d) => `<span>${iconHtml(d, 'sam-item')}<small>${offen ? d.name : '???'}</small></span>`).join('')}</div></div>`;
      const pakete = G.PAKETE?.pakete || [];
      const einzeln = G.ITEMS.filter((d) => d.freischaltung && !d.freischaltung.paket);
      const leiter = [...pakete.map((p) => ({ xp: p.xp, html: () => gruppe(p.name, p.items, p.items.every((id) => frei.has(id)), p.items.every((id) => frei.has(id)) ? p.text : bedingungText({ xp: p.xp }, ctx)) })),
        ...einzeln.map((d) => ({ xp: d.freischaltung.xp || 0, html: () => gruppe(d.name, [d.id], frei.has(d.id), frei.has(d.id) ? 'Legendärer Gegenstand' : bedingungText(d.freischaltung, ctx)) }))]
        .sort((a, b) => a.xp - b.xp);
      inhalt = gruppe('Startpaket', G.PAKETE?.start || [], true, 'Von Anfang an im Laden') + leiter.map((x) => x.html()).join('');
    } else if (tab === 'designs') {
      inhalt = G.ACH.designs.map((d) => {
        const frei = designFrei(G.PROFIL, d);
        const an = G.PROFIL.design === d.id;
        return `<div class="sam-karte${frei ? '' : ' gesperrt'}${an ? ' an' : ''}">
          <div class="sam-design" data-design-vorschau="${d.id}"><span>${sym('truhe')}</span></div>
          <b>${d.name}</b><p>${frei ? d.text : bedingungText(d.freischaltung, ctx)}</p>
          ${frei ? `<button class="btn ${an ? 'primary' : ''}" data-design="${d.id}" ${an ? 'disabled' : ''}>${an ? '✓ Gewählt' : 'Wählen'}</button>` : ''}</div>`;
      }).join('');
    } else if (tab === 'skins') {
      // Skins aus dem Runenbeutel (js/skins.js): je Figur die normale Gestalt und ihre Skins; gefundene kann man tragen
      const besitz = G.PROFIL.skins || [], wahl = G.PROFIL.skinWahl || {};
      const figuren = [...G.HEROES.map((h) => ({ id: h.id, name: h.kurz || h.name, bild: (id) => G.BILDER.figuren?.[id] })), ...G.BEGLEITER.map((b) => ({ id: b.id, name: b.name, bild: (id) => G.BILDER.ui?.begleiter?.[id] }))];
      inhalt = figuren.map((f) => {
        const skins = SKINS.filter((s) => s.ziel === f.id), normal = !skins.some((s) => wahl[f.id] === s.id && besitz.includes(s.id));
        const bild = (s) => { const p = (s && f.bild(s.id)) || f.bild(f.id); return p ? `<img src="assets/${p}" alt="" style="filter:${s && !f.bild(s.id) ? skinGlanz(f.id, s) : 'none'}">` : ''; };
        const karte = (s) => {
          const da = !s || besitz.includes(s.id), an = s ? wahl[f.id] === s.id && da : normal;
          return `<div class="sam-skin${da ? '' : ' gesperrt'}${an ? ' an' : ''}">
            <div class="sam-bild">${da ? bild(s) : `${bild(null)}<span class="sam-schloss">${sym('schloss')}</span>`}</div>
            <b>${s ? (da ? s.name : '???') : 'Normal'}</b><small>${s ? (da ? s.text : 'Liegt vielleicht in einem Runenbeutel.') : ''}</small>
            ${da ? `<button class="btn small ${an ? 'primary' : ''}" data-skin="${f.id}:${s ? s.id : ''}" ${an ? 'disabled' : ''}>${an ? 'Getragen' : 'Tragen'}</button>` : ''}</div>`;
        };
        const titel = skinTitel(G.PROFIL, f.id, G.ACH.erfolge);
        return `<div class="sam-skinreihe"><header>${f.name}${titel ? ` <span class="sam-titel">${sym('pokal')} ${titel}</span>` : ''}</header><div>${karte(null)}${skins.map(karte).join('')}</div></div>`;
      }).join('');
    } else {
      inhalt = G.ACH.erfolge.map((e) => {
        const da = G.PROFIL.erfolge.includes(e.id);
        return `<div class="sam-karte erfolg${da ? '' : ' gesperrt'}"><div class="sam-erfolg">${da ? sym('pokal') : sym('schloss')}</div>
          <b>${e.name}</b><p>${e.text}</p></div>`;
      }).join('');
    }
    const zahl = tab === 'figuren' ? `${G.HEROES.filter((h) => figurFrei(G.PROFIL, h)).length} von ${G.HEROES.length}`
      : tab === 'begleiter' ? `${G.BEGLEITER.filter((b) => begleiterFrei(b, G.PROFIL.xp)).length} von ${G.BEGLEITER.length}`
      : tab === 'gegenstaende' ? `${G.ITEMS.filter((d) => !d.freischaltung || frei.has(d.id)).length} von ${G.ITEMS.length}`
      : tab === 'designs' ? `${G.ACH.designs.filter((d) => designFrei(G.PROFIL, d)).length} von ${G.ACH.designs.length}`
      : tab === 'skins' ? `${(G.PROFIL.skins || []).length} von ${SKINS.length}`
        : `${G.PROFIL.erfolge.length} von ${G.ACH.erfolge.length}`;
    box.innerHTML = `<div class="buch-card sam-card">
      <header class="buch-head"><h2>${sym('pokal')} Sammlung</h2><span class="buch-total">${zahl}</span><button class="btn primary" data-close>Schließen</button></header>
      <nav class="buch-tabs">${tabs.map(([id, t]) => `<button class="buch-tab${id === tab ? ' on' : ''}" data-tab="${id}"><span>${t}</span></button>`).join('')}</nav>
      <div class="sam-grid">${inhalt}</div></div>`;
    box.querySelector('[data-close]').onclick = () => { box.remove(); zurueck?.(); };
    box.querySelectorAll('[data-tab]').forEach((b) => { b.onclick = () => { tab = b.dataset.tab; zeichne(); }; });
    box.querySelectorAll('[data-design]').forEach((b) => {
      b.onclick = () => {
        G.PROFIL.design = b.dataset.design;
        saveProfil();
        wendeDesignAn();
        toast(`Dein Rucksack trägt jetzt: ${G.ACH.designs.find((d) => d.id === b.dataset.design).name}`);
        zeichne();
      };
    });
    box.querySelectorAll('[data-skin]').forEach((b) => {
      b.onclick = () => {
        const [figur, skin] = b.dataset.skin.split(':');
        G.PROFIL.skinWahl = { ...(G.PROFIL.skinWahl || {}) };
        if (skin) G.PROFIL.skinWahl[figur] = skin; else delete G.PROFIL.skinWahl[figur];
        saveProfil();
        zeichne();
      };
    });
  };
  zeichne();
}

// Vor dem Lauf (nach Figur und Begleiter): Rucksack-Design wählen – nur, wenn schon mehr als eines frei ist.
export function zeigeDesignWahl(weiter) {
  const frei = G.ACH.designs.filter((d) => designFrei(G.PROFIL, d));
  if (frei.length < 2) { weiter(); return; }
  const box = document.createElement('div');
  box.id = 'sammlung-layer';
  const zeichne = () => {
    box.innerHTML = `<div class="buch-card sam-card design-wahl">
      <header class="buch-head"><h2>Welcher Rucksack kommt mit?</h2><button class="btn primary big" data-los>Aufbrechen</button></header>
      <div class="sam-grid">${frei.map((d) => `<button class="sam-karte${G.PROFIL.design === d.id ? ' an' : ''}" data-design="${d.id}">
        <div class="sam-design" data-design-vorschau="${d.id}"></div><b>${d.name}</b><p>${d.text}</p></button>`).join('')}</div></div>`;
    box.querySelectorAll('[data-design]').forEach((b) => {
      b.onclick = () => { G.PROFIL.design = b.dataset.design; saveProfil(); wendeDesignAn(); zeichne(); };
    });
    box.querySelector('[data-los]').onclick = () => { box.remove(); weiter(); };
  };
  document.body.append(box);
  zeichne();
}
