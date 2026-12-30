/* field3d/brook.ts — the brooks and small rivers of a field (BOARD L-19): the Kolocha, the Semyonovsky brook, the Goldbach.

   Their courses are the relief's own (tools/terrain_*.py: where the measured land gathers its water), a class by the land they drain.
   Drawn here: water that mirrors the hour's sky, a wet bank with sedge, thin gravel in the shallows — one mesh, one draw call. From
   far off a brook keeps a pixel's breadth and reads as a thread of light. The breadth by the class, the windings between the grid's
   points and the banks are reconstruction; the course is the survey's.

   A brook is bent by one field of the place (`bend`), so two that meet are bent alike there and still meet. */
import * as THREE from 'three';
import { AIR_GLSL } from './common';
import type { Ground, Stream } from './ground';
import { SURFACE_GLSL } from './shared/surfaces';

/** half the water's breadth by the brook's class (log2 of the land it drains, × 0.4 km²), metres */
export const halfOf = (cls: number): number => 0.35 * 1.38 ** cls;
/** the bank beyond the water on either side, metres: the most it may be (the shader makes it narrower by places, each side in its own) */
const BANK = 2, BANK_BY = 1.15, bankOf = (half: number): number => BANK + half * BANK_BY;
/** how high the sheet lies over the ground, metres, and the least of it where the land folds between two points of a course */
const OVER = 0.12, LEAST = 0.03;

const hash = (i: number, j: number): number => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x: number, z: number): number => {
  const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b - 0.5;
};
/** how far the windings carry a point from the grid's line, metres (at most about ten) */
export function bend(x: number, z: number): [number, number] {
  return [noise(x / 74 + 3.1, z / 74) * 17 + noise(x / 23, z / 23 + 8.7) * 5, noise(x / 74, z / 74 + 5.3) * 17 + noise(x / 23 + 4.9, z / 23) * 5];
}

/** A course as drawn: its points, half the water's breadth at each, and whether it ends in another (its bank then ends at the mouth). */
export interface Brook { pts: { x: number; z: number }[]; half: number[]; into: number }
type P = { x: number; z: number };
const key = (p: P): string => `${Math.round(p.x * 10)},${Math.round(p.z * 10)}`;

/** The courses out of the streams file's pieces, which end wherever two brooks meet: at a meeting the greater goes on and the lesser
 *  ends in it, at the very point the greater is carried to; then each is smoothed (the grid's stair goes), bent, and set out in
 *  steps of about eight metres. The greater ones come first: a mouth is drawn over the bank it breaks. */
export function courses(streams: Stream[]): Brook[] {
  const S = streams.filter((s) => s.pts.length > 1);
  const from = new Map<string, number>(), main = new Map<string, number>();
  S.forEach((s, k) => {
    from.set(key(s.pts[0]!), k);
    const e = key(s.pts[s.pts.length - 1]!), was = main.get(e);
    if (was === undefined || S[was]!.cls < s.cls || (S[was]!.cls === s.cls && S[was]!.pts.length < s.pts.length)) main.set(e, k);
  });
  /* chains of pieces: from every spring down to where it ends in a greater one, or in nothing */
  const chains: { p: P[]; cls: number[]; end: string; nodes: Map<string, number> }[] = [];
  S.forEach((s, k) => {
    if (main.has(key(s.pts[0]!))) return;
    const c = { p: [{ x: s.pts[0]!.x, z: s.pts[0]!.z }] as P[], cls: [s.cls], end: '', nodes: new Map<string, number>() };
    for (let at: number | undefined = k, guard = 0; at !== undefined && guard < S.length; guard++) {
      const q = S[at]!, e = key(q.pts[q.pts.length - 1]!);
      for (const v of q.pts.slice(1)) { c.p.push({ x: v.x, z: v.z }); c.cls.push(q.cls); }
      c.end = e;
      if (main.get(e) !== at) break;
      c.nodes.set(e, c.p.length - 1);
      at = from.get(e);
    }
    chains.push(c);
  });
  /* a chain waits for the one it ends in: that one says where the meeting has moved to, and how broad it is there */
  const moved = new Map<string, { p: P; half: number }>(), out: Brook[] = [];
  let left = chains;
  const lay = (c: (typeof chains)[number], mouth: { p: P; half: number } | undefined): void => {
    let p = c.p, half = c.cls.map(halfOf);
    const n = p.length;
    if (mouth) { const l = p[n - 1]!, dx = mouth.p.x - l.x, dz = mouth.p.z - l.z; p = p.map((v, k) => { const t = Math.max(0, 1 - (n - 1 - k) / 8); return { x: v.x + dx * t, z: v.z + dz * t }; }); }
    for (let pass = 0; pass < 14; pass++) {
      p = p.map((v, k) => k === 0 || k === n - 1 ? v : { x: (p[k - 1]!.x + 2 * v.x + p[k + 1]!.x) / 4, z: (p[k - 1]!.z + 2 * v.z + p[k + 1]!.z) / 4 });
      half = half.map((v, k) => (half[Math.max(0, k - 1)]! + 2 * v + half[Math.min(n - 1, k + 1)]!) / 4);
    }
    for (const [e, k] of c.nodes) moved.set(e, { p: p[k]!, half: half[k]! });
    const pts: P[] = [], h: number[] = [];
    for (let k = 0; k < n; k++) {
      const a = p[k]!, b = p[k + 1], m = b ? Math.max(1, Math.round(Math.hypot(b.x - a.x, b.z - a.z) / 8)) : 1;
      for (let q = 0; q < m; q++) {
        const t = q / m, x = b ? a.x + (b.x - a.x) * t : a.x, z = b ? a.z + (b.z - a.z) * t : a.z, [dx, dz] = bend(x, z);
        pts.push({ x: x + dx, z: z + dz }); h.push(b ? half[k]! + (half[k + 1]! - half[k]!) * t : half[k]!);
      }
    }
    /* it rises out of the grass: narrow in its first sixty metres */
    for (let k = 0, run = 0; k < pts.length && run < 60; k++) { h[k]! *= 0.3 + 0.7 * run / 60; const b = pts[k + 1]; if (b) run += Math.hypot(b.x - pts[k]!.x, b.z - pts[k]!.z); }
    out.push({ pts, half: h, into: mouth ? mouth.half : 0 });
  };
  while (left.length) {
    const wait = left.filter((c) => { if (c.nodes.has(c.end)) { lay(c, undefined); return false; } const m = moved.get(c.end); if (!m) return true; lay(c, m); return false; });
    if (wait.length === left.length) { for (const c of wait) lay(c, undefined); break; }
    left = wait;
  }
  return out;
}

/** In a town the measured land also gathers water in gullies that streets and roofs have long since taken: a course that rises among
 *  the plan's quarters is left out; one that comes to the town from outside (the Neglinnaya, the Yauza) runs on through it. */
export function townBrooks(brooks: Brook[], blocks: { p: { x: number; z: number }[] }[]): Brook[] {
  const box = blocks.map(({ p }) => [Math.min(...p.map((q) => q.x)), Math.min(...p.map((q) => q.z)), Math.max(...p.map((q) => q.x)), Math.max(...p.map((q) => q.z))] as const);
  const among = (q: { x: number; z: number }): boolean => box.some((b) => q.x > b[0] - 120 && q.x < b[2] + 120 && q.z > b[1] - 120 && q.z < b[3] + 120);
  return brooks.filter((b) => !among(b.pts[0]!));
}

/** Where the plan's roads cross a brook too broad to step over (some two and a half metres): from bank to bank along the road. That the
 *  road goes over is the plan's; the bridge itself — logs, a rail, its breadth — is reconstruction (drawn by field3d/works.ts). */
export function crossings(brooks: Brook[], roads: { pts: P[]; width: number }[]): { x: number; z: number; to: P; w: number }[] {
  const out: { x: number; z: number; to: P; w: number }[] = [];
  for (const r of roads) for (let i = 0; i < r.pts.length - 1; i++) {
    const a = r.pts[i]!, b = r.pts[i + 1]!, rx = b.x - a.x, rz = b.z - a.z, l = Math.hypot(rx, rz) || 1;
    for (const q of brooks) for (let k = 0; k < q.pts.length - 1; k++) {
      const h = q.half[k]!;
      if (h < 1.2) continue;
      const c = q.pts[k]!, d = q.pts[k + 1]!, sx = d.x - c.x, sz = d.z - c.z, D = rx * sz - rz * sx;
      if (Math.abs(D) < 1e-6) continue;
      const t = ((c.x - a.x) * sz - (c.z - a.z) * sx) / D, u = ((c.x - a.x) * rz - (c.z - a.z) * rx) / D;
      if (t < 0 || t > 1 || u < 0 || u > 1) continue;
      const x = a.x + rx * t, z = a.z + rz * t;
      if (out.some((o) => Math.hypot((o.x + o.to.x) / 2 - x, (o.z + o.to.z) / 2 - z) < 40)) continue;
      /* a slanting road is longer over the water */
      const far = Math.min(30, h / Math.max(0.3, Math.abs(D) / (l * (Math.hypot(sx, sz) || 1)))) + 2.5;
      out.push({ x: x - rx / l * far, z: z - rz / l * far, to: { x: x + rx / l * far, z: z + rz / l * far }, w: r.width * 0.6 });
    }
  }
  return out;
}

/** Where the brooks run, for what grows by them: the courses' pieces by squares of 64 m. The plan's roads are kept the same way. */
export class BrookMap {
  private readonly cells = new Map<string, number[]>();
  constructor(brooks: Pick<Brook, 'pts' | 'half'>[]) {
    for (const b of brooks) for (let k = 0; k < b.pts.length - 1; k++) {
      const a = b.pts[k]!, c = b.pts[k + 1]!, r = Math.max(b.half[k]!, b.half[k + 1]!) + REACH;
      for (let j = Math.floor((Math.min(a.z, c.z) - r) / 64); j <= Math.floor((Math.max(a.z, c.z) + r) / 64); j++)
        for (let i = Math.floor((Math.min(a.x, c.x) - r) / 64); i <= Math.floor((Math.max(a.x, c.x) + r) / 64); i++) {
          const q = `${i},${j}`; let l = this.cells.get(q); if (!l) this.cells.set(q, l = []);
          l.push(a.x, a.z, c.x, c.z, b.half[k]!, b.half[k + 1]!);
        }
    }
  }
  /** metres from the nearest brook's edge: below 0 in the water, never over REACH */
  near(x: number, z: number, /** L-132: only the brooks whose water is broader than twice this, m */ least = 0): number {
    const l = this.cells.get(`${Math.floor(x / 64)},${Math.floor(z / 64)}`);
    let d = REACH;
    if (l) for (let k = 0; k < l.length; k += 6) {
      if (least && Math.max(l[k + 4]!, l[k + 5]!) < least) continue;
      const ax = l[k]!, az = l[k + 1]!, ux = l[k + 2]! - ax, uz = l[k + 3]! - az, t = Math.min(1, Math.max(0, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1)));
      d = Math.min(d, Math.hypot(x - ax - ux * t, z - az - uz * t) - l[k + 4]! - (l[k + 5]! - l[k + 4]!) * t);
    }
    return d;
  }
}
export interface Near { near(x: number, z: number): number }
/** as far from the water as the map tells, metres */
const REACH = 4;

/** The brooks round the eye as a picture for the grass: a texel a metre, 0…1 for −4…+4 m from the water's edge. The window is the
 *  eye's square of 24 m, so one place of the eye always has one window. The second channel: the same for the plan's roads. */
export class BrookWindow {
  static readonly N = 96;
  readonly tex: THREE.DataTexture;
  readonly rect = new THREE.Vector4(1e9, 1e9, BrookWindow.N, BrookWindow.N);
  private readonly px = new Uint8Array(BrookWindow.N ** 2 * 2).fill(255);
  constructor(readonly map: Near, readonly lanes: Near | null = null) {
    this.tex = new THREE.DataTexture(this.px, BrookWindow.N, BrookWindow.N, THREE.RGFormat);
    this.tex.minFilter = this.tex.magFilter = THREE.LinearFilter; this.tex.needsUpdate = true;
  }
  follow(x: number, z: number): void {
    const N = BrookWindow.N, x0 = Math.round(x / 24) * 24 - N / 2, z0 = Math.round(z / 24) * 24 - N / 2;
    if (x0 === this.rect.x && z0 === this.rect.y) return;
    this.rect.x = x0; this.rect.y = z0;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = x0 + i + 0.5, z = z0 + j + 0.5, k = (j * N + i) * 2, of = (m: Near): number => Math.round(255 * Math.min(1, Math.max(0, m.near(x, z) / 8 + 0.5)));
      this.px[k] = of(this.map);
      if (this.lanes) this.px[k + 1] = of(this.lanes);
    }
    this.tex.needsUpdate = true;
  }
  dispose(): void { this.tex.dispose(); }
}

/** The ribbons: at each point of a course five vertices across (bank, edge, middle, edge, bank), shared along it, so no joint gapes. */
export function brookGeometry(g: Pick<Ground, 'heightAt' | 'waterAt'>, brooks: Brook[]): THREE.BufferGeometry {
  const pos: number[] = [], off: number[] = [], across: number[] = [], idx: number[] = [];
  for (const b of brooks) {
    const p = b.pts, n = p.length, base = pos.length / 3, land = new Float32Array(n * 5);
    /* the way still to go to the mouth, metres */
    const togo = new Array<number>(n).fill(0);
    for (let k = n - 2; k >= 0; k--) togo[k] = togo[k + 1]! + Math.hypot(p[k + 1]!.x - p[k]!.x, p[k + 1]!.z - p[k]!.z);
    const reach = b.into ? b.into + bankOf(b.into) : 0;
    for (let k = 0; k < n; k++) {
      const a = p[Math.max(0, k - 1)]!, c = p[Math.min(n - 1, k + 1)]!, l = Math.hypot(c.x - a.x, c.z - a.z) || 1, nx = -(c.z - a.z) / l, nz = (c.x - a.x) / l, v = p[k]!;
      const half = b.half[k]!, wide = half + bankOf(half), shore = reach ? Math.min(1, Math.max(0, (togo[k]! - reach * 0.6) / (reach * 0.8))) : 1;
      /* the water lies level across: at the lowest ground of its own breadth */
      const level = Math.min(...[-1, 0, 1].map((s) => g.heightAt(v.x + nx * half * s, v.z + nz * half * s)));
      [-wide, -half, 0, half, wide].forEach((d, q) => {
        const x = v.x + nx * d, z = v.z + nz * d, h = g.heightAt(x, z);
        land[k * 5 + q] = h;
        pos.push(x, (q === 0 || q === 4 ? h : Math.max(level, h - 0.1)) + OVER, z);
        off.push(nx * Math.sign(d), nz * Math.sign(d)); across.push(d / half, half, shore);
      });
      /* where a town's river lies (field3d/river.ts), that river is the water */
      if (k && g.waterAt(v.x, v.z) < 0.4) for (let q = 0; q < 4; q++) { const o = base + (k - 1) * 5 + q; idx.push(o, o + 1, o + 5, o + 1, o + 6, o + 5); }
    }
    /* L-130: the points lie some eight metres apart, and the land may fold between two of them: it stood through the water as a wedge of stubble. There the sheet is raised over the
       fold: the water as one, for it lies level, and either bank by itself */
    const rise = new Float32Array(n * 3), part = (q: number): number => (q === 0 ? 0 : q === 4 ? 2 : 1);
    /* along a line from point to point: is the land there one plane? its middle tells; only where it is not, look closer */
    const clear = (k: number, q: number, l: number, r: number): void => {
      const i = (base + k * 5 + q) * 3, j = (base + l * 5 + r) * 3, at = (c: number, t: number): number => pos[i + c]! + (pos[j + c]! - pos[i + c]!) * t;
      if (g.heightAt(at(0, 0.5), at(2, 0.5)) - (land[k * 5 + q]! + land[l * 5 + r]!) / 2 < 0.004) return;
      let d = 0;
      for (let t = 0.1; t < 0.95; t += 0.1) d = Math.max(d, g.heightAt(at(0, t), at(2, t)) + LEAST - at(1, t));
      if (d > 0) for (const o of [k * 3 + part(q), l * 3 + part(r)]) rise[o] = Math.max(rise[o]!, d);
    };
    for (let k = 1; k < n; k++) for (let q = 0; q < 5; q++) { clear(k - 1, q, k, q); if (q < 4) clear(k - 1, q + 1, k, q); }
    for (let k = 0; k < n; k++) for (let q = 0; q < 5; q++) pos[(base + k * 5 + q) * 3 + 1]! += rise[k * 3 + part(q)]!;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('aOff', new THREE.Float32BufferAttribute(off, 2));
  geo.setAttribute('aAcross', new THREE.Float32BufferAttribute(across, 3));
  geo.setIndex(pos.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(idx, 1) : new THREE.Uint16BufferAttribute(idx, 1));
  return geo;
}

/** `shared`: the light and the air of the hour, the land's shade (uShade, uShadeOn, uHRect), uTime. */
export function brookMaterial(shared: Record<string, THREE.IUniform>): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: shared, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
    vertexShader: /* glsl */ `attribute vec2 aOff; attribute vec3 aAcross; uniform vec3 uEye;
      varying vec3 vW; varying float vX; varying float vHalf; varying float vFar; varying float vShore;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        float d = length(w.xyz - uEye);
        /* a pixel is about d / 1100 metres: from far off the water is held at a pixel's half breadth and the bank goes */
        float want = max(aAcross.y, d * (0.0005 + 0.00011 * min(aAcross.y, 5.0))), wide = want - aAcross.y;
        vFar = smoothstep(0.0, 1.0, wide / aAcross.y);
        w.xz += aOff * wide;
        w.y += 0.0004 * d;
        vX = aAcross.x; vHalf = aAcross.y; vShore = aAcross.z; vW = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uSun; uniform vec3 uSunColour; uniform vec3 uSky; uniform vec3 uGround; uniform vec3 uFog; uniform float uFogDensity; uniform vec3 uEye; uniform float uTime;
      uniform sampler2D uShade; uniform float uShadeOn; uniform vec4 uHRect;
      ${AIR_GLSL}
      ${SURFACE_GLSL}
      varying vec3 vW; varying float vX; varying float vHalf; varying float vFar; varying float vShore;
      void main() {
        vec2 p = vW.xz; float d = length(vW - uEye), fine = 1. - smoothstep(.1, .8, length(fwidth(p)));
        /* metres out from the water's edge (below 0: water), the edge itself uneven */
        float ragged = (surfNoise(p * .9) - .5) * min(1.1, vHalf * .9) + (surfNoise(p * 3.7) - .5) * .35 * fine;
        /* L-130: no brook is a hose: here it narrows, there a bank gives way, each side in its own place; pools and shallows by turns. Ours, a reconstruction */
        float side = smoothstep(-.35, .35, vX), near_ = 1. - vFar;
        float pinch = mix(surfNoise(p * .052 + 31.), surfNoise(p * .052 + 77.), side) * .75 + mix(surfNoise(p * .17 + 5.), surfNoise(p * .17 + 53.), side) * .25;
        ragged += (smoothstep(.3, .75, pinch) * .62 - .06) * vHalf;
        float out_ = (abs(vX) - 1.) * vHalf + ragged * near_;
        float lit = 1.;
        if (uShadeOn > .5) { vec2 s = vec2(textureSize(uShade, 0)); lit = texture(uShade, ((p - uHRect.xy) / uHRect.zw + .5) / s).r; }
        lit *= sunShadow(vW + vec3(0., .15, 0.));
        /* the same light the land beside it has (ground.ts: the eye adapts to a low sun): the bank was twice as dark as the field all morning */
        vec3 light = uSky * .85 + uSunColour * (min(max(uSun.y, 0.) / .08, 1.) * lit * .55);
        /* the bank: wet earth at the water, sedge over it, the meadow's own green at the far edge */
        float wide = mix(surfNoise(p * .037 + 11.), surfNoise(p * .037 + 90.), side) * .7 + mix(surfNoise(p * .21 + 3.), surfNoise(p * .21 + 41.), side) * .3;
        float bank = (${BANK.toFixed(2)} + vHalf * ${BANK_BY.toFixed(2)}) * mix(.3, 1., smoothstep(.25, .72, wide)), up = clamp(out_ / bank, 0., 1.);
        /* the sedge stands in clumps, and where the herd goes down to drink there is none: trodden clay */
        float bare = smoothstep(.56, .74, mix(surfNoise(p * .071 + 23.), surfNoise(p * .071 + 64.), side));
        float sedge = smoothstep(.35, .62, surfNoise(p * 1.7) * .6 + surfNoise(p * 6.1) * .4) * (1. - .85 * bare);
        vec3 mud = vec3(.27, .22, .15) * (.8 + .4 * surfNoise(p * 2.3));
        vec3 green = mix(vec3(.29, .37, .17), vec3(.43, .47, .24), surfNoise(p * .6 + 4.)) * (.82 + .3 * sedge);
        vec3 shore = mix(mud * (1. + .35 * bare), green, smoothstep(.04, .4, up + (sedge - .5) * .3 - .35 * bare)) * light;
        float shoreA = (1. - smoothstep(.45, 1., up + (surfNoise(p * .8 + 9.) - .5) * .5)) * .9 * (1. - vFar) * vShore;
        /* the water: a slow brook, the sky's mirror; its bed shows where one looks straight down into the shallows */
        vec3 v = normalize(uEye - vW);
        vec2 slope = riverNormal(p * 1.6, uTime * .8) * .55 * (1. - smoothstep(30., 260., d));
        vec3 n = normalize(vec3(slope.x, 1., slope.y)), ray = reflect(-v, n);
        float facing = clamp(.5 + .5 * dot(normalize(ray.xz + 1e-4), normalize(uSun.xz + 1e-4)), 0., 1.);
        vec3 sky = mix(mix(uFarAir, uFog, facing), uSky * vec3(.7, .86, 1.), smoothstep(0., .6, abs(ray.y))) * .82;
        /* a low glance meets the other bank in the mirror: its sedge and bushes, broken by the ripples */
        float reeds = smoothstep(.0, .19, abs(ray.y) - .05 + (surfNoise(p * vec2(.31, .37)) - .5) * .13 + (slope.x + slope.y) * .5);
        sky = mix(green * light * .42, sky, mix(max(reeds, .12), 1., smoothstep(200., 900., d)));
        float deep = smoothstep(0., .9, -out_ / max(.5, vHalf)) * mix(.3, 1., smoothstep(.34, .6, surfNoise(p * .083 + 47.) * .7 + surfNoise(p * .31 + 9.) * .3));
        vec3 bed = mix(vec3(.31, .26, .17) * (.7 + .6 * surfNoise(p * 4.3)), vec3(.065, .085, .06), deep) * light;
        vec3 water = mix(bed, sky, clamp(waterFresnel(dot(n, v)) + .14 + .12 * deep + .25 * vFar, 0., 1.));
        water += uSunColour * waterGlint(clamp(dot(ray, uSun), 0., 1.)) * lit * smoothstep(-.01, .05, uSun.y) * .6;
        float edge = max(.06, fwidth(out_));
        float wet = 1. - smoothstep(-edge, edge, out_);
        vec3 col = mix(shore, water, wet);
        /* from the air a brook is a dark thread, the small ones fainter */
        col = mix(col, vec3(.10, .16, .19) * (.35 + light), wet * vFar * .55);
        float a = mix(shoreA, .97 * (1. - .55 * vFar * (1. - smoothstep(.6, 2.6, vHalf))), wet);
        if (a < .01) discard;
        gl_FragColor = vec4(inAir(col, vW, d), a);
      }`,
  });
}
