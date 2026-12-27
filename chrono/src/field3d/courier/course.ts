import { treeSites } from './boughs';
import { fires } from './camp';
import { places } from './company';
import { debris } from './road';
import type { Obstacle } from './ride';

export function course(): Obstacle[] {
  return [
    ...places.map(([job, x, z]): Obstacle => [x, z, job === 'asleep' || job === 'mend' ? .59 : .41, true]),
    ...fires.map(([x, z]): Obstacle => [x, z, .82, true]),
    ...treeSites.map(([x, z, k]): Obstacle => [x, z, k * .209, true]),
    ...debris,
    [1.91, .57, .26], [1.88, .94, .19], [1.63, .93, .135], [2.22, .18, .12],
  ];
}
