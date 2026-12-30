import * as T from 'three';
import { buildPeople } from '../field3d/room/people';
import { batch, box, cable, disc, enamel, group, painted, part, ring, type XYZ } from '../gagarin-1961/workshop';

// A single still study of the clothing. Rest geometry and the ordinary head
// come from the shared human builder. No named face or animated external actor.
export function stairsStudy(){
  const body=buildPeople([{id:'neutral-sk1',space:'deck',note:{text:'Реконструкция чехла СК-1',evidence:'reconstruction',basis:'Фототаблица Н. Пилле, № 73, 74 и 90',provenance:[]},dress:'tunic-1914',height:1.7,pose:'stand',at:[0,0],
    turn:0,wears:{kit:'off',hands:'mittens'}}],{year:1961})!;
  const geo=body.mesh.geometry.clone(),bone=geo.getAttribute('aBone'),pos=geo.getAttribute('position');
  body.dispose();
  const root=new T.Group(),cloth=new T.Group();
  const orange=enamel(0xe05213,0,.86),joint=enamel(0xac3c12),belt=enamel(0x61483a),
    grey=enamel(0x333533),helmet=enamel(0xf1eee1,.04,.32),metal=enamel(0xaaaa9b,.66,.34);
  const shoulder=[new T.Vector3(-.185,1.375,0),new T.Vector3(.185,1.375,0)];
  const down=new T.Vector3(0,-1,0);
  const elbow=[new T.Vector3(-.394,1.189,-.10),new T.Vector3(.422,1.44,-.115)];
  const wrist=[new T.Vector3(-.561,1.068,-.241),new T.Vector3(.439,1.696,-.145)];
  const arm=elbow.map((v,i)=>new T.Quaternion().setFromUnitVectors(down,v.clone().sub(shoulder[i]).normalize()));
  const lower=elbow.map((v,i)=>new T.Quaternion().setFromUnitVectors(down,wrist[i].clone().sub(v).normalize()));
  const easeStep=(y:number)=>1-T.MathUtils.smoothstep(y,.1,.92);
  const colour=new T.Color(),at=new T.Vector3(),rgb=geo.getAttribute('color');
  for(let n=0;n<pos.count;n++){
    const b=bone.getX(n);
    at.fromBufferAttribute(pos,n);
    const y=at.y;
    if(b===1)continue;
    const boot=b>=11||(b===7||b===9)&&y<.27;
    const glove=(b===3||b===5)&&y<.85;
    colour.set(boot?0x3c302a:glove?0xe0d6bb:0xf45b13);
    const fold=.007*Math.sin(y*69+at.z*44)+.004*Math.cos(y*154+at.x*27);
    const padding=1.10+fold*2;
    if(b>=2&&b<=5){
      const k=b<4?0:1,sign=k?1:-1;
      const top=b%2===0;
      const centre=(top?.182:.22)*sign;
      at.x=(at.x-centre)*(glove?1.06:1.23+fold*4);
      at.y-=top?1.375:1.085;
      at.z*=1.14+fold*3;
      at.applyQuaternion(top?arm[k]:lower[k]).add(top?shoulder[k]:elbow[k]);
    }else if(!boot){
      at.x*=b===10?.94:padding;
      at.z*=b===10?.88:padding+.13;
    }else at.x*=1.09;
    if(b===10){at.x*=.85;at.z*=.83;}
    if((b===8||b===9||b===12))at.z+=.18*easeStep(y);
    pos.setXYZ(n,at.x,at.y,at.z);
    colour.multiplyScalar(boot?.84:.96+fold*9);
    rgb.setXYZ(n,colour.r,colour.g,colour.b);
  }
  geo.computeVertexNormals();
  const fabric=part(root,new T.MeshStandardMaterial({vertexColors:true,roughness:.86,side:T.DoubleSide}),geo,0,0,0);
  fabric.castShadow=fabric.receiveShadow=true;
  function ball(mat:T.Material,x:number,y:number,z:number,a:number,b:number,c:number){
    const m=part(cloth,mat,new T.SphereGeometry(1,32,24),x,y,z);
    m.scale.set(a,b,c);return m;
  }
  for(const k of [0,1]){
    ball(orange,...shoulder[k].toArray(),.087,.081,.083);
    ball(joint,...elbow[k].toArray(),.068,.069,.071);
    const sign=k?1:-1;
    for(const [j,y] of [.018,0,-.015].entries()){
      const c=wrist[k].clone().add(new T.Vector3(0,y,0).applyQuaternion(lower[k]));
      disc(cloth,j===1?metal:grey,...c.toArray(),.058,.016,36).quaternion.copy(lower[k]).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI/2));
    }
    for(const dz of [-1,1]){
      const path:XYZ[]=[[.115*sign,1.063,.114*dz],[.133*sign,1.235,.112*dz],[.13*sign,1.395,.091*dz],[.125*sign,1.447,0]];
      cable(cloth,belt,.016,path);
      box(cloth,metal,.127*sign,1.226,.12*dz,.047,.062,.02,.004);
      box(cloth,grey,.127*sign,1.228,.133*dz,.032,.033,.007);
    }
    disc(cloth,grey,sign*.097,.28,k?.153:0,.077,.031).rotation.x=Math.PI/2;
    const front=k?.105:.009;
    ball(orange,sign*.098,.462,front,.083,.091,.085);
    for(let j=0;j<6;j++){
      const y=.34+j*.067;
      const seam=ring(cloth,j===4?joint:orange,sign*.098,y,k?.18*easeStep(y):.004,.075+.005*Math.sin(3*j),.006);
      seam.rotation.set(Math.PI/2+.11*Math.sin(j*2),.08,.12*j);
    }
    for(let j=0;j<2;j++){
      const y=1.09+j*.2;
      cable(cloth,belt,.015,[[.115*sign,y,.122],[.043*sign,y-.06,.139],[.015*sign,y-.092,.14]]);
    }
  }
  for(const [y,r,m] of [[1.02,.167,belt],[1.44,.15,grey],[1.46,.151,metal],[1.476,.147,grey]] as const){
    disc(cloth,m,0,y,0,r,.022,56).rotation.x=Math.PI/2;
  }
  for(let j=0;j<9;j++){
    const seam=ring(cloth,orange,0,1.07+j*.033,0,.143,.01);
    seam.scale.set(1.13,.84,1);seam.rotation.set(Math.PI/2+.076*Math.sin(j*2),.14,.006*j);
  }
  cable(cloth,joint,.009,[[0,1.04,.132],[0,1.22,.145],[0,1.456,.117]]);
  const cap=ball(helmet,0,1.59,0,.158,.17,.169);
  cap.rotation.x=.1;
  const lens=enamel(0x243337,.59,.17);
  ball(grey,0,1.574,-.112,.144,.13,.083);
  ball(lens,0,1.572,-.119,.14,.119,.089);
  ring(cloth,metal,0,1.57,-.152,.118,.008).scale.x=1.12;
  for(const k of [-1,1]){
    disc(cloth,metal,k*.154,1.57,.001,.046,.022).rotation.y=Math.PI/2;
    disc(cloth,helmet,k*.168,1.57,.001,.034,.021).rotation.y=Math.PI/2;
  }
  const letters=painted(512,130,c=>{
    c.fillStyle='#eeede6';c.fillRect(0,0,512,130);c.fillStyle='#aa291c';
    c.textAlign='center';c.font='bold 96px serif';c.fillText('С С С Р',256,101);
  });
  box(cloth,enamel(0xffffff,0,.5,letters),0,1.704,-.128,.149,.039,.007,.002).rotation.set(.61,Math.PI,0);
  cable(cloth,grey,.019,[[.1,1.445,.053],[.22,1.36,.093],[.25,1.127,.18],[.132,1.02,.103]]);
  batch(cloth);root.add(cloth);
  group(root,0,1.58,-.083).name='portrait-port';
  root.name='СК-1 · статическая реконструкция';
  return root;
}
