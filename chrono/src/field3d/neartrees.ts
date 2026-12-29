/* field3d/neartrees.ts — the trees a man on foot stands among (L-60): the same trees as field3d/trees.ts lists, at the same places, of the
   same height and kind, but with a trunk, limbs and leaves in the round (field3d/room/treekit.ts, the trees of the 1:1 scenes). Within
   `near` metres of the eye the tree in the round stands; in the last third of the way each tree has its own place to give way to the flat
   one, dot by dot within a few steps, so nothing jumps. One draw a kind, eight at most, only the kinds that stand there. What the wind does is a function of the battle's time,
   which trees are drawn — of the eye: a frame jumped to is the frame walked to.

   The shapes are read when the ground opens and built in the page's rests; until then, and where they fail, the flat trees stand alone.
   All of it «реконструкция»: no forest survey of 1812 is used. */
import * as THREE from 'three';
import type { Tree } from '../types/sandbox';
import type { Season } from '../core/season';
import { Deadwood } from './deadwood';
import { DAPPLE_GLSL } from './materials';
import { STAND_GLSL } from './shared/stand';
import { GRAIN_GLSL, GROUND_GLSL, LIGHT_GLSL, NEAR_GLSL, type Trees } from './trees';

/** the shapes that stand for the kinds of the list (trees.ts: 0 spruce, 1 pine, 2 birch, 3 aspen, 4 oak, 5 bush); an orchard's low «oak» is
 *  an apple tree, a tall bush by a yard or a brook a willow; an aspen has the lime's limbs, narrowed, in its own bark */
export const SHAPES: readonly Tree[] = ['spruce', 'pine', 'birch', 'lime', 'oak', 'shrub', 'apple', 'willow'];
export const shapeOf = (kind: number, height: number): number => (kind === 4 && height < 9 ? 6 : kind === 5 && height > 5.3 ? 7 : kind);

/** the leaves of the flat trees (trees.ts TREE_FS), so that a tree keeps its colour as one walks up to it; what they turn to in autumn */
const LEAVES: readonly (readonly [readonly number[], readonly number[]])[] = [
  [[0.13, 0.21, 0.14], [0.13, 0.21, 0.14]], [[0.19, 0.26, 0.15], [0.19, 0.26, 0.15]], [[0.32, 0.41, 0.18], [0.62, 0.55, 0.20]], [[0.29, 0.37, 0.17], [0.62, 0.53, 0.20]],
  [[0.22, 0.30, 0.14], [0.45, 0.33, 0.15]], [[0.26, 0.33, 0.17], [0.44, 0.36, 0.17]], [[0.25, 0.33, 0.15], [0.45, 0.40, 0.17]], [[0.30, 0.37, 0.20], [0.52, 0.49, 0.22]],
];

const NEAR_VS = /* glsl */ `
${GROUND_GLSL}
uniform vec3 uEye; uniform float uTime; uniform vec2 uFoliage;
${NEAR_GLSL}
${STAND_GLSL}
attribute vec4 aTree;
attribute vec3 tint; attribute vec3 turned; attribute vec3 bend; attribute vec2 card;
varying vec3 vW; varying vec3 vN; varying vec3 vC; varying vec2 vCard; varying vec4 vHow;   /* x in leaf 1, a twig .5, bark 0; y how much of it stands; z height above its foot (m); w the height the lowest boughs begin at */
varying vec3 vOwn; varying float vNeedle;
float h1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  float kind = floor(aTree.w), s = fract(aTree.w), H = abs(aTree.z);
  vec2 at = aTree.xy;
  float keep = nearShare(at, s, uEye);
  if (keep <= 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  /* L-106: its own trunk and crown out of its kind's one shape, and then its lean */
  vec3 p = ownShape(position, kind, s, girthOf(kind, H), H), q = ownTurn(normal, s, position.y);
  p.xz += trunkOff(kind, s, clamp(p.y, 0.0, 1.0));
  /* the wind along x, as the grass has it: a lean with the gust, a swing across it, the leaves' own flutter */
  float tl = uTime - at.x * 0.08, ph = s * 6.2832;
  float gust = 0.75 + 0.15 * sin(tl * 0.21) + 0.1 * sin(tl * 0.53 + 1.3);
  p.x += bend.x * gust * (0.55 + 0.45 * sin(tl * 1.3 + ph) + 0.15 * sin(tl * 2.9 + ph * 1.7));
  p.z += bend.x * 0.25 * sin(tl * 1.1 + ph * 2.3);
  p += normal * bend.y * (0.6 + 0.4 * gust) * sin(uTime * 5.1 + dot(position, vec3(47.0, 29.0, 37.0)) + ph);
  vec3 w = vec3(at.x, ground(at) - 0.12 - (kind > 4.5 ? 0.07 * H : 0.0), at.y) + p * H;
  vW = w; vN = q; vCard = card; vOwn = position * H; vNeedle = kind < 1.5 ? 1.0 : kind < 2.5 ? 0.25 : 0.0;   /* a birch between: its bark is of another kind */
  /* some birches and aspens have turned (the flat trees' own rule); everything turns by the end of the autumn */
  float now = kind > 1.5 ? (kind < 3.5 ? step(1.0 - max(0.06, 1.1 * uFoliage.x), h1(vec2(s, 3.0))) : smoothstep(0.35, 1.0, uFoliage.x)) : 0.0;
  vC = mix(tint, turned, now) * (0.9 + 0.2 * fract(s * 29.3));
  /* bark: one trunk browner, the next greyer with lichen, darker or lighter */
  if (bend.z < 0.25) vC = mix(vC, vec3(dot(vC, vec3(0.36, 0.42, 0.22))) * vec3(0.99, 1.02, 0.97), 0.75 * fract(s * 83.1)) * (0.8 + 0.42 * fract(s * 19.7));
  /* in the depth of a wood a spruce has lost its lowest boughs: each at its own height */
  vHow = vec4(bend.z, keep, p.y * H, kind < 0.5 && aTree.z > 0.0 ? spruceFoot(s) * H : 0.0);
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;

const NEAR_FS = /* glsl */ `
uniform vec4 uHRect;
${LIGHT_GLSL}
${GRAIN_GLSL}
uniform sampler2D uLeaves; uniform vec3 uSheet;   /* the painted leaves: the sheet's size in dots, where its twigs begin */
varying vec2 vCard; varying vec3 vW; varying vec3 vN; varying vec3 vC; varying vec4 vHow; varying vec3 vOwn; varying float vNeedle;
float h1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
${DAPPLE_GLSL}
/* the cut of field3d/room/leaves.ts (LEAF_CUT_GLSL): what is not leaf is thrown away, the leaf's own tone comes back; bark is whole */
float leafCut(float edge) {
  vec2 px = vCard * uSheet.xy; float l = max(0.0, 0.5 * log2(max(dot(dFdx(px), dFdx(px)), dot(dFdy(px), dFdy(px)))));
  if (vCard.x < 0.0) return 1.0;
  vec4 leaf = texture2D(uLeaves, vCard);
  if (leaf.a * (1.0 + (vCard.x > uSheet.z ? 0.42 * min(l, 2.0) : 0.28 * l)) < 0.5 + edge) discard;
  return leaf.r / max(leaf.a, 0.3) * 1.4;
}
void main() {
  float dot_ = grain(gl_FragCoord.xy);
  vec3 ray = vW - uEye; float d = length(ray); ray /= max(d, 1e-3);
  bool leafy = vHow.x > 0.8;
  float tone = 1.0;
  if (vHow.x > 0.1) {
    /* a card seen from its side is cut away, or it would show as a line */
    float side = abs(dot(normalize(cross(dFdx(vW), dFdy(vW))), ray));
    tone = leafCut(1.2 * (1.0 - smoothstep(0.08, 0.34, side)));
    if (vHow.z < vHow.w * (0.8 + 0.5 * n2(vOwn.xz * 1.3 + vHow.w))) discard;
  }
  if (dot_ > vHow.y) discard;
  float fresh = 0.0;
  if (leafy && vCard.x < 0.0) { if (d < 24.0 && n2(vOwn.xy * 9.0 + vOwn.zz * 7.0) < 0.72 * (1.0 - smoothstep(9.0, 24.0, d))) discard; }   /* the dark middle of a bush opens as one comes up to it */
  else if (leafy) {
    /* close by, the painted sprays break up into what they are made of: needles a centimetre or two apart, small leaves */
    float fine = 1.0 - smoothstep(6.0, 22.0, d);
    if (fine > 0.0) {
      /* counted in the dots of the painted sheet, about two centimetres each, so nothing stretches along a card */
      vec2 u = vCard * uSheet.xy; u = vNeedle > 0.5 ? vec2(u.x * 0.95 + u.y * 0.4, u.y * 0.3 - u.x * 0.12) : u * 0.27;
      float bit = n2(u) * 0.5 + n2(u * 2.3 + 7.0) * 0.3 + n2(u * 5.1 + 3.0) * 0.2;
      /* a bough close before the eyes thins out: one has pushed it aside */
      float arm = vNeedle > 0.5 ? 5.0 : 2.6;
      if (bit < mix(1.0, (vNeedle > 0.5 ? 0.42 : 0.36) * fine, smoothstep(arm * 0.25, arm, d))) discard;
      tone *= mix(1.0, 0.62 + 0.8 * bit, fine);
      fresh = fine * smoothstep(0.55, 0.8, bit);
    }
  }
  vec3 n = normalize(vN);
  vec3 base = vC * tone;
  if (leafy) { base *= 0.72 + 0.56 * n2(vOwn.xy * 2.3 + vOwn.zz * 1.7); base = mix(base, base * vec3(1.45, 1.4, 1.15) + 0.012, fresh * 0.6); }
  else if (vNeedle > 0.1 && vNeedle < 0.4 && vC.g > 0.3) {
    /* a birch: white bark that peels round the trunk, with short dark dashes across it */
    float th = atan(vOwn.z, vOwn.x), sheet = n2(vec2(th * 1.6 + 4.0, vOwn.y * 3.1)) * 0.6 + n2(vec2(th * 3.0, vOwn.y * 19.0)) * 0.4;
    float dash = smoothstep(0.7, 0.8, n2(vec2(th * 3.4 + 9.0, vOwn.y * 26.0))) * smoothstep(0.35, 0.6, n2(vec2(th * 1.3, vOwn.y * 1.7 + 3.0)));
    base *= (0.86 + 0.26 * sheet) * (1.0 - 0.62 * dash * (1.0 - smoothstep(14.0, 40.0, d)));
  }
  else {
    /* bark: furrows up the trunk, moss at its foot on the shaded side */
    float r = n2(vec2(atan(vOwn.z, vOwn.x) * 9.0, vOwn.y * 2.2)) * 0.6 + n2(vec2(atan(vOwn.z, vOwn.x) * 23.0, vOwn.y * 5.0)) * 0.4;
    base *= 0.72 + 0.5 * r;
    base = mix(base, vec3(0.24, 0.29, 0.14), 0.55 * (1.0 - smoothstep(0.2, 1.6, vHow.z)) * smoothstep(0.35, 0.65, r) * step(0.05, vHow.z));
  }
#ifdef WINTER_SQUARE
  base = mix(base, vec3(0.8, 0.86, 0.93), (leafy ? 0.85 : 0.55) * smoothstep(0.25, 0.75, n.y + 0.3 * tone - 0.2));
#endif
  float lit = sunlit(vW.xz) * sunShadow(vW + uSun * 1.6);
  /* under the crowns: the spots of sun that lie on the floor climb the trunks */
  lit = max(lit, 0.6 * dapple(vW.xz, max(0.0, 13.0 - vHow.z)) * (1.0 - smoothstep(6.0, 12.0, vHow.z)) * smoothstep(0.0, 0.2, uSun.y));
  float sun = max(dot(n, uSun), 0.0), back = max(dot(-n, uSun), 0.0);
  float glow = leafy ? 0.3 * back + 0.8 * pow(max(dot(ray, uSun), 0.0), 4.0) : 0.0;   /* light through the leaf */
  vec3 amb = mix(uGround, uSky, n.y * 0.5 + 0.5) * (1.0 + 0.4 * (1.0 - smoothstep(20.0, 90.0, d)));
  vec3 col = base * (amb * (leafy ? 0.95 : 0.8) + uSunColour * (sun * 0.89 + glow) * lit);
  gl_FragColor = vec4(inAir(col, vW, d), 1.0);
}`;

/** L-106: the long sides of a trunk cut across, so that it can bend and spread at the foot: every one at the same heights, so no seam opens */
const RINGS = [0.3, 0.8, 1.7, 3, 4.8, 7, 9.5, 12.5, 16, 19];
type Corner = number[];
function ringed(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const names = ['position', 'normal', 'color', 'leaf', 'sway', 'card'] as const, from = names.map((n) => g.getAttribute(n)), out: number[][] = names.map(() => []);
  const corner = (i: number): Corner => from.flatMap((a) => Array.from({ length: a.itemSize }, (_, c) => a.getComponent(i, c)));
  const put = (v: Corner): void => { let o = 0; from.forEach((a, n) => { for (let c = 0; c < a.itemSize; c++) out[n]!.push(v[o++]!); }); };
  const leaf = g.getAttribute('leaf'), n = g.getAttribute('position').count;
  for (let i = 0; i < n; i += 3) {
    let whole: Corner[][] = [[corner(i), corner(i + 1), corner(i + 2)]];
    const ys = whole[0]!.map((v) => v[1]!), lo = Math.min(...ys), hi = Math.max(...ys);
    if (leaf.getX(i) === 0 && hi - lo > 3) for (const y of RINGS) {
      if (y <= lo + 0.05 || y >= hi - 0.05) continue;
      const next: Corner[][] = [];
      for (const poly of whole) {
        const under: Corner[] = [], over: Corner[] = [];
        poly.forEach((a, k) => {
          const b = poly[(k + 1) % poly.length]!;
          (a[1]! < y ? under : over).push(a);
          if ((a[1]! < y) !== (b[1]! < y)) { const u = (y - a[1]!) / (b[1]! - a[1]!), m = a.map((v, c) => v + (b[c]! - v) * u); m[1] = y; under.push(m); over.push(m); }
        });
        if (under.length > 2) next.push(under); if (over.length > 2) next.push(over);
      }
      whole = next;
    }
    for (const poly of whole) for (let k = 1; k + 1 < poly.length; k++) { put(poly[0]!); put(poly[k]!); put(poly[k + 1]!); }
  }
  const made = new THREE.BufferGeometry();
  names.forEach((name, k) => made.setAttribute(name, new THREE.Float32BufferAttribute(out[k]!, from[k]!.itemSize)));
  return made;
}

/** the shape made a unit tall, in the field's own colours: what the shader needs a vertex, the rest let go */
export function unitShape(kit: THREE.BufferGeometry, shape: number, H: number, summerG: number, sway: readonly [number, number]): THREE.InstancedBufferGeometry {
  const g = ringed(kit), out = new THREE.InstancedBufferGeometry(), p = g.getAttribute('position'), n = p.count;
  const pos = g.getAttribute('position').array as Float32Array, col = g.getAttribute('color').array as Float32Array, leaf = g.getAttribute('leaf').array as Float32Array, sw = g.getAttribute('sway').array as Float32Array;
  const P = new Float32Array(n * 3), T = new Uint8Array(n * 4), F = new Uint8Array(n * 4), B = new Float32Array(n * 3);
  const [green, gold] = LEAVES[shape]!, byte = (v: number): number => Math.round(255 * Math.max(0, Math.min(1, v)));
  for (let i = 0; i < n; i++) {
    const isLeaf = leaf[i]! > 0.8, k = isLeaf ? Math.min(1.35, col[i * 3 + 1]! / summerG) : 1;
    for (let c = 0; c < 3; c++) {
      P[i * 3 + c] = pos[i * 3 + c]! / H;
      /* bark by the eye's scale, as the flat trees' own colours are given */
      let bark = Math.pow(Math.max(0, col[i * 3 + c]!), 1 / 2.2) * (shape === 3 && c === 1 ? 1.06 : 1);
      /* a pine's bark goes from grey to fox-red up the trunk, not at a joint */
      if (shape === 1) { const y = pos[i * 3 + 1]!, u = Math.max(0, Math.min(1, (y - 2) / 13)); bark = [0.36 + 0.24 * u, 0.31 + 0.06 * u, 0.27 - 0.05 * u][c]!; }
      T[i * 4 + c] = byte(isLeaf ? green[c]! * k : bark); F[i * 4 + c] = byte(isLeaf ? gold[c]! * k : bark);
    }
    B[i * 3] = (sw[i]! * sway[0]) / H; B[i * 3 + 1] = leaf[i]! > 0 ? sway[1] / H : 0; B[i * 3 + 2] = isLeaf ? 1 : leaf[i]! > 0 ? 0.5 : 0;
  }
  out.setAttribute('position', new THREE.BufferAttribute(P, 3));
  out.setAttribute('normal', g.getAttribute('normal').clone());
  out.setAttribute('tint', new THREE.BufferAttribute(T, 4, true)); out.setAttribute('turned', new THREE.BufferAttribute(F, 4, true));
  out.setAttribute('bend', new THREE.BufferAttribute(B, 3)); out.setAttribute('card', g.getAttribute('card').clone());
  out.instanceCount = 0; g.dispose();
  return out;
}

const rest = (): Promise<void> => new Promise((r) => { if (typeof requestIdleCallback === 'function') requestIdleCallback(() => r(), { timeout: 400 }); else setTimeout(r, 16); });

export class NearTrees {
  /** holds the kinds' meshes; its own geometry is empty, its material theirs (so winter finds it before the shapes are read) */
  readonly mesh: THREE.Mesh;
  private readonly kinds: (THREE.Mesh<THREE.InstancedBufferGeometry> | null)[] = SHAPES.map(() => null);
  private readonly material: THREE.ShaderMaterial;
  readonly fallen: Deadwood;
  private readonly at = new THREE.Vector3(1e9, 1e9, -1);
  private sheet: { drop(): void } | null = null;
  private season: Season | null = null;
  private built: Season | null = null;
  private dead = false;
  private failed = false;
  /** trees listed at the last crossing, for the tests */
  count = 0;

  constructor(private readonly trees: Trees, shared: Record<string, THREE.IUniform>, private readonly warm: (o: THREE.Object3D) => Promise<unknown> = () => Promise.resolve()) {
    this.material = new THREE.ShaderMaterial({ uniforms: { ...shared, uNear: trees.uniforms.uNear!, uFoliage: trees.uniforms.uFoliage!, uLeaves: { value: null }, uSheet: { value: new THREE.Vector3(1, 1, 1) } },
      vertexShader: NEAR_VS, fragmentShader: NEAR_FS, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(new THREE.BufferGeometry(), this.material);
    this.mesh.name = 'Деревья вокруг зрителя'; this.mesh.frustumCulled = false;
    /* L-107: what has fallen lies among them */
    this.fallen = new Deadwood(trees, shared); this.mesh.add(this.fallen.mesh);
  }

  /** D-72: the build under way, so that whoever asks while it runs waits for the same one */
  private pending: Promise<void> | null = null;
  /** The leaves of the day: the shapes are built for it (again, when a clock runs from winter into summer). The promise settles
   *  when the shapes of the season last asked for stand (or the build failed, or the trees were given back): the field waits for it
   *  before it makes its programs, so that the trees round the walker are made behind the haze and not in a step's frame (D-72:
   *  2.6 s in Moscow without a graphics card). */
  dress(season: Season): Promise<void> {
    this.season = season;
    if (this.dead || this.failed || this.built === season) return this.pending ?? Promise.resolve();
    return this.pending ??= (async () => {
      try { while (!this.dead && !this.failed && this.season !== null && this.built !== this.season) await this.once(); }
      finally { this.pending = null; }
    })();
  }
  /** the build under way, or none */
  ready(): Promise<void> { return this.pending ?? Promise.resolve(); }

  private async once(): Promise<void> {
    try {
      const [{ LEAF, SWAY, treeGeometry, TREE_HEIGHT }, { leafSheet, TILES }] = await Promise.all([import('./room/treekit'), import('./room/leaves')]);
      if (this.dead) return;
      if (!this.sheet) {
        const sheet = leafSheet(); this.sheet = sheet;
        this.material.uniforms.uLeaves!.value = sheet.map;
        const { width, height } = sheet.map.image as { width: number; height: number };
        (this.material.uniforms.uSheet!.value as THREE.Vector3).set(width, height, TILES.twigs / Object.keys(TILES).length);
      }
      const want = this.season, fresh: THREE.InstancedBufferGeometry[] = [];
      for (const [i, tree] of SHAPES.entries()) {
        await rest(); if (this.dead) { for (const g of fresh) g.dispose(); return; }
        const g = treeGeometry(tree, want === 'bare' ? 'bare' : 'leaf', 6);
        fresh.push(unitShape(g, i, TREE_HEIGHT[tree], new THREE.Color(LEAF[tree][0]).g, SWAY[tree])); g.dispose();
      }
      const first = fresh.map((g) => { const m = new THREE.Mesh(g, this.material); m.frustumCulled = false; m.visible = false; m.renderOrder = -1; return m; });
      try { await this.warm(first[0]!); } catch { /* made at the first frame instead */ }
      if (this.dead) { for (const g of fresh) g.dispose(); return; }
      this.kinds.forEach((m, i) => { if (m) { this.mesh.remove(m); m.geometry.dispose(); } this.kinds[i] = first[i]!; this.mesh.add(first[i]!); });
      this.built = want; this.at.z = -1;
    } catch { this.failed = true; /* the flat trees stand alone */ }
  }

  /** How far from the eye the trees stand in the round, metres (by the tier of the picture); 0 — nowhere. */
  setRadius(r: number): void { this.radius = r; this.at.z = -1; }
  private radius = 60;

  /** Lists the trees round the eye again when it crosses into another square of 12 m; from the air none are needed. */
  update(eye: THREE.Vector3, above: number): void {
    const on = this.built !== null && this.radius > 0 && above < this.radius + 25;
    (this.trees.uniforms.uNear!.value as THREE.Vector2).set(on ? this.radius * 0.66 : 0, on ? this.radius : 0);
    this.mesh.visible = on;
    if (!on) return;
    this.fallen.update(eye, this.radius + 16);
    const x = Math.round(eye.x / 12) * 12, z = Math.round(eye.z / 12) * 12;
    if (x === this.at.x && z === this.at.y && this.at.z === this.trees.listed) return;
    this.at.set(x, z, this.trees.listed);
    const L = this.trees.list, n = this.trees.count, R2 = (this.radius + 9) ** 2, found: [number, number][] = [], by: number[][] = SHAPES.map(() => []);
    for (let i = 0; i < n * 4; i += 4) {
      const dx = L[i]! - x, dz = L[i + 1]! - z, d2 = dx * dx + dz * dz;
      if (d2 <= R2) found.push([d2, i]);
    }
    /* the nearest first: what stands behind them is then not painted */
    found.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    for (const [, i] of found) by[shapeOf(Math.floor(L[i + 3]!), Math.abs(L[i + 2]!))]!.push(L[i]!, L[i + 1]!, L[i + 2]!, L[i + 3]!);
    this.count = 0;
    this.kinds.forEach((m, k) => {
      if (!m) return;
      const list = by[k]!, g = m.geometry, had = g.getAttribute('aTree') as THREE.InstancedBufferAttribute | undefined, need = list.length / 4;
      m.visible = need > 0; g.instanceCount = need; this.count += need;
      if (!need) return;
      if (!had || had.count < need) {
        /* a longer list: the old buffer is given back with the geometry's binding before the new one takes its place */
        if (had) g.dispose();
        g.setAttribute('aTree', new THREE.InstancedBufferAttribute(new Float32Array(Math.ceil(need * 1.5) * 4), 4));
      }
      const to = g.getAttribute('aTree') as THREE.InstancedBufferAttribute;
      (to.array as Float32Array).set(list); to.needsUpdate = true;
    });
  }

  dispose(): void {
    this.dead = true;
    for (const m of this.kinds) m?.geometry.dispose();
    this.mesh.geometry.dispose(); this.material.dispose(); this.fallen.dispose(); this.sheet?.drop(); this.sheet = null;
  }
}
