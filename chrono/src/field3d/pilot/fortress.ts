/** Saint-Antoine, looking along the bridge. The plan, the eight towers, curtains, courts and ditch
 *  come from PR 31 (tools/plan_paris.py → readMasonry → buildWorks). The lower parapet, open
 *  sightline, lowered deck, fixtures and surrounding houses are studies, not surveyed elevations. */
import * as THREE from 'three';
import { D2R } from '../../core/math';
import { readMasonry, type Castle } from '../plan1812';
import { buildWorks } from '../works';
import { paintedMaterial, stoneMaterial, woodMaterial } from '../shared/surfaces';
import { Footings } from './footings';

type Point = { x: number; z: number };
type Site = {
  moat: THREE.Vector2[]; body: THREE.Vector2[]; floor: number; outer: number; gateZ: number;
  shopWidths: readonly number[]; shopFloors: readonly number[];
};
const sides = [-1, 1] as const;
const tau = 2 * Math.PI;
const shopWidths = [9, 9, 10.4, 8, 11.3, 8.7, 9, 10] as const;
const shopFloors = [2, 3, 2, 4, 3, 2, 4, 3, 3, 2, 4, 2, 3, 4, 3, 2] as const;
const cream = 0xe1ceac, ash = 0xb6a48b, oak = 0x855532, iron = 0x29282a, shade = 0x22242b, gold = 0xe4b660;
const vec = (p: Point): THREE.Vector2 => new THREE.Vector2(p.x, p.z);

/** Same tangent plane and Earth radius as Ground. Origin is B (street end), -Z is B→A
 *  (towards the gate), +X to one's right. A rigid rotation preserves the plan's metres. */
function atBridge(raw: unknown): Castle {
  const data = (raw as { masonry?: { castles?: { id: string; bridges?: { a: number[]; b: number[] }[] }[] } } | null)?.masonry;
  const bridge = data?.castles?.find(c => c.id === 'bastille')?.bridges?.[0];
  if (!bridge) throw new Error('Paris plan: missing Bastille bridge');
  const [lat, lng] = bridge.b;
  const north = 6371008.8 * D2R, east = north * Math.cos(lat * D2R);
  const azimuth = Math.atan2((bridge.a[1] - lng) * east, (bridge.a[0] - lat) * north);
  const c = Math.cos(azimuth), s = Math.sin(azimuth);
  const project = ([la, lo]: number[]): Point => {
    const e = (lo - lng) * east, n = (la - lat) * north;
    return { x: e * c - n * s, z: -e * s - n * c };
  };
  const castle = readMasonry(data, project, '1789-07-14')?.castles?.find(v => v.id === 'bastille');
  if (!castle || castle.towers.length !== 8 || !(castle.bridges[0]?.a.z < 0)) throw new Error('Paris plan: invalid Bastille');
  return castle;
}

/** Draw repeated elements in batches. A frame's local +z faces the viewer
 *  or the street, +x runs along its façade. All dimensions, including mouldings, in metres. */
class Batch {
  readonly transforms: THREE.Matrix4[] = [];
  readonly colors: number[] = [];
  constructor(readonly name: string, readonly material: THREE.MeshStandardMaterial, readonly geometry: THREE.BufferGeometry = new THREE.BoxGeometry()) {}
  add(parent: THREE.Group, casts = true): void {
    const mesh = new THREE.InstancedMesh(this.geometry, this.material, this.transforms.length);
    const color = new THREE.Color();
    this.transforms.forEach((m, i) => {
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, color.setHex(this.colors[i]));
    });
    mesh.receiveShadow = true;
    mesh.castShadow = casts;
    mesh.name = this.name;
    parent.add(mesh);
  }
}

/** The slate courses follow the two pitches of each roof. Drawing the courses on
 *  the faces avoids a staircase of geometry and suppresses aliasing in the distance. */
function roofFinish() {
  const mat = new THREE.MeshStandardMaterial({ roughness: .72 });
  mat.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 course;')
      .replace('#include <begin_vertex>', /* glsl */ `
        #include <begin_vertex>
        course=uv*vec2(length(instanceMatrix[0].xyz)/.285,
          max(length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz))/.205);
      `);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 course;')
      .replace('#include <color_fragment>', /* glsl */ `
        #include <color_fragment>
        float fade=1.-smoothstep(.24,1.28,length(fwidth(course)));
        vec2 s=course+vec2(.5*mod(floor(course.y),2.),0.);
        vec2 v=fract(s);
        float slab=fract(52.983*fract(dot(floor(s),vec2(.06711,.005837))));
        float bevel=smoothstep(.0,.08,v.x)*smoothstep(.0,.2,v.y);
        float lip=smoothstep(.89,1.,v.y);
        diffuseColor.rgb*=mix(1.,.50+.28*slab+.39*bevel+.22*lip,fade);
        diffuseColor.b*=1.+.10*(slab-.5)*fade;
      `).replace('#include <roughnessmap_fragment>', /* glsl */ `
        #include <roughnessmap_fragment>
        roughnessFactor-=fade*(.17*slab+.13*lip);
      `);
  };
  return mat;
}

// Close the triangular end of the shallow pitch above the party wall.
function gable() {
  const geometry = new THREE.BoxGeometry();
  const p = geometry.getAttribute('position');
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setZ(i, 0);
  geometry.computeVertexNormals();
  return geometry;
}

class Mason {
  readonly stone = new Batch('Limestone · mouldings & revetment', stoneMaterial(0xffffff));
  readonly wood = new Batch('Oak · bridge, shutters & frames', woodMaterial(0xffffff));
  readonly paint = new Batch('Slate · plaster, iron & glass', paintedMaterial());
  readonly bread = new Batch('Loaves · bakery', new THREE.MeshStandardMaterial({ roughness: 0.9 }), new THREE.SphereGeometry(0.5, 14, 8));
  readonly roofs = new Batch('Mansard · slate courses', roofFinish());
  readonly gables = new Batch('Mansard · gable ends', this.paint.material, gable());
  readonly turned = new Batch('Cooperage · casks and ironwork', new THREE.MeshStandardMaterial({ roughness: .78 }),
    new THREE.CylinderGeometry(.5, .5, 1, 12));
  readonly goods = new Batch('Market · fruit, leaves and bales', new THREE.MeshStandardMaterial({ roughness: .87, flatShading: true }),
    new THREE.IcosahedronGeometry(.5, 0));
  frame(x = 0, z = 0, yaw = 0) {
    const axis = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z);
    return (batch: Batch, rgb: number, u: number, y: number, d: number, w: number, h: number, depth: number,
            roll = 0, pitch = 0, swing = 0): void => {
      const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(pitch, swing, roll, 'ZXY'));
      m.scale(new THREE.Vector3(w, h, depth)).setPosition(u, y, d);
      batch.transforms.push(m.premultiply(axis));
      batch.colors.push(rgb);
    };
  }
}

function parapets(m: Mason, c: Castle): void {
  const { stone, paint } = m;
  const top = c.height;
  // Centre on the actual twenty shaft facets from works.ts. Window bars sit in a darker rebate.
  for (const t of c.towers) {
    const r = t.r * Math.cos(Math.PI / 20);
    const chord = 2 * t.r * Math.sin(Math.PI / 20);
    for (let j = 0; j < 20; j++) {
      const b = m.frame(t.x, t.z, (j + 0.5) * tau / 20);
      b(stone, ash, 0, top - 0.83, r, chord + 0.07, 0.31, 0.42);
      b(stone, cream, 0, top - 0.28, r, chord + 0.12, 0.52, 0.65);
      b(stone, ash, 0, top - 1.24, r, 0.39, 0.53, 0.27);
      // Corbel shadows, the lower set-off and an edge course above the damp foot.
      b(stone, 0x96846d, 0, top - 1.23, r + .066, .44, .68, .245, 0, .25);
      b(stone, 0x93816d, 0, -2.22, r + .045, chord + .04, .18, .27);
      if (j % 4 !== 0) continue;
      for (const y of [2.65, 7.4, 12.15, 16.9, 20.85]) {
        b(stone, 0x877560, 0, y, r, 1.06, 1.75, 0.12);
        b(paint, 0x0f1317, 0, y, r + 0.09, 0.72, 1.44, 0.03);
        b(stone, 0xd2b997, 0, y + .804, r + .075, 1.16, .19, .28);
        for (const a of sides) b(stone, ash, a * .46, y, r + .08, .19, 1.44, .275);
        b(stone, cream, 0, y - 0.81, r + 0.12, 1.14, 0.19, 0.36);
        for (const a of sides) b(paint, 0x625d54, a * 0.125, y, r + 0.13, 0.05, 1.48, 0.055);
        b(paint, iron, 0, y + 0.06, r + 0.15, 0.8, 0.06, 0.055);
      }
    }
    // Cap the open ends of the merlons in the field model.
    for (let k = 0; k < 12; k++) {
      const b = m.frame(t.x, t.z, tau / 4 - (k + 0.25) * tau / 12);
      b(stone, ash, 0, top + 0.72, t.r * 0.92, 1.62, 1.5, 0.87);
      b(stone, cream, 0, top + 1.49, t.r * 0.92, 1.94, 0.14, 1.25);
    }
  }
  c.body.forEach((a, i) => {
    const e = c.body[(i + 1) % c.body.length];
    const dx = e.x - a.x, dz = e.z - a.z;
    const length = Math.hypot(dx, dz);
    const b = m.frame((a.x + e.x) / 2, (a.z + e.z) / 2, -Math.atan2(dz, dx));
    b(stone, ash, 0, top - 0.97, 0.03, length, 0.44, 0.31);
    b(stone, cream, 0, top - 0.51, -0.17, length, 0.53, 0.88);
    b(stone, ash, 0, top - 0.04, -0.28, length, 0.47, 0.68);
    const n = Math.floor((length - 9) / 3);
    for (let j = 0; j < n; j++) {
      const u = (j - (n - 1) / 2) * 3;
      b(stone, 0xc7b79d, u, top + 0.71, -0.28, 1.57, 1.12, 0.77);
      b(stone, cream, u, top + 1.28, -0.28, 1.7, 0.16, 0.86);
      b(stone, ash, u, top - 1.36, 0.03, 0.43, 0.55, 0.38);
    }
  });
}

/** The digitised street end of the bridge falls inside the ditch outline. Keep the original
 *  cut intact and span the shortfall with a masonry apron, leaving a gap in the coping. */
function approach(m: Mason, c: Castle): void {
  const { stone, wood, paint } = m;
  const { width, a } = c.bridges[0], length = -a.z;
  const b = m.frame();
  const edge = 2.95;
  const ledge = (p: Point, q: Point): void => {
    const w = Math.hypot(q.x - p.x, q.z - p.z);
    const at = m.frame((p.x + q.x) / 2, (p.z + q.z) / 2, -Math.atan2(q.z - p.z, q.x - p.x));
    at(stone, ash, 0, 0.33, 0, w + 0.07, 0.79, 0.52);
    at(stone, cream, 0, 0.77, 0, w + 0.09, 0.15, 0.69);
  };
  c.moat.forEach((p, i) => {
    const q = c.moat[(i + 1) % c.moat.length];
    if (p.z < 0 || q.z < 0 || p.x * q.x > 0) { ledge(p, q); return; }
    for (const end of [p, q]) {
      const x = Math.sign(end.x) * edge;
      const z = p.z + (q.z - p.z) * (x - p.x) / (q.x - p.x);
      ledge(end, { x, z });
      ledge({ x, z }, { x, z: 0 });
      ledge({ x, z: 0 }, { x: Math.sign(x) * (width / 2 + 0.23), z: 0 });
    }
  });
  const apron = Math.max(...c.moat.map(p => p.z));
  b(stone, ash, 0, -c.moatDepth / 2, apron / 2, edge * 2, c.moatDepth + 0.025, apron);
  for (let i = 0; i < 48; i++) {
    b(wood, [0x97633e, oak, 0x936442, 0xa27350, 0x905d3f][i % 5], 0, 0.008, -(i + 0.5) * length / 48,
      width, 0.07, length / 48 - 0.009);
  }
  for (const side of sides) {
    const x = side * (width / 2 - 0.07);
    b(wood, 0x653f2a, x, -0.21, -length / 2, 0.26, 0.39, length);
    for (let k = 0; k <= 8; k++) {
      const z = -k * length / 8;
      b(wood, oak, x, 0.46, z, 0.16, 1.29, 0.16);
      b(paint, iron, x, 0.93, z, 0.17, 0.1, 0.17);
    }
    for (const y of [0.45, 1]) b(wood, oak, x, y, -length / 2, 0.133, 0.11, length);
    b(wood, 0x573e31, x * 0.8, -c.moatDepth / 2, -length * 0.34, 0.35, c.moatDepth, 0.35);
    b(paint, iron, x, 3.3, -length * 0.67, 0.058, 0.058, Math.hypot(length * 0.66, 4.6), 0,
      Math.atan2(4.6, length * 0.66));
  }
}

function portal(m: Mason, z: number): void {
  const { stone, wood, paint } = m, b = m.frame(0, z);
  // A shadowed pair of recessed doors in the solid curtain, seen from the lowered bridge.
  b(stone, ash, 0, 3.05, -0.55, 6.33, 6.6, 1.3);
  b(stone, ash, 0, -4.1, -0.6, 6.55, 8.1, 1.5);
  b(stone, 0xdac5a4, 0, 6.28, -0.32, 6.85, 0.31, 1.47);
  b(stone, ash, 0, 6.54, -0.38, 7.1, 0.24, 1.8);
  b(paint, shade, 0, 1.73, 0.13, 3.88, 3.46, 0.1);
  for (const s of sides) {
    for (let j = 0; j < 8; j++) {
      b(stone, j % 2 ? cream : 0xcebd9e, s * 2.29, 0.215 + j * 0.43, 0.21, j % 2 ? 0.8 : 0.94, 0.41, 0.72);
    }
    for (let j = 0; j < 9; j++) {
      const x = 0.121 + j * 0.204, h = 3.44 + Math.sqrt(1.9 ** 2 - x * x);
      b(wood, j % 3 ? 0x533323 : 0x603d26, s * x, h / 2, 0.205, 0.196, h, 0.068);
    }
    for (const h of [0.42, 2.24, 3.32]) {
      b(paint, iron, s * 1.09, h, 0.29, 1.69, 0.119, 0.1);
      for (let i = 1; i < 6; i++) b(paint, 0x8e7552, s * (0.2 + i * 0.3), h, 0.355, 0.045, 0.04, 0.05);
    }
    b(wood, oak, s * 0.09, 2.63, 0.25, 0.09, 5.25, 0.08);
    b(paint, 0x987e4e, s * 0.37, 1.24, 0.3, 0.1, 0.27, 0.12);
    // Diagonal oak bracing and iron bosses, read in close-up from the deck.
    for (const y of [1.31, 2.77]) b(wood, 0x67432e, s * .975, y, .252, 2.42 - (y > 2 ? .41 : 0),
      .145, .066, (y > 2 ? -.52 : .81) * s);
    for (const y of [.42, 2.24, 3.32]) {
      b(m.turned, 0x665443, s * .28, y, .363, .175, .036, .175, 0, Math.PI / 2);
      b(m.turned, 0x302d2b, s * 1.775, y, .364, .108, .31, .108);
    }
    b(stone, cream, s * 2.3, 3.38, .26, 1.11, .22, .95);
    b(stone, 0x987f65, s * 2.32, .21, .26, 1.175, .42, .92);
    b(paint, 0x443a32, s * 3, 3.27, .146, .235, 5.51, .067);
  }
  // A carved roundel belongs to the decorative reconstruction (U).
  for (const [r, d, color] of [[.75, .165, 0xa68f71], [.615, .205, cream], [.45, .235, 0xc1af8d]])
    b(m.turned, color, 0, 7.04, d, r, .119, r, 0, Math.PI / 2);
  for (let k = 0; k < 7; k++) {
    const t = k * tau / 7;
    b(m.goods, cream, .119 * Math.sin(t), 7.04 + .119 * Math.cos(t), .33, .084, .2, .135, -t);
  }
  for (let i = 0; i < 19; i++) {
    const a = (i + 0.5) * Math.PI / 19;
    b(stone, i === 9 ? cream : (i % 2 ? 0xcbb99e : 0xd4c4a9), 2.2 * Math.cos(a), 3.44 + 2.2 * Math.sin(a),
      0.21, 0.39, i === 9 ? 0.94 : 0.69, i === 9 ? 1.01 : 0.76, a - Math.PI / 2);
  }
  // A small carved pediment and a pair of lamps frame the gate.
  for (const s of sides) {
    b(stone, cream, s * 1.69, 7.17, -0.38, 3.68, 0.29, 1.4, -s * 0.34);
    for (let j = 0; j < 17; j++) {
      const h = 0.98 - j * 0.058;
      b(stone, ash, s * (0.09 + j * 0.18), 6.61 + h / 2, -0.39, 0.18, h, 1.05);
    }
    b(paint, iron, s * 2.84, 3.57, 0.67, 0.08, 0.07, 0.96);
    b(paint, iron, s * 2.84, 3.42, 1.06, 0.05, 0.36, 0.05);
    b(paint, 0xc9a572, s * 2.84, 2.99, 1.06, 0.28, 0.44, 0.28);
    for (const a of sides) b(paint, iron, s * 2.84, 2.99 + a * 0.239, 1.06, 0.41, 0.085, 0.41);
  }
  for (const x of [-8.2, -5.7, 5.7]) for (const y of [5, 11.2, 17.4]) {
    b(stone, ash, x, y, -0.43, 0.97, 1.93, 0.28);
    b(paint, shade, x, y, -0.27, 0.48, 1.65, 0.08);
    for (const s of sides) b(paint, 0x675f51, x + s * 0.084, y, -0.2, 0.04, 1.65, 0.049);
    b(stone, cream, x, y - 0.87, -0.28, 1.09, 0.18, 0.52);
  }
}

type Front = ReturnType<Mason['frame']>;
function house(m: Mason, b: Front, id: number, width: number, floors: number): void {
  const { stone, wood, paint } = m;
  const timber = [0, 2, 6, 8, 11, 13].includes(id);
  const beam = id % 2 ? 0x704533 : 0x56382a;
  const wall = timber ? 0xd7c19e : [0xe2cda9, 0xc9b49a, 0xc99573, 0xe3c6a8, 0xd4be97, 0xcaa483][id % 6];
  const shutter = [0x678177, 0x566671, 0x854539, 0x506861, 0x737f89][id % 5];
  const slate = [0x424954, 0x794d40, 0x545459, 0x3d4651][id % 4];
  const h = 3.6 + floors * 3.08, e = width / 2, bays = Math.floor(width / 2.47);
  b(paint, wall, 0, h / 2 - 0.02, -5.5, width, h + 0.04, 11);
  b(stone, ash, 0, 0.25, 0, width, 0.55, 0.33);
  for (const y of [3.47, h - 0.2]) b(stone, cream, 0, y, 0, width + 0.06, 0.23, 0.48);
  for (const s of sides) b(timber ? wood : stone, timber ? beam : ash, s * (e - 0.16), h / 2, 0, 0.24, h, 0.17);
  b(wood, timber ? beam : 0x715344, 0, h - .04, .15, width, .17, .58);
  b(paint, 0x4a4842, 0, h + .03, .374, width + .04, .135, .172);
  b(paint, 0x625a52, .39 - e, h / 2, .259, .122, h, .116);
  for (let r = 0; r < floors; r++) {
    const y = 3.6 + r * 3.08;
    b(timber ? wood : stone, timber ? beam : 0xc3ae8a, 0, y, .045, width, timber ? .235 : .131, .25);
    b(paint, iron, .39 - e, y - .4, .26, .155, .081, .165);
    if (!timber) continue;
    const step = width / bays;
    for (let j = 0; j < bays; j++) {
      const x = -e + j * step;
      b(wood, beam, x + .135, y + 1.54, .038, .177, 3.025, .144);
      for (const s of sides)
        b(wood, beam, x + step / 2 + s * step * .25, y + 2.765, .065,
          Math.hypot(.54, step / 2), .11, .13, s * Math.atan2(.54, step / 2));
    }
  }
  // Two pitches of slate, party walls, lead cap, chimney pots, dormers on the steep pitch.
  b(paint, wall, 0, h + 1.4, -5.5, width, 2.82, 8.6);
  b(m.gables, wall, 0, h + 3.49, -5.5, width, 1.42, 8.59);
  for (const s of sides) {
    b(m.roofs, slate, 0, h + 1.36, -5.5 + s * 5.01, width, 3.38, 0.23, 0, -s * 0.43);
    b(m.roofs, slate, 0, h + 3.51, -5.5 + s * 2.22, width, 0.22, 4.75, 0, s * 0.31);
    const next = id + (id < shopWidths.length ? -s : s);
    if (Math.floor(next / shopWidths.length) === Math.floor(id / shopWidths.length)
      && shopFloors[next] >= floors) continue;
    b(wood, beam, s*e, h+.08, -5.5, .082, .176, 9.78);
    b(wood, beam, s*e, h+2.76, -5.5, .082, .137, 8.77);
    for (const t of sides) {
      b(wood, beam, s*e, h+1.455, -5.5+t*4.02, .082, 2.72, .165);
      b(paint, shade, s*e, h+1.42, -5.5+t*2.21, .048, .83, .53);
      b(stone, cream, s*e, h+1.004, -5.5+t*2.21, .258, .114, .783);
    }
  }
  b(paint, 0x626569, 0, h + 4.22, -5.5, width + 0.04, 0.14, 0.23);
  b(stone, ash, e - 0.85, h + 4.07, -4.28, 1.49, 2.84, 0.71);
  b(stone, cream, e - 0.85, h + 5.41, -4.28, 1.67, 0.17, 0.89);
  for (const u of [-1.28, -0.84, -0.4]) b(paint, 0x8f4c31, e + u, h + 5.69, -4.28, 0.24, 0.42, 0.26);
  for (let bay = 0; bay < bays; bay++) {
    const x = (bay - (bays - 1) / 2) * width / bays;
    b(paint, wall, x, h + 0.95, -0.39, 1.35, 1.86, 0.97);
    b(paint, shade, x, h + 1, 0.13, 0.96, 1.26, 0.1);
    b(wood, cream, x, h + 1, 0.19, 0.055, 1.26, 0.08);
    b(wood, 0x88755b, x, h + 1.64, .16, 1.34, .142, .16);
    for (const s of sides) b(m.roofs, slate, x + s * 0.37, h + 1.98, -0.48, 0.94, 0.15, 1.69, -s * 0.45);
    for (let row = 0; row < floors; row++) {
      const y = 5.04 + row * 3.08;
      const n = bay + row * 2 + id * 3;
      b(timber ? wood : stone, timber ? beam : cream, x, y, 0.02, 1.46, 2.29, 0.1);
      const glass = [shade, 0x48555d, 0x414844, 0x293541, 0x665c50, 0x775342, 0x403c37][n % 7];
      b(paint, glass, x, y, .09, 1.18, 2, .05);
      // Sky on the upper lights. Dark, deep-set jambs keep the opening
      // readable even when the sun strikes the façade squarely.
      b(paint, n % 7 === 5 ? 0xa17756 : 0x657581, x, y + .681, .121, 1.12, .62, .011);
      b(stone, timber ? 0xa68b6e : 0xe3cda9, x, y + 1.089, .108, 1.56, .156, .29);
      b(wood, cream, x, y, .153, .055, 2.04, .066);
      for (const s of sides) {
        b(wood, 0x736552, x + s * .58, y, .132, .057, 2, .128);
        b(wood, cream, x, y + s * .355, .14, 1.16, .043, .07);
        if (n % 5 === 1) continue;
        const a = [.052, .13, .47, 1.28, 2.83, .27, .02, .075][(n * 11 + 3 * s + 3) % 8];
        const sn = Math.sin(a), cs = Math.cos(a);
        const u = x + s * (.64 + .281 * cs), depth = .17 + .281 * sn;
        b(wood, shutter, u, y, depth, .559, 2.025, .083, 0, 0, -s * a);
        for (const t of sides) b(wood, shutter, u - s * .057 * sn, y + t * .71,
          depth + .057 * cs, .564, .114, .058, 0, 0, -s * a);
      }
      b(stone, ash, x, y - 1.1, 0.08, 1.6, 0.14, 0.37);
      if (row === 0 && !timber) {
        b(stone, cream, x, y - 1.05, 0.44, 1.89, 0.18, 1.01);
        b(paint, iron, x, y - 0.2, 0.91, 1.81, 0.065, 0.097);
        for (const s of sides) b(paint, iron, x + s * 0.87, y - 0.2, 0.48, 0.06, 0.069, 0.89);
        for (let k = -5; k <= 5; k++) b(paint, iron, x + k * 0.174, y - 0.61, 0.91, 0.038, 0.8, 0.047);
        for (const s of sides) b(stone, 0xbba384, x + s * .57, y - 1.32, .289, .163, .137, .785, 0, -.63);
      }
      if ((n + row) % 6 === 0 && row < 2) {
        b(wood, 0x824332, x, y - .923, .42, 1.075, .266, .37);
        for (let k = 0; k < 7; k++) {
          const u = x + (k - 3) * .142;
          b(m.goods, k % 2 ? 0x394c26 : 0x5d7138, u, y - .76, .488, .292, .288, .308, Math.sin(k));
          if (k % 3 !== 0) b(m.goods, k % 2 ? 0xbc5034 : cream, u, y - .696, .587, .142, .16, .173);
        }
      }
    }
  }
  shop(m, b, id, width);
}

/** Small stalls, stock and pictorial signs are set dressing (U). Goods stand
 *  inside the awning line so the walkable strip stays open in front. */
function stall(m: Mason, b: Front, id: number, e: number, trim: number): void {
  const { turned, wood, paint, goods } = m;
  const fruit = id === 9;
  if (fruit || id === 0 || id === 2) {
    const u = e - .65;
    b(paint, iron, u, 3.63, .88, .077, .084, 1.87);
    for (const s of sides) b(paint, iron, u, 3.41, 1.14 + s * .23, .036, .43, .036);
    b(turned, gold, u, 2.93, 1.14, .98, .099, .98, Math.PI / 2);
    b(turned, trim, u, 2.93, 1.14, .88, .114, .88, Math.PI / 2);
    if (fruit) {
      for (let j = 0; j < 3; j++) for (let k = 0; k < 3-j; k++)
        b(turned, gold, u, 3.026 - j * .149, 1.14 + (k - 1 + j / 2) * .159, .146, .13, .146, Math.PI / 2);
      b(paint, gold, u, 3.153, 1.126, .138, .06, .27, 0, .43);
    } else {
      // An open book and a spool of cloth.
      const book = id === 2;
      for (const s of sides) {
        b(paint, gold, u, 2.93 + (book ? 0 : s * .245), 1.14 + (book ? s * .16 : 0),
          .131, book ? .39 : .055, book ? .25 : .61, 0, book ? s * .16 : 0);
      }
      if (!book) b(paint, gold, u, 2.93, 1.14, .135, .365, .406);
    }
  }
  if (id === 1 || id === 9 || id === 10) {
    for (const side of sides) {
      const x = .92 + side * (e - 2.11), h = side > 0 ? .818 : .692;
      b(turned, 0x8e5d38, x, h / 2, 1.08, .638, h, .638);
      for (const t of [.13,.48,.89]) b(turned, iron, x, h * t, 1.08, .671, .047, .671);
      b(turned, 0xc28c5f, x, h + .002, 1.08, .54, .021, .54);
    }
  }
  if (fruit || id === 2 || id === 0) {
    for (let i = 0; i < 3; i++) {
      const x = -.12 + i * 1.04;
      if (fruit) {
        b(wood, oak, x, 1.069, .54, .94, .067, .54);
        for (const s of sides) {
          b(wood, 0xbf8959, x + s * .45, 1.16, .54, .039, .16, .52);
          b(wood, 0xbc8456, x, 1.131, .54 + s * .258, .94, .121, .034);
        }
        for (let k = 0; k < 15; k++) {
          const row = k % 5, layer = Math.floor(k / 5);
          const color = [0xbb4127, 0xd49930, 0x8b9637][i];
          b(goods, color, x + (row - 2) * .168, layer === 2 ? 1.304 : 1.184,
            .54 + [-.11, .11, 0][layer], .192, .201, .193, k * 1.17);
        }
      } else {
        const book = id === 2;
        for (let k = 0; k < 3 + i; k++) {
          const a = Math.sin(k * 2.3 + i) * .14;
          const color = [0xb06940, 0x8a402f, 0xd1ac77, 0x50655e][(k+i)%4];
          b(paint, color, x, 1.104 + k * .115, .56, book ? .35 : .88, .112, .452, 0, 0, a);
          if (book) b(paint, cream, x, 1.104 + k * .115, .578, .339, .087, .438, 0, 0, a);
        }
      }
    }
  }
}

function shop(m: Mason, b: Front, id: number, width: number): void {
  const { wood, paint, stone } = m;
  const e = width / 2, bakery = id === 1;
  const trim = [0x35544d, 0x913c2f, 0x454858, 0x725438][id % 4];
  const door = 1.44 - e;
  b(wood, trim, 0, 1.82, 0.069, width - 0.84, 3.01, 0.23);
  b(wood, 0x492f28, door, 1.44, 0.23, 1.36, 2.73, 0.19);
  for (const s of sides) {
    b(wood, 0x684333, door + s * .328, 1.64, .326, .521, 1.59, .049);
    b(wood, 0x684333, door + s * .328, .536, .326, .521, .414, .049);
    b(wood, 0xb38757, door + s * .711, 1.46, .218, .112, 2.87, .28);
  }
  b(stone, ash, door, 0.075, 0.31, 1.68, 0.18, 0.8);
  b(paint, gold, door + 0.46, 1.14, 0.36, 0.089, 0.18, 0.095);
  b(paint, bakery ? 0x392927 : shade, 0.92, 1.93, 0.2, width - 3.26, 1.83, 0.13);
  if (id % 8 <= 2) {
    // Distinguish the fanlight and the dimmer panes beneath the projecting cloth.
    b(paint, bakery ? 0x986145 : 0x6a7980, .92, 2.595, .269, width-3.3, .441, .013);
    for (let x = 2.945-e; x < e-.89; x += .63) {
      b(paint, bakery ? 0x513a2f : 0x343d44, x, 1.91, .271, .556, .828, .015);
      b(paint, bakery ? 0x865c40 : 0x4f575d, x-.225, 1.91, .289, .033, .821, .017);
    }
  }
  for (let x = 2.63 - e; x <= e - 0.58; x += 0.63) b(wood, trim, x, 1.94, 0.3, 0.059, 1.92, 0.08);
  b(wood, trim, 0.93, 2.35, 0.3, width - 3.13, 0.058, 0.09);
  b(wood, oak, 0.92, 1, 0.41, width - 3.08, 0.098, 0.74);
  for (const y of [2.87, 3.25]) b(wood, 0xb8975c, 0, y, 0.23, width - 0.96, 0.047, 0.093);
  if (id % 8 <= 2) {
    stall(m, b, id, e, trim);
    for (let x = 2.63 - e; x <= e - .58; x += .63)
      b(wood, trim, x, .654, .216, .093, .623, .071);
  }
  if (bakery || id === 9 || id % 3 === 2) {
    for (const s of sides)
      b(wood, oak, .92 + s * (e - 1.604), 2.276, .962, .072, .086, 1.658, 0, -.397);
    for (let j = 0; j < 13; j++) {
      const w = (width - 3.03) / 13;
      const color = j % 2 ? cream : trim;
      b(paint, color, 0.92 + (j - 6) * w, 2.85, 0.96, w, 0.051, 1.57, 0, 0.29);
      b(paint, color, 0.92 + (j - 6) * w, 2.52, 1.7, w, 0.23, 0.049);
      b(m.turned, color, .92 + (j - 6) * w, 2.423, 1.7, w, .046, .246, 0, Math.PI / 2);
    }
  }
  if (bakery) {
    // Stacked oval loaves on the counter, with scored crusts.
    for (let k = 0; k < 11; k++) {
      const x = -.31 + (k % 6) * .462 + (k >= 6 ? .231 : 0), y = 1.151 + (k >= 6 ? .176 : 0);
      b(m.bread, [0xe0a452, 0xc77935, 0xd58b43][k % 3], x, y, .54, .457, .224, .382, .05*Math.sin(4*k));
      for (const s of sides) b(m.bread, 0xffce83, x + s * .075, y + .087, .54, .048, .047, .227, 0, 0, .29);
    }
    for (const s of sides) for (let k = 0; k < 6; k++)
      b(m.goods, k % 2 ? 0xd99a53 : 0xbb7334, .89+s*(1.76+k%3*.254),
        1.143, .412+.22*Math.floor(k/3), .296, .218, .258, k*.7);
  }
  // Projecting sign with a wheat ear, visible down the street. A wrought hanging lamp opposite.
  const u = door;
  b(paint, iron, u, 3.73, 0.98, 0.085, 0.083, 2.08);
  b(paint, iron, u, 4.03, 0.64, 0.056, 0.072, 1.32, 0, 0.48);
  if (bakery) {
    for (const t of sides) b(paint, iron, u, 3.51, 1.27 + t * 0.38, 0.042, 0.44, 0.04);
    b(wood, 0xdab16a, u, 2.83, 1.27, 0.09, 1.17, 1.25);
    b(wood, trim, u, 2.83, 1.27, 0.114, 1.08, 1.16);
    b(paint, gold, u, 2.83, 1.27, 0.151, 0.86, 0.038);
    for (const t of sides) for (let j = 0; j < 3; j++) {
      b(paint, gold, u, 2.68 + j * 0.19, 1.27 + t * 0.15, 0.157, 0.099, 0.34, 0, -t * 0.59);
    }
  } else {
    // Wall plate, folded canopy, vent and pendant of a glazed lantern.
    b(paint, iron, u, 3.79, .18, .18, .71, .12);
    for (const s of sides) b(paint, iron, u + s * .105, 3.245, 1.77,
      .314, .037, .46, -.66 * s);
    b(m.turned, 0x605449, u, 3.34, 1.77, .123, .098, .123);
    b(paint, iron, u, 3.42, 1.77, 0.04, 0.65, 0.04);
    b(m.turned, iron, u, 2.527, 1.77, .106, .15, .106);
    b(paint, 0xe7c588, u, 2.89, 1.77, 0.34, 0.5, 0.34);
    for (const t of sides) {
      b(paint, iron, u, 2.89 + t * 0.27, 1.77, 0.48, 0.065, 0.48);
      for (const s of sides) b(paint, iron, u + s * 0.17, 2.89, 1.77 + t * 0.17, 0.04, 0.53, 0.04);
    }
  }
}

function street(m: Mason, parent: THREE.Group): void {
  const { wood, stone } = m;
  const feet = new Footings();
  for (const side of sides) {
    let z = side < 0 ? 9 : 11;
    for (let j = 0; j < shopWidths.length; j++) {
      const id = j + (side < 0 ? 0 : 8);
      const width = shopWidths[j];
      house(m, m.frame(side * 15.5, z + width / 2, -side * Math.PI / 2), id, width, shopFloors[id]);
      // Short, uneven runs of dressed stone protect the edge of the shops.
      // Leave breaks for deliveries and the line outside the baker's.
      if (j !== 1) {
        const edge = m.frame(side * 13.58, z);
        const count = Math.floor((width - 1.7) / .89);
        for (let k = 0; k < count; k++) {
          const wear = Math.sin(id * 31 + k * 7.1);
          edge(stone, wear > .1 ? 0xa09989 : 0x877d71, .019 * wear, .024,
            1.7 + k * .89, .31, .107 + .021 * wear, .875, .025 * wear);
        }
        // Rounded stone wheel guards with iron hoops at the ends.
        for (const dz of [1.17, width - .69]) {
          edge(stone, 0x726653, 0, .075, dz, .412, .184, .412);
          edge(m.turned, ash, 0, .389, dz, .33, .45, .33);
          edge(m.turned, iron, 0, .55, dz, .349, .053, .349);
          edge(m.turned, 0xb9ab91, 0, .633, dz, .29, .051, .29);
          feet.shade(side * 13.58, z + dz, 1.14, 1.18);
        }
      }
      z += width;
    }
    const at = m.frame(side * 11.8, 12, side * 0.35);
    for (const s of sides) {
      at(wood, 0x643f2a, s * 1.46, 0.55, 0, 0.14, 1.3, 0.17, s * 0.11);
      at(wood, 0x643f2a, s * 1.39, 0.54, -0.37, 0.12, 1.36, 0.14, 0, 0.62);
    }
    for (let j = 0; j < 4; j++) at(wood, j % 2 ? 0x9c714d : oak, 0, 0.2 + j * 0.28, 0.13 + (j % 2) * 0.08, 3.76, 0.22, 0.08, 0.062 * (j - 2));
    for (let j = 0; j < 22; j++) at(stone, j % 2 ? ash : 0x918472, Math.sin(j * 2.34) * 1.71, 0.075 + j % 3 * 0.045,
      0.6 + Math.cos(j * 2.3) * 0.37, 0.29, 0.23, 0.27, j * 0.8, j * 0.55);
  }
  feet.add(parent);
}

export function buildFortress(parent: THREE.Group, raw: unknown): Site {
  const c = atBridge(raw);
  const gateZ = c.bridges[0].a.z;
  // PR 31's 11.37 m above the road is one reading of p.19. Retain it in the source file.
  // For this sightline use a low coping and the down position of the same bridge.
  const study = { ...c, outerWall: -0.04, bridges: c.bridges.map(v => ({ ...v, up: false })) };
  const base = buildWorks({ heightAt: () => 0 }, [], [], { walls: [], towers: [], buildings: [], castles: [study] });
  const finish = stoneMaterial(0xd2c7b6, c.height);
  finish.vertexColors = true;
  const fortress = new THREE.Mesh(base, finish);
  fortress.name = c.name;
  fortress.castShadow = fortress.receiveShadow = true;
  parent.add(fortress);
  const m = new Mason();
  parapets(m, c);
  approach(m, c);
  portal(m, gateZ);
  street(m, parent);
  for (const batch of [m.stone, m.wood, m.paint, m.roofs]) batch.add(parent);
  for (const detail of [m.bread, m.turned, m.goods, m.gables]) detail.add(parent, false);
  return { moat: c.moat.map(vec), body: c.body.map(vec), floor: -c.moatDepth, outer: 0.845, gateZ, shopWidths, shopFloors };
}
