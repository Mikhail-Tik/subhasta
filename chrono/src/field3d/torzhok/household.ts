import * as T from 'three';
import { Batch } from './work';
import { carried,grasp } from './gesture';
import { grip, type Walker } from './people';
import type { Reaction } from './news';
import { stride, follow } from './meet';
import { reach } from './reach';
import { ease, track } from './route';

export function hearth(root:T.Group,wife:Walker) {
  const clay=new Batch(),cup=new Batch(),lace=new Batch(),letter=new Batch(),stream=new Batch();
  const glaze=0x5a4737,rim=0xbda372;
  clay.add(new T.LatheGeometry([[0,0],[.064,0],[.074,.012],[.089,.067],[.078,.116],[.053,.14],[.046,.15],[0,.15]].map(([x,y])=>new T.Vector2(x,y)),28),glaze);
  clay.oval([0,.153,0],[.059,.014,.059],0x9b764f);
  clay.oval([0,.172,0],[.018,.014,.018],rim);
  clay.line([[.054,.041,0],[.093,.057,0],[.128,.129,0],[.156,.142,0]],.016,glaze);
  clay.line([[-.042,.134,0],[-.158,.147,0],[-.156,.049,0],[-.068,.042,0]],.011,glaze);
  for(const y of [.053,.069,.102])clay.add(new T.TorusGeometry(y>.08?.08:.087,.0023,6,28),rim,[0,y,0],[Math.PI/2,0,0]);
  const pot=clay.finish(root,undefined,false);
  cup.stick([0,0,0],[0,.009,0],.084,0xcaa983,.095,24);
  cup.stick([0,.009,0],[0,.078,0],.033,0xbdb0a1,.059,24);
  cup.stick([0,.078,0],[0,.079,0],.053,0x61361b,.053,24);
  cup.add(new T.TorusGeometry(.026,.005,6,18),rim,[.06,.047,0]);
  const china=cup.finish(root,undefined,false);
  china.position.set(-1.455,1.083,-7.21);
  // The upper lip feeds a short arc, then gravity narrows the flow.
  const tube=new T.PlaneGeometry(1,1,9,21);
  stream.add(tube,0xb37337);
  const tea=stream.finish(root,undefined,false);
  // A folded towel, embroidered at both selvedges.
  const towel=new T.PlaneGeometry(1,1,30,23), p=towel.attributes.position;
  for(let j=0;j<=23;j++)for(let i=0;i<=30;i++){
    const u=i/30-.5,v=j/23;
    p.setXYZ(j*31+i,.327*u*(1+.36*v),-.35*v-.48*(.25-u*u)*(.62-v*.26),
      .016*Math.cos(42*u+v)+.015*Math.sin(15*u-2*v)+.021*v);
  }
  towel.computeVertexNormals();
  lace.add(towel,0xd4c3a4);
  const g=lace.geometry(),col=g.attributes.color;
  for(let j=0;j<p.count;j++){
    const row=Math.floor(j/31);
    if(row===19||row===21||row===17&&j%3)col.setXYZ(j,.35,.045,.018);
  }
  const cloth=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.96}));
  root.add(cloth);
  letter.box([0,0,0],[.106,.076,.012],0xd8bc8c);
  letter.box([0,0,.009],[.009,.077,.003],0x875236);
  letter.oval([0,-.006,.014],[.011,.012,.004],0x842917);
  const fold=letter.finish(root,undefined,false);
  const v=new T.Vector3(),w=v.clone(),right=carried(wife,'handR'),left=carried(wife,'handL');
  const fingers=grasp(wife,'R'),pad=grasp(wife,'L');
  const spout=new T.Vector3(.156,.142,0),tip=v.clone(),base=v.clone(),hold=v.clone();
  const water=tea.geometry.attributes.position;
  tea.frustumCulled=false;
  tea.material.side=T.DoubleSide;
  const sleeve=v.clone();
  const handle=new T.Vector3(-.15,.088,0);
  return (t:number,c:number,eye:T.Vector3,n:Reaction)=>{
    const r=wife.man, enter=ease(53.51,58.84,t);
    const makeWay=ease(42.19,45.67,t)-ease(51.43,53.227,t);
    const aside=ease(43.85,46.57,t)-ease(52.05,53.44,t);
    const notice=ease(42.36,44.28,t)-ease(46.16,48.61,t);
    const walk=ease(53.52,54.1,t)-ease(58.1,58.96,t);
    const heard=ease(.19,1.43,n.answer), grief=ease(.15,.94,n.battle);
    const pour=ease(59.93,61.34,t)-ease(63.15,63.82,t);
    const carry=ease(58.81,60.39,t)-ease(63.28,63.96,t);
    const ready=ease(57.64,58.81,t)*(1-ease(.04,1.32,n.desk));
    const lid=ease(58.51,59.68,t)*(1-ease(63.44,63.98,t));
    const step=2*Math.PI*t;
    r.position.set(track(t,[[19,.69],[45,.794],[53.49,.794],[54.95,.097],[56.19,.027],[57.39,-.83],[58.94,-1.667],[63,-1.684],[64,-1.715],[65,-1.839],[66,-1.91]]),
      .333+.034*walk*Math.abs(Math.sin(step)),track(t,[[18,-4.932],[24,-4.584],[46,-4.836],[53.68,-4.836],[55,-5.29],[56.51,-6.329],[58.72,-6.688],[63,-6.682],[64,-6.684],[66,-6.675]]));
    r.rotation.y=track(t,[[51,-.39],[54,-2.05],[55.57,-3.13],[57.69,-1.81],[59.13,-3.39],[63.91,-3.45],[65,-3.756]])-.439*heard;
    r.position.x+=.082*aside;
    r.position.z-=.294*makeWay;
    r.rotation.y-=.723*makeWay+.313*aside;
    const lean=.104+.088*notice+.017*Math.sin(c*1.85)+.132*carry+.123*grief;
    stride(wife,step,.73*walk+.283*(ease(42.51,43.34,t)-ease(45.35,46.57,t)));
    wife.turn('spine',lean*.62,-.093,.029);
    wife.turn('chest',lean*.38,.083*heard);
    v.copy(eye).lerp(w.set(-1.39,1.14,-7.18),carry).lerp(w.set(-2.27,1.795,-7.5),grief*.59);
    v.y-=.772*notice;
    v.lerp(w.set(.25,1.31,-6.26),ease(48.88,50.41,t)-ease(52.54,53.46,t));
    follow(wife,v,lean,walk*.62+.072,c,1.641);
    const wring=.049*Math.sin(c*2.75);
    wife.turn('upperR',-.22,0,-.14);wife.turn('armR',-1.28,.26);
    wife.turn('upperL',-.25,0,.18);wife.turn('armL',-1.26,-.34);
    const foldUp=ease(.21,1.26,n.answer);
    grip(wife,'L',.69);grip(wife,'R',.72);
    wife.turn('handR',.031-.28*lid,-.31+.34*lid,.18-.34*carry);
    wife.turn('handL',.25+.379*lid,-.516,.19);
    const goal=r.localToWorld(v.set(-.165,1.098+wring,.215));
    goal.lerp(r.localToWorld(w.set(-.049,1.182+.08*grief,.219)),heard);
    reach(wife,'R',goal,1);
    reach(wife,'L',r.localToWorld(v.set(.174-.15*foldUp,1.09-wring+.147*foldUp,.197)),1);
    // Close her hand around the edge beside the hinge. Leave her other
    // hand free to gather the towel while the dispatch bag passes.
    const holdDoor=ease(42.74,44.18,t)-ease(51.76,53.19,t);
    if(holdDoor){
      wife.turn('handL',.108,-.091,-.463*holdDoor);
      pad(w.set(.566,1.633+.081*aside,-5.132),holdDoor,.27+.46*makeWay);
      reach(wife,'R',r.localToWorld(v.set(-.133,1.064+.207*makeWay,.206)),holdDoor);
    }
    pot.visible=china.visible=t>=53.92&&t<66;
    // Handle to her right, thumb over the ear. The second hand crosses
    // later. Tilt around the lip, keeping the stream over the same bowl.
    pot.rotation.set(.057*carry,.673+.769*carry,-.792*pour,'YXZ');
    base.set(-1.296,1.093,-7.034);
    tip.set(-1.46,1.292+.014*pour,-7.151);
    pot.position.copy(base).lerp(tip.sub(v.copy(spout).applyQuaternion(pot.quaternion)),carry);
    pot.position.y+=.048*Math.sin(Math.PI*carry);
    fingers(pot.localToWorld(hold.copy(handle)),ready,.54+.59*ready);
    pad(pot.localToWorld(hold.set(-.008,.176,-.018)),lid,.56-.103*lid);
    left(v,.206,.718,.012);
    right(w,-.206,.718,.012);
    cloth.position.lerpVectors(w,v,.5-.493*holdDoor);
    cloth.position.z+=.041*holdDoor;
    cloth.quaternion.copy(r.quaternion);
    cloth.rotation.z+=.16*Math.sin(c*2.71)*(1-enter);
    cloth.position.z+=.042*(1-enter);
    cloth.scale.x=1-.58*enter-.489*holdDoor;cloth.visible=t<56.3;
    // Retrieve the folded letter after setting the pot down.
    const letterOut=ease(.95,1.78,n.desk);
    fold.visible=letterOut>0;
    sleeve.copy(v).lerp(r.localToWorld(hold.set(.154,.99,.129)),1-letterOut);
    fold.position.copy(sleeve);fold.quaternion.copy(r.quaternion);
    fold.scale.setScalar(letterOut);
    const flow=ease(60.98,61.24,t)-ease(63.26,63.44,t);
    tea.visible=flow>0;
    if(tea.visible){
      pot.localToWorld(tip.copy(spout));
      for(let j=0;j<=21;j++){
        const u=j/21,a=.39*u+.61*u*u;
        const r=(.0074-.0037*u+.00059*Math.cos(24*u-17*c))*flow;
        for(let i=0;i<=9;i++){
          const phi=i*Math.PI*2/9;
          water.setXYZ(10*j+i,tip.x+.006*u+.0015*Math.sin(8*u-6*c)+r*Math.cos(phi),
            tip.y+(china.position.y+.077-tip.y)*a,tip.z-.066*u+r*Math.sin(phi));
        }
      }
      water.needsUpdate=true;
      tea.geometry.computeVertexNormals();
    }
  };
}
