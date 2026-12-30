import * as T from 'three';
import {shield,plating} from '../gagarin-1961/coating';
import {rod,steel} from '../gagarin-1961/outdoors';
import {batch,box,cable,disc,group,part,ring,tau,type XYZ} from '../gagarin-1961/workshop';
import {room} from './cell';
import {ports} from './freedom';

const V=T.Vector3;
export const normal=new V(...ports[0]).normalize();

const axis=new V(0,1,0);
const alloy=steel(0xafbcc4,.58),edge=steel(0xc8c9c2,.55),shadow=steel(0x18232d,.25),graphite=steel(0x394859,.45),
  bronze=steel(0xb88952,.46),vermilion=steel(0xb35028,.34),blue=steel(0x437087,.43),porcelain=steel(0xe2e1d7,.21);
alloy.roughness=.32;edge.roughness=.23;
function band(parent:T.Object3D,y:number,r:number,d:number,m:T.Material){
  ring(parent,m,0,y,0,r,d).rotation.x=Math.PI/2;
}
function bottle(parent:T.Object3D,x:number,y:number,z:number,r:number,m:T.Material){
  part(parent,m,new T.SphereGeometry(r,24,16),x,y,z);
  ring(parent,alloy,x,y,z,r,.007).rotation.x=Math.PI/2;
  rod(parent,bronze,[x,y+r*.93,z],[x,y+r+.04,z],r*.22,12);
}
function nozzle(parent:T.Group,y:number,d:number){
  const m=steel(0x614738,.5);m.side=T.DoubleSide;
  part(parent,m,new T.CylinderGeometry(.117*d,.392*d,.66*d,56,1,true),0,y-.33*d,0);
  for(let j=0;j<15;j++){
    const r=.117+.275*j/14;
    band(parent,y-.66*d*j/14,r*d,.011*d,j%4===0?alloy:bronze);
  }
  rod(parent,shadow,[0,y+.03,0],[0,y,0],.116*d,36);
  for(let j=0;j<8;j++){
    const q=group(parent);q.rotation.y=tau*j/8;
    rod(q,alloy,[0,y,.133*d],[0,y-.65*d,.399*d],.009*d);
  }
}
// Exterior and cutaway share one shell. Only the insulation and cladding
// are cut. Cylinders, the TDU, the pressure vessels and the seat stay put.
export function vessel(){
  const root=new T.Group(),skin=new T.Group(),rim=new T.Group(),frame=new T.Group(),inside=new T.Group(),whips=new T.Group();
  const material=shield(false);
  material.side=T.DoubleSide;
  const axes=ports.map(p=>new V(...p).normalize());
  const radii=[.116,.173,.362];
  function holes(mat:T.MeshStandardMaterial){
    mat.onBeforeCompile=s=>{
      s.vertexShader='varying vec3 localRay;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalRay=position;');
      s.fragmentShader='varying vec3 localRay;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',
        '#include <clipping_planes_fragment>\n'+axes.map((v,i)=>'if(dot(normalize(localRay),vec3('+v.toArray().join(',')+'))>'+Math.sqrt(1-(radii[i]/1.13)**2)+')discard;').join('\n'));
    };
  }
  holes(material);
  const hull=part(skin,material,new T.SphereGeometry(1.15,128,80),0,0,0);
  const liner=steel(0x4e605c,.08);
  holes(liner);liner.side=T.BackSide;
  part(skin,liner,new T.SphereGeometry(1.119,96,64),0,0,0);
  // Outside of the right window is open optically. Looking in reveals
  // the same scale model and chair through the actual hole at any angle.
  for(const [i,n] of axes.entries()){
    const g=group(rim);
    g.quaternion.setFromUnitVectors(new V(0,0,1),n);
    const r=radii[i],d=Math.sqrt(1.15**2-r*r);
    const collar=new T.CylinderGeometry(r,r,.089,96,1,true);
    collar.rotateX(Math.PI/2);
    const inner=steel(0x313638,.35);inner.side=T.DoubleSide;
    part(g,inner,collar,0,0,d-.017);
    for(const [j,m] of [graphite,edge,shadow,bronze,alloy].entries()){
      ring(g,m,0,0,d+.014-j*.002,r+.074-.017*j,j===0?.026:.011);
    }
    const count=i===2?30:24;
    for(let k=0;k<count;k++){
      const a=k*tau/count;
      disc(g,edge,Math.cos(a)*(r+.058),Math.sin(a)*(r+.058),d+.031,.009,.017,8);
    }
    if(i!==0){
      disc(g,graphite,0,0,d,r,.018,56);
      disc(g,shadow,0,0,d+.02,i===2?.101:.127,.024);
      ring(g,alloy,0,0,d+.036,i===2?.101:.127,.012);
    }
    for(const k of [-1,1]){
      box(g,alloy,k*(r+.077),0,d+.022,.051,.127,.02,.008);
      for(const a of [-1,1])disc(g,shadow,k*(r+.077),a*.038,d+.037,.011,.012,8);
    }
  }
  const pane=part(root,new T.MeshStandardMaterial({transparent:true,opacity:.105,roughness:.17,metalness:.6,
    color:0x729ac2,depthWrite:false}),new T.CircleGeometry(.121,80),0,0,0);
  pane.position.copy(normal).multiplyScalar(1.156);
  pane.quaternion.setFromUnitVectors(new V(0,0,1),normal);
  const {root:seat,cycle}=room();
  const pencil=group(seat);
  disc(pencil,vermilion,0,0,0,4.3,150,8).rotation.x=Math.PI/2;
  disc(pencil,bronze,0,76,0,2,8,8).rotation.x=Math.PI/2;
  seat.scale.setScalar(.001);
  // The back of the scale chair and head are otherwise in permanent
  // shadow. This is the soft lamp in the pressure sphere.
  const lamp=new T.PointLight(0xffebcf,1.95,1.85,2);
  lamp.position.set(.13,.44,-.67);
  const view=group(root);view.add(seat,lamp);
  for(let j=0;j<24;j++){
    const g=group(rim);g.rotation.y=tau*j/24;
    if(j%2===0){
      box(g,graphite,0,-.618,.965,.109,.163,.084,.01).rotation.x=.57;
      disc(g,edge,0,-.61,1.011,.029,.039,14);
    }
    if(j%4===0){
      const antenna=group(whips);antenna.rotation.y=g.rotation.y;
      rod(antenna,shadow,[0,-.66,.981],[0,-.612,1.15],.036,12,.025);
      rod(antenna,alloy,[0,-.612,1.15],[.057,-.205,1.814],.015,8,.009);
      rod(antenna,porcelain,[.057,-.205,1.814],[.058,-.156,1.893],.019,8,.012);
    }
  }
  for(const [y,r] of [[-.586,.992],[-.631,.972],[-.795,.92],[-1.6,.916],[-1.73,.949],[-2.93,1.22],[-2.99,1.215]])band(rim,y,r,.024,alloy);
  const plate=plating();
  rod(rim,plate,[0,-2.968,0],[0,-1.73,0],1.209,96,.938);
  rod(rim,graphite,[0,-2.99,0],[0,-3.014,0],1.16,80);
  for(let i=0;i<24;i++){
    const g=group(rim);g.rotation.y=tau*i/24;
    rod(g,i%2?alloy:graphite,[0,-2.971,1.216],[0,-1.736,.943],.013,8);
    if(i%2===0){
      box(g,shadow,0,-2.27,1.071,.139,.281,.028,.008).rotation.x=-.222;
      for(const s of [-1,1])disc(g,edge,0,-2.27+s*.087,1.09-s*.021,.018,.022,10);
      rod(g,alloy,[0,-3.025,.42],[0,-3.025,1.206],.017,6);
    }
    if(i%3===0)box(g,bronze,0,-2.8,1.203,.21,.057,.027,.008);
  }
  for(let j=0;j<16;j++){
    const g=group(frame);g.rotation.y=tau*j/16;
    rod(g,alloy,[0,-.64,.956],[.18,-1.72,.89],.026,8);
    rod(g,graphite,[0,-.64,.956],[-.18,-1.72,.89],.023,8);
    if(j%2===0){
      bottle(g,0,-1.376,.811,.244,j%4===0?graphite:blue);
      const line:XYZ[]=[[0,-1.123,.811],[.092,-1.083,.906],[.178,-1.239,.971],[.152,-1.619,.991],[.11,-1.803,.967]];
      cable(g,bronze,.013,line);
      cable(g,edge,.009,line.map(([x,y,z])=>[x+.04,y,z]));
      bottle(g,.297,-1.98,.664,.21,alloy);
      box(g,graphite,0,-2.57,.788,.51,.56,.31,.03);
      for(let k=0;k<6;k++)box(g,alloy,0,-2.36-.078*k,.942,.429,.031,.038,.007);
    }
  }
  // Central structure, pressurised gas bottles, tank and brake engine.
  rod(inside,graphite,[0,-1.73,0],[0,-1.074,0],.47,48);
  for(const [i,y] of [-1.76,-1.88,-2.36,-2.41].entries())band(inside,y,.426,.032,i%2?edge:vermilion);
  rod(inside,bronze,[0,-2.39,0],[0,-1.76,0],.413,48);
  for(const y of [-2.46,-2.58,-2.63])rod(inside,graphite,[0,y,0],[0,y-.11,0],.194,24);
  nozzle(inside,-2.49,1);
  const cut=new T.Plane(),boundary=new T.Group();
  ring(boundary,bronze,0,0,0,1.139,.014);
  ring(boundary,shadow,0,0,0,1.122,.012);
  const clipped:T.Material[]=[];
  for(const g of [frame,rim,inside,whips]){
    batch(g);
    if(g!==inside)for(const mesh of g.children){
      if(mesh instanceof T.Mesh){
        mesh.material=mesh.material.clone();
        clipped.push(mesh.material);
      }
    }
  }
  clipped.push(hull.material,liner);
  root.add(skin,frame,rim,inside,whips,boundary);
  const local=new V();
  function update(camera:T.Camera,fraction:number,onPad=false,s=0){
    cycle(s);
    const dt=s-361;
    pencil.visible=dt>=-2&&dt<14;
    pencil.position.set(148-20*dt,-152+16*dt,-415-12*dt);
    pencil.rotation.set(.25,.24,-.8+.41*dt);
    whips.visible=!onPad;
    view.visible=!onPad&&(fraction>0||camera.position.length()<4.2);
    pane.visible=fraction<.05;
    boundary.visible=fraction>.01;
    if(fraction>0){
      const n=local.copy(camera.position).sub(root.position).normalize();
      // A plane parallel to the long axis keeps the brake engine visible.
      n.y*=1-fraction;n.normalize();
      if(n.lengthSq()<.4)n.copy(normal);
      const distance=1.96*(1-fraction)+.014;
      cut.normal.copy(n).negate();
      cut.constant=n.dot(root.position)+distance;
      boundary.quaternion.setFromUnitVectors(axis.clone().set(0,0,1),n);
      boundary.position.copy(n).multiplyScalar(distance);
      const k=Math.sqrt(Math.max(0,1-(distance/1.14)**2));
      boundary.scale.setScalar(k);
    }
    for(const mat of clipped){
      if(!!mat.clippingPlanes!==(fraction>0)){
        mat.clippingPlanes=fraction>0?[cut]:null;mat.needsUpdate=true;
      }
    }
  }
  return {root,update};
}

export function blockE(){
  const body=new T.Group();
  rod(body,plating(),[0,-1.21,0],[0,1.39,0],1.278,64);
  for(const y of [-1.23,-.79,.82,1.375])band(body,y,1.277,.027,alloy);
  rod(body,shadow,[0,1.387,0],[0,1.406,0],1.248,64);
  rod(body,alloy,[0,1.398,0],[0,1.41,0],.943,56);
  for(let i=0;i<18;i++){
    const g=group(body);g.rotation.y=tau*i/18;
    rod(g,graphite,[0,-1.21,1.278],[0,1.39,1.278],.013);
    rod(g,alloy,[0,1.414,.16],[0,1.414,1.202],.024);
    if(i%3===0)box(g,edge,0,-.27,1.28,.127,1.56,.042,.009);
  }
  nozzle(body,-1.213,1.53);
  batch(body);return body;
}
