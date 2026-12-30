/* field3d/shared/ford.ts — BOARD L-123: a ford, a way through a river on foot. Christian von Martens, a lieutenant of the Württemberg division (Vor fünfzig
   Jahren, I, Stuttgart 1862, S. 98), on the morning of 6 (18) August 1812 at Smolensk: the first brigade went over the Dnieper «durch eine Furth, wobei den
   Leuten das Wasser bis an die Lenden ging». Bernhardi (Denkwürdigkeiten … Toll. Bd. 1. Leipzig, 1856, S. 375) puts the fords «unterhalb der Stadt».

   A column goes over it as over a bridge (field3d/crossing.ts), whose deck is the river's bed: the men go down the bank into the water, wade as deep as the file
   says and come up on the other side. Nothing is drawn: the water itself hides what is under it. Where the ford lay and how broad it was is ours (a reconstruction). */
import type { Deck, Land, XZ } from '../crossing';
import { EDGE } from '../river';

/** A ford of a plan's file: its two ends, its width and the water's depth, m. */
export interface Ford extends XZ { name: string; to: XZ; w: number; depth: number }
/** what «Источник +» and a wading man's card say of it */
export const FORD_NOTE = 'Днепр вброд — реконструкция по свидетельству очевидца. Лейтенант вюртембергской пехоты Х. фон Мартенс пишет об утре 6 (18) августа 1812 г., что бригада генерала Хюгеля перешла реку «через брод, причём вода доходила людям до пояса» («durch eine Furth, wobei den Leuten das Wasser bis an die Lenden ging». Martens C. von. Vor fünfzig Jahren. I. Stuttgart, 1862. S. 98; перевод редакции). Броды были ниже города (Bernhardi T. von. Denkwürdigkeiten… Toll. Bd. 1. Leipzig, 1856. S. 375). Где именно лежал этот брод, какой он был ширины, в котором часу и как быстро по нему шли — наше допущение.';
/** (ours) who wades goes slower than on the road, m/s */
export const WADE = 0.7;
/** where the bank counts as dry, by the share of the water (crossing.ts sends nobody over what is wetter) */
const DRY = 0.34;

/** The ford as a deck: `a`, `b` — where the bed is as deep as it gets; `fa`, `fb` — dry land on either bank; `top` — the bed the men go on. */
export function fordDeck(g: Land, b: Ford): Deck {
  const L0 = Math.hypot(b.to.x - b.x, b.to.z - b.z) || 1, ux = (b.to.x - b.x) / L0, uz = (b.to.z - b.z) / L0, mx = (b.x + b.to.x) / 2, mz = (b.z + b.to.z) / 2;
  const P = (t: number): XZ => ({ x: mx + ux * t, z: mz + uz * t }), h = (t: number): number => { const q = P(t); return g.heightAt(q.x, q.z); };
  const out = (s: number, share: number): number => { let t = 0; while (t < 120 && (g.waterAt?.(mx + ux * s * t, mz + uz * s * t) ?? 0) > share) t += 0.5; return t * s; };
  /* the banks are fitted to cross the water's surface at its edge (field3d/river.ts) */
  const e0 = out(-1, EDGE), e1 = out(1, EDGE), top = (h(e0) + h(e1)) / 2 - b.depth;
  /* from the water's edge inwards to where the river's own bed is as deep */
  const deep = (e: number, s: number): number => { let t = e; while (Math.abs(t) > 3 && h(t) > top) t += s * 0.5; return t; };
  const a = deep(e0, 1), e = deep(e1, -1), A = P(a), B = P(e);
  return { a: A, b: B, fa: P(out(-1, DRY)), fb: P(out(1, DRY)), top, half: b.w / 2, len: Math.hypot(B.x - A.x, B.z - A.z), ux, uz, ford: true };
}
