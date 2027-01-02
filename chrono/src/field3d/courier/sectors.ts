import * as T from 'three';

// One draw per material. Keep the full set of triangles resident and
// compact only its indices, only when a cell crosses the viewing pyramid.
// Cell bounds include *all* vertices, not just the centroid used for sorting.
type Bounds = (box:T.Box3, vertices:Uint32Array|Uint16Array)=>()=>T.Box3;
export function sectors(g:T.BufferGeometry, span:number, wind=0, bounds?:Bounds) {
  const p=g.getAttribute('position'), source=g.index, n=source?.count??p.count;
  const cells=new Map<number,{box:T.Box3, start:number, end:number, seen:boolean}>();
  const a=new T.Vector3(), b=a.clone(), c=a.clone();
  const keys=new Int32Array(n/3);
  for(let i=0;i<n;i+=3){
    a.fromBufferAttribute(p,source?.getX(i)??i);
    b.fromBufferAttribute(p,source?.getX(i+1)??i+1);
    c.fromBufferAttribute(p,source?.getX(i+2)??i+2);
    const key=Math.floor((a.x+b.x+c.x)/(span*3))
      +2048*Math.floor((a.z+b.z+c.z)/(span*3))
      +4194304*Math.floor((a.y+b.y+c.y)/(span*3));
    keys[i/3]=key;
    let cell=cells.get(key);
    if(!cell){
      cell={box:new T.Box3(),start:0,end:0,seen:false};
      cells.set(key,cell);
    }
    cell.box.expandByPoint(a).expandByPoint(b).expandByPoint(c);
    cell.end+=3;
  }
  const list=[...cells.values()];
  let k=0;
  for(const cell of list){
    const count=cell.end;
    cell.start=cell.end=k;
    cell.box.expandByScalar(wind+.002);
    k+=count;
  }
  const Index=p.count<65535?Uint16Array:Uint32Array;
  const indices=new Index(n);
  for(let i=0;i<n;i+=3){
    const cell=cells.get(keys[i/3])!;
    for(let j=i;j<i+3;j++) indices[cell.end++]=source?.getX(j)??j;
  }
  const active=new T.BufferAttribute(indices.slice(),1).setUsage(T.DynamicDrawUsage);
  g.setIndex(active);
  const slices=list.map(cell=>indices.subarray(cell.start,cell.end));
  const frames=list.map(({box},i)=>bounds?bounds(box,slices[i]):()=>box);
  let dirty=true;
  return (view:T.Frustum)=>{
    for(let i=0;i<list.length;i++){
      const cell=list[i];
      const show=view.intersectsBox(frames[i]());
      if(show!==cell.seen){dirty=true;cell.seen=show}
    }
    if(dirty){
      let written=0;
      for(let i=0;i<list.length;i++)if(list[i].seen){
        active.array.set(slices[i],written);
        written+=slices[i].length;
      }
      active.clearUpdateRanges();
      if(written){active.addUpdateRange(0,written);active.needsUpdate=true}
      g.setDrawRange(0,written);
      dirty=false;
    }
    return g.drawRange.count>0;
  };
}

// The rider never sees his own back through the saddle. Test actual deformed
// bounds, including the blend between adjacent bones. A weighted vertex
// stays inside the union box of its individual bone transforms.
export function saddleView(mesh:T.Mesh,neck?:T.Matrix4){
  const skin=mesh instanceof T.SkinnedMesh?mesh:null;
  const g=mesh.geometry;
  const joints=g.getAttribute('skinIndex'), weights=g.getAttribute('skinWeight');
  const matrices=skin?.skeleton.bones.map(()=>new T.Matrix4())??[];
  const box=new T.Box3(), part=new T.Box3(), matrix=new T.Matrix4(), frustum=new T.Frustum();
  const select=sectors(g,.165,.008,(rest,indices)=>{
    if(!skin){
      // Ears flick and tail lashes before the neck pivots.
      if(rest.max.z>.74)rest.expandByScalar(.22);
      if(rest.max.y>1.81)rest.expandByScalar(.22);
      else rest.expandByScalar(.035);
    }
    const used=new Set<number>();
    if(skin)for(let i=0;i<indices.length;i++){
      const v=indices[i];
      for(let j=0;j<4;j++)if(weights.getComponent(v,j)>0)used.add(joints.getComponent(v,j));
    }
    const transforms=[...used].map(i=>matrices[i]);
    return ()=>{
      if(skin){
        box.makeEmpty();
        for(let i=0;i<transforms.length;i++)box.union(part.copy(rest).applyMatrix4(transforms[i]));
      } else box.copy(rest);
      if(neck){
        if(box.min.z<-.49&&box.max.y>.99)box.union(part.copy(box).applyMatrix4(neck));
        box.expandByScalar(.009);
      }
      return box;
    };
  });
  mesh.onBeforeRender=(_renderer,_scene,camera)=>{
    if(skin){
      const rig=skin.skeleton;
      for(let i=0;i<matrices.length;i++)matrices[i]
        .multiplyMatrices(skin.bindMatrixInverse,rig.bones[i].matrixWorld)
        .multiply(rig.boneInverses[i]).multiply(skin.bindMatrix);
    }
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(mesh.matrixWorld));
    select(frustum);
  };
}
