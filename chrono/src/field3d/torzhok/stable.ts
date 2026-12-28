import * as T from 'three';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { mount } from '../courier/horse';
import { Ride } from '../courier/ride';
import type { Air } from '../courier/air';
import type { Wardrobe } from '../courier/skins';
import { Batch, type Point } from './work';

// A spent horse waiting to be led away. Reuse the bay armature, including
// the bridled head, but let it reach down rather than hold the courier's bit.
export function waiting(root: T.Group, assets: Wardrobe, air: Air) {
  const other = mount(air, {...assets, horse:clone(assets.horse) as T.Group});
  const r = new Ride([]);
  r.hands = -.33;
  r.turn = -.51;
  const bit = other.pose(4.4, r);
  const neck = other.mesh.matrixWorld.clone().invert().multiply(bit);
  const mare = other.mesh;
  mare.position.set(-7.33, .012, -2.07);
  mare.rotation.set(0, -1.92, 0);
  mare.scale.setScalar(.964);
  mare.updateMatrixWorld();
  const colors = mare.geometry.attributes.color, kind = mare.geometry.attributes.kind;
  for (let i = 0;i<colors.count;i++) if (kind.getX(i)===0) {
    colors.setXYZ(i, colors.getX(i)*.39, colors.getY(i)*.58, colors.getZ(i)*.7);
  }
  const body = mare.getObjectByName('Barrel') as T.SkinnedMesh;
  const c = body.geometry.attributes.color;
  for (let i = 0;i<c.count;i++) c.setXYZ(i, c.getX(i)*.39, c.getY(i)*.58, c.getZ(i)*.7);
  root.add(mare);
  const ties = new Batch();
  for (const s of [-1, 1]) {
    const start = new T.Vector3(s*.08, 1.46, -1.32).applyMatrix4(neck).applyMatrix4(mare.matrixWorld);
    const mid: Point = [-6.31, .64, -2.35+s*.19];
    ties.line([start.toArray(), mid, [-6.8, .79, -2.54+s*.22], [-7.37, 1.13, -2.6]], .01, 0x462e21);
  }
  ties.finish(root);
}
