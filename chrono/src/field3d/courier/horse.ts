import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { legs } from './legs';
import { origin, type Ride } from './ride';
import { surfaceHeight } from './land';
import { skeleton, type Wardrobe } from './skins';
import * as T from 'three';
import { along, egg, field, loop, reach, rings, step, type V3, type Volume } from '../shared/form';
import { BODY, CREST, FACE, HEAD, NECK } from '../shared/horseform';
import { dice, type Air } from './air';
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

function face(k: Carving) {
  const rnd = dice(50);
  for (const s of [-1, 1]) {
    // Rolled ears, hollow on the forward face.
    k.rows(28, 36, true, (j, i) => {
      const t = j / 27, a = i / 36 * 2 * Math.PI, x = Math.sin(a), z = Math.cos(a);
      const rim = Math.sin(Math.PI * t);
      const width = .0004 + Math.sqrt(1 - t) * (.026 + .029 * rim);
      const hollow = Math.max(0, -z) ** 3 * rim * .034;
      const depth = width * (.69 * z - .26 * x * s) + hollow;
      const rolled = z < 0 && Math.abs(x) > .72;
      k.vertex([s * (.052 + .044 * t + .012 * rim * (t - .62) + x * width), 1.841 + .15 * t - .013 * rim * x,
        -1.026 + .019 * rim - .021 * t + depth],
        [s * x, .19, z], rolled ? 0x86583e : z < 0 ? 0x895546 : 0x503020, EAR, z < 0 ? .8 - .51 * rim : .86);
    });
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
  const rnd = dice(1773), colour = () => [0x1f1917, 0x30211b, 0x191415, 0x40271f][Math.floor(rnd() * 4)];
  // Broken guard hairs on the ear rim pick up the light individually.
  const tips=dice(193);
  for (const s of [-1,1]) for (let i=0;i<93;i++) {
    const t=.12+.84*tips(), side=i%2?-1:1, h=Math.sin(Math.PI*t);
    const w=Math.sqrt(1-t)*(.026+.029*h);
    const x=s*(.052+.044*t+.012*h*(t-.62)+side*w*.92), y=1.841+.15*t-.013*h*side;
    const z=-1.026+.019*h-.021*t-.26*side*s*w;
    k.line([[x,y,z],[x+s*side*.004,y+.007,z+.002],[x+s*side*.002,y+.012+tips()*.008,z+.005]],
      .00073,i%4?0x403020:0x906538,EAR,.035,4);
  }
  // A dark continuous undercoat, then overlapping, tapering locks. Sink
  // each root into the crest instead of exposing blunt ends from the saddle.
  k.rows(94, 24, false, (j, i) => {
    const t = .068 + .91 * j / 93, a = -.46 + i / 23 * 1.92;
    const { p, y, z } = along(CREST, t);
    const x = Math.sin(a), dy = -Math.cos(a) * z, dz = Math.cos(a) * y;
    const r = reach(BODY, p, x, dy, dz, .5) + .009 + .007 * Math.sin(37 * t)
      - .041 * ((i / 23 - .5) * 2) ** 4 - .034 * ((j / 93 - .5) * 2) ** 8;
    k.vertex([x * r, p[1] + dy * r, p[2] + dz * r], [x, dy, dz], 0x100d0c, MANE);
  });
  for (let i = 0; i < 562; i++) {
    const t = .12 + .88 * rnd(), length = (.65 + .56 * rnd() + .13 * Math.sin(t * 47)) * 1.85;
    const points: V3[] = [];
    const loft=.024+.033*tips()**2+.012*Math.cos(t*39);
    for (let j = 0; j <= 8; j++) {
      const h = j / 8, { p, y, z } = along(CREST, Math.max(.008,t - h * (.165 + .066 * Math.sin(17 * t) + .041 * Math.sin(47 * i)))), a = -.45 + .19 * Math.sin(15 * i) + h * length + .137 * Math.sin(h * 6 + t * 29) + .092*Math.sin(h*11+t*76);
      const x = Math.sin(a), dy = -Math.cos(a) * z, dz = Math.cos(a) * y;
      const r = reach(BODY, p, x, dy, dz, .5) + .013 + .004 * rnd() + loft*Math.sin(h*4.6) - .041 * (1 - step(0, .30, h));
      points.push([x * r, p[1] + dy * r - .043 * h * h, p[2] + dz * r + .009 * Math.sin(6 * h + 33 * t)]);
    }
    k.line(points, .00088 + rnd() * .00142, colour(), MANE, .026, 12, [0, .58, 1]);
  }
  for (let i = 0; i < 99; i++) {
    const x = (rnd() - .5) * .095, w = rnd();
    k.line([[x, 1.88, -1.005], [x - .018, 1.888 + w * .004, -1.09], [x * .86, 1.864 + w * .008, -1.155], [x * .68 + .011, 1.856 - .099 * w, -1.171 - .08 * w]], .0028, colour(), MANE, .09, 10);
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
  // A rolled blanket secured immediately behind the seat.
  {
    const r = .081;
    k.line([[-.31, 1.485, .397], [-.19, 1.537, .398], [0, 1.575, .398], [.19, 1.537, .398], [.31, 1.485, .397]],
      r, 0x88745e, LINEN, 1, 16);
  }
  for (const s of [-1, 1]) {
    k.oval([s * .31, 1.485, .397], [.009, .078, .079], 0x71614d, LINEN);
    for (let i = 0; i < 4; i++) k.add(new T.TorusGeometry(.017 + i * .017, .0032, 6, 28).rotateY(Math.PI / 2).translate(s * .32, 1.485, .397), 0x4a3b30, LINEN);
    for (const y of [-.013, -.005, .003, .011]) k.add(new T.TorusGeometry(.08, .006, 8, 24).rotateY(Math.PI / 2).translate(s * (.21 + y), 1.527, .397), hide, LEATHER);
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
  const material = new T.ShaderMaterial({ uniforms: { ...u, tooling: { value: assets.maps.hide }, toolingNR: { value: assets.maps['hide-NR'] }, neck: { value: neck } }, vertexColors: true, side: T.DoubleSide, vertexShader: poseShader, fragmentShader: coatShader });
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
  const solve = legs(rig.bones);
  mesh.add(horse);
  mesh.position.set(-1.15, 0, 0); mesh.rotation.y = -1.76;
  mesh.updateMatrixWorld();
  const back = new T.Matrix4().makeTranslation(0, -1.36, .58);
  const pivot = new T.Matrix4().makeTranslation(0, 1.36, -.58);
  const turn = new T.Euler();
  function pose(t: number, ride?: Ride) {
    if (ride) {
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
      turn.y = .35 * turn.y + ride.turn * .138 - ride.thirst*.255;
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
  return { mesh, pose };
}

const poseShader = /* glsl */ `
  uniform float time;
  #include <skinning_pars_vertex>
  uniform mat4 neck;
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
      float turn=smoothstep(.55,.96,sin(time*1.18+step(0.,p.x)*2.1));
      p.z+=max(0.,p.y-1.861)*turn*.55;
      p.x+=sign(p.x)*max(0.,p.y-1.873)*turn*.21;
    }
    if(surface==1){
      if(p.z>.8) p.x+=.145*max(0.,1.24-p.y)*sin(time*1.51+p.y*1.4);
      else {
        float lift=smoothstep(1.36,1.68,p.y);
        p.x+=lift*(.008*sin(5.1*time+17.*p.z+3.*p.y)+.005*sin(time*3.7+p.x*56.+p.z*49.));
        p.y+=lift*.005*sin(4.8*time+8.*p.z+p.x*17.);
      }
    }
    if(p.z>-.44 && p.z<.5) p.x*=1.+.013*sin(time*1.79)*max(0.,1.-abs(p.y-1.15)*3.4);
    p=mix(p,(neck*vec4(p,1.)).xyz,w);
    pos=(modelMatrix*vec4(p,1.)).xyz;
    N=mat3(modelMatrix)*mix(objectNormal,mat3(neck)*objectNormal,w);
    gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
  }`;
const coatShader = /* glsl */ `
  uniform float day;
  uniform sampler2D grain,tooling,toolingNR;
  uniform mat4 modelMatrix;
  varying vec3 rest,pos,N,pigment;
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
      if(rest.z<-.35) n=normalize(.63*n+mat3(modelMatrix)*vec3(.6*rest.x,.55,-.21));
      c*=.45+.39*lay+.36*fleck;
      shine=.0016+.001*fleck;polish=34.;
    }else if(surface==5){
      float velvet=texture2D(grain,vec2(rest.x*6.,rest.y*.87)).r;
      float whorl=noise2(vec2(rest.x+.25*rest.y,rest.y)*vec2(1197.,96.));
      c*=vec3(.89,.89,.78)*(.41+.37*velvet+.46*whorl);
      c*=1.-.53*smoothstep(1.93,1.99,rest.y);
      n=normalize(n+vec3(.12*whorl,.03*skin,0.));
      c+=vec3(.103,.042,.014)*pow(1.-abs(dot(n,eye)),3.);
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
    vec3 sky=normalize(mix(vec3(-.18,.44,-.97),vec3(.83,.21+day*.36,-.47),road));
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
    if(surface==7)rgb=c;
    gl_FragColor=vec4(rgb*(.56+.44*smoothstep(.0,.23,rest.y)),1.);
    #include <colorspace_fragment>
  }`;
