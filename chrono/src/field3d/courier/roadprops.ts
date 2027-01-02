import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { baggage } from './baggage';
import { wheelTravel } from './crossings';
import * as T from 'three';
import type { Bones } from '../room/skeleton';
import { Kit } from '../room/props';
import { dice, type Air } from './air';
import { surfaceHeight } from './land';
import { pack, wheel } from './road';
import { bearing, centre, ease } from './way';
import type { Journey } from './journey';

const iron=0x36332d, oak=0x61422b, elm=0x8c6743;

type V=[number,number,number];
const bead=(a:number,h:number,r:number):V=>[r*Math.cos(a),h,r*Math.sin(a)];
const world=(x:number,d:number,h=0):V=>[x,surfaceHeight(x,centre(x)+d)+h,centre(x)+d];

function drum(k:Kit) {
  k.cyl(.192,.192,.325,0xa97935,[0,0,0]);
  for(const i of [-1,1]){
    k.cyl(.194,.194,.018,0xc6b394,[0,.162*i,0]);
    k.cyl(.205,.205,.03,0x833922,[0,.142*i,0]);
    k.ring(.202,.005,0xa9915d,[0,.146*i,0],[1.57,0,0]);
  }
  for(let i=0;i<22;i++){
    const a=Math.PI*i/11,h=i%2?.13:-.13;
    k.stick(bead(a,h,.206),bead(a+Math.PI/11,-h,.206),.004,.004,0xe2cfa2,5);
    if(i%2) k.stick(bead(a,.068,.205),bead(a,.015,.205),.025,.014,0x584333,6);
  }
}

// The shafts, boards and bed follow the same pitched frame as the wheels.
// A folded greatcoat and straw soften the high board at the sleeper's back.
function cart(sleep:boolean, town:boolean) {
  const b=new Kit(),rnd=dice(1241);
  for (let i=-2;i<=2;i++)b.box(.205,.055,2.27,i%2?oak:elm,[i*.207,.65,0]);
  for(const s of [-1,1]){
    b.stick([-.77,.54,.72*s],[.77,.54,.72*s],.071,.064,iron,8);
    b.stick([s*.389,.651,1.13],[s*.38,.48,-3.09],.061,.036,oak,8);
    for(const k of [-1,1]) {
      if (sleep || town) b.painted(wheel(false).rotateY(Math.PI/2).translate(s*.69,.54,k*.72));
      b.rod([s*.472,.5,k*.83],[s*.557,1.18,k*.83],.057,elm);
    }
    for(let i=0;i<3;i++){
      const y=.741+.134*i;
      b.box(.042,.119,2.27,i===2?elm:oak,[s*(.481+.022*i),y,0],[0,0,-.147*s]);
      b.box(1.017,.119,.051,i?oak:elm,[0,y,s*1.113]);
    }
  }
  if(sleep || town){
    // Loose stalks belong on top of a bed. At the descent the men sit
    // above it, with the first man's legs hanging over the end board.
    if(town){
      b.put(new RoundedBoxGeometry(.956,.202,2.14,2,.069),0x91734b,[0,.775,0]);
      b.box(1.098,.054,.37,elm,[0,1.096,.924]);
    }
    for(let i=0;i<156;i++){
      const x=(rnd()-.5)*(town?.872:1),z=rnd()*(town?1.76:2)-1;
      const y=town?.861+.036*rnd():.88+.21*rnd();
      b.stick([x,y,z],[x+(rnd()-.5)*(town?.114:.39),y+rnd()*(town?.039:.11),z+(town?.267:.35)],.008,.004,i%2?0x99774c:0xb59866,3);
    }
    b.put(new T.SphereGeometry(.38,16,10).scale(.95,.59,1.18),0x71634d,[.034,.97,-.51]);
  } else {
    for(let i=0;i<6;i++){
      const x=i%2?.237:-.212,z=-.62+Math.floor(i/2)*.55;
      b.put(new T.SphereGeometry(.32,13,9).scale(.8,.726,1.14),i%2?0x8f7c5e:0x78634d,[x,.936,z],[.17*i,.1*i,.21*i]);
      b.cyl(.034,.088,.089,0x816b52,[x,1.19,z],[.17,0,.36]);
    }
    baggage(b,new RoundedBoxGeometry(.854,.71,.907,6,.12),0x443326);
    for (const z of [-.63,.55])b.arc(.556,.012,0xab8c61,[0,.832,z],undefined,Math.PI);
  }
  if(sleep) {
    b.group(drum,[-.35,1.236,.728],[.6,.31,.19]);
    for (const s of [-1,1]) b.stick([-.395,.94,.83+s*.03],[-.332,1.44,.921+s*.03],.014,.008,elm);
  }
  return b.done();
}

export function roadProps(scene:T.Scene,_u:Air) {
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.89,side:T.DoubleSide});
  const add=(g:T.BufferGeometry,x:number,d:number,yaw=bearing)=>{
    const m=new T.Mesh(g,mat); m.position.set(...world(x,d));m.rotation.y=yaw;scene.add(m);return m;
  };
  const sleeper=add(cart(true,false),367.27,4.57);
  const stuck=add(cart(false,false),780,4.46);
  const hubs:T.Mesh[]=[];
  const spoke=wheel(false).rotateY(Math.PI/2);
  for (const side of [-1,1]) for(const axle of [-1,1]){
    const hub=new T.Mesh(spoke,mat);
    hub.position.set(side*.69,.56,axle*.72);
    stuck.add(hub);hubs.push(hub);
  }
  const town=cart(false,true);
  for (const [x,d] of [[1005.36,4.19],[1025.88,4.24],[1034,4.09],[1046,1.31],[1052,-1.3],
    [1048.26,4.47],[1057,3.72],[1060,.45],[1071,2.68],[1078,-1.3],[1065,5.53],[1063,-4.13],[1085,1.29],[1091,5.31]]) {
    const wagon=add(town,x,d,bearing+.16*Math.sin(x));
    wagon.rotation.x=Math.atan2(world(x+1,d)[1]-world(x-1,d)[1],2);
    if(x>=1046)wagon.rotation.y+=.2*Math.cos(x*1.29);
    wagon.rotation.order='YXZ';
  }
  const bag=new Kit();
  bag.painted(pack().rotateX(-1.57).scale(1.12,1.13,1.2));
  for (const s of [-1,1]) {
    bag.stick([s*.122,.103,-.057],[s*.196,.323,-.026],.018,.016,0x483728,9);
    bag.stick([s*.196,.323,-.026],[s*.249,.323,-.058],.018,.016,0x745839,9);
  }
  for (const sign of [-1,1]) bag.stick([.112*sign,.119,0],[sign*.231,.291,-.111],.017,.014,0x39241b,7);
  const carry=add(bag.done(),280,4);
  const stool=new Kit();
  stool.cyl(.226,.24,.49,oak,[0,.193,0],undefined,13);
  stool.ring(.236,.012,iron,[0,.343,0],[1.57,0,0]);
  stool.put(new T.SphereGeometry(.11,12,8).scale(.84,.56,1.51),0x35241b,[.02,.11,-.47]);
  stool.cyl(.082,.089,.194,0x47342a,[.017,.184,-.395]);
  add(stool.done(),923.85,3.71,1.29);
  const bundles=new Kit();
  // Shape the contents, draw their wrapping up into pleats, turn the ears of
  // the knot outwards. The cord passes through the same pinched centre.
  for(let i=0;i<3;i++) {
    const g=new T.SphereGeometry(.18,32,18),p=g.attributes.position;
    for(let j=0;j<p.count;j++){
      const x=p.getX(j),h=p.getY(j),z=p.getZ(j),a=Math.atan2(z,x);
      const f=1+.064*Math.sin(9*a+2*h+i)+.035*Math.sin(16*a+7*h);
      p.setXYZ(j,x*f*1.39,h+.04*x+.028*Math.sin(14*z+i),z*f*1.11);
    }
    g.computeVertexNormals();
    bundles.put(g,[0x615342,0x927353,0x67534a][i],[.08*i,.17*i+.17,.28*i],[0,i,.25]);
  }
  const fabric=new T.LatheGeometry([[0,.32],[.19,.345],[.246,.398],[.263,.502],[.238,.575],
    [.165,.641],[.114,.678],[.064,.719],[.048,.758],[.03,.781],[0,.783]]
    .map(([r,h])=>new T.Vector2(r,h)),88);
  const folds=fabric.attributes.position;
  for(let i=0;i<folds.count;i++){
    const x=folds.getX(i),y=folds.getY(i),z=folds.getZ(i);
    const a=Math.atan2(x,z)+.76*y, b=ease(.36,.698,y);
    const lift=.52*Math.cos(a*8)+.31*Math.sin(a*13+1.1)+.17*Math.cos(a*23);
    const r=1+lift*(.062+.31*b);
    folds.setXYZ(i,x*r*1.09,y+.074*x-.04*z,z*r+.091*(1-b));
  }
  fabric.computeVertexNormals();
  bundles.put(fabric,0x957151,[.152,0,.444]);
  bundles.ring(.061,.013,0x6f5033,[.152,.732,.444],[1.53,.18,0]);
  bundles.ball(.044,0x99785a,[.152,.744,.403],.82);
  for(let i=0;i<3;i++){
    const ear=new T.PlaneGeometry(1,1,16,15),p=ear.attributes.position;
    const a=i*2.21;
    for(let j=0;j<p.count;j++){
      const u=p.getX(j),v=p.getY(j)+.5;
      const w=u*(.054+.084*v);
      const r=.026+v*v*.1-.08*Math.abs(u)*v;
      const h=.735+.151*Math.sin(v*2.32)-.081*v*v-.086*u*u*v+.012*Math.sin(16*u+v*4);
      p.setXYZ(j,.152+r*Math.sin(a)+w*Math.cos(a),h,.444+r*Math.cos(a)-w*Math.sin(a));
    }
    ear.computeVertexNormals();
    bundles.put(ear,i===1?0x9e795a:0x896447,[0,0,0]);
  }
  bundles.cyl(.159,.156,.43,oak,[.1,.155,.29]);
  const parcel=add(bundles.done(),639.093,13.088,.65);
  const knot=new T.Vector3(.152,.763,.444).applyQuaternion(parcel.quaternion).add(parcel.position);
  const ends=new T.InstancedMesh(new T.CylinderGeometry(.008,.011,1,7),new T.MeshStandardMaterial({color:0xa68857}),16);
  const point=new T.Vector3(),wrist=new T.Vector3(),joint=new T.Vector3(),axis=new T.Vector3(0,1,0);
  const q=new T.Quaternion(), twine=new T.Object3D(),grasp=new T.Vector3();
  ends.frustumCulled=false;scene.add(ends);
  return {
    stuck,
    tie(origin:T.Vector3,b:Bones,turn:number,scale:number){
      for(const i of [0,1]){
        const hand=5+i*3;
        const inward=i===0?1:-1;
        wrist.fromArray(b.t[hand]).applyAxisAngle(axis,turn*Math.PI/180).add(origin);
        const local=(out:T.Vector3,across:number)=>{
          out.set(.023*inward,-.073,across).multiplyScalar(scale)
            .applyQuaternion(q.fromArray(b.q[hand])).applyAxisAngle(axis,turn*Math.PI/180).add(wrist);
        };
        // Enter the fist from the little finger and come out beside the
        // thumb. The short loose end droops independently of her pull.
        local(grasp,.031);
        joint.copy(knot);
        const slack=.003+.026*ease(.315,.159,knot.distanceTo(grasp));
        for(let j=1;j<=8;j++) {
          if(j<=5){
            point.lerpVectors(knot,grasp,j/5);
            point.y-=slack*Math.sin(Math.PI*j/5);
          }else{
            local(point,j===6?-.032:j===7?-.054:-.066);
            point.y-=(j-6)**2*(i?.014:.019);
          }
          twine.position.lerpVectors(joint,point,.5);
          twine.scale.y=joint.distanceTo(point)+.002;
          twine.quaternion.setFromUnitVectors(axis,joint.subVectors(point,joint).normalize());
          twine.updateMatrix();
          ends.setMatrixAt(i*8+j-1,twine.matrix);
          joint.copy(point);
        }
      }
      ends.instanceMatrix.needsUpdate=true;
    },
    carry(p:T.Vector3) {
      carry.position.copy(p);carry.position.y+=.642;carry.position.z+=.5;
      carry.position.x-=.243;
    },
    update(j:Journey,t:number,warm:boolean){
      ends.visible=warm||Math.abs(j.ride.x-640)<40;
      const age=j.ride.encounters.visits.push.time;
      const travel=wheelTravel(age);
      stuck.rotation.z=(-.084+.026*Math.sin(age*2.46))*(1-ease(5.23,6.52,age));
      stuck.position.x=780+travel;
      stuck.position.z=centre(stuck.position.x)+4.46;
      stuck.position.y=surfaceHeight(stuck.position.x,stuck.position.z);
      for(const hub of hubs)hub.rotation.x=-travel*1.018/.558;
      sleeper.rotation.z=.052;
      carry.visible=warm || Math.abs(j.ride.x-281)<48;
      carry.rotation.z=.18*Math.sin(3*t);
    },
  };
}
