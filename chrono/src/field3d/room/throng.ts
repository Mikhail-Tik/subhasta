/* field3d/room/throng.ts — the crowd of a 1:1 scene: the people of its scatters `stander` and `sitter` (BOARD L-52). They wear what the
   living figures standing nearest to them wear (people.ts): a crowd of the bareheaded is bareheaded, soldiers stand among soldiers. A
   score of persons, each with a face, hair and a hat of its own, is made by the same tailor as the living; a coat's shade, a height, the
   breadth of a face differ again from one to the next, and no two of one make stand side by side.
   Near the eye a person is drawn in full, a little farther with half the sides, beyond that as a plain form in the same colours: one draw
   for the first two, two for the plain ones, one for the shade under the feet. They breathe, shift their weight, turn their heads, fold their
   hands: everything is a function of the scene's second and of where the eye is. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Dress, Figure, RoomScene } from '../../types/sandbox';
import { CLOTH_EDGE, CLOTH_METAL, CLOTH_ROUGH, clothColor, clothNormal, clothPars, STUFF } from './cloth';
import { atDetail } from './figure';
import { LEG } from './gait';
import { likenessOf } from './likeness';
import { buildFigure, CAM_CLEAR, DRESSES, overDress, SEAT, WOMEN, type DressSpec } from './people';

const D2R = Math.PI / 180;
/** a fixed scatter in [0, 1) over the ground */
export const lot = (x: number, z: number, k: number): number => { const s = Math.sin(x * 12.9898 + z * 78.233 + k * 37.719) * 43758.5453; return s - Math.floor(s); };

/** how many persons are made for a scene; how many of the crowd are drawn in full, how many at half the sides, how many in the plain form,
 *  and how near (m); everyone else in the plainer one */
export const MAKES = 18, FULL = 36, HALF = 120, PLAINLY = 460, NEAR = 7, MID = 24, DIM = 36;
/** the grid of the eye's places (m): who is drawn how depends on its square alone */
const SQUARE = 0.5;

/* ———— who stands there ———— */

/** one of the crowd: feet, turn (rad), height over 1.7 m, whether seated, the person it is made as; the cloth of its coat, where that is not
 *  the person's own, and which of the scarfs it wears */
export interface Soul { x: number; y: number; z: number; turn: number; tall: number; sit: boolean; make: number; coat?: number; scarf?: number }
/** a person of the crowd: dressed as one of the living, a hat of the season, boots for some; of `town`, whose every coat is of its own cloth */
export interface Make { figure: Figure; over?: Partial<DressSpec>; town: boolean }

export type Peopled = Pick<RoomScene, 'id' | 'spaces' | 'people' | 'clutter' | 'date' | 'lat' | 'lng'>;
/** the smallest space of the scene a point lies in */
const spaceAt = (spaces: RoomScene['spaces'], x: number, y: number, z: number): string | null => {
  let best: string | null = null, size = Infinity;
  for (const s of spaces) {
    const [x0, x1, z0, z1] = s.bounds, area = (x1 - x0) * (z1 - z0);
    if (x < x0 || x > x1 || z < z0 || z > z1 || area >= size || (s.kind === 'interior' && (y < (s.floor ?? 0) || y > s.ceiling))) continue;
    best = s.id; size = area;
  }
  return best;
};
/** whom a crowd may take after: the nameless, not a child, not a priest at the altar, not one under arms */
const plain = (f: Figure): boolean => !likenessOf(f.id) && (f.height ?? 1.7) > 1.565 && !f.dress.endsWith('clergy') && !DRESSES[f.dress].extras.some((e) => e === 'musket' || e === 'spear');
/** the cloths of a town crowd (B-35): field grey, black, dark brown, navy, a worker's dark wool, brown, a bottle green */
const CLOTHS = [0x6b6a5c, 0x2c2b2a, 0x4a3a2e, 0x2a3040, 0x55524a, 0x3e3a36, 0x5e4632, 0x36423a];
/** and of the women's dresses out of doors: madder, indigo, grey, olive, drab, plum */
const STUFFS = [0x6a3f38, 0x35445e, 0x6e6a62, 0x55543f, 0x7d6d57, 0x40353f, 0x2c2a2e, 0x4b5753];
/** sheepskins, tanned lighter and darker, and dyed black */
const SHEEP = [0x8c6b48, 0x75573a, 0xa08058, 0x5c4532, 0x86694c, 0x3a3029];
/** the scarfs: bleached linen, madder, ochre, grey wool, dark blue, brown, black */
const SCARFS = [0xcfc8b8, 0x8a3a30, 0xa07c42, 0x77736c, 0x343f58, 0x5e4736, 0x29272a];
/** a town coat as the tailor makes it, before it is dyed */
const GREY = 0x8a8a8a;
const SCARFED = new Set(['shawl', 'kerchief']);
/** whether a scarf or a shawl is on the head, by the dress or by what is worn over it for the winter; the cloth one goes in */
const scarfed = (f: Figure): boolean => (f.wears?.hat ? SCARFED.has(f.wears.hat) : DRESSES[f.dress].hat === 'kerchief');
const clothOf = (f: Figure): number => (f.wears?.coat && f.wears.color !== undefined ? f.wears.color : f.palette?.[0] ?? DRESSES[f.dress].palette[0]);
const yearOf = (data: Pick<Peopled, 'date'>): number => +(/^[+-]?\d+/.exec(data.date)?.[0] ?? 1900);
/** the frost of a Russian winter: a part of the men of the people and of the soldiers wear a papakha */
const furry = (data: Peopled): boolean => { const m = +(/-(\d\d)-/.exec(data.date)?.[1] ?? 6); return (m > 10 || m < 4) && data.lat > 50 && data.lng > 20; };
const SERVES = new Set<Dress>(['greatcoat-1917', 'sailor-1917', 'sailor-19c', 'navy-officer-19c']), GENTRY = new Set<Dress>(['gown-19c', 'frockcoat-19c']), FURRED = new Set<Dress>(['greatcoat-1917', 'peasant-19c', 'worker-1917']);

/** The crowd of a scene: everyone's place, and the persons they are made as. */
const known = new WeakMap<object, { souls: Soul[]; makes: Make[] }>();
export function throngOf(data: Peopled): { souls: Soul[]; makes: Make[] } {
  const had = data.clutter && known.get(data.clutter);
  if (had) return had;
  const living = (data.people ?? []).filter(plain), souls: Soul[] = [], after: Figure[] = [];
  for (const c of data.clutter ?? []) {
    if (c.kind !== 'stander' && c.kind !== 'sitter') continue;
    for (const [x, z, turn = 0, y = 0] of c.at) {
      const here = spaceAt(data.spaces, x, y + 1, z), far = (f: Figure): number => Math.hypot(f.at[0] - x, f.at[1] - z) + (f.space === here ? 0 : 60);
      /* one of the eight nearest, those of the same room first; a uniform or a gentleman among the people is there for a reason of his own
         and seldom one of the crowd; nobody sits down in a crinoline */
      const near = living.map((f) => ({ f, d: far(f) })).sort((a, b) => a.d - b.d).slice(0, 8), few = [SERVES, GENTRY].map((s) => (near.filter((q) => s.has(q.f.dress)).length * 2 >= near.length ? 1 : 0.25));
      const part = (f: Figure): number => (c.kind === 'sitter' && f.dress === 'gown-19c' ? 0 : SERVES.has(f.dress) ? few[0]! : GENTRY.has(f.dress) ? few[1]! : 1);
      let draw = lot(x, z, 1) * near.reduce((a, q) => a + part(q.f), 0);
      const like = near.find((q) => part(q.f) > 0 && (draw -= part(q.f)) <= 0)?.f;
      after.push(like ?? { id: 'one', space: here ?? '', dress: 'suit-1917', pose: 'stand', at: [x, z], note: c.note });
      souls.push({ x, y, z, turn: turn * D2R, tall: (c.scale ?? 1) * (0.945 + 0.095 * lot(x, z, 2)) * (WOMEN.has(after.at(-1)!.dress) ? 0.95 : 1), sit: c.kind === 'sitter', make: 0 });
    }
  }
  /* the persons are shared out among the dresses of each place by how many wear them, two of each at the least */
  const wear = new Map<string, number[]>();
  after.forEach((f, i) => { const k = `${f.space} ${f.dress} ${f.wears?.hat ?? ''}`, l = wear.get(k); if (l) l.push(i); else wear.set(k, [i]); });
  const total = Math.min(MAKES, souls.length), roots = [...wear.values()].reduce((a, l) => a + Math.sqrt(l.length), 0), makes: Make[] = [], cold = furry(data), year = yearOf(data);
  const beside = new Map<string, Soul[]>(), cell = (x: number, z: number): string => `${Math.floor(x / 2)},${Math.floor(z / 2)}`;
  for (const list of [...wear.values()].sort((a, b) => b.length - a.length)) {
    const { dress, space } = after[list[0]!]!, woman = WOMEN.has(dress), open = data.spaces.find((s) => s.id === space)?.kind !== 'interior', town = !SERVES.has(dress) && (open || !woman);
    const n = Math.min(list.length, Math.max(2, Math.round((total * Math.sqrt(list.length)) / roots))), first = makes.length, models = [...new Set(list.map((i) => after[i]!))];
    for (let k = 0; k < n; k++) {
      const of = models[k % models.length]!, shade = 0.86 + 0.3 * lot(first + k, 3, 5), [outer, under, accent] = of.palette ?? DRESSES[dress].palette;
      const tint = (c: number, m: number): number => new THREE.Color(c).multiplyScalar(m).getHex(), d = DRESSES[dress];
      /* white drawers are for the field: in a crowd three men of four wear dark trousers over them, and every other peasant boots; under a
         roof three townsmen of four have taken the hat off */
      const legs = new THREE.Color(under), pale = town && d.thigh === 'under' && d.sleeve !== 'under' && legs.g > 0.2 && (first + k) % 4 > 0, boots = d.shin === 'light' && town && k % 2 > 0;
      /* of the men of the last century of the empire some shave, some wear a moustache, some a beard, whatever they are dressed in */
      const chin = woman || !/19|1880/.test(dress) ? 1 : lot(first + k, 9, 5), beard = d.beard ? chin < 0.7 || chin === 1 : town && chin < 0.2, tash = !beard && chin < (d.beard ? 0.92 : 0.65);
      /* the red armband is the Red Guard's, of 1917 and after, and not every worker's */
      const plainer = d.extras.filter((e) => e !== 'armband' || (year >= 1917 && k % 3 === 0));
      const extras: DressSpec['extras'] = [...plainer, ...(boots ? ['boots' as const] : []), ...(tash && !d.extras.includes('moustache') ? ['moustache' as const] : [])], over: Partial<DressSpec> = {
        ...(of.wears?.hat ? {} : cold && FURRED.has(dress) && k % 5 < 2 ? { hat: 'papakha' as const } : !open && town && d.hat !== 'none' && k % 4 < 3 ? { hat: 'none' as const } : {}), ...(boots ? { shin: 'dark' as const } : {}), ...(beard !== !!d.beard ? { beard } : {}), ...(extras.join() !== d.extras.join() ? { extras } : {}) };
      if (pale) legs.lerp(new THREE.Color(0x46444a), 0.85);
      makes.push({ figure: { ...of, id: `${data.id}/throng-${dress}-${first + k}`, pose: 'stand', height: 1.7, path: undefined, holds: undefined, does: undefined, ...(of.wears ? { wears: { ...of.wears, ...(town && of.wears.coat ? { color: GREY } : {}), ...(SCARFED.has(of.wears.hat ?? '') ? { hatColor: accent } : {}) } } : {}), palette: [town ? GREY : tint(outer, k < models.length ? 1 : shade), tint(legs.getHex(), 0.8 + 0.4 * lot(first + k, 4, 5)), accent] }, town,
        ...(Object.keys(over).length ? { over } : {}) });
    }
    for (const i of list) {
      /* of the persons in this dress, the one whose like stands farthest off */
      const s = souls[i]!, by = Math.floor(lot(s.x, s.z, 6) * n), around = [-1, 0, 1].flatMap((a) => [-1, 0, 1].flatMap((b) => beside.get(cell(s.x + 2 * a, s.z + 2 * b)) ?? []));
      let best = first + by, room = -1;
      for (let k = 0; k < n && room < 4; k++) {
        const m = first + ((by + k) % n), d = around.reduce((q, o) => (o.make === m ? Math.min(q, Math.hypot(o.x - s.x, o.z - s.z)) : q), 9);
        if (d > room) { room = d; best = m; }
      }
      s.make = best;
      if (town) {
        /* one of three has the living one's cloth, the others some other; a footman's red is his alone */
        const own = clothOf(after[i]!), of = after[i]!.wears?.coat === 'tulup' ? SHEEP : woman ? STUFFS : CLOTHS, hue = new THREE.Color(own).getHSL({ h: 0, s: 0, l: 0 }), livery = !woman && hue.s > 0.5 && hue.l > 0.12, pick = lot(s.x, s.z, 7) * (livery ? 1 : 1.5);
        const dyed = (n: number): number => (livery ? of[n % of.length]! : new THREE.Color(own).lerp(new THREE.Color(of[n % of.length]!), 0.75).getHex()), at = Math.floor(pick * of.length);
        s.coat = pick < 1 ? dyed(at) : own;
        /* and not the cloth of one's like close by */
        for (let n = 1; n < of.length && around.some((o) => o.make === best && o.coat === s.coat && Math.hypot(o.x - s.x, o.z - s.z) < 1.6); n++) s.coat = dyed(at + n);
        if (scarfed(makes[best]!.figure)) s.scarf = 1 + Math.floor(lot(s.x, s.z, 8) * SCARFS.length);
      }
      const key = cell(s.x, s.z); beside.set(key, [...(beside.get(key) ?? []), s]);
    }
  }
  const all = { souls, makes };
  if (data.clutter) known.set(data.clutter, all);
  return all;
}

/** where one of the crowd breathes out: the height of the mouth over the feet (m) */
export const mouthOf = (s: Pick<Soul, 'tall' | 'sit'>): number => (1.557 - (s.sit ? SEAT : 0)) * s.tall;

/* ———— how they stand ———— */

const f = (x: number): string => x.toFixed(4), vec = (hex: number): string => { const c = new THREE.Color(hex); return `vec3(${f(c.r)}, ${f(c.g)}, ${f(c.b)})`; };
/** The pose: p and n of a figure 1.7 m tall at rest (its bones are people.ts's), `me` its own number, w 1 for a woman, sit 1 for one seated. */
const POSE = /* glsl */ `
uniform float uT;
mat3 thX(float a) { float c = cos(a), s = sin(a); return mat3(1., 0., 0., 0., c, s, 0., -s, c); }
mat3 thY(float a) { float c = cos(a), s = sin(a); return mat3(c, 0., -s, 0., 1., 0., s, 0., c); }
mat3 thZ(float a) { float c = cos(a), s = sin(a); return mat3(c, s, 0., -s, c, 0., 0., 0., 1.); }
float thOwn(float x) { return fract(sin(x * 12.9898) * 43758.5453); }
float thMe(vec3 at) { return 11. * fract(sin(dot(at.xz, vec2(12.9898, 78.233))) * 43758.5453); }
void throng(inout vec3 p, inout vec3 n, float bone, float w, float sit, float me) {
  float t = uT * (.9 + .2 * thOwn(me + .3)) + me, breath = sin(t * 1.3), S = p.x < 0. ? -1. : 1.;
  bool arm = bone > 1.5 && bone < 5.5, leg = bone > 5.5 && bone < 9.5 || bone > 10.5;
  mat3 m = mat3(1.);
  float way = floor(thOwn(me + 2.3) * 3.);
  if (bone > .5 && bone < 1.5) {
    /* a face a little broader or narrower, a longer chin, a larger nose; the head turned to this and that */
    vec3 q = p - vec3(0., 1.585, 0.);
    q.x *= .96 + .09 * thOwn(me + 5.1);
    if (q.y < -.03) q.y = -.03 + (q.y + .03) * (.9 + .24 * thOwn(me + 6.7));
    if (q.z < -.096) q.z = -.096 + (q.z + .096) * (.7 + .7 * thOwn(me + 7.9));
    p = q + vec3(0., 1.585, 0.);
    m = thY(.6 * sin(t * .23 + 1.7) * sin(t * .11 + me)) * thX(-.03 + .05 * sin(t * .4) - .1 * thOwn(me + 8.3) * sit);
    p = m * (p - vec3(0., 1.45, 0.)) + vec3(0., 1.45, 0.);
  } else if (arm) {
    bool fore = bone > 2.5 && bone < 3.5 || bone > 4.5;
    float x = mix(.185, .168, w), a1 = .04 * breath, a2 = .18, side = .07 + .015 * breath, turn = 0.;
    /* at leisure the hands find something to do now and then: the thumb in the belt, the hands clasped before one, or behind the back */
    float P = 9. + 8. * thOwn(me + .7), k = floor(t / P), u = fract(t / P), what = floor(thOwn(me + k * 3.1) * 4.), act = smoothstep(.06, .15, u) * (1. - smoothstep(.72, .82, u));
    if (what > .5 && what < 1.5 && S < 0.) { a1 = mix(a1, -.12, act); a2 = mix(a2, 1.25, act); side = mix(side, .42, act); }
    if (what > 1.5 && what < 2.5) { a1 = mix(a1, .3, act); a2 = mix(a2, .78, act); side = mix(side, -.16, act); }
    if (what > 2.5) { a1 = mix(a1, -.42, act); a2 = mix(a2, .3, act); side = mix(side, -.12, act); }
    if (sit > .5) {
      /* the hands in the lap, on the thighs, or the forearms on them */
      a1 = way < .5 ? 0. : way < 1.5 ? .3 : .37; a2 = way < .5 ? 1.2 : way < 1.5 ? .95 : .78; side = way < .5 ? .11 : way < 1.5 ? .09 : -.05; turn = way < .5 ? .84 : way < 1.5 ? .12 : .8;
      a1 += .012 * breath;
    }
    vec3 js = vec3(S * x, 1.375, 0.), je = vec3(S * (x + .035), 1.085, .01);
    mat3 m1 = thZ(S * side) * thX(a1) * thY(S * turn), m2 = thX(a2);
    if (fore) p = m2 * (p - je) + je;
    p = m1 * (p - js) + js;
    m = fore ? m1 * m2 : m1;
  } else if (leg && sit > .5) {
    float fwd = .5 * (thOwn(me + S * 1.7) - .5), side = -S * (.05 + .05 * thOwn(me + 4.1) * (1. - w));
    vec3 jh = vec3(S * ${f(LEG.hipX)}, ${f(LEG.hip)}, 0.), jk = vec3(S * ${f(LEG.hipX * 0.92)}, ${f(LEG.knee)}, .005), an = vec3(S * ${f(LEG.ankleX)}, ${f(LEG.ankle)}, .01);
    mat3 m1 = thZ(-side) * thX(1.45), m2 = thX(-1.5 + fwd);
    bool shin = bone > 6.5 && bone < 7.5 || bone > 8.5;
    if (bone > 10.5) p = thZ(side) * thX(-fwd * (fwd > 0. ? .55 : 1.)) * (p - an) + an;
    if (shin) p = m2 * (p - jk) + jk;
    p = m1 * (p - jh) + jh;
    m = shin ? m1 * m2 : m1;
  } else if (bone > 9.5 && bone < 10.5 && sit > .5) {
    /* the skirt of the coat lies over the thighs and hangs from the knees, its back hangs behind */
    float d = ${f(LEG.hip + 0.092)} - p.y;
    if (d > 0.) {
      float k = smoothstep(-.1, .5, -p.z / max(length(p.xz), .001)), l = .385, a = min(d, l), h = d - a, low = ${f(SEAT + 0.015)};
      vec3 lap = vec3(p.x, ${f(LEG.hip + 0.092)} - .17 * a - h, max(p.z, -.085) - a - .02 * smoothstep(0., .12, h));
      p = mix(vec3(p.x, max(p.y, low), p.z), vec3(lap.x, max(lap.y, low), lap.z), k);
      m = thX(1.4 * k * (1. - smoothstep(l - .05, l + .05, d)));
    }
  }
  if (!leg) {
    /* the body over the hips: the breath, a turn to a neighbour now and then; one who leans on the knees */
    float high = arm ? 1. : smoothstep(.95, 1.25, p.y), turn = .16 * sin(t * .17 + me) * sin(t * .071) * high, lean = sit * (way > 1.5 ? .2 : .04);
    mat3 b = thZ(.014 * sin(t * .31)) * thX(.012 * breath - lean);
    if (bone < .5 || bone > 1.5) { mat3 y = thY(turn); p = y * p; m = y * m; }
    p = b * (p - vec3(0., .88, 0.)) + vec3(0., .88, 0.);
    m = b * m;
    p.y += .004 * breath;
  }
  /* the weight goes from one foot to the other: the soles stay, the hips give */
  float P2 = 11. + 6. * thOwn(me + 9.1), g = t / P2, shift = mix(thOwn(floor(g) + me) - .5, thOwn(floor(g) + 1. + me) - .5, smoothstep(.78, 1., fract(g)));
  p.x += (1. - sit) * .055 * shift * smoothstep(.05, .9, p.y);
  p.y -= sit * ${f(SEAT)};
  n = m * n;
}`;
/** the hollow of a tone's square: dark cloth keeps its shades in a byte */
const PEAK = 1.6;

/* ———— the persons near the eye ———— */

/** A person's surface packed for the batch: colour as the root of its light, the bone, the stuff, how it lies, whose colour it is (1 the coat's,
 *  2 a woman's, 4 the scarf's: that one is kept as shades of white). `small` leaves out the pieces smaller than this (m), but not the eyes: the fingers of someone farther off; `only` keeps
 *  the head, or all but the head. */
function packed(g: THREE.BufferGeometry, outer: number, woman: boolean, scarf: number | null, small = 0, only?: 'head' | 'body'): THREE.BufferGeometry {
  const pos = g.getAttribute('position'), nor = g.getAttribute('normal'), col = g.getAttribute('color'), bone = g.getAttribute('aBone'), stuff = g.getAttribute('aStuff'), idx = g.index!;
  const n = pos.count, root = Int32Array.from({ length: n }, (_, i) => i), find = (i: number): number => { while (root[i] !== i) { root[i] = root[root[i]!]!; i = root[i]!; } return i; };
  let kept: number[] = [...idx.array];
  if (small > 0) {
    /* the pieces of the figure are the islands of its triangles */
    for (let i = 0; i < idx.count; i += 3) { const a = find(idx.getX(i)); root[find(idx.getX(i + 1))] = a; root[find(idx.getX(i + 2))] = find(a); }
    const box = new Map<number, THREE.Box3>(), v = new THREE.Vector3();
    for (let i = 0; i < n; i++) { const r = find(i); let b = box.get(r); if (!b) box.set(r, (b = new THREE.Box3())); b.expandByPoint(v.fromBufferAttribute(pos, i)); }
    kept = []; for (let i = 0; i < idx.count; i += 3) if (box.get(find(idx.getX(i)))!.getSize(v).length() >= small || stuff.getX(idx.getX(i)) === STUFF.eye) kept.push(idx.getX(i), idx.getX(i + 1), idx.getX(i + 2));
  }
  if (only) { const all = kept; kept = []; for (let i = 0; i < all.length; i += 3) if ((bone.getX(all[i]!) === 1) === (only === 'head')) kept.push(all[i]!, all[i + 1]!, all[i + 2]!); }
  const to = new Int32Array(n).fill(-1); let m = 0;
  for (const i of kept) if (to[i]! < 0) to[i] = m++;
  const P = new Float32Array(m * 3), N = new Int8Array(m * 4), C = new Uint8Array(m * 4), K = new Uint8Array(m * 4), c = new THREE.Color(outer), e = scarf === null ? null : new THREE.Color(scarf), v = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    const j = to[i]!; if (j < 0) continue;
    P.set([pos.getX(i), pos.getY(i), pos.getZ(i)], j * 3);
    v.fromBufferAttribute(nor, i).normalize(); N.set([v.x * 127, v.y * 127, v.z * 127, 0], j * 4);
    const r = [col.getX(i), col.getY(i), col.getZ(i)] as const, k = r[1] / Math.max(c.g, 1e-4);
    const coat = stuff.getX(i) > 1.5 && Math.abs(r[0] - c.r * k) + Math.abs(r[2] - c.b * k) < 0.06 * (r[0] + r[1] + r[2]) && k > 0.35 && k < 1.9;
    const veil = e && !coat && bone.getX(i) === 1 && stuff.getX(i) > 1.5 && stuff.getX(i) !== STUFF.eye ? (r[0] + r[1] + r[2]) / (e.r + e.g + e.b) : 0;
    C.set((veil ? [veil, veil, veil] : r).map((x) => Math.min(255, Math.sqrt(Math.max(0, x) / PEAK) * 255)), j * 4);
    K.set([bone.getX(i), stuff.getX(i), stuff.getY(i), (coat ? 1 : 0) + (woman ? 2 : 0) + (veil ? 4 : 0)], j * 4);
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(P, 3)); out.setAttribute('normal', new THREE.BufferAttribute(N, 4, true));
  out.setAttribute('aTint', new THREE.BufferAttribute(C, 4, true)); out.setAttribute('aKind', new THREE.BufferAttribute(K, 4));
  out.setIndex(kept.map((i) => to[i]!));
  return out;
}
/** two packed surfaces as one */
const joined = (...parts: THREE.BufferGeometry[]): THREE.BufferGeometry => { const all = mergeGeometries(parts, false)!; parts.forEach((p) => p.dispose()); return all; };
/** a person made in full and at fewer sides (the head keeps its own: a face is known by it), and the colour of the hair (it is the tailor's own choice) */
export function made(make: Make, year: number): { full: THREE.BufferGeometry; half: THREE.BufferGeometry; hair: THREE.Color; beard: boolean } {
  const over = make.over, scarf = make.town && scarfed(make.figure) ? make.figure.palette![2] : null, woman = WOMEN.has(make.figure.dress), outer = make.figure.palette![0];
  const [a, b] = [0.6, 0.3].map((share) => atDetail(share, () => buildFigure(make.figure, 0, 0, null, year, over))) as [THREE.BufferGeometry, THREE.BufferGeometry];
  const hair = new THREE.Color(0, 0, 0), col = a.getAttribute('color'), stuff = a.getAttribute('aStuff'), pos = a.getAttribute('position');
  let n = 0, low = 0;
  for (let i = 0; i < col.count; i++) if (stuff.getX(i) === STUFF.hair) { hair.r += col.getX(i); hair.g += col.getY(i); hair.b += col.getZ(i); n++; if (pos.getY(i) < 1.5) low++; }
  if (n) hair.multiplyScalar(1 / n); else hair.setHex(0x3a2a20);
  const out = { full: packed(a, outer, woman, scarf), half: joined(packed(b, outer, woman, scarf, 0.075, 'body'), packed(a, outer, woman, scarf, 0.075, 'head')), hair, beard: !woman && low > 12 };
  a.dispose(); b.dispose();
  return out;
}

/* ———— the plain form of those far off ———— */

/** what a vertex of the plain form belongs to; the hat and the skirt take their shape from the person */
const PART = { coat: 0, skirt: 1, arm: 2, hand: 3, leg: 4, boot: 5, skin: 6, hair: 7, crown: 8, peak: 9, beard: 10, shin: 11 } as const;
/** hats as the plain form tells them: bare, a cap, a tall fur hat, a scarf over the hair, a silk hat */
const HATS: Record<string, number> = { none: 0, wig: 0, cap: 1, peakcap: 1, bescozyrka: 1, skufia: 1, bicorne: 1, papakha: 2, furcap: 2, bonnet: 3, kerchief: 3, bigshawl: 3, hood: 3, lamb: 2, bowler: 1, tophat: 4 };
/** One person in some four hundred triangles: the same bones, the coat, the arms, the head with its hair and its hat; `poor`, in a hundred
 *  and fifty, for someone too far off to tell a hand. */
export function plainForm(poor = false): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], part: number[] = [], idx: number[] = [];
  /* rings [y, x, z, half breadth, half depth] about an axis; closed at an end where asked */
  const tube = (rows: readonly (readonly [number, number, number, number, number])[], seg: number, p: number, bone: number, ends = 3): void => {
    const base = pos.length / 3, down = rows[0]![0] > rows.at(-1)![0];
    rows.forEach(([y, x, z, a, b], j) => { for (let i = 0; i < seg; i++) {
      const u = (i / seg) * 2 * Math.PI + Math.PI / seg, c = Math.cos(u), s = Math.sin(u), up = rows[Math.min(j + 1, rows.length - 1)]!, lo = rows[Math.max(j - 1, 0)]!, dy = up[0] - lo[0] || 1, slope = -((up[3] + up[4]) - (lo[3] + lo[4])) / 2 / dy;
      pos.push(x + c * a, y, z + s * b); const q = new THREE.Vector3(c / Math.max(a, 0.004), slope / Math.max((a + b) / 2, 0.004), s / Math.max(b, 0.004)).normalize(); nor.push(q.x, q.y, q.z); part.push(p, bone);
      if (j) { const o = base + (j - 1) * seg, k = (i + 1) % seg, A = o + i, B = o + k, C = o + seg + i, D = o + seg + k; idx.push(...(down ? [A, B, C, B, D, C] : [A, C, B, B, C, D])); }
    } });
    const lid = (j: number, up: boolean): void => { const o = base + j * seg; for (let i = 1; i < seg - 1; i++) idx.push(...(up ? [o, o + i + 1, o + i] : [o, o + i, o + i + 1])); };
    if (ends & 1) lid(0, down); if (ends & 2) lid(rows.length - 1, !down);
  };
  if (poor) {
    for (const s of [-1, 1]) {
      const L = s < 0;
      tube([[0.9, s * 0.09, 0, 0.08, 0.085], [0.485, s * 0.085, 0.005, 0.06, 0.064]], 3, PART.leg, L ? 6 : 8, 0);
      tube([[0.5, s * 0.085, 0.005, 0.06, 0.064], [0, s * 0.08, -0.02, 0.05, 0.1]], 3, PART.shin, L ? 7 : 9, 0);
      tube([[1.4, s * 0.185, 0, 0.055, 0.06], [1.08, s * 0.22, 0.01, 0.048, 0.05]], 3, PART.arm, L ? 2 : 4, 0);
      tube([[1.1, s * 0.22, 0.01, 0.047, 0.05], [0.74, s * 0.225, -0.008, 0.03, 0.038]], 3, PART.arm, L ? 3 : 5, 0);
    }
    tube([[1.005, 0, 0, 0.149, 0.09], [0, 0, 0.005, 0.25, 0.19]], 6, PART.skirt, 10, 0);
    tube([[0.86, 0, 0.004, 0.15, 0.09], [1.27, 0, 0.002, 0.183, 0.104], [1.44, 0, 0.004, 0.085, 0.06]], 6, PART.coat, 0, 1);
    tube([[1.42, 0, 0, 0.045, 0.048], [1.52, 0, -0.012, 0.058, 0.075], [1.62, 0, 0, 0.074, 0.088], [1.695, 0, 0.004, 0.03, 0.04]], 4, PART.skin, 1, 2);
    tube([[1.54, 0, 0.045, 0.062, 0.057], [1.64, 0, 0.018, 0.08, 0.088], [1.708, 0, 0.01, 0.03, 0.038]], 5, PART.hair, 1, 2);
    tube([[0, 0, 0.006, 1, 1.06], [1, 0, 0.006, 1.06, 1.1]], 6, PART.crown, 1, 2);
  } else for (const s of [-1, 1]) {
    const L = s < 0;
    tube([[0.9, s * 0.09, 0, 0.08, 0.085], [0.485, s * 0.085, 0.005, 0.058, 0.062]], 5, PART.leg, L ? 6 : 8, 0);
    tube([[0.5, s * 0.085, 0.005, 0.06, 0.064], [0.07, s * 0.078, 0.01, 0.05, 0.06]], 5, PART.shin, L ? 7 : 9, 0);
    tube([[0.1, s * 0.078, -0.02, 0.045, 0.07], [0.0, s * 0.08, -0.045, 0.045, 0.125]], 6, PART.boot, L ? 11 : 12, 1);
    tube([[1.42, s * 0.17, 0, 0.045, 0.05], [1.35, s * 0.192, 0, 0.06, 0.064], [1.08, s * 0.22, 0.01, 0.048, 0.05]], 5, PART.arm, L ? 2 : 4, 1);
    tube([[1.1, s * 0.22, 0.01, 0.047, 0.05], [0.83, s * 0.23, -0.005, 0.04, 0.043]], 5, PART.arm, L ? 3 : 5, 0);
    tube([[0.84, s * 0.23, -0.005, 0.02, 0.03], [0.69, s * 0.222, -0.012, 0.014, 0.028]], 4, PART.hand, L ? 3 : 5, 2);
  }
  if (!poor) {
  tube([[1.005, 0, 0, 0.149, 0.09], [0.5, 0, 0.005, 0.2, 0.14], [0, 0, 0.005, 0.25, 0.19]], 8, PART.skirt, 10, 0);
  tube([[0.8, 0, 0.004, 0.13, 0.08], [0.94, 0, 0.004, 0.155, 0.095], [1.02, 0, 0, 0.144, 0.084], [1.27, 0, 0.002, 0.183, 0.104], [1.38, 0, 0.003, 0.18, 0.088], [1.445, 0, 0.004, 0.08, 0.058]], 8, PART.coat, 0, 1);
  tube([[1.4, 0, 0.004, 0.055, 0.052], [1.51, 0, 0.012, 0.048, 0.05]], 6, PART.skin, 1, 0);
  tube([[1.475, 0, -0.045, 0.03, 0.035], [1.51, 0, -0.015, 0.055, 0.07], [1.585, 0, 0, 0.073, 0.088], [1.65, 0, 0.004, 0.07, 0.085], [1.695, 0, 0.004, 0.03, 0.04]], 7, PART.skin, 1);
  tube([[1.535, 0, 0.045, 0.06, 0.055], [1.61, 0, 0.022, 0.081, 0.084], [1.665, 0, 0.012, 0.074, 0.088], [1.708, 0, 0.01, 0.028, 0.036]], 7, PART.hair, 1, 2);
  tube([[0, 0, 0.006, 1, 1.06], [0.6, 0, 0.006, 1.1, 1.14], [1, 0, 0.006, 1.02, 1.06]], 8, PART.crown, 1, 2);
  tube([[1.655, 0, -0.1, 0.07, 0.06], [1.645, 0, -0.105, 0.07, 0.062]], 6, PART.peak, 1);
  tube([[1.545, 0, -0.052, 0.05, 0.044], [1.505, 0, -0.045, 0.047, 0.046], [1.465, 0, -0.045, 0.02, 0.025]], 6, PART.beard, 1, 2);
  }
  const g = new THREE.BufferGeometry(), n = pos.length / 3;
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('aPart', new THREE.BufferAttribute(Uint8Array.from({ length: n * 2 }, (_, i) => part[i]!), 2)); g.setIndex(idx);
  return g;
}
/** the plain form dressed as its person: the skirt to its hem, the hat it wears, the colours */
const PLAIN = /* glsl */ `
attribute vec2 aPart; attribute vec4 aTone; attribute vec4 aWear;
vec3 thColour(float v) { vec3 c = vec3(floor(v / 65536.), floor(mod(v, 65536.) / 256.), mod(v, 256.)) / 255.; return c * c * ${f(PEAK)}; }
/* aWear: the hat, the skirt's hem (m), how far it opens (m), seated + 2 · a woman + 4 · a beard + 8 · boots + 16 · white stockings */
bool plainly(inout vec3 p, inout vec3 n, float me) {
  float k = aPart.x, hat = aWear.x, bits = aWear.w, sit = mod(bits, 2.), w = mod(floor(bits / 2.), 2.), beard = mod(floor(bits / 4.), 2.);
  if (k > .5 && k < 1.5) { if (aWear.y < .01) return false; float v = (1.005 - p.y) / 1.005; p.y = mix(1.005, aWear.y, v); p.xz *= mix(1., (.15 + aWear.z) / .25, v); }
  if (k > 7.5 && k < 8.5) {
    if (hat < .5) return false;
    float r = hat < 1.5 ? .106 : hat < 2.5 ? .115 : hat < 3.5 ? .1 : .098, y0 = hat < 2.5 ? 1.63 : hat < 3.5 ? 1.6 : 1.66, h = hat < 1.5 ? .075 : hat < 2.5 ? .16 : hat < 3.5 ? .118 : .17;
    float v = p.y; p.xz = p.xz * r * (hat > 2.5 && hat < 3.5 ? sqrt(max(.05, 1. - .8 * v * v)) : 1.); p.y = y0 + h * v;
  }
  if (k > 8.5 && k < 9.5 && (hat < .5 || hat > 1.5)) return false;
  if (k > 9.5 && k < 10.5 && beard < .5) return false;
  /* a scarf goes over the hair, down to the shoulders */
  if (k > 6.5 && k < 7.5 && hat > 2.5 && hat < 3.5) { p.xz = p.xz * 1.1; if (p.y < 1.56) p.y -= .06; }
  if (w > .5 && k < .5) p.x *= p.y > 1.2 ? .88 : .92;
  throng(p, n, aPart.y, w, sit, me);
  return true;
}
vec3 plainTone(vec3 coat, float me) {
  float k = aPart.x, hat = aWear.x;
  vec3 skin = vec3(.52, .31, .19) * (.88 + .24 * thOwn(me + 3.7));
  return k < 1.5 ? coat : k < 2.5 ? thColour(aTone.x) : k < 3.5 ? skin : k < 4.5 ? thColour(aTone.y) : k < 5.5 ? vec3(.017, .015, .013) : k < 6.5 ? skin : k < 7.5 ? (hat > 2.5 && hat < 3.5 ? thColour(aTone.z) : thColour(aTone.w)) : k < 8.5 ? thColour(aTone.z) : k < 9.5 ? vec3(.017, .015, .013) : k < 10.5 ? thColour(aTone.w) : aWear.w > 15.5 ? vec3(.62, .58, .5) : aWear.w > 7.5 ? vec3(.02, .017, .015) : thColour(aTone.y);
}`;
const SCARF = `vec3 thScarf(float i) { return ${SCARFS.slice(0, -1).map((h, i) => `i < ${i + 1}.5 ? ${vec(h)} : `).join('')}${vec(SCARFS.at(-1)!)}; }`;
const packTone = (c: THREE.Color): number => { const q = (x: number): number => Math.min(255, Math.round(Math.sqrt(Math.max(0, x) / PEAK) * 255)); return q(c.r) * 65536 + q(c.g) * 256 + q(c.b); };

/* ———— the shade under the feet ———— */

const SPOT_VS = /* glsl */ `
attribute float aLow; varying vec2 vAt; varying float vK; varying float vLow;
#include <common>
#include <logdepthbuf_pars_vertex>
void main() {
  vAt = position.xz * 1.5; vLow = aLow;
  vec4 v = modelViewMatrix * instanceMatrix * vec4(vAt.x, .02, vAt.y, 1.);
  vK = 1. - smoothstep(30., 55., -v.z);
  gl_Position = vK > 0. ? projectionMatrix * v : vec4(2., 2., 2., 1.);
  #include <logdepthbuf_vertex>
}`;
const SPOT_FS = /* glsl */ `
varying vec2 vAt; varying float vK; varying float vLow;
#include <logdepthbuf_pars_fragment>
float shoe(vec2 a) { vec2 q = (vAt - a) / vec2(.085, .17); return exp(-dot(q, q)); }
void main() {
  #include <logdepthbuf_fragment>
  float feet = (1. - vLow) * (1. - (1. - .62 * shoe(vec2(.08, -.045))) * (1. - .62 * shoe(vec2(-.08, -.045))));
  vec2 q = (vAt - vec2(0., vLow > .5 ? -.16 : 0.)) / vec2(.36, .34);
  float body = (vLow > .5 ? .42 : .32) * exp(-dot(q, q)), edge = 1. - smoothstep(.62, .75, length(vAt));
  gl_FragColor = vec4(.035, .032, .03, vK * edge * (1. - (1. - feet) * (1. - body)));
}`;

/* ———— together ———— */

export interface Throng {
  group: THREE.Group;
  draws: number;
  /** triangles of the frame seen from the eye's last place */
  triangles(): number;
  /** the scene's second, and where the eye is (in the scene) */
  update(t: number, eye?: { x: number; y: number; z: number }): void;
  dispose(): void;
}

export function buildThrong(data: Peopled): Throng | null {
  const { souls, makes } = throngOf(data);
  if (!souls.length) return null;
  const year = yearOf(data), people = makes.map((m) => made(m, year)), uT = { value: 0 }, count = souls.length;
  const group = new THREE.Group(); group.name = 'Толпа';

  /* everyone's matrix and coat, once */
  const at = new Float32Array(count * 16), coats = new Float32Array(count * 3), wears = new Float32Array(count * 4), tones = new Float32Array(count * 4), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);
  const shades = souls.map((s, i) => {
    const { figure, over } = makes[s.make]!, d = overDress({ ...DRESSES[figure.dress], ...over }, figure.wears, WOMEN.has(figure.dress)), [base, under, accent] = figure.palette!, outer = s.coat ?? base, own = people[s.make]!;
    M.compose(new THREE.Vector3(s.x, s.y, s.z), Q.setFromAxisAngle(UP, s.turn), new THREE.Vector3(s.tall, s.tall, s.tall)).toArray(at, i * 16);
    /* the same cloth from another bolt: lighter or darker, warmer or colder */
    const l = 0.8 + 0.44 * lot(s.x, s.z, 11), w = 0.1 * (lot(s.x, s.z, 12) - 0.5), shade = new THREE.Color(l * (1 + w), l, l * (1 - w)), tone = (k: string): THREE.Color => new THREE.Color(k === 'outer' ? outer : k === 'under' ? under : k === 'accent' ? accent : k === 'light' ? 0xe6e0d2 : k === 'skin' ? 0xc99b7c : 0x24211f);
    const coat = new THREE.Color(d.hem === 'none' ? under : outer), kind = HATS[d.hat] ?? 0, hatTone = d.hat === 'papakha' ? new THREE.Color(0x3a3028) : new THREE.Color(kind === 3 ? (s.scarf ? SCARFS[s.scarf - 1]! : accent) : d.hat === 'peakcap' ? outer : d.hat === 'cap' ? 0x35302c : 0x24211f);
    if (d.hem !== 'none') coat.multiply(shade);
    coat.toArray(coats, i * 3);
    tones.set([packTone(d.sleeve === 'outer' ? tone('outer').multiply(shade) : tone(d.sleeve)), packTone(tone(d.thigh)), packTone(d.hat === 'peakcap' ? hatTone.multiply(shade) : hatTone), packTone(own.hair)], i * 4);
    wears.set([kind, { hip: 0.78, knee: 0.5, calf: 0.34, ankle: 0.07, none: 0 }[d.hem], d.flare + (d.hem === 'ankle' ? 0.06 : 0.03), (s.sit ? 1 : 0) + (WOMEN.has(figure.dress) ? 2 : 0) + (own.beard ? 4 : 0) + (d.shin === 'dark' ? 8 : d.shin === 'light' ? 16 : 0)], i * 4);
    /* the tailor's grey is dyed */
    if (s.coat !== undefined) { const g = new THREE.Color(base), c = new THREE.Color(outer); shade.setRGB((shade.r * c.r) / g.r, (shade.g * c.g) / g.g, (shade.b * c.b) / g.b); }
    return shade;
  });

  /* near: the persons themselves, in one batch */
  const slots = Math.min(count, FULL + HALF), sum = (g: (p: (typeof people)[number]) => number): number => people.reduce((a, p) => a + g(p), 0);
  const cloth = new THREE.MeshStandardMaterial({ roughness: 0.86, metalness: 0, side: THREE.DoubleSide, envMapIntensity: 0.3 });
  const POSED = (body: string): ((s: THREE.WebGLProgramParametersWithUniforms) => void) => (shader) => {
    shader.uniforms.uT = uT;
    shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>\n${POSE}\n${body}`);
  };
  cloth.onBeforeCompile = (shader) => {
    POSED(`attribute vec4 aTint, aKind; varying vec3 vRest; varying vec4 vCloth; varying float vCamNear;
${SCARF}`)(shader);
    shader.vertexShader = shader.vertexShader
      .replace('#include <color_vertex>', 'vColor = vec4(1.);')
      .replace('#include <beginnormal_vertex>', /* glsl */ `
        vec3 objectNormal = normal, thAt = position;
        vec4 thBolt = getBatchingColor(getIndirectIndex(gl_DrawID));
        float thI = thMe(batchingMatrix[3].xyz);
        vec3 thC = aTint.rgb * aTint.rgb * ${f(PEAK)};
        bool thCoat = mod(aKind.w, 2.) > .5;
        /* a coat of its own shade, a skin fairer or ruddier than the next */
        vColor = vec4(thC * (thCoat ? thBolt.rgb : aKind.y < .5 ? vec3(.88, .86, .85) + vec3(.24, .22, .22) * thOwn(thI + 3.7) : aKind.w > 3.5 ? thScarf(floor(thBolt.w / 2.)) : vec3(1.)), 1.);
        vRest = position; vCloth = vec4(aKind.y, aKind.z, thI, 1.); vCamNear = distance(cameraPosition.xz, batchingMatrix[3].xz);
        throng(thAt, objectNormal, aKind.x, step(1.5, mod(aKind.w, 4.)), mod(thBolt.w, 2.), thI);`)
      .replace('#include <begin_vertex>', 'vec3 transformed = thAt;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\n' + clothPars(true) + '\nvarying float vCamNear;')
      /* one the eye passes through thins out, as the living do (people.ts, board A-22) */
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        if (vCamNear < ${f(CAM_CLEAR)} && fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) > smoothstep(${f(CAM_CLEAR * 0.4)}, ${f(CAM_CLEAR)}, vCamNear)) discard;`)
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + clothColor(true, NEAR))
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + CLOTH_ROUGH)
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n' + CLOTH_METAL)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + clothNormal(true))
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + CLOTH_EDGE);
  };
  cloth.customProgramCacheKey = () => 'room-throng';
  const near = new THREE.BatchedMesh(slots, sum((p) => p.full.getAttribute('position').count + p.half.getAttribute('position').count), sum((p) => p.full.index!.count + p.half.index!.count), cloth);
  const ids = people.map((p) => ({ full: near.addGeometry(p.full), half: near.addGeometry(p.half), many: [p.full.index!.count / 3, p.half.index!.count / 3] as const }));
  people.forEach((p) => { p.full.dispose(); p.half.dispose(); });
  for (let i = 0; i < slots; i++) { near.addInstance(ids[0]!.full); near.setVisibleAt(i, false); near.setColorAt(i, new THREE.Vector4(1, 1, 1, 0)); }
  near.name = 'Толпа вблизи'; near.sortObjects = false; near.frustumCulled = false; near.receiveShadow = true; near.userData.soft = true;

  /* far: the plain form, and the plainer one; in the sun's map everyone stands in the last, those near the eye too — a little slimmer, so
     that no one is in his own shade */
  const wool = new THREE.MeshStandardMaterial({ roughness: 0.92, metalness: 0, envMapIntensity: 0.3 }), depth = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide });
  wool.onBeforeCompile = (shader) => {
    POSED(PLAIN)(shader);
    shader.vertexShader = shader.vertexShader
      .replace('#include <color_vertex>', 'float thI = thMe(instanceMatrix[3].xyz); vColor = vec4(plainTone(instanceColor.rgb, thI), 1.);')
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normal, thAt = position; if (!plainly(thAt, objectNormal, thI)) thAt = vec3(0.);')
      .replace('#include <begin_vertex>', 'vec3 transformed = thAt;');
  };
  wool.customProgramCacheKey = () => 'room-throng-far';
  depth.onBeforeCompile = (shader) => {
    POSED(PLAIN)(shader);
    shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', 'vec3 thN = normal, transformed = position; if (!plainly(transformed, thN, thMe(instanceMatrix[3].xyz))) transformed = vec3(0.); else transformed -= .02 * thN;');
  };
  depth.customProgramCacheKey = () => 'room-throng-shade';
  const all = new THREE.Sphere().setFromPoints(souls.map((s) => new THREE.Vector3(s.x, s.y + 0.9, s.z))); all.radius += 1.5;
  const crowd = (poor: boolean) => {
    const form = plainForm(poor), mesh = new THREE.InstancedMesh(form, wool, count), many = form.index!.count / 3;
    const tone = new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4), wear = new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4), coat = mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(count * 3), 3);
    form.setAttribute('aTone', tone); form.setAttribute('aWear', wear);
    mesh.name = poor ? 'Толпа вдали' : 'Толпа поодаль'; mesh.receiveShadow = true; mesh.userData.soft = true; mesh.boundingSphere = all;
    return { mesh, form, many,
      /** those of `list` are drawn; `rest` come after them in the buffers, for the sun's map */
      fill(list: readonly number[], rest: readonly number[] = []): void {
        [...list, ...rest].forEach((i, j) => {
          mesh.instanceMatrix.array.set(at.subarray(i * 16, i * 16 + 16), j * 16); coat.array.set(coats.subarray(i * 3, i * 3 + 3), j * 3);
          tone.array.set(tones.subarray(i * 4, i * 4 + 4), j * 4); wear.array.set(wears.subarray(i * 4, i * 4 + 4), j * 4);
        });
        mesh.count = list.length; mesh.instanceMatrix.needsUpdate = coat.needsUpdate = tone.needsUpdate = wear.needsUpdate = true;
      },
      dispose(): void { mesh.dispose(); form.dispose(); } };
  };
  const mid = crowd(false), far = crowd(true);
  let distant = count;
  far.mesh.castShadow = true; far.mesh.customDepthMaterial = depth;
  far.mesh.onBeforeShadow = () => { far.mesh.count = count; }; far.mesh.onAfterShadow = () => { far.mesh.count = distant; };

  const spotGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); spotGeo.setAttribute('aLow', new THREE.InstancedBufferAttribute(Float32Array.from(souls, (s) => +s.sit), 1));
  const spots = new THREE.InstancedMesh(spotGeo, new THREE.ShaderMaterial({ vertexShader: SPOT_VS, fragmentShader: SPOT_FS, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), count);
  spots.instanceMatrix.array.set(at); spots.boundingSphere = all; spots.name = 'Тени под ногами толпы'; spots.renderOrder = -3; spots.userData.soft = true;
  group.add(near, mid.mesh, far.mesh, spots);

  /* who is drawn how: by the square the eye is in, and by nothing else */
  let square = '', shown = 0, most = slots;
  const place = (eye: { x: number; y: number; z: number } | undefined): void => {
    const e = eye ? [eye.x, eye.y, eye.z].map((v) => (Math.floor(v / SQUARE) + 0.5) * SQUARE) as [number, number, number] : null, key = e ? `${e.join()}/${most}` : 'none';
    if (key === square) return;
    square = key;
    const close: { i: number; d: number }[] = [];
    if (e) souls.forEach((s, i) => { const d = Math.hypot(s.x - e[0], s.y + 1.2 - e[1], s.z - e[2]); if (d < DIM) close.push({ i, d }); });
    close.sort((a, b) => a.d - b.d || a.i - b.i);
    const picked = close.slice(0, most).filter((c) => c.d < MID), taken = new Uint8Array(count), v = new THREE.Vector4();
    shown = 0;
    for (let k = 0; k < slots; k++) {
      const p = picked[k];
      near.setVisibleAt(k, !!p);
      if (!p) continue;
      const s = souls[p.i]!, id = ids[s.make]!, full = k < FULL && p.d < NEAR, c = shades[p.i]!;
      taken[p.i] = 1; shown += id.many[full ? 0 : 1];
      near.setGeometryIdAt(k, full ? id.full : id.half); near.setMatrixAt(k, M.fromArray(at, p.i * 16)); near.setColorAt(k, v.set(c.r, c.g, c.b, +s.sit + 2 * (s.scarf ?? 0)));
    }
    /* the rest in the plain forms */
    const some = close.slice(picked.length, picked.length + PLAINLY).map((c) => c.i), others: number[] = [];
    for (const i of some) taken[i] = 2;
    for (let i = 0; i < count; i++) if (!taken[i]) others.push(i);
    mid.fill(some); far.fill(others, [...some, ...picked.map((p) => p.i)]); distant = others.length;
    shown += some.length * mid.many + others.length * far.many;
  };
  place(undefined);
  /* a browser without multi-draw gives every person of the batch a draw of its own: fewer of them then */
  near.onAfterRender = (renderer) => { if (most === slots && !renderer.extensions.has('WEBGL_multi_draw')) most = Math.min(slots, 40); };
  return {
    group, draws: 4,
    triangles: () => shown + 2 * count,
    update(t, eye) { uT.value = t; place(eye); },
    dispose() {
      group.removeFromParent();
      near.dispose(); mid.dispose(); far.dispose(); spots.dispose(); spotGeo.dispose(); cloth.dispose(); wool.dispose(); depth.dispose(); (spots.material as THREE.Material).dispose();
    },
  };
}
