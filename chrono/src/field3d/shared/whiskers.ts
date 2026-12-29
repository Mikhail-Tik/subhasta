/* field3d/shared/whiskers.ts — BOARD L-102: who of the foot wears a moustache. The shares are the table's reconstruction (data/research/armies-1812,
   demography.json, `moustache_share`) on what the books say: the Russian soldier's knapsack held wax for the moustache from 14 July 1808 (Viskovatov, part 10,
   1900, p. 210–211), and the officers of the foot were allowed one only in 1832; of the French «les seuls grenadiers porteront des moustaches» and wax was
   forbidden (Bardin, Mémorial de l'officier d'infanterie, 1813, p. 156), a rule often broken (Morvan, t. 1, 1904, p. 181–182). The grenadiers of a French
   battalion of the line are its company on the right: so the Règlement of 1791 (ed. 1793, p. 6) has it for the first battalion, for the others it is ours. */
import { hash11, type Lines } from '../drill';
import { heightOf, HEIGHTS, packHeight } from './stature';

/** the share of men with a moustache; whether it is blackened with wax; whether the company on the right is grenadiers */
export interface Lip { share: number; waxed: boolean; right: boolean }
export const LIPS = { grenadiers: 0.9, over22: 0.6, recruits: 0.15, /** the recruits' share in the Russian foot */ young: 0.25, frGrenadiers: 0.95, voltigeurs: 0.3, fusiliers: 0.05 } as const;
/** the marks of the men in the units' slots (crowd.ts slotKind()): an officer, a sergeant of the colours' guard or behind the ranks, a bearer */
const OFFICER = 3;

export function lipOf(u: { side: string; arm?: string; name: string }, skirmishers = false): Lip {
  const h = heightOf(u, skirmishers), L = LIPS;
  if (u.side === 'russia') return { share: h === HEIGHTS.grenadiers || h === HEIGHTS.guard ? L.grenadiers : L.over22 * (1 - L.young) + L.recruits * L.young, waxed: true, right: false };
  return h === HEIGHTS.frGrenadiers || h === HEIGHTS.frGuard ? { share: L.frGrenadiers, waxed: false, right: false } : skirmishers ? { share: L.voltigeurs, waxed: false, right: false } : { share: L.fusiliers, waxed: false, right: true };
}
/** the three in one number of the units' texture */
export const packLip = (q: Lip): number => Math.round(q.share * 100) + (q.waxed ? 128 : 0) + (q.right ? 256 : 0);
/** whether the man stands in the company on the right (the files are counted from the left, the company is half a division) */
export const onRight = (n: number, g: Pick<Lines, 'files' | 'ranks' | 'columnFiles'>): boolean => n >= 0 && Math.floor(n / Math.max(1, g.ranks)) + 0.5 > g.files - Math.max(1, g.columnFiles) * 0.5;
/** Whether this man has a moustache; `kind` — his place's (0 — in the ranks). */
export function moustached(n: number, seed: number, kind: number, g: Pick<Lines, 'files' | 'ranks' | 'columnFiles'>, q: Lip): boolean {
  const share = kind === OFFICER ? 0 : kind > OFFICER ? (q.waxed ? LIPS.grenadiers : q.share) : q.right && onRight(n, g) ? LIPS.frGrenadiers : q.share;
  return hash11(seed * 47.3) < share;
}

/** the same for the shader: g, h — the unit's texels 1 and 4, own — texel 9 (the packed height, the packed lip) */
export const WHISKERS_GLSL = /* glsl */ `
bool onRight(float n, vec4 g, vec4 h, float lip) { return lip > 255.5 && n > -0.5 && floor(n / max(1.0, g.y) + 0.0001) + 0.5 > g.x - max(1.0, h.x) * 0.5; }
float tallOf(float n, vec4 g, vec4 h, vec4 own) { return onRight(n, g, h, own.y) ? ${packHeight(HEIGHTS.frGrenadiers).toFixed(3)} : own.x; }
float waxOf(float lip) { return mod(floor(lip / 128.0 + 0.0001), 2.0); }
float lipOf(float n, float kind, vec4 g, vec4 h, float lip) {
  float share = mod(lip, 128.0) * 0.01;
  if (kind > 2.5) return kind < 3.5 ? 0.0 : waxOf(lip) > 0.5 ? ${LIPS.grenadiers.toFixed(2)} : share;
  return onRight(n, g, h, lip) ? ${LIPS.frGrenadiers.toFixed(2)} : share;
}
bool moustached(float seed, float share) { return hash11(seed * 47.3) < share; }
vec3 waxed(vec3 hair, float wax) { return mix(hair, vec3(0.085, 0.066, 0.055), 0.55 * wax); }
`;
