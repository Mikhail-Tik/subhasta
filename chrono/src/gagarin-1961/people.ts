import { randomSequence as dice } from './workshop';
import * as T from 'three';
import { Carving, HIDE, MANE, METAL } from './carving';
import { dress, skeleton, type Fabric, type Wardrobe } from './skins';

// Details share the rest axes of the head and move with its bone.
export type Hat = 'cap' | 'bare';
const hairAndHat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .86, side: T.DoubleSide });

function portrait(seed: number, hat: Hat, near: boolean) {
  const k = new Carving(), rand = dice(718 + seed);
  const dark = [0x33231b, 0x402f23, 0x4b443e, 0x251c18][seed % 4];
  // A short, continuous hairline under the cap. Keep the small locks
  // against the scalp instead of hanging over the ears like teeth.
  k.rows(19,64,true,(j,i)=>{
    const a=i*Math.PI/32, depth=1.615+.062*Math.cos(a)+.012*Math.sin(2*a);
    const h=depth+(1.714-depth)*j/18;
    const r=1+.016*Math.cos(19*a+22*h)-.103*(j/18)**3;
    k.vertex([.079*r*Math.sin(a),h,.047+.103*r*Math.cos(a)],
      [Math.sin(a),.07,Math.cos(a)],dark,MANE,.79+.125*Math.cos(29*a+62*h));
  });
  for (const s of [-1, 1]) {
    k.oval([s * .0294, 1.6355, .1288], [.0144, .0142, .0147], 0xe0d3c7, HIDE);
    k.oval([s * .0296, 1.634, .1425], [.0061, .0061, .0015], [0x584232,0x526663,0x4f4631][seed%3], HIDE);
    k.oval([s * .0296, 1.634, .1439], [.003, .003, .0006], 0x161311, HIDE);
    k.oval([s * .031, 1.635, .1444], [.00076, .00068, .00025], 0xcee8fb, METAL);
    // The follicles follow the upper lip. Dark roots and pale tips break
    // the edge of the moustache against the cheek.
    if (seed % 3 === 2) for (let j = 0; j < (near ? 137 : 18); j++) {
      const t = rand(), x = .0005 + .025 * t, y = 1.584 - .014 * t * t - .007 * rand();
      const z = .159 - .013 * t * t, length = .002 + (.012 - .010 * t * t) * rand();
      k.line([[s * x, y, z - .003], [s * (x + .002), y - .002, z + .002], [s * (x + .004), y - length * .76, z + .0004 - .005 * t], [s * (x + .004 + .008 * rand()), y - length - .003 * t, z - .003 - .014 * t]],
        .00025 + .00029 * rand(), [0x503321, 0x714933, 0x38261f, 0x835338][j % 4], MANE, .04, 4);
    }
    if (seed === 0) for (let j = 0; j < 76; j++) {
      const t = rand(), x = .017 + .027 * t, y = 1.631 + .0015 * Math.cos(t * 6.28) - t * .0006, z = .1447 - .004 * (t - .5) ** 2;
      k.line([[x * s, y, z - .002], [(x + .0008) * s, y - .0008, z + .0008], [(x + .002) * s, y - .002 - rand() * .001, z + .002]], .00016, 0x694338, MANE, .045, 2);
    }
    for (let j = 0; j < (near ? 77 : 17); j++) {
      const x = .065 + rand() * .009, y = 1.676 + rand() * .011, z = .082 + rand() * .027;
      k.line([[x * s, y, z], [(x + .002) * s, 1.655, z + .005 + .009 * rand()], [(x + .004) * s, 1.626, z - .01 + .016 * rand()], [(x + .002) * s, 1.631 + .018 * rand(), z - .018 + .016 * rand()]], .00048 + rand() * .00041, j % 4 ? dark : 0x634a35, MANE, .04, 6);
    }
    for (let j = 0; j < (near ? 94 : 26); j++) {
      const t = rand(), x = .009 + t * .039;
      const y = 1.648 + .004 * Math.sin(3.4 * t) + .004 * rand(), z = .1555 - .018 * t * t * t;
      k.line([[x * s, y, z - .003], [s * (x + .003), y + .001, z], [s * (x + .006), y + .0008, z - .001]], .00039, j % 2 ? 0x654333 : 0x795539, MANE, .07, 3);
    }
    for (let j = 0; j < (near ? 176 : 16); j++) {
      const t = rand(), a = 1.09 + t * 2.07, h = .026 + .049 * t + .007 * rand();
      const x = Math.sin(a) * .081 * s, z = .058 + Math.cos(a) * .112;
      k.line([[x * .84, 1.702, z], [x, 1.674, z + .002], [x, 1.69 - .7 * h, z - .009], [x * .97, 1.685 - h, z - .017]], .00078 + rand() * .001, [0x241814, 0x3b2d20, 0x251d18, 0x534131][j % 4], MANE, .03, 5);
    }
  }
  if (hat === 'bare') {
    // A scalp of short overlapping locks with the hairline higher above the eyes.
    k.rows(22, 64, true, (j, i) => {
      const a = Math.PI * i / 32, h = (1.86 - .56 * Math.cos(a) + .04 * Math.sin(17 * a)) * (1 - j / 22);
      const x = Math.sin(h) * Math.sin(a), z = Math.sin(h) * Math.cos(a);
      const r = 1 + .018 * Math.cos(16 * a + h * 3) + .02 * Math.sin(23 * a - h * 4);
      k.vertex([.083 * x * r, 1.666 + .091 * Math.cos(h), .048 + .107 * z * r],
        [x, Math.cos(h), z], dark, MANE, .62 + .11 * Math.sin(16 * a + h * 3));
    });
    for (let i = 0; i < (near ? 355 : 42); i++) {
      const a = rand() * Math.PI * 2, h = .019 + .032 * rand(), x = Math.sin(a), z = Math.cos(a);
      k.line([[-.034 * rand(), 1.73, .037], [.048 * x, 1.75 + .012 * rand(), .052 + .069 * z], [.079 * x, 1.699 + .023 * rand(), .054 + .109 * z],
      [.068 * x + .017 * z, 1.7 - h * (.82 - .52 * z), .054 + .106 * z]], .0011 + rand() * .0013, [dark, 0x30251b, 0x423323][i % 3], MANE, .035, 8);
    }
  } else {
    const band = (a: number, r: number, y: number) => [Math.sin(a) * r - .017 * (y - 1.673), y + .006 * Math.cos(2 * a + .9), .053 + Math.cos(a) * r * 1.18] as [number, number, number];
    const profile = [[.078, 1.667], [.088, 1.67], [.089, 1.673], [.09, 1.703], [.092, 1.706], [.109, 1.712], [.123, 1.739], [.122, 1.746], [.11, 1.75], [.088, 1.746], [.069, 1.748], [.001, 1.758]];
    k.rows(profile.length, 80, true, (j, i) => {
      const a = i * Math.PI / 40, [r, y] = profile[j], w = (j > 4 ? Math.min(1, r * 15) : .22);
      const p = band(a, r + w * (.003 * Math.sin(7 * a) + .002 * Math.cos(11 * a)), y);
      p[0] -= .016 * w; p[1] += w * (.009 * Math.sin(a) + .002 * Math.sin(9 * a));
      k.vertex(p, [Math.sin(a), j > 7 ? 1 : 0, Math.cos(a)], j === 4 ? 0x782820 : j < 4 ? 0x302c28 : [0x414741,0x343739,0x363a42][seed%3], HIDE);
    });
    for (const j of [1, 4, 7]) {
      const loop: [number, number, number][] = [];
      for (let i = 0; i <= 88; i++) {
        const a = i * Math.PI / 44, [r, y] = profile[j], w = j > 4 ? 1 : .22;
        const p = band(a, r + .0008 + w * (.003 * Math.sin(7 * a) + .002 * Math.cos(11 * a)), y);
        p[0] -= .016 * w; p[1] += w * (.009 * Math.sin(a) + .002 * Math.sin(9 * a));
        loop.push(p);
      }
      k.line(loop, j === 4 ? .0017 : .0011, j === 4 ? 0x88332b : 0x44372c, HIDE, 1, 88);
    }
  }
  if(hat==='cap') k.oval([0,1.676,.132],[.081,.005,.058],0x201c18,HIDE);
  if(hat==='cap'){
    k.oval([0,1.696,.159],[.013,.010,.003],0x8b7153,METAL);
    k.oval([0,1.696,.162],[.007,.006,.0014],0x625047,METAL);
  }
  const g = k.finish(); g.computeVertexNormals();
  return new T.Mesh(g, hairAndHat);
}

export function person(assets: Wardrobe, id: number, hat: Hat, coat: number, trousers: number) {
  const near = id < 2, face = ['aksel', 'light', 'beard'][id % 3];
  const man = assets.person(near), rig = skeleton(man), { attach } = rig;
  const colours: Record<string, Fabric> = {
    Face: [0xffeaea, face, 1, .78], Hands: [0xf1dacc, face, 1, .93],
    Coat: [coat, 'wool', 3.5, .85], Facing: [coat, 'wool', 3, .6],
    Breeches: [trousers, 'wool', 3, 1.14], Boots: [0x382a22, 'hide', 2.4, .87],
  };
  man.traverse(o => {
    if (!(isSkinnedMesh(o))) return;
    // A fixed envelope includes all gestures. Avoid a skinning pass on the
    // CPU every time the camera moves between the standing marks.
    o.boundingSphere = new T.Sphere(new T.Vector3(0, .92, .07), 1.17);
    if (o.name === 'Coat') {
      o.geometry=o.geometry.clone();
      const v=o.geometry.getAttribute('position');
      for(let j=0;j<v.count;j++){
        const x=v.getX(j),y=v.getY(j),z=v.getZ(j);
        const fold=(.5+.5*Math.cos(58*y+27*x+1.6*Math.cos(13*y+24*x+id)))**5;
        const weight=.004+.005*Math.exp(-((y-1.08)**2)*130);
        v.setZ(j,z+Math.sign(z)*weight*(.28-fold));
      }
    }
    if (o.name === 'Face' && id !== 0) {
      o.geometry = o.geometry.clone();
      const p = o.geometry.getAttribute('position');
      for (let j = 0; j < p.count; j++) {
        const x = p.getX(j), y = p.getY(j), z = p.getZ(j);
        const jaw = Math.exp(-(((y - 1.56) * 21) ** 2)), nose = Math.max(0, z - .149);
        p.setXYZ(j, x * (1 + .13 * jaw * Math.cos(3 * id)), y + .005 * jaw * Math.sin(2 * id), z + nose * .32 * Math.sin(4 * id));
      }
      o.geometry.computeVertexNormals();
    }
  });
  dress(man, colours, assets.maps, .26 + id * .159);
  attach('skull', portrait(id, hat, near));
  const seams = new Carving();
  for(let j=0;j<6;j++) seams.oval([0,1.387-.067*j,[.114,.135,.137,.124,.117,.124][j]],[.009,.009,.005],0x362e24,HIDE);
  for(const side of [-1,1]){
    for(const add of [0,.004]){
      seams.line([[side*.039,1.44,.084],[side*.081,1.398,.106],[side*.13,1.407,.089],[side*.171,1.407,.047]],.002+add,coat,HIDE,.78,14);
      seams.line([[side*.034,1.435,.081],[side*.101,1.35,.124],[side*.145,1.379,.09]],.006+add,coat,HIDE,.62,9,[0,.8,.3]);
    }
    seams.line([[side*.029,1.296,.143],[side*.079,1.295,.143],[side*.129,1.304,.117]],.0125,coat,HIDE,.98,14,[0,1,.2]);
    seams.oval([side*.078,1.293,.146],[.006,.006,.002],0x594b37,METAL);
  }
  attach('chest',new T.Mesh(seams.finish(),hairAndHat));
  man.traverse(o=>{ if(isMesh(o)) { o.receiveShadow=o.name!=='Face'; o.castShadow=true;
    if(o.material===hairAndHat)o.castShadow=false; }});
  return {man,...rig};
}

// The mechanic checks his wrist, the fitter steadies the pipes, the
// attendant watches the cage. Independent skeletons, lids and breathing.
export function shift(scene:T.Scene,assets:Wardrobe,occupied=false) {
  return [
    [-1.17,11.3,.86,0x34485b], [-6.63,8.44,-.96,0x615744],
    [-4.13,8.72,-1.75,0x333639], [4.15,6.1,2.48,0x47576b],
    [-8.03,5.22,1.16,0x47515b], [4.73,6.58,-2.3,0x282f3c],
    [7.7,1.35,-1.24,0x5a574a],
  ].map(([x,z,yaw,coat],id)=>{
    const {man,turn}=person(assets,id,id%3===1?'bare':'cap',coat,id%2?0x393833:0x293544);
    if(occupied&&(id===2||id===4))return ()=>{};
    scene.add(man);
    man.position.set(x,id===4?1.46:0,z);man.rotation.y=yaw;
    man.scale.set(1+.07*Math.sin(id*6.7),.98+.05*Math.sin(id*3.7),1);
    for(const sd of ['L','R']) {
      const s=sd==='L'?1:-1, a=s*(.085+.041*Math.cos(id));
      turn('thigh'+sd,a,s*.12,s*.063);turn('shin'+sd,.064);turn('foot'+sd,-a-.064,s*.15,-s*.063);
      for(let i=1;i<=5;i++)for(let j=1;j<=3;j++)turn('d'+i+j+sd,0,0,-s*(i===1?.09:.37+.04*i));
    }
    return (time:number)=>{
      const t=time+id*4, breath=Math.sin(t*1.58), lift=Math.max(0,Math.cos(t*.45));
      const close=Math.max(0,Math.cos(t*(1.8+id*.032)))**88;
      const signal=T.MathUtils.smoothstep(time,38,40)-T.MathUtils.smoothstep(time,43,45);
      const watch=T.MathUtils.smoothstep(time,7,9)-T.MathUtils.smoothstep(time,12,14);
      const tyre=Math.cos(t*.86);
      turn('spine',[.045,.14,.063,.25,.04,.32,.17][id],.1*tyre,.038*Math.sin(id*2));
      turn('chest',.012*breath,.14*Math.sin(t*.48),-.023*lift);
      turn('neck',.089-.121*lift);
      turn('skull',(id===0?.16:-.13)+.04*breath-.35*lift,.32*Math.sin(.56*t),.035*Math.sin(t*.42));
      for(const sd of ['L','R']) {
        const s=sd==='L'?1:-1, hold=id%2===0, check=hold&&s===1;
        turn('lid'+sd,.56*close+.06);turn('rim'+sd,-.18*close);
        turn('upper'+sd,(hold?-.33:.05)+.026*breath,s*.062,s*.068);
        turn('arm'+sd,check?-1.24+.18*lift:hold?-.98+.14*breath:-.32-.33*lift,-s*(hold?.51:.12));
        turn('hand'+sd,.1,-s*.18,-s*.18);
        if(id===0){
          turn('upper'+sd,-.39-.17*watch,s*.13,s*.06);
          turn('arm'+sd,-1.02-.3*watch,-s*.74);
          turn('skull',-.053+.14*watch-.18*lift,-.05+.16*tyre,.045*breath);
        }else if(id===1){
          turn('upper'+sd,s>0?-.38-.11*lift:.14,.11*s,.13*s);
          turn('arm'+sd,s>0?-.43+.12*breath:-.25,-s*.15);
          turn('skull',-.21+.23*tyre,.33*breath,.08);
        }else if(id===4&&s===1){
          // The attendant at the top of the stairs signals to the ground crew.
          turn('upperL',-.61-1.6*signal,.36,.33+.15*signal);
          turn('armL',-.39-.41*signal,-.21);
          turn('handL',-.24*signal,.18,.21*breath*signal);
          for(let i=1;i<=5;i++)for(let j=1;j<=3;j++)turn('d'+i+j+'L',0,0,-.32+.285*signal);
        }else if(id===3||id===5){
          turn('upper'+sd,-.61-.19*tyre,.15*s,.18*s);
          turn('arm'+sd,-.56-.18*breath,-.15*s);
          turn('skull',.32+.15*tyre,-.24*lift,.032*breath);
        }else if(id===2){
          turn('upper'+sd,-.1-.22*breath,s*.11,s*.08);
          turn('arm'+sd,s>0?-.44:-1.57,s*.06);
        }
      }
      if(id===2){
        // A fitter climbing the seven 208 mm treads. Keep each planted
        // foot at its tread while the hip travels over it, then transfer
        // weight. Solve thigh and shin angles in the stair plane.
        const phase=T.MathUtils.clamp((time-34.5)*1.17,0,8);
        const leg=(right:boolean)=>{
          const end=Math.floor(phase/2)*2+(right?2:1);
          const q=T.MathUtils.clamp(phase-end+1,0,1);
          const u=q*q*(3-2*q);
          const h=(i:number)=>.208*T.MathUtils.clamp(i,0,7);
          return {height:T.MathUtils.lerp(h(end-2),h(end),u)+.118*Math.sin(Math.PI*q),
            z:T.MathUtils.lerp(end-2,end,u)*.322-.322};
        };
        const a=leg(false),b=leg(true);
        const forward=(a.z+b.z)*.5;
        const floor=Math.min(a.height,b.height)-.009-.033*Math.sin(phase*Math.PI)**2;
        const yaw=1.11;
        man.rotation.y=yaw+Math.PI;
        man.scale.set(1,1,1);
        man.position.set(-6-.25*Math.cos(yaw)-forward*Math.sin(yaw),floor,7.05+.25*Math.sin(yaw)-forward*Math.cos(yaw));
        for(const [k,step] of [['L',a],['R',b]] as const){
          const dy=.851+floor-step.height,dz=step.z-forward;
          const dist=Math.min(.85095,Math.hypot(dy,dz));
          const angle=-Math.atan2(dz,dy)-Math.acos((dist*dist+.42**2-.431**2)/(.84*dist));
          const knee=Math.PI-Math.acos((.42**2+.431**2-dist*dist)/(.84*.431));
          turn('thigh'+k,angle);turn('shin'+k,knee);turn('foot'+k,-angle-knee);
          const swing=.29*Math.sin(phase*Math.PI)*(k==='R'?1:-1);
          turn('upper'+k,swing-.1,0,k==='R'?-.13:.13);turn('arm'+k,-.46-.14*breath);
        }
        const checks=T.MathUtils.smoothstep(time,41,43)-T.MathUtils.smoothstep(time,45,47);
        turn('chest',.071+.02*Math.sin(phase*Math.PI),-.63*checks);
        turn('skull',-.13,-.78*checks);
      }
    };
  });
}

function isSkinnedMesh(o:T.Object3D):o is T.SkinnedMesh {return (o as T.SkinnedMesh).isSkinnedMesh;}

function isMesh(o:T.Object3D):o is T.Mesh {return (o as T.Mesh).isMesh;}
