import * as T from 'three';
import type { Grip } from './glove';

// Two ends of the same leather strap. Its loose bight hangs from the fist.
// The contact point is measured in the bent hand, not at the wrist.
export function reins() {
  const count = 40;
  const geometry = new T.BufferGeometry();
  const p = new T.BufferAttribute(new Float32Array((count + 1) * 8 * 3), 3);
  p.setUsage(T.StreamDrawUsage);
  const normal = new T.BufferAttribute(new Float32Array(p.array.length), 3).setUsage(T.StreamDrawUsage);
  geometry.setAttribute('normal', normal);
  const idx: number[] = [];
  const color: number[] = [];
  for (let j = 0; j < 2; j++) for (let i = 0; i <= count; i++) {
    for (let b = 0; b < 4; b++) {
      const k = (j * (count + 1) + i) * 4;
      const a = k + b, c = k + (b + 1) % 4;
      if (i < count) idx.push(a, c, a + 4, a + 4, c, c + 4);
      const f = b < 2 ? .8 : 1.45;
      color.push(.076 * f, .034 * f, .014 * f);
    }
  }
  geometry.setAttribute('position', p); geometry.setIndex(idx);
  geometry.setAttribute('color', new T.Float32BufferAttribute(color, 3));
  const mesh = new T.Mesh(geometry, new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .42 }));
  mesh.frustumCulled = false;
  const v = new T.Vector3(), side = new T.Vector3(), across = new T.Vector3();
  // Keep the centreline, tangent scratch space and streaming buffers across poses.
  const curve = new T.CatmullRomCurve3(Array.from({ length: 7 }, () => new T.Vector3()));
  const [end, bow, thumb, palm, exit, lower, tip] = curve.points;
  const tangent = new T.Vector3(), previous = new T.Vector3(), next = new T.Vector3();
  const direction = new T.Vector3();
  const hang = new T.Vector3(), flank = new T.Vector3();
  function update(bit: T.Matrix4, grip: Grip, t: number, other: Grip = grip, split = 0, reverse = false) {
    flank.setFromMatrixColumn(bit, 0).normalize();
    const blend = reverse ? 1 - .5 * split : .5 * split;
    hang.copy(grip.exit).lerp(other.exit, blend).addScaledVector(flank, .066 * Math.sin(t * 1.6) * (1 - split));
    hang.y -= .39 - split * .232;
    for (let j = 0; j < 2; j++) {
      const sign = j * 2 - 1, share = j ? (reverse ? 1 - split : 0) : (reverse ? 1 : split);
      end.set(sign * .081, 1.462, -1.318).applyMatrix4(bit);
      thumb.copy(grip.top).lerp(other.top, share);
      palm.copy(grip.palm).lerp(other.palm, share);
      exit.copy(grip.exit).lerp(other.exit, share);
      bow.copy(end).lerp(thumb, .49).addScaledVector(flank, sign * (.042 + split * .011));
      bow.y -= .054 - .036 * split;
      lower.copy(exit).lerp(hang, .58).addScaledVector(flank, sign * .038);
      tip.copy(hang);
      for (let i = 0; i <= count; i++) {
        const a = i / count;
        if (!i) previous.copy(curve.getPoint(0, next));
        v.copy(next);
        curve.getPoint(Math.min(1, (i + 1) / count), next);
        tangent.subVectors(next, previous).normalize();
        previous.copy(v);
        side.set(.18, .18, 1).cross(tangent).normalize();
        across.crossVectors(side, tangent);
        const angle = .37 + 1.2 * Math.sin(4 * a) + j * .55;
        side.applyAxisAngle(tangent, angle); across.applyAxisAngle(tangent, angle);
        for (let b = 0; b < 4; b++) {
          const s = (b === 0 || b === 3 ? 1 : -1) * .009, w = (b < 2 ? 1 : -1) * .002;
          const index = (j * (count + 1) + i) * 4 + b;
          direction.copy(side).multiplyScalar(s * .22).addScaledVector(across, w * 5).normalize();
          normal.setXYZ(index, direction.x, direction.y, direction.z);
          p.setXYZ(index, v.x + s * side.x + w * across.x, v.y + s * side.y + w * across.y, v.z + s * side.z + w * across.z);
        }
      }
    }
    p.needsUpdate = normal.needsUpdate = true;
  }
  return { mesh, update };
}
