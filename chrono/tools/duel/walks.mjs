/* tools/duel/walks.mjs — DP-4: how those on the chain bridge walk and stop, out of the same recordings of living men and by the same hand as the
   living body's own (tools/living/motion.mjs, which is read here and not changed): only the pieces are others.
     node tools/duel/walks.mjs <folder with .bvh files> <folder with MakeHuman's files>  →  src/duel/sleigh/walks.bin */
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
const CLIPS = `{
  start: ['16_32', 0.0, 4.75, 'he stands, sets off and walks', [0, 0.5]],
  halt: ['16_34', 0.0, 2.85, 'he walks, slows down and stops', [2.6, 2.85]],
  stroll: ['35_01', 0.1, 2.9, 'an even walk', [0, 2.8, 'trunk']],
  brisk: ['07_01', 0.05, 2.55, 'a quicker walk', [0, 2.5, 'trunk']],
}`;
const from = new URL('../living/motion.mjs', import.meta.url), mine = new URL('../living/.walks.mjs', import.meta.url);
const text = readFileSync(from, 'utf8').replace(/export const CLIPS = \{[\s\S]*?\n\};/, `export const CLIPS = ${CLIPS};`).replace('../../src/field3d/living/motion.bin', '../../src/duel/sleigh/walks.bin')
  /* (a walking man's sole is never as still as a waiting man's: it rolls) */
  .replace('sp(A, f) < 0.1 && sp(T, f) < 0.12', 'sp(A, f) < 0.42 && sp(T, f) < 0.34')
  .replace('for (const [m, line] of Object.entries(LINE)) {', "for (const [m, line] of Object.entries(LINE)) { if (quiet[2] && (m === 'thigh' || m === 'shin')) { off[m] = 0; continue; }");
writeFileSync(mine, text); try { await import(mine.href); } finally { rmSync(mine); }
