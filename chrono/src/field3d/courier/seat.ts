import * as T from 'three';
import { smooth } from './ride';

// The rider faces +Z in his own bind space. The saddle fixes the ankles
// to the stirrups, while the pelvis may rise independently on the trot.
export function seat(bones: Record<string, T.Bone>) {
  const origin = new T.Vector3(), axis = new T.Vector3(), folded = new T.Vector3();
  const q = new T.Quaternion(), shift = new T.Vector3(), delta = new T.Matrix4();
  const start = new T.Matrix4(), end = new T.Matrix4();
  const sides = ['L', 'R'].map((side, index) => {
    const sign = index ? -1 : 1;
    const chain = ['thigh', 'shin', 'foot'].map(part => bones[part + side]);
    const bind = chain.map(b => b.matrixWorld.clone());
    const anchors = bind.map(m => new T.Vector3().setFromMatrixPosition(m));
    const relative = chain.map(b => b.matrix.clone());
    const parent = bones.pelvis.matrixWorld.clone().invert();
    const targets = anchors.map(p => p.clone());
    const landed = anchors.map(p => p.clone());
    const local = chain.map(b => b.quaternion.clone());
    const position = chain.map(b => b.position.clone());
    function remember() {
      for (let j = 0; j < 3; j++) {
        local[j].copy(chain[j].quaternion);
        position[j].copy(chain[j].position);
      }
    }
    function pose(t: number, rise: number, side: number) {
      const inside = side < 0 ? !index : !!index;
      const lift = smooth((t - (inside ? .02 : .29)) / (inside ? .39 : .48));
      const swing = inside ? 0 : Math.sin(Math.PI * smooth((t - .22) / .64));
      targets[1].set(sign * (.335 + .157 * swing), .645 + .15 * rise, .233 + .57 * rise - .3 * swing);
      targets[2].set(sign * (.34 + .15 * swing), .274 - rise + .56 * swing, -.034 - .52 * swing);
      for (let j = 0; j < 3; j++) {
        if (j < 2) {
          axis.subVectors(anchors[j + 1], anchors[j]).normalize();
          folded.subVectors(targets[j + 1], targets[j]).normalize();
          q.setFromUnitVectors(axis, folded);
        } else q.setFromAxisAngle(origin.set(0, 1, 0), sign * .154);
        delta.makeRotationFromQuaternion(q);
        shift.copy(anchors[j]).applyMatrix4(delta).negate().add(targets[j]);
        end.multiplyMatrices(delta.setPosition(shift), bind[j]);
        if (j) relative[j].copy(start).invert();
        else relative[j].copy(parent);
        relative[j].multiply(end);
        start.copy(end);
        landed[j].setFromMatrixPosition(relative[j]);
        chain[j].position.lerpVectors(position[j], landed[j], lift);
        chain[j].quaternion.slerpQuaternions(local[j], q.setFromRotationMatrix(relative[j]), lift);
      }
    }
    return { remember, pose };
  });
  return {
    remember() { for (const side of sides) side.remember() },
    pose(t: number, rise: number, from = 1) { for (const side of sides) side.pose(t, rise, from) },
  };
}
