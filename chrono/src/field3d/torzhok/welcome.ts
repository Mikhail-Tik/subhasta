import { town } from './town';
import { house } from './house';
import * as T from 'three';
import type { Air } from '../courier/air';
import type { Wardrobe } from '../courier/skins';
import { evening, vapours } from './air';
import { greeters } from './people';
import { yard } from './yard';

export function welcome(root: T.Group, assets: Wardrobe, air: Air, eye: T.Vector3) {
  const cast = greeters(root, assets, eye);
  yard(root, assets, air, cast.feet);
  const front=new T.Group();
  root.add(front);
  house(front, assets);
  evening(root, air);
  town(root, assets, air.time);
  vapours(root, air);
  const lamps:T.PointLight[]=[];
  for (const [x, y, z, power, radius] of [[1.18, 2.98, -3.96, 8, 6], [-2.21, 1.55, -5.08, 2, 3], [.08, 1.76, -6.5, 12, 6], [-3.12, 2.38, .47, 6, 4.3], [-.51, 1.86, -2.33, 3.75, 3.1]]) {
    const lamp = new T.PointLight(0xffb161, power, radius);
    lamp.position.set(x, y, z);
    root.add(lamp);
    lamps.push(lamp);
  }
  return {...cast, lamps, front};
}
