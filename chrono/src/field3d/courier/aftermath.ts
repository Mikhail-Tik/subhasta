import * as T from 'three';
import { Kit } from '../room/props';
import { SHAPES_FIELD1812 } from '../room/shapes/field1812';
import { surfaceHeight } from './land';
import { dice } from './air';
import type { Obstacle } from './ride';

// The scatter on the return view is staging. The wheel, musket, shot
// and pack use the very same dimensions as the earlier objects.
const axles = [[3.27, -7.12, .48], [-5.84, -4.01, -1.1], [5.91, 7.9, .69]];
const shots = [[2.51, -6.41], [2.93, -6.1], [-4.23, -4.46], [-5.012, -5.173], [5.03, -6.21]];
const snapped = [[-8.4, -4.81, 2.32], [8.47, 4.6, 3.46], [-6.85, 9.4, 4.07], [1.46, 14.3, 1.61]];
const stocks = [[4.35, -6.14, -.36], [-4.68, -5.51, .4]];
const packs = [[3.203, -7.89, 1.64], [-4.72, -3.42, -.62]];

export const remnants: Obstacle[] = [
  ...axles.map(([x, z]): Obstacle => [x, z, 1.19, true]),
  ...shots.map(([x, z]): Obstacle => [x, z, .062]),
  ...snapped.map(([x, z]): Obstacle => [x, z, .236, true]),
  ...stocks.map(([x, z]): Obstacle => [x, z, .74]),
  ...packs.map(([x, z]): Obstacle => [x, z, .31]),
];

export function aftermath(k: Kit, wheel: (broken: boolean) => T.BufferGeometry, pack: () => T.BufferGeometry) {
  const random = dice(27);
  for (const [x, z, angle] of axles) {
    const frame = new Kit();
    const y = surfaceHeight(x, z);
    frame.painted(wheel(true).rotateZ(1.13 + .85 * random()).rotateX(-.73).translate(0, .432, -.39));
    frame.stick([0, .58, -.54], [0, .078, .88], .09, .073, 0x4d392b, 9);
    for (let i = 0; i < 4; i++) {
      frame.box(1.34 - random() * .41, .072, .176, i % 2 ? 0x523a2c : 0x463327,
        [.03, .341 - i * .066, .088 + .167 * i], [.37, -.051, -.057]);
    }
    for (const d of [-1, 1]) {
      frame.stick([d * .41, .045, -.8], [d * .57, .455, -.38], .056, .045, 0x624a35, 6);
      for (let i = 0; i < 7; i++) frame.stick([d * .57, .43, -.39],
        [d * (.57 + random() * .12), .505 + random() * .233, -.28 + random() * .11], .017, .001, 0x977048, 5);
    }
    k.painted(frame.done().rotateY(angle).translate(x, y, z));
  }
  for (const [x, z] of shots)
    k.painted(SHAPES_FIELD1812['field-shot-12'](0).translate(x, surfaceHeight(x, z) - .016, z));
  for (const [x, z, h] of snapped) {
    const y = surfaceHeight(x, z), dx = .27 * Math.sin(x);
    k.stick([x, y - .12, z], [x + dx, y + h, z], .18, .101, 0x34281d, 10);
    for (let i = 0; i < 13; i++) {
      const d = x + dx + .081 * Math.cos(3.81 * i), b = z + .08 * Math.sin(i * 3.81);
      k.stick([d, y + h - .03, b], [d - .17 * random(), y + h + random() * .55, b], .038, .006, 0x966841, 6);
    }
  }
  for (const [x, z, a] of stocks)
    k.painted(SHAPES_FIELD1812['field-musket'](0).rotateY(a).translate(x, surfaceHeight(x, z) + .005, z));
  for (const [x, z, a] of packs) k.painted(pack().rotateY(a).translate(x, surfaceHeight(x, z), z));
}
