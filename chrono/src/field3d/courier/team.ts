import * as T from 'three';
import { middle } from './middle';

// Split each edge once, projecting its midpoint onto the two end
// tangent planes. Keep the chord AND the curvature, so at a distance
// the same vertices settle exactly onto the marching silhouette.
// The normals are the sculpted normals of the field's original model.
export function team() {
  const g = middle(true), { position, normal, bone, part, tint } = g.attributes;
  const p = Array.from(position.array), n = Array.from(normal.array);
  const b = Array.from(bone.array), m = Array.from(part.array), t = Array.from(tint.array);
  const bend = new Array<number>(p.length).fill(0);
  const edges = new Map<number, number>();
  const a = new T.Vector3(), d = a.clone(), l = a.clone(), r = a.clone(), v = a.clone();
  function midpoint(i: number, j: number) {
    const key = Math.min(i, j) * (position.count + g.index!.count * 3) + Math.max(i, j);
    const known = edges.get(key);
    if (known !== undefined) return known;
    const k = b.length;
    edges.set(key, k);
    a.fromArray(p, 3 * i); d.fromArray(p, 3 * j).sub(a);
    l.fromArray(n, 3 * i).normalize(); r.fromArray(n, 3 * j).normalize();
    a.addScaledVector(d, .5);
    p.push(a.x, a.y, a.z);
    v.copy(l).multiplyScalar(-d.dot(l) * .125).addScaledVector(r, d.dot(r) * .125);
    v.clampLength(0, .014);
    bend.push(v.x, v.y, v.z);
    l.add(r).normalize();
    n.push(l.x, l.y, l.z);
    b.push(b[i]); m.push(m[i]); t.push((t[2 * i] + t[2 * j]) / 2, (t[2 * i + 1] + t[2 * j + 1]) / 2);
    return k;
  }
  const triangles: number[] = [], index = g.index!;
  for (let i = 0; i < index.count; i += 3) {
    const x = index.getX(i), y = index.getX(i + 1), z = index.getX(i + 2);
    // The two ends of a rein belong to different joints. A midpoint
    // pinned to the forearm would stretch the narrow strap into a sail.
    if(b[x]!==b[y]||b[y]!==b[z]){
      // Split the short side on the same joint into four instead.
      // The two links are still refined, with no partly rotated edge.
      const [i,j,k]=b[x]===b[y]?[x,y,z]:b[y]===b[z]?[y,z,x]:[z,x,y];
      const mid=midpoint(i,j), left=midpoint(i,mid), right=midpoint(mid,j);
      triangles.push(i,left,k,left,mid,k,mid,right,k,right,j,k);
      continue;
    }
    const xy = midpoint(x, y), yz = midpoint(y, z), zx = midpoint(z, x);
    triangles.push(x, xy, zx, xy, y, yz, zx, yz, z, xy, yz, zx);
  }
  g.setIndex(triangles);
  for (const [name, array] of Object.entries({ position: p, normal: n, bend, bone: b, part: m, tint: t }))
    g.setAttribute(name, new T.Float32BufferAttribute(array, name === 'bend' ? 3 : g.attributes[name].itemSize));
  return g;
}
