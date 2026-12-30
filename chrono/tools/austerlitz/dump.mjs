/* tools/austerlitz/dump.mjs — what record.py draws, taken from the page's own modules (src/austerlitz), so that the recording and the page cannot part.
   node --experimental-strip-types tools/austerlitz/dump.mjs <folder> <plan.json>   plan: {fps, aspect, frames:[{t, day, shut}]} or {fps, aspect, seconds, take} */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import * as shaders from '../../src/austerlitz/shaders.ts';
import { near } from '../../src/austerlitz/near.ts';
import { look } from '../../src/austerlitz/look.ts';
import { AIR, hang, LEADING, TRACK, LINES, NOTHING, said, set, told } from '../../src/austerlitz/lines.ts';
import { FACE, USED } from '../../src/ui/bookface.ts';
import { TAKES } from './takes.mjs';
const [, , out, plan] = process.argv, p = JSON.parse(readFileSync(plan, 'utf8')), n = near();
mkdirSync(out, { recursive: true });
writeFileSync(`${out}/near.bin`, Buffer.from(n.data.buffer));
const frames = p.frames ?? Array.from({ length: Math.round(p.seconds * p.fps) }, (_, i) => TAKES[p.take](i / p.fps));
/* the book's lines, unless the plan says `mute`: which one, and where it stands for a picture of one em; the recorder draws the letters and gives it their size */
const line = (f) => { const s = p.mute ? null : said(f.t, f.day ?? 0, f.open ?? 0, f.shut ?? 0); return s ? { line: LINES.indexOf(s.line), ...told({ ...s, line: { ...s.line, ...(p.at ? { at: p.at } : {}) } }, f.t, f.day ?? 0, p.aspect, [2, 2], 1, p.ink ?? 0) } : { line: -1, ...NOTHING }; };
writeFileSync(`${out}/plan.json`, JSON.stringify({ shaders, count: n.count, words: { air: AIR, leading: LEADING, track: TRACK, face: USED, weight: FACE.weight, rows: LINES.map((l) => set(l.text, p.aspect).rows.map((r) => [r, ...hang(r)])) }, frames: frames.map((f) => ({ ...look(f.t, f.day ?? 0, f.shut ?? 0, p.aspect), sharp: f.t, ...line(f) })) }));
