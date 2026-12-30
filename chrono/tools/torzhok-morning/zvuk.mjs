/* node --experimental-strip-types tools/torzhok-morning/zvuk.mjs <out.m4a> [film.mp4 out.mp4]
   The sound of the ten seconds: the two recordings on the very seconds at which the scene speaks them, over a quiet yard; and, if a film is
   given, the film with that sound. The times are the scene's own (cues.mjs, held to meeting.ts by the test). About −16 LUFS, no peak above −1 dB. */
import { execFileSync, spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { heard } from '../../src/field3d/torzhok-morning/talk.ts';
import { cues } from './cues.mjs';

const [out, film, joined] = process.argv.slice(2), F = join(dirname(fileURLToPath(import.meta.url)), '../../src/field3d'), RATE = 48000, LONG = 10, LOUD = -16, CLEAN = ['-map_metadata', '-1', '-map_chapters', '-1', '-fflags', '+bitexact', '-flags:v', '+bitexact', '-flags:a', '+bitexact'];
const samples = (n) => { const b = execFileSync('ffmpeg', ['-v', 'error', '-i', join(F, `torzhok-morning/voices/${n}.mp3`), '-ac', '1', '-ar', String(RATE), '-f', 'f32le', '-'], { maxBuffer: 1e8 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const T = cues(heard(samples('kutuzov-1'), RATE), heard(samples('grishka-3'), RATE)), at = (t) => `adelay=${Math.round(t * RATE)}S:all=1`;
/* the yard's own twelve seconds of waiting (yard.mp3, 64…76), well under the voices; the old man, recorded softer, is brought up to the boy */
const mix = (gain) => `[0:a]aformat=channel_layouts=stereo,volume=2dB,${at(T.ask)}[k];[1:a]aformat=channel_layouts=stereo,${at(T.answer)}[g];[2:a]atrim=64:${64 + LONG},asetpts=PTS-STARTPTS,aformat=channel_layouts=stereo,volume=-9dB,afade=in:d=0.4,afade=out:st=${LONG - 0.8}:d=0.8[y];`
  + `[k][g]amix=inputs=2:normalize=0:duration=longest,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120[v];[v][y]amix=inputs=2:normalize=0:duration=longest,atrim=0:${LONG},volume=${gain}dB,aresample=192000,alimiter=limit=0.8:attack=2:release=40:level=0,aresample=${RATE}[o]`;
const IN = ['-i', join(F, 'torzhok-morning/voices/kutuzov-1.mp3'), '-i', join(F, 'torzhok-morning/voices/grishka-3.mp3'), '-i', join(F, 'torzhok/yard.mp3')];
const meter = (args) => { const t = spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...args, '-f', 'null', '-'], { encoding: 'utf8' }).stderr.split('Summary:').at(-1); return { lufs: Number(/I:\s+(-?[\d.]+)/.exec(t)[1]), peak: Number(/Peak:\s+(-?[\d.]+)/.exec(t)[1]) }; };
let gain = 4; for (let i = 0; i < 5; i++) gain += LOUD - meter([...IN, '-filter_complex', mix(gain) + ';[o]ebur128=peak=true[m]', '-map', '[m]']).lufs;
execFileSync('ffmpeg', ['-y', '-v', 'error', ...IN, '-filter_complex', mix(gain), '-map', '[o]', '-c:a', 'aac', '-b:a', '192k', ...CLEAN, out]);
console.log(JSON.stringify({ T, gain, ...meter(['-i', out, '-af', 'ebur128=peak=true']) }));
if (film) execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', film, '-i', out, '-map', '0:v', '-map', '1:a', '-c', 'copy', '-shortest', ...CLEAN, '-movflags', '+faststart', joined]);
