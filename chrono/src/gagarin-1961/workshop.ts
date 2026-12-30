import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const tau = Math.PI * 2;
export type XYZ = [number, number, number];
export function randomSequence(seed: number) {
  return () => ((seed = Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}
export function painted(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  draw(canvas.getContext('2d')!);
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
}
export function part(parent: T.Object3D, mat: T.Material, geo: T.BufferGeometry, x: number, y: number, z: number) {
  const m = new T.Mesh(geo,mat);
  m.position.set(x,y,z);
  parent.add(m);
  return m;
}
export function box(p: T.Object3D, mat: T.Material, x: number,y: number,z: number, w: number,h: number,d: number,r = 0) {
  return part(p,mat, r ? new RoundedBoxGeometry(w,h,d,2,r) : new T.BoxGeometry(w,h,d), x,y,z);
}
export function ring(p: T.Object3D, mat: T.Material, x: number,y: number,z: number,r: number,t: number) {
  return part(p,mat,new T.TorusGeometry(r,t,10,r > 100 ? 192 : 64),x,y,z);
}
export function disc(p: T.Object3D, mat: T.Material, x: number,y: number,z: number,r: number,h: number,segments=56) {
  return part(p,mat,new T.CylinderGeometry(r,r,h,segments).rotateX(Math.PI/2),x,y,z);
}
export function cable(p: T.Object3D, mat: T.Material, r: number, path: XYZ[]) {
  return part(p,mat,new T.TubeGeometry(new T.CatmullRomCurve3(path.map(v => new T.Vector3(...v))),path.length*8,r,12),0,0,0);
}
export function enamel(color: number, metalness=0, roughness=.57, map?: T.Texture) {
  return new T.MeshStandardMaterial({ color, metalness, roughness, map: map ?? null });
}
export function finishes() {
  const rng = randomSequence(12);
  const scratch = painted(512,512,c => {
    c.fillStyle = '#bbb'; c.fillRect(0,0,512,512);
    for (let i=0;i<65000;i++) {
      c.fillStyle = rng() > .5 ? '#2927273a' : '#ffffee86';
      c.fillRect(rng()*512,rng()*512,1+rng()*4,1);
    }
    for (let i=0;i<180;i++) {
      const x=rng()*512, y=rng()*512;
      c.strokeStyle='#18160559'; c.lineWidth=.7;
      c.beginPath(); c.moveTo(x,y); c.lineTo(x+rng()*49-15,y+rng()*22-11); c.stroke();
    }
  });
  scratch.wrapS = scratch.wrapT = T.RepeatWrapping;
  scratch.repeat.set(3,3);
  const steel = enamel(0xb0b4b3,.81,.31), blue = enamel(0x3c4748,.72,.39);
  const ivory = enamel(0xc3bca3,.22,.48), black = enamel(0x181c1c,.25,.42);
  const copper = enamel(0xc59051,.76,.38), red = enamel(0xb72e10,.34,.39);
  const rubber = enamel(0x141718,.02,.68);
  for (const m of [steel,blue,ivory,black,copper,red]) {
    m.roughnessMap = scratch;
    m.bumpMap = scratch;
    m.bumpScale = .038;
  }
  function screw(p:T.Object3D,x:number,y:number,z:number,r:number,turn:number) {
    disc(p,black,x,y,z,r*1.23,1);
    disc(p,steel,x,y,z+.9,r,1.5,20);
    box(p,rubber,x,y,z+1.7,r*1.81,r*.25,.2).rotation.z = turn;
  }
  return { steel,blue,ivory,black,copper,red,rubber,screw };
}
export type Finishes = ReturnType<typeof finishes>;

// One submission per finish for the rigid cabin, regardless of the fastener count.
export function batch(parent: T.Group) {
  const byMaterial = new Map<T.Material,T.BufferGeometry[]>();
  parent.updateMatrixWorld(true);
  parent.traverse(m => {
    if (!(m instanceof T.Mesh)) return;
    const src: T.BufferGeometry = m.geometry;
    const g = src.index ? src.toNonIndexed() : src;
    g.applyMatrix4(m.matrixWorld);
    if (!byMaterial.has(m.material)) byMaterial.set(m.material,[]);
    byMaterial.get(m.material)!.push(g);
  });
  parent.clear();
  for (const [mat,geos] of byMaterial) {
    const mesh = part(parent,mat,mergeGeometries(geos),0,0,0);
    mesh.receiveShadow = true;
    mesh.castShadow = !mat.transparent && !(mat instanceof T.ShaderMaterial);
    for (const geo of geos) geo.dispose();
  }
}
