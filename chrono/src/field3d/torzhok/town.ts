import { frontage } from './frontage';
import * as T from 'three';
import { dice } from '../courier/air';
import { person } from '../courier/portrait';
import type { Wardrobe } from '../courier/skins';
import { Batch, type Point } from './work';

// The two banks and receding streets are compressed into the opening of
// the service gate. Glushkov, plate facing p. 116, not a surveyed skyline.
export function town(root: T.Group, assets: Wardrobe, hour:{value:number}) {
  const rnd = dice(484), stone = new Batch(), lights = new Batch();
  const lane=frontage(assets,hour);
  const pale = 0xe5d8b9, tin = 0x475851, dark = 0x40342a, gold = 0xd6ae5c;
  const domes = (x: number, y: number, z: number, r: number, h: number, c: number)=> {
    const points = [[0, 0], [.88, 0], [.99, .17], [1, .34], [.90, .51], [.68, .66], [.31, .81], [.095, .94], [.04, 1], [0, 1]];
    stone.add(new T.LatheGeometry(points.map(([a, b])=>new T.Vector2(a*r, b*h)), 20), c, [x, y, z]);
    stone.stick([x, y+h, z], [x, y+h+r*1.3, z], .048, gold, .042, 7);
    stone.oval([x, y+h, z], [r*.14, r*.14, r*.14], gold);
    stone.box([x, y+h+.91*r, z], [.74*r, .137, .102], gold);
    stone.box([x, y+h+.59*r, z], [.51*r, .083, .071], gold, [0, 0, -.25]);
  };
  function church(x: number, y: number, z: number, s: number, bell: boolean) {
    const w = bell?2.06:5.12;
    stone.box([x, y+4*s, z], [w*2*s, 8*s, w*1.5*s], pale);
    for (let j = 0;j<5;j++) {
      const a = x+(j-2)*w*.35*s;
      stone.box([a, y+4.21*s, z+w*.75*s], [.65*s, 2.51*s, .17*s], dark);
      stone.oval([a, y+5.47*s, z+w*.75*s], [.33*s, .32*s, .103*s], dark);
    }
    for (const h of [7.43, 7.88]) stone.box([x, y+h*s, z], [(w*2+.73)*s, .26*s, (w*1.5+.61)*s], pale);
    for (let j = 0;j<(bell?3:1);j++) {
      const l = y+(8+j*3.8)*s, r = (bell?2.23-j*.38:3.44)*s;
      stone.stick([x, l, z], [x, l+3.8*s, z], r*.87, 0x463c37, r*.87, 12);
      for (let k = 0;k<10;k++) {
        const a = Math.PI*k/5, b = x+.94*r*Math.cos(a), d = z+.94*r*Math.sin(a);
        stone.stick([b, l, d], [b, l+3.68*s, d], .194*r, pale, .171*r, 8);
      }
      for (const h of [0, .31, 3.25, 3.66]) stone.stick([x, l+h*s, z], [x, l+(h+.26)*s, z], 1.18*r, pale, 1.2*r, 12);
    }
    const base = y+(bell ? 19.55 : 11.85)*s;
    domes(x, base, z, (bell ? 1.8 : 4.22)*s, (bell ? 2.81 : 4.3)*s, tin);
    if (bell) {
      stone.stick([x, base+2.3*s, z], [x, base+8.66*s, z], .51*s, tin, .025, 9);
      stone.oval([x, base+8.23*s, z], [.21, .21, .21], gold);
      stone.box([x, base+8.5*s, z], [.85*s, .08, .093], gold);
    } else for (const i of [-1, 1]) for (const j of [-1, 1]) {
      const a = x+i*3.96*s, b = z+2.86*j*s;
      stone.stick([a, base-4*s, b], [a, base-.64*s, b], 1.16*s, pale, 1.16*s, 12);
      domes(a, base-.74*s, b, 1.36*s, 2.08*s, tin);
    }
  }
  function house(x: number, y: number, z: number, w: number, h: number) {
    const c = [0xc4af90, 0x885d42, 0xe5ceb0, 0xb08b68, 0x957450][Math.floor(rnd()*5)];
    const r = [0x564a41, 0x504238, 0x5a5b50, 0x754636][Math.floor(rnd()*4)];
    stone.box([x, y+h*.5, z], [w, h, 5], c);
    for (const s of [-1, 1]) {
      stone.box([x, y+h+.86, z+s*1.51], [w+.49, .26, 3.72], r, [s*.584, 0, 0]);
      stone.box([x+s*(w*.5-.12), y+h*.5, z+2.5], [.23, h, .12], pale);
    }
    if(z>36&&z<100&&Math.abs(x)<=12)lane.face(x,z,w,h);
    const brownTrim = 0x876c53;
    // Close the gables on the return view and put windows on the
    // street side. The lane faces south, the western row faces east.
    if(z>0){
      for(const side of [-1,1]){
        for(let j=0;j<8;j++)stone.box([x+side*w*.499,y+h+.102+j*.204,z],[.111,.209,5.21-j*.63],c);
        if(x< -17&&side===1||z>36&&Math.abs(x)<=12&&side*x<0){
          for(let j=0;j<3;j++){
            const a=x+.5*w*side;
            stone.box([a,y+h-1.39,z+j*1.42-1.45],[.18,1.46,1.12],brownTrim);
            (j===1?lights:stone).box([a+.097*side,y+h-1.37,z+j*1.42-1.45],[.092,1.16,.857],dark);
            stone.box([a+.14*side,y+h-1.37,z+j*1.42-1.45],[.05,1.23,.049],pale);
          }
        }
      }
      for(let j=0;j<5;j++){
        const a=x+(j-2)*w/5;
        stone.box([a,y+h-1.317,z-2.52],[.974,1.294,.111],0xba965e);
        (j%3?stone:lights).box([a,y+h-1.304,z-2.57],[.751,1.072,.108],dark);
        stone.box([a,y+h-1.305,z-2.637],[.061,1.156,.046],pale);
        stone.box([a,y+h-1.182,z-2.624],[.789,.065,.051],pale);
        stone.box([a,y+h-.642,z-2.65],[1.135,.112,.32],brownTrim);
      }
      for(let j=0;j<3;j++)stone.box([x,y+h-.17*j,z-2.57],[w+.19,.091,.16],brownTrim);
    }
    stone.box([x+w*.33, y+h+1.3, z], [.49, 2.7, .6], 0xab826b);
    stone.box([x+w*.33, y+h+2.54, z], [.64, .176, .76], brownTrim);
    stone.box([x, y+h-.083, z+2.52], [w+.24, .17, .24], brownTrim);
    if (z> -52) for (let a = -w*.48;a<w*.48;a+=.57) {
      stone.box([x+a, y+h+.987, z+1.595], [.041, .068, 3.65], brownTrim, [.584, 0, 0]);
    }
    for (let j = 0;j<w-1;j+=1.37) {
      const a = x-w/2+j+.75;
      for (let b = h-1.47;b>.5;b-=2.82) {
        stone.box([a, b+y, z+2.51], [.848, 1.345, .112], pale);
        if (z> -52) {
          stone.box([a, b+y+.707, z+2.61], [1.04, .1, .245], pale);
          stone.box([a, b+y-.64, z+2.61], [.98, .084, .267], pale);
          stone.box([a, b+y, z+2.67], [.053, 1.16, .044], brownTrim);
          stone.box([a, b+y+.113, z+2.67], [.69, .055, .044], brownTrim);
        }
        (rnd()<.19 ? lights:stone).box([a, b+y, z+2.59], [.632, 1.11, .125], rnd()<.19?0x744329:dark);
      }
    }
  }
  for (let i = 0;i<5;i++) {
    const z = -41-i*12, h = .39+i*2.46;
    stone.box([-18, h-5, z], [180, 10, 13], 0x687039);
    for (let x = -97;x<60;) {
      const w = 4+6*rnd();
      house(x+w/2, h, z+1.9*rnd(), w, 2.9+Math.floor(rnd()*2)*2.68+.51*rnd());
      x+=w+.52+rnd()*2.5;
    }
  }
  church(-42, 8, -74, 1.16, false);
  church(-55, 5, -75, 1.01, true);
  church(-20, 3, -70, .87, false);
  church(-83, 7, -81, .78, true);
  church(47, 7, -48, .85, true);
  church(58, 6, -50, .77, false);
  house(9.9, 0, -12, 8.57, 5.46);
  house(16.3, 0, -14, 4.21, 3.3);
  house(-23.2, 0, -13, 7.92, 4.63);
  house(-31.4, 0, -22, 9.9, 4.85);
  // Stage road to the bridge, carts and pedestrians on the parapet.
  stone.box([-8, -.09, -10], [18, .23, 10.23], 0x776247);
  stone.box([-8, .394, -25], [3.46, .33, 22], brown());
  function brown() {return [0x645142, 0x523d31, 0x6c533a][Math.floor(rnd()*3)];}
  for (let j = 0;j<19;j++) {
    const z = -14-j*1.13;
    for (const x of [-9.49, -6.51]) stone.stick([x, 0, z], [x, 1.4, z], .098, dark);
  }
  for (const x of [-9.49, -6.51]) stone.box([x, 1.42, -24.4], [.15, .137, 21], brown());
  stone.box([-20, .065, -25], [78, .16, 20], 0x9da9a3);
  for (let j = 0;j<430;j++) {
    const x = -36+rnd()*28, z = -34+rnd()*18;
    stone.box([x, .146, z], [.18+1.71*rnd(), .011, .012+rnd()*.096], rnd()>.5?0x6b7471:0xd7cead);
  }
  for (const [x, z] of [[-7.91, -21], [-7.06, -26], [-6.96, -28], [-8.9, -32]]) {
    const y = z< -14 ? .56:0;
    const coat = rnd()>.5 ? 0x714331 :0x483b2d;
    stone.oval([x, 1.61+y, z], [.111, .135, .118], 0x684532);
    stone.stick([x, y+.56, z], [x, 1.45+y, z], .204, coat, .14);
    for (const i of [-1, 1]) {
      stone.stick([x+i*.093, .62+y, z], [x+i*.099, y, z+.21*i], .068, dark);
      stone.stick([x+i*.155, 1.4+y, z], [x+i*.233, y+.76, z-.2*i], .064, coat);
    }
  }
  for (const side of [-1, 1]) {
    const {man, turn} = person(assets, side<0?4:6, 'cap', side<0 ? 0x70553a : 0x555049, 0x393632);
    turn('thighL', -.32);turn('shinL', .34);
    turn('thighR', .12);turn('shinR', .25);
    turn('upperL', .25);turn('armL', -.59);
    turn('upperR', -.41);turn('armR', -.74);
    turn('skull', side*.073, -side*.73);
    man.rotation.y = side*.84;
    man.position.set(-9.23+side*.57, .065, -12.76+side*.39);
    root.add(man);
  }
  for (let i = 0;i<14;i++) {
    const x = -23+rnd()*10, y = 9+3*rnd(), z = -28+6*rnd();
    stone.line([[x-.3, y+.14, z], [x-.19, y+.153, z], [x, y, z], [x+.16, y+.09, z], [x+.29, y+.05, z]], .018, 0x2b2823, 8);
  }
  // Continue the road behind the viewer on arrival. On departure we see
  // roofs falling away towards a bend rather than the end of the set.
  for(let i=0;i<12;i++){
    const centre=i*8.4-53;
    const x=Math.abs(centre)<10?centre+(centre<0?-31:43):centre;
    house(x,0,50+3.1*Math.cos(i),7.85,3.2+3*rnd());
    house(x-1,0,65+6*rnd(),9,5+rnd()*3);
    house(-27.4-i*.21,0,3+i*5,6.86,3.54+1.37*Math.cos(i*1.7));
  }
  church(3.38,0,102,.59,true);
  church(14,0,77,.81,false);
  church(20,0,74,.72,true);
  for(let i=0;i<6;i++){
    const x=i%2?-7.477:8.63;
    house(x,0,40+5.29*Math.floor(i/2),7.9,3.16+1.8*rnd());
  }
  for(const [x,z,w,h] of [[-9.23,55.72,7.37,3.23],[9.187,58.19,7.44,3.77],[-11,74,9,4.12],
      [-16,86,8,3.16],[16.5,92,8.112,3.86],[3.92,123,8.236,3.121],[-7,138,6.6,3.85]])house(x,0,z,w,h);
  for(const [x,z,h] of [[-10.43,61.27,3.956],[9.54,64.72,3.1],[-10.9,67.6,3.626],[10.78,84.4,4.85],[-11.06,91.75,3.88],[9.43,90.24,3.881]])house(x,0,z,7.64,h);
  stone.box([0,-.157,46],[24,.29,24],0x644330);
  stone.finish(root, new T.MeshLambertMaterial({ vertexColors:true, color:0xa6a393 }), false);
  const panes=lights.finish(root,new T.MeshBasicMaterial({vertexColors:true}),false);
  const p=panes.geometry.attributes.position;
  const after=new Float32Array(p.count);
  for(let i=0;i<p.count;i+=24){
    // Same time on both sides of one window. Leave some houses asleep.
    after.fill(rnd()>.29?5+54*rnd():-1,i,i+24);
  }
  panes.geometry.setAttribute('after',new T.BufferAttribute(after,1));
  panes.material.onBeforeCompile=s=>{
    s.uniforms.hour=hour;
    s.vertexShader='uniform float hour;attribute float after;\n'+s.vertexShader.replace('#include <color_vertex>',`
      #include <color_vertex>
      vec3 lamp=vec3(1.048,.498,.124);
      if(position.z>36.){
        float light=.53+.161*sin(after)+.17*sin(position.x*2.+position.z*.74)+.023*sin(hour*13.+position.z);
        lamp*=light*vec3(1.3,.93,.67);
      }
      vColor.rgb=mix(vColor.rgb*.87,lamp,smoothstep(after,after+.71,hour));`);
  };
  lane.raise(root);
  trees(root);
}

function trees(root: T.Group) {
  const rnd = dice(1301), b = new Batch(), leaves: number[] = [], tones: number[] = [], tex: number[] = [];
  // Each twig is a cluster of narrow leaves. Cross the sprays in depth
  // and alpha-test the small spaces between the leaves against the sky.
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = 'white';
  for (let i = 0;i<375;i++) {
    const a = rnd()*6.28, d = 112*rnd();
    ctx.beginPath();
    ctx.ellipse(128+d*Math.cos(a), 128+d*Math.sin(a), 4+9*rnd(), 2+4*rnd(), a+.81*rnd(), 0, Math.PI*2);
    ctx.fill();
  }
  const mask = new T.CanvasTexture(canvas);
  const twig=dice(1802);
  // One taper in each of two crossing planes. No caps inside a twig.
  const limbs:number[]=[];
  const shoot=(a:Point,end:Point,r:number)=>{
    for(const [dx,dz] of [[r,0],[0,r]])limbs.push(
      a[0]-dx,a[1],a[2]-dz, a[0]+dx,a[1],a[2]+dz, end[0]+.27*dx,end[1],end[2]+.27*dz,
      a[0]-dx,a[1],a[2]-dz, end[0]-.27*dx,end[1],end[2]-.27*dz, end[0]+.27*dx,end[1],end[2]+.27*dz);
  };
  const clump = (p: Point, r: number)=> {
    const c = new T.Color([0x656134, 0x42492b, 0x303b26, 0x454b2e, 0x655629][Math.floor(rnd()*5)]);
    for (let i = 0;i<27;i++) {
      const a = 6.28*rnd(), l = r*Math.sqrt(rnd()), x = p[0]+Math.sin(a)*l, y = p[1]+Math.cos(a)*l*.81, z = p[2]+r*rnd();
      const w = r*(.255+rnd()*.31), h = w*(.62+.36*rnd());
      const lit = Math.max(.24,1.01+(y-p[1])*.55)*(.49+rnd()*.74);
      const angle=twig()*Math.PI;
      if(p[2]>-28){
        const joint:Point=[p[0]+.49*(x-p[0]),p[1]+.45*(y-p[1])-.122*r,p[2]+.45*(z-p[2])];
        shoot(p,joint,.022);
        shoot(joint,[x,y,z],.013);
      }
      for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) {
        leaves.push(x+w*(u*2-1)*Math.cos(angle), y+h*(v*2-1)+u*.12*Math.sin(a), z+w*(u*2-1)*Math.sin(angle));
        tex.push(u, v);
        tones.push(c.r*lit, c.g*lit, c.b*lit);
      }
    }
  };
  for (const [x, y, z, height] of [[-13.2, 0, -7.1, 8.41], [-16.45, 0, -13, 4.32], [-4.3, 0, -9, 3.35], [5.33, 0, -8.21, 7.2], [8.32, 0, -6.1, 5.67],
    [-21.7,0,7.9,6.39],[-17.92,0,12.13,7.82],[-19.6,0,-2.91,5.87],[-4.06,0,39.4,7.18],[6.94,0,42.33,8.61],[7.5,0,29,4.91],
    [-4.8,0,52,5.2],[7.12,0,53.88,6.71],[-7.12,0,64.33,7.82],[5.2,0,70,6.45],[-6.05,0,78.45,5.67],
    ...Array.from({length:31}, ()=>[-64+rnd()*112, 3+rnd()*6, -39-rnd()*33, 4+6*rnd()])]) {
    const view = (x+3.05)/(2.26-z);
    const h = z< -30 && view>-.84 && view<-.39 ? height*.37 : height;
    const tip: Point = [x+.56, y+h, z];
    b.stick([x, y, z], tip, h*.035, 0x35291c, .031, 8);
    for (let i = 0;i<13;i++) {
      const a = rnd()*6.283, k = rnd(), r = h*(.11+.26*k);
      const end: Point = [x+r*Math.cos(a), y+h*(1-.53*k), z+r*Math.sin(a)];
      b.stick([x+.56*(.65-.44*k), y+h*(.65-.44*k), z], end, .071, 0x473827, .018, 6);
      clump(end, h*(.097+.124*rnd()));
    }
  }
  b.finish(root, undefined, false);
  const bark=new T.BufferGeometry();
  bark.setAttribute('position',new T.Float32BufferAttribute(limbs,3));
  root.add(new T.Mesh(bark,new T.MeshBasicMaterial({color:0x302419,side:T.DoubleSide})));
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(leaves, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(tones, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(tex, 2));
  root.add(new T.Mesh(geo, new T.MeshBasicMaterial({vertexColors:true, map:mask, alphaTest:.34,side:T.DoubleSide})));
}
