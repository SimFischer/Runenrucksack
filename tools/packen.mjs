// Packt alle Spieldateien (Liste FILES in sw.js) in wenige Pakete unter pakete/ und trägt deren Prüfsummen in sw.js ein.
// Nach jeder Änderung an Spieldateien und vor dem Hochladen aufrufen:  node tools/packen.mjs
import { readFileSync, writeFileSync, readdirSync, rmSync, mkdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import vm from 'node:vm';

const wurzel = new URL('../', import.meta.url), url = (f) => new URL(f, wurzel);
const TEXT = /\.(html|js|css|json|webmanifest)$/;

// sw.js ausführen, um Liste, Regeln und Stand zu bekommen
export function swInhalt() {
  const self = { addEventListener() {} };
  return vm.runInNewContext(readFileSync(url('sw.js'), 'utf8') + '\n;({ FILES, STAND, KERN, paketVon })', { self, Set, URL });
}

export function baue() {
  const { FILES, paketVon } = swInhalt(), gruppen = {};
  for (const f of FILES) if (f !== './') (gruppen[paketVon(f)] ||= []).push(f);
  return Object.fromEntries(Object.entries(gruppen).map(([name, dateien]) => {
    dateien.sort();
    let daten;
    if (name === 'code') {
      const fremd = dateien.filter((f) => !TEXT.test(f));
      if (fremd.length) throw new Error('Keine Textdateien im Paket „code“: ' + fremd);
      // Zeilenenden vereinheitlichen, sonst hinge die Prüfsumme vom Rechner ab
      daten = Buffer.from(JSON.stringify(Object.fromEntries(dateien.map((f) => [f, readFileSync(url(f), 'utf8').replace(/\r\n/g, '\n')]))));
    } else {
      const inhalte = dateien.map((f) => (TEXT.test(f) ? Buffer.from(readFileSync(url(f), 'utf8').replace(/\r\n/g, '\n')) : readFileSync(url(f))));
      const verzeichnis = Buffer.from(JSON.stringify(dateien.map((f, i) => [f, inhalte[i].length]))), laenge = Buffer.alloc(4);
      laenge.writeUInt32BE(verzeichnis.length);
      daten = Buffer.concat([laenge, verzeichnis, ...inhalte]);
    }
    return [name, { daten, summe: createHash('sha256').update(daten).digest('hex').slice(0, 10), datei: (s) => `${name}-${s}.${name === 'code' ? 'json' : 'bin'}`, anzahl: dateien.length }];
  }));
}

if (process.argv[1]?.endsWith('packen.mjs')) {
  const pakete = baue();
  if (!existsSync(url('pakete/'))) mkdirSync(url('pakete/'));
  const namen = new Set(Object.values(pakete).map((p) => p.datei(p.summe)));
  for (const f of readdirSync(url('pakete/'))) if (!namen.has(f)) rmSync(url('pakete/' + f));
  for (const p of Object.values(pakete)) {
    const f = p.datei(p.summe);
    if (!existsSync(url('pakete/' + f))) writeFileSync(url('pakete/' + f), p.daten);
    console.log(f.padEnd(34), String(p.anzahl).padStart(4), 'Dateien', (p.daten.length / 1e6).toFixed(1), 'MB');
  }
  const stand = '{\n' + Object.entries(pakete).map(([n, p]) => `  '${n}': ['${p.summe}', ${p.daten.length}],\n`).join('') + '}';
  const sw = readFileSync(url('sw.js'), 'utf8').replace(/\r\n/g, '\n');
  writeFileSync(url('sw.js'), sw.replace(/const STAND = \{[\s\S]*?\};\n\/\/ Ende des Stands/, `const STAND = ${stand};\n// Ende des Stands`));
}
