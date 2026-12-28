/* field3d/shared/hands.ts — the viewer's own hands (BOARD F-44): one pair for the whole project.

   The mesh is the right hand of the courier and of Lomonosov's bench — MakeHuman HM08 with a MakeHuman «Skins 02» skin, CC0 —
   taken out of the courier's model by tools/gen_hands.py (hands.generated.json: the mesh, seventeen bones, the skin's colour and
   relief). The left hand is the right one mirrored. A hand is laid by where its wrist is, which way its fingers point, which way
   its palm faces and where the elbow is; the fingers close by one number each. A sleeve with its cuff runs from the wrist to the
   elbow. Everything is in the frame the caller keeps (the body's: x to the right, y up, −z ahead), in metres.

   The light is the place's own: the caller hands in its uniforms and the two pieces of shader the people of the 1:1 scenes take
   on a field (room/people.ts `OutOfDoors`), so that a hand stands in the same sun as the man at its elbow.

   The reckoning of a pose is pure and tested (tests/hands.test.ts). */
import * as THREE from 'three';

export interface HandsData {
  about: string; vertices: number; triangles: number; box: [number[], number[]];
  bones: { name: string; parent: number; rest: number[] }[];
  position: string; normal: string; uv: string; bone: string; weight: string; index: string;
  colour: string; relief: string;
}
/** The place's light, as the people of a field take it (room/people.ts). */
export interface PlaceLight { uniforms: Record<string, THREE.IUniform>; pars: string; main: string; /** what is laid after `main` on polished iron, where the place has it */ gleam?: string }

type V3 = readonly [number, number, number];
/** How a hand lies: the wrist; the way the straight fingers would point; the way the palm faces; where the elbow is; how far the
 *  hand is closed — 0 open, 1 a fist — one number, or one for each of thumb, index, middle, ring and little finger. */
export interface HandPose { wrist: V3; fingers: V3; palm: V3; elbow: V3; curl: number | readonly [number, number, number, number, number] }

/* the right hand at rest, in the mesh's own space: it hangs at the side — the fingers down, the palm to the thigh, the thumb forward */
const F0 = new THREE.Vector3(0, -1, 0);
/** How the three joints of a finger turn (radians) when it is closed by `f`: the knuckle, the middle joint, the last. The measures are
 *  those the courier's hand closes by (courier/glove.ts), so that the two close alike. */
export const fingerTurns = (f: number, finger: number): [number, number, number] => [0.28 + f * (0.64 + 0.027 * (finger - 2)), 0.41 + f * 0.86, 0.16 + f * 0.47];

const mat = (a: readonly number[]): THREE.Matrix4 => new THREE.Matrix4().fromArray(a as number[]);
const about = (p: THREE.Vector3, q: THREE.Quaternion, out = new THREE.Matrix4()): THREE.Matrix4 =>
  out.compose(p.clone().sub(p.clone().applyQuaternion(q)), q, new THREE.Vector3(1, 1, 1));
/** a turn given about the standing body's own axes, in the order Y, X, Z (the courier's convention) */
const turn = (rx: number, ry: number, rz: number): THREE.Quaternion => new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ'));

/** The turn that takes the hand at rest to one whose fingers point along `fingers` and whose palm faces `palm` (made square to it). */
export function handTurn(fingers: V3, palm: V3, out = new THREE.Quaternion()): THREE.Quaternion {
  const f = new THREE.Vector3(...fingers).normalize(), n = new THREE.Vector3(...palm);
  n.addScaledVector(f, -n.dot(f)).normalize();
  const t = new THREE.Vector3().crossVectors(f, n);
  /* at rest the palm is +x, the fingers −y, the thumb's side +z */
  return out.setFromRotationMatrix(new THREE.Matrix4().makeBasis(n, f.clone().negate(), t));
}

/** Where each of the seventeen bones stands for a pose of the right hand: the matrices that take the mesh at rest to the posed
 *  hand, bone by bone (in the frame the pose is given in). `rests` are the bones at rest, as the data have them. */
export function poseBones(data: Pick<HandsData, 'bones'>, pose: HandPose, out: THREE.Matrix4[] = []): THREE.Matrix4[] {
  const rests = data.bones.map((b) => mat(b.rest)), by = new Map(data.bones.map((b, i) => [b.name, i]));
  const at = (name: string): THREE.Vector3 => new THREE.Vector3().setFromMatrixPosition(rests[by.get(name)!]!);
  const W0 = at('hand'), W = new THREE.Vector3(...pose.wrist), q = handTurn(pose.fingers, pose.palm);
  /* the whole hand, stiff: the rest wrist to the wrist, the rest turn to the turn */
  const hand = new THREE.Matrix4().compose(W.clone().sub(W0.clone().applyQuaternion(q)), q, new THREE.Vector3(1, 1, 1));
  /* the forearm: the hand's own frame swung until its fingers' line lies along the forearm — a straight wrist with the same roll */
  const along = W.clone().sub(new THREE.Vector3(...pose.elbow)).normalize(), swing = new THREE.Quaternion().setFromUnitVectors(F0.clone().applyQuaternion(q), along);
  const fore = swing.multiply(q), arm = new THREE.Matrix4().compose(W.clone().sub(W0.clone().applyQuaternion(fore)), fore, new THREE.Vector3(1, 1, 1));
  const curl = typeof pose.curl === 'number' ? [pose.curl, pose.curl, pose.curl, pose.curl, pose.curl] : pose.curl;
  const set = (name: string, m: THREE.Matrix4): void => { const i = by.get(name)!; (out[i] ??= new THREE.Matrix4()).multiplyMatrices(m, rests[i]!); };
  set('arm', arm); set('hand', hand);
  for (let finger = 1; finger <= 5; finger++) {
    const f = Math.min(1.2, Math.max(0, curl[finger - 1]!));
    /* (a right hand: the palm is +x, so a finger closes by a turn about +z; the thumb folds across the palm) */
    const turns = finger === 1 ? [turn(0.38 * f, -0.02 * f, 0.08 * f), turn(0.06 + 0.48 * f, -0.17 * f, 0.18 * f), turn(0.64 * f, 0.14 * f, 0)]
      : fingerTurns(f, finger).map((a, k) => turn(k === 0 ? (finger === 2 ? 0.06 : finger === 5 ? -0.105 : -0.04) : 0, k === 0 && finger === 5 ? -0.26 : 0, a));
    let chain = new THREE.Matrix4();
    for (let k = 1; k <= 3; k++) {
      const name = `d${finger}${k}`;
      chain = chain.clone().multiply(about(at(name), turns[k - 1]!));
      set(name, hand.clone().multiply(chain));
    }
  }
  return out;
}

const bytes = (s: string): Uint8Array => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; };

/** The hand's geometry out of the data. */
export function handGeometry(data: HandsData): THREE.BufferGeometry {
  const n = data.vertices, [lo, hi] = data.box, q = new Uint16Array(bytes(data.position).buffer), nn = new Int8Array(bytes(data.normal).buffer), t = new Uint16Array(bytes(data.uv).buffer);
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), w = bytes(data.weight), weight = new Float32Array(n * 4);
  for (let i = 0; i < n * 3; i++) { const k = i % 3; pos[i] = lo[k]! + (q[i]! / 65535) * (hi[k]! - lo[k]!); nor[i] = nn[i]! / 127; }
  for (let i = 0; i < n * 2; i++) uv[i] = t[i]! / 65535;
  for (let i = 0; i < n * 4; i++) weight[i] = w[i]! / 255;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(Uint16Array.from(bytes(data.bone)), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(weight, 4));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(data.index).buffer), 1));
  return g;
}

/** A matte material in the place's light: what the people of a field are drawn with, for a hand's skin (a picture) or for cloth, wood and
 *  iron (the vertices' own colours). */
export function inPlaceLight(light: PlaceLight, o: { map?: THREE.Texture; relief?: THREE.Texture; colours?: boolean; key: string; gleam?: boolean }): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.8, metalness: 0, side: THREE.DoubleSide, vertexColors: !!o.colours, ...(o.map ? { map: o.map } : {}), ...(o.relief ? { normalMap: o.relief, normalScale: new THREE.Vector2(0.9, 0.9) } : {}) });
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, light.uniforms);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOnField;').replace('#include <project_vertex>', '#include <project_vertex>\nvOnField = (modelMatrix * vec4(transformed, 1.)).xyz;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOnField;\n' + light.pars)
      .replace('#include <opaque_fragment>', `{ vec3 base = pow(clamp(diffuseColor.rgb, 0., 1.), vec3(1. / 2.2)), n = inverseTransformDirection(normal, viewMatrix), w = vOnField;
        ${light.main}
        ${o.gleam ? light.gleam ?? '' : ''} }`).replace('#include <tonemapping_fragment>', '').replace('#include <colorspace_fragment>', '');
  };
  m.customProgramCacheKey = () => `own-hands-${o.key}`;
  m.fog = false;
  return m;
}

/** A sleeve from the wrist to the elbow, at rest about the right forearm of the mesh: cloth, with a cuff of the facing's colour at the wrist. */
function sleeveGeometry(wrist: THREE.Vector3, cloth: number, cuff: number): THREE.BufferGeometry {
  const rows = 9, around = 20, pos: number[] = [], col: number[] = [], idx: number[] = [], a = new THREE.Color(cloth), b = new THREE.Color(cuff);
  for (let j = 0; j <= rows; j++) {
    /* from just over the wrist up the forearm; the cuff stands a little proud of the sleeve and is open at the hand */
    const u = j / rows, y = wrist.y - 0.012 + u * 0.31, isCuff = u < 0.24, r = (isCuff ? 0.0375 : 0.034) + 0.022 * u;
    for (let i = 0; i < around; i++) {
      const t = (i / around) * Math.PI * 2, c = isCuff ? b : a, fold = 1 + 0.035 * Math.sin(t * 3 + u * 11) * (isCuff ? 0 : 1);
      /* a forearm is wider across the palm's plane (z) than through it (x) */
      pos.push(wrist.x + Math.cos(t) * r * 0.86 * fold, y, wrist.z + Math.sin(t) * r * 1.08 * fold); col.push(c.r, c.g, c.b);
      if (j < rows) { const p = j * around + i, n = j * around + ((i + 1) % around); idx.push(p, n, p + around, n, n + around, p + around); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** The pair. `set` lays a hand (null puts it out of sight); the group is the caller's to place: its frame is the one the poses are given in. */
export function createHands(data: HandsData, o: { light: PlaceLight; cloth: number; cuff: number }) {
  const group = new THREE.Group(); group.name = 'Свои руки';
  const loader = new THREE.TextureLoader(), colour = loader.load(data.colour), relief = loader.load(data.relief);
  colour.colorSpace = THREE.SRGBColorSpace; colour.flipY = false; relief.flipY = false;
  const skin = inPlaceLight(o.light, { map: colour, relief, key: 'skin' }), cloth = inPlaceLight(o.light, { colours: true, key: 'cloth' });
  const geometry = handGeometry(data), rests = data.bones.map((b) => mat(b.rest)), inverses = rests.map((m) => m.clone().invert());
  const wrist0 = new THREE.Vector3().setFromMatrixPosition(rests[data.bones.findIndex((b) => b.name === 'hand')]!), armAt = data.bones.findIndex((b) => b.name === 'arm');
  const sleeve = sleeveGeometry(wrist0, o.cloth, o.cuff), armRestInverse = inverses[armAt]!;
  const side = (mirror: boolean) => {
    const root = new THREE.Group();
    if (mirror) root.scale.x = -1;
    const bones = data.bones.map((b) => { const bone = new THREE.Bone(); bone.name = b.name; bone.matrixAutoUpdate = false; root.add(bone); return bone; });
    const mesh = new THREE.SkinnedMesh(geometry, skin);
    mesh.frustumCulled = false; mesh.bind(new THREE.Skeleton(bones, inverses.map((m) => m.clone())), new THREE.Matrix4());
    const cuff = new THREE.Mesh(sleeve, cloth); cuff.frustumCulled = false; cuff.matrixAutoUpdate = false;
    root.add(mesh, cuff); root.visible = false; group.add(root);
    const out: THREE.Matrix4[] = [];
    return { root, set: (pose: HandPose | null): void => {
      root.visible = !!pose;
      if (!pose) return;
      /* a left hand is reckoned as the right one in the mirror */
      const m = (v: V3): V3 => (mirror ? [-v[0], v[1], v[2]] : v);
      poseBones(data, { ...pose, wrist: m(pose.wrist), fingers: m(pose.fingers), palm: m(pose.palm), elbow: m(pose.elbow) }, out);
      bones.forEach((bone, i) => { bone.matrix.copy(out[i]!); bone.matrixWorldNeedsUpdate = true; });
      /* the sleeve goes with the forearm: the bone's own move from rest */
      cuff.matrix.multiplyMatrices(out[armAt]!, armRestInverse); cuff.matrixWorldNeedsUpdate = true;
    } };
  };
  const right = side(false), left = side(true);
  return {
    group,
    set(which: 'left' | 'right', pose: HandPose | null): void { (which === 'left' ? left : right).set(pose); },
    dispose(): void { geometry.dispose(); sleeve.dispose(); skin.dispose(); cloth.dispose(); colour.dispose(); relief.dispose(); group.removeFromParent(); },
  };
}
export type Hands = ReturnType<typeof createHands>;
