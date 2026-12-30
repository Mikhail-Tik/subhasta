import * as T from 'three';
import { bench, group, tex, painting, brass, amber, ebony, walnut } from './joinery';
import { surface } from './plate';
import { clamp,ease } from './route';
import { relief,catchment } from './questions';

export function divide(parent:T.Object3D){
 const casework=group(parent,0,-.405,.389), b=bench(casework);
 b.box(0,-.003,0,1.22,.068,.472,walnut);
 b.box(0,-.023,0,1.236,.004,.485,brass);
 b.box(0,.029,0,1.2,.008,.461,ebony);
 for(const s of [-1,1]){
   b.box(s*.569,.034,0,.056,.01,.415,0x437675);
   b.box(s*.598,.038,0,.009,.018,.469,brass);
   const c=surface(460,110);c.fillStyle='#ede1bc';c.fillRect(0,0,460,110);c.strokeStyle='#674734';
   c.strokeRect(7,7,446,96);c.fillStyle='#43311f';c.font='bold 69px serif';c.textAlign='center';
   c.fillText(s===1?'Цна':'Тверца',230,78);
   painting(casework,tex(c),.207,.052,.459*s,0,.239);
 }
 b.finish(.16);
 const earth=new T.PlaneGeometry(1,1,164,46);
 const pos=earth.getAttribute('position'),uv=earth.getAttribute('uv');
 const colours=new T.BufferAttribute(new Float32Array(pos.count*3),3);
 earth.setAttribute('color',colours);
 const soil=new T.Mesh(earth,new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true,shininess:4,specular:0x171309}));
 casework.add(soil);
 const front=new T.PlaneGeometry(1,1,164,34),face=front.getAttribute('position'),st=front.getAttribute('uv');
 const crust=new T.BufferAttribute(new Float32Array(face.count*3),3);front.setAttribute('color',crust);
 const section=new T.Mesh(front,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}));
 casework.add(section);
 let ridge=0,rain=-1;
 const flag=group(casework),edge=bench(flag);
 edge.rod([0,0,-.213],[0,0,.216],.003,0xffd576);
 for(const z of [-.22,.22]){
   edge.rod([0,-.02,z],[0,.036,z],.0023,brass);
   edge.egg(0,.043,z,.012,.012,.012,amber);
 }
 edge.finish(.29);
 const sample=(x:number,z:number)=>{
    const t=relief(x,ridge);
    const d=z-.038*Math.sin(x*8);
    const fold=Math.abs(Math.sin(13*x+34*z)*Math.cos(35*z-9*x));
    return .036+t*.222+(.025+.054*fold)*ease(Math.abs(d)*8)*Math.pow(Math.sin(Math.PI*t),2);
 };
 function set(value:number){
   ridge=clamp(value,-.61,.61);rain=-1;
   flag.position.set(ridge*.535,.269,0);
   for(let j=0;j<pos.count;j++){
     const x=uv.getX(j)*2-1,z=(.5-uv.getY(j))*.416,h=sample(x,z);
     pos.setXYZ(j,x*.535,h,z);
     const col=new T.Color(Math.abs(z-.038*Math.sin(8*x))<.012?0x557c70:h>.241?0xb3a172:h>.163?0x909345:h>.062?0x758344:0xc3a65f);
     col.multiplyScalar(.91+.086*Math.sin(j*13.59));col.toArray(colours.array,j*3);
   }
   for(let j=0;j<face.count;j++){
      const x=st.getX(j)*2-1,y=st.getY(j),h=sample(x,.208);
      face.setXYZ(j,x*.535,.03+y*(h-.03),.208);
      new T.Color([0x63432c,0x866245,0xba8a53,0xcfa768,0x876a40,0x8f572f,0xd8b57a][Math.floor((y*.66+h*2+.12*Math.sin(x*9))*9)%7]).toArray(crust.array,j*3);
   }
   earth.computeVertexNormals();earth.computeBoundingSphere();front.computeBoundingSphere();
   for(const a of [pos,face,colours,crust])a.needsUpdate=true;
 }
 set(0);
 const glass=new T.MeshPhongMaterial({color:0x3ea2be,specular:0xffedbd,shininess:20,emissive:0x0f4759});
 const drops=[-1,1].map(side=>{
   const point=new T.Mesh(new T.SphereGeometry(.016,24,14),glass);casework.add(point);
   const beads=new T.InstancedMesh(new T.SphereGeometry(.005,8,6),glass,56);
   casework.add(beads);beads.frustumCulled=false;
   return {x:side*.15,point,beads};
 });
 const tr=new T.Matrix4();
 function move(t:number){
   for(const {x,point,beads} of drops){
     const target=catchment(x,ridge),end=target==='Тверца'?-1:target==='Цна'?1:x;
     const u=rain<0?0:t-rain;
     const k=ease((u-.51)/2.04),at=x+(end-x)*k,z=.038*Math.sin(8*at),y=sample(at,z);
     point.position.set(at*.535,y+.012+.154*(1-ease(u/.51)),z);
     point.scale.y=1.58-.63*ease(u/.51);
     beads.count=Math.floor(k*56);
     for(let i=0;i<beads.count;i++){
       const a=x+(end-x)*(i/56),v=.038*Math.sin(8*a);
       beads.setMatrixAt(i,tr.makeTranslation(a*.535,sample(a,v)+.006,v));
     }
     beads.instanceMatrix.needsUpdate=true;
   }
 }
 return {casework,set,flag,drops,move,
   release:(t:number)=>{rain=t;},
   message:()=>rain<0?'Передвиньте гребень. Куда уйдут капли?':drops.map(d=>catchment(d.x,ridge)).join('   ·   '),
   crest:()=>ridge};
}
