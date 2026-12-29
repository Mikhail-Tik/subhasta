/* austerlitz/field/sound.ts — BOARD AU-3: what he hears as he runs with the colour, and when: every piece is a recording (docs/audio/foley/austerlitz/run.mp3, cut by tools/austerlitz/run_heard.py; rights in
   data/research/rights/austerlitz_sounds.json). His feet fall when the recorded man's fall (run.ts, strides), the silk beats when its own cloth beats (snaps.mjs), he breathes once to every three steps.
   The fight goes on, the battalion runs behind him; no word: the voice waits for a living man. */
import type { Piece } from '../sound';
import { BEAT_CUTS, BEATS, BED_CUT, PANT_CUTS, STEP_CUTS } from './cuts';
import { pace, SPEED, strides } from './run';

/** the parts of a stride at which a foot comes down: a little before the head is lowest */
const FALLS = [0.21, 0.72] as const;
/** the second at which he has made so many strides */
export function when(n: number): number { let a = 0, b = 60; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (strides(m) < n) a = m; else b = m; } return (a + b) / 2; }
export function ran(from: number, to: number): Piece[] {
  const out: Piece[] = [{ cut: BED_CUT.at, long: BED_CUT.long, at: 0, loud: 1 }];
  for (let n = 0; ; n++) { const at = when(Math.floor(n / 2) + FALLS[n % 2]!); if (at >= to) break; const c = STEP_CUTS[(n * 3 + Math.floor(n / 5)) % STEP_CUTS.length]!; out.push({ cut: c.at, long: c.long, at, loud: (0.45 + 0.55 * pace(at) / SPEED) * (n % 2 ? 0.88 : 1) }); }
  BEATS.forEach(([at, hard], i) => { const c = BEAT_CUTS[(i * 7) % BEAT_CUTS.length]!; if (at - 0.1 < to) out.push({ cut: c.at, long: c.long, at: at - 0.1, loud: 0.35 + 0.65 * (hard - 0.6) / 0.4 }); });
  /* one breath before he goes; then in and out as he runs */
  let at = 0.15; for (let n = 0; at < to; n++) { const c = PANT_CUTS[(n * 2) % PANT_CUTS.length]!; out.push({ cut: c.at, long: c.long, at, loud: 0.55 + 0.30 * pace(at) / SPEED }); at += c.long + (n < 1 ? 0.25 : 0.05); }
  return out.filter((p) => p.at >= from && p.at < to).sort((a, b) => a.at - b.at);
}
