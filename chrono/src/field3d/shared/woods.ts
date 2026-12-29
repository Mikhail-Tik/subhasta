/* field3d/shared/woods.ts — BOARD L-100: soldiers among trees. A battalion that crossed a wood, or stood in one, had a tree on every forty
   square metres of its ground, and its men went through the trunks. So here: whoever comes up to a trunk goes round it on the side he is
   already on, his neighbours close up to give him room, and a few steps farther the files are straight again. The unit's place, its front and
   its minutes are not moved. That men go round trees needs no source; how far their neighbours close up is ours.
   The trunks round the eye lie in a small sheet: the ground is cut into squares of four metres, each with the trunks that can touch a man in
   it. The figures' shader and the page (crowd.ts manAt()) read the same sheet and reckon by the same rule, a function of a man's place, of the
   way he faces and of the eye: farther than FAR from the eye, where a trunk is a line a few dots wide, nobody goes round anything. */
import * as THREE from 'three';
import { ownOf } from './stand';

/** the list of trees as field3d/trees.ts gives it: x, z, height, kind + its own number, four numbers a tree */
export interface TreeList { readonly list: Float32Array; readonly count: number; readonly listed: number; update(eye: THREE.Vector3): void }

/** a square's side, m; squares along the sheet's side; trunks a square holds; the eye's own square, m */
export const CELL = 4, SIDE = 72, DEEP = 6, HOP = 48;
/** within the first nobody touches a trunk; past the second the trees are not looked at, m from the eye */
export const NEAR = 90, FAR = 112;
/* a man's half-breadth with his arm, a horse's with the rider's knee, m; over how many trunk-and-man widths the neighbours close up; how far
   before and behind the trunk he leaves his file, m; how near to the very middle of the trunk the two sides meet, m */
const MAN = 0.34, HORSE = 0.56, SPREAD = 4, LEAD = 2.4, SPLIT = 0.03;

/** a trunk's half-breadth at a man's height for a metre of the tree's height, by the shapes of field3d/neartrees.ts (spruce, pine, birch, lime,
 *  oak, bush, apple, willow; a birch and a willow lean); a bush has none: a man pushes through it. Kept true by tests/woods.test.ts. */
export const GIRTH: readonly number[] = [0.0145, 0.0175, 0.0195, 0.0225, 0.0285, 0, 0.034, 0.05];
/** the half-breadth of a listed tree's trunk, m (its own breadth as field3d/neartrees.ts draws it); 0 — a bush.
 *  A young spruce under the canopy (listed with its height below nought) is boughs to the ground: one goes round the whole of it. */
export function trunkOf(height: number, kind: number): number {
  const k = Math.floor(kind), tall = Math.abs(height), shape = k === 4 && tall < 9 ? 6 : k === 5 && tall > 5.3 ? 7 : k;
  return height < 0 && k === 0 ? Math.min(0.5, 0.1 * tall) : (GIRTH[shape] ?? 0) * tall * ownOf(kind).stout;
}
const step = (a: number, b: number, v: number): number => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** how far one trunk of half-breadth `r` moves a man aside: `e` — how far to its right he has his place, `a` — how far before or behind it;
 *  `own` — how far to its right his steady place is: one who shifts from foot to foot before a tree does not change sides */
export function asideOf(r: number, horse: boolean, e: number, a: number, own = e): number {
  const w = r + (horse ? HORSE : MAN), u = 1 - Math.abs(e) / (SPREAD * (r + MAN));
  return u <= 0 ? 0 : w * Math.min(1, Math.max(-1, own / SPLIT)) * u * (1 - step(0.7 * w, r + LEAD, Math.abs(a)));
}

export class Woods {
  readonly data = new Float32Array(SIDE * DEEP * SIDE * 4);
  readonly texture = new THREE.DataTexture(this.data, SIDE * DEEP, SIDE, THREE.RGBAFormat, THREE.FloatType);
  /** the sheet's corner on the ground; how much of the rule holds (none from the air); 1 — there is a tree in it */
  readonly at = new THREE.Vector4(0, 0, 0, 0);
  readonly eye = new THREE.Vector2();
  private readonly far = new Float32Array(SIDE * SIDE * DEEP);
  private x = NaN; private z = NaN; private listed = -1;
  /** trunks that found no room in a square, at the last filling (for the test) */
  spilt = 0;
  constructor(private readonly trees: TreeList) { this.texture.minFilter = this.texture.magFilter = THREE.NearestFilter; }

  /** The frame: the trunks round the eye, `above` metres over the ground. The sheet belongs to the eye's square, so the same place of the eye has the same one. */
  update(eye: THREE.Vector3, above: number): void {
    this.at.z = 1 - step(NEAR * 0.7, FAR, above);
    this.eye.set(eye.x, eye.z);
    if (this.at.z <= 0) return;
    this.trees.update(eye);
    const x = Math.round(eye.x / HOP) * HOP, z = Math.round(eye.z / HOP) * HOP;
    if (x === this.x && z === this.z && this.listed === this.trees.listed) return;
    this.x = x; this.z = z; this.listed = this.trees.listed;
    this.fill(x - (SIDE * CELL) / 2, z - (SIDE * CELL) / 2);
  }

  private fill(x0: number, z0: number): void {
    const d = this.data.fill(0), far = this.far.fill(Infinity), L = this.trees.list, size = SIDE * CELL;
    let some = 0; this.spilt = 0;
    for (let i = 0; i < this.trees.count * 4; i += 4) {
      const x = L[i]! - x0, z = L[i + 1]! - z0;
      if (x < -8 || z < -8 || x > size + 8 || z > size + 8) continue;
      const r = trunkOf(L[i + 2]!, L[i + 3]!);
      if (r <= 0) continue;
      const reach = Math.hypot(SPREAD * (r + MAN), r + LEAD);
      for (let c = Math.max(0, Math.floor((x - reach) / CELL)); c <= Math.min(SIDE - 1, Math.floor((x + reach) / CELL)); c++)
        for (let k = Math.max(0, Math.floor((z - reach) / CELL)); k <= Math.min(SIDE - 1, Math.floor((z + reach) / CELL)); k++) {
          /* by the square's own middle; the trunk's reach must touch the square */
          const mx = x - (c + 0.5) * CELL, mz = z - (k + 0.5) * CELL, q = Math.hypot(Math.max(0, Math.abs(mx) - CELL / 2), Math.max(0, Math.abs(mz) - CELL / 2));
          if (q >= reach) continue;
          /* the nearest first; the farthest falls out when there are too many */
          const o = (k * SIDE + c) * DEEP; let v = mx, w = mz, g = r, f = q - reach;
          for (let j = 0; j < DEEP; j++) {
            if (!(f < far[o + j]!)) continue;
            const p = (o + j) * 4, was = far[o + j]!, a = d[p]!, b = d[p + 1]!, h = d[p + 2]!;
            d[p] = v; d[p + 1] = w; d[p + 2] = g; far[o + j] = f; v = a; w = b; g = h; f = was;
            if (f === Infinity) break;
          }
          if (f !== Infinity) this.spilt++;
          some = 1;
        }
    }
    this.at.set(x0, z0, this.at.z, some);
    this.texture.needsUpdate = true;
  }

  /** Where a man whose place is (x, z) stands, facing or walking along `yaw`: written into `out`. One who `lies` along it does not move with the eye;
   *  `sway` — how far off his steady place he is at this second, m. */
  round(x: number, z: number, yaw: number, horse: boolean, out: { [k: number]: number }, lies = false, swayX = 0, swayZ = 0): void {
    out[0] = x; out[1] = z;
    const how = lies ? this.at.w : this.at.z * this.at.w * (1 - step(NEAR, FAR, Math.hypot(x - this.eye.x, z - this.eye.y)));
    if (how <= 0) return;
    const c = Math.floor((x - this.at.x) / CELL), k = Math.floor((z - this.at.y) / CELL);
    if (c < 0 || k < 0 || c >= SIDE || k >= SIDE) return;
    const px = x - this.at.x - (c + 0.5) * CELL, pz = z - this.at.y - (k + 0.5) * CELL, C = Math.cos(yaw), S = Math.sin(yaw);
    let by = 0;
    for (let j = 0, p = (k * SIDE + c) * DEEP * 4; j < DEEP && this.data[p + 2]! > 0; j++, p += 4) {
      const vx = px - this.data[p]!, vz = pz - this.data[p + 1]!;
      const e = vx * C + vz * S;
      by += asideOf(this.data[p + 2]!, horse, e, vx * S - vz * C, e - swayX * C - swayZ * S);
    }
    out[0] = x + C * by * how; out[1] = z + S * by * how;
  }
  dispose(): void { this.texture.dispose(); }
}

const f = (v: number): string => (Number.isInteger(v) ? v.toFixed(1) : String(v));
/** the same rule for the figures' shader */
export const WOODS_GLSL = /* glsl */ `
uniform highp sampler2D uWoods; uniform vec4 uWoodsAt; uniform vec2 uWoodsEye;
vec2 roundTrunks(vec2 p, vec2 sway, float yaw, bool horse) {
  float how = uWoodsAt.z * uWoodsAt.w;
  if (how <= 0.0) return p;
  how *= 1.0 - smoothstep(${f(NEAR)}, ${f(FAR)}, distance(p, uWoodsEye));
  vec2 q = (p - uWoodsAt.xy) / ${f(CELL)}, c = floor(q);
  if (how <= 0.0 || c.x < 0.0 || c.y < 0.0 || c.x > ${f(SIDE - 1)} || c.y > ${f(SIDE - 1)}) return p;
  q = (q - c - 0.5) * ${f(CELL)};
  vec2 side = vec2(cos(yaw), sin(yaw)); float by = 0.0, own = dot(sway, side);
  for (int j = 0; j < ${DEEP}; j++) {
    vec4 t = texelFetch(uWoods, ivec2(int(c.x) * ${DEEP} + j, int(c.y)), 0);
    if (t.z <= 0.0) break;
    vec2 v = q - t.xy; float e = dot(v, side), a = abs(v.x * side.y - v.y * side.x);
    float w = t.z + (horse ? ${f(HORSE)} : ${f(MAN)}), u = 1.0 - abs(e) / (${f(SPREAD)} * (t.z + ${f(MAN)}));
    if (u > 0.0) by += w * clamp((e - own) / ${f(SPLIT)}, -1.0, 1.0) * u * (1.0 - smoothstep(0.7 * w, t.z + ${f(LEAD)}, a));
  }
  return p + side * by * how;
}
`;
