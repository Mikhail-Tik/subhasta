import type { RoomSpace } from '../../types/sandbox';

/** U-16 (24 Dec 2026): may the gold point of a thing in another space be seen from here? Between two open spaces (a street and a
 *  yard) nothing stands in the way. When either is a room, its walls do: the point shows only when the line from the eye to the
 *  thing passes a door between the two (within `reach` metres of where one stands to pass it, on the plan). Without this a thing in
 *  the next room put its point on a bare log wall, a stain that answered nothing. */
export function seenAcross(eye: [number, number], at: [number, number], here: RoomSpace, there: RoomSpace, reach = 1.2): boolean {
  if (here.id === there.id) return true;
  if (here.kind !== 'interior' && there.kind !== 'interior') return true;
  const doors = [...here.doors.filter((d) => d.to === there.id), ...there.doors.filter((d) => d.to === here.id)];
  const [ax, az] = eye, dx = at[0] - ax, dz = at[1] - az, len2 = dx * dx + dz * dz;
  return doors.some(({ at: [x, z] }) => {
    const t = len2 > 0 ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / len2)) : 0;
    const px = ax + dx * t - x, pz = az + dz * t - z;
    return px * px + pz * pz <= reach * reach;
  });
}
