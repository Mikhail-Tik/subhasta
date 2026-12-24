import type { City } from './city';
import type { GroundManifest } from './manifest';
import type { BlazeSeat, Masonry, PlanLayer } from './plan1812';

/** A visit owns a fresh manifest. These hooks belong to that visit only,
 * including when another date uses the same survey in the same player. */
export interface CityVisit {
  focus?: { x: number; z: number };
  prepare(plan: PlanLayer): void;
  masonry?: Masonry | null;
  manors?: City['manors'];
  /** B-61: the plan's fire seats (local metres, minutes of the field), for the sparks over a city's square */
  blazes?: readonly BlazeSeat[];
}
export const cityVisits = new WeakMap<GroundManifest, CityVisit>();
