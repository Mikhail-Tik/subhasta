import * as T from 'three';
import type { Wardrobe } from '../courier/skins';
import { dice,type Air } from '../courier/air';
import { person } from '../courier/portrait';
import { follow, stride } from './meet';
import { grip } from './people';
import { lamplight, tailor } from './cloth';
import { ease,route,track } from './route';
import { progressOf } from './postroad';
import { draught,leather } from './team';
import { carried } from './gesture';
import { Batch } from './work';
import { yardDog } from './neighbours';
import type { Crossing } from './call';

import { centre } from './frontage';
const tau=2*Math.PI;

// A cart coming towards the station, timber under a tied cover. The horse
// uses the same armature, stride and collar as the shaft horse of the post.
function carrier(root:T.Group,assets:Wardrobe,air:Air) {
  const axle=new T.Group(),horse=draught(assets,air,true),body=new Batch(),rnd=dice(122);
  axle.name='torzhok-load';root.add(axle);axle.add(horse.root);
  axle.rotation.y=Math.PI;
  const driver=person(assets,5,'cap',0x715344,0x464033);
  lamplight(driver);axle.add(driver.man);
  const line=leather(axle,6,.009),hand=[carried(driver,'handR'),carried(driver,'handL')];
  const palm=new T.Vector3(),guide=palm.clone();
  const wheels=[-1,1].map(s=>{
    const wheel=new Batch();
    for(const [r,t,c] of [[.512,.046,0x775333],[.555,.017,0x37322c]]){
      wheel.add(new T.TorusGeometry(r,t,6,36).rotateY(Math.PI/2),c);
    }
    for(let j=0;j<10;j++){
      const a=tau*j/10;
      wheel.stick([0,0,0],[0,.516*Math.cos(a),.516*Math.sin(a)],.022,0x815e41,.017,6);
    }
    wheel.stick([-.114,0,0],[.114,0,0],.094,0x493526);
    const o=wheel.finish(axle,undefined,false);o.position.set(s*.697,.568,0);
    body.stick([s*.45,.697,-1.277],[s*.46,1.098,3.711],.052,0x8d6944,.034);
    body.line([[s*.46,1.098,3.711],[s*.417,1.704,3.742],[s*.275,1.961,3.751],[0,2.091,3.746]],.035,0x967451,12);

    for(let j=0;j<4;j++)body.box([s*(.47+.032*j),.774+.134*j,-.12],[.033,.123,2.376],j%2?0x886643:0x735239,[0,0,-s*.17]);
    for(const z of [-1.17,-.44,.42,.963])body.stick([s*.48,.722,z],[s*.625,1.274,z],.036,0x58462f);
    return o;
  });
  body.stick([-.784,.565,0],[.784,.565,0],.069,0x493325);
  body.box([0,.728,-.124],[1.07,.118,2.341],0x614729);
  body.box([0,.99,.763],[1.213,.076,.423],0x856743);
  for(let j=0;j<9;j++){
    const d=-1.2+.2*j,h=.216+.114*rnd();
    body.oval([.047*rnd(),1.146,d],[.497,h,.264],j%3===0?0x957048:0x775335);
    body.line([[-.55,1.07,d],[-.42,1.304,d],[0,1.19+h,d],[.461,1.274,d+.053],[.55,1.094,d]],.011,0xb18e60,8);
  }
  body.finish(axle,undefined,false);
  const target=new T.Vector3();
  return (t:number,c:number,eye:T.Vector3)=>{
    const d=(t-83)*1.28,z=102.22-d,x=centre(z)-2.094;
    // The G-1 hoof targets and reins are in vehicle space. Apply the
    // oncoming heading and translation only after the local foot solve.
    axle.position.setScalar(0);axle.rotation.y=0;
    horse.pose(t,c+3.11,d,.015,z);
    axle.position.set(x,.015,z);
    axle.rotation.y=Math.PI+Math.atan((centre(z)-centre(z-4.3))/4.3);
    for(const wheel of wheels)wheel.rotation.x=d/.566;
    const sway=Math.sin(d*6.46),nod=ease(105,110,t)-ease(111,113,t);
    driver.man.position.set(-.187,.229+.014*sway,.769);
    stride(driver,c,0,1);
    driver.turn('spine',.137+.019*sway,.214*nod);
    driver.turn('chest',.096,.273*nod,.036*sway);
    for(const s of [-1,1]){
      const k=s<0?'R':'L';
      driver.turn('upper'+k,-.41+.057*sway,.107*s,.173*s);
      driver.turn('arm'+k,-.94,-s*.25,-s*.09);
      grip(driver,k,.81);
    }
    axle.updateWorldMatrix(true,false);
    target.copy(eye);axle.worldToLocal(target);
    follow(driver,target,.197,.13,c);
    for(let i=0;i<2;i++){
      const s=2*i-1;
      hand[i](palm,s*.206,.718,.012);
      axle.worldToLocal(palm);
      guide.copy(horse.breast);
      guide.x+=s*.366;
      guide.y+=.246;
      line(i,palm,horse.runners[i],.034,s*.035);
      line(i+2,horse.runners[i],guide,.015,s*.037);
      line(i+4,guide,horse.bits[i],.018,s*.043);
    }
    return {x,z};
  };
}

export function errands(outside:T.Group,assets:Wardrobe,air:Air){
  const lane=new T.Group(),dog=yardDog(lane,true),cart=carrier(lane,assets,air);
  outside.add(lane);lane.visible=false;
  const eye=new T.Vector3(),door=eye.clone(),target=eye.clone();
  const lad=person(assets,4,'cap',0x834530,0x44402f);
  const neighbour=person(assets,6,'bare',0x796f51,0x473d34);
  const guest=person(assets,9,'cap',0x425468,0x493128);
  for(const [i,r] of [lad,neighbour,guest].entries()){
    lamplight(r);lane.add(r.man);
    r.man.scale.setScalar([.927,1.012,.97][i]);
  }
  tailor(lad,false,false);
  lad.man.name='torzhok-runner';
  neighbour.man.name='torzhok-lantern';
  const coat=new Batch();
  for(let j=0;j<5;j++)coat.oval([0,.99-.01*j,.01],[.172,.019,.14],j%4?0x59402b:0x977145);
  coat.add(new T.CylinderGeometry(.16,.223,.228,24),0x823e29,[0,.867,.003]);
  lad.attach('pelvis',coat.finish(new T.Group(),undefined,false));
  const lantern=new Batch();
  for(let j=0;j<4;j++){
    const a=tau*j/4+.785;
    lantern.stick([.203+.09*Math.sin(a),.387,.027+.09*Math.cos(a)],[.203+.09*Math.sin(a),.594,.027+.09*Math.cos(a)],.009,0x4c3626);
  }
  for(const y of [.388,.59])lantern.box([.203,y,.027],[.155,.021,.155],0x513825);
  lantern.line([[.203,.589,-.046],[.203,.702,-.011],[.204,.718,.047],[.205,.594,.11]],.009,0x4b311b,9);
  const bail=new T.Group();
  const frame=lantern.finish(bail,undefined,false);
  frame.position.set(-.203,-.717,-.027);
  bail.position.set(.203,.717,.027);
  neighbour.attach('handL',bail);
  const rotation=new T.Quaternion();
  const flame=new T.Mesh(new T.BoxGeometry(.12,.19,.12),new T.MeshBasicMaterial({color:new T.Color(3.58,1.11,.249)}));
  flame.position.set(0,-.229,0);
  bail.add(flame);
  const shade=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),
    new T.ShaderMaterial({depthWrite:false,transparent:true,
      vertexShader:'varying vec2 st;void main(){st=uv-.5;gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec2 st;void main(){gl_FragColor=vec4(.016,.01,.007,.72*exp(-dot(st,st)*18.));}'}),6);
  shade.frustumCulled=false;lane.add(shade);
  const m=new T.Matrix4();
  return (t:number,c:number,post:boolean,state:Crossing)=>{
    lane.visible=t>83;
    if(!lane.visible)return;
    const trip=post?progressOf(t):route(t);
    eye.set(trip.x,post?2.108:2.314,trip.z);
    const age=t-state.when;
    const answered=state.reply==='answer'&&age>=0;
    const pass=ease(106.98,108.8,t);
    const hear=answered?ease(.18,.64,age):0;
    const spread=answered?ease(.97,1.89,age):0;
    const hurry=ease(100.66,102.77,t)-ease(107.31,109.27,t);
    const phase=track(t,[[100.49,0],[102.76,7.5],[107.36,35.75],[109.96,42.15]]);
    const z=track(t,[[100.3,42.82],[102.24,43.96],[105,49.66],[107.57,55.21],[109.7,57.09]]);
    const x=centre(z)+track(t,[[100.27,-2.947],[102.72,-1.963],[106,-1.817],[108,-2.04],[109.87,-2.77]]);
    lad.man.position.set(x,.009+.039*hurry*Math.abs(Math.sin(phase)),z);
    lad.man.rotation.y=1.674-1.191*hurry-.586*pass+1.761*ease(108.43,109.87,t)+.145*Math.sin(phase)*hurry;
    stride(lad,phase,.926*hurry);
    const lift=ease(101.63,102.56,t)-ease(104.39,105.29,t);
    const call=spread*(1-ease(107.77,108.79,t));
    const quiet=state.reply==='quiet'?ease(.19,1.49,age):0;
    const lean=.071+.194*hurry+.024*Math.sin(3.7*c)-.066*hear;
    lad.turn('spine',lean,.37*hurry+.077*Math.cos(phase)*hurry,-.079*lift);
    lad.turn('chest',-.017,.36*hurry+.19*lift+.3*call,.075*hurry*Math.sin(phase));
    const arm=ease(101.82,102.8,t)-ease(104.17,105.19,t);
    lad.turn('upperL',-.19-.56*Math.sin(phase)*hurry,0,.174);
    lad.turn('armL',-.36-.89*hurry-.38*quiet,-.21);
    lad.turn('upperR',-.21+.48*Math.sin(phase)*hurry*(1-arm)-1.06*lift-.827*call,0,-.216-.44*lift);
    lad.turn('armR',-.43-.71*hurry-.48*arm-.618*call,.29*arm,.35*call);
    lad.turn('handR',-.24*arm,.4*arm+.36*call,-.25*arm);
    grip(lad,'L',.54);grip(lad,'R',.67-.59*arm-.41*call);
    door.set(centre(54)-2.7,1.63,53.7);
    target.copy(eye).lerp(door,spread).lerp(door.set(x,0,z+.763),quiet);
    follow(lad,target,lean,.06,c);
    for(const [i,r] of [neighbour,guest].entries()){
      const h=i?72.71:53.73;
      const look=(i?ease(109,112,t):ease(99.4,102,t))*(1-ease(113.2,114,t));
      const f=(i?-1:1),a=.039*Math.sin(c*1.79+i)+.131*look;
      const relay=i?0:spread*ease(1.46,2.52,age)*(1-ease(2.744,3.63,age));
      r.man.position.set(centre(h)-f*2.745,.016,h);
      r.man.rotation.y=f*(1.777+.11*look)-.094*relay;
      stride(r,c*.81+i,.032);
      r.turn('spine',a,-f*.29*relay,.067*Math.sin(c*1.35+i));
      r.turn('chest',.029*Math.cos(c*2.1),f*(.17*look-.41*relay));
      r.turn('upperL',-.28-.17*look+.061*Math.sin(2.1*c),0,.31);
      r.turn('armL',-.33-.239*look);
      r.turn('upperR',-.22-.721*relay+.054*Math.sin(2.5*c),0,-.19-.57*relay);
      r.turn('armR',-.54-.446*relay);
      r.turn('handR',-.119-.308*relay,.104*relay,.07);
      grip(r,'R',.37-.28*relay);grip(r,'L',i?.28:.88);
      target.copy(eye).lerp(lad.man.position,relay).setY(eye.y-.57*relay);
      follow(r,target,a,1-.92*look,c+2.4*i);
      if(!i){
        // The grip moves. Gravity holds the lantern under the bail.
        r.bones.handL.getWorldQuaternion(rotation);
        bail.quaternion.copy(rotation.invert());
        bail.rotateZ(.094*Math.cos(c*2.12)+.141*relay);
        bail.rotateX(.063*Math.sin(c*1.67)-.156*relay);
      }
    }
    const wagon=cart(t,c,eye);
    const pet=dog(t,c);
    const shadow=(i:number,x:number,z:number,w:number,d:number)=>shade.setMatrixAt(i,m.makeScale(w,1,d).setPosition(x,.026,z));
    [lad,neighbour,guest].forEach((r,i)=>shadow(i,r.man.position.x,r.man.position.z,1.14,1.15));
    shadow(3,wagon.x,wagon.z,2.28,3.36);shadow(4,centre(wagon.z-3)-2.14,wagon.z-3,1.84,3.85);
    shadow(5,pet.x,pet.z,1.31,1.06);
    shade.instanceMatrix.needsUpdate=true;
  };
}
