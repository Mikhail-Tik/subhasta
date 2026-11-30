/* tools/build-geo.mjs — writes src/data/geo/rivers.json from the atlas's Natural Earth layer (../src/data_geo.js).

   Natural Earth is in the public domain. Rivers keep the atlas's encoding: `c` is a flat list of integers, the first pair is
   longitude and latitude in hundredths of a degree, every later pair is a step from the point before. `r` is Natural Earth's scale
   rank (1 — the great rivers). Run when the atlas's layer changes:  npm run geo */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import vm from 'node:vm';

const here = dirname(fileURLToPath(import.meta.url));
const src = readFileSync(join(here, '..', '..', 'src', 'data_geo.js'), 'utf8');
const box = {};
vm.createContext(box);
vm.runInContext(src.replace(/^const /gm, 'var '), box);
const G = box.GEO_NE;
if (!G || !Array.isArray(G.rivers)) throw new Error('GEO_NE.rivers not found in src/data_geo.js');
const rivers = G.rivers.filter((r) => r.c.length >= 4).map((r) => ({ r: r.r, c: r.c }));
const out = { source: 'Natural Earth (public domain), via the atlas layer src/data_geo.js', unit: 0.01, rivers };
mkdirSync(join(here, '..', 'src', 'data', 'geo'), { recursive: true });
const text = JSON.stringify(out);
writeFileSync(join(here, '..', 'src', 'data', 'geo', 'rivers.json'), text + '\n');
console.log(`rivers.json: ${rivers.length} rivers, ${rivers.reduce((s, r) => s + r.c.length / 2, 0)} points, ${(text.length / 1024).toFixed(0)} KB`);
