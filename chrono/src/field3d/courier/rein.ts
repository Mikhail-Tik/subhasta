import * as T from 'three';

// Two ends of the same leather strap. Its loose bight hangs from the fist.
// The contact point is measured in the bent hand, not at the wrist.
export function reins() {
  const count = 40;
  const geometry = new T.BufferGeometry();
  const p = new T.BufferAttribute(new Float32Array((count + 1) * 8 * 3), 3);
  p.setUsage(T.StreamDrawUsage);
  geometry.setAttribute('normal', new T.BufferAttribute(new Float32Array(p.array.length), 3).setUsage(T.StreamDrawUsage));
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
  const curve = new T.CatmullRomCurve3(Array.from({length: 6}, () => new T.Vector3()));
  const [end, bow, thumb, palm, lower, tip] = curve.points;
  const tangent = new T.Vector3(), previous = new T.Vector3();
  function update(bit: T.Matrix4, grip: T.Vector3, t: number) {
    for (let j = 0; j < 2; j++) {
      const sign = 2 * j - 1;
      end.set(sign * .081, 1.462, -1.318).applyMatrix4(bit);
      bow.set(0, -.049, sign * .032).add(v.copy(end).lerp(grip, .45));
      thumb.set(.02, .035, sign * .004).add(grip);
      palm.set(-.017, -.034, sign * .004).add(grip);
      lower.set(-.025 + sign * .035, -.26, sign * .026 + .05).add(grip);
      tip.set(.066 * Math.sin(t * 1.6), -.43, .075).add(grip);
      for (let i = 0; i <= count; i++) {
        const a = i / count;
        curve.getPoint(a, v);
        curve.getPoint(Math.max(0, a - .0001), previous);
        curve.getPoint(Math.min(1, a + .0001), tangent).sub(previous).normalize();
        side.set(.18, .18, 1).cross(tangent).normalize();
        across.crossVectors(side, tangent);
        const angle = .37 + 1.2 * Math.sin(4 * a) + j * .55;
        side.applyAxisAngle(tangent, angle); across.applyAxisAngle(tangent, angle);
        for (let b = 0; b < 4; b++) {
          const s = (b === 0 || b === 3 ? 1 : -1) * .009, w = (b < 2 ? 1 : -1) * .002;
          p.setXYZ((j * (count + 1) + i) * 4 + b, v.x + s * side.x + w * across.x, v.y + s * side.y + w * across.y, v.z + s * side.z + w * across.z);
        }
      }
    }
    p.needsUpdate = true; geometry.computeVertexNormals();
  }
  return { mesh, update };
}
