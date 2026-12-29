/* tools/austerlitz/sound.mjs — the sound of the recording, from the page's own module: a WAV of 48 kHz, 16 bits, two sides.
   node --experimental-strip-types --import ./tools/austerlitz/ts.mjs tools/austerlitz/sound.mjs <out.wav> <seconds> [morning|evening] */
import { writeFileSync } from 'node:fs';
import * as S from '../../src/austerlitz/sound.ts';
const [, , out, seconds, take = 'morning'] = process.argv, [l, r] = S[take](Number(seconds)), n = l.length, b = Buffer.alloc(44 + n * 4);
b.write('RIFF', 0); b.writeUInt32LE(36 + n * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(S.RATE, 24); b.writeUInt32LE(S.RATE * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 4, 40);
for (let i = 0; i < n; i++) { b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, l[i])) * 32767), 44 + i * 4); b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, r[i])) * 32767), 46 + i * 4); }
writeFileSync(out, b);
