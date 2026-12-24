/* BOARD L-35: the horse of the 1:1 scenes, standing at rest, facing −z, 1.55 m at the withers. Its body is one form, not a sum of parts:
   the muscles are rounded volumes that run into each other (a smooth union of distances), and the skin is laid on that form — rings of
   points sent out from the horse's own axes until they meet it, with the form's own slope as the normal. So the shoulder passes into
   the breast and the croup into the thigh with no seam. The mane lies on the neck in locks, the tail falls from its dock; the head nods,
   the tail swishes and the ears turn in the vertex shader, by the clock alone. The coat takes its colour from the instance; whether a
   horse has dark points, a blaze or white socks goes by its place. Anatomy after the common proportions of a riding horse (the head a
   little under 0.6 m, the leg to the elbow half the height); the breeds of 1812 are not told apart. */
import * as THREE from 'three';
import { along, field, loop as round, reach, rings, slope, step, type V3, type Volume } from '../shared/form';
import { BACK, BODY, CREST, FACE, FORE, FORELEG, FRONT, HEAD, HINDLEG, HOOFS, LEG, NAPE, SPINE, TAIL, WHOLE } from '../shared/horseform';

/** what a vertex is: the coat, the hair of the mane and the tail, a hoof, leather, an eye, an ear */
export const PART = { coat: 0, hair: 1, hoof: 2, leather: 3, eye: 4, ear: 5 } as const;
const COAT = new THREE.Color(0xf2efe9), MUZZLE = new THREE.Color(0x574a42), HAIR = new THREE.Color(0x3a302a), HOOF = new THREE.Color(0x3a332c), STRAP = new THREE.Color(0x3a2a1e), EYE = new THREE.Color(0x120d0a);
class Skin {
  readonly pos: number[] = []; readonly nrm: number[] = []; readonly col: number[] = []; readonly part: number[] = []; readonly idx: number[] = [];
  put(p: V3, n: V3, c: THREE.Color, part: number, u = 0, v = 0, shade = 1): number {
    this.pos.push(...p); this.nrm.push(...n); this.col.push(c.r * shade, c.g * shade, c.b * shade); this.part.push(part, u, v);
    return this.pos.length / 3 - 1;
  }
  /** rows of `n` vertices each, joined into a sheet; `round` closes every row on itself */
  sheet(first: number, rows: number, n: number, round: boolean, flip = false): void {
    for (let r = 0; r < rows - 1; r++) for (let i = 0; i < (round ? n : n - 1); i++) {
      const a = first + r * n + i, b = first + r * n + ((i + 1) % n), c = a + n, d = b + n;
      this.idx.push(...(flip ? [a, c, b, b, c, d] : [a, b, c, b, d, c]));
    }
  }
}

/** the skin of a part of the form, coloured: how open each point is to the sky, the dark points of the legs, the marks */
function skin(k: Skin, list: readonly Volume[], about: readonly Volume[], line: readonly V3[], count: number, seg: number, far: number, ends: readonly [number, number]): void {
  const leg = line[0]![0] !== 0, rows = rings(list, about, line, count, seg, far, ends).map((row) => row.map(({ p, n }) => {
    const [x, h, w] = p, free = (d: number): number => Math.min(1, Math.max(0, field(about, x + n[0] * d, h + n[1] * d, w + n[2] * d) / d)), face = list === HEAD ? step(1.55, 1.43, h) : 0;
    /* u: a dark point's share (the lower legs); v: where a white mark would be — the blaze down the face, a sock */
    const u = leg ? step(0.66, 0.42, h) : 0, v = leg ? step(0.27, 0.21, h) : list === HEAD ? step(0.034, 0.018, Math.abs(x)) * step(1.42, 1.47, h) * step(1.84, 1.78, h) * step(-0.2, -0.5, n[2]) : 0;
    return { p, n, c: COAT.clone().lerp(MUZZLE, face * 0.85), u, v, shade: 0.42 + 0.58 * (0.5 * free(0.07) + 0.5 * free(0.2)) };
  }));
  for (const side of leg ? [1, -1] : [1]) {
    const first = k.pos.length / 3;
    for (const row of rows) for (const q of row) k.put([side * q.p[0], q.p[1], q.p[2]], [side * q.n[0], q.n[1], q.n[2]], q.c, PART.coat, q.u, q.v, q.shade);
    k.sheet(first, rows.length, seg, true, side < 0);
  }
}

/* ———— what a horse does: the nod, the pawing of the snow ———— */

/** A horse stands on the ground; one that stands higher than a house's first floor is a horse of bronze, on an arch or an attic: it neither
 *  nods nor breathes. */
export const alive = (y: number): boolean => y < 6;
/** A horse kept waiting in the snow digs at it with a fore leg: seconds from bout to bout, strokes in a bout, seconds to a stroke, and
 *  where in the stroke the hoof meets the snow. */
export const PAW = { cycle: 17, strokes: 3, beat: 1.15, strike: 0.66 } as const;
/** where in its cycle a horse begins, by its place (the shader reads the same number) */
export const pawPhase = (x: number, z: number): number => { const c = (x * 1.3 + z * 2.9) * 0.13; return c - Math.floor(c); };
/** which fore leg it digs with, −1 or 1, by its place too */
export const pawSide = (x: number, z: number): number => { const c = (x * 1.3 + z * 2.9) * 0.37; return c - Math.floor(c) < 0.5 ? -1 : 1; };
/** 1 where snow lies: the horses of the open scene paw. Set by whoever builds the scene's winter (breath.ts); one scene is open at a time. */
export const pawing = { value: 0 };
/** the nod about the withers at a second, radians (the shader's own) */
const nod = (x: number, z: number, t: number): number => { const ph = x * 1.3 + z * 2.9; return 0.07 * Math.sin(t * 0.55 + ph) + 0.035 * Math.sin(t * 1.7 + ph * 1.9) - 0.03; };
/** Between the nostrils of a horse that stands at (x, y, z) turned by `turn` degrees, and the way its breath goes. */
export function muzzleAt(x: number, z: number, turn: number, scale: number, y: number, t: number): { x: number; y: number; z: number; dx: number; dz: number } {
  const a = nod(x, z, t), c = Math.cos(a), s = Math.sin(a), h = 1.425 - 1.36, w = -1.47 + 0.58, r = (turn * Math.PI) / 180;
  const up = 1.36 + h * c - w * s, on = -0.58 + h * s + w * c;
  return { x: x + Math.sin(r) * on * scale, y: y + up * scale, z: z + Math.cos(r) * on * scale, dx: -Math.sin(r), dz: -Math.cos(r) };
}

let built: THREE.BufferGeometry | null = null;
/** The horse's geometry (built once, copied for each scene): position, normal, colour and `aHorse` — the part and its two shares. */
export function horseGeometry(): THREE.BufferGeometry {
  if (built) return built.clone();
  const k = new Skin();
  skin(k, BODY, WHOLE, SPINE, 30, 22, 0.6, [6, 3]);
  skin(k, HEAD, NAPE, FACE, 14, 16, 0.2, [3, 5]);
  skin(k, FORE, FRONT, FORELEG, 17, 10, 0.12, [0, 0]);
  skin(k, LEG, BACK, HINDLEG, 24, 12, 0.24, [0, 0]);
  for (const side of [1, -1]) {
    /* the hoofs: a wall that widens to the ground */
    for (const [x, z] of HOOFS) {
      const first = k.pos.length / 3, N = 10, wall: [number, number, number][] = [[0.092, 0.038, 0.016], [0.082, 0.047, 0.006], [0, 0.058, -0.012]];
      for (const [y, r, dz] of wall) for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2, c = Math.sin(a), s = Math.cos(a); k.put([side * (x + c * r), y, z + dz - s * r * 1.12], [side * c, 0.25, -s], HOOF, PART.hoof, 0, 0, 0.8 + 0.4 * y / 0.09); }
      k.sheet(first, wall.length, N, true, side > 0);
    }
    /* the ears: a leaf rolled about its own hollow, turned a little out */
    {
      const first = k.pos.length / 3, rows = 5, n = 6;
      for (let r = 0; r < rows; r++) {
        const t = r / (rows - 1), w = 0.034 * Math.sqrt(Math.max(0, 1 - t)) * (0.75 + 0.9 * t * (1 - t)) + 0.0015, y = 1.865 + 0.135 * t, z = -1.035 - 0.012 * t + 0.02 * t * t;
        for (let i = 0; i < n; i++) { const a = -2.3 + (4.6 * i) / (n - 1), c = Math.sin(a), s = Math.cos(a); k.put([side * (0.045 + 0.018 * t + c * w), y, z + s * w * 0.9], [side * c, 0.1, s], COAT, PART.ear, t, 0, i === 0 || i === n - 1 ? 0.8 : 0.95); }
      }
      k.sheet(first, rows, n, false, side > 0);
    }
    /* the eye in its socket, the nostril */
    for (const [at, size, part] of [[[0.079, 1.758, -1.172], [0.015, 0.017, 0.021], PART.eye], [[0.043, 1.44, -1.436], [0.01, 0.019, 0.011], PART.leather]] as const) {
      const first = k.pos.length / 3, rows = 5, n = 7;
      for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) {
        const a = (r / (rows - 1)) * Math.PI, b = (i / n) * Math.PI * 2, q: V3 = [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)];
        k.put([side * (at[0] + q[0] * size[0]), at[1] + q[1] * size[1], at[2] + q[2] * size[2]], [side * q[0], q[1], q[2]], EYE, part);
      }
      k.sheet(first, rows, n, true, side < 0);
    }
  }
  /* the mane: a sheet laid over the crest to the right side, its lower edge in locks */
  {
    const first = k.pos.length / 3, cols = 38, rows = 6;
    for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) {
      const t = i / (cols - 1), { p, y, z } = along(CREST, t), lock = 0.75 * Math.abs(Math.sin(i * 0.55 + 0.7 * Math.sin(i * 0.31))) ** 0.7 + 0.25 * Math.sin(i * 0.17 + 1) ** 2, len = (1.15 + 0.62 * lock) * step(-0.06, 0.16, t), a = -0.42 + (r / (rows - 1)) * (len + 0.2);
      const dx = Math.sin(a), up = Math.cos(a), dy = up * -z, dz = up * y, far = reach(BODY, p, dx, dy, dz, 0.5), off = 0.014 + 0.016 * Math.sin((r / (rows - 1)) * Math.PI * 0.85), q: V3 = [p[0] + dx * (far + off), p[1] + dy * (far + off) - 0.02 * (r / (rows - 1)), p[2] + dz * (far + off)];
      const n = slope(BODY, ...q); k.put(q, n, HAIR, PART.hair, i / 5, r / (rows - 1), 0.7 + 0.45 * lock);
    }
    k.sheet(first, rows, cols, false, true);
  }
  /* the forelock between the ears, down the brow */
  {
    const first = k.pos.length / 3, rows = 4, n = 5;
    for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) { const t = r / (rows - 1), x = (i / (n - 1) - 0.5) * 0.075 * (1 - 0.75 * t) + 0.008 * t; k.put([x, 1.9 - 0.15 * t, -1.06 - 0.155 * t ** 0.8 - 0.012 * (1 - (x * 26) ** 2)], [x * 8, 0.4, -0.9], HAIR, PART.hair, i / 4, t, 0.9); }
    k.sheet(first, rows, n, false, false);
  }
  /* the tail: the dock and the hair about it, gathered into locks, thin at the end */
  {
    const first = k.pos.length / 3, rows = 14, n = 12;
    for (let r = 0; r < rows; r++) {
      const t = r / (rows - 1), { p, y, z } = along(TAIL, t), w = 0.03 + 0.052 * step(0.05, 0.55, t) - 0.078 * step(0.6, 1, t);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2, lock = 1 + 0.2 * step(0.15, 0.5, t) * Math.sin(a * 4 + t * 2.2), dx = Math.sin(a), up = Math.cos(a), q: V3 = [p[0] + dx * w * lock, p[1] + up * -z * w * lock * 0.8, p[2] + up * y * w * lock * 0.8];
        k.put(q, [dx, up * -z, up * y], HAIR, PART.hair, (i / n) * 5, t, 0.8 + 0.5 * (lock - 1) + 0.15 * t);
      }
    }
    k.sheet(first, rows, n, true, false);
  }
  /* the halter: the noseband, the headpiece behind the ears, a cheek strap on each side — a strap lies on the head it is cut for */
  const strap = (points: V3[], out: V3[], width: V3, round: boolean): void => {
    const first = k.pos.length / 3;
    for (const w of [-0.5, 0.5]) points.forEach((p, i) => k.put([p[0] + out[i]![0] * 0.006 + width[0] * w, p[1] + out[i]![1] * 0.006 + width[1] * w, p[2] + out[i]![2] * 0.006 + width[2] * w], out[i]!, STRAP, PART.leather));
    k.sheet(first, 2, points.length, round, false);
  };
  const loop = (t: number, line: readonly V3[], wide: number): void => { const l = round(HEAD, line, t, 16, 0.2); strap(l.at, l.out, [0, l.along[1] * wide, l.along[2] * wide], true); };
  const face: V3[] = [[0, 1.8, -1.03], [0, 1.72, -1.12], [0, 1.57, -1.235], [0, 1.43, -1.37]];
  loop(0.7, face, 0.026); loop(0.1, face, 0.024);
  for (const side of [1, -1]) {
    const pts: V3[] = [], out: V3[] = [];
    for (let i = 0; i < 6; i++) { const { p } = along(face, 0.1 + 0.12 * i), far = reach(HEAD, p, 1, 0, 0, 0.2); pts.push([side * far, p[1], p[2]]); out.push([side, 0, 0]); }
    strap(pts, out, [0, 0.016, 0.024], false);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(k.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(k.nrm, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(k.col, 3)); g.setAttribute('aHorse', new THREE.Float32BufferAttribute(k.part, 3));
  /* like every thing of a street it says how much of it gives light: nothing */
  g.setAttribute('glow', new THREE.Float32BufferAttribute(new Float32Array(k.pos.length / 3), 1));
  g.setIndex(k.idx);
  built = g;
  return g.clone();
}

/** The horse's material: the coat's shine and its markings by the horse's place, the strands of the mane, and the movement — a nod about the
 *  withers, a swishing tail, a turning ear, each horse on its own beat — as a function of the clock `uT`. */
export function horseMaterial(uT: { value: number }): THREE.MeshStandardMaterial {
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0, side: THREE.DoubleSide, envMapIntensity: 0.3 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uT, uPaw: pawing });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aHorse; varying vec3 vHorse; varying vec3 vHide; varying float vOwn; varying float vCast; uniform float uT, uPaw;\nfloat hOwn(float s) { return fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898 + s, 78.233 - s))) * 43758.5453); }')
      .replace('#include <color_vertex>', /* glsl */ `
        vHorse = aHorse; vHide = position; vOwn = hOwn(1.7); vCast = step(6., instanceMatrix[3].y);
        vColor = vec4(color, 1.);
        #ifdef USE_INSTANCING_COLOR
          vColor.rgb *= instanceColor.rgb;
        #endif
        #ifdef USE_INSTANCING_COLOR
          /* a grey's mane and tail are often grey too */
          if (aHorse.x > .5 && aHorse.x < 1.5) vColor.rgb = mix(vColor.rgb, instanceColor.rgb * .55, smoothstep(.2, .3, dot(instanceColor.rgb, vec3(.333))) * step(.3, hOwn(4.7)));
        #endif
        /* a horse on an attic is of bronze, all of it (alive) */
        if (instanceMatrix[3].y >= 6.) vColor.rgb = vec3(.1, .055, .02) * (.8 + .4 * color.g);   /* the beaten copper of the chariot and Glory, a metal like theirs (A-26) */
        else if (aHorse.x < .5) {
          vColor.rgb = mix(vColor.rgb, vec3(.022, .018, .016), aHorse.y * (hOwn(3.1) < .62 ? .92 : .25));
          vColor.rgb = mix(vColor.rgb, vec3(.62, .59, .55), aHorse.z * (position.y > 1. ? step(hOwn(5.3), .45) : step(hOwn(8.9), .28) * step(.3, fract(hOwn(8.9) * 9. + sign(position.x) * .31 + sign(position.z) * .17))));
        }`)
      .replace('#include <begin_vertex>', /* glsl */ `#include <begin_vertex>
        float ph = dot(instanceMatrix[3].xz, vec2(1.3, 2.9)), living = step(instanceMatrix[3].y, 6.), uT = uT * living;
        if (uPaw * living > .5 && position.x * (fract(ph * .37) < .5 ? -1. : 1.) > .05 && position.z < -.3 && position.y < .93 && aHorse.x < 2.5) {
          /* a fore leg digs the snow: drawn up and forward, struck down and back, three times over; then it stands */
          float bout = fract(uT / ${PAW.cycle.toFixed(1)} + fract(ph * .13)) * ${PAW.cycle.toFixed(1)} / ${PAW.beat.toFixed(2)};
          if (bout < ${PAW.strokes.toFixed(1)}) {
            float s = fract(bout), swing = .56 * smoothstep(0., .46, s) - .72 * smoothstep(.5, .72, s) + .16 * smoothstep(.76, 1., s);
            float bend = -1.15 * smoothstep(0., .3, s) * (1. - smoothstep(.36, .6, s)), low = smoothstep(.55, .45, position.y), high = smoothstep(.93, .72, position.y);
            vec2 q = transformed.yz - vec2(.5, -.505); float b = bend * low;
            transformed.yz = vec2(.5, -.505) + vec2(q.x * cos(b) - q.y * sin(b), q.x * sin(b) + q.y * cos(b));
            q = transformed.yz - vec2(.95, -.48); b = swing * high;
            transformed.yz = vec2(.95, -.48) + vec2(q.x * cos(b) - q.y * sin(b), q.x * sin(b) + q.y * cos(b));
          }
        }
        if (aHorse.x > 4.5) {
          /* an ear turns back for a moment and comes to the front again */
          float e = smoothstep(.72, .95, sin(uT * .83 + ph * 1.7 + step(0., position.x) * 2.1));
          transformed.z += .035 * aHorse.y * e; transformed.x += sign(position.x) * .02 * aHorse.y * e;
        }
        float w = smoothstep(-0.55, -0.95, position.z) * smoothstep(1.12, 1.45, position.y - (position.z + .6) * .5);
        float a = w * (0.07 * sin(uT * 0.55 + ph) + 0.035 * sin(uT * 1.7 + ph * 1.9) - 0.03);
        vec2 p = transformed.yz - vec2(1.36, -0.58);
        transformed.yz = vec2(1.36, -0.58) + vec2(p.x * cos(a) - p.y * sin(a), p.x * sin(a) + p.y * cos(a));
        if (aHorse.x > .5 && aHorse.x < 1.5 && position.z > .8) {
          float tw = clamp(1.4 - position.y, 0., 1.1), beat = uT * 1.4 + ph;
          transformed.x += tw * .2 * sin(beat - tw * .9) * (.6 + .4 * sin(uT * .31 + ph * .7));
        }`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', /* glsl */ `#include <common>
        varying vec3 vHorse; varying vec3 vHide; varying float vOwn; varying float vCast;
        float hHash(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
        float hNoise(vec3 p) {
          vec3 i = floor(p), f = p - i; f *= f * (3. - 2. * f);
          return mix(mix(mix(hHash(i), hHash(i + vec3(1., 0., 0.)), f.x), mix(hHash(i + vec3(0., 1., 0.)), hHash(i + vec3(1., 1., 0.)), f.x), f.y),
            mix(mix(hHash(i + vec3(0., 0., 1.)), hHash(i + vec3(1., 0., 1.)), f.x), mix(hHash(i + vec3(0., 1., 1.)), hHash(i + vec3(1.)), f.x), f.y), f.z);
        }`)
      .replace('#include <color_fragment>', /* glsl */ `#include <color_fragment>
        if (vHorse.x < .5) {
          /* the lie of the hair, and the dapples of a light coat over the barrel and the croup */
          float lie = hNoise(vHide * vec3(60., 90., 22.)) - .5, pale = smoothstep(.12, .35, dot(diffuseColor.rgb, vec3(.333)));
          float dapple = smoothstep(.35, .7, hNoise(vHide * 17. + vOwn * 9.)) - .5;
          diffuseColor.rgb *= 1. + .1 * lie + .16 * pale * step(.4, vOwn) * dapple * smoothstep(.75, 1.05, vHide.y) * smoothstep(-.7, -.4, vHide.z);
        } else if (vHorse.x < 1.5) {
          float s = sin(vHorse.y * 44. + 2.5 * sin(vHorse.z * 5. + vHorse.y * 3.)) * (1. - smoothstep(.15, .6, fwidth(vHorse.y) * 7.));
          diffuseColor.rgb *= 1. + .3 * s;
        }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = vHorse.x < .5 ? .5 : vHorse.x < 1.5 ? .58 : vHorse.x < 2.5 ? .5 : vHorse.x < 3.5 ? .45 : vHorse.x < 4.5 ? .06 : .6;\nroughnessFactor = mix(roughnessFactor, .42, vCast);')
      /* a horse of metal on an attic shines as metal, as the chariot and Glory do (A-26): it was grey stone-like beside them */
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, .88, vCast);');
  };
  material.customProgramCacheKey = () => 'room-horse';
  return material;
}
