/* field3d/losses.ts — who falls, when and where: a reconstruction held under the documented losses.

   The package has no losses by unit, only by side for the whole battle (`TacticalBattle.losses`, each with its source). So:
     · the ceiling: for each side, the lowest of its documented whole-battle figures (a figure under 15 % of the side's lowest
       documented strength is a part only — the killed counted on the field, the prisoners, one day's fight — and is passed
       over), scaled to the men drawn (the drawn men over the side's highest documented strength). Fewer men lie on the ground
       at nightfall than any of those sources gives; never more;
     · when and where (ours): a unit loses men only while an enemy is within 1.5 km — by the minute, once under artillery fire,
       three times within 600 m, six times within 150 m; half again while it moves in an attack, less than half in reserve —
       and the first line, the skirmishers and the gunners more than the second line. A unit is never cut down by more than
       60 %;
     · the fallen go down in front of the front rank or behind the rear one (or beside a column) and stay there; the ranks close
       up from the end of the line.
   All of it is fixed when the field is built: a pure function of the records, so a frame at 14:00 shows the same dead however
   the clock got there. */
import type { FactionId, TacticalBattle } from '../types/chronoglobe';

export interface Exposure {
  /** the minutes of the grid: the first and the last */
  from: number; to: number;
  /** for each unit, its exposure for each minute (0 when it is not on the field) */
  of: Float32Array[];
}

export interface SideLedger { side: FactionId; figure: number; what: string; strength: number; drawn: number; ceiling: number; fallen: number }

/** The ceiling for each side: the lowest whole-battle figure, scaled to the men drawn (see the head of this file). */
export function ceilings(b: TacticalBattle, drawn: Map<FactionId, number>): SideLedger[] {
  const out: SideLedger[] = [];
  for (const [side, men] of drawn) {
    const str = b.strengths.filter((s) => s.side === side && s.men).map((s) => s.men!);
    if (!str.length) continue;
    const low = Math.min(...str), high = Math.max(...str);
    const whole = b.losses.filter((l) => l.side === side && l.men && l.men >= 0.15 * low).sort((x, y) => x.men! - y.men!);
    const f = whole[0];
    if (!f) continue;
    out.push({ side, figure: f.men!, what: f.what, strength: high, drawn: men, ceiling: Math.floor((f.men! * Math.min(men, high)) / high), fallen: 0 });
  }
  return out;
}

/** A unit's losses minute by minute: its exposure summed and scaled so the side's whole day fits under its ceiling. */
export function cumulate(exposure: Exposure, men: number[], sideOf: FactionId[], ledger: SideLedger[]): Float32Array[] {
  const n = exposure.to - exposure.from + 1;
  const sums = exposure.of.map((e) => { const c = new Float32Array(n + 1); for (let k = 0; k < n; k++) c[k + 1] = c[k]! + e[k]!; return c; });
  const total = new Map<FactionId, number>();
  sums.forEach((c, u) => total.set(sideOf[u]!, (total.get(sideOf[u]!) ?? 0) + c[n]! * men[u]!));
  return sums.map((c, u) => {
    const l = ledger.find((x) => x.side === sideOf[u]);
    const t = total.get(sideOf[u]!) ?? 0;
    const k = l && t > 0 ? l.ceiling / t : 0;
    const out = new Float32Array(n + 1);
    for (let i = 0; i <= n; i++) out[i] = Math.min(0.6 * men[u]!, k * c[i]! * men[u]!);
    return out;
  });
}

/** The seconds at which a share of `count` men out of a cumulative curve (men fallen by the start of each minute) fall. */
export function fallTimes(curve: Float32Array, from: number, share: number, cap: number, jitter: (j: number) => number): number[] {
  const end = Math.min(cap, Math.floor(curve[curve.length - 1]! * share));
  const out: number[] = [];
  let k = 0;
  for (let j = 0; j < end; j++) {
    const want = (j + 0.5) / share;
    while (k < curve.length - 2 && curve[k + 1]! < want) k++;
    const a = curve[k]!, c = curve[k + 1]!, f = c > a ? (want - a) / (c - a) : 0;
    out.push((from + k + Math.min(1, Math.max(0, f))) * 60 + (jitter(j) - 0.5) * 40);
  }
  return out.sort((x, y) => x - y);
}

/** How many of a sorted list of seconds have come by `sec`. */
export function countBy(times: readonly number[], sec: number): number {
  let lo = 0, hi = times.length;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (times[mid]! <= sec) lo = mid + 1; else hi = mid; }
  return lo;
}
