/* Готовая запись урока: каждый кадр подряд, ffmpeg отдаёт их маленькими. */
import { spawn, spawnSync } from 'node:child_process';
import { differences, group, hollow, jumps } from './judge.mjs';

const W = 160, H = 90, SIZE = W * H;
export const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const bytes = (args) => new Promise((ok, no) => {
  const out = [], p = spawn(FFMPEG, ['-v', 'error', ...args], { stdio: ['ignore', 'pipe', 'inherit'] });
  p.stdout.on('data', (d) => out.push(d)); p.on('error', no);
  p.on('close', (c) => c ? no(new Error(`ffmpeg: код ${c}`)) : ok(Buffer.concat(out)));
});

/** Три кадра места подряд, одной картинкой. */
export function three(file, frame, fps) {
  const from = Math.max(0, (frame - 1.5) / fps);
  return spawnSync(FFMPEG, ['-v', 'error', '-ss', from.toFixed(4), '-i', file, '-vf', 'scale=480:-2,tile=3x1', '-frames:v', '1', '-q:v', '4', '-f', 'mjpeg', '-'], { maxBuffer: 1e8 }).stdout;
}

export async function film(file) {
  const probe = spawnSync(FFMPEG, ['-hide_banner', '-i', file], { encoding: 'utf8' }).stderr ?? '';
  const fps = Number((probe.match(/([\d.]+) fps/) ?? [])[1]);
  if (!fps) throw new Error(`не читается запись ${file}`);
  const [grey, colour] = await Promise.all([
    bytes(['-i', file, '-vf', `scale=${W}:${H}:flags=area,format=gray`, '-fps_mode', 'passthrough', '-f', 'rawvideo', '-']),
    bytes(['-i', file, '-vf', `fps=1,scale=${W}:${H}:flags=area,format=rgb24`, '-f', 'rawvideo', '-'])]);
  const { diff, area } = differences(grey, SIZE);
  const found = group(jumps(diff, area)).map((j) => ({ ...j, t: j.i / fps }));
  const empty = [];
  for (let s = 0; s < colour.length / (SIZE * 3); s++) { const why = hollow(colour.subarray(s * SIZE * 3, (s + 1) * SIZE * 3)); if (why) empty.push({ t: s, why }); }
  return { file, fps, frames: diff.length, seconds: diff.length / fps, found, empty };
}
