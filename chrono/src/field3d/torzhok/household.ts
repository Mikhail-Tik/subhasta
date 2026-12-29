import * as T from 'three';
import { Batch } from './work';
import { carried } from './gesture';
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
  clay.line([[-.042,.134,0],[-.135,.135,0],[-.131,.068,0],[-.068,.042,0]],.011,glaze);
  for(const y of [.053,.069,.102])clay.add(new T.TorusGeometry(y>.08?.08:.087,.0023,6,28),rim,[0,y,0],[Math.PI/2,0,0]);
  const pot=clay.finish(root,undefined,false);
  cup.stick([0,0,0],[0,.009,0],.084,0xcaa983,.095,24);
  cup.stick([0,.009,0],[0,.078,0],.033,0xbdb0a1,.059,24);
  cup.stick([0,.078,0],[0,.079,0],.053,0x61361b,.053,24);
  cup.add(new T.TorusGeometry(.026,.005,6,18),rim,[.06,.047,0]);
  const china=cup.finish(root,undefined,false);
  china.position.set(-1.152,1.083,-7.071);
  stream.stick([0,0,0],[0,1,0],.0038,0xae6426,.003);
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
  const vertical=new T.Vector3(0,1,0);
  return (t:number,c:number,eye:T.Vector3,n:Reaction)=>{
    const r=wife.man, enter=ease(53.51,58.84,t);
    const walk=ease(53.52,54.1,t)-ease(58.1,58.96,t);
    const heard=ease(.19,1.43,n.answer), grief=ease(.15,.94,n.battle);
    const pour=ease(59.26,61.66,t)*(1-ease(63.27,64,t)),carry=ease(57,59.03,t)*(1-ease(2,3.41,n.desk));
    const step=2*Math.PI*t;
    r.position.set(track(t,[[19,.69],[45,.794],[53.49,.794],[54.95,.097],[56.19,.027],[57.39,-.83],[58.94,-1.62],[63,-1.62],[64,-1.881],[66,-1.91]]),
      .333+.034*walk*Math.abs(Math.sin(step)),track(t,[[18,-4.932],[24,-4.584],[46,-4.836],[53.68,-4.836],[55,-5.29],[56.51,-6.329],[58.72,-6.546],[63,-6.546],[64,-6.675],[66,-6.675]]));
    r.rotation.y=track(t,[[51,-.39],[54,-2.05],[55.57,-3.13],[57.69,-1.81],[59.13,-3.61],[65,-3.61]])-.439*heard;
    const lean=.104+.017*Math.sin(c*1.85)+.197*pour+.123*grief;
    stride(wife,step,.73*walk);
    wife.turn('spine',lean*.62,-.093,.029);
    wife.turn('chest',lean*.38,.083*heard);
    v.copy(eye).lerp(w.set(-1.16,1.14,-7.07),pour).lerp(w.set(-2.27,1.795,-7.5),grief*.59);
    follow(wife,v,lean,walk*.62+.12,c,1.641);
    const wring=.049*Math.sin(c*2.75);
    wife.turn('upperR',-.22,0,-.14);wife.turn('armR',-1.28,.26);
    wife.turn('upperL',-.25,0,.18);wife.turn('armL',-1.26,-.34);
    const foldUp=ease(.21,1.26,n.answer);
    grip(wife,'L',.69);grip(wife,'R',.72);
    const goal=r.localToWorld(v.set(-.165,1.098+wring,.215));
    goal.lerp(w.set(-1.496,1.213+.221*pour,-6.831-.099*pour),carry);
    goal.lerp(r.localToWorld(w.set(-.049,1.182+.08*grief,.219)),heard);
    reach(wife,'R',goal,1);
    reach(wife,'L',r.localToWorld(v.set(.174-.134*foldUp,1.12-wring+.237*foldUp,.197)),1);
    left(v,.206,.718,.012);
    right(w,-.206,.718,.012);
    cloth.position.lerpVectors(w,v,.5);
    cloth.quaternion.copy(r.quaternion);
    cloth.rotation.z+=.16*Math.sin(c*2.71)*(1-enter);
    cloth.position.z+=.042*(1-enter);
    cloth.scale.x=1-.58*enter;cloth.visible=t<56.3;
    fold.visible=enter>0;
    fold.position.copy(v);fold.quaternion.copy(r.quaternion);
    fold.scale.setScalar(enter);
    pot.visible=china.visible=t>=53.92&&t<66;
    pot.position.set(-1.427,1.09,-7.035).lerp(w.add(v.set(.109,.016,-.022)),carry);
    pot.rotation.z=-.772*pour;
    const tip=pot.localToWorld(v.set(.156,.142,0));
    tea.visible=pot.visible&&pour>.674;
    if(tea.visible){
      tea.position.copy(china.position);tea.position.y+=.079;
      tip.sub(tea.position);
      tea.scale.y=tip.length();
      tea.quaternion.setFromUnitVectors(vertical,tip.normalize());
    }
  };
}
