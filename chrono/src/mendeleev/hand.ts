import * as T from 'three';
import bin from './hand.bin?url&no-inline';
import info from './hand.json';
import normalPic from './hand-normal.webp?url&no-inline';
import skinPic from './hand-skin.webp?url&no-inline';
import { ease } from './hours';

/* hand.ts — his own two hands, seen as one sees one's own. The meshes and the ways the fingers stand come from tools/mendeleev/hand.py: the
   hand is told from the wrist, fingers down −y, palm to +x, thumb to +z; the left is the mirror of the right. The page's unit is ten centimetres. */
const S = 10, FORE = 2.62, UPPER = 3.0;
export type Way = keyof typeof info.poses;
const POSES = info.poses as unknown as Record<Way, { turns: number[][]; at?: number[]; x?: number[]; y?: number[]; z?: number[]; tip?: number[] }>;
export interface Key { /** when it is there */ t: number; at: T.Vector3; turn: T.Quaternion; way: Way; /** how high it goes over on its way here */ arc?: number }
const q0 = new T.Quaternion(), q1 = new T.Quaternion(), v0 = new T.Vector3(), v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3(), v4 = new T.Vector3(), m0 = new T.Matrix4(), one = new T.Vector3(1, 1, 1);

const NOISE = `float hh(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float hn(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); return mix(mix(hh(i), hh(i + vec2(1,0)), f.x), mix(hh(i + vec2(0,1)), hh(i + vec2(1,1)), f.x), f.y); }`;

/** The sleeve was modelled as far as the middle of the upper arm and is open there. From above, and on a tall screen, that cut
 * came into the picture. The open edge is drawn out along the arm, so the sleeve always leaves by the edge of the frame. */
const BEYOND = Array.from({ length: 20 }, (_, i) => .052 * (i + 1));
export function longer(g: T.BufferGeometry): T.BufferGeometry {
  const at = g.attributes.position as T.BufferAttribute, to = g.attributes.normal as T.BufferAttribute, index = Array.from(g.index!.array);
  const edges = new Map<number, [number, number]>();
  for (let i = 0; i < index.length; i += 3) for (let j = 0; j < 3; j++) {
    const a = index[i + j]!, b = index[i + (j + 1) % 3]!, k = Math.min(a, b) * 65536 + Math.max(a, b);
    if (at.getY(a) < .43 || at.getY(b) < .43) continue;
    if (edges.has(k)) edges.delete(k); else edges.set(k, [a, b]);
  }
  const rim = [...new Set([...edges.values()].flat())], place = new Map(rim.map((v, i) => [v, i]));
  const position = Array.from(at.array), normal = Array.from(to.array), n = at.count;
  for (const y of BEYOND) for (const v of rim) {
    /* it goes on creasing as the cloth does below the elbow */
    const turn = Math.atan2(at.getX(v), at.getZ(v)), wide = 1 + .045 * Math.min(1, y * 9) * (Math.sin(y * 47 + turn * 2) + .6 * Math.sin(y * 83 - turn * 3 + 1));
    position.push(at.getX(v) * wide, at.getY(v) + y, at.getZ(v) * wide);
    const out = Math.hypot(at.getX(v), at.getZ(v)), rise = -.32 * Math.min(1, y * 9) * Math.cos(y * 47 + turn * 2);
    normal.push(at.getX(v) / out, rise, at.getZ(v) / out);
  }
  const ring = (v: number, k: number): number => k ? n + (k - 1) * rim.length + place.get(v)! : v;
  for (let k = 0; k < BEYOND.length; k++) for (const [a, b] of edges.values()) index.push(ring(b, k), ring(a, k), ring(a, k + 1), ring(b, k), ring(a, k + 1), ring(b, k + 1));
  g.setAttribute('position', new T.Float32BufferAttribute(position, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(normal, 3));
  g.setIndex(index);
  return g;
}

export async function hands(scene: T.Scene) {
  const [r, skin, bump] = await Promise.all([fetch(bin).then((x) => { if (!x.ok || x.headers.get('content-type')?.includes('text/html')) throw new Error(bin); return x.arrayBuffer(); }), new T.TextureLoader().loadAsync(skinPic), new T.TextureLoader().loadAsync(normalPic)]);
  // Packed arrays, with no file header. Reject a fallback page or a truncated mesh.
  const fail = (): never => { skin.dispose(); bump.dispose(); throw new Error('Повреждена модель руки'); };
  const [end, indices] = info.parts.cuff.index;
  if (r.byteLength !== end + indices * Uint16Array.BYTES_PER_ELEMENT) fail();
  for (const p of Object.values(info.parts)) {
    const count = p.position[1] / 3;
    for (const i of new Uint16Array(r, p.index[0], p.index[1])) if (i >= count) fail();
    for (const [offset, length] of [p.position, p.normal])
      for (const x of new Float32Array(r, offset, length)) if (!Number.isFinite(x) || Math.abs(x) > 2) fail();
  }
  for (const j of new Uint8Array(r, info.parts.hand.joint[0], info.parts.hand.joint[1])) if (j >= info.joints.length + 2) fail();
  skin.colorSpace = T.SRGBColorSpace; skin.anisotropy = bump.anisotropy = 4;
  const part = (n: 'hand' | 'sleeve' | 'cuff'): T.BufferGeometry => {
    const p = info.parts[n] as Record<string, number[]>, g = new T.BufferGeometry(), f = (k: string): Float32Array => new Float32Array(r, p[k]![0], p[k]![1]);
    g.setAttribute('position', new T.BufferAttribute(f('position'), 3)); g.setAttribute('normal', new T.BufferAttribute(f('normal'), 3)); g.setIndex(new T.BufferAttribute(new Uint16Array(r, p.index![0], p.index![1]), 1));
    if (p.uv) { g.setAttribute('uv', new T.BufferAttribute(f('uv'), 2)); g.setAttribute('skinIndex', new T.BufferAttribute(new Uint8Array(r, p.joint![0], p.joint![1]), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(new Uint8Array(r, p.weight![0], p.weight![1]), 4, true)); }
    return g;
  };
  const G = { hand: part('hand'), sleeve: longer(part('sleeve')), cuff: part('cuff') };
  const contact = { value: new T.Vector4(0, 0, 0, 0) };
  const flesh = new T.MeshPhysicalMaterial({ map: skin, normalMap: bump, normalScale: new T.Vector2(.84, .84), color: 0xf4f1f1, roughness: .61, sheen: .12, sheenRoughness: .64, sheenColor: new T.Color(0x956a57) });
  /* the light goes a little way into it and comes out red */
  flesh.onBeforeCompile = (s) => {
    s.uniforms.uContact = contact;
    s.fragmentShader = 'uniform vec4 uContact;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `{ vec3 V = vViewPosition / max(.0001,length(vViewPosition));
    float e = 1. - clamp(abs(dot(normal, V)),0.,1.);
    float windowLight = .52 + .48 * clamp(dot(normal,vec3(-.61,.36,.70)), -1., 1.);
    outgoingLight += diffuseColor.rgb * (vec3(.054, .020, .016) * (.28 + e) + vec3(.058,.095,.152) * windowLight);
    if (uContact.w > .5) {
      // The underside of the metal screens the window just above the hollow of the palm.
      vec3 p = cameraPosition - (vec4(vViewPosition, 0.) * viewMatrix).xyz - uContact.xyz;
      float gap = max(0., abs(p.y) - .031);
      vec2 q = (p.xz + vec2(.018,-.023)) * vec2(6.0, 7.6);
      float cover = (1. - smoothstep(.36, 1.83, dot(q,q))) * exp(-gap * gap * 121.);
      outgoingLight *= 1. - vec3(.57, .66, .69) * cover;
    }
    }\n#include <opaque_fragment>`);
  };
  const cloth = (c: number, weave: number, rough: number, sheen: number, bend: { value: T.Matrix4 }): T.MeshPhysicalMaterial => {
    const m = new T.MeshPhysicalMaterial({ color: c, roughness: rough, sheen, sheenRoughness: .55, sheenColor: new T.Color(0x6b5138), side: T.DoubleSide });
    m.onBeforeCompile = (s) => {
      s.uniforms.bend = bend;      /* past the elbow the sleeve goes with the upper arm */
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ; uniform mat4 bend;').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nfloat past = smoothstep(.205, .315, position.y); objectNormal = mix(objectNormal, mat3(bend) * objectNormal, past); objectNormal /= max(.00001, length(objectNormal));').replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ = position; transformed = mix(transformed, (bend * vec4(transformed, 1.)).xyz, past);');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vQ;\n${NOISE}`).replace('#include <color_fragment>', `vec2 w = vec2(atan(vQ.x, abs(vQ.z)<.000001 ? .000001 : vQ.z) * .05, vQ.y) * ${weave.toFixed(1)}; float th = .5 + .5 * sin((w.x + w.y) * 6.283); float fz = hn(w * 2.1) * .5 + hn(w * .31) * .5; diffuseColor.rgb *= .62 + .30 * th + .42 * fz;`)
        .replace('#include <normal_fragment_maps>', `normal = normalize(normal + vec3(cos((w.x + w.y) * 6.283) * .10 + (hn(w * 1.3) - .5) * .30, (hn(w * 1.3 + 9.) - .5) * .30, 0.));`);
    };
    return m;
  };
  const joints: T.Skeleton[] = [], wools: T.Material[] = [], linen = cloth(0xe2dccd, 1500, .86, .15, { value: new T.Matrix4() });

  const make = (side: 1 | -1) => {
    /* `side` 1 is the right hand. The mirror turns the picture, not the reckoning: all is told for the right and mirrored over x */
    const whole = new T.Group(), root = new T.Bone(), bones: T.Bone[] = [];
    whole.scale.x = side; scene.add(whole);
    const J = info.joints.map((p) => new T.Vector3(...(p as [number, number, number])));
    J.forEach((p, i) => { const b = new T.Bone(); b.rotation.order = 'YXZ'; if (i % 3) { b.position.copy(p).sub(J[i - 1]!); bones[i - 1]!.add(b); } else { b.position.copy(p); root.add(b); } bones.push(b); });
    const wrist = new T.Bone(); root.add(wrist); bones.push(root, wrist);
    const mesh = new T.SkinnedMesh(G.hand, flesh); mesh.add(root); mesh.bind(new T.Skeleton(bones, [...J.map((p) => new T.Matrix4().makeTranslation(-p.x, -p.y, -p.z)), new T.Matrix4(), new T.Matrix4()]), new T.Matrix4());
    joints.push(mesh.skeleton);
    mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true; mesh.matrixAutoUpdate = false;
    const bend = { value: new T.Matrix4() }, wool = cloth(0x5a4a3b, 520, .92, .9, bend); wools.push(wool);
    const sleeve = new T.Group(), a = new T.Mesh(G.sleeve, wool), b = new T.Mesh(G.cuff, linen); for (const x of [a, b]) { x.castShadow = x.receiveShadow = true; x.frustumCulled = false; sleeve.add(x); } sleeve.matrixAutoUpdate = false;
    whole.add(mesh, sleeve);
    const turns = Object.fromEntries(Object.entries(POSES).map(([k, p]) => [k, p.turns.map((v) => new T.Quaternion().setFromEuler(new T.Euler(v[0], v[1], v[2], 'YXZ')))])) as Record<Way, T.Quaternion[]>;
    // Unlike the flat card, a narrow tool sits between the index fingertip
    // and the thumb. The last three fingers curl out of its path.
    const pinch = turns.hold.map((q, n) => n < 3 ? turns.rest[n].clone().slerp(q,.68) : n < 6 ? q : turns.push[n]);
    const E = new T.Vector3(), up = new T.Vector3(), X = new T.Vector3(), Z = new T.Vector3();
    return {
      whole,
      sleeveShadow(on:boolean): void { a.castShadow=on; },
      contact(base: T.Vector3 | null): void {
        if (base) contact.value.set(base.x, base.y, base.z, 1);
        else contact.value.w = 0;
      },
      /** the hand at a wrist and a turn, its fingers between two ways, its elbow where two bones let it (all told for a right hand) */
      set(at: T.Vector3, turn: T.Quaternion, from: Way, to: Way, k: number, shoulder: T.Vector3, out: T.Vector3, t: number, spread?: number, pinchBlend=1): void {
        mesh.matrix.compose(at, turn, one.setScalar(S)); one.setScalar(1);
        for (let f = 0; f < 5; f++) for (let i = 0; i < 3; i++) {
          /* the little finger leaves last and the thumb first; at rest they are never quite still */
          const late = [0, .04, .10, .16, .22][f]!, u = ease(late, .78 + late, k), n = f * 3 + i;
          const joint = bones[n].quaternion;
          if (spread !== undefined) {
            joint.copy(pinch[n]);
            if (n === 0 || n === 3) joint.premultiply(q0.setFromAxisAngle(Z.set(0,0,1), n === 0 ? spread : -spread * 1.28));
            if(pinchBlend<1)joint.slerp(q0.slerpQuaternions(turns[from][n],turns[to][n],u),1-pinchBlend);
          } else joint.slerpQuaternions(turns[from][n], turns[to][n], u);
          const tremor = spread !== undefined && f < 2 ? .003 : .016;
          joint.multiply(q0.setFromAxisAngle(Z.set(0, 0, 1), tremor * Math.sin(t * (.7 + f * .13) + f * 1.9 + i)));
        }
        const d = v0.copy(at).sub(shoulder), L = T.MathUtils.clamp(d.length(), UPPER - FORE + .001, FORE + UPPER - .06); d.normalize(); const x = (UPPER * UPPER - FORE * FORE + L * L) / (2 * L), h = Math.sqrt(Math.max(1e-5, UPPER * UPPER - x * x));
        /* of all the ways to bend, the nearest to the side it leans to that keeps the elbow over the desk */
        v1.copy(out).addScaledVector(d, -out.dot(d)).normalize(); const low = shoulder.y + d.y * x; let go = 0; for (let i = 0; i < 40; i++) { go = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .08; if (low + v2.copy(v1).applyAxisAngle(d, go).y * h > .62) break; }
        E.copy(v1.applyAxisAngle(d, go)).multiplyScalar(h).addScaledVector(d, x).add(shoulder);
        /* the sleeve lies along the forearm, its top to the light, and rolls half as far as the hand does */
        const Y = v1.copy(E).sub(at).normalize(); up.set(0, 1, 0).addScaledVector(v2.set(-1, 0, 0).applyQuaternion(turn), .55); up.addScaledVector(Y, -up.dot(Y)).normalize(); Z.copy(up).negate(); X.crossVectors(Y, Z);
        sleeve.matrix.makeBasis(X, Y, Z).scale(one.set(S * .88, S, S * .88)).setPosition(at.x - Y.x * .04, at.y - Y.y * .04, at.z - Y.z * .04); one.setScalar(1);
        /* the forearm under the sleeve, and the upper arm from the elbow on */
        v2.copy(up).negate(); wrist.quaternion.copy(q1.copy(turn).invert()).multiply(q0.setFromRotationMatrix(m0.makeBasis(v2, Y, v3.crossVectors(v2, Y))));
        const U = v3.copy(shoulder).sub(E).normalize(), u = v2.set(U.dot(X), U.dot(Y), U.dot(Z)); q0.setFromUnitVectors(v4.set(0, 1, 0), u); bend.value.makeRotationFromQuaternion(q0).multiply(m0.makeTranslation(0, -FORE / S, 0)); bend.value.premultiply(m0.makeTranslation(0, FORE / S, 0));
      },
    };
  };
  const right = make(1), left = make(-1);
  return {
    right, left,
    dispose(): void { for (const skeleton of joints) skeleton.dispose(); for (const g of Object.values(G)) g.dispose(); for (const m of [flesh, linen, ...wools]) m.dispose(); skin.dispose(); bump.dispose(); right.whole.removeFromParent(); left.whole.removeFromParent(); },
  };
}

const flat = info.poses.hold;
const card = new T.Matrix4().makeBasis(new T.Vector3(...flat.x), new T.Vector3(...flat.y), new T.Vector3(...flat.z));
const cardToPalm = new T.Quaternion().setFromRotationMatrix(card).invert();
const edgePad = new T.Vector3(...flat.at).multiplyScalar(S);
// Measured from the pads of the two bent digits, in the frame of the card.
const smallPad = new T.Vector3(.068,.193,-.14).applyMatrix4(card).add(edgePad);

/** where the wrist is and how it is turned, for a held flat thing, fingers over it and the thumb beneath: `up` through it, `back` from its edge to the hand */
export function holds(edge: T.Vector3, up: T.Vector3, back: T.Vector3, at: T.Vector3, turn: T.Quaternion, small = false): void {
  const x = v0.copy(up).normalize(), y = v1.copy(back).addScaledVector(x, -back.dot(x)).normalize(), z = v2.crossVectors(x, y);
  m0.makeBasis(x, y, z); q0.setFromRotationMatrix(m0);
  turn.copy(q0).multiply(cardToPalm); at.copy(small ? smallPad : edgePad).negate().applyQuaternion(turn).add(edge);
}
/** a hand by where its palm looks and where its fingers go */
export function facing(palm: T.Vector3, fingers: T.Vector3, turn = new T.Quaternion()): T.Quaternion {
  const y = v0.copy(fingers).normalize().negate(), x = v1.copy(palm).addScaledVector(y, -palm.dot(y)).normalize(), z = v2.crossVectors(x, y);
  return turn.setFromRotationMatrix(m0.makeBasis(x, y, z));
}
/** the wrist, when the forefinger's tip is there */
export const pushes = (tip: T.Vector3, turn: T.Quaternion, out: T.Vector3): T.Vector3 => out.set(...(POSES.push.tip as [number, number, number])).multiplyScalar(-S).applyQuaternion(turn).add(tip);
