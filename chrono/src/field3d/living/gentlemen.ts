/* field3d/living/gentlemen.ts — H-53: the men of the duel, 27 January 1837, on the living body: what each has on, his build, how he stands.
   The faces are lane P's and lane DP's business: d'Archiac's and Dantes's come from the targets DP weighed (tools/living/faces1837.json, copied
   word for word) until P-21 gives its own cards. Heights are DP's (tools/duel/faces.py). The clothes are types of the time, not known things. */
import * as THREE from 'three';
import type { Body, Motion } from './data';
import { cloth } from './look';
import { makePerson, type Dress, type Looks, type Person } from './person';
import type { V } from './q';

const wool = (color: number, more: object = {}): THREE.Material => cloth({ color, kind: 1, dust: 0, rough: 0.96, ...more });
const leather = (color: number, rough: number): THREE.Material => cloth({ color, kind: 1, dust: 0, rough });
const metal = (color: number): THREE.Material => new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.15 });
export type Outfit = 'frock' | 'officer' | 'greatcoat';
export interface Suit { coat: Outfit; color: number; collar: number; trousers: number; gloves: number; buttons: number; /** the coat under the greatcoat */ }
export const dressed = (s: Suit): Dress => (th) => [
  { part: 'trousers37', material: wool(s.trousers, s.coat === 'greatcoat' ? { hide: 0.5 } : {}) }, { part: 'boots', material: leather(0x15120f, 0.5) }, { part: s.coat === 'frock' ? 'cravat' : 'stock', material: cloth({ color: 0x0f0e10, kind: 0, dust: 0, rough: 0.6 }) }, { part: 'gloves', material: leather(s.gloves, 0.7) },
  { part: s.coat, material: wool(s.color, { under: th, collar: s.collar, front: s.coat === 'frock' ? [-0.03, 1.3] : s.coat === 'officer' ? [-0.03, 1.46] : [-0.012, 1.46] }) },
  { part: { frock: 'frockButtons', officer: 'officerButtons', greatcoat: 'greatButtons' }[s.coat], material: metal(s.buttons) },
  ...(s.coat === 'greatcoat' ? [{ part: 'cape', material: wool(s.color) }] : []),
];
const face = { jaw: 1, nose: 1, brow: 1, long: 1, wide: 1, cheek: 0.2, noseLen: 1, bulb: 0.4, forehead: 0.2, rough: 0.3 };
export interface Gentleman { looks: Looks; suit: Suit; hat: 'top' | 'forage' | null; /** how high he is, m, with his boots off */ high: number }
export const DARCHIAC: Gentleman = { high: 1.74, hat: 'top', suit: { coat: 'frock', color: 0x2b2b32, collar: 0x222228, trousers: 0x2b2b31, gloves: 0x54473a, buttons: 0x14141a },
  looks: { id: 'darchiac', seed: 23, own: 'darchiac', shape: { thin: 0.5 }, face, old: 0.2, skin: 0xd8ae92, hair: 0x2e2018, tips: 0x5a4130, iris: 0x4c4234, beard: 0.5, shaven: 'whiskers', cut: 0.55, shirt: 0, trousers: 0, belt: 0 } };
export const DANTES: Gentleman = { high: 1.8, hat: 'forage', suit: { coat: 'greatcoat', color: 0x77766f, collar: 0x6c6b65, trousers: 0x4a4e58, gloves: 0x4e4236, buttons: 0xb9bcc2 },
  looks: { id: 'dantes', seed: 11, own: 'dantes', shape: { strong: 0.35 }, face, old: 0.05, skin: 0xdcb096, hair: 0x7a5432, tips: 0xb08a58, iris: 0x54687c, beard: 0.5, shaven: 'moustache', cut: 0.5, shirt: 0, trousers: 0, belt: 0 } };
/** the viewer: his face is not shown */
export const DANZAS: Gentleman = { high: 1.8, hat: null, suit: { coat: 'greatcoat', color: 0x7f8074, collar: 0x7f8074, trousers: 0x3a3f3c, gloves: 0x4e4236, buttons: 0xa9a9a4 },
  looks: { id: 'danzas', seed: 5, shape: { strong: 0.1, fat: 0.1 }, face, old: 0.3, skin: 0xd2a688, hair: 0x4a3626, tips: 0x76583c, iris: 0x5d6f58, beard: 0, cut: 0.5, shirt: 0, trousers: 0, belt: 0 } };
export const DANZAS_FROCK: Gentleman = { ...DANZAS, suit: { ...DANZAS.suit, coat: 'officer', color: 0x27352c, collar: 0x101010, buttons: 0xc4c6c8 } };

/** a hat turned about the head's own outline: rings of [how wide of the band, how high, m, how deep the colour lies] */
function turned(rings: [number, number][], brim: (a: number) => number, bend: (a: number, r: number) => number, skip = 0): THREE.BufferGeometry {
  const N = 64, pos: number[] = [], ix: number[] = []; for (const [r, y] of rings) for (let i = 0; i < N; i++) { const a = (i / N) * 2 * Math.PI, R = brim(a) + 0.003; const k = r <= 1.001 ? r : 1, out = r > 1.001 ? r - 1 : 0; pos.push(Math.sin(a) * (R * k + out), y + bend(a, out), Math.cos(a) * (R * k + out)); }
  for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < N; i++) { const a = j * N + i, b = j * N + ((i + 1) % N); if (skip && j === skip) continue; ix.push(a, b, b + N, a, b + N, a + N); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
export function hat(kind: 'top' | 'forage', brim: (a: number) => number): THREE.Group {
  const g = new THREE.Group(), add = (geo: THREE.BufferGeometry, m: THREE.Material): void => { const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; g.add(o); }, two = (m: THREE.Material): THREE.Material => { m.side = THREE.DoubleSide; return m; };
  if (kind === 'top') {
    /* silk plush, a little wider at the crown, the brim rolled at the sides */
    const silk = two(new THREE.MeshPhysicalMaterial({ color: 0x0c0b0d, roughness: 0.42, sheen: 0.6, sheenRoughness: 0.4, sheenColor: new THREE.Color(0x2a2a33) })), roll = (a: number, out: number): number => out * (0.55 * Math.sin(a) ** 2 - 0.16 * Math.cos(a) ** 2);
    add(turned([[0.97, 0.03], [0.975, 0.0], [1.0, -0.002], [1.02, 0.0], [1.047, 0.001], [1.049, 0.003], [1.047, 0.005], [1.02, 0.004], [1.0, 0.006], [0.99, 0.03], [0.975, 0.08], [0.98, 0.125], [1.005, 0.158], [1.006, 0.163], [0.985, 0.166], [0.5, 0.167], [0, 0.167]], brim, roll), silk);
    add(turned([[1.0015, 0.006], [1.0015, 0.012], [0.9999, 0.03], [0.998, 0.034]], (a) => brim(a) + 0.0012, () => 0), two(new THREE.MeshStandardMaterial({ color: 0x050506, roughness: 0.8 })));
  } else {
    /* the horse guards' forage cap: a white crown over a red band, with no peak at the men's, a black one at the officers' (type) */
    const white = two(new THREE.MeshStandardMaterial({ color: 0xd9d6cc, roughness: 0.95 })), red = two(new THREE.MeshStandardMaterial({ color: 0x8e1c1c, roughness: 0.95 }));
    add(turned([[0.98, 0.0], [1.0, 0.0], [1.001, 0.002], [1.001, 0.042], [0.985, 0.044]], brim, () => 0), red);
    add(turned([[0.99, 0.043], [1.002, 0.045], [1.012, 0.06], [1.02, 0.074], [1.014, 0.081], [0.96, 0.086], [0.5, 0.09], [0, 0.091]], brim, (a, o) => -o * 0.25 * Math.cos(a) + 0.002 * Math.sin(3 * a)), white);
    const peak = new THREE.BufferGeometry(), pos: number[] = [], ix: number[] = []; for (let i = 0; i <= 20; i++) { const a = ((i / 20) * 2 - 1) * 1.02, w = Math.cos((a / 1.02) * Math.PI / 2) ** 0.6; for (const [o, y] of [[0, 0.004], [0.5, -0.006], [1, -0.02]] as const) { const R = brim(a) + 0.002 + 0.042 * w * o; pos.push(Math.sin(a) * R, y * (0.4 + 0.6 * w) - 0.0, Math.cos(a) * R); } if (i) { const b = 3 * i, c = b - 3; ix.push(c, b, b + 1, c, b + 1, c + 1, c + 1, b + 1, b + 2, c + 1, b + 2, c + 2); } }
    peak.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); peak.setIndex(ix); peak.computeVertexNormals(); add(peak, two(new THREE.MeshStandardMaterial({ color: 0x0c0b0b, roughness: 0.28 })));
  }
  return g;
}
/** light that comes from the whole sky is kept off by what stands over and beside a place: under the brim, under the chin, between arm and side;
   and the nap of the wool takes a little of it at its edges. For scenes lit by a sky with no sun and no shadows */
export const SKYLIT = { value: 0 };
function skylit(m: THREE.Material, brimAt: number, nap: number): void {
  const was = m.onBeforeCompile.bind(m), key = m.customProgramCacheKey.bind(m); m.customProgramCacheKey = () => `${key()}-sky-${nap}-${brimAt.toFixed(3)}`;
  m.onBeforeCompile = (sh, r) => {
    was(sh, r); sh.uniforms.uSkylit = SKYLIT;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt0, vAtN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt0 = position; vAtN = normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt0, vAtN; uniform float uSkylit;').replace('#include <opaque_fragment>', /* glsl */ `if (uSkylit > .001) {
      vec3 a = vAt0, b = normalize(vAtN); float k = 1.;
      if (a.y > 1.42 && abs(a.x) < .13) { k *= 1. - .52 * smoothstep(${(brimAt - 0.13).toFixed(3)}, ${(brimAt - 0.005).toFixed(3)}, a.y) * (1. - .55 * max(0., b.z)); k *= 1. - .5 * max(0., -b.y) - .35 * smoothstep(1.56, 1.5, a.y) * step(a.z, .09); }
      float side = smoothstep(.09, .17, abs(a.x)) * smoothstep(.27, .2, abs(a.x)) * smoothstep(.78, .95, a.y) * smoothstep(1.42, 1.3, a.y); k *= 1. - .5 * side * abs(b.x); k *= 1. - .35 * smoothstep(.9, .3, a.y); if (a.y < 1.42) k *= .72 + .28 * smoothstep(-.7, .5, b.y + .35 * b.z); k *= 1. - .3 * smoothstep(1.12, 1.2, a.y) * smoothstep(1.3, 1.2, a.y) * step(.12, abs(a.x));
      outgoingLight *= mix(1., k, uSkylit); ${nap > 0 ? `{ float e = 1. - abs(dot(normalize(vViewPosition), normal)); outgoingLight += uSkylit * k * reflectedLight.indirectDiffuse / max(diffuseColor.rgb, vec3(.004)) * ${nap.toFixed(3)} * pow(e, 2.6); }` : ''}
    }
    #include <opaque_fragment>`);
  };
}
export interface Dressed { person: Person; hat: THREE.Group | null; /** sets the hat where the head is now */ wear(): void }
export function gentleman(body: Body, motion: Motion, g: Gentleman): Dressed {
  /* (his height by that of his eyes: the body's own tall or short net, as much of it as it takes) */
  const base = body.joints[body.index.eyeL!]![1]! / 0.936, want = g.high - base, tall = body.jointsBy[body.shapes.indexOf('tall')]![body.index.eyeL!]![1]! / 0.936, short = -body.jointsBy[body.shapes.indexOf('short')]![body.index.eyeL!]![1]! / 0.936;
  const looks: Looks = { ...g.looks, shape: { ...g.looks.shape, ...(want > 0 ? { tall: want / tall } : { short: -want / short }) } }, person = makePerson(body, motion, looks, dressed(g.suit)), h = g.hat ? hat(g.hat, person.brim) : null, head = body.index.head!, rig = person.man.rig;
  person.man.group.traverse((o) => { if (o instanceof THREE.Mesh) for (const m of [o.material].flat() as THREE.Material[]) if (!m.userData.sky) { m.userData.sky = 1; skylit(m, person.crown[1], (m as THREE.MeshStandardMaterial).roughness > 0.9 ? 0.055 : 0); } });
  person.man.group.userData.long = g.suit.coat === 'greatcoat';
  if (h) { person.man.group.add(h); person.under.uBand.value.set(person.crown[1] + 0.01, person.crown[2], 0.1, 0); }
  const J = rig.J[head]!, off: V = [person.crown[0] - J[0], person.crown[1] - J[1] + (g.hat === 'top' ? 0.012 : 0.008), person.crown[2] - J[2]], q = new THREE.Quaternion(), tip = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -0.1);
  return { person, hat: h, wear() { if (!h) return; const w = rig.W[head]!, x = rig.X[head]!; q.set(...w); h.position.set(...off).applyQuaternion(q).add(new THREE.Vector3(...x)); h.quaternion.copy(q).multiply(tip); } };
}
