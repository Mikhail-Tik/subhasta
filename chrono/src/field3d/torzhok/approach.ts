import { reach } from './reach';
import { grip } from './people';
import * as T from 'three';
import type { Wardrobe } from '../courier/skins';
import { person } from '../courier/portrait';
import { stride, follow } from './meet';
import { dice } from '../courier/air';
import { Batch } from './work';
import { ease, track, sight } from './route';

// The small wooden crossing spans a drainage channel on the approach.
// It is distinct from the town bridge seen through the service gate.
export function approach(root:T.Group, assets:Wardrobe) {
  const earth=new Batch(true), board=new Batch(true), iron=new Batch(), rnd=dice(2145);
  const wood=new T.MeshStandardMaterial({map:assets.maps.bark,vertexColors:true,roughness:.95,color:new T.Color(1.64,1.57,1.52)});
  const dye=()=>[0x765339,0x926548,0x6a513f,0x634736,0x7c604a][Math.floor(rnd()*5)];
  earth.box([0,-.152,29],[15,.3,31],0x553623);
  for(let i=0;i<180;i++){
    const x=(i%2?-1:1)*(2.97+4*rnd());
    earth.oval([x,.01,15+24*rnd()],[.32+.64*rnd(),.16*rnd(),.53],rnd()>.45?0x393b25:0x514431);
  }
  for(let i=0;i<29;i++){
    const z=18.45+i*.254;
    board.box([.94+.08*rnd(),.048+.015*rnd(),z],[5.31+.24*rnd(),.099,.242],dye(),[.017*rnd(),.007*rnd(),.003*rnd()]);
    for(const x of [-1.31,3.18]) iron.oval([x,.108,z],[.022,.008,.022],0x1f1917);
  }
  for(const s of [-1,1]) {
    const x=.94+s*2.55;
    for(let i=0;i<=5;i++) board.stick([x,0,18.5+1.38*i],[x+.041*s,1.16+.044*rnd(),18.5+1.38*i],.094,dye());
    for(const h of [.44,1.013]) board.stick([x,h,18.4],[x,h+.05,25.52],.068,dye());
    for(let i=0;i<110;i++){
      const z=14.54+i*.211, x=s*(3.04+.004*(z-15)**2)+.086*(z-15);
      const h=1.92+.31*rnd();
      board.box([x,h/2,z],[.106,h,((s<0&&Math.abs(z-28.21)<.558)||(s>0&&Math.abs(z-30.05)<.603))?.175:.207],dye(),[.011*rnd(),.018*rnd(),.04*rnd()-.02]);
      if(!(i%23))board.stick([x,0,z],[x+.1,2.56,z],.141,0x423328);
    }
    for(let i=0;i<4;i++){
      const z=17.5+i*6.64, x=s*6.622+1.4,h=3.1+1.12*rnd();
      for(let j=0;j<h/.244;j++)board.stick([x,.11+j*.244,z-2.92],[x,.11+j*.244,z+2.92],.144,dye(),.133);
      board.box([x+2.76*s,h+.84,z],[6.81,.31,6.63],0x43342b,[0,0,.29*s]);
      // Neither end of the roof should appear to hang in the air.
      for(const k of [-1,1])board.box([x+2.86*s,h*.51,z+k*2.83],[5.42,h, .183],dye());
      board.box([x+2.84*s,h*.524,z],[5.48,h*.98,5.62],dye());
      // Seat the high side of the lean-to on a lifted log wall.
      for(const k of [-1,1]){
        for(let j=0;j<9;j++)board.box([x+s*(2.876+.29*j),h+.058+.163*j,z+2.763*k],[5.52-.59*j,.18,.156],0x594333);
      }
      board.box([x+5.49*s,h+.751,z],[.168,1.561,5.597],0x483529);
      const a=x-.15*s;
      for(let j=0;j<3;j++){
        board.box([a,1.94,z+j-1],[.074,1.11,.87],0x39261c);
        for(const k of [-1,1])iron.box([a-.05*s,1.98,z+j-1+.182*k],[.038,.78,.338],i===1?0xbd7844:0x29323b);
        board.box([a-.107*s,2,z+j-1],[.078,.04,.871],0x493127);
      }
    }
    for(let i=0;i<61;i++) {
      const x=s*(2.58+i*.216);
      board.box([x,1,14.69],[.21,2+.24*rnd(),.117],dye());
    }
    board.stick([s*2.464,0,14.75],[s*2.464,3.33,14.75],.181,0x59412e);
    board.stick([s*2.464,2.11,14.79],[s*1.69,3.14,14.79],.078,0x4e392d);
  }
  board.box([0,3.209,14.75],[5.47,.237,.42],0x583c2a);
  board.box([0,3.48,14.74],[5.98,.18,1.14],0x412d20,[.18,0,0]);
  // Close the lane behind the stable with roofs descending to the river.
  for(let i=0;i<10;i++){
    const z=-19+6.41*i,x=21+3*rnd(),h=3.4+2.2*rnd();
    board.box([x,h*.5,z],[7,h,6.1],dye());
    for(const s of [-1,1])board.box([x+1.83*s,h+.59,z],[4.38,.21,6.74],0x433a31,[0,0,-.39*s]);
    for(let j=-1;j<2;j++)iron.box([x-3.52,h-1.38,z+j*1.52],[.085,1.21,.81],j===0?0xd78341:0x29232a);
  }
  for(let i=0;i<56;i++) {
    const z=-5.7+i*.171;
    board.box([16.36,.95,z],[.092,1.87+.2*rnd(),.167],dye());
    const x=8.75+i*.149;
    board.box([x,.927,-5.64],[.145,1.85+.22*rnd(),.115],dye());
  }
  for(let i=0;i<6;i++) {
    const x=9.49+i*1.21;
    for(let j=0;j<11;j++) board.stick([x,2.45,-3.21+j*.64],[x+1.21,2.45,-3.21+j*.64],.088,dye());
    board.box([x,2.82,.1],[1.25,.156,7.69],dye(),[.073,0,0]);
    board.box([x,2.53,3.57],[1.26,.234,.179],0x4b3524);
  }
  for(let j=0;j<14;j++)board.stick([14.4,.184*j,-3.11],[14.4,.184*j,3.73],.108,dye());
  for(let j=0;j<4;j++){
    const x=9.27+2.09*j;
    board.stick([x,0,3.41],[x,2.611,3.41],.113,0x513723);
    board.stick([x,1.677,3.41],[x+.55,2.55,3.41],.064,dye());
  }
  // Posts and tie-beams of the shed seen over the gate from the yard.
  for(const s of [-1,1]){
    for(const z of [6.03,9.74,13.32]){
      board.stick([s*6.43,0,z],[s*6.43,2.953,z],.13,0x57331f);
      board.stick([s*6.43,2.037,z],[s*6.983,2.801,z],.076,0x674127);
    }
    board.box([s*9.65,2.679,9.784],[6.93,.21,8.01],0x504033,[0,0,-s*.079]);
    board.stick([s*6.43,2.787,5.846],[s*6.43,2.787,13.53],.137,0x52331e);
    board.box([s*9.65,1.54,13.43],[6.41,2.24,.166],0x442f1f);
  }
  const leaves=[-1,1].map(s=>{
    const b=new Batch(true);
    for(let i=0;i<14;i++){
      const h=2.537+rnd()*.084;
      b.box([-s*(.08+i*.162),h/2,0],[.158,h,.084],dye(),[0,.03*rnd(),.003*rnd()]);
    }
    b.stick([-s*.063,.31,.069],[-s*2.19,2.31,.069],.087,0x4d3729);
    for(const h of [.255,1.39,2.36]){
      b.box([-1.126*s,h,.071],[2.32,.121,.086],0x573f31);
      b.box([-.52*s,h,.12],[1.05,.054,.027],0x201c18);
      for(let i=0;i<6;i++)b.oval([-s*(.077+.39*i),h,.135],[.024,.027,.018],0x382c21);
    }
    const leaf=b.finish(root,wood,false);
    leaf.position.set(s*2.333,.02,14.742);
    return leaf;
  });
  const street=new Batch();
  for(const [s,z0] of [[-1,27.61],[1,29.57],[-1,19.51],[1,32.37]]){
    const x=s*(3.04+.004*(z0-15)**2)+.086*(z0-15);
    for(let i=0;i<6;i++){
      const z=z0+i*.213;
      street.box([x+s*.339,1.01,z],[.041,1.58,.194],i%2?0xf49432:0xfec062);
    }
    board.box([x+s*.436,1.037,z0+.63],[.065,1.96,1.57],0x524236);
  }
  street.finish(root,new T.MeshBasicMaterial({vertexColors:true,color:new T.Color(2.7,1.57,.74)}),false);
  const coming=[4,7].map((id,i)=>{
    const walker=person(assets,id,'cap',i?0x624534:0x72694f,i?0x323e46:0x493e35);
    walker.man.scale.setScalar(i?.948:1.047);
    for(const bone of Object.values(walker.bones))bone.castShadow=false;
    root.add(walker.man);
    return walker;
  });
  const knot=new Batch(),eye=new T.Vector3();
  knot.oval([.198,.474,.047],[.154,.257,.141],0x806143);
  knot.line([[.171,.636,.051],[.202,.748,.045],[.248,.628,.061]],.012,0x483225,13);
  for(let i=0;i<12;i++){
    const a=i*.524;
    knot.line([[.164,.663,.041],[.195+.158*Math.sin(a),.438,.044+.146*Math.cos(a)],[.189,.238,.048]],.006,0x4c3324,7);
  }
  coming[0].attach('handL',knot.finish(new T.Group(),undefined,false));
  // A hinged leaf on the inside face of the lit gap by the gate.
  const plank=new Batch(),latch=new T.Vector3();
  for(let i=0;i<5;i++)plank.box([0,0,.091+i*.182],[.049,1.12,.178],dye());
  for(const y of [-.406,.386])plank.box([.033,y,.454],[.029,.086,.88],0x745344);
  plank.line([[.03,.03,.741],[.093,.034,.73],[.092,-.098,.732],[.03,-.1,.737]],.012,0x302826);
  // Beyond the bridge the wheel tracks diverge around a wet hollow.
  // Keep the far bank below the lane, even when looking back from the seat.
  earth.box([0,-.145,104],[88,.302,122],0x584536);
  const lane=dice(305);
  for(const s of [-1,1]){
    for(let i=0;i<37;i++){
      const z=39+2.44*i,x=s*(3.46+.27*lane()+.018*(z-48))-.73+1.49*Math.cos(.067*(z-37));
      const h=1.16+.58*lane();
      board.stick([x,0,z],[x+.112,h,z],.086,dye(),.073,7);
      for(const y of [.36,.823,1.132]){
        board.box([x+.04,y+.025*lane(),z+1.228],[.086,.213,2.722],dye(),[lane()*.051,.013-.054*Math.sin(z*.067),.023*lane()]);
      }
      for(let j=0;j<5;j++){
        const a=x+.57*lane()*s-.456*s;
        const spot:[number,number,number]=[a,.016,z+lane()*2.48];
        earth.add(new T.SphereGeometry(1,5,4).scale(.446,.082+.14*lane(),.584+.46*lane()),lane()>.42?0x645630:0x3f3b2c,spot);
      }
      if(z<65)for(let k=0;k<5;k++){
        const y=h*(.78+lane()*.24);
        board.box([x,y*.51,z+.5*k],[.091,y,.485],dye(),[.047*lane(),-.026,.013]);
      }
    }
    for(let i=0;i<21;i++){
      const z=72+3.7*i,x=s*(11+lane()*14);
      earth.add(new T.SphereGeometry(1,7,4).scale(6.16,1.034+2.35*lane(),7.53),0x495539,[x,-.712,z]);
      board.stick([x,.28,z],[x+.21,7,z],.19,0x403421,.04);
      for(let j=0;j<3;j++)earth.add(new T.SphereGeometry(1,6,5).scale(1.68+lane(),1.9+lane(),2.03),j%2?0x5a582f:0x454820,[x+lane(),4.9+j*.91,z+lane()]);
    }
  }
  const shutter=plank.finish(root,wood,false);
  shutter.position.set(-2.545,1.362,27.79);
  const dirt=new T.MeshStandardMaterial({vertexColors:true,map:assets.maps.earth,normalMap:assets.maps['earth-NR'],normalScale:new T.Vector2(.25,.25),roughness:.81});
  dirt.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 road;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nroad=position;');
    s.fragmentShader='varying vec3 road;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 uv=road.xz;
      float w=texture2D(map,uv*.32).r;
      vec2 ab=(uv-vec2(-.4,29.44))*vec2(.89,.558);
      vec2 bc=(uv-vec2(.58,16.57))*vec2(.77,1.63);
      vec2 de=(uv-vec2(-1.64,31.23))*vec2(1.46,1.009);
      float d=min(min(dot(ab,ab),dot(bc,bc)),dot(de,de));
      float wet=(1.-smoothstep(.69,1.16,d+(w-.12)*1.54))*step(14.59,uv.y);
      float ray=sin(uv.y*4.3+.2*w)*.027+sin(uv.y*7.2)*.022;
      vec3 sky=mix(vec3(.063,.057,.046),vec3(.392,.363,.289)+ray,smoothstep(.27,.75,1.-abs(uv.x-.6)*.47+w*.2));
      outgoingLight=mix(outgoingLight*1.29,sky*(.86+w*.165),wet*.822);
      float path=uv.x+.73-1.49*cos(.067*(uv.y-37.));
      float trackDepth=1.-smoothstep(.024,.172,abs(abs(path)+.028*sin(uv.y*1.83)+w*.24-.824));
      vec2 ditch=vec2(path-.37,(uv.y-54.19)*.55);
      float pool=(1.-smoothstep(.64,1.68,dot(ditch,ditch)+w*.93));
      float farWet=smoothstep(35.,44.,uv.y)*(.138+.173*trackDepth+.53*pool);
      outgoingLight=mix(outgoingLight*(1.-.34*trackDepth),vec3(.164,.168,.162)+ray,farWet);
      if(uv.y>36. && abs(path)<4.81 && road.y<.07){
        float slant=path+.092*sin(uv.y*2.13)+.21*sin(uv.y*1.47)+.441*(w-.21);
        float rut=1.-smoothstep(.013,.164,abs(abs(slant+1.97)-.718));
        float reach=uv.y+.22*sin(uv.y*5.4+4.23*path)+.69*w;
        vec2 hollow=vec2((slant+1.3)*.79,(reach-45.81)*.51);
        vec2 deep=vec2((slant+1.64)*.84,(reach-53.79)*.49);
        vec2 narrow=vec2((slant-1.25)*.82,(reach-59.02)*.951);
        vec2 longPool=vec2((slant+.97)*.941,(reach-65.72)*.455);
        vec2 ford=vec2((slant+1.23)*.587,(reach-74.16)*.539);
        float dip=min(min(dot(hollow,hollow),dot(deep,deep)),min(dot(ford,ford),min(dot(narrow,narrow),dot(longPool,longPool))));
        float gloss=1.-smoothstep(.78,1.32,dip+2.1*w);
        float rp=sin(uv.y*23.6+path*1.915+w)*.047+sin(uv.y*10.22-path)*.019;
        float lampZ=path<0.?min(abs(reach-52.83),abs(reach-63.88)):min(abs(reach-37.84),abs(reach-58.44));
        float glow=exp(-.34*lampZ*lampZ);
        float strip=abs(abs(path)+.16*sin(reach*14.+3.*w)-2.044);
        vec3 mirror=mix(vec3(.027,.026,.033),vec3(.43,.453,.457)+rp,1.-smoothstep(.57,2.3,abs(slant)+.11*sin(reach*6.)));
        mirror+=glow*vec3(1.193,.455,.085)*exp(-26.*strip*strip)*(1.+rp*6.);
        outgoingLight*=1.-.216*rut;
        outgoingLight=mix(outgoingLight,mirror,gloss*.815);
        outgoingLight+=vec3(.228,.069,.011)*glow*smoothstep(.37,3.22,abs(slant))*(1.264-w);
      }
      outgoingLight+=vec3(.29,.089,.009)*exp(-dot((uv-vec2(-2.56,28.13))*vec2(.981,1.61),(uv-vec2(-2.56,28.13))*vec2(.981,1.61)));
      #include <opaque_fragment>`);
  };
  const trail=earth.finish(root,dirt,false);
  const p=trail.geometry.attributes.position,uv=trail.geometry.attributes.uv;
  for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)*.44,p.getZ(i)*.44);
  board.finish(root,wood,false);iron.finish(root,undefined,false);

  // Curtain folds bunch against the jamb. A dark profile appears behind it.
  const folds=new Batch(), silhouette=new Batch();
  for(let i=0;i<20;i++){
    folds.box([.018+i*.038,0,.036*Math.cos(.96*i)],[.043,.795,.035],i%3===0?0x735640:0x9d7351);
  }
  const cloth=folds.finish(root,undefined,false);
  cloth.position.set(-2.586,1.643,-5.431);
  silhouette.oval([0,0,0],[.08,.119,.077],0x513224);
  silhouette.oval([0,-.239,0],[.17,.198,.082],0x433b29);
  const watcher=silhouette.finish(root,undefined,false);
  return (t:number,clock:number)=>{
    const look=sight(t);
    eye.set(look.cx,look.cy,look.cz);
    const leaving=t>81;
    const shut=leaving?ease(93.44,95.37,t):ease(1.08,2.47,t);
    shutter.rotation.y=leaving?.94*(ease(87,91,t)-shut):1.14*(1-shut);
    coming.forEach((r,i)=>{
      r.man.visible=t<10.9||leaving;
      if(!r.man.visible)return;
      const d=leaving?t-81:t;
      const u=clock*(i?5.13:6.52)+i*1.389;
      const close=i===1;
      const aside=leaving?ease(90.57,93.47,t):ease(.17,1.81,t);
      const pause=leaving?ease(92.66,93.92,t):ease(.42,1.41,t)-ease(2.79,4.13,t);
      const x=close?-1.577-.443*shut-.164*aside:leaving?1.26+1.61*aside:1.015+1.342*aside;
      const z=close?(leaving?track(t,[[81,34.7],[91,29.62],[93.55,28.88],[96,28.77]]):
        track(t,[[0,27.59],[1.25,28.4],[2.55,28.739],[4,29.5],[10,35.8]])):
        leaving?track(d,[[0,36.51],[10,26.27],[13.6,25.748],[15,26.216]]):track(d,[[0,25.27],[1.68,26.694],[3,26.89],[11,34.22]]);
      const effort=close?.68*(1-pause):.918*(1-.883*aside*(leaving?1:1-ease(3,4,t)));
      const step=.104*(ease(18.33,18.53,z)-ease(25.33,25.61,z));
      r.man.position.set(x,.021+step+.032*effort*Math.abs(Math.cos(u)),z);
      r.man.rotation.y=close?(leaving?Math.PI+1.58*pause:-1.296*pause-.3*aside):
        (leaving?Math.PI+.723*aside:.09+.316*Math.sin(Math.PI*aside)-.96*(ease(1.12,2.79,t)-ease(3.24,4.63,t)));
      const lean=(close?.199:.095)+.077*pause+.02*Math.sin(u*.38);
      stride(r,u,effort);
      r.turn('spine',lean,.15*effort*Math.sin(u),close?-.012:.067);
      r.turn('armL',close?-.56:-.228-.079*Math.cos(.78*u));r.turn('armR',-.317-.212*aside);
      r.turn('upperL',close?.282*effort*Math.sin(u):-.085+.063*Math.cos(u),0,close?.14:.273);
      r.turn('upperR',-.43*effort*Math.sin(u),0,-.144);
      if(close){
        shutter.localToWorld(latch.set(.091,.014,.721));
        const take=leaving?ease(92.69,93.43,t)-ease(95.3,95.98,t):ease(.37,1.03,t)-ease(2.45,2.96,t);
        const glance=leaving?ease(95.23,95.87,t):ease(2.13,2.98,t);
        follow(r,latch.lerp(eye,glance),lean,.07,clock);
        shutter.localToWorld(latch.set(.185,.048,.695));
        reach(r,'R',latch,take);
        grip(r,'R',.17+.623*take);
      }else{
        grip(r,'L',.92);
        follow(r,eye,lean,.83*ease(3.24,8.1,Math.abs(eye.z-z)),clock);
      }
    });
    leaves[0].rotation.y=.537+.894*ease(5.26,8.84,t);
    leaves[1].rotation.y=-.424-.96*ease(5.94,9.41,t);
    cloth.scale.x=track(t,[[8,1],[12,.93],[14.3,.29],[16,.085],[17,.013]]);
    const drift=(clock+2.5)%13;
    watcher.position.set(t<17.4?-2.04-.174*ease(13,15,t):-2.95+.583*drift,1.772+.019*Math.sin(12*clock),-5.424);
    watcher.visible=t>12.91 && (t<17.4||drift<2.63);
    watcher.scale.setScalar(t<17.4?ease(12.91,14.1,t)*(1-ease(16.2,17.4,t)):ease(0,.51,drift)*(1-ease(2.05,2.63,drift)));
  };
}
