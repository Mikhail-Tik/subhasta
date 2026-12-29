import { remnants } from './aftermath';
import { treeSites } from './boughs';
import { fires } from './camp';
import { places } from './places';
import { debris } from './road';
import type { Obstacle } from './ride';

export function course(): Obstacle[] {
  return [
    ...places.map(([job, x, z]): Obstacle => [x, z, job === 'asleep' || job === 'mend' ? .59 : .41, true]),
    ...fires.map(([x, z]): Obstacle => [x, z, .82, true]),
    ...treeSites.map(([x, z, k]): Obstacle => [x, z, k * .209, true]),
    // Account for the trunks at shoulder height as well as at the roots.
    ...treeSites.map(([x, z, k, lean]): Obstacle => [x + lean * .96, z, k * .16, true]),
    ...debris, ...remnants,
    [1.69, -2.55, .24], [2.20, -2.94, .24], [3.67, -13.16, .24], [4.23, -12.72, .24],
    [3.18, -1.14, .22], [3.67, -1.14, .24],
    [1.91, .57, .26], [1.88, .94, .19], [1.63, .93, .135], [2.22, .18, .12],
  ];
}
