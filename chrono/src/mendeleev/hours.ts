/* hours.ts — when each thing happens, in seconds from the first look at the desk. Everything the scene shows and sounds is reckoned from the
   moment asked for, so any moment can be looked at again. */
export const NIGHT = { /** the last card touches the cloth */ laid: 2.9, /** and is nudged */ nudge: 4.2, /** the hand goes away */ gives: 5.7, sinks: 6.3, shut: 8.6, opens: 9.15, stands: 12.6, end: 60.1 } as const;
/** the moment each touches the cloth. Sodium first goes on along the line, after fluorine, hangs, and comes back to lithium */
export const COMES: Readonly<Record<string, number>> = { Li: 13.4, Be: 17.0, B: 18.6, C: 20.0, N: 21.4, O: 22.9, F: 24.4, Na: 29.3, Mg: 33.0, Al: 36.6, Si: 40.4, P: 44.4, S: 48.8, Cl: 52.4 };
/** grams in twelve cubic centimetres, one size for all: how hard it strikes. Fluorine's is its spar, boron's a loose heap; a gas has none */
export const GRAMS: Readonly<Record<string, number>> = { Li: 6.4, Be: 22.2, B: 18, C: 26.4, F: 38.2, Na: 11.6, Mg: 20.9, Al: 32.4, Si: 28, P: 21.9, S: 24.8 };
/** the chalk writes only after it has shown what it does: seconds from its coming */
export const SAY: Readonly<Record<string, number>> = { Li: 1.75, Be: .85, B: .40, C: .70, N: .70, O: .70, F: .70, Na: 1.7, Mg: 1.35, Al: 1.9, Si: 1.7, P: 2.4, S: 1.65, Cl: 2.4 };
export const FALL = .72;
/** sodium's way: down beside the last, a halt, and back over all seven */
export const DOUBT = { from: 25.9, halts: 26.7, turns: 27.4 } as const;

export const smooth = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** the least jerk there and back: how a hand, a head and a look move */
export const ease = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * t * (t * (t * 6 - 15) + 10); };
/** up fast, down slowly: a blow, a flash */
export const burst = (a: number, up: number, down: number, x: number): number => (x < a ? 0 : x < a + up ? (x - a) / up : Math.exp(-(x - a - up) / down));

export interface Look { t: number; x: number; y: number; z: number; yaw: number; pitch: number; roll: number; fov: number; /** metres ×10 to what is sharp */ focus: number; soft: number }
const at = (t: number, x: number, y: number, z: number, yaw: number, pitch: number, roll: number, fov: number, focus: number, soft: number): Look => ({ t, x, y, z, yaw, pitch, roll, fov, focus, soft });
/** the eye's own way, big screen. Whoever drags the picture looks where they like, and this only carries them */
export const LOOKS: readonly Look[] = [
  at(0, .55, 4.25, 3.15, -.10, -.76, 0, 40, 5.3, .25), at(1.3, .60, 4.20, 3.05, -.13, -.76, 0, 40, 5.2, .25), at(2.9, .95, 3.95, 2.35, -.16, -.80, 0, 40, 5.3, .30), at(5.9, .98, 3.90, 2.30, -.15, -.79, 0, 40, 5.3, .30),
  at(6.9, .85, 3.55, 2.45, -.10, -.72, .03, 40, 5.2, .40), at(8.6, .10, .42, 2.75, .10, -.10, .95, 42, 1.2, 1.4),
  at(9.15, .16, .17, 2.55, .02, .015, .16, 42, .55, 1.5), at(10.9, .16, .22, 2.65, .01, .02, .05, 42, 2.2, 1.1), at(12.6, .02, 1.28, 2.70, .10, -.33, 0, 39.5, 3.2, .5),
  at(13.5, -.06, 1.16, 2.10, .16, -.42, 0, 39.5, 2.4, .55), at(16.1, -.05, 1.12, 1.95, .13, -.43, 0, 39.5, 2.2, .55), at(17.4, .22, 1.18, 1.75, .19, -.36, 0, 39.5, 3.0, .50),
  /* he goes along with them, and they grow heavier */
  at(19.2, .22, 1.20, .92, .33, -.36, 0, 39.5, 3.3, .45), at(20.6, .22, 1.20, -.16, .35, -.35, 0, 39.5, 3.3, .45), at(22.1, .22, 1.22, -1.22, .36, -.31, 0, 39.5, 3.4, .45), at(23.6, .20, 1.22, -2.30, .38, -.31, 0, 39.5, 3.4, .45), at(25.1, .16, 1.18, -3.40, .40, -.31, 0, 39.5, 3.3, .45),
  at(26.5, .10, 1.10, -4.15, .36, .02, 0, 39.5, 3.9, .55), at(27.45, .08, 1.10, -4.20, .36, .03, 0, 39.5, 3.9, .55), at(29.2, .10, 1.24, 2.25, -.04, -.40, 0, 39.5, 2.6, .55), at(32.3, .06, 1.16, 2.02, -.02, -.44, 0, 39.5, 2.4, .55),
  /* the second row at the first one's pace, each beside its kin: he stands before the pair */
  at(33.6, .02, 1.10, 1.02, -.02, -0.375, 0, 39.5, 2.4, .50), at(35.4, .02, 1.10, 1.02, -.02, -0.375, 0, 39.5, 2.4, .50), at(36.7, .02, 1.10, -0.08, -.02, -0.375, 0, 39.5, 2.4, .50), at(39.35, .02, 1.10, -0.08, -.02, -0.375, 0, 39.5, 2.4, .50), at(40.4, .02, 1.10, -1.18, -.02, -0.375, 0, 39.5, 2.4, .50), at(43.0, .02, 1.10, -1.18, -.02, -0.375, 0, 39.5, 2.4, .50),
  at(44.4, .02, 1.10, -2.28, -.02, -0.375, 0, 39.5, 2.4, .50), at(47.65, .02, 1.10, -2.28, -.02, -0.375, 0, 39.5, 2.4, .50), at(48.9, .02, 1.10, -3.38, -.02, -0.375, 0, 39.5, 2.4, .50), at(51.35, .02, 1.10, -3.38, -.02, -0.375, 0, 39.5, 2.4, .50), at(52.4, .02, 1.14, -4.48, -.02, -0.375, 0, 39.5, 2.4, .50), at(55.6, .02, 1.14, -4.48, -.02, -0.375, 0, 39.5, 2.4, .50),
  at(57.9, .06, 2.52, 3.62, .004, -.364, 0, 49, 5.2, .34), at(60.1, .06, 2.55, 3.70, .004, -.364, 0, 49, 5.2, .34),
];
export function lookAt(t: number, out: Look): Look {
  let i = 0; while (i < LOOKS.length - 2 && t >= LOOKS[i + 1]!.t) i++;
  const p = LOOKS[Math.max(0, i - 1)]!, a = LOOKS[i]!, b = LOOKS[i + 1]!, n = LOOKS[Math.min(LOOKS.length - 1, i + 2)]!, h = b.t - a.t, u = Math.min(1, Math.max(0, (t - a.t) / h));
  /* one bend after another with no corner between them, and never past a mark (Fritsch and Carlson) */
  const slope = (x: number, y: number): number => (x * y <= 0 ? 0 : 2 * x * y / (x + y));
  for (const k of ['x', 'y', 'z', 'yaw', 'pitch', 'roll', 'fov', 'focus', 'soft'] as const) {
    const d = (b[k] - a[k]) / h, d0 = i ? slope((a[k] - p[k]) / (a.t - p.t), d) : 0, d1 = n === b ? 0 : slope(d, (n[k] - b[k]) / (n.t - b.t)), u2 = u * u, u3 = u2 * u;
    out[k] = a[k] * (2 * u3 - 3 * u2 + 1) + d0 * h * (u3 - 2 * u2 + u) + b[k] * (3 * u2 - 2 * u3) + d1 * h * (u3 - u2);
  }
  out.t = t; return out;
}
/** 0 open, 1 shut: heavy, they come down twice */
export const lids = (t: number): number => Math.min(1.25, .55 * (ease(6.25, 6.85, t) - ease(6.9, 7.3, t)) + 1.25 * ease(7.45, NIGHT.shut, t)) * (1 - ease(NIGHT.opens, NIGHT.opens + 1.5, t)) + .35 * burst(NIGHT.opens + 1.9, .10, .06, t);
/** how much of the lamp is left. Phosphorus is seen only in the dark, and sulphur's blue flame hardly by day */
export const lampAt = (t: number): number => 1 - .90 * ease(COMES.P! + 1.0, COMES.P! + 1.9, t) + .22 * ease(COMES.S! - .9, COMES.S! + .1, t) - .14 * ease(COMES.S! + .9, COMES.S! + 1.3, t) + .82 * ease(COMES.Cl! - 1.0, COMES.Cl! + .2, t);
