/* field3d/living/gentlemen.ts — H-53: the men of the duel, 27 January 1837, on the living body: what each has on, his build, how he stands.
   The faces are lane P's and lane DP's business: d'Archiac's and Dantes's come from the targets DP weighed (tools/living/faces1837.json, copied
   word for word) until P-21 gives its own cards. Heights are DP's (tools/duel/faces.py). The clothes are types of the time, not known things. */
import * as THREE from 'three';
import type { Body, Motion } from './data';
import { cloth } from './look';
import { makePerson, type Dress, type Looks, type Person } from './person';
import type { V } from './q';
import type { Worn } from './man';

const wool = (color: number, more: object = {}, snow = 0): THREE.Material => shines(cloth({ color, kind: 1, dust: 0, rough: 0.96, ...more }), { nap: 0.082, snow });
const leather = (color: number, rough: number, snow = 0): THREE.Material => shines(cloth({ color, kind: 1, dust: 0, rough }), { gloss: 0.1, snow });
const metal = (color: number): THREE.Material => shines(new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.15 }), { gloss: color < 0x202020 ? 0.05 : 0.3 });
export type Outfit = 'frock' | 'officer' | 'greatcoat';
export interface Suit { coat: Outfit; color: number; collar: number; trousers: number; gloves: number; buttons: number; /** the coat under the greatcoat */ }
export const dressed = (s: Suit): Dress => (th) => [
  { part: 'trousers37', material: wool(s.trousers, s.coat === 'greatcoat' ? { hide: 0.62 } : {}, 0.52) }, { part: 'boots', material: leather(0x15120f, 0.5, 0.4) }, { part: 'stock', material: cloth({ color: 0x0f0e10, kind: 0, dust: 0, rough: 0.6 }) }, { part: 'gloves', material: leather(s.gloves, 0.7) },
  { part: s.coat, material: wool(s.color, { under: th, collar: s.collar, front: s.coat === 'frock' ? [-0.03, 1.33, 1.05, 1.075] : s.coat === 'officer' ? [-0.03, 1.46] : [-0.012, 1.46, 0.85] }, s.coat === 'greatcoat' ? 0.4 : 0.56) },
  { part: { frock: 'frockButtons', officer: 'officerButtons', greatcoat: 'greatButtons' }[s.coat], material: metal(s.buttons) },
  ...(s.coat === 'greatcoat' ? [{ part: 'cape', material: wool(s.color) }] : []),
];
const face = { jaw: 1, nose: 1, brow: 1, long: 1, wide: 1, cheek: 0.2, noseLen: 1, bulb: 0.4, forehead: 0.2, rough: 0.3 };
export interface Gentleman { looks: Looks; suit: Suit; hat: 'top' | 'forage' | null; /** other clothes than the suit's own */ dress?: (list: Worn[]) => Worn[]; /** how high he is, m, with his boots off */ high: number }
export const DARCHIAC: Gentleman = { high: 1.74, hat: 'top', suit: { coat: 'frock', color: 0x2a2d3b, collar: 0x14141a, trousers: 0x37373c, gloves: 0x54473a, buttons: 0x0b0b0e },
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
/** light that comes from the whole sky is kept off by what stands over and beside a place: under the brim, under the chin, between arm and side,
   in a fold; the nap of the wool takes the sky at its edges, a button and a boot throw it back. For scenes lit by a sky with no sun and no
   shadows: the scene gives `sky`, its own GLSL `vec3 skyIn(vec3 d)` (d in the page's axes), before the men are made */
export const SKYLIT = { value: 0 };
export const SKY = { glsl: 'vec3 skyIn(vec3 d) { return vec3(.3, .33, .4); }' };
interface Sheen { /** of the wool's edges */ nap?: number; /** of what is smooth */ gloss?: number; /** snow thrown up on it, below this height at rest */ snow?: number }
const SHEEN = new WeakMap<THREE.Material, Sheen>(), shines = (m: THREE.Material, s: Sheen): THREE.Material => { SHEEN.set(m, s); return m; };
function skylit(m: THREE.Material, brimAt: number, { nap = 0, gloss = 0, snow = 0 }: Sheen): void {
  const was = m.onBeforeCompile.bind(m), key = m.customProgramCacheKey.bind(m); m.customProgramCacheKey = () => `${key()}-sky-${nap}-${gloss}-${snow}-${brimAt.toFixed(3)}`;
  m.onBeforeCompile = (sh, r) => {
    was(sh, r); sh.uniforms.uSkylit = SKYLIT; const folds = sh.fragmentShader.includes('vHollow') && nap > 0;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt0, vAtN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt0 = position; vAtN = normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vAt0, vAtN; uniform float uSkylit;\n${SKY.glsl}\nfloat grit(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }`).replace('#include <opaque_fragment>', /* glsl */ `if (uSkylit > .001) {
      vec3 a = vAt0, b = normalize(vAtN), white = reflectedLight.indirectDiffuse / max(diffuseColor.rgb, vec3(.004)); float k = 1.;
      ${key() === 'living-flesh' ? 'if ((a.y < 1.455 && abs(a.x) < .2) || (a.y < 1.52 && abs(a.x) > .088 && abs(a.x) < .3)) discard; /* (under the coat, never seen, and never through it) */' : ''}
      if (a.y > 1.42 && abs(a.x) < .13) { k *= 1. - .52 * smoothstep(${(brimAt - 0.13).toFixed(3)}, ${(brimAt - 0.005).toFixed(3)}, a.y) * (1. - .55 * max(0., b.z)); k *= 1. - .5 * max(0., -b.y) - .35 * smoothstep(1.56, 1.5, a.y) * step(a.z, .09); }
      float side = smoothstep(.09, .17, abs(a.x)) * smoothstep(.27, .2, abs(a.x)) * smoothstep(.78, .95, a.y) * smoothstep(1.42, 1.3, a.y); k *= 1. - .5 * side * abs(b.x); k *= 1. - .3 * smoothstep(.8, .3, a.y);
      ${folds ? 'k *= 1. - .55 * clamp(vHollow * 14., 0., 1.); k *= 1. + .35 * clamp(-vHollow * 14., 0., 1.);' : ''}
      outgoingLight *= mix(1., k, uSkylit);
      vec3 nw = inverseTransformDirection(normal, viewMatrix), vw = inverseTransformDirection(normalize(vViewPosition), viewMatrix); float e = 1. - abs(dot(nw, vw)); vec3 rw = reflect(-vw, nw);
      /* the edge that looks to the glow is warm, the one that looks up is blue; the snow gives its own from below */
      ${nap > 0 ? `outgoingLight += uSkylit * k * (skyIn(normalize(vec3(nw.x, max(nw.y + .12, .015), nw.z))) * ${nap.toFixed(3)} * pow(e, 2.2) + skyIn(normalize(vec3(rw.x, abs(rw.y), rw.z))) * ${(nap * 0.62).toFixed(3)} * pow(e, 4.) + vec3(.16, .22, .38) * ${(nap * 0.7).toFixed(3)} * (.35 + max(0., -nw.y)) * (.3 + e));` : ''}
      ${gloss > 0 ? `outgoingLight += uSkylit * k * skyIn(normalize(vec3(rw.x, abs(rw.y), rw.z))) * ${gloss.toFixed(3)} * (.5 + .5 * pow(e, 3.));` : ''}
      ${snow > 0 ? /* glsl */ `{ vec2 q = vec2(atan(a.z, abs(a.x) - .1) * .09 + a.x, a.y); float lump = 0., am = .5; vec2 u = q * 34.; for (int i = 0; i < 3; i++) { vec2 id = floor(u), f = fract(u); f *= f * (3. - 2. * f); lump += am * mix(mix(grit(id), grit(id + vec2(1., 0.)), f.x), mix(grit(id + vec2(0., 1.)), grit(id + 1.), f.x), f.y); u = u * 2.3 + 5.; am *= .5; }
        float low = smoothstep(${snow.toFixed(3)}, ${(snow - 0.2).toFixed(3)}, a.y + .12 * (lump - .45)), g = 0.; vec2 p = q * 420., id = floor(p); float h = grit(id); vec2 o = fract(p) - .5; g = step(1. - low * .3, h) * smoothstep(.5, .2, length(o)) * .4; g = max(g, smoothstep(.62, .8, lump * (.62 + .55 * low)) * low); /* (dry snow holds in the nap in patches, thicker to the hem) */
        outgoingLight = mix(outgoingLight, white * .62 * (.75 + .5 * lump), uSkylit * g * .8); }` : ''}
    }
    #include <opaque_fragment>`);
  };
}
export interface Dressed { person: Person; hat: THREE.Group | null; /** sets the hat where the head is now, and lets the skirts hang behind as he goes */ wear(dt?: number): void }
export function gentleman(body: Body, motion: Motion, g: Gentleman): Dressed {
  /* (his height by that of his eyes: the body's own tall or short net, as much of it as it takes) */
  const base = body.joints[body.index.eyeL!]![1]! / 0.936, want = g.high - base, tall = body.jointsBy[body.shapes.indexOf('tall')]![body.index.eyeL!]![1]! / 0.936, short = -body.jointsBy[body.shapes.indexOf('short')]![body.index.eyeL!]![1]! / 0.936;
  const looks: Looks = { ...g.looks, shape: { ...g.looks.shape, ...(want > 0 ? { tall: want / tall } : { short: -want / short }) } }, own = dressed(g.suit), person = makePerson(body, motion, looks, g.dress ? (th, J) => g.dress!(own(th, J)) : own), h = g.hat ? hat(g.hat, person.brim) : null, head = body.index.head!, rig = person.man.rig;
  person.man.group.traverse((o) => { if (o instanceof THREE.Mesh) for (const m of [o.material].flat() as THREE.Material[]) if (!m.userData.sky) { m.userData.sky = 1; skylit(m, person.crown[1], SHEEN.get(m) ?? {}); } });
  /* (these two weighed faces frown of themselves: the forehead is let go, the inner ends of the brows come up a little, as a tired man's) */
  if (g.looks.own) person.mood.uFeel.value.set(0, 0.16, 0.3, 0);
  person.man.group.userData.long = g.suit.coat === 'greatcoat';
  if (h) { person.man.group.add(h); person.under.uBand.value.set(person.crown[1] + 0.01, person.crown[2], 0.1, 0); }
  const J = rig.J[head]!, off: V = [person.crown[0] - J[0], person.crown[1] - J[1] + (g.hat === 'top' ? 0.012 : 0.008), person.crown[2] - J[2]], q = new THREE.Quaternion(), tip = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -0.1);
  let was: V | null = null; const go: [number, number] = [0, 0], spring: [number, number] = [0, 0], off2: [number, number] = [0, 0]; person.thighs.uSwing.value.set(0, 0, rig.J[0]![1] + 0.1, g.suit.coat === 'greatcoat' ? 0.24 : 0.47);
  return { person, hat: h, wear(dt = 0) {
    const hips = rig.X[0]!, G = person.man.group, c = Math.cos(G.rotation.y), s = Math.sin(G.rotation.y), at: V = [G.position.x + hips[0] * c + hips[2] * s, 0, G.position.z - hips[0] * s + hips[2] * c], sw = person.thighs.uSwing.value;
    if (dt > 0 && was) { const vx = (at[0] - was[0]) / dt, vz = (at[2] - was[2]) / dt; go[0] += (vx - go[0]) * (1 - Math.exp(-dt * 8)); go[1] += (vz - go[1]) * (1 - Math.exp(-dt * 8)); const want = [-0.13 * (go[0] * c - go[1] * s), -0.13 * (go[0] * s + go[1] * c)]; for (const k of [0, 1] as const) { const n = Math.max(1, Math.round(dt * 120)), h = dt / n; for (let i = 0; i < n; i++) { spring[k] += ((Math.max(-0.12, Math.min(0.12, want[k]!)) - off2[k]) * 62 - 5.2 * spring[k]) * h; off2[k] += spring[k] * h; } } }
    was = at; sw.x = off2[0]; sw.y = off2[1]; if (!h) return; const w = rig.W[head]!, x = rig.X[head]!; q.set(...w); h.position.set(...off).applyQuaternion(q).add(new THREE.Vector3(...x)); h.quaternion.copy(q).multiply(tip); } };
}
