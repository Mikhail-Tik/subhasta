import type { City } from './city';
import type { GroundManifest } from './manifest';
import type { Masonry, PlanLayer } from './plan1812';

/** A visit owns a fresh manifest. These hooks belong to that visit only,
 * including when another date uses the same survey in the same player. */
export interface CityVisit {
  focus?: { x: number; z: number };
  prepare(plan: PlanLayer): void;
  masonry?: Masonry | null;
  manors?: City['manors'];
}
export const cityVisits = new WeakMap<GroundManifest, CityVisit>();
