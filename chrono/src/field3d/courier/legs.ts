import * as T from 'three';
import { legNames, type Ride } from './ride';

// Solve in the moving barrel's frame. The last joint is oriented in the
// world, so a planted foot cannot turn with the saddle about its toe.
export function legs(bones: Record<string, T.Bone>) {
  const inverse = new T.Matrix4(), transform = new T.Matrix4();
  const from = new T.Vector3(), to = new T.Vector3(), axis = new T.Vector3();
  const bend = new T.Vector3(), offset = new T.Vector3(), rotation = new T.Quaternion();
  const chains = legNames.map((name, i) => {
    const joints = ['root', 'upper', 'lower', 'pastern', 'hoof'].map(part => bones[part + name]);
    const bind = joints.map(o => o.matrixWorld.clone());
    const base = joints[0].parent!.matrixWorld.clone().invert();
    const rest = bind.map(m => new T.Vector3().setFromMatrixPosition(m));
    const target = rest.map(v => v.clone());
    const pose = bind.map(m => m.clone());
    const l1 = rest[1].distanceTo(rest[2]), l2 = rest[2].distanceTo(rest[3]);
    const fore = i < 2;
    return (ride?: Ride) => {
      if (!ride) {
        for (const joint of joints) joint.matrixAutoUpdate = true;
        return;
      }
      const contact = ride.feet[i];
      const [, shoulder, knee, ankle, hoof] = target;
      hoof.set(contact.x, contact.y + rest[4].y - .001, contact.z).applyMatrix4(inverse);
      ankle.copy(hoof);
      ankle.y += (fore ? .124 : .104) - contact.lift * .043;
      ankle.z += (fore ? .061 : .066) - contact.lift * (fore ? .166 : .025);
      shoulder.copy(rest[1]);
      shoulder.z += (ankle.z - rest[3].z) * (fore ? .39 : .22);
      shoulder.x += (ankle.x - rest[3].x) * .29;
      const reach = l1 + l2 - .0003;
      axis.subVectors(ankle, shoulder);
      const d = Math.min(reach, axis.length());
      axis.normalize();
      shoulder.copy(ankle).addScaledVector(axis, -d);
      const along = (d * d + l1 * l1 - l2 * l2) / (2 * d);
      const across = Math.sqrt(Math.max(0, l1 * l1 - along * along));
      bend.set(0, -axis.z, axis.y).normalize();
      knee.copy(shoulder).addScaledVector(axis, along).addScaledVector(bend, fore ? across : -across);
      for (let j = 0; j < joints.length; j++) {
        if (j < 4) {
          from.subVectors(rest[j + 1], rest[j]).normalize();
          to.subVectors(target[j + 1], target[j]).normalize();
          rotation.setFromUnitVectors(from, to);
          transform.makeRotationFromQuaternion(rotation);
        } else {
          transform.makeRotationY(contact.yaw);
          if (contact.lift) transform.multiply(pose[j].makeRotationX(-.58 * contact.lift));
          transform.premultiply(inverse);
          transform.setPosition(0, 0, 0);
        }
        offset.copy(rest[j]).applyMatrix4(transform).negate().add(target[j]);
        pose[j].multiplyMatrices(transform.setPosition(offset), bind[j]);
        const joint = joints[j];
        joint.matrixAutoUpdate = false;
        if (j) joint.matrix.copy(pose[j - 1]).invert();
        else joint.matrix.copy(base);
        joint.matrix.multiply(pose[j]);
        joint.matrixWorldNeedsUpdate = true;
      }
    };
  });
  let walking = false;
  return (world: T.Matrix4, ride?: Ride) => {
    if (!ride && !walking) return;
    walking = !!ride;
    inverse.copy(world).invert();
    for (const solve of chains) solve(ride);
  };
}
