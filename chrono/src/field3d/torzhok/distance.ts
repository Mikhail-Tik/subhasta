import * as T from 'three';

// Reduce only the index list of distant skinned figures. Representatives
// are original vertices, with their exact paint, bone weights and UVs.
// Append the second list to the same buffer before its first upload.
function coarse(g:T.BufferGeometry,cell:number) {
  const index=g.index!,a=g.attributes.position;
  const first=g.drawRange.start,n=Math.min(index.count-first,g.drawRange.count);
  const rep=new Map<number,number>(),into=new Uint32Array(a.count);
  const surface=g.attributes.kind??g.attributes.aStuff??g.attributes.panel;
  for(let i=0;i<a.count;i++){
    const k=Math.round(a.getX(i)*cell)+1024*Math.round(a.getY(i)*cell)+1048576*Math.round(a.getZ(i)*cell)
      +1073741824*(surface?Math.round(surface.getX(i)):0);
    const j=rep.get(k);
    if(j===undefined)rep.set(k,i);
    into[i]=j??i;
  }
  const data=index.array,joined=new Uint32Array(index.count+n);
  joined.set(data);
  let end=index.count;
  for(let i=first;i<first+n;i+=3){
    const x=into[data[i]],y=into[data[i+1]],z=into[data[i+2]];
    if(x===y||y===z||x===z)continue;
    joined[end++]=x;joined[end++]=y;joined[end++]=z;
  }
  if(end-index.count>.78*n)return null;
  g.setIndex(new T.BufferAttribute(joined.slice(0,end),1));
  g.setDrawRange(first,n);
  return (far:boolean)=>g.setDrawRange(far?index.count:first,far?end-index.count:n);
}

export function distance(root:T.Group) {
  const seen=new Set<T.BufferGeometry>();
  const list:{model:T.Object3D;apply:(far:boolean)=>void;limit:number}[]=[];
  const point=new T.Vector3();
  root.traverse(o=>{
    if(!(o instanceof T.Mesh)||o.geometry.index===null)return;
    const g=o.geometry as T.BufferGeometry;
    if(g.index!.count<45000||seen.has(g)||g.groups.length)return;
    const horse=o.name==='Barrel'||o.material instanceof T.ShaderMaterial&&o.material.uniforms.neck;
    if(!horse&&!(o instanceof T.SkinnedMesh)&&!o.name.startsWith('P-17'))return;
    seen.add(g);
    const fn=coarse(g,horse?63:108);
    if(fn)list.push({model:o,apply:fn,limit:horse?9.56:8.1});
  });
  return (eye:T.Vector3)=>{
    for(const {model,apply,limit} of list){
      model.getWorldPosition(point);
      apply(eye.distanceToSquared(point)>limit*limit);
    }
  };
}
