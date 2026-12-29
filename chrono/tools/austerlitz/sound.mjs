/* tools/austerlitz/sound.mjs — the sound of the recording, from the page's own list of pieces: a WAV of 48 kHz, 16 bits, two sides.
   node --experimental-strip-types --import ./tools/austerlitz/ts.mjs tools/austerlitz/sound.mjs <out.wav> <seconds> [from] [run]      (ffmpeg; `run` for the run with the colour) */
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { RATE, tape } from '../../src/austerlitz/sound.ts';
import { ran } from '../../src/austerlitz/field/sound.ts';
const [, , out, seconds, from = '0', place] = process.argv;
const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', new URL(`../../../docs/audio/foley/austerlitz/${place === 'run' ? 'run' : 'lying'}.mp3`, import.meta.url).pathname, '-ar', String(RATE), '-ac', '2', '-f', 'f32le', '-'], { maxBuffer: 1 << 28 });
const all = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)), side = (k) => Float32Array.from({ length: all.length / 2 }, (_, i) => all[2 * i + k]);
const [l, r] = tape([side(0), side(1)], Number(from), Number(seconds), place === 'run' ? ran : undefined), n = l.length, b = Buffer.alloc(44 + n * 4), soft = Number(from) > 0 ? 0.4 * RATE : 0;
b.write('RIFF', 0); b.writeUInt32LE(36 + n * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(RATE, 24); b.writeUInt32LE(RATE * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 4, 40);
for (let i = 0; i < n; i++) { const v = i < soft ? i / soft : 1; b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, l[i] * v)) * 32767), 44 + i * 4); b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, r[i] * v)) * 32767), 46 + i * 4); }
writeFileSync(out, b);
