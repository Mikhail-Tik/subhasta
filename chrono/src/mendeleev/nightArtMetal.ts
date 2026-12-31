import * as T from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { portion } from './finish';
import type { Portion } from './load';

/** Cut a little flattened sliver with a bent lip. Both pieces start with
 * exactly the same surface. Heat draws only the sodium into a round bead. */
export function crumbs() {
  const source = new T.IcosahedronGeometry(1, 2);
  source.deleteAttribute('uv');
  const g = mergeVertices(source);
  source.dispose();
  const p = g.getAttribute('position'), base = p.clone();
  const tone = new T.Float32BufferAttribute(new Float32Array(p.count * 4), 4);
  const gloss = tone.clone();
  g.setAttribute('tone', tone);
  g.setAttribute('gloss', gloss);
  for (let i = 0; i < p.count; i++) {
    const x = base.getX(i), y = base.getY(i), z = base.getZ(i);
    const k = .032 / Math.pow(x ** 4 + y ** 4 + z ** 4, .25);
    const edge = 1 + .12 * x - .08 * y + .075 * Math.sin(9 * x + 5 * z);
    p.setXYZ(i, k * (1.12 * x + .13 * y), k * (.57 * y * edge + .23 * x * x - .12 * z), k * .90 * z * edge);
    tone.setXYZW(i, .59, .60, .62, 1);
    gloss.setXYZW(i, .28, .86, Math.max(0, y), 0);
  }
  g.computeVertexNormals();
  g.computeBoundingSphere();
  const chip = new T.Mesh(g, portion(0, .55, true));
  const ball = new T.Mesh(g.clone(), portion(0, .55, true));
  const q = ball.geometry.getAttribute('position'), shine = ball.geometry.getAttribute('gloss');
  let previous = 0;
  function melt(k: number) {
    if (previous === k) return;
    previous = k;
    for (let i = 0; i < q.count; i++) {
      q.setXYZ(i, p.getX(i) * (1 - k) + base.getX(i) * k * .032,
        p.getY(i) * (1 - k) + base.getY(i) * k * .032,
        p.getZ(i) * (1 - k) + base.getZ(i) * k * .032);
      shine.setXYZ(i, .28 - .1 * k, .86 + .10 * k, gloss.getZ(i) * (1 - k) + k);
    }
    q.needsUpdate = shine.needsUpdate = true;
    ball.geometry.computeVertexNormals();
  }
  return { chip, ball, melt };
}

/** Both pieces go through the very same shear. The faces still meet when
 * the sample is closed, and the determinant is one, so no volume is lost. */
export function softMetal({geometry,item}:Portion):void {
  const p = geometry.getAttribute('position'), gloss = geometry.getAttribute('gloss'), tone = geometry.getAttribute('tone');
  const lithium = item==='Li', shear = lithium ? .16 : -.15;
  for(let i=0;i<p.count;i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const u = x + shear*(y-.10) + .056*z;
    p.setXYZ(i, u, y, z + .083*u - .08*y);
    if(gloss.getZ(i)>.5)continue;
    // A thin film on the outside still reflects the room. Only the fresh
    // knife face gets the low roughness carried by the third channel.
    const v = (lithium?.47:.55) + .07*(tone.getX(i)-.45);
    tone.setXYZ(i,v*.98,v,v*1.04);
    gloss.setXY(i,.29+.07*Math.sin(x*73+z*32),.79);
  }
  geometry.deleteAttribute('normal');
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
}

/** Connected components of a single draw, in the order in things.bin. */
function pieces(geometry: T.BufferGeometry) {
  const p = geometry.getAttribute('position');
  const triangles=geometry.index;
  const parts=new Map<number,number[]>();
  if(!triangles)return parts.values();
  const group=Int32Array.from({length:p.count},(_,i)=>i);
  const root=(i:number)=>{while(group[i]!==i){group[i]=group[group[i]];i=group[i]}return i};
  for(let i=0;i<triangles.count;i+=3){
    const a=root(triangles.getX(i));
    group[root(triangles.getX(i+1))]=a;
    group[root(triangles.getX(i+2))]=a;
  }
  for(let i=0;i<p.count;i++) {
    const k=root(i);
    if(!parts.has(k))parts.set(k,[]);
    parts.get(k)!.push(i);
  }
  return parts.values();
}

/** Cubic fluorite grows in interlocking groups. Tilt the chief crystal,
 * sit the five large crystals on the cloth and grow the smaller ones
 * through its facets. Rigid rotations keep the volume of each one. */
export function spar({geometry}: Portion): void {
  const p = geometry.getAttribute('position'), gloss = geometry.getAttribute('gloss');
  const tone = geometry.getAttribute('tone');
  const q = new T.Vector3(), mid = new T.Vector3(), core = new T.Vector3();
  const tilt = new T.Quaternion().setFromEuler(new T.Euler(.22, .08, -.21, 'YXZ'));
  // Centres in units of the parent half-edge, before tilting the cluster.
  const seeds = [
    [.74, .69, .98], [-.73, 1, -.34], [.55, .97, .48], [-.18, -.30, .98],
    [-.99, .15, .74], [.97, .19, .59], [-.55, .94, -.59], [.93, .58, .94],
    [.99, .04, -.39], [-.96, .66, .01], [-.81, .99, .51], [.27, .98, .66],
    [-.94, -.55, .85], [.34, -.06, 1], [-.67, .09, .97], [.22, .26, .98],
  ];
  let k = 0, half = 0;
  const box = new T.Box3();
  for (const ids of pieces(geometry)) {
    box.makeEmpty();
    for (const i of ids) box.expandByPoint(q.fromBufferAttribute(p,i));
    box.getCenter(mid);
    let radius = 0, bottom = Infinity;
    for (const i of ids) {
      q.fromBufferAttribute(p,i).sub(mid);
      radius = Math.max(radius, q.length());
      if (k === 0) q.applyQuaternion(tilt);
      bottom = Math.min(bottom, q.y);
      p.setXYZ(i,q.x,q.y,q.z);
    }
    mid.y = -bottom;
    if (k === 0) { core.copy(mid); half = radius / Math.sqrt(3); }
    const seed = seeds[k - 5];
    if (seed) mid.fromArray(seed).multiplyScalar(half).applyAxisAngle(q.set(0,1,0),Math.PI/10)
      .applyQuaternion(tilt).add(core);
    for (const i of ids) {
      q.fromBufferAttribute(p,i);
      // The third channel stores the distance from the crystal centre.
      gloss.setZ(i,q.length()/radius);
      q.add(mid);
      // The stored occlusion belongs to the former (often buried) positions.
      // Light the newly exposed facets, shading the base against the cloth.
      tone.setW(i,.65 + .16 * Math.min(1,q.y/.12) + .19 * tone.getW(i));
      p.setXYZ(i,q.x,q.y,q.z);
    }
    k++;
  }
  geometry.deleteAttribute('normal');
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
}

/** Debray obtained grains and a few thin plates. Keep all seventeen
 * separate pieces of the original sample. The grains have been pressed
 * to different degrees and turned, each around its own centre. */
export function grains({geometry}:Portion):void {
  const p = geometry.getAttribute('position'), tone = geometry.getAttribute('tone'), gloss = geometry.getAttribute('gloss');
  let part=0;
  for(const ids of pieces(geometry)) {
    const angle=part++*2.39996, c=Math.cos(angle), s=Math.sin(angle);
    let l=Infinity,r=-Infinity,b=Infinity,h=-Infinity,f=Infinity,d=-Infinity;
    for(const i of ids){
      l=Math.min(l,p.getX(i));r=Math.max(r,p.getX(i));
      b=Math.min(b,p.getY(i));h=Math.max(h,p.getY(i));
      f=Math.min(f,p.getZ(i));d=Math.max(d,p.getZ(i));
    }
    const x=(l+r)/2,z=(f+d)/2, plate=h-b<.5*Math.max(d-f,r-l);
    const thick=plate?1:.67+.13*c;
    const spread=plate?1:1.27+.14*s;
    // A shear and two reciprocal stretches keep each fragment's volume.
    const level=plate?b*.67:b>.06?b*.8:0;
    for(const i of ids){
      const X=p.getX(i)-x,Z=p.getZ(i)-z,Y=p.getY(i)-b;
      const a=(X*c-Z*s)*spread+Y*s*.49, q=(X*s+Z*c)/(thick*spread)-Y*c*.31;
      p.setXYZ(i,x+c*a+s*q,level+Y*thick,z-s*a+c*q);
      const v=.71+.15*(tone.getX(i)-.55);
      tone.setXYZ(i,v*.95,v,v*1.045);
      gloss.setXY(i,plate?.24:.42+.04*c,plate?.90:.68);
    }
  }
  geometry.deleteAttribute('normal');
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
}
