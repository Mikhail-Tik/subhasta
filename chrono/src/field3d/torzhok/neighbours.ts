import * as T from 'three';
import { person } from '../courier/portrait';
import type { Wardrobe } from '../courier/skins';
import { hearth } from './household';
import { grip } from './people';
import { lamplight } from './cloth';
import { Batch } from './work';
import { follow, stride } from './meet';
import { ease, mix, route, track } from './route';
import { reach } from './reach';
import type { Walker } from './people';

function kerchief(r:Walker) {
  const b=new Batch(), dress=new Batch();
  b.oval([0,1.704,.026],[.11,.087,.122],0xa8744c,[-.46,0,.18]);
  b.oval([0,1.658,-.042],[.115,.13,.081],0x853828);
  b.oval([-.054,1.562,.11],[.042,.047,.031],0x9b5931);
  b.line([[.076,1.699,.105],[.085,1.598,.071],[-.036,1.553,.116],[-.112,1.48,.096]],.022,0xae7548);
  b.line([[-.084,1.7,.106],[-.08,1.604,.089],[-.038,1.557,.107]],.027,0xc0915d);
  r.attach('skull',b.finish(new T.Group(),undefined,false));
  const g=new T.PlaneGeometry(1,1,70,16), v=g.attributes.position;
  for(let j=0;j<=16;j++)for(let i=0;i<=70;i++) {
    const a=i*Math.PI/35,t=j/16;
    const w=.181+t*.184+.017*Math.cos(a*18+t*4);
    v.setXYZ(j*71+i,Math.sin(a)*w,1.159-t*1.048+.022*Math.sin(5*a+t),Math.cos(a)*w*.853);
  }
  g.computeVertexNormals();
  dress.add(g,0x6b3729);
  for(let i=-6;i<=6;i++){
    const x=i*.019;
    dress.line([[x,1.075,.16],[x*1.6,.796,.252],[x*1.79,.278,.332+.014*Math.cos(i*1.5)]],.026,i%3?0xaa9473:0x998362,9);
  }
  r.attach('pelvis',dress.finish(new T.Group(),undefined,false));
  const shawl=new Batch();
  for(const s of [-1,1])for(let j=0;j<11;j++){
    const d=j*.012;
    shawl.line([[s*(.081+d),1.469,.016],[s*(.081+d),1.36,.116],[s*.013,1.25-d,.154]],.018,j%4?0x40536b:0xd0a967,9);
  }
  r.attach('chest',shawl.finish(new T.Group(),undefined,false));
}

function pail(parent:T.Group){
  const bucket=new Batch();
  bucket.stick([0,-.454,0],[0,-.196,0],.117,0x795435,.148,18);
  for(const h of [-.412,-.259,-.19]) bucket.stick([0,h-.01,0],[0,h,0],.176+.12*h,0x312821,.176+.12*h,18);
  bucket.stick([0,-.194,0],[0,-.187,0],.129,0x6b8185,.129,20);
  bucket.line([[-.149,-.24,0],[-.11,-.063,0],[0,0,0],[.113,-.06,0],[.151,-.24,0]],.008,0x382419);
  return bucket.finish(parent,undefined,false);
}

export function neighbours(root:T.Group,assets:Wardrobe,shared:T.Group){
  function make(id:number,coat:number,name:string){
    const r=person(assets,id,id===4?'bare':'cap',coat,id===6?0x3a3230:0x3d3f46);
    lamplight(r);
    r.man.name=name;
    root.add(r.man);
    return r;
  }
  const wife=make(4,0xddd0b2,'keeper-wife'), kid=make(7,0x617350,'torzhok-groom');
  const smith=make(6,0x706855,'wheelwright'), ostler=make(3,0x825133,'ostler');
  const leader=make(9,0x583624,'teamster');
  kerchief(wife);
  kid.man.scale.set(.81,.84,.81);
  const water=pail(root);
  const hammer=new Batch();
  hammer.stick([-.217,.706,-.15],[-.217,.706,.147],.014,0x875731);
  hammer.box([-.217,.713,.146],[.056,.124,.06],0x4a4544);
  smith.attach('handR',hammer.finish(new T.Group(),undefined,false));
  const apron=new Batch();
  apron.box([0,1.185,.138],[.312,.44,.027],0x55331f,[-.059,0,0]);
  for(const s of [-1,1]) apron.line([[s*.142,1.318,.153],[s*.105,1.428,.078],[s*.081,1.46,-.005]],.014,0x402415);
  smith.attach('chest',apron.finish(new T.Group(),undefined,false));
  const tie=new Batch();
  tie.line([[0,0,0],[-.1,-.12,.04],[-.12,-.45,.046],[.122,-.386,.13],[0,0,0]],.019,0x603621);
  const loop=tie.finish(root,undefined,false);
  const goal=new T.Vector3();
  const log=new Batch(true);
  log.stick([2.836,0,-4.054],[2.795,.564,-4.117],.283,0x56361f,.249,26);
  log.stick([2.795,.564,-4.117],[2.795,.579,-4.117],.241,0xbb8752,.238,28);
  for(let i=0;i<29;i++){
    const a=i*2*Math.PI/29;
    log.stick([2.836+.271*Math.cos(a),.026,-4.054+.271*Math.sin(a)],[2.795+.241*Math.cos(a),.558,-4.117+.241*Math.sin(a)],.024,i%3?0x3d271c:0x684734,.019,5);
  }
  for(let i=1;i<7;i++)log.add(new T.TorusGeometry(.034*i,.002,4,27),0x61381d,[2.795,.58,-4.117],[1.57,0,0]);
  log.finish(root,undefined,false);
  grip(smith,'R',1);grip(kid,'L',.96);
  const home=hearth(shared,wife);
  const work=(t:number,clock:number,eye:T.Vector3,bit:T.Vector3) => {
    // Faces follow the traveller. The hands finish the job even when the
    // traveller stops for a long time between the well and the porch.
    const s=Math.sin(clock*1.55), look=ease(12,19,t)*(1-ease(46,51,t));
    const breath=.012*Math.cos(2*clock), attentive=look*(.76+.21*Math.sin(clock*.81));
    // The boy carries the bucket by the bail. A slower pendulum follows his hand.
    const wave=clock*.36-.82, across=Math.sin(wave), h=Math.cos(wave);
    const speed=Math.abs(h), beat=clock*6.38;
    kid.man.position.set(-7.03+across*1.62,.024+speed*.021*(1+Math.cos(2*beat)),6.91+.69*h);
    kid.man.rotation.y=Math.atan2(h,-.39*across);
    stride(kid,beat,speed);
    kid.turn('spine',.09+breath,.11*Math.sin(beat),-.106);
    kid.turn('upperL',-.12+.116*Math.sin(beat),0,.374);
    kid.turn('armL',-.29);
    kid.turn('upperR',-.18-.44*Math.sin(beat),.058,-.4);
    kid.turn('armR',-.48);
    follow(kid,eye,.09,.54-.5*attentive,clock,1.36);
    kid.bones.d31L.getWorldPosition(water.position);
    water.rotation.set(.126*Math.sin(beat-.5),wave,.06*Math.sin(2*wave));
    const pause=ease(38.6,42,t)*(1-ease(46.51,48.2,t));
    smith.man.position.set(2.805,-.333,-4.159);
    smith.man.rotation.y=-2.29;
    const strike=.5-.5*Math.cos(6.53*clock);
    const stoop=.691+breath-.13*strike-.16*pause;
    smith.turn('spine',stoop*.46,.061);
    smith.turn('chest',stoop*.54,.03,.092);
    smith.turn('thighR',-.88);smith.turn('shinR',1.51);
    smith.turn('thighL',-1.44);smith.turn('shinL',1.71);
    smith.turn('upperR',-.12+.25*s,.08,-.18);
    smith.turn('armR',-.91+.298*s);
    smith.turn('upperL',-.11,-.21,.39);
    smith.turn('armL',-1.29);
    follow(smith,eye,stoop,.85-.77*pause,clock);
    reach(smith,'R',goal.set(2.417,1.001+.326*strike,-4.563+.126*strike),1);
    reach(smith,'L',goal.set(2.613,.826,-4.766),1);
    smith.turn('handR',-.59+.41*strike,.23);
    ostler.man.position.set(-7.69,.018,-1.382);
    ostler.man.rotation.y=2.76;
    const pull=Math.cos(clock*1.713);
    ostler.turn('spine',.074+breath,.12*pull);
    ostler.turn('chest',.089+.069*pull,.218);
    ostler.turn('upperR',-.71-.35*pull,-.18,-.24);
    ostler.turn('armR',-.844-.28*pull,.15);
    ostler.turn('upperL',-.61+.18*s,.07,.51);
    ostler.turn('armL',-.77);
    stride(ostler,.3,.35);
    follow(ostler,eye,.16,.73-.65*attentive,clock);
    ostler.bones.d31R.getWorldPosition(loop.position);
    loop.rotation.x=.27*pull;
    loop.rotation.z=.16*s;
    leader.man.position.copy(bit);
    leader.man.position.x+=.59;
    leader.man.position.z+=.46;
    leader.man.position.y=.022+.023*Math.sin(12.6*clock);
    leader.man.rotation.y=.22;
    leader.turn('spine',.097+breath);
    leader.turn('upperR',-.44,0,-.62);
    leader.turn('armR',-1.3);
    leader.turn('upperL',.39*Math.sin(6.3*clock),0,.22);
    leader.turn('armL',-.54);
    stride(leader,6.3*clock,.71);
    follow(leader,eye,.097,.52-.44*attentive,clock);
    reach(leader,'R',goal.copy(bit),.9);
    return leader.bones.d31R.getWorldPosition(goal);
  };
  return {home,work};
}

// The dog checks at the hoofbeats, then slips out between the rail and the gate.
export function yardDog(root:T.Group,street=false){
  const body=new Batch(), head=new Batch(), tail=new Batch(), dog=new T.Group();
  const brown=0x885233,dark=0x302019;
  body.oval([0,.467,0],[.127,.158,.33],brown);
  body.oval([0,.468,.02],[.142,.135,.194],0x513323);
  body.oval([0,.569,.257],[.109,.191,.099],brown,[.51,0,0]);
  head.oval([0,0,0],[.109,.106,.133],brown);
  head.oval([0,-.028,.144],[.069,.052,.101],0x977251);
  head.oval([0,-.023,.231],[.046,.027,.037],0x251915);
  for(const s of [-1,1]){
    head.oval([s*.051,.016,.115],[.015,.016,.015],0x171413);
    head.oval([s*.083,.071,-.025],[.041,.099,.048],dark,[-.29,0,-s*.234]);
  }
  tail.line([[0,0,0],[0,.049,-.225],[0,.229,-.314],[0,.297,-.273]],.029,brown,10);
  body.finish(dog,undefined,false);
  const face=head.finish(dog,undefined,false), brush=tail.finish(dog,undefined,false);
  brush.position.set(0,.488,-.248);
  const paws=[-1,1,-1,1].map((s,i)=>{
    const leg=new Batch();
    leg.oval([0,-.1,0],[.046,.151,.062],brown,[-.19,0,0]);
    leg.stick([0,-.18,.024],[0,-.397,0],.031,0xba9264,.022);
    leg.oval([0,-.404,.024],[.034,.038,.058],0xcba776);
    const mesh=leg.finish(dog,undefined,false);mesh.position.set(s*.086,.43,i>=2?.211:-.183);return mesh;
  });
  root.add(dog);
  return (t:number,c:number)=>{
    const run=street?ease(105.4,106.4,t)*(1-ease(111.87,113.39,t)):1-ease(10.2,11.83,t);
    dog.position.set(track(t,[[0,1.84],[3.6,.87],[6,-.764],[7,-1.053],[11.9,-4.89],[18,-6.417]]),.014+.101*(ease(.88,1.32,t)-ease(4.11,4.49,t))+.045*run*Math.abs(Math.sin(c*7)),track(t,[[0,28.36],[3.1,21.54],[5,16.32],[7,11.729],[12,8.15],[18,7.8]]));
    dog.rotation.y=-3+.354*ease(.51,4.13,t)+.24*ease(7,8.21,t)+.59*ease(12,14,t);
    if(street){
      dog.position.set(track(t,[[96,-3.72],[105.83,-3.703],[106.82,-3.981],[108.6,-4.552],[110,-4.957],[113.1,-4.893]]),
        .019+.051*run*Math.abs(Math.sin(c*7)),track(t,[[96,58.8],[105.75,58.8],[107,60.69],[110,68.74],[113.43,75.41]]));
      dog.rotation.y=1.981*(1-ease(105.86,107,t))-.34*run-1.05*ease(112.1,113.51,t);
    }
    face.position.set(0,.709+.016*Math.sin(3*c),.359);
    face.rotation.set(-.18+.139*Math.sin(5.17*c),.37*Math.sin(c),.113*Math.cos(2*c));
    if(street)face.rotation.y+=.82*(ease(104,105.14,t)-ease(106.62,107.5,t));
    brush.rotation.y=.456*Math.sin(9*c);
    paws.forEach((o,i)=>{o.rotation.x=(i===0||i===3?1:-1)*.714*Math.sin(c*7)*run;});
    return dog.position;
  };
}

export function contact(root:T.Group) {
  const geom=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
  const ink=new T.ShaderMaterial({depthWrite:false,transparent:true,
    vertexShader:'varying vec2 st;void main(){ st=uv-.5;gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 st;void main(){gl_FragColor=vec4(.012,.007,.003,.67*exp(-dot(st,st)*18.));}'});
  const o=new T.InstancedMesh(geom,ink,4);
  o.frustumCulled=false;
  root.add(o);
  const m=new T.Matrix4(), yaw=new T.Matrix4();
  return (t:number)=>{
    const a=route(t);
    const x=mix(a.x,a.px,ease(26,29,t)),z=mix(a.z,a.pz,ease(26,29,t));
    o.setMatrixAt(0,m.makeScale(1.87,1,3.76).premultiply(yaw.makeRotationY(a.yaw)).setPosition(a.x,.029,a.z));
    o.setMatrixAt(1,m.makeScale(.908,1,1.16).setPosition(x,.032+a.floor,z));
    o.setMatrixAt(2,m.makeScale(1.12,1,.831).setPosition(2.71,.026,-4.13));
    o.setMatrixAt(3,m.makeScale(.95,1,.82).setPosition(-7.64,.027,-1.45));
    o.instanceMatrix.needsUpdate=true;
  };
}
