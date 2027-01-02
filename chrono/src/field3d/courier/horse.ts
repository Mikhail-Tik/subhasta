import { mane } from './mane';
import { saddleView } from './sectors';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { legs } from './legs';
import { origin, type Ride } from './ride';
import { surfaceHeight } from './land';
import { skeleton, type Wardrobe } from './skins';
import * as T from 'three';
import { along, egg, field, loop, reach, rings, step, type V3, type Volume } from '../shared/form';
import { BODY, CREST, FACE, HEAD, NECK } from '../shared/horseform';
import { atmosphere, dice, type Air } from './air';
import { Carving, EAR, EYE, GLEAM, HIDE, LEATHER, LINEN, MANE, METAL } from './carving';

const bay = 0x844a35, dark = 0x211916, hide = 0x41271d, brass = 0xd69a4e, iron = 0xb8a897;
// A stronger lower jaw, soft tissue around the mouth and the flare of the nostril.
const skull = [...HEAD,
egg([.042, 1.665, -1.097], [.059, .11, .1], .028),
egg([.019, 1.407, -1.387], [.05, .052, .079], .028),
egg([.024, 1.438, -1.423], [.045, .049, .046], .023),
egg([.013, 1.37, -1.342], [.037, .042, .045], .024),
];
function skin(k: Carving, list: Volume[], near: Volume[], axis: V3[], rows: number, sides: number, max: number, ends: [number, number]) {
  const shape = rings(list, near, axis, rows, sides, max, ends), leg = axis[0][0] > 0;
  for (const sign of leg ? [1, -1] : [1]) {
    k.rows(shape.length, sides, true, (j, i) => {
      const { p: [x, y, z], n: [a, b, c] } = shape[j][i];
      const ao = step(-.04, .16, field(near, x + .16 * a, y + .16 * b, z + .16 * c));
      const shade = (.38 + .62 * ao) * (leg ? .26 + .74 * step(.32, .81, y) : 1);
      k.vertex([x * sign, y, z], [a * sign, b, c], bay, HIDE, shade);
    });
  }
}

// Thin folded pinna. The two edges turn inwards, the tip leans
// towards the other ear. The guard hairs use the very same edge.
function pinna(s:number, t:number, x:number, z:number):V3 {
  const round=Math.sin(t*Math.PI), curl=Math.max(0,-z);
  const w=.00035+Math.sqrt(1-t)*(.018+.021*t+.011*round);
  return [
    s*(.049+.037*t+.012*round-.014*t**5+x*w),
    1.846+.143*t+.005*round*x-.008*t**7,
    -1.018-.039*t+.008*round+w*(z*.71-.32*x)+.034*round*curl**2-.009*round*x**4,
  ];
}

function face(k: Carving) {
  const rnd = dice(50);
  for (const s of [-1, 1]) {
    // Rolled ears, hollow on the forward face.
    k.rows(28, 36, true, (j, i) => {
      const t = j / 27, a = i / 36 * 2 * Math.PI, x = Math.sin(a), z = Math.cos(a);
      const rim = Math.sin(Math.PI * t);
      const inner=z<0 && Math.abs(x)<.81;
      const rolled=z<0 && Math.abs(x)>.81;
      const norm:V3=inner?[s*x*.49,.08,-.9]:[s*(x+.26*z),.04+.46*t,z-.17*x];
      k.vertex(pinna(s,t,x,z),norm,rolled?0x936240:inner?0x8e4836:0x42251d,
        EAR,inner?.81-.5*rim:.98-.46*t);
    });
    // Tufts grow towards the hollow from just inside the folded lip.
    for(let i=0;i<85;i++){
      const t=.1+.78*rnd(), side=i%2?1:-1;
      const [x,y,z]=pinna(s,t,side*.79,-.613);
      k.line([[x,y,z],[x-.004*s*side,y+.004,z-.003],[x-.009*s*side,y+.004+rnd()*.009,z-.006]],
        .00061,i%4?0x2f190e:0x603220,EAR,.08,3);
    }
    // The edge of the crownpiece bends behind the ear, under the forelock.
    for(const j of [-1,0,1]){
      const path:V3[]=[];
      for(let i=0;i<=16;i++){
        const t=i/16;
        path.push([s*(.078+.018*Math.sin(t*3.1)-.078*t*t),1.812+.083*Math.sin(t*1.53),
          -.996-.063*t+.009*j]);
      }
      k.line(path,j?.00081:.011,j?0x906543:0x352016,LEATHER,1,22,[0,0,1]);
    }
    // Dark limbus and tear line; the bright edge sits inside the upper lid.
    k.oval([s * .087, 1.756, -1.172], [.017, .015, .023], 0x251509, EYE, s * .31, -.23);
    k.oval([s * .1, 1.756, -1.176], [.005, .006, .014], 0x090706, EYE, s * .31, -.23);
    for (const above of [-1, 1]) {
      const lid: V3[] = [];
      for (let i = 0; i <= 12; i++) {
        const a = i / 12, w = Math.sin(a * Math.PI);
        lid.push([s * (.079 + .018 * w + .006 * a), 1.75 + .009 * a + above * (above > 0 ? .013 : .011) * w, -1.199 + .051 * a]);
      }
      k.line(lid, above > 0 ? .0048 : .0034, 0x35221e, HIDE, .69, 22);
      if (above > 0) for (let i = 2; i < 12; i++) {
        const [x, y, z] = lid[i];
        k.line([[x, y, z], [x + s * .006, y - .001, z - .001], [x + s * (.007 + .006 * rnd()), y + .002, z - .003]], .00064, dark, MANE, .09, 4);
      }
    }
    k.oval([s * .102, 1.76, -1.181], [.0024, .0021, .0052], 0xd3e6f4, GLEAM, s * .35);
    k.oval([s * .104, 1.753, -1.177], [.0014, .0011, .0018], 0xffb568, GLEAM);
    // Flared rim of the nostril, lower lip, chin whiskers.
    k.oval([s * .053, 1.439, -1.449], [.014, .023, .017], 0x100d0c, LEATHER, s * .78, -.56);
    k.line([[s * .066, 1.426, -1.425], [s * .067, 1.445, -1.434], [s * .049, 1.464, -1.456],
    [s * .035, 1.451, -1.467], [s * .044, 1.43, -1.464]], .006, 0x483832, HIDE, .63, 24);
    k.line([[s * .001, 1.352, -1.411], [s * .041, 1.361, -1.389], [s * .056, 1.39, -1.351], [s * .05, 1.425, -1.314]], .003, 0x160f0f, HIDE, .6, 18);
    for (let i = 0; i < 33; i++) {
      const y = 1.371 + rnd() * .045, z = -1.436 + rnd() * .06;
      const x = s * reach(skull, [0, y, z], 1, 0, 0, .2);
      k.line([[x, y, z], [x + s * .01, y - .004, z - .007], [x + s * rnd() * .025, y - .014 * rnd(), z - .02 * rnd()]], .00026, 0x583c2a, MANE, .12, 4);
    }
    const cheek: V3[] = [[s * .076, 1.879, -1.036], [s * .095, 1.802, -1.09], [s * .111, 1.706, -1.136], [s * .094, 1.626, -1.192], [s * .074, 1.55, -1.26], [s * .075, 1.478, -1.313]];
    k.line(cheek, .014, hide, LEATHER, .88, 35, [0, 1, -1]);
    k.line(cheek.map(([x, y, z]) => [x + s * .0028, y + .006, z - .007]), .0008, 0x996b44, LEATHER, .94, 35);
    for (const [x, y, z] of [cheek[1], cheek[4], cheek[5]]) {
      k.oval([x + .004 * s, y, z], [.003, .004, .004], brass, METAL);
    }
    k.add(new T.TorusGeometry(.03, .0043, 10, 36).rotateY(Math.PI / 2).translate(s * .078, 1.45, -1.312), iron, METAL);
    k.oval([s * .078, 1.45, -1.312], [.006, .009, .009], brass, METAL);
    k.line([[s * .061, 1.858, -1.046], [s * .106, 1.753, -1.029], [s * .113, 1.652, -1.048], [s * .081, 1.548, -1.094], [0, 1.524, -1.104]], .011, hide, LEATHER, 1, 26, [0, 0, 1]);
    // Rectangular cheek buckle.
    for (const a of [-1, 1]) {
      const y = 1.69 + a * .016, z = -1.146 + a * .01;
      k.line([[s * .115, y - .008, z + .013], [s * .115, y + .008, z - .013]], .0019, brass, METAL, 1, 3);
      k.line([[s * .115, 1.674 + a * .008, -1.156 - a * .013], [s * .115, 1.706 + a * .008, -1.136 - a * .013]], .0019, brass, METAL, 1, 3);
    }
  }
  // Fitted bands, with raised edges along each side.
  for (const t of [.177, .7]) {
    const band = loop(skull, FACE, t, 64, .2);
    const points = band.at.map((p, i): V3 => [p[0] + band.out[i][0] * .007, p[1] + band.out[i][1] * .007, p[2] + band.out[i][2] * .007]);
    points.push(points[0]);
    k.line(points, .014, hide, LEATHER, 1, 80, band.along);
    for (const side of [-1, 1]) k.line(points.map(([x, y, z]) => [1.028 * x, y + side * .01 * band.along[1], z + side * .01 * band.along[2]]), .0013, 0x9a724d, LEATHER, 1, 80);
  }
}

function hair(k: Carving) {
  const rnd = dice(1773), colour = () => [0x2f2420, 0x392920, 0x2b201e, 0x443126][Math.floor(rnd() * 4)];
  // Broken guard hairs on the ear rim pick up the light individually.
  const tips=dice(193);
  for (const s of [-1,1]) for (let i=0;i<93;i++) {
    const t=.14+.831*tips(), side=i%2?-1:1;
    const [x,y,z]=pinna(s,t,side*.96,-.28);
    k.line([[x,y,z],[x+s*side*.002,y+.004,z-.001],[x+s*side*.0004,y+.005+tips()*.007,z+.002]],
      .00044,i%5?0x4e3122:0xba905c,EAR,.04,4);
  }
  // A dark continuous undercoat, then overlapping, tapering locks. Sink
  // each root into the crest instead of exposing blunt ends from the saddle.
  k.oval([0,1.868,-1.015],[.046,.031,.064],0x301b0f,MANE,0,-.3);
  k.rows(94, 24, false, (j, i) => {
    const t = .03 + .97 * j / 93, a = -.32 + i / 23 * 1.32;
    const { p, y, z } = along(CREST, t);
    const x = Math.sin(a), dy = -Math.cos(a) * z, dz = Math.cos(a) * y;
    const ripple = Math.sin(32*t+2*a) + .52*Math.sin(71*t+4*a);
    const r = reach(BODY, p, x, dy, dz, .5) + .01 + .0024*ripple
      - .026 * ((i / 23 - .5) * 2) ** 4 - .022 * ((j / 93 - .5) * 2) ** 8;
    k.vertex([x * r, p[1] + dy * r, p[2] + dz * r], [x, dy, dz], 0x2e1b0d, MANE, .85+.15*ripple);
  });
  // From above the poll the crest merges into the forelock.
  for (let i=0;i<63;i++) {
    const x=(rnd()-.5)*.064, fall=rnd(), h=1.89+.029*fall;
    k.line([[x,1.848,-1.05],[x*.86-.011*fall,h,-1.005],
      [x-.014*fall,h-.008,-.951],[x+.013,h-.027,-.91],
      [x+.032+.015*fall,1.78+.031*fall,-.829-.03*fall]],
      .0014+.0015*rnd(),colour(),MANE,.041,8,[1,0,0]);
  }
  for (let i = 0; i < 99; i++) {
    const x = (rnd() - .5) * .095, w = rnd();
    const arch=.006*Math.sin(i*14.)+.004*Math.cos(i*37.);
    k.line([[x, 1.88, -1.005], [x - .018+.013*w, 1.867 + arch, -1.09+.01*arch], [x * .86+.009*w, 1.856 + w * .008, -1.155], [x * .68 + .011, 1.856 - .099 * w, -1.171 - .08 * w]], .0028, colour(), MANE, .09, 10);
    k.line([[x, 1.37, .81], [x, 1.35, .956], [x * 1.67, 1.07, 1.034], [x * 1.88, .73, 1.028 + w * .05], [x * .85, .22 + .27 * rnd(), .93 + w * .18]], .012, colour(), MANE, .16, 16);
  }
}

function saddle(k: Carving) {
  // Closed band. Every point on the underside is found on the same
  // cross section as the model in Blender, not a chord across the belly.
  const strap = (a: number, z: number, thick: number): V3 => {
    const x = Math.sin(a), y = Math.cos(a), origin: V3 = [0, 1.185, z];
    const d = reach(BODY, origin, x, y, 0, .58) + thick + .019 * step(-.52, .08, y);
    return [d * x, origin[1] + d * y, z];
  };
  k.rows(18, 108, true, (j, i) => {
    const a = i * Math.PI / 54, z = -.228 + .076 * j / 17;
    k.vertex(strap(a, z, .008 + .003 * Math.sin(j * .56)), [Math.sin(a), Math.cos(a), 0], j === 1 || j === 16 ? 0x906444 : 0x442614, LEATHER);
  });
  for (const z of [-.227, -.154]) {
    k.line(Array.from({ length: 97 }, (_, i) => strap(i * Math.PI / 48, z, .008)), .0038, 0x4c2f1b, LEATHER, 1, 98);
  }
  // The blanket follows the barrel on each side of the spine.
  k.rows(37, 41, false, (j, i) => {
    const z = (j / 36 - .5) * .91, a = (i / 40 - .5) * 3.49;
    const x = Math.sin(a), y = Math.cos(a), base: V3 = [0, 1.185, z], r = reach(BODY, base, x, y, 0, .56) + .021 + .057 * step(.24, .455, Math.abs(z)) * step(.33, .9, Math.abs(x));
    const edge = Math.min(j, 36 - j, i, 40 - i);
    k.vertex([x * r, base[1] + y * r, z], [x, y, 0], edge === 1 ? 0xad7d48 : edge === 2 ? 0x83241c : 0x24312c, LINEN);
  });
  // Concave seat with a raised cantle. A second, turned lip catches the light.
  k.rows(49, 37, false, (j, i) => {
    const t = i / 18 - 1, z = (j / 48 - .5) * .58, h = z / .29;
    const w = .167 + .042 * h + .028 * h * h, sag = 1.51 + .057 * h * h + .018 * h;
    k.vertex([t * w, sag - .085 * t * t, z], [t, .88, -.58 * h], i === 1 || i === 35 ? 0xa27342 : 0x613b26, LEATHER, .89 + .09 * h);
  });
  // The two padded bows arch over the spine. Their ends tuck below
  // the flaps, with a narrow rolled edge following the raised leather.
  for (const back of [-1, 1]) {
    const edge: V3[] = [];
    k.rows(65, 26, true, (j, i) => {
      const t = j / 32 - 1, a = i * Math.PI / 13, h = Math.cos(a), v = Math.sin(a);
      const w = .215 + .021 * back, crown = 1.585 + .043 * back;
      const x = w * t, y = crown - .156 * t * t, z = back * (.26 - .083 * t * t);
      const r = .051 - .014 * t * t;
      const q: V3 = [x + .017 * h * t, y + r * h, z + .047 * v + back * h * .014];
      k.vertex(q, [1.18 * t * h, h, v], 0x41261a, LEATHER, .82 + .17 * h);
      if (i === 0) edge.push(q);
    });
    k.line(edge, .0038, 0x8f6540, LEATHER, 1, 64);
  }
  for (const s of [-1, 1]) {
    k.rows(33, 17, false, (j, i) => {
      const a = j / 16 - 1, t = i / 16, z = -.015 + .238 * a;
      const x = .146 + .037 * a + .103 * t - .022 * t * t;
      const y = 1.476 + .051 * a * a + .022 * a - .146 * t * t;
      k.vertex([s * x, y, z], [s * t, .79 - t * .56, a * .54], j === 1 || j === 31 ? 0x805236 : 0x41291e, LEATHER);
    });
    k.line([[s * .173, 1.48, -.24], [s * .213, 1.452, -.112], [s * .243, 1.442, .083], [s * .206, 1.509, .264]], .0062, 0x82543e, LEATHER, 1, 28);
  }
  // Both the cloth and its straps follow the same curved centreline.
  // The leather compresses the roll and its turned edges tuck underneath.
  const roll=(x:number,i:number,band=-1)=>{
    const a=i*Math.PI/12, y=Math.cos(a), z=Math.sin(a);
    const cinch=1-step(.011,.035,Math.abs(Math.abs(x)-.21));
    const lift=band<0?0:band===0||band===12?-.005:.004+.0014*Math.sin(Math.PI*band/3)**2;
    const r=.079-.004*cinch+lift;
    const tone=.77+.1*Math.sin(9*a+10*x)+.056*Math.sin(21*a-6*x)-.18*cinch;
    k.vertex([x,1.575-.9365*x*x+r*y,.397+r*z],[1.873*x*y,y,z],
      band<0?0x70614f:hide,band<0?LINEN:LEATHER,band<0?tone:.83+.13*Math.sin(Math.PI*band/3));
  };
  k.rows(33,24,true,(j,i)=>roll(.62*(j/32-.5),i));
  for (const s of [-1, 1]) {
    k.rows(13,24,true,(j,i)=>roll(s*.21+.0028*(j-6),i,j));
    k.oval([s * .31, 1.485, .397], [.009, .078, .079], 0x71614d, LINEN);
    for (let i = 0; i < 4; i++) k.add(new T.TorusGeometry(.017 + i * .017, .0032, 6, 28).rotateY(Math.PI / 2).translate(s * .32, 1.485, .397), 0x4a3b30, LINEN);
    // A turned skirt, fuller at the knee and hollowed under the thigh.
    const welt: V3[] = [];
    k.rows(27, 80, true, (j, i) => {
      const a = i * Math.PI / 40, t = j / 26 * Math.PI, r = Math.sin(t);
      const y = Math.cos(a) * r, z = Math.sin(a) * r;
      const x = .269 + .034 * Math.cos(t) - .045 * y - .015 * y * y - .009 * z;
      const q: V3 = [s * x, 1.335 + .177 * y + .028 * z, -.032 + .218 * z + .042 * y - .044 * y * y];
      k.vertex(q, [s * Math.cos(t), .37 * Math.cos(t) + .35 * y, .21 * z],
        j === 10 ? 0x76503c : 0x56331f, LEATHER, .9 + .1 * y);
      if (j === 10) welt.push([q[0] + .002 * s, q[1], q[2]]);
    });
    k.line([...welt, welt[0]], .0031, 0x835238, LEATHER, 1, 80);
    for (const z of [-.154, .114]) k.oval([s * .289, 1.351, z], [.013, .011, .011], brass, METAL);
    for (const y of [1.106, 1.138]) {
      k.line([[s * .296, y, -.23], [s * .3, y, -.193], [s * .294, y, -.153]], .0033, brass, METAL, 1, 8);
    }
    for (const z of [-.228, -.153]) {
      k.line([[s * .294, 1.106, z], [s * .296, 1.138, z]], .003, brass, METAL, 1, 3);
    }
    k.line([[s * .216, 1.45, -.06], [s * .326, 1.323, -.013], [s * .334, 1.14, .031], [s * .308, .988, .025]], .019, 0x321e17, LEATHER, .82, 18, [0, 0, 1]);
    k.line([[s * .309, .993, .024], [s * .321, .944, -.028], [s * .32, .86, -.041], [s * .32, .86, .092], [s * .32, .944, .073], [s * .309, .993, .024]], .006, iron, METAL, 1, 24);
    k.line([[s * .309, .856, -.044], [s * .309, .856, .093]], .012, iron, METAL, 1, 3);
  }
}

export function mount(u: Air, assets: Wardrobe) {
  const k = new Carving();
  skin(k, skull, [...skull, ...NECK], FACE, 62, 56, .24, [9, 11]);
  face(k); hair(k); saddle(k);
  const neck = new T.Matrix4(), bit = new T.Matrix4();
  const sweat={value:0};
  const listen={value:new T.Vector2()}, stride={value:new T.Vector2()};
  const material = new T.ShaderMaterial({ uniforms: { ...u, listen, stride, sweat, tooling: { value: assets.maps.hide }, toolingNR: { value: assets.maps['hide-NR'] }, neck: { value: neck } }, vertexColors: true, side: T.DoubleSide, vertexShader: poseShader, fragmentShader: coatShader });
  const mesh = new T.Mesh(k.finish(), material);
  const { horse } = assets, rig = skeleton(horse);
  horse.traverse(o => {
    if (!(o instanceof T.SkinnedMesh)) return;
    const count = o.geometry.getAttribute('position').count;
    o.geometry.setAttribute('kind', new T.BufferAttribute(new Uint8Array(count).fill(o.name === 'Feet' ? LEATHER : HIDE), 1));
    o.material = material;
    o.boundingSphere = new T.Sphere(new T.Vector3(0, 1, 0), 1.58);
  });
  const body = horse.getObjectByName('Barrel') as T.SkinnedMesh;
  const feet = horse.getObjectByName('Feet') as T.SkinnedMesh;
  body.geometry = mergeGeometries([body.geometry, feet.geometry]);
  feet.removeFromParent();
  saddleView(mesh,neck);
  saddleView(body,neck);
  const solve = legs(rig.bones);
  mesh.add(horse, mane(u,neck,stride));
  mesh.position.set(-1.15, 0, 0); mesh.rotation.y = -1.76;
  mesh.updateMatrixWorld();
  const back = new T.Matrix4().makeTranslation(0, -1.36, .58);
  const pivot = new T.Matrix4().makeTranslation(0, 1.36, -.58);
  const turn = new T.Euler();
  function pose(t: number, ride?: Ride) {
    // Near-side wheel, call at the bridge and the splash in the trough.
    // An isolated sound turns the nearer ear first.
    const startle=(age:number)=>step(.03,.23,age)*(1-step(.47,1.39,age));
    listen.value.set(0,0);
    sweat.value=step(.18,.93,ride?.exertion??0);
    stride.value.set((ride?.cycle??0)*2*Math.PI,step(2.7,6.5,ride?.speed??0));
    if (ride) {
      const v=ride.encounters.visits;
      const wheel=startle(v.push.time-5.15), call=startle(v.bridge.time-3.04);
      const water=ride.water.state==='dip'?startle(ride.water.age-1.25):0;
      listen.value.set(Math.max(wheel*.47,call*.6,water*.36),Math.max(call,water,wheel));
      const { x, z, yaw, lift, pitch, roll } = ride;
      const dx = .55 * Math.sin(yaw), dz = .55 * Math.cos(yaw);
      const slope = Math.atan2(surfaceHeight(x - dx, z - dz) - surfaceHeight(x + dx, z + dz), 1.1);
      mesh.rotation.set(pitch + slope, yaw, roll, 'YXZ');
      mesh.position.set(x + Math.cos(yaw) * roll, surfaceHeight(x,z) + lift, z - Math.sin(yaw) * roll);
    } else {
      mesh.position.set(origin.x, 0, origin.z);
      mesh.rotation.set(0, origin.yaw, 0);
    }
    mesh.updateWorldMatrix(true, false);
    solve(mesh.matrixWorld, ride);
    turn.set(-.026 + .054 * Math.sin(.84 * t) + .033 * Math.sin(t * 1.93), -.082 - .057 * Math.sin(t * .78), .013 * Math.sin(1.81 * t));
    if (ride) {
      turn.x = .45 * turn.x + ride.hands * 1.56 - ride.pitch * .38 - ride.exertion * (.167 + .037 * Math.sin(ride.breath * 1.78));
      // The poll follows loading of the forefeet. Animate both the bit
      // and the head from the same transform, with no second gait clock.
      turn.x-=.029*stride.value.y*(1.-Math.sin(stride.value.x-.67));
      turn.y = .35 * turn.y + ride.turn * .138 - ride.thirst*.255-.249*ride.listen;
      const w=ride.water;
      turn.x-=.187*ride.thirst;
      turn.x+=(-.607-turn.x+.018*Math.sin(ride.breath*4.3)*w.contact)*w.drink;
      turn.y+=(-.445-turn.y)*w.drink;
    }
    neck.makeRotationFromEuler(turn).premultiply(pivot).multiply(back);
    const phase = (t + 1.5) % 12, move = step(5, 5.65, phase) - step(8.8, 9.54, phase);
    const lift = 4 * move * (1 - move);
    if (ride) return bit.multiplyMatrices(mesh.matrixWorld, neck);
    rig.turn('upperForeB', .148 * move + .41 * lift);
    rig.turn('lowerForeB', -.74 * lift);
    rig.turn('pasternForeB', .32 * lift - .148 * move);
    return bit.multiplyMatrices(mesh.matrixWorld, neck);
  }
  return { mesh, pose, neck };
}

const poseShader = /* glsl */ `
  uniform float time;
  #include <skinning_pars_vertex>
  uniform mat4 neck;
  uniform vec2 listen, stride;
  attribute float kind;
  varying vec3 rest,pos,N,pigment;
  flat varying int surface;
  void main(){
    rest=position;
    pigment=color.rgb;
    surface=int(kind+.5);
    vec3 transformed=position,objectNormal=normal;
    #include <skinbase_vertex>
    #include <skinnormal_vertex>
    #include <skinning_vertex>
    vec3 p=transformed;
    float w=(1.-smoothstep(-.91,-.49,p.z))*smoothstep(.99,1.21,p.y);
    if(surface==5) {
      float side=sign(p.x), h=smoothstep(1.854,1.981,p.y);
      float attention=side<0.?listen.x:listen.y;
      float flick=pow(.5+.5*sin(1.86*time+side*2.12+.93*sin(time*.94)),6.);
      float a=side*(1.08+.64*sin(time*1.32+side)+max(1.14*attention,1.09*flick))*smoothstep(1.846,1.882,p.y);
      mat2 yaw=mat2(cos(a),sin(a),-sin(a),cos(a));
      vec2 pivot=vec2(.051*side,-1.017);
      p.xz=pivot+yaw*(p.xz-pivot);
      p.z+=h*(.052*max(flick,attention)+.013*sin(time*2.3+side));
      objectNormal.xz=yaw*objectNormal.xz;
    }
    // Paired muscles widen below the poll. Keep the bridle on the cheek.
    if(surface==0 || surface==1){
      float muscle=smoothstep(-1.025,-.62,p.z)*(1.-smoothstep(-.56,-.31,p.z))*smoothstep(1.18,1.48,p.y);
      p.x*=1.+.36*muscle;
      p.y+=.028*muscle*exp(-100.*p.x*p.x);
      objectNormal.x+=muscle*2.8*p.x;
    }
    if(surface==1){
      if(p.z>.8) p.x+=.145*max(0.,1.24-p.y)*sin(time*1.51+p.y*1.4);
      else {
        float lift=smoothstep(1.36,1.68,p.y);
        float loose=lift*smoothstep(-1.012,-.87,p.z);
        float wave=stride.x-19.*p.z-8.*p.x;
        float run=loose*stride.y;
        p.x+=loose*(.006*sin(5.1*time+17.*p.z+3.*p.y)+.004*sin(time*3.7+p.x*51.+p.z*42.))
             +.013*run*sin(wave);
        p.y+=loose*.004*sin(4.8*time+8.*p.z+p.x*17.)+.009*run*cos(wave);
        p.z+=.013*run*(.65+sin(wave));
      }
    }
    if(p.z>-.44 && p.z<.5) p.x*=1.+.013*sin(time*1.79)*max(0.,1.-abs(p.y-1.15)*3.4);
    p=mix(p,(neck*vec4(p,1.)).xyz,w);
    pos=(modelMatrix*vec4(p,1.)).xyz;
    N=mat3(modelMatrix)*mix(objectNormal,mat3(neck)*objectNormal,w);
    gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
  }`;
const coatShader = atmosphere + /* glsl */ `
  uniform float sweat;
  uniform sampler2D tooling,toolingNR;
  uniform mat4 modelMatrix;
  varying vec3 rest,N,pigment;
  flat varying int surface;
  float noise2(vec2 p){return texture2D(grain,p/256.).r;}
  void main(){
    vec3 eye=normalize(cameraPosition-pos),n=normalize(N);
    vec3 c=pigment;
    vec2 q=vec2(rest.z+.64*rest.x,rest.y-.31*rest.x);
    float lay=noise2((q*mat2(.76,-.65,.65,.76))*vec2(166.,1420.))-.5;
    float skin=noise2(q*737.)-.5;
    float fleck=noise2(q*34.)-.5;
    float velvet=(1.-smoothstep(1.42,1.57,rest.y))*(1.-smoothstep(-1.33,-1.21,rest.z));
    float shine=.045, polish=28.;
    if(surface==0){
      if (rest.z>-.97){
        // Occlusion under the saddle and against the far shoulder.
        float nap=noise2(q*vec2(93.,513.)+fleck*.4);
        float shade=1.-.47*(1.-smoothstep(.41,.533,abs(rest.z)))*smoothstep(1.026,1.25,rest.y);
        c*=shade*(.81+.14*nap+.16*noise2(q*9.));
        c*=1.-.24*(1.-smoothstep(.22,.52,rest.y));
      }
      if(rest.z<-1.08){
        c=mix(c,vec3(.055,.045,.042),velvet);
        float stripe=abs(rest.x-.008*sin(rest.y*33.)+.008*fleck);
        float blaze=(1.-smoothstep(.006,.012,stripe+.007*skin-.017*exp(-pow(abs(rest.y-1.802)*23.,2.))));
        c=mix(c,vec3(.54,.436,.32),blaze*(1.-smoothstep(-1.19,-1.08,rest.z))*smoothstep(1.495,1.66,rest.y)*(1.-smoothstep(1.812,1.865,rest.y)));
      }
      c*=.8+.27*lay+.11*skin+.19*fleck;
      // Dark guard hair runs out from the mane across the poll. A broad
      // pale reflection here used to overwhelm the bay, especially at dawn.
      float crest=smoothstep(1.16,1.52,rest.y)*(1.-smoothstep(-.79,-.32,rest.z));
      float nap=noise2(vec2(rest.z-.41*rest.y,rest.x+.32*rest.y)*vec2(64.,782.));
      c=mix(c,c*vec3(.63,.425,.245)*(.69+.58*nap),crest);
      shine=mix(.055+.031*lay,.009+.013*nap,crest);
      float flank=smoothstep(.39,.74,rest.z)*smoothstep(4.,38.,cameraPosition.x);
      vec2 coat=vec2(rest.x-.12*rest.y,rest.y-rest.z*.74+rest.x*rest.x*.41);
      float strand=noise2(coat*vec2(357.,41.));
      c*=mix(vec3(1.),vec3(.59,.439,.245)*(.57+.84*strand),flank);
      shine*=1.-flank*.85;
      float bay=smoothstep(1.29,1.59,rest.y)*(1.-smoothstep(-.55,-.28,rest.z));
      vec2 brush=vec2(rest.x+.29*rest.z,rest.y+.21*rest.z);
      float stroke=noise2(brush*vec2(114.,1014.)+.45*skin);
      float muscle=rest.y-1.49+.42*(rest.z+.81)+.012*sin(rest.z*28.)-.056*abs(rest.x);
      float vein=exp(-abs(muscle)*188.)-.69*exp(-abs(muscle-.005)*172.);
      vec3 warm=vec3(.088,.037,.014)*(.51+.76*stroke+.39*fleck+.14*vein);
      c=mix(c,warm,bay*(1.-.88*velvet)*.77*(1.-smoothstep(.27,.41,c.r)));
      n=normalize(n+bay*vec3(.072*stroke,.073*vein,.024*lay));
      shine=mix(shine,.006+.012*stroke,bay);
      polish+=57.*crest;
      n=normalize(n+.052*vec3(lay,skin,fleck));
    }else if(surface==1){
      // Use the direction of the whole lock for its sheen.
      if(rest.z<-.35) n=normalize(.52*n+mat3(modelMatrix)*vec3(2.6*rest.x,.58,.13));
      // The close waves and the finer grain run back from the poll.
      // Keep the denser undercoat in the same range as the loose hair.
      float lock=.54*rest.y+.44*rest.z+.32*abs(rest.x)+.007*sin(44.*rest.x);
      float fibre=noise2(vec2(lock*822.,rest.x*28.));
      float lockShade=noise2(vec2(lock*104.,rest.x*7.));
      c*=.18+.39*fibre+.49*lockShade+.13*fleck;
      shine=.002+.003*fibre;polish=34.;
    }else if(surface==5){
      float velvet=texture2D(grain,vec2(rest.x*6.,rest.y*.87)).r;
      float whorl=noise2(vec2(rest.x+.25*rest.y,rest.y)*vec2(1197.,96.));
      c*=vec3(.89,.89,.78)*(.41+.37*velvet+.46*whorl);
      c*=1.-.53*smoothstep(1.93,1.99,rest.y);
      n=normalize(n+vec3(.12*whorl,.03*skin,0.));
      c+=vec3(.103,.042,.014)*pow(max(0.,1.-abs(dot(n,eye))),3.);
      shine=.004;
    }else if(surface==2){
      c*=1.+skin*.34+fleck*.25;
      shine=.064;polish=54.;
      if(rest.z>-.52){
        vec3 pores=texture2D(toolingNR,q*3.15).rgb;
        c*=.74+.53*texture2D(tooling,q*3.15).r;
        n=normalize(n+.29*vec3(0.,pores.xy-.5));
        polish=18.+54.*(1.-pores.b);
      }
    }else if(surface==3){
      shine=.28;polish=46.;
    }else if(surface==4){
      shine=.39;polish=170.;
    }
    float road=smoothstep(10.,70.,cameraPosition.x);
    vec3 sky=sun();
    vec3 d=vec3(1.57,.8,2.24)-pos;
    vec3 fire=normalize(d);
    vec3 amber=vec3(1.,.376,.109)*6.8/(1.+dot(d,d));
    float facing=clamp(dot(n,eye),0.,1.);
    float rim=pow(1.-facing,3.);
    vec3 light=vec3(.39,.52,.78)*(.56+.44*n.y)+vec3(1.,.74,.61)*max(dot(sky,n),0.)*1.51;
    light+=amber*max(0.,dot(fire,n));
    light+=road*(.6+.4*n.y)*vec3(.27,.265,.21)*(.55+day);
    vec3 r=reflect(-eye,n);
    vec3 gloss=vec3(.58,.72,1.)*pow(max(0.,r.y),3.)*(.42+.23*fleck);
    gloss+=vec3(1.,.8,.69)*pow(max(0.,dot(r,sky)),polish*.3)*1.4+amber*pow(max(0.,dot(r,fire)),polish);
    vec3 edge=surface==0?vec3(.53,.32,.18):vec3(.7,.79,.94);
    vec3 rgb=c*light+gloss*shine+edge*rim*(.024+.17*shine)*max(0.,n.y+.32);
    if(surface==1)rgb=c*light+gloss*shine+rim*vec3(.003,.0019,.001);
    if(surface==5)rgb=c*light+gloss*shine+rim*vec3(.015,.012,.006);
    if(surface==0 || surface==5){
      // Short coat follows the grain of neck and jaw. Broken, grazing
      // highlights follow hairs rather than a polished shell.
      float ripple=noise2(vec2(rest.z+.43*rest.y,rest.y-.29*rest.z)*vec2(62.,530.));
      float dapple=noise2(rest.yz*13.+rest.x*.64);
      float ridge=rest.y-1.57+.94*(rest.z+.84)+.012*sin(31.*rest.z+rest.x);
      float vein=(exp(-abs(ridge)*142.)-.71*exp(-abs(ridge+.006)*188.))
          *smoothstep(-1.15,-1.,rest.z)*(1.-smoothstep(-.81,-.53,rest.z));
      vec3 fur=mix(c,vec3(dot(c,vec3(.31,.53,.16))),.153)*vec3(.72,.84,.82);
      float roots=smoothstep(1.41,1.72,rest.y)*smoothstep(-1.09,-.9,rest.z)*(1.-smoothstep(.018,.074,abs(rest.x)));
      fur*=1.-.54*roots;
      float chest=(1.-smoothstep(1.17,1.58,rest.y))*smoothstep(-1.04,-.76,rest.z);
      fur*=mix(vec3(1.),vec3(.65,.846,.67),chest);
      vec3 fill=vec3(.29,.319,.36)+max(0.,n.y)*vec3(.24,.306,.442)
        +vec3(.56,.406,.236)*smoothstep(-.39,.94,dot(sky,n))
        +amber*.42*max(0.,dot(fire,n));
      float sheen=pow(max(0.,dot(normalize(eye+sky),n)),15.);
      rgb=fur*fill*(.671+.36*ripple+.22*dapple+.19*vein)
        +vec3(.013,.012,.009)*sheen*(.24+.76*ripple)+rim*vec3(.016,.011,.007);
    }
    // Forward scattering in the near ear, short coat and the lifted
    // strands. All three share the sun direction that lights the road.
    float transmitted=smoothstep(.03,.93,dot(-eye,sky));
    vec3 copper=mix(vec3(1.,.41,.126),vec3(1.,.71,.36),day);
    float toward=smoothstep(-.34,.55,dot(n,sky));
    if(surface==5){
      float thin=.26+.74*smoothstep(1.88,1.99,rest.y);
      float fuzz=noise2(vec2(rest.x+.23*rest.y,rest.y)*vec2(884.,84.));
      float inner=1.-smoothstep(.014,.046,pigment.r);
      rgb*=vec3(.82,.72,.63)*(.43+1.2*fuzz)*(1.-.63*inner);
      rgb+=vec3(.019,.007,.002)*smoothstep(.62,.93,fuzz);
      rgb+=vec3(.31,.06,.032)*thin*transmitted*(.1+rim)*(.46+.9*fuzz);
      rgb+=copper*(.12+.88*transmitted)*thin*
        (.017+.31*rim+.105*toward)*(.74+.38*lay+.24*skin);
    }
    if(surface==0){
      float crest=smoothstep(-1.05,-.89,rest.z)*(1.-smoothstep(-.53,-.28,rest.z))*smoothstep(1.29,1.49,rest.y);
      float lay=abs(rest.x)+.115*rest.y+.052*rest.z+.006*sin(18.*rest.z+rest.y*13.);
      float nap=noise2(vec2(lay*664.,rest.y*83.-27.*rest.z));
      float muscle=smoothstep(.032,.097,abs(rest.x))*(1.-smoothstep(.115,.169,abs(rest.x)));
      rgb*=mix(vec3(1.),vec3(1.08,.79,.62)*(.4+.64*nap+.51*muscle),crest);
      float stroke=noise2(vec2(rest.y+.45*rest.z,rest.x+.21*rest.y)*vec2(69.,491.));
      rgb+=copper*(.14+.86*transmitted)*(.12*rim+.013*toward)*(.23+.98*stroke);
    }
    if(surface==1){
      // The loose, sun-bleached hairs have a higher red albedo than
      // the dense undercoat. Keep its shadow between the actual locks.
      float loose=smoothstep(.032,.135,pigment.r);
      float turn=smoothstep(-.35,.91,dot(n,normalize(sky+eye)));
      float glint=.09+.91*turn*turn;
      rgb*=vec3(.68,.45,.23);
      rgb+=copper*(.13+.87*transmitted)*(.16+.84*toward)*
        (.003+.058*loose)*glint*(.87+.37*lay);
    }
    if(surface==0 || surface==1){
      // Sweat first darkens the roots. Broken highlights follow the nap
      // on the shoulder and flank. The forehead stays dry in this view.
      vec2 hair=vec2(rest.z+.24*rest.y,rest.y-.46*rest.z+.34*rest.x);
      float wet=sweat*smoothstep(-1.06,-.82,rest.z)*smoothstep(.54,1.,rest.y);
      float tuft=noise2(hair*vec2(33.,246.));
      float sheenMask=smoothstep(.13,.72,.34*tuft+.64*noise2(hair*5.)+.31*sweat);
      rgb*=1.-.44*wet*sheenMask;
      rgb+=wet*sheenMask*(.11+.89*tuft)*min(gloss,vec3(.86))*.058;
    }
    if(surface==7)rgb=c;
    gl_FragColor=vec4(rgb*(.56+.44*smoothstep(.0,.23,rest.y)),1.);
    #include <colorspace_fragment>
  }`;
