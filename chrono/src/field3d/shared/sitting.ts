/* field3d/shared/sitting.ts — BOARD L-116: who waits sits. A battalion that stood in a wood for hours without an order stood at attention all that time. An officer
   who waited there wrote: «Mehrere Stunden brachten wir auch, Befehle erwartend, unthätig darin zu, wo wir manchen Soldaten sitzend und ruhend durch Flintenkugeln
   verloren» (F. W. von Loßberg, Briefe in die Heimath, Cassel 1844, p. 178). So where a body waits in a wood, away from the enemy's muskets, its men sit down one
   after another, each in his own minute, with the musket between the knees; now and then one gets up and sits down again; some stay on their feet; and all are up
   before the battalion goes. How many sit, and how long, is ours, a reconstruction. A function of the second and of the man's own number. */
import { hash11 } from '../drill';

/** (ours) out of all, how many stay on their feet; when the first and the last sit down after the halt, s; how long it takes to sit down and to get up, s; how unlike
 *  they are in it, s; a man's own round, s, and what share of it he sits */
export const SIT = { stand: 0.3, first: 40, last: 540, down: 2.6, up: 1.9, late: 4, round: 700, more: 800, share: 0.74 } as const;
const smooth = (v: number): number => { const k = Math.min(1, Math.max(0, v)); return k * k * (3 - 2 * k); };
/** How far a man has sat down, 0…1: `since` — how long his battalion has waited, s; `till` — how long until all must be on their feet, s. */
export function sitsAt(time: number, since: number, till: number, seed: number): number {
  if (hash11(seed * 61.7) < SIT.stand) return 0;
  const P = SIT.round + SIT.more * hash11(seed * 43.3), r = time / P + hash11(seed * 29.9), u = (r - Math.floor(r)) * P;
  return smooth(u / SIT.down) * (1 - smooth((u - P * SIT.share) / SIT.up)) * smooth((since - SIT.first - (SIT.last - SIT.first) * hash11(seed * 67.3)) / SIT.down) * smooth((till - SIT.late * hash11(seed * 73.9)) / SIT.up);
}
const f = (x: number): string => (Number.isInteger(x) ? x.toFixed(1) : String(x));
/** The same in the shader. */
export const SIT_GLSL = /* glsl */ `
float sitsAt(float time, float since, float till, float seed) {
  if (hash11(seed * 61.7) < ${f(SIT.stand)}) return 0.0;
  float P = ${f(SIT.round)} + ${f(SIT.more)} * hash11(seed * 43.3), u = fract(time / P + hash11(seed * 29.9)) * P;
  return smoothstep(0.0, 1.0, u / ${f(SIT.down)}) * (1.0 - smoothstep(0.0, 1.0, (u - P * ${f(SIT.share)}) / ${f(SIT.up)})) * smoothstep(0.0, 1.0, (since - ${f(SIT.first)} - ${f(SIT.last - SIT.first)} * hash11(seed * 67.3)) / ${f(SIT.down)}) * smoothstep(0.0, 1.0, (till - ${f(SIT.late)} * hash11(seed * 73.9)) / ${f(SIT.up)});
}
`;
