import * as T from 'three';
import { Batch, noise, paint, random, tint } from './forms';

// Along the road is local +x. The camera is on the downstream sidewalk.
export const bearing = .63;
export function bridge(scene:T.Scene) {
  const span=new T.Group(), metal=0x4d5350, granite=0x897d72;
  span.rotation.y=bearing;
  scene.add(span);
  const rand=random(149);
  const surface=paint(1024,ctx=>{
    const data=ctx.createImageData(1024,1024), f=noise(421);
    for(let j=0;j<1024;j++) for(let i=0;i<1024;i++) {
      const off=(1024*j+i)*4;
      const v=74+35*f(i/37,j/21)+20*f(i/6,j/4)+52*(rand()-.5);
      data.data.set([v+3,v,v-1,255],off);
    }
    ctx.putImageData(data,0,0);
    for(let i=0;i<370;i++){
      ctx.fillStyle=i%2?'#0000000d':'#fff4dd0a';
      ctx.fillRect(rand()*1024,rand()*1024,rand()*252,rand()*3);
    }
    for(let i=0;i<9;i++){
      const x=rand()*850,y=rand()*860;
      ctx.fillStyle=i%2?'#231e1c41':'#92887b3b';
      ctx.strokeStyle='#261f1a58';ctx.lineWidth=3;
      ctx.beginPath();ctx.moveTo(x,y);
      for(const [u,v] of [[122,2],[149,25],[156,97],[94,112],[78,108],[5,110],[-6,75]]){
        ctx.lineTo(x+u+rand()*11,y+v+rand()*18);
      }
      ctx.closePath();ctx.fill();ctx.stroke();
    }
    for(let i=0;i<21;i++){
      let x=rand()*1024,y=rand()*1024;
      ctx.strokeStyle='#1e16143c';
      ctx.lineWidth=rand()*3; ctx.beginPath();ctx.moveTo(x,y);
      for(let k=0;k<25;k++) ctx.lineTo(x+=rand()*16-3,y+=rand()*25-13);
      ctx.stroke();
    }
  });
  surface.wrapS=surface.wrapT=T.RepeatWrapping;
  surface.repeat.set(42,5);surface.anisotropy=8;
  const road=new T.Mesh(new T.PlaneGeometry(336,40),new T.MeshStandardMaterial({map:surface,roughness:.88}));
  road.position.set(30,-.15,-18); road.rotation.x=-Math.PI/2;
  road.receiveShadow=true;
  span.add(road);
  const b=new Batch();
  for(let i=-4;i<=4;i++) {
    const z=-18+i*3.75;
    for(let j=-6;j<16;j++){
      const x=j*9;
      b.box([x,-.147,z],[i===0?9:4.7,.004,.122],tint(0xb9b2a0,.76+rand()*.38));
      for(let k=0;k<21;k++) b.box([x+4.6*(rand()-.5),-.142,z+.115*(rand()-.5)],[rand()*.24,.004,rand()*.08],0x888378);
    }
  }
  for(let i=-20;i<52;i++){
    const x=i*2;
    b.box([x,-.129,-1.45],[1.991,.28,.36],tint(granite,.8+rand()*.4));
    b.box([x,.37,-35],[1.99,1.07,.57],tint(0xb3a697,.86+rand()*.25));
    b.box([x,.926,-35],[1.99,.1,.66],0xc5b7aa);
    b.box([x,.11,-34.68],[1.98,.12,.07],granite);
  }
  const pavement=road.clone();
  pavement.material=road.material.clone();
  pavement.material.map=surface.clone();
  pavement.material.map.repeat.set(52,.57);
  pavement.material.map.needsUpdate=true;
  pavement.material.color.setHex(0xc3bfc2);
  pavement.position.set(30,0,.22); pavement.scale.y=.077;
  span.add(pavement);
  // Double trolleybus wires and span cables sag between the supports.
  for(const z of [-30,-29.35,-6,-5.35]) for(let x=-56;x<85;x+=35) {
    b.wire([[x,6.56,z],[x+17.5,6.09,z],[x+35,6.56,z]],.012,0x352f28);
  }
  for(let x=-56;x<85;x+=35){
    b.wire([[x,7.56,-35],[x,6.56,-30],[x,6.31,-18],[x,6.56,-6],[x,7.56,-1.45]],.013,metal);
    for(const s of [-1,1]) {
      const z=-18+16.55*s;
      b.rod([x,0,z],[x,9,z],.147,metal,.083,12);
      b.rod([x,0,z],[x,1.05,z],.221,0x414842,.194,12);
      for(const h of [.21,1.04,5.8,7.55,8.82]) b.rod([x,h,z],[x,h+.08,z],h<2?.235:.142,0x373b3c);
      b.wire([[x,8.9,z],[x,10.2,z-s*.22],[x,11.6,z-s*1],[x,12.42,z-s*2.37],[x,12.59,z-s*3]],.073,metal);
      b.oval([x,12.57,z-s*3.3],[.27,.155,.72],metal);
      b.oval([x,12.48,z-s*3.3],[.23,.117,.63],0xc8c2ad);
      b.rod([x,7.52,z],[x,6.57,z-4.61*s],.026,metal);
    }
  }
  // Grit along the kerb and a few wind-blown leaves.
  for(let i=0;i<560;i++){
    const x=rand()*21-6,z=-1.66-rand()**4*5;
    const r=rand()**4*.034+.006;
    b.oval([x,-.143,z],[r,.005,r*.7],tint(i%5 ? granite:0xba7d22,rand()+.27),5,[0,rand()*3,rand()*.4]);
  }
  // Slivers of newsprint, a dropped knitted glove and cigarette stubs.
  for(let j=0;j<65;j++){
    const x=rand()*26-14,z=rand()*2.84-1.22;
    if(j%4===1){
      b.box([x,.009,z],[.077,.007,.112],tint(0xcac4ac,.64+rand()*.32),[.056,rand()*3,.024]);
    }else{
      const t=rand()*6.28;
      b.rod([x,.004,z],[x+.032*Math.cos(t),.005,z+.032*Math.sin(t)],.004,0xc6a46a,.005,6);
    }
  }
  for(const [x,z] of [[-4.8,-.62],[1.4,.77]]){
    b.oval([x,.018,z],[.064,.022,.092],0x423730,10);
    for(let k=0;k<4;k++)b.rod([x+.026*k-.04,.014,z],[x+.034*k-.052,.018,z+.138-.009*k],.014,0x453831,.009,8);
    b.rod([x+.035,.014,z],[x+.086,.016,z+.053],.022,0x493c35,.016,7);
  }
  b.mesh(span,true);
  return span;
}
