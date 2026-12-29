/* field3d/living/peasants.ts — H-52: two peasants by the Moscow road, August 1812 (a reconstruction: no one's likeness, no one's words). The
   same greeting, each in his own way: his years, his hand, his time. Linen shirt to the thigh, belted low; wide linen trousers; foot-cloths
   and bast shoes with their cords; a felt cap. */
import type { Manner } from './doff';
import type { Looks } from './person';

export const YOUNGER: Looks & { felt: number } = { id: 'peasant-ivan', seed: 11.4, shape: { fat: 0.1, thin: 0.12, strong: 0.12, old: 0.18, tall: 0.02 }, old: 0.28, skin: 0xc79a7b, hair: 0x5a3c22, tips: 0x9a7040, iris: 0x4f6470, beard: 0.45,
  face: { jaw: 1.03, nose: 1.02, brow: 1.1, long: 1.0, wide: 1.03, cheek: 0.4, noseLen: 1.02, bulb: 0.35, forehead: 0.35, rough: 1.1 }, shirt: 0xcfc3a4, trousers: 0x8d8f8c, stripe: 0x4a5a78, belt: 0x8e2f22, felt: 0x6b5844 };
export const OLDER: Looks & { felt: number } = { id: 'peasant-yefim', seed: 37.9, shape: { fat: 0.05, thin: 0.55, old: 0.95, short: 0.13 }, old: 0.92, skin: 0xbd9073, hair: 0x9a948a, tips: 0xc9c4ba, iris: 0x5b6a62, beard: 0.85, bald: 0.75,
  face: { jaw: 0.94, nose: 1.15, brow: 1.2, long: 1.03, wide: 0.95, cheek: 0.6, noseLen: 1.12, hook: 0.4, forehead: 0.6, old: 0.8, lean: 0.8, rough: 1.3 }, shirt: 0xb9b19c, trousers: 0x6f6a60, belt: 0x4e5a4a, felt: 0x55514c };
export const YOUNGER_WAY: Manner = { id: 'peasant-ivan', lead: 'R', slow: 1, base: 'bus', through: [[0, 0.2], [6.6, 4.9], [8.7, 7.0], [10.9, 9.1], [13, 9.75], [16, 12.3], [20, 15.6]], mirror: false, bow: 0.3, stoop: 0.04, sees: 1.5, holds: 5.0, both: true };
export const OLDER_WAY: Manner = { id: 'peasant-yefim', lead: 'L', slow: 1.2, base: 'oldWait', through: [[0, 0.1], [9.5, 5.2], [20, 1.4]], mirror: true, bow: 0.42, stoop: 0.42, sees: 1.7, holds: 6.3, both: false, tremble: 1 };
