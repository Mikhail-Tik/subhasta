/* tools/austerlitz/dump.mjs — what record.py draws, taken from the page's own modules (src/austerlitz), so that the recording and the page cannot part.
   node --experimental-strip-types tools/austerlitz/dump.mjs <folder> <plan.json>   plan: {fps, aspect, frames:[{t, day, shut}]} or {fps, aspect, seconds, take} */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import * as shaders from '../../src/austerlitz/shaders.ts';
import { near } from '../../src/austerlitz/near.ts';
import { look } from '../../src/austerlitz/look.ts';
import { TAKES } from './takes.mjs';
const [, , out, plan] = process.argv, p = JSON.parse(readFileSync(plan, 'utf8')), n = near();
mkdirSync(out, { recursive: true });
writeFileSync(`${out}/near.bin`, Buffer.from(n.data.buffer));
const frames = p.frames ?? Array.from({ length: Math.round(p.seconds * p.fps) }, (_, i) => TAKES[p.take](i / p.fps));
writeFileSync(`${out}/plan.json`, JSON.stringify({ shaders, count: n.count, frames: frames.map((f) => ({ ...look(f.t, f.day ?? 0, f.shut ?? 0, p.aspect), sharp: f.t })) }));
