/* The time machine's 1:1 scenes beyond the cartridge (field3d/room, types/sandbox.ts). Small on purpose: the page's shell imports
   it; each scene's data is a part of the page fetched only when the scene is opened, so the first screen carries none of them.
   A scene is one file of data in this folder, one line in ROOM_SCENES and one route in data/eras/index.ts GROUND_ROUTES. */

import type { GroundRoute } from '../index';
import type { RoomScene } from '../../../types/sandbox';

export const ROOM_SCENES: Readonly<Record<string, () => Promise<RoomScene>>> = {
  'lomonosov-lab-1752': () => import('./lomonosov-1752').then((m) => m.lomonosov1752),
};

/** The stops of one city across the years, oldest first: the row of epochs under the switcher. One stop a year (the first). */
export function epochsOf(routes: GroundRoute[], id: string): GroundRoute[] {
  const place = routes.find((r) => r.id === id)?.place;
  if (!place) return [];
  const seen = new Set<number>();
  return routes.filter((r) => r.place === place)
    .sort((a, b) => a.year - b.year || Number(!!a.secondary) - Number(!!b.secondary))
    .filter((r) => (seen.has(r.year) ? false : (seen.add(r.year), true)));
}
