import { pocket } from './pocket';
import * as T from 'three';
import { atmosphere, dice, type Air } from './air';
import { rise } from './land';

// Folded tufts. Individual stems take the wind only above the first node.
export function meadow(u: Air) {
  // Replay the same seed to size and then fill the final typed buffers.
  // A whole blade belongs to one cell, including all seven grains.
  // Retain both the full three faces and the distant base-to-tip face.
  const cells=new Map<number,{box:T.Box3, full:number, low:number, start:number, coarse:number, level:number}>();
  const point=new T.Vector3();
  let count=0, cursor=0, end=0;
  function vertex(x: number, y: number, z: number, tint: number, height: number) {
    position.setXYZ(cursor, x, y, z);
    stem.setXY(cursor, tint, height);
    cursor++;
  }
  function triangle(a: number, b: number, c: number) {
    indices[end++] = a;
    indices[end++] = b;
    indices[end++] = c;
  }
  function plant(sizeOnly: boolean) {
    const rnd = dice(812);
    function blade(x: number, y: number, z: number, dx: number, dz: number, h: number, w: number, k: number, seed: boolean) {
      const key=Math.floor(x)+128*Math.floor(z);
      let cell=cells.get(key);
      if(!cell){
        cell={box:new T.Box3(),full:0,low:0,start:0,coarse:0,level:-2};
        cells.set(key,cell);
      }
      if(sizeOnly){
        count+=seed?26:5;
        cell.full+=seed?30:9;
        cell.low+=seed?30:3;
        return;
      }
      end=cell.start;
      const j = cursor;
      vertex(x - w, y, z, k, 0);
      vertex(x + w, y, z, k, 0);
      vertex(x + .38 * dx - w * .64, y + .61 * h, z + dz * .4, k, .59 * h);
      vertex(x + .38 * dx + w * .64, y + .61 * h, z + dz * .4, k, .59 * h);
      vertex(x + dx, y + h, z + dz, k, h);
      triangle(j, j + 1, j + 2);
      triangle(j + 1, j + 3, j + 2);
      triangle(j + 2, j + 3, j + 4);
      if (seed) for (let i = 0; i < 7; i++) {
        const b = cursor, t = i * .14, a = x + dx * (.68 + .3 * t) + .004 * t * t;
        const f = y + h * (.81 + .18 * t);
        vertex(a - .003, f, z + dz, k * .68, h * .72);
        vertex(a + .003, f, z + dz, k * .63, h * .72);
        vertex(a + .009 * (i % 2 ? 1 : -1), f + .021, z + dz, k * .8, h * .74);
        triangle(b, b + 1, b + 2);
      }
      for(let i=j;i<cursor;i++)cell.box.expandByPoint(point.fromBufferAttribute(position,i));
      if(seed){
        for(let i=cell.start;i<end;i++)coarse[cell.coarse++]=indices[i];
      } else {
        coarse[cell.coarse++]=j;
        coarse[cell.coarse++]=j+1;
        coarse[cell.coarse++]=j+4;
      }
      cell.start=end;
    }
    for (let i = 0; i < 25400; i++) {
      const z = 6.9 - 26.7 * rnd() ** 2.3, x = (rnd() - .5) * (10 + Math.max(0, -z) * 2);
      const patch = .5 + .23 * Math.sin(5 * x + 2 * z) + .15 * Math.cos(7 * z - x) + .19 * Math.sin(9 * x - 8 * z);
      const trail = Math.abs(x - .8 - .50 * Math.sin(z * .64) + .08 * z);
      const margin = Math.min(trail - .632, Math.hypot(x - 2.8, z + 2) - 1.35, Math.hypot((x + .94) * .66, z) - .55);
      if (margin < -.38 || margin < .09 + rnd() * .54 - patch * .49 && rnd() > .08) continue;
      const k = rnd() * .69 + patch * .57, h = (.023 + .096 * patch + .07 * rnd()) * (margin < .12 ? .26 : 1) * (z < -6 ? 1.54 : 1);
      const pressure = T.MathUtils.smoothstep(margin + .14 * patch, -.13, .52);
      const lean = 1.5 * Math.sin(2.7 * z + x) + Math.sin(8 * x + z);
      for (let j = 0; j < (pocket?2:4) + Math.floor((pocket?3:5) * patch); j++) {
        const a = rnd() * 6.28, r = rnd() * .11, b = x + Math.cos(a) * r, c = z + Math.sin(a) * r;
        const long = rnd() < .018 && margin > .13;
        blade(b, rise(b, c) - .007, c, (.21 + Math.cos(a) * .67 + .26 * lean) * h, (Math.sin(a) * .47 + 1.7 * (1 - pressure)) * h, (.29 + .71 * pressure) * h * (long ? 2.1 : .39 + rnd()), long ? .0015 : (pocket?.0038:.002) + rnd() * .005, k + rnd() * .41, long);
      }
    }
  }
  plant(true);
  const position = new T.BufferAttribute(new Float32Array(count * 3), 3);
  const stem = new T.BufferAttribute(new Float32Array(count * 2), 2);
  const rows=[...cells.values()];
  let size=0, far=0;
  for(const row of rows){
    row.start=size;
    row.coarse=far;
    size+=row.full;
    far+=row.low;
  }
  const indices=new Uint32Array(size), coarse=new Uint32Array(far);
  plant(false);
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', position);
  geo.setAttribute('stem', stem);
  const active=new T.BufferAttribute(indices.slice(),1).setUsage(T.DynamicDrawUsage);
  geo.setIndex(active);
  const regions=rows.map(row=>({
    box:row.box.expandByVector(new T.Vector3(.41,.74,.01)),level:row.level,
    sets:[coarse.subarray(row.coarse-row.low,row.coarse),indices.subarray(row.start-row.full,row.start)]
  }));
  const mesh = new T.Mesh(geo, new T.ShaderMaterial({
    uniforms: u, side: T.DoubleSide,
    vertexShader: /* glsl */ `
      uniform float time;
      uniform vec4 mountFrame;
      attribute vec2 stem;
      varying vec3 pos;
      varying vec3 col;
      void main(){
        pos=position;
        float lane=abs(pos.z+.19*pos.x+17.41);
        float laid=(1.-smoothstep(2.87,3.62,lane));
        pos.y-=laid*.912*stem.y;
        pos.x+=laid*.77*stem.y;
        pos.x+=stem.y*stem.y*.27*sin(pos.z*2.+pos.x*3.-time*1.75+sin(pos.x*9.));
        col=mix(vec3(.095,.124,.103),vec3(.266,.256,.166),stem.x*.54)*(.36+min(1.,stem.y*5.));
        col*=.53+.19*stem.x;
        float outOfCamp=smoothstep(6.,13.,pos.x);
        vec3 hay=mix(vec3(.176,.131,.075),vec3(.241,.229,.109),clamp(stem.x*.67,0.,1.));
        col=mix(col,hay*(.71+.47*min(1.,stem.y*7.)),outOfCamp);
        pos.y-=outOfCamp*(1.-smoothstep(3.9,4.83,lane))*(.016+.57*stem.y);
        col*=1.-.61*exp(-length((pos.xz-mountFrame.xy)*vec2(.87,1.9)));
        vec2 d=pos.xz-vec2(2.8,-2.);
        col+=vec3(.62,.24,.062)*min(1.,stem.y*8.)/(.2+dot(d,d));
        vec2 e=pos.xz-vec2(-6.,-12.), f=pos.xz-vec2(5.4,-14.);
        float r2=min(dot(e,e),dot(f,f));
        col+=vec3(.55,.23,.049)*min(1.,stem.y*7.)*(1.-smoothstep(8.,14.,r2))/(.7+r2);
        float burnt=1.-smoothstep(.39,1.32,min(dot(d,d),r2)+.15*sin(pos.x*33.));
        pos.y-=.87*stem.y*burnt;
        col=mix(col,vec3(.111,.065,.033),burnt);
        gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
      }`,
    fragmentShader: atmosphere + /* glsl */ `
      varying vec3 col;
      void main(){paint(air(col,pos));}`}));
  return Object.assign(mesh,{select(view:T.Frustum,eye:T.Vector3){
    let changed=false;
    for(const region of regions){
      const level=!view.intersectsBox(region.box)?-1:region.box.distanceToPoint(eye)<(pocket?1.2:3.18)?1:0;
      if(level!==region.level){region.level=level;changed=true}
    }
    if(changed){
      let size=0;
      for(const region of regions)if(region.level>=0){
        const draw=region.sets[region.level];
        active.array.set(draw,size);
        size+=draw.length;
      }
      active.clearUpdateRanges();
      if(size){active.addUpdateRange(0,size);active.needsUpdate=true}
      geo.setDrawRange(0,size);
    }
    return geo.drawRange.count>0;
  }});
}
