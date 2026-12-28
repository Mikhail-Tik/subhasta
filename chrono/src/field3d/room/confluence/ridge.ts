import * as THREE from 'three';
import { noise2, rng, smooth } from '../wind';
import { Batch, colour, solid } from './batch';

const { sin, cos, abs, exp, hypot } = Math;
const bell = (a: number) => exp(-a * a);
/** From the last bend of the existing road to the gate. d increases westwards. */
export const descent = (d: number) => {
  const t = smooth(300, 466, d);
  return 150 + sin(t * Math.PI) * (32 * sin(6 * t) - 23);
};
const path = (d: number, z: number) => Math.min(abs(z - descent(d)),
  abs(z - 21 - 37 * sin((d - 310) / 39)) * 1.9, abs(z + 130 - 22 * sin(d / 24)) * 2.8);

/** Same ground for the mesh and the tree roots. The level court runs down on ALL sides,
 *  including the back seen during arrival. The highest relief stays clear of the rampart. */
export function heightAt(x: number, z: number) {
  const d = -x, rough = noise2(d * .018, z * .018) - .5;
  const edge = smooth(0, 1, Math.min((640 - abs(z - 50)) / 290, (988 - d) / 280));
  const foot = 251 + 28 * sin(z * .025) + 23 * cos(z * .039) + 25 * rough;
  const t = smooth(foot, 453, d);
  const cuts = bell((z - descent(d)) / 32) + bell((z - 24 - 34 * sin(d * .025 - 8)) / 26)
    + 1.1 * bell((z + 135 + 19 * cos(d * .035)) / 28) + .85 * bell((z - 248 + 20 * cos(d * .049)) / 33);
  const face = 75 * t + 4 * t * (1 - t) * (rough * 22 + 5 * sin(z * .075 + d * .021) - 24 * cuts);
  const spur = (a: number, b: number, r: number, h: number) => h * smooth(1, 0, hypot(x - a, z - b) / r);
  const perimeter = smooth(180, 256, d) * smooth(1300, 1230, abs(z));
  return perimeter * Math.max(0, edge * face, spur(-420, -640, 285, 62), spur(-700, -930, 330, 56),
    spur(-485, 605, 322, 52), spur(-620, 940, 380, 63));
}

export function ridge(group: THREE.Group) {
  const ground = new THREE.PlaneGeometry(930, 2600, 153, 352).rotateX(-Math.PI / 2).translate(-645, -.025, 0);
  const p = ground.getAttribute('position'), colors = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = heightAt(x,z);
    p.setY(i, y - .025);
    const sun = noise2(x * .027, z * .027), little = noise2(x * .12, z * .12);
    const c = colour(0x394e39).lerp(colour(0x989252), sun * .72 + little * .28);
    c.lerp(colour(0xae875e), smooth(.38, .9, (heightAt(x - 4,z) - y) / 4));
    c.multiplyScalar(.71 + .55 * little);
    colors.push(c.r,c.g,c.b);
  }
  ground.setAttribute('color', new THREE.Float32BufferAttribute(colors,3));
  ground.computeVertexNormals();
  const hill = solid(group,ground,'Отроги и овраги');
  hill.material.onBeforeCompile = s => {
    s.vertexShader = 'varying vec3 earth;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nearth=position;');
    s.fragmentShader = 'varying vec3 earth;\n' + s.fragmentShader.replace('#include <color_fragment>', /* glsl */ `
      #include <color_fragment>
      float d=-earth.x, z=earth.z, t=smoothstep(300.,466.,d);
      float way=abs(z-150.-sin(3.14159*t)*(32.*sin(6.*t)-23.));
      float fork=min(abs(z-21.-37.*sin((d-310.)/39.))*1.9,abs(z+130.-22.*sin(d/24.))*2.8);
      vec2 soil=earth.xz;
      float detail=1.-smoothstep(28.,105.,length(vViewPosition));
      float fine=fract(sin(dot(floor(soil*93.),vec2(.392,8.82)))*331.6);
      float sand=fract(sin(dot(floor(soil*21.),vec2(.715,7.24)))*645.6);
      float soilPatch=sin(soil.x*3.7+cos(soil.y*8.3)+sin(soil.x*1.03))*sin(soil.y*4.35+.8*cos(soil.x*9.2));
      float dust=mix(.5,.5*fine+.37*sand+.13*soilPatch,detail);
      float worn=(1.-smoothstep(1.8,4.8+dust,min(way,fork)))*smoothstep(295.,308.,d)*(1.-smoothstep(461.,467.,d));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.43,.278,.134),worn)*(.71+.58*dust);
      diffuseColor.rgb*=1.-.31*detail*(.5+.5*sin(soil.x*.64+sin(soil.y*2.4)+soilPatch*.48));
    `);
  };

  const wood = new Batch(), r = rng(988), roof = [0x76543a, 0x684735, 0x584239, 0x97734a, 0xa1865a];
  // A household, with the eaves overhanging the notched corners. Small angular differences
  // between yards, empty spaces along the track. No domes or later churches on the skyline.
  function house(x: number, z: number, h: number, wide: number, angle: number, fence: boolean) {
    wood.place(x,heightAt(x,z)-.2,z,angle);
    const w = wide, a = w * (.56 + .28 * r()), top = roof[Math.floor(r()*roof.length)]!;
    wood.box(0,h/2,0,w,h,a,colour(0x684d37,.65+.6*r()));
    for (const sign of [-1,1]) {
      wood.box(0,h+a*.164,sign*a*.265,w+.75,.25,a*.72,top,sign*.618);
      wood.box(sign*w*.51,h*.55,0,.23,h*.6,a*.29,0x291d19);
    }
    wood.add(new THREE.CylinderGeometry(a*.55,a*.55,w,3).rotateY(Math.PI/2).rotateZ(Math.PI/2).scale(1,.46,1).translate(0,h+.115*a,0),0x604530);
    if (fence) {
      wood.box(w*.8,.85,0,.15,1.7,a*1.95,0x584124);
      for(let j=-4;j<=4;j++) wood.box(w*.8,1,a*.23*j,.22,2,.16,0x46311f);
    }
  }
  for(let i=0;i<66;i++) {
    const z = -245 + i*9.2, x = -477-r()*30;
    const court=abs(z)<40 || abs(z+86)<17 || abs(z-117)<15;
    if (abs(z-150)>12) house(x,z,court?8.4+r()*2.2:4+r()**2*6,court?11+r()*3:6+r()*6,r()*.8-.4,false);
  }
  for (let i=0;i<76;i++) {
    const x = -84-r()*159, z = -204+r()*450;
    if (abs(z+x*.5)<12 || (x>-122 && z<-59) || heightAt(x,z)>0) continue;
    house(x,z,2.8+r()*1.8,5+r()*3,r()*.62-.3,true);
  }
  // A sloping face to the embankment, leaving the opening under the tower.
  for(let i=-247;i<368;i+=6) {
    if (abs(i-150)<6) continue;
    wood.place(-462,75,i);
    wood.box(0,1.96,0,8.2,.85,6.1,colour(0x987b55,.7+.35*r()),0,-.57);
    if (r()<.23) wood.box(-4,6.9,0,1,4+r(),1.3,0x58402f);
  }
  solid(group,wood.geometry(),'Жилые дворы, вал и верхний город');
}

export const offRoad = (x: number,z: number) => path(-x,z)>6.5;
