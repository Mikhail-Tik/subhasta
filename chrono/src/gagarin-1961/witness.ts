import * as T from 'three';
import { dress, skeleton, type Wardrobe } from './skins';
import { painted, part, randomSequence, tau, cable } from './workshop';

// The two figures are read from behind. The small changes in the pose are
// staging, not statements about the behaviour of the actual witnesses.
function cotton(){
  const rand=randomSequence(497);
  return painted(512,512,c=>{
    c.fillStyle='#c8b794';c.fillRect(0,0,512,512);
    for(let k=0;k<65;k++){
      c.save();c.translate(10+488*rand(),10+485*rand());c.rotate(rand()*tau);
      const r=3+12*rand();
      for(let j=0;j<3;j++){
        c.fillStyle=j%2?'#4d6057':'#727145';
        c.beginPath();c.ellipse(13,-r,r*.51,r*1.14,.46,0,tau);c.fill();c.rotate(2);
      }
      for(let j=0;j<6;j++){
        c.fillStyle=['#903c28','#a75a3d','#703729','#945433','#95402d','#814833'][j];
        c.beginPath();c.ellipse(0,-r*.56,.41*r,.65*r,.2,0,tau);c.fill();c.rotate(tau/6);
      }
      c.fillStyle='#e8c375';c.beginPath();c.arc(0,0,r*.32,0,tau);c.fill();c.restore();
    }
    for(let k=0;k<512;k+=2){
      c.fillStyle='#e4e6bc42';c.fillRect(0,k,512,1);
      c.fillStyle='#35221e2c';c.fillRect(k,0,1,512);
    }
  });
}

type Row=[number,number,number,number];
// A loft through measured levels on the skeleton in metres. The cloth
// flares, changes pleat depth and hangs away from the legs at its hem.
function tailoring(rows:Row[],pleats:number,amplitude:number,shift=0){
  const g=new T.PlaneGeometry(1,1,96,rows.length-1);
  const p=g.attributes.position;
  for(let j=0;j<rows.length;j++){
    const [y,w,d,z]=rows[j];
    for(let i=0;i<=96;i++){
      const a=i*tau/96,s=Math.sin(a),c=Math.cos(a);
      const crease=Math.cos(a*pleats+y*3+Math.sin(a*6+y*4));
      const fold=1+amplitude*(.5*crease-.44*Math.sin(17*a)+.35*Math.sin(9*a+y));
      const edge=shift*Math.max(0,1-3*j/rows.length)*Math.cos(4*a+.32);
      p.setXYZ(97*j+i,w*s*fold,y+edge,z+d*c*fold);
    }
  }
  g.computeVertexNormals();
  return g;
}

function witness(scene:T.Scene,a:Wardrobe,little:boolean){
  const body=a.person(true),rig=skeleton(body);
  const wool=little?0x7a3434:0x53473d;
  dress(body,{Face:[0xf3ddd2,'light',1,.27], Hands:[0xffeddf,'aksel',1,.18],
    Coat:[wool,'wool',3.2,.82],Facing:[wool,'wool',3.6,.53],
    Breeches:[little?0x574940:0x362f31,'wool',3,.64],Boots:[0x342923,'hide',2,.7]},a.maps,little?.379:.79);
  const woven=(color:number,frequency:number)=>{
    const map=a.maps.wool.clone(), normalMap=a.maps['wool-NR'].clone();
    for(const t of [map,normalMap]) { t.repeat.set(frequency,frequency*.54);t.needsUpdate=true; }
    return new T.MeshStandardMaterial({map,normalMap,color,side:T.DoubleSide,roughness:.93});
  };
  const garments=new T.Group(),head=new T.Group();
  const jacket=woven(little?0x9f4348:0x685851,4);
  const skirt=part(garments,little?jacket:woven(0x3c4051,5),tailoring([
    [little?.565:.29,.26,.211,-.014],[little?.61:.32,.255,.209,-.01],
    [.71,.231,.191,-.009],[.81,.209,.157,-.006],[.92,.178,.14,.002],[1.085,.158,.121,.003],
    [1.14,.17,.136,.009]],13,.105,.012),0,0,0);
  part(garments,jacket,tailoring([[.813,.251,.205,-.002],[.856,.229,.19,0],[.989,.216,.17,0],
    [1.05,.192,.147,0],[1.116,.19,.149,.008],[1.29,.203,.149,.014],[1.346,.21,.16,.011],
    [1.41,.18,.132,.009],[1.46,.105,.098,.016]],10,.052,.012),0,0,0);
  const belt=woven(little?0x752e39:0x49423e,3);
  part(garments,belt,tailoring([[1.043,.204,.161,0],[1.101,.204,.161,0]],6,.023),0,0,0);
  cable(garments,belt,.004,[[0,1.407,-.121],[.001,1.27,-.146],[0,1.12,-.149],[0,.98,-.16],[0,.844,-.18]]);
  for(const sign of [-1,1]){
    cable(garments,belt,.005,[[sign*.07,1.44,-.09],[sign*.043,1.36,-.145],[sign*.065,1.32,-.149]]);
    part(garments,belt,new T.SphereGeometry(.012,12,10),sign*.089,1.071,-.146);
  }
  const braid=woven(0x422a1e,3);
  if(little){
    for(const s of [-1,1])for(let i=0;i<12;i++){
      const tuft=part(head,braid,new T.SphereGeometry(.021,10,9),s*(.086+.006*Math.sin(i*3)),1.61-.014*i,.003-i*.008);
      tuft.scale.set(.81,1.1,.89);
    }
    // Cover the nape below the knit band and overlap the two braids.
    part(head,braid,new T.SphereGeometry(1,36,28),0,1.616,.032).scale.set(.099,.119,.128);
    const knit=woven(0xe3cfaa,9);
    part(head,knit,tailoring([[1.586,.106,.145,.033],[1.594,.111,.15,.033],
      [1.632,.112,.148,.036],[1.642,.109,.145,.038]],32,.042,.004),0,0,0);
    const hem=woven(0xb1a285,3);
    part(head,hem,tailoring([[1.628,.114,.15,.033],[1.634,.114,.15,.033]],24,.025),0,0,0);
    part(head,knit,tailoring([[1.625,.092,.124,.041],[1.63,.109,.135,.046],[1.685,.119,.151,.046],
      [1.72,.101,.119,.044],[1.755,.09,.094,.039],[1.78,.061,.066,.029],[1.792,.003,.003,.023]],24,.062),0,0,0);
    part(head,knit,new T.SphereGeometry(.034,18,12),0,1.791,.022);
  }else{
    const printed=new T.MeshStandardMaterial({map:cotton(),side:T.DoubleSide,roughness:.92});
    printed.map!.repeat.set(1.28,1.02);
    printed.map!.wrapS=printed.map!.wrapT=T.RepeatWrapping;
    part(head,printed,tailoring([[1.426,.127,.144,.012],[1.465,.135,.147,.02],
      [1.55,.101,.127,.016],[1.616,.099,.124,.039],[1.69,.102,.116,.05],
      [1.729,.087,.103,.051],[1.76,.054,.078,.051],[1.777,.001,.002,.051]],9,.052,.044),0,0,0);
    part(head,printed,new T.SphereGeometry(.037,22,14),.012,1.519,-.118);
    for(const s of [-1,1]){
      const plane=new T.PlaneGeometry(.127,.244,12,33);
      const p=plane.attributes.position;
      for(let i=0;i<p.count;i++){
        const v=.5-p.getY(i)/.244,x=p.getX(i);
        p.setXYZ(i,.023+s*(.068*v+.026*Math.sin(v*4))+x*(.45+.62*Math.sin(v*3)),
          1.531-v*.273+s*x*.73,-.125-.075*v+.013*Math.sin(x*113+v*5));
      }
      plane.computeVertexNormals();part(head,printed,plane,0,0,0);
    }
  }
  rig.attach('skull',head);rig.attach('pelvis',garments);
  body.traverse(o=>{
    if((o as T.Mesh).isMesh){
      o.castShadow=o.receiveShadow=true;
      if((o as T.SkinnedMesh).isSkinnedMesh)(o as T.SkinnedMesh).boundingSphere=new T.Sphere(new T.Vector3(0,1,0),1.33);
    }
  });
  scene.add(body);body.rotation.y=Math.PI;
  body.scale.set(little?.631:.87,little?.667:.947,little?.625:.92);
  if(little)rig.bones.skull.scale.multiplyScalar(1.18);
  const near=little?'L':'R',outer=little?'R':'L',sign=little?1:-1;
  const {turn}=rig;
  turn('upper'+outer,.06,0,-sign*.084);
  turn('arm'+outer,-.19);
  for(const l of ['L','R']){
    const s=l==='L'?1:-1;
    turn('thigh'+l,.031*s,.067*s,.017*s);turn('foot'+l,-.031*s,.015*s,0);
    for(let i=1;i<=5;i++)for(let j=1;j<=3;j++)turn('d'+i+j+l,0,0,-s*.16);
  }
  const anchor=rig.bones[(little?'d21':'d31')+near];
  return {body,anchor,reach(angle:number){
    turn('upperL',-.035,0,angle);
  },pose(t:number,h:number){
    turn('skull',-.22*(1-T.MathUtils.smoothstep(t,224,228))+.052*Math.sin(t),little?.23*h:-.13*h,sign*.047*h);
    turn('chest',.019*Math.sin(1.8*t+sign),sign*.053*h,.008*Math.sin(t));
    turn('upper'+near,-.028,0,sign*(little?.578+.079*h:.112-.052*h));
    turn('arm'+near,-.173-.086*h,0,sign*(little?.602+.091*h:.044+.101*h));
    turn('hand'+near,.13*h,sign*.46,sign*(little?.09:-.067));
    for(let j=1;j<=3;j++)for(let i=2;i<=5;i++)
      turn('d'+i+j+near,.18,-sign*.13,-sign*(.17+h*(little?.18:.36)));
    skirt.rotation.y=.011*Math.sin(t*2.32+sign);
    for(const tip of head.children.slice(2))if(!little){
      const flap=.046*Math.sin(2.1*t)*Math.sin(.65*t);
      tip.rotation.z=flap;
      tip.position.x=1.53*flap;
      tip.rotation.x=-.063+.039*Math.sin(2.1*t);
      tip.position.z=-1.53*tip.rotation.x;
    }
  }};
}

export function bystanders(scene:T.Scene,a:Wardrobe){
  const adult=witness(scene,a,false),child=witness(scene,a,true);
  const A=new T.Vector3(),B=new T.Vector3();
  adult.body.position.set(3.17,-.044,22.12);
  return (t:number)=>{
    adult.body.visible=child.body.visible=t>=220;
    if(t<220)return;
    const h=T.MathUtils.smoothstep(t,231.1,235.4);
    adult.pose(t,h);child.pose(t,h);
    child.body.position.set(3.76,-.048,22.14);
    // Use the proximal knuckle as the common contact point. Let the child
    // come a few centimetres closer while the adult closes her fingers.
    // Finger bones keep their rest matrix between flexes. Force this
    // last link when sampling a new parent angle in the same frame.
    adult.anchor.updateWorldMatrix(true,false,true);
    A.setFromMatrixPosition(adult.anchor.matrixWorld);
    // Solve at the actual height of the knuckles, without lifting the
    // child's feet off the furrow. The sleeve and wrist follow the bones.
    const target=A.y-.012+.019*h;
    let low=.18,high=.93;
    for(let i=0;i<9;i++){
      const mid=.5*(low+high);
      child.reach(mid);
      child.anchor.updateWorldMatrix(true,false,true);
      B.setFromMatrixPosition(child.anchor.matrixWorld);
      if(B.y<target)low=mid;else high=mid;
    }
    child.body.position.x+=A.x-B.x+.004;
    child.body.position.z+=A.z-B.z-.009;
  };
}
