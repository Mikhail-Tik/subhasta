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
  for (const s of [-1, 1]) {
    k.oval([s * .0294, 1.6355, .1288], [.0144, .0142, .0147], 0xbcaaa0, HIDE);
    k.oval([s * .0296, 1.634, .1425], [.0061, .0061, .0015], 0x382d1e, HIDE);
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
      k.line([[x * s, y, z], [(x + .002) * s, 1.655, z + .005 + .009 * rand()], [(x + .004) * s, 1.626, z - .01 + .016 * rand()], [(x + .002) * s, 1.602 + .026 * rand(), z - .018 + .016 * rand()]], .0011 + rand() * .0016, j % 4 ? dark : 0x634a35, MANE, .04, 6);
    }
    for (let j = 0; j < (near ? 94 : 26); j++) {
      const t = rand(), x = .009 + t * .039;
      const y = 1.648 + .004 * Math.sin(3.4 * t) + .004 * rand(), z = .1555 - .018 * t * t * t;
      k.line([[x * s, y, z - .003], [s * (x + .003), y + .001, z], [s * (x + .006), y + .0008, z - .001]], .00039, j % 2 ? 0x654333 : 0x795539, MANE, .07, 3);
    }
    for (let j = 0; j < (near ? 176 : 16); j++) {
      const t = rand(), a = 1.09 + t * 2.07, h = .036 + .037 * t + .024 * rand();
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
      k.vertex(p, [Math.sin(a), j > 7 ? 1 : 0, Math.cos(a)], j === 4 ? 0x782820 : j < 4 ? 0x312927 : 0x30312d, HIDE);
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
  if(hat==='cap') k.oval([0,1.678,.139],[.084,.006,.067],0x201c18,HIDE);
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
  attach('chest',new T.Mesh(seams.finish(),hairAndHat));
  man.traverse(o=>{ if(isMesh(o)) { o.receiveShadow=true; o.castShadow=true; }});
  return {man,...rig};
}

// The mechanic checks his wrist, the fitter steadies the pipes, the
// attendant watches the cage. Independent skeletons, lids and breathing.
export function shift(scene:T.Scene,assets:Wardrobe) {
  return [
    [-1.17,11.3,.86,0x34485b], [1.35,8.6,-.54,0x615744],
    [-3.88,7.5,-1.5,0x333639], [4.15,6.1,2.48,0x47576b],
    [-6.3,5.4,.8,0x504536], [4.73,6.58,-2.3,0x282f3c],
    [7.7,1.35,-1.24,0x5a574a],
  ].map(([x,z,yaw,coat],id)=>{
    const {man,turn}=person(assets,id,id%3===1?'bare':'cap',coat,id%2?0x393833:0x293544);
    scene.add(man);
    man.position.set(x,0,z);man.rotation.y=yaw;
    man.scale.set(1+.07*Math.sin(id*6.7),.98+.05*Math.sin(id*3.7),1);
    for(const sd of ['L','R']) {
      const s=sd==='L'?1:-1, a=s*(.085+.041*Math.cos(id));
      turn('thigh'+sd,a,s*.12,s*.063);turn('shin'+sd,.064);turn('foot'+sd,-a-.064,s*.15,-s*.063);
      for(let i=1;i<=5;i++)for(let j=1;j<=3;j++)turn('d'+i+j+sd,0,0,-s*(i===1?.09:.37+.04*i));
    }
    return (time:number)=>{
      const t=time+id*4, breath=Math.sin(t*1.58), lift=Math.max(0,Math.cos(t*.45));
      const close=Math.max(0,Math.cos(t*(1.8+id*.032)))**88;
      turn('spine',.073+id%3*.054,0,.038*Math.sin(id*2));
      turn('chest',.012*breath,.14*Math.sin(t*.48),-.023*lift);
      turn('neck',.089-.121*lift);
      turn('skull',(id===0?.16:-.13)+.04*breath-.35*lift,.32*Math.sin(.56*t),.035*Math.sin(t*.42));
      for(const sd of ['L','R']) {
        const s=sd==='L'?1:-1, hold=id%2===0, check=hold&&s===1;
        turn('lid'+sd,.56*close+.06);turn('rim'+sd,-.18*close);
        turn('upper'+sd,(hold?-.33:.05)+.026*breath,s*.062,s*.068);
        turn('arm'+sd,check?-1.24+.18*lift:hold?-.98+.14*breath:-.32-.33*lift,-s*(hold?.51:.12));
        turn('hand'+sd,.1,-s*.18,-s*.18);
      }
    };
  });
}

function isSkinnedMesh(o:T.Object3D):o is T.SkinnedMesh {return (o as T.SkinnedMesh).isSkinnedMesh;}

function isMesh(o:T.Object3D):o is T.Mesh {return (o as T.Mesh).isMesh;}
