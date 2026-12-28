import { dice } from './air';
import type { Obstacle } from './ride';

const rnd = dice(2708);
export const order = Array.from({ length: 53 }, (_, i) => ({
  x: (i % 28) * 1.75 - 23 + rnd() * .65,
  z: (i < 28 ? 0 : 1.2) + rnd() * .4, h: .91 + .14 * rnd(), turn: (rnd() - .5) * .35,
}));
export const loop = (p: number, eye = 0) => p - 52 * Math.floor((p - eye + 26) / 52);
export const roadOffset = (x: number, z: number) => z + 16.28 + .19 * x;

// One clock for the rendered column and its footprint, including people
// behind the viewer. Use the same distances when the rider looks away.
export function column() {
  const items: [number, number, number, true][] = [];
  for (const _ of order) items.push([0, 0, .34, true]);
  for (let i = 0; i < 4; i++) for (const radius of [.86, .86, .54, .54]) items.push([0, 0, radius, true]);
  return (seconds: number, eye = 0): readonly Obstacle[] => {
    const advance = .83 * seconds;
    for (let i = 0; i < order.length; i++) {
      const o = order[i], x = loop(o.x + advance, eye);
      items[i][0] = x;
      items[i][1] = -19.52 - .19 * x + o.z;
    }
    for (let i = 0; i < 4; i++) {
      const x = loop(advance - .32 + i * 13, eye);
      for (let j = 0; j < 4; j++) {
        const p = items[order.length + i * 4 + j];
        p[0] = x + (j < 2 ? -.63 + 1.26 * j : 1.96 + 1.03 * (j - 2));
        p[1] = -16.28 - .19 * p[0];
      }
    }
    return items;
  };
}
