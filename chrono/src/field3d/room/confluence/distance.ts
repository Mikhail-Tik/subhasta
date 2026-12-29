import * as THREE from 'three';

/** Coalesce projected details before a distant pass. Each triangle refers
 * back to a vertex of the actual article, with its normal, skin, dye and rig.
 * A reflection has a coarser footprint than its source, even close up. */
function clustered(g:THREE.BufferGeometry, pitch:number, layered:boolean){
  const p=g.getAttribute('position'),src=g.index!.array,n=p.count, k=1/pitch;
  const grid=new Map<number,number>(), ids=new Uint32Array(n), figs=g.getAttribute('aFig');
  const thread=g.getAttribute('thread');
  for(let i=0;i<n;i++){
    const x=Math.round(p.getX(i)*k),y=Math.round(p.getY(i)*k),z=Math.round(p.getZ(i)*k);
    const part=figs?figs.getX(i):layered&&thread?thread.getX(i):0;
    const cell=x+32768*(y+4096*(z+32768*part));
    const earlier=grid.get(cell);
    if(earlier===undefined){grid.set(cell,i);ids[i]=i;}else ids[i]=earlier;
  }
  // At most one distant triangle per source triangle. Avoid growing a
  // boxed JS array while the two large groups of people are being built.
  const out=src instanceof Uint16Array?new Uint16Array(src.length):new Uint32Array(src.length);
  let used=0;
  for(let i=0;i<src.length;i+=3){
    const a=ids[src[i]!]!,b=ids[src[i+1]!]!,c=ids[src[i+2]!]!;
    if(a!==b && b!==c && a!==c){out[used++]=a;out[used++]=b;out[used++]=c;}
  }
  return out.subarray(0,used);
}

function terrain(){
  const ix:number[]=[];
  for(let j=0;j<352;j+=4)for(let i=0;i<153;i+=3){
    const a=i+j*154,b=a+3;
    ix.push(a,a+616,b,b,a+616,b+616);
  }
  return ix;
}

export function economy(mesh:THREE.Mesh,spacing:number,far:(p:THREE.Vector3)=>boolean){
  const geometry=mesh.geometry;
  if(!geometry.index || geometry.groups.length || geometry.userData.lod)return;
  const full=geometry.index.array;
  const simple=spacing===0?terrain():clustered(geometry,spacing,true);
  // The draw callback needs only the two counts. Keeping either source
  // array alive alongside the combined GPU index would retain a duplicate.
  const nearCount=full.length,farCount=simple.length;
  if(!farCount || farCount>nearCount*.95)return;
  const Type=full instanceof Uint16Array?Uint16Array:Uint32Array;
  const all=new Type(nearCount+farCount);
  all.set(full);all.set(simple,nearCount);
  geometry.setIndex(new THREE.BufferAttribute(all,1));
  geometry.setDrawRange(0,nearCount);
  geometry.userData.lod=[nearCount/3,farCount/3];
  const draw=mesh.onBeforeRender;
  mesh.onBeforeRender=function(renderer,scene,camera,g,material,group){
    draw.call(this,renderer,scene,camera,g,material,group);
    const cheap=!!renderer.getRenderTarget()||far(camera.position);
    g.setDrawRange(cheap?nearCount:0,cheap?farCount:nearCount);
  };
}

export function recession(group:THREE.Group,descending:()=>boolean){
  group.traverse(o=>{
    if(!(o instanceof THREE.Mesh))return;
    switch(o.name){
      case 'Отроги и овраги': economy(o,0,p=>p.x> -128);break;
      case 'Молодняк на опушке': economy(o,.19,p=>p.x> -47);break;
      case 'Стволы и развилки': economy(o,.036,p=>descending()||p.y>36);break;
      case 'Жилые дворы, вал и верхний город':economy(o,.39,p=>p.x> -36);break;
      case 'Группы идущих к берегу':economy(o,.061,p=>p.x>4.8||p.x< -68||p.y>15);break;
      case 'Урез, следы, поклажа, лодки и снасти':economy(o,.067,p=>descending()||p.x< -55||p.y>18);break;
      case 'Земля и следы на спуске':economy(o,.14,p=>p.x> -24);break;
      case 'Дворы у дороги, поленницы, посуда и козы':economy(o,.21,p=>p.x< -241);break;
      case 'Солома, тёс и дёрн под коньком':economy(o,.13,p=>p.x< -241);break;
    }
  });
}
