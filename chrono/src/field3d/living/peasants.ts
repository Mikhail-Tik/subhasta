/* field3d/living/peasants.ts — H-52: two peasants by the Moscow road, August 1812 (a reconstruction: no one's likeness, no one's words). The
   same greeting, each in his own way: his years, his hand, his time. Linen shirt to the thigh, belted low; wide linen trousers; foot-cloths
   and bast shoes with their cords; a felt cap. */
import type { Manner } from './doff';
import type { Looks } from './person';

export const YOUNGER: Looks & { felt: number } = { id: 'peasant-ivan', seed: 11.4, shape: { fat: 0.1, thin: 0.12, strong: 0.12, old: 0.18, tall: 0.02 }, old: 0.28, skin: 0xc79a7b, hair: 0x5a3c22, tips: 0x9a7040, iris: 0x4f6470, beard: 0.45,
  face: { jaw: 1.03, nose: 1.02, brow: 1.1, long: 1.0, wide: 1.03, cheek: 0.4, noseLen: 1.02, bulb: 0.35, forehead: 0.35, rough: 1.1 }, shirt: 0xcfc3a4, trousers: 0x8d8f8c, stripe: 0x4a5a78, belt: 0x8e2f22, felt: 0x6b5844 };
export const OLDER: Looks & { felt: number } = { id: 'peasant-yefim', seed: 37.9, shape: { fat: 0.05, thin: 0.55, old: 0.95, short: 0.13 }, old: 0.92, skin: 0xbd9073, hair: 0x9a948a, tips: 0xc9c4ba, iris: 0x5b6a62, beard: 0.85, bald: 0.75,
  face: { jaw: 0.94, nose: 1.15, brow: 1.2, long: 1.03, wide: 0.95, cheek: 0.6, noseLen: 1.12, hook: 0.4, forehead: 0.6, old: 0.8, lean: 0.8, rough: 1.3 }, shirt: 0xb9b19c, trousers: 0x6f6a60, belt: 0x4e5a4a, felt: 0x55514c };
export const YOUNGER_WAY: Manner = { id: 'peasant-ivan', way: 'edge', bows: 1.9, lead: 'R', slow: 1, base: 'bus', through: [[0, 0.2], [6.6, 4.9], [8.7, 7.0], [10.9, 9.1], [13, 9.75], [16, 12.3], [20, 15.6]], mirror: false, bow: 0.3, stoop: 0.04, sees: 1.5, holds: 5.0, both: true };
export const OLDER_WAY: Manner = { id: 'peasant-yefim', way: 'crown', bows: 2.7, lead: 'L', slow: 1.2, base: 'oldWait', through: [[0, 2.7], [9.5, 4.2], [20, 2.9]], mirror: true, bow: 0.42, stoop: 0.42, sees: 1.7, holds: 6.3, both: false, tremble: 1 };
/** a lad of seventeen: quick, both hands, the cap swept off from behind */
export const LAD: Looks & { felt: number } = { id: 'peasant-senka', seed: 53.2, shape: { thin: 0.35, tall: -0.02, short: 0.05 }, old: 0, skin: 0xd2a688, hair: 0x8f6c3e, tips: 0xc9a565, iris: 0x5d6f58, beard: 0,
  face: { jaw: 0.93, nose: 0.94, brow: 0.9, long: 0.97, wide: 1.0, cheek: 0.3, noseLen: 0.94, bulb: 0.45, forehead: 0.3, rough: 0.8 }, shirt: 0xc7bda6, trousers: 0x7d7a72, stripe: 0x6a3f3a, belt: 0x54688c, felt: 0x7a6f60 };
export const LAD_WAY: Manner = { id: 'peasant-senka', way: 'nape', bows: 1.1, lead: 'R', slow: 0.86, base: 'bus', through: [[0, 3.3], [9, 0.3], [20, 3.1]], mirror: true, bow: 0.4, stoop: 0.02, sees: 1.1, holds: 4.6, both: true };
