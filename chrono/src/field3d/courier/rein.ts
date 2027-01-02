import type { Ride } from './ride';
import * as T from 'three';
import type { Grip } from './glove';
import type { Wardrobe } from './skins';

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
export function reins(maps?: Wardrobe['maps']) {
  const count = 40;
  const geometry = new T.BufferGeometry();
  // The bevels have their own normals. The two narrow cut edges are
  // lighter than the dressed sides and take a much slimmer highlight.
  const half = [
    [.0076, .002, .12, .993], [-.0076, .002, -.12, .993],
    [-.009, .0008, -.996, .089], [-.009, -.0008, -.996, -.089],
  ];
  const section = [...half, ...half.map(row => row.map(v => -v))];
  const sides = section.length;
  const geometrySize = (count + 1) * 2 * sides * 3;
  const p = new T.BufferAttribute(new Float32Array(geometrySize), 3).setUsage(T.StreamDrawUsage);
  const normal = new T.BufferAttribute(new Float32Array(geometrySize), 3).setUsage(T.StreamDrawUsage);
  geometry.setAttribute('normal', normal);
  const idx: number[] = [], color: number[] = [], uv: number[] = [];
  for (let j = 0; j < 2; j++) for (let i = 0; i <= count; i++) {
    for (let b = 0; b < sides; b++) {
      const k = (j * (count + 1) + i) * sides;
      const a = k + b, c = k + (b + 1) % sides;
      if (i < count) idx.push(a, c, a + sides, a + sides, c, c + sides);
      const edge = b%4 >= 2;
      const f = (edge ? 2.38 : b < 2 ? .83 : 1.13) * (maps ? 2.5 : 1);
      color.push(.046 * f, .019 * f, .008 * f);
      // Neither the grain nor the line impressed next to the edge
      // should slide along the leather when the two hands come together.
      uv.push(.5+section[b][0]*6+section[b][1]*.81, j*.39 + 8*i/count);
    }
  }
  geometry.setAttribute('position', p); geometry.setIndex(idx);
  geometry.setAttribute('color', new T.Float32BufferAttribute(color, 3));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv,2));
  const strap = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .65 });
  if(maps){
    strap.map=maps.hide;
    strap.normalMap=maps['hide-NR'];
    strap.normalScale.setScalar(.59);
    strap.onBeforeCompile = shader => {
      shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', /* glsl */`
        #include <map_fragment>
        float edge=abs(vMapUv.x-.5);
        float groove=1.-smoothstep(.0,.005+fwidth(edge)*.36,abs(edge-.036));
        float welt=smoothstep(.041,.052,edge);
        diffuseColor.rgb*=1.+.51*welt-.62*groove;
      `);
    };
  }
  const mesh = new T.Mesh(geometry, strap);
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
  function update(bit: T.Matrix4, grip: Grip, t: number, other: Grip = grip, split = 0, reverse = false, ride?:Ride) {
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
      const run=T.MathUtils.smoothstep(ride?.speed??0,2.4,5.6);
      const slack=1-T.MathUtils.smoothstep(end.distanceTo(thumb),.66,1.02);
      const beat=(ride?.cycle??0)*Math.PI*2;
      bow.y-=.054-.036*split+run*(.037*slack+.018*(1+Math.sin(beat-1.12+sign*.24)));
      bow.addScaledVector(flank,sign*run*(.005+.012*slack)*Math.cos(beat-.65));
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
        for (let b = 0; b < sides; b++) {
          const cross = section[b], s = cross[0], a = cross[1];
          const q = 3 * (sides*k + b);
          normals[q] = side.x*cross[2] + across.x*cross[3];
          normals[q+1] = side.y*cross[2] + across.y*cross[3];
          normals[q+2] = side.z*cross[2] + across.z*cross[3];
          xyz[q] = v.x + s*side.x + a*across.x;
          xyz[q+1] = v.y + s*side.y + a*across.y;
          xyz[q+2] = v.z + s*side.z + a*across.z;
        }
      }
    }
    p.needsUpdate = normal.needsUpdate = true;
  }
  return { mesh, update };
}
