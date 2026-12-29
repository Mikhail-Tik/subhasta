import * as THREE from 'three';
import type { Figure, RoomScene } from '../../../types/sandbox';
import { atDetail, surface } from '../figure';
import { rng, smooth } from '../wind';
import { Batch, colour, solid, tau, type Point } from './batch';
import { yards, workshop } from './yards';
import {shoulders} from './loam';
import {loam} from './soils';
import { bathers, baby } from './bathers';
import { at, footing, meetings, pathAt, type Walk } from './walk';

const {cos,sin}=Math;

// Keep the original stack and its stakes. Loose hay hangs down its flanks
// close to the walker's eye. In the common view it is 200 m away.
function straw(b:Batch,data:RoomScene){
  const r=rng(8969);
  for(const scatter of data.clutter??[]){
    if(scatter.kind!=='haystack')continue;
    for(const [x,z,,y] of scatter.at){
      b.place(x,y??0,z,0,scatter.scale??1);
      const radius=(h:number)=>h<.6?1.6+.25*h:h<1.8?1.75-(h-.6)*.108:
        h<3?1.62-(h-1.8)*.392:h<3.8?1.15-(h-3)*.8125:.5-(h-3.8)*1.66;
      b.add(surface(76,35,(u,v)=>{
        const a=tau*u,h=4.1*v;
        const w=radius(h)+(.019+.035*r()+.038*sin(19*a+h*.81))*(1-v**5);
        return [cos(a)*w,h,sin(a)*w];
      },(u,v)=>.45+.35*r()+.12*sin(266*u+v*7)+.19*v),0xbd975f);
      for(let j=0;j<1700;j++){
        const a=tau*r(),h=.08+r()*3.95,drop=.26+.55*r(),spin=.089*(r()-.5),w=.003+.012*r();
        b.add(surface(1,3,(u,v)=>{
          const l=a+spin*v+u*w,t=h-v*drop,span=radius(t)+.031+.052*v+.038*sin(19*l+t*.81);
          return [cos(l)*span,t,sin(l)*span];
        },(_,v)=>.58+.4*v,{open:true}),colour(0xd2ae70,.43+.88*r()));
      }
    }
  }
  b.place(0,0,0);
}

/** A strip of worn earth, including the little path through the trees. Edges
 * sink below the terrain. Seeded grass lies along the shoulders of the trail. */
function trail(group:THREE.Group,data:RoomScene){
  const b=new Batch(true), r=rng(4908);
  for(const route of ['road','birches'] as const){
    const fork=route==='birches', lo=fork?50:0, hi=fork?88:143;
    const steps=(hi-lo)*5;
    b.add(surface(6,steps,(u,v)=>{
      const t=lo+v*(hi-lo),side=(u-.5)*(fork?2.1:4.63)*(.96+.095*sin(t)+.15*r())+.139*cos(t*1.38);
      const q=at(t,route,side);
      return [q.x,q.y+.026+.019*smooth(58,64,t)-.108*(2*u-1)**8,q.z];
    },(u,v)=>.62+.36*r()+.14*sin(u*15+v*5),{open:true}),fork?0x9b7e5a:0xaa875f);
    // Repeated wheels leave two shallow dark furrows. Exposed roots fade into the soil.
    for(const sign of [-1,1]){
      b.add(surface(3,steps,(u,v)=>{
        const s=lo+v*(hi-lo),d=sign*(fork?.247:.769)+.125*sin(.84*s)+.17*(u-.5)*(1+.31*cos(s+u));
        const p=at(s,route,d);
        return [p.x,p.y+.031+.018*smooth(58,64,s)+.011*sin(6*s+u),p.z];
      },(u,v)=>.63+.23*r()+.39*(2*u-1)**2+.16*cos(v*150),{open:true}),fork?0x8b7359:0x96734e);
    }
    for(let j=0;j<(fork?16:63);j++){
      const s=lo+r()*(hi-lo),sign=r()>.5?1:-1;
      let prev:Point|undefined;
      for(let l=0;l<7;l++){
        const side=(fork?1.47:2.89)-.325*l;
        const p=at(s+l*.094+.071*r(),route,side*sign);
        const pt:Point=[p.x,p.y+.038*r()-.009,p.z];
        if(prev)b.rod(prev,pt,.081-.01*l,.07-.01*l,colour(0x6d4b33,.74+.41*r()),5);
        prev=pt;
      }
    }
    for(let j=0;j<steps*2;j++){
      const s=lo+(hi-lo)*r(),side=(r()-.5)*4.1,q=at(s,route,side);
      const size=.013+r()*.071;
      b.oval([q.x,q.y,q.z],[1.26*size,size*.37,size],colour(r()<.67?0x866c56:0xad916b,.72+.45*r()),0,0,3);
      if(j%2)continue;
      const edge=at(s,route,(r()<.5?1:-1)*((fork?.79:1.47)+1.7*r()));
      const tuft=.35+r()*.44+.49*sin(s*.83)**2;
      for(let k=0;k<10;k++){
        const a=tau*r(), w=.014+.031*r(), h=(.095+.36*r())*tuft;
        b.add(surface(1,2,(u,v)=>{
          const bend=(.09+h*.38)*v*v, dx=(u-.5)*w*(1-v);
          return [edge.x+cos(a)*bend+sin(a)*dx,edge.y-.046+v*h,edge.z+sin(a)*bend-cos(a)*dx];
        },(_,v)=>.37+.67*v,{open:true}),colour(0x788143,.47+.68*r()));
      }
    }
  }
  // A continuous strip of churned earth runs from the turf down across
  // the old sand/grass join. Both outer edges sink below their neighbours.
  const fan=new THREE.PlaneGeometry(31,47,62,88).rotateX(-Math.PI/2).translate(-19.45,0,14);
  const plane=fan.getAttribute('position'),tints=[];
  const clay=(x:number,z:number)=>sin(x*1.18+sin(z*2))+.71*sin(z*1.71-x)+.33*sin(4*x+5*z);
  for(let i=0;i<plane.count;i++){
    const x=plane.getX(i),z=plane.getZ(i),churn=clay(x,z);
    const toSand=smooth(-24,-9,x+churn*1.7), track=smooth(3.56,.42,Math.abs(z-9+x*.36)+.44*churn);
    const hem=Math.min(x+35,-3.95-x,z+9.5,37.5-z);
    const overlap=smooth(6.2,1.8,Math.abs(x+14.5));
    const ruts=Math.cos(3.7*(z-9+.36*x)+.43*churn);
    plane.setY(i,.056+.005*churn+.007*track*ruts+.016*overlap-.118*smooth(2.9,.3,hem+.44*churn));
    const shade=colour(0x61532b).lerp(colour(0xb9996f),toSand).lerp(colour(0x90714f),track*.91)
      .multiplyScalar(.89+.142*churn);
    tints.push(shade.r,shade.g,shade.b);
  }
  fan.setAttribute('color',new THREE.Float32BufferAttribute(tints,3));fan.computeVertexNormals();
  b.add(fan,0xffffff);
  const leaves:number[]=[],uv:number[]=[],tint:number[]=[],ix:number[]=[];
  // The quieter track passes under birch boughs. Patches of exposed bark
  // and uneven clusters break the straight edge where the paths separate.
  for(let i=0;i<23;i++){
    const t=52+31*r(), off=(i%2?1:-1)*(1.9+2.8*r());
    const root=at(t,'birches',off);
    b.place(root.x,root.y-.22,root.z,6.28*r());
    const h=4+r()*6.8, bend=.17+r()*.49;
    b.rod([0,0,0],[bend,h,0],.102,.018,0xaa9c82,6);
    for(let j=0;j<17;j++){
      const y=r()*.72, w=.102-.084*y;
      b.rod([bend*y,h*y,0],[bend*y,h*y+.019+r()*.055,0],w+.002,w,0x564538,5);
    }
    for(let j=0;j<9;j++){
      const a=2.4*j,t=.4+.56*r(), span=1.82*(1.3-t);
      const tip:Point=[bend*t+cos(a)*span,t*h,sin(a)*span];
      b.rod([bend*(t-.12),(t-.12)*h,0],tip,.034,.007,0x564534,4);
      for(let n=0;n<7;n++){
        const x=tip[0]+(r()-.5), y=tip[1]+r()-.4,z=tip[2]+(r()-.5);
        const angle=tau*r(),w=.36+.52*r(),base=leaves.length/3;
        for(const v of [0,1])for(const u of [-1,1]){
          const p=new THREE.Vector3(x+w*u*sin(angle),y+w*1.52*v-.47,z+w*u*cos(angle)).applyMatrix4(b.frame);
          const tone=colour(0x677f43,.52+v*.62+r()*.31);
          leaves.push(p.x,p.y,p.z);uv.push(.5+.5*u,v);tint.push(tone.r,tone.g,tone.b);
        }
        ix.push(base,base+1,base+2,base+1,base+2,base+3);
      }
    }
  }
  const twig=at(64.42,'birches',.22);
  const sapling=new Batch(true);
  b.place(0,0,0);
  const origin=at(64.48,'birches',1.94);
  const fork=origin.clone().add(new THREE.Vector3(0,1.49,0));
  const tip=twig.add(new THREE.Vector3(-.12,1.599,.042));
  b.rod([origin.x,origin.y-.21,origin.z],fork.toArray(),.049,.033,0x4b3422);
  b.rod(fork.toArray(),[origin.x+.26,fork.y+1.44,origin.z+.28],.033,.005,0x513e26);
  sapling.rod([0,0,0],tip.clone().sub(fork).toArray(),.018,.003,0x594728);
  // Each leaf has a stalk, a folded blade and a tapering tip. All move with
  // their parent bough as the hand brushes past it.
  for(let j=0;j<56;j++){
    const v=.31+.69*r(), c=colour(0x879348,.53+.78*r());
    const start=tip.clone().sub(fork).multiplyScalar(v);
    const stem=start.clone().add(new THREE.Vector3(.054*sin(j*2.404),.044*cos(j*13),-.015));
    sapling.rod(start.toArray(),stem.toArray(),.00145,.00089,0x6e6239,3);
    const a=2.38*j,len=.052+.035*cos(j)**2;
    sapling.add(surface(4,4,(u,q)=>{
      const arch=sin(Math.PI*q**.84),dx=(u-.5)*arch*len*.69;
      return [stem.x+sin(a)*dx+.04*q*cos(a),stem.y-len*q+.014*arch*(1-Math.abs(2*u-1)),stem.z+cos(a)*dx-.028*q];
    },(u,q)=>.68+.32*q+.27*(u===.5?1:u),{open:true}),c);
  }
  const crowns=group.parent?.getObjectByName('Листва на ветвях');
  const wood=new THREE.Group();group.add(wood);
  const shoot=solid(wood,sapling.geometry(),'Ветка над тропой');
  shoot.position.copy(fork);
  wood.userData.shoot=shoot;
  shoulders(wood);
  if(crowns instanceof THREE.Mesh){
    const leavesMesh=new THREE.BufferGeometry();
    leavesMesh.setAttribute('position',new THREE.Float32BufferAttribute(leaves,3));
    leavesMesh.setAttribute('color',new THREE.Float32BufferAttribute(tint,3));
    leavesMesh.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    leavesMesh.setIndex(ix);
    wood.add(new THREE.Mesh(leavesMesh,crowns.material));
  }
  // A weathered rail marks the exposed bends without blocking a side path.
  for(const [a,z,side] of [[1,6,1],[14,20,-1],[28,34,1],[45,48,1],[60,64,1]] as const){
    let prev:Point|undefined;
    for(let i=0;i<=9;i++){
      const p=at(a+(z-a)*i/9,'road',side*(2.51+.23*r()));
      const top:Point=[p.x+.08*r(),p.y+.83+.17*r(),p.z+.084*r()];
      b.rod([p.x,p.y-.26,p.z],top,.063,.04,0x5e422b);
      if(prev)b.rod(prev,top,.055,.044,0x8b6341);
      prev=top;
    }
  }
  straw(b,data);
  const mesh=solid(wood,b.geometry(),'Земля и следы на спуске',true);
  mesh.material.onBeforeCompile=s=>{
    s.vertexShader='varying vec4 dirt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ndirt=vec4(position,abs(normal.y));');
    s.fragmentShader=loam+'varying vec4 dirt;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 p=dirt.xz;
      if(p.x>-45. && p.x< -4. && dirt.y<.115){
        float t=smoothstep(-44.,-24.,p.x);
        float dry=smoothstep(-29.,-7.,p.x+3.*earthNoise(p*.61));
        vec3 clay=mix(vec3(.235,.139,.067),vec3(.45,.296,.173),dry);
        diffuseColor.rgb=mix(diffuseColor.rgb,clay*(.71+.49*earthNoise(p*1.17)),t*.65);
      }
      float grit=fract(732.2*sin(dot(floor(p*137.),vec2(.64,73.12))));
      float grain=fract(881.7*sin(dot(floor(p*12.),vec2(32.6,27.14))));
      diffuseColor.rgb*=.7+.29*grit+.15*grain;
      float bank=smoothstep(-53.,-21.,p.x)*(1.-smoothstep(.08,.23,dirt.y));
      vec3 soil=deposits(p,diffuseColor.rgb,(1.-smoothstep(14.,42.,length(vViewPosition)))*smoothstep(.41,.88,dirt.w),1.);
      diffuseColor.rgb=mix(soil,diffuseColor.rgb*(.81+.27*earthNoise(p*8.)+.14*grit),bank*.66);
    `);
  };
  return wood;
}

function encounter(group:THREE.Group, data:RoomScene, index:number,clock:THREE.IUniform<number>){
  const m=meetings[index]!, site=new THREE.Group(),family=m.id==='anxious';
  const p=at(m.at),fwd=pathAt(m.at+.4).sub(pathAt(m.at-.4)).normalize();
  const side=new THREE.Vector3(-fwd.z,0,fwd.x);
  const spot=p.clone().addScaledVector(fwd,1.49).addScaledVector(side,index%2?.66:-.72);
  spot.y=footing(spot.x,spot.z)+.045;
  site.position.copy(spot);
  site.rotation.y=Math.atan2(spot.x-p.x,spot.z-p.z);
  site.name=m.who;
  group.add(site);
  const palette=[0x685440,0x69382b,0x97734b,0xa79977][index]!;
  const figure:Figure={id:m.id,space:'shore',at:[0,0],turn:0,pose:family?'carry':'stand',
    years:[71,33,43,26][index],height:[1.63,1.8,1.69,1.59][index],palette:[palette,0x624230,0xcead65],
    dress:family?'rus-woman':'rus-man',...(family?{holds:'infant' as const}:{}),
    note:{text:m.who,evidence:'reconstruction',basis:'Собирательный образ',provenance:data.lede.provenance}};
  bathers([figure],site,clock,true);
  const b=new Batch();
  if(m.id==='guard'){
    b.add(surface(28,14,(u,v)=>{
      const a=tau*u, width=.09+.18*Math.sin(v*1.94);
      return [cos(a)*width,1.562-.327*v-.087*v*sin(a*3),sin(a)*(.74*width+.014)];
    },(u,v)=>.8+.146*sin(u*tau*7+v)),0x524231);
    b.oval([.077,1.419,-.155],[.033,.034,.012],0x9f7647);
    b.rod([-.277,0,-.135],[-.277,2.07,-.179],.018,.016,0x735234,9);
    b.rod([-.277,2.06,-.179],[-.277,2.272,-.183],.037,.001,0x64645d,5);
    b.add(new THREE.CylinderGeometry(.385,.38,.047,32).rotateX(Math.PI/2).translate(.227,.878,-.224),0x633226);
    b.add(new THREE.TorusGeometry(.38,.016,5,37).translate(.227,.878,-.224),0x805834);
    b.oval([.227,.878,-.25],[.115,.115,.076],0x474644);
    for(let j=0;j<12;j++) b.oval([.227+.336*cos(tau*j/12),.878+.336*sin(tau*j/12),-.253],[.011,.011,.007],0x9e8a68,0,0,5);
    for(let i=0;i<3;i++)b.oval([.31,.005,-.3-.22*i],[.054,.007,.119],0x513b27,.1,0,7);
  }else if(m.id==='memory'){
    b.rod([-.212,.012,-.19],[-.267,1.034,-.125],.022,.034,0x765437);
    b.rod([-.259,1,-.114],[-.201,1.054,-.188],.033,.02,0x755135);
    for(let j=0;j<7;j++) b.box(.2+.12*sin(j),.012,-.41-.032*j,.052,.012,.141,0xcda574,.06*j);
  }else if(m.id==='joy'){
    workshop(b);
    b.add(surface(24,16,(u,v)=>{
      const a=tau*u,w=.091+.093*sin(v**.8*3.56)+.061*smooth(.84,1,v);
      return [.44+w*cos(a),.375*v,-.18+w*sin(a)];
    },(_,v)=>.65+.3*sin(2.1*v)+.032*sin(v*77)),0xb87746);
    b.oval([.44,.35,-.18],[.09,.01,.09],0x362419);
  }else{
    b.oval([-.09,.037,-.471],[.075,.03,.142],0x673f28);
    b.oval([-.09,.063,-.439],[.044,.008,.05],0x2b211c);
  }
  solid(site,b.geometry(),'У поворота',true);
  let bundle:THREE.Mesh|undefined;
  if(family){
    const wrap=new Batch();
    const head=atDetail(1,()=>baby(wrap,356.71));
    bundle=solid(site,wrap.geometry(),'Ребёнок в пелёнках',true);
    // Close from above along the curve of the cheek. Only vertices within
    // the palpebral fissure and the fold just above it take part in a blink.
    const inverse=head.clone().invert(), local=new THREE.Vector3();
    const pos=bundle.geometry.getAttribute('position'), weights=new Float32Array(pos.count),fist=new Float32Array(pos.count);
    for(let i=0;i<pos.count;i++){
      local.fromBufferAttribute(pos,i).applyMatrix4(inverse);
      fist[i]=smooth(.052,.018,local.distanceTo(new THREE.Vector3(.077,-.044,-.077)));
      const u=(Math.abs(local.x)-.0112)/.02;
      if(u<0||u>1||local.z>-.055)continue;
      const w=sin(Math.PI*u)**.75,y=local.y+.0148-.0005*u+w*.0021;
      weights[i]=Math.max(0,Math.min(w*.0049,y))*smooth(.011,.0049,y)*.78;
    }
    bundle.geometry.setAttribute('fist',new THREE.BufferAttribute(fist,1));
    bundle.geometry.setAttribute('lid',new THREE.BufferAttribute(weights,1));
    const direction=new THREE.Vector3(0,-1,.26).transformDirection(head);
    (bundle.material as THREE.MeshLambertMaterial).onBeforeCompile=s=>{
      s.uniforms.stir=clock;
      s.uniforms.down={value:direction};
      s.vertexShader='attribute float lid,fist; uniform float stir; uniform vec3 down;\n'+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float sleep=1.-smoothstep(.018,.067,abs(fract(stir*.267)-.39));
        float move=fist*(.43+.57*sin(1.45*stir))*(.004+.003*sin(4.5*stir));
        transformed+=move*vec3(.73,-1.,.36);
        transformed+=lid*down*(.14+.13*sin(stir*2.5)+.79*sleep);
      `);
    };
    bundle.scale.setScalar(1.59/1.7);
  }
  const shade=new THREE.Mesh(new THREE.CircleGeometry(.38,22),new THREE.MeshBasicMaterial({
    color:0x21140d,transparent:true,opacity:.36,depthWrite:false,side:THREE.DoubleSide
  }));
  shade.rotation.x=-Math.PI/2;shade.position.y=.013;site.add(shade);
  return {
    spot,
    update(w:Walk) {
      site.visible=Math.abs(w.time-m.at)<19;
      if(bundle) {
        const h=w.gesture;
        const breath=Math.sin(w.elapsed*3.95+.38);
        bundle.position.set(.017*h,.15*h+.004*breath,-.619*h-.004*breath);
        bundle.rotation.y=.042*Math.sin(1.75*w.elapsed);
        bundle.rotation.z=.014*Math.sin(2.8*w.elapsed+.37);
        bundle.rotation.x=-.081*h;
      }
    }
  };
}

export function roadside(group:THREE.Group,data:RoomScene,clock:THREE.IUniform<number>){
  const track=trail(group,data);
  const sites=meetings.map((_,i)=>encounter(group,data,i,clock));
  return {track,sites,yard:yards(group,clock)};
}
