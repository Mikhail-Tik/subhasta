import * as T from 'three';
import type { Grip } from './glove';

// A centripetal Catmull–Rom segment in Hermite form. The six spans
// keep their knot intervals for every point on that span. For a straight
// end continuation the outer chord and interval duplicate their neighbour.
export function strapCurve(){
  const points=Array.from({length:7},()=>new T.Vector3());
  const chord=Array.from({length:6},()=>new T.Vector3());
  const interval=new Float64Array(6);
  const m0=chord.map(()=>new T.Vector3()), m1=chord.map(()=>new T.Vector3());
  const prepare=()=>{
    for(let k=0;k<6;k++){
      const delta=chord[k].subVectors(points[k+1],points[k]);
      interval[k]=Math.sqrt(delta.length());
    }
    for(let k=0;k<6;k++){
      const prev=Math.max(0,k-1),next=Math.min(5,k+1);
      const b=interval[k]<1e-4?1:interval[k];
      const a=interval[prev]<1e-4?b:interval[prev], c=interval[next]<1e-4?b:interval[next];
      m0[k].copy(chord[prev]).multiplyScalar(b*b/(a*(a+b))).addScaledVector(chord[k],a/(a+b));
      m1[k].copy(chord[next]).multiplyScalar(b*b/(c*(b+c))).addScaledVector(chord[k],c/(b+c));
    }
  };
  const getPoint=(t:number,out:T.Vector3)=>{
    const k=Math.min(5,Math.floor(t*6)), h=t*6-k, f=1-h;
    return out.copy(points[k]).addScaledVector(chord[k],h*h*(3-2*h))
      .addScaledVector(m0[k],h*f*f).addScaledVector(m1[k],-h*h*f);
  };
  return {points,prepare,getPoint};
}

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
      color.push(.035 * f, .019 * f, .0125 * f);
    }
  }
  geometry.setAttribute('position', p); geometry.setIndex(idx);
  geometry.setAttribute('color', new T.Float32BufferAttribute(color, 3));
  const mesh = new T.Mesh(geometry, new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .71 }));
  mesh.frustumCulled = false;
  const v = new T.Vector3(), side = new T.Vector3(), across = new T.Vector3();
  // Keep the centreline, tangent scratch space and streaming buffers across poses.
  const curve = strapCurve();
  const [end, bow, thumb, palm, exit, lower, tip] = curve.points;
  const tangent = new T.Vector3(), previous = new T.Vector3(), next = new T.Vector3();
  const xyz=p.array, normals=normal.array;
  const direction = new T.Vector3(), guide = new T.Vector3();
  const twist = Float64Array.from({length:(count+1)*2},(_,i)=>
    (.37+1.2*Math.sin(4*(i%(count+1))/count)+(i>count?.55:0))
       *(1-T.MathUtils.smoothstep(i%(count+1),count-10,count)));
  const cosine=twist.map(Math.cos),sine=twist.map(Math.sin);
  const hang = new T.Vector3(), flank = new T.Vector3(), round = new T.Vector3();
  function update(bit: T.Matrix4, grip: Grip, t: number, other: Grip = grip, split = 0, reverse = false) {
    flank.setFromMatrixColumn(bit, 0).normalize();
    // Measure the ribbon twist relative to the horse. A fixed world
    // vector could line up with the bight and turn the leather inside out.
    guide.setFromMatrixColumn(bit, 2).addScaledVector(flank, .67);
    guide.y += .18;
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
      curve.prepare();
      // At the bottom of the loop the two ends of the strap share
      // a horizontal tangent. Correct only the last Hermite span.
      round.subVectors(lower,tip).addScaledVector(flank,-sign*(.064+split*.041));
      for (let i = 0; i <= count; i++) {
        const k = j*(count+1)+i;
        if (!i) previous.copy(curve.getPoint(0, next));
        v.copy(next);
        const ahead=Math.min(1,(i+1)/count);
        curve.getPoint(ahead,next);
        const h=Math.max(0,ahead*6-5);
        next.addScaledVector(round,h*h*(h-1));
        tangent.subVectors(next, previous).normalize();
        if(i===count)tangent.copy(flank).multiplyScalar(-sign);
        previous.copy(v);
        side.crossVectors(guide, tangent).normalize();
        across.crossVectors(side, tangent);
        direction.copy(side);
        side.multiplyScalar(cosine[k]).addScaledVector(across,-sine[k]);
        across.multiplyScalar(cosine[k]).addScaledVector(direction,sine[k]);
        // Opposite corners share an axis, so only two normals need
        // normalizing. Write the same four vertices in the original order.
        for (let b = 0; b < 2; b++) {
          const s = b ? -.009 : .009;
          direction.copy(side).multiplyScalar(s * .22).addScaledVector(across, .010).normalize();
          const q = 12 * k + 3 * b;
          normals[q] = direction.x;
          normals[q+1] = direction.y;
          normals[q+2] = direction.z;
          normals[q+6] = -direction.x;
          normals[q+7] = -direction.y;
          normals[q+8] = -direction.z;
          xyz[q] = v.x + s * side.x + .002 * across.x;
          xyz[q+1] = v.y + s * side.y + .002 * across.y;
          xyz[q+2] = v.z + s * side.z + .002 * across.z;
          xyz[q+6] = v.x - s * side.x - .002 * across.x;
          xyz[q+7] = v.y - s * side.y - .002 * across.y;
          xyz[q+8] = v.z - s * side.z - .002 * across.z;
        }
      }
    }
    p.needsUpdate = normal.needsUpdate = true;
  }
  return { mesh, update };
}
