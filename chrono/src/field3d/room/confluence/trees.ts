import * as THREE from 'three';
import type { RoomScene } from '../../../types/sandbox';
import { placeGrove } from '../nature';
import { noise2, rng, seedOf } from '../wind';
import { Batch, colour, solid, tau, type Point } from './batch';
import { footing } from './walk';
import { heightAt, offRoad } from './ridge';
const {sin,cos}=Math;

/** Draw twigs and individual leaves into two masks, once. Layers are placed in the round,
 *  one bunch at each branch tip. Willow shoots hang down below their parent branches. */
function sprays(willow: boolean) {
  const sheet = document.createElement('canvas');
  sheet.width = sheet.height = 384;
  const ctx = sheet.getContext('2d')!, r = rng(willow ? 10 : 14);
  for(let b=0;b< (willow ? 48 : 96);b++){
    const a = b*2.4, radius = Math.sqrt(r())*141;
    const x = 192 + Math.cos(a)*radius, y = 177 + Math.sin(a)*radius*.83;
    const base = willow ? 16+r()*80 : 240, end = willow ? base+100+r()*165 : y;
    const bend = 7+r()*24, shade = 91+r()*95+(1-y/384)*44;
    const at = (u:number): Point => [willow ? x + bend*Math.sin(3*u+a) : 192+(x-192)*u, base+(end-base)*u,0];
    ctx.lineWidth = willow ? 1.35 : 2;
    ctx.strokeStyle = '#65605a';
    ctx.beginPath();
    for(let j=0;j<=15;j++) { const [px,py]=at(j/15); ctx.lineTo(px,py); }
    ctx.stroke();
    for(let j=0;j<40;j++){
      const t = willow ? r() : .7+r()*.52, [px,py]=at(t), l = shade+r()*42;
      ctx.fillStyle = 'rgb('+l+','+l+','+l+')';
      ctx.beginPath();
      ctx.ellipse(px+(r()-.5)*(willow?12:53),py+(r()-.5)*(willow?8:50),willow?1.9:4+r()*3,willow?11:9+r()*3,willow?(j%2?1:-1)*r()*.73:tau*r(),0,tau);
      ctx.fill();
    }
  }
  return new THREE.CanvasTexture(sheet);
}

export function woodlands(data: RoomScene, group: THREE.Group, clock: THREE.IUniform<number>) {
  const bark = new Batch(), r = rng(6473);
  const shapes = [false,true].map(willow=>{
    const pos:number[]=[], tint:number[]=[], uv:number[]=[], ix:number[]=[];
    function tuft(x:number,y:number,z:number, w:number,h:number, a:number, c:THREE.Color) {
      const dx = w/2*Math.sin(a), dz = w/2*Math.cos(a), k = pos.length/3;
      const tilt = willow ? .12 : .31;
      for (const v of [0,1]) for(const u of [-1,1]) {
        pos.push(x+dx*u+dz*v*tilt,y+v*h,z+dz*u-dx*v*tilt);
        uv.push((u+1)/2,v);
        const f = .58 + v*.52;
        tint.push(f*c.r,f*c.g,f*c.b);
      }
      ix.push(k,k+1,k+2,k+2,k+1,k+3);
    }
    function finish() {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
      g.setAttribute('color',new THREE.Float32BufferAttribute(tint,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      g.setIndex(ix);
      const m = new THREE.MeshBasicMaterial({map:sprays(willow),vertexColors:true,alphaTest:.43,side:THREE.DoubleSide});
      m.onBeforeCompile = s => {
        s.uniforms.clock=clock;
        s.uniforms.leafLight=light;
        s.vertexShader='uniform float clock; uniform vec3 leafLight;\n'+s.vertexShader.replace('#include <begin_vertex>', /* glsl */ `
          #include <begin_vertex>
          transformed.z+=.061*(1.-uv.y)*sin(position.x*.49+position.z*.18+clock*1.52);
          vColor.rgb*=leafLight;
        `);
      };
      const mesh = new THREE.Mesh(g,m);
      mesh.name = willow ? 'Свисающие побеги ив' : 'Листва на ветвях';
      group.add(mesh);
      return m.map!;
    }
    return {tuft,finish};
  });
  const light = {value:new THREE.Color()};
  function tree(x:number,z:number,h:number,kind:string) {
    const y = Math.min(footing(x,z),heightAt(x,z)), willow = kind==='willow', pine=kind==='pine', near = Math.hypot(x,z)<50;
    const birch=kind==='birch', slim=birch||pine, slope=x<-180 && x>-451;
    const slant=r()-.5, side=r()-.5, broad=.61+.73*r();
    const lift = willow ? .32 : slim?.27+.23*r():.14+.25*r(), lean=(willow?.14:.34)*slant;
    const broken=!near && !pine && r()<.11;
    if(slope) h*=.62+.91*r();
    const base:Point=[x,y-.64,z], fork:Point=[x+h*lean,y+h*lift,z+side*.13*h];
    bark.rod(base,fork,h*(willow?.033:slim?.012:.024),h*.011,kind==='birch'?0xbab099:0x49392a,near?9:3);
    if(slope || near){
      const end:Point=[fork[0]+h*lean*.58,y+h*(broken?.56:.74),fork[2]+.1*side*h];
      bark.rod(fork,end,h*.014,h*(broken?.009:.004),birch?0xb2a688:0x483328,3);
      if(broken){
        const tip:Point=[end[0]+.078*h,end[1]-.013*h,end[2]-.19*h];
        bark.rod(end,tip,h*.01,h*.003,0x685036,3);
        bark.rod(tip,[tip[0],tip[1]+.1*h,tip[2]-.09*h],h*.004,.01,0x694930,3);
      }
    }
    const tint = colour(pine?0x344130:willow?0x738450:birch?0x889656:0x657637).lerp(colour(0x314538),r()*.67);
    const bankward=z>45&&z<186&&x<-85&&x>-450;
    if(bankward){
      const foot=footing(x,z);
      for(let j=0;j<5;j++){
        const a=j*2.4+side,span=h*(.074+.037*cos(j*7+x));
        const u=x+span*sin(a), v=z+span*cos(a);
        bark.rod([x,foot+.21,z],[u,footing(u,v)-.062,v],.013*h,.018,0x4b3929,4);
      }
    }
    const count = near?28:broken?4:pine?6:slope?7:6;
    const gap=tau*r();
    for(let i=0;i<count;i++){
      const a = i*2.4 + .97*r()+gap, u = (i+r())/count*(broken?.61:1);
      if(!willow && i>0 && Math.cos(a-gap)>.75 && u<.71) continue;
      const span = h*broad*(pine?.145*(1-u):(.094+r()*.25)*(slim?.55:1)*Math.sqrt(1-u*u));
      const tip:Point = [fork[0]+Math.cos(a)*span+lean*h*u*.68,y+h*(lift+.07+u*(.9-lift)),fork[2]+Math.sin(a)*span+h*u*side*.19];
      if (near) {
        const mid:Point=[fork[0]*.42+tip[0]*.58,tip[1]-.07*h,fork[2]*.42+tip[2]*.58];
        bark.rod(fork,mid,h*(near?.009:.005),h*.004,0x49372b);
        bark.rod(mid,tip,h*.004,.014,0x554230);
      }
      else if((slope && i<4) || x>-180) bark.rod(fork,tip,h*.011,.018,0x524230,3);
      const s=h*(pine?.34-.21*u:near?.266:slim?.19+.112*r():.241+.169*r())*(.87+.29*r());
      const c = tint.clone().multiplyScalar((.47+u*.63)*(.8+.33*r())*(1+.23*Math.cos(a)));
      for(let j=0;j<2;j++) shapes[0]!.tuft(tip[0],tip[1]-.39*s,tip[2],s*broad,s*(slim?1.37:.66+.42*r()),a+j*1.57,c);
      if(bankward && !pine && i%2){
        for(let j=0;j<3;j++){
          const angle=a+j*2.39+gap;
          const width=.31+.33*Math.abs(sin(j*9+a));
          shapes[0]!.tuft(tip[0]+.35*s*Math.cos(angle),tip[1]-.4*s+.24*s*Math.sin(j*5+gap),
            tip[2]+.4*s*Math.sin(angle),s*width*broad,s*(slim?.99:.68),angle,c.clone().multiplyScalar(.82+.37*Math.sin(j+a)));
        }
      }
      if(willow){
        const len = h*(.15+r()*.31);
        for(let j=0;j<2;j++) shapes[1]!.tuft(tip[0]+.08*h*Math.cos(a+j),tip[1]-len,tip[2]+.08*h*Math.sin(a+j),.5*s,len*1.16,a+j,c);
      }
    }
  }
  data.groves?.forEach((g,i)=>{
    if(g.tree==='reed') return;
    for(const p of placeGrove(g,seedOf(data.id)+i)) tree(p.x,p.z,p.height,g.tree);
  });
  for (let i=0;i<680;i++) {
    const x = -215-r()*228, z = (r()-.5)*925;
    if(offRoad(x,z)){
      const stand=noise2(x*.024,z*.019);
      if(stand>.33) tree(x,z,6+11*r(),stand>.67?'birch':r()<.19?'pine':'oak');
      else tree(x,z,1.8+3*r(),'oak');
    }
  }
  // Saplings in the ravines, broken coppices along the lower street.
  for (let i=0;i<46;i++) {
    const x=-46-r()*305, z=(r()-.5)*420;
    if(x>-75 && z<-43) continue;
    for(let j=0;j<6;j++){
      const xx=x+r()*17, zz=z+r()*21;
      if(offRoad(xx,zz)) tree(xx,zz,2.6+r()*5.4,'oak');
    }
  }
  for(const [x,z,h] of [[-443,151,4.3],[-440,153,7.9],[-442,149,5.7],[-424,136,8.7],[-423,134,4.8],[-418,130,5.9],[-402,119,3.4],[-351,164,7.2]] as const){
    tree(x,z,h,h>6?'birch':'oak');
  }
  solid(group,bark.geometry(),'Стволы и развилки',true);
  const maps = shapes.map(s=>s.finish());
  return {light, dispose:()=>maps.forEach(m=>m.dispose())};
}
