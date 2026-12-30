import * as T from 'three';
import { carried, grasp } from './gesture';
import { follow, stride } from './meet';
import { grip, type Walker } from './people';
import { ease, mix, sight, track } from './route';
import { reach } from './reach';
import { progressOf } from './postroad';
import type { team } from './team';
import { skeleton } from '../courier/skins';

type Cart=ReturnType<typeof team>;

// Keep the driver in the yard scene graph. His hand, hat, and the line to
// the bit are all evaluated after the wagon has moved for this frame.
export function reinsman(cart:Cart,r:Walker){
  const {frame}=cart;
  const hold=[grasp(r,'R'),grasp(r,'L')],palm=[carried(r,'handR'),carried(r,'handL')];
  const hands=[new T.Vector3(),new T.Vector3()],v=hands[0].clone(),goal=v.clone();
  const at=(x:number,y:number,z:number)=>v.set(x,y,z).applyMatrix4(frame.matrixWorld);
  return (t:number,c:number)=>{
    const {rattle,yaw,pull,tug}=progressOf(t);
    const check=ease(69.47,70.61,t)-ease(72.21,72.94,t);
    const tighten=ease(70.83,71.59,t)-ease(71.83,72.48,t);
    const walk=ease(72.46,72.96,t)-ease(74.77,75.44,t);
    const step=ease(74.99,75.86,t),climb=ease(75.66,77.07,t),sit=ease(76.95,78.29,t);
    const take=ease(78.43,79.64,t),pullUp=ease(79.62,80.6,t);
    const glance=ease(80.84,81.95,t)-ease(83.11,84.33,t);
    const shoulder=ease(81.09,82.15,t)-ease(83.34,84.42,t);
    const phase=(t-72.36)*6.141,breath=Math.sin(c*2.35),sway=Math.sin(phase)*walk;
    const x=track(t,[[68,-.95],[71.68,-.81],[73,-.874],[75,-.87],[76.44,-.63],[77.5,.128],[78.39,.417]]);
    const z=track(t,[[67,2.8],[70.17,2.357],[71.52,2.28],[74.84,1.368],[75.41,1.357],[76.76,1.263],[78.41,.886]]);
    const lean=.095+.245*check+.113*tighten+.215*(step-sit)+.309*(take-pullUp)+.051*pull+.019*breath-.08*tug;
    r.man.position.copy(at(x,.013+.028*walk*Math.abs(Math.sin(phase))+.641*climb-.138*(ease(75.32,75.76,t)-ease(75.76,76.28,t))-.321*sit+.019*pullUp+rattle,z));
    r.man.rotation.y=yaw+track(t,[[68,1.59],[71,1.324],[72.32,1.517],[73.25,3.17],[74.61,2.86],[75.29,1.941],[76.21,1.628],[77.81,.066],[80,.008]])-.284*shoulder;
    stride(r,phase,.43*walk,sit);
    if(step>sit){
      for(const [i,key] of ['L','R'].entries()){
        const lift=i===0?step-ease(76.42,77.32,t):ease(75.98,76.69,t)-sit;
        r.turn('thigh'+key,-.095-lift*1.33-1.387*sit,0,i?-.12:.107);
        r.turn('shin'+key,.132+1.403*lift+1.38*sit);
      }
    }
    r.turn('spine',lean*.57,-.324*shoulder+.05*sway,.072*shoulder+.015*breath);
    r.turn('chest',lean*.43,-.509*shoulder,-.092*check);
    goal.copy(at(0,1.334,2.487));
    goal.lerp(at(-.544,1.114,.907),ease(72.34,73.49,t));
    goal.lerp(at(.174,1.156,1.337),ease(76.22,77.7,t));
    goal.lerp(at(.356,1.917,5.244),ease(79.64,80.61,t));
    goal.lerp(at(-.536,1.826,-.173),glance);
    follow(r,goal,lean,.031,c,1.607);
    if(glance){
      r.turn('neck',-.056,-.503*glance,-.113*shoulder);
      r.turn('skull',-.139+.089*breath,-.868*glance,.036*glance);
    }
    for(let i=0;i<2;i++){
      const key=i?'L':'R',s=2*i-1;
      const tuck=ease(74.69-.22*i,75.51-.32*i,t)-ease(77.12,78.03,t);
      const test=check*(i?1:ease(69.91,70.73,t));
      const lift=ease(79.61+.25*i,80.49+.12*i,t);
      const catchLine=ease(78.42+.23*i,79.52+.22*i,t);
      const jolt=ease(83.68,84.44,t)-ease(84.44,84.88,t);
      r.turn('upper'+key,-.26+s*.39*sway-.42*take,0,s*.22);
      r.turn('arm'+key,-.68-.526*check-.316*take,-s*.23);
      r.turn('hand'+key,-.117,s*(.289+.19*take),-.159*s);
      grip(r,key,.47);
      if(test)hold[i](at(-.431,1.036+.153*i-.14*tighten,2.534+.074*s),test,.31+.54*test);
      if(tuck)hold[i](at(-.544+.088*i+.314*climb,1.267-.148*i,1.019-.034*i),tuck,.81*tuck);
      if(catchLine)hold[i](at(.211+.185*lift+s*(.28-.143*lift)-.14*shoulder,
        1.16+.296*lift+.032*s+.019*breath+.096*jolt+rattle,
        1.055+.336*lift-.086*jolt+.026*pull*Math.sin(t*6+s)-.012*s*shoulder),catchLine,.29+.665*ease(79.37+.27*i,79.86+.2*i,t));
      palm[i](hands[i],s*.206,.718,.012);
    }
    cart.reins(t,hands);
  };
}

// G-1 carries the scabbard on two short straps. Lift the tip past the
// sill as he steps up, then lay it along the side above the floor.
export function sling(body:T.Object3D) {
  const trim=body.getObjectByName('Uniform') as T.SkinnedMesh;
  const {position:p,finish,kind}=trim.geometry.attributes;
  const blade:{i:number;y:number;z:number}[]=[];
  for(let i=0;i<p.count;i++){
    if(finish.getZ(i)===1&&p.getX(i)>.178&&p.getY(i)<.93&&p.getZ(i)<.099&&kind.getX(i)<4)
      blade.push({i,y:p.getY(i)-.91,z:p.getZ(i)-.064});
  }
  let last=0;
  return (t:number)=>{
    const tilt=.709*ease(76.54,78.94,t);
    if(tilt===last)return;
    const c=Math.cos(tilt),s=Math.sin(tilt);
    for(const {i,y,z} of blade)p.setXYZ(i,p.getX(i),.91+y*c-z*s,.064+y*s+z*c);
    p.needsUpdate=true;
    last=tilt;
  };
}

// Bind the extra poses to the original rider. The officer has already
// assumed the saddle pose when stage() finishes, so read the bind matrices
// instead of treating that pose as the standing rest position.
export function bindRider(body:T.Object3D){
  const rig=skeleton(body);
  const skin=(body.getObjectByName('Face') as T.SkinnedMesh).skeleton;
  const local=new T.Quaternion(),rest=new T.Quaternion(),q=new T.Quaternion(),e=new T.Euler();
  return {...rig,turn(name:string,x:number,y=0,z=0){
    const bone=rig.bones[name],parent=skin.bones.indexOf(bone.parent as T.Bone);
    const index=skin.bones.indexOf(bone);
    local.identity();
    if(parent>=0)local.setFromRotationMatrix(skin.boneInverses[parent]);
    rest.setFromRotationMatrix(skin.boneInverses[index]).invert();
    bone.quaternion.copy(local).multiply(q.setFromEuler(e.set(x,y,z,'YXZ'))).multiply(rest).normalize();
    if(!bone.matrixAutoUpdate)bone.updateMatrix();
  }};
}

export function boarding(cart:Cart,body:T.Object3D) {
  const r=bindRider(body),{bag,frame}=cart;
  const v=new T.Vector3(),point=v.clone(),q=new T.Quaternion(),up=new T.Vector3(0,1,0);
  const local=(x:number,y:number,z:number)=>v.set(x,y,z).applyMatrix4(frame.matrixWorld);
  const parent=body.parent!;
  const sk=(body.getObjectByName('Face') as T.SkinnedMesh).skeleton;
  const glove=r.bones.handL,bind=sk.boneInverses[sk.bones.indexOf(glove)];
  return (t:number,clock:number,camera:T.PerspectiveCamera,over:number,entry:{x:number;z:number})=>{
    const {pull,yaw,rattle,tug}=progressOf(t);
    const w=ease(69.75,70.36,t)-ease(74.24,74.88,t);
    const phase=(t-70)*6.18,breath=Math.sin(2.093*clock);
    const place=ease(74.47,75.85,t);
    const step=ease(75.61,76.384,t);
    const climb=ease(76.256,77.452,t);
    const settle=ease(77.44,79.38,t);
    const bend=.061+.341*(ease(74.137,75.29,t)-ease(76.25,77.11,t))+.245*(climb-settle)+.063*pull-.064*tug;
    const here=1-ease(70,73.57,t);
    const x=track(t,[[70,-1.161],[72,-1.132],[74.76,-.974],[76.14,-.962],[77.5,-.607],[78.71,-.132],[79.56,-.067]])+(entry.x-.099)*here;
    const z=track(t,[[70,-5.403],[72,-3.064],[74.68,.039],[76.46,.147],[77.42,.183],[78.33,-.138],[79.48,-.23]])+(entry.z+4.03)*here;
    const floor=.108*(ease(-3.43,-3.72,z+1.373)+ease(-3.73,-4.01,z+1.373)+ease(-4.01,-4.32,z+1.373));
    const h=.012+floor+.021*w*Math.abs(Math.sin(phase))+.786*climb-.585*settle-.054*(step-climb)+rattle;
    parent.updateWorldMatrix(true,false);
    body.position.copy(parent.worldToLocal(local(x,h,z)));
    const facing=track(t,[[70,.056],[73,.127],[74.97,1.61],[76.96,1.51],[77.87,.927],[79.49,.066]]);
    body.quaternion.copy(parent.quaternion).invert().multiply(q.setFromAxisAngle(up,facing+yaw));
    r.turn('spine',.57*bend,.043*w*Math.sin(phase),-.039*place);
    r.turn('chest',.43*bend+.017*breath,.043*breath-.228*(step-settle));
    r.turn('skull',-.04+.28*(ease(73.16,74.26,t)-ease(76.49,77.41,t)),.29*(1-ease(72.72,74.28,t))+.072*breath);
    for(const s of [-1,1]){
      const key=s>0?'L':'R',stride=s*Math.sin(phase)*w;
      // The near foot stays on the external step until the knee rises
      // over the gunwale. The trailing boot follows it up, not through.
      const lift=s>0?step-ease(77.63,78.47,t):ease(76.85,77.77,t)-settle;
      const clear=s>0?ease(76.97,77.49,t)-ease(77.49,78.37,t):0;
      const high=w*Math.max(0,s*Math.cos(phase));
      r.turn('thigh'+key,-.063-.429*stride-.191*high-.895*lift-.644*clear-1.551*settle,0,s*(.091+.11*settle));
      r.turn('shin'+key,.119+.416*high+1.705*lift-.132*clear+.996*settle);
      r.turn('foot'+key,-.06-.648*lift+.453*clear+(.674+(s<0?.18:0))*settle,s*.093);
      r.turn('upper'+key,-.227+.328*stride+.082*settle,.035*s,.198*s);
      r.turn('arm'+key,-.42-.51*settle,-.067*s);
      r.turn('hand'+key,.145,-s*.41);
    }
    const hold=ease(74.18,75.56,t)-ease(78.39,79.68,t);
    reach(r,'R',local(-.564,1.071,.764),hold);
    const stow=ease(74.26,75.31,t);
    const hand=1-ease(75.62,76.58,t);
    reach(r,'L',local(-.369,1.152+.234*Math.sin(place*Math.PI),-.167),hand*stow);
    reach(r,'L',local(-.561,1.186,-.222),ease(75.68,76.58,t)-ease(77.62,79.36,t));
    // He lets go of the support, keeping the right palm on the knee.
    // The other hand checks the flap before resting on the thigh.
    reach(r,'R',local(-.249,1.287+rattle,.079+.033*breath),ease(78.56,79.91,t));
    reach(r,'L',local(.146,1.114+rattle+.054*breath,-.128+.247*ease(79.22,81.14,t)),ease(78.31,79.49,t));
    point.set(.206,.718,.012).applyMatrix4(bind);
    glove.localToWorld(point);
    frame.worldToLocal(point);
    bag.rotation.set(-1.55*place,-1.43*(1-place),.067*Math.sin(phase)*w);
    bag.position.copy(point).sub(v.set(0,.184,0).applyQuaternion(bag.quaternion));
    bag.position.lerp(v.set(-.137,.971,-.225),ease(75.17,75.97,t));
    bag.position.y+=rattle;
    // The last foot braces against the plank before the traces go taut.
    r.turn('shinR',.119+.416*w*Math.max(0,-Math.cos(phase))+1.705*(ease(76.85,77.77,t)-settle)
      +.996*settle-.214*ease(79.53,80.73,t));
    // G-1 suppresses the cap and Face draw in the eye view. Keep the
    // uniform out too until the whole figure is below the frustum.
    body.visible=over>=.28;
    const rest=sight(70);
    const sit=ease(78.49,80.24,t), enter=ease(70,72.86,t);
    const px=mix(entry.x-1.26,x-.307*sit,enter);
    const py=mix(rest.cy+floor-.216,h+1.587+.161*sit,enter);
    const pz=mix(entry.z-1.373,z+.178*sit,enter);
    const ox=track(t,[[70,-1.166],[72.99,-2.025],[75,-2.231],[77.21,-2.168],[79.73,-2.174],[81.83,-1.518],[84,-2.55]]);
    const oz=track(t,[[70,-5.402],[72.87,-3.844],[74.71,-2.18],[76.67,-.821],[77.67,-.568],[79.89,-.314],[81.83,.086],[85,-2.946]]);
    // Clear the crown before pulling back. Let the cap enter from below
    // and leave by the side of the box on the return to first person.
    const rise=(ease(.028,.264,over)-ease(.352,.854,over))*(1-ease(73,74.5,t));
    const aside=ease(79.8,80.18,t)*(1-ease(81.92,82.02,t))
      *(ease(.04,.264,over)-ease(.34,.78,over));
    const bob=pull*(.012*Math.sin(t*7.82)+.006*Math.sin(t*12.113));
    camera.position.copy(local(mix(px,ox,over)-.115*aside,mix(py,1.688+.28*climb,over)+bob+.019*tug+.163*Math.sin(over*Math.PI)+.594*rise,mix(pz,oz,over)+.04*tug+.22*rise+.154*aside));
    const look=track(t,[[70,Math.PI],[74,3.711],[77,4.207],[79.75,3.594],[81.92,3.56],[83.49,3.429],[85.396,3.386],[93,3.387],[99,3.356],[108,3.311],[114,3.318]]);
    const pan=track(t,[[70,Math.PI],[73,3.638],[75,3.669],[77.64,4.354],[79.93,4.592],[81.9,4.42],[85,3.832]]);
    const pitch=track(t,[[70,-.134],[74.6,-.287],[77,-.143],[79.96,-.147],[81.93,-.048],[83.614,-.064],[86,-.151],[92,-.169],[101,-.076],[114,-.104]]);
    camera.rotation.set(pitch+.019*tug+.416*rattle,mix(look,pan,over)+yaw+.006*pull*Math.sin(3.87*t),.008*pull*Math.sin(5.89*t)+.6*rattle,'YXZ');
    camera.fov=72-17*over-12*(ease(80.62,81.96,t)-ease(83.4,85.24,t));
    camera.updateProjectionMatrix();
  };
}
