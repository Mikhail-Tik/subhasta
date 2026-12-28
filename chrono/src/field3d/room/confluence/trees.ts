import * as THREE from 'three';
import type { RoomScene } from '../../../types/sandbox';
import { placeGrove } from '../nature';
import { rng, seedOf } from '../wind';
import { Batch, colour, solid, tau, type Point } from './batch';
import { heightAt, offRoad } from './ridge';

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
    const y = heightAt(x,z), willow = kind==='willow', pine=kind==='pine', near = Math.hypot(x,z)<50;
    const lift = willow ? .36 : .58, lean = .13*r()-.065;
    const base:Point=[x,y-.45,z], fork:Point=[x+h*lean,y+h*lift,z-.04*h];
    bark.rod(base,fork,h*(willow?.033:.016),h*.013,kind==='birch'?0xbab099:0x49392a);
    const tint = colour(pine?0x344130:willow?0x87904d:0x687340).lerp(colour(0x314538),r()*.67);
    const count = near?30:pine?6:10;
    for(let i=0;i<count;i++){
      const a = i*2.4 + .5*r(), u = (i+r())/count;
      const span = h*(pine?.16*(1-u):(.13+r()*.19)*Math.sqrt(1-u*u));
      const tip:Point = [fork[0]+Math.cos(a)*span,y+h*(lift+.07+u*(.9-lift)),fork[2]+Math.sin(a)*span];
      if (near || i%4===0) {
        const mid:Point=[fork[0]*.42+tip[0]*.58,tip[1]-.07*h,fork[2]*.42+tip[2]*.58];
        bark.rod(fork,mid,h*(near?.009:.005),h*.004,0x49372b);
        bark.rod(mid,tip,h*.004,.014,0x554230);
      }
      const s=h*(pine?.34-.21*u:near?.29:.4)*(.87+.29*r());
      const c = tint.clone().multiplyScalar((.47+u*.63)*(.8+.33*r())*(1+.23*Math.cos(a)));
      for(let j=0;j<2;j++) shapes[0]!.tuft(tip[0],tip[1]-.39*s,tip[2],s,s*.81,a+j*1.57,c);
      if(willow){
        const len = h*(.23+r()*.34);
        for(let j=0;j<3;j++) shapes[1]!.tuft(tip[0]+.08*h*Math.cos(a+j),tip[1]-len,tip[2]+.08*h*Math.sin(a+j),.5*s,len*1.16,a+j,c);
      }
    }
  }
  data.groves?.forEach((g,i)=>{
    if(g.tree==='reed') return;
    for(const p of placeGrove(g,seedOf(data.id)+i)) tree(p.x,p.z,p.height,g.tree);
  });
  for (let i=0;i<680;i++) {
    const x = -221-r()*224, z = (r()-.5)*925;
    if(offRoad(x,z)) tree(x,z,6+11*r(),r()<.24?'birch':'oak');
  }
  solid(group,bark.geometry(),'Стволы и развилки',true);
  const maps = shapes.map(s=>s.finish());
  return {light, dispose:()=>maps.forEach(m=>m.dispose())};
}
