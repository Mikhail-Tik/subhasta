/* node tools/duel/street/horse.mjs <work>: the head, the mane and the tail of the courier's bay (field3d/courier/horse.ts), which are carved in
   code, written out for Blender: <work>/horse-head.json {p, n, c, kind, f}. The barrel and the legs are courier/bay.glb. */
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rolldown } from 'rolldown';
const here = dirname(fileURLToPath(import.meta.url)), courier = join(here, '../../../src/field3d/courier'), work = process.argv[2];
const src = readFileSync(join(courier, 'horse.ts'), 'utf8');
const end = src.indexOf('export function mount');
const own = src.slice(0, end) + '\nexport { skin, face, hair, skull, Carving, NECK, FACE };\n';
const b = await rolldown({ input: 'v:horse', plugins: [{ name: 'v', resolveId: (id, from) => id === 'v:horse' ? join(courier, 'horse-own.ts') : null, load: (id) => id.endsWith('horse-own.ts') ? { code: own, moduleType: 'ts' } : null }], treeshake: true });
const dir = mkdtempSync(join(work, 'h-')), file = join(dir, 'h.mjs');
await b.write({ file, format: 'esm', inlineDynamicImports: true });
const h = await import(file), k = new h.Carving();
h.skin(k, h.skull, [...h.skull, ...h.NECK], h.FACE, 62, 56, .24, [9, 11]); h.face(k); h.hair(k);
const g = k.finish(), A = (n) => Array.from(g.getAttribute(n).array);
writeFileSync(join(work, 'horse-head.json'), JSON.stringify({ p: A('position'), n: A('normal'), c: A('color'), kind: A('kind'), f: Array.from(g.index.array), size: g.getAttribute('normal').itemSize, cs: g.getAttribute('color').itemSize }));
console.log(g.getAttribute('position').count, 'points', g.index.count / 3, 'faces');
