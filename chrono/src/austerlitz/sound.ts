/* austerlitz/sound.ts — BOARD AU-1: what he hears, and when. Every sound is a recording (docs/audio/foley/austerlitz/lying.mp3, cut by tools/austerlitz/heard.py; rights in
   data/research/rights/austerlitz_sounds.json): muskets, a gun, men, a fall; a man's breath; dry straw. No word and no voice that speaks.
   The fight does not break off: within three seconds and a half it goes away as water comes into the ears, the high sounds first. Under it he hears himself: torn
   breaths, then heavy ones, then each longer, quieter and rarer than the last, till there is hardly any (look.ts, storm); at twenty seconds one dry stem frees itself from under his shoulder. The silence is not the sound switched off: as his hearing comes back the wind is
   there, dead grass, the silk on its staff, and the fight far off, going on without him. In it are the places where a living voice will one day speak.

   Only a list of pieces and seconds: the page lays them on the browser's clock, the recorder on a tape, and both are the same list. */
import { AIR_CUT, BREATH_CUTS, FAR_CUT, FIGHT_CUT, STEM_CUT } from './cuts';
import { breathOf, loudness, SPRINGS } from './look';

export const RATE = 48000;
/** the fight is gone by; where the two lines of the novel are to stand, for a living voice (no synthesis) */
export const FIGHT = 3.5, VOICE = [{ from: 15, to: 19.5 }, { from: 24.5, to: 30 }] as const;
/** a piece of the file: from where in it and how long; at which second of the scene; how loud */
export interface Piece { cut: number; long: number; at: number; loud: number }
/** his hearing comes back from */
export const RETURNS = 2.4;
/** the first breath begins at */
export const HEARS = breathOf(0).at;
/** all that begins in [from, to) */
export function pieces(from: number, to: number): Piece[] {
  const out: Piece[] = [{ cut: FIGHT_CUT.at, long: FIGHT_CUT.long, at: 0, loud: 0.5 }, { cut: STEM_CUT.at, long: STEM_CUT.long, at: SPRINGS, loud: 0.55 }, { cut: FAR_CUT.at, long: FAR_CUT.long, at: RETURNS, loud: 1 }];
  /* the wind goes on as long as he lies there, one length of it over the end of another */
  for (let at = RETURNS; at < to; at += AIR_CUT.long - 4) out.push({ cut: AIR_CUT.at, long: AIR_CUT.long, at, loud: 1 });
  for (let n = 0; breathOf(n).at < to; n++) { const b = breathOf(n), c = BREATH_CUTS[b.cut]!; out.push({ cut: c.at, long: c.long, at: b.at, loud: loudness(b.at) }); }
  return out.filter((p) => p.at >= from && p.at < to).sort((a, b) => a.at - b.at);
}
/** A decoder may put a few hundredths of a second before the file: the click at its head says how many. Seconds. */
export function lead(d: Float32Array, rate: number): number { for (let i = 0, n = Math.min(d.length, rate * 0.18); i < n; i++) if (Math.abs(d[i]!) > 0.2) return i / rate; return 0; }

/** The scene's seconds [from, from + seconds) on a tape: what the recording carries. `file` is lying.mp3 (or the file of another `list`) decoded, two sides at RATE. */
export function tape(file: readonly [Float32Array, Float32Array], from: number, seconds: number, list: (from: number, to: number) => Piece[] = pieces): [Float32Array, Float32Array] {
  const n = Math.ceil(seconds * RATE), out: [Float32Array, Float32Array] = [new Float32Array(n), new Float32Array(n)], skip = lead(file[0], RATE);
  for (const p of list(0, from + seconds)) for (const c of [0, 1] as const) {
    const a = Math.round((skip + p.cut) * RATE), i0 = Math.round((p.at - from) * RATE), m = Math.round(p.long * RATE);
    for (let i = Math.max(0, -i0); i < m && i0 + i < n; i++) out[c][i0 + i]! += file[c][a + i]! * p.loud;
  }
  return out;
}
