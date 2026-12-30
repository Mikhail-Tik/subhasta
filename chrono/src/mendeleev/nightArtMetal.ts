import type { Portion } from './load';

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
    const v = (lithium?.44:.54) + .07*(tone.getX(i)-.45);
    tone.setXYZ(i,v*.98,v,v*1.04);
    gloss.setXY(i,.38+.07*Math.sin(x*73+z*32),.71);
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
  const triangles=geometry.index;
  if(!triangles)return;
  const group=Int32Array.from({length:p.count},(_,i)=>i);
  const root=(i:number)=>{while(group[i]!==i){group[i]=group[group[i]];i=group[i]}return i};
  for(let i=0;i<triangles.count;i+=3){
    const a=root(triangles.getX(i));
    group[root(triangles.getX(i+1))]=a;
    group[root(triangles.getX(i+2))]=a;
  }
  const parts=new Map<number,number[]>();
  for(let i=0;i<p.count;i++) {
    const k=root(i);
    if(!parts.has(k))parts.set(k,[]);
    parts.get(k)!.push(i);
  }
  let part=0;
  for(const ids of parts.values()) {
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
