import * as T from 'three';
import type { Files, Part, Who } from './load';
import { BONES } from './gait';
import { FIELD } from './ground';
import { BATHED, SKY } from './sky';

/* Everything here carries its colour and its light together, reckoned in Blender (tools/duel/bake.py). The page only moves things a little,
   lets the sky glance off them and puts the air between. */
export const HASH = /* glsl */ `
  float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.);
    return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y); }`;

/** one who walks: his bones, his soles (and how high each is over its bed), his hips */
export interface Body { /** hips, knees and ankles, left then right: cloth goes round them */ legs: T.IUniform<T.Vector3[]>; bones: T.IUniform<T.Matrix4[]>; feet: T.IUniform<T.Vector4[]>; hips: T.IUniform<T.Vector3> }
export interface Shared {
  time: T.IUniform<number>; gust: T.IUniform<number>;
  men: { dantes: Body; darchiac: Body; me: Body };
  /** the snow: what feet have done to it, and how far his coat lies in it */
  trace: T.IUniform<T.Texture>; laid: T.IUniform<number>; whole: T.IUniform<number>;
  /** how far his coat has settled on the snow, 0 in the air … 1 lying */
  settled: T.IUniform<number>;
}
const body = (): Body => ({ legs: { value: Array.from({ length: 6 }, () => new T.Vector3(0, -9, 0)) }, bones: { value: BONES.map(() => new T.Matrix4()) }, feet: { value: [new T.Vector4(0, -9, 0, 9), new T.Vector4(0, -9, 0, 9)] }, hips: { value: new T.Vector3(0, -9, 0) } });
export const shared = (trace: T.Texture): Shared => ({ time: { value: 0 }, gust: { value: 1 }, men: { dantes: body(), darchiac: body(), me: body() }, trace: { value: trace }, laid: { value: 0 }, whole: { value: 0 }, settled: { value: 1 } });
/** a knee that comes up pushes the skirts before it and is not seen through them */
const ROUND_LEGS = /* glsl */ `
  uniform vec3 legs[6];
  vec3 cleared(vec3 p, vec3 n, float r) {
    for (int i = 0; i < 6; i++) { if (i == 2 || i == 5) continue;
      vec3 a = legs[i], d = legs[i + 1] - a; float k = clamp(dot(p - a, d) / dot(d, d), 0., 1.); vec3 v = p - (a + d * k); float l = length(v), w = r * (i == 0 || i == 3 ? smoothstep(-.1, .55, k) * (1. - .12 * k) : .74 - .12 * k);
      if (l < w) { vec3 o = normalize(v + n * w * .9); p += o * (w - l) * .74; }   /* what lay under stays under */
    }
    return p;
  }
  /** the leg goes in under the hem and not through it */
  vec3 tucked(vec3 p, float k) {
    vec3 c = p; float least = .125;
    for (int i = 0; i < 6; i++) { if (i == 2 || i == 5) continue; vec3 a = legs[i], d = legs[i + 1] - a, q = a + d * clamp(dot(p - a, d) / dot(d, d), 0., 1.); float l = distance(p, q); if (l < least) { least = l; c = q; } }
    return mix(p, c, k);
  }`;
/** the snow under a place, as the web's own shader finds it */
export const TRACE = /* glsl */ `
  uniform sampler2D trace;
  vec4 traced(vec2 p) { return texture2D(trace, (p - vec2(${FIELD.x0.toFixed(3)}, ${FIELD.z0.toFixed(3)})) / vec2(${(FIELD.nx * FIELD.dx).toFixed(3)}, ${(FIELD.nz * FIELD.dx).toFixed(3)})); }`;
/** the wind comes from the left and from ahead (north-west over the gulf): its way over the ground, x and z */
export const WIND = new T.Vector2(.80, .60);

/** the crust of the snow, 64 cm square and seamless: how it leans to x and to z, in the scale the light is turned by */
function crust(): T.DataTexture {
  const N = 512, SIZE = .64, STEP = .0035, d = new Uint8Array(N * N * 4), layers = [[20, .5, 1], [53, .32, 7], [135, .18, 3]] as const;
  const hash = (x: number, y: number, s: number): number => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const at = (u: number, v: number): number => { let r = 0; for (const [n, k, s] of layers) { const x = ((u % 1) + 1) % 1 * n, y = ((v % 1) + 1) % 1 * n, i = Math.floor(x), j = Math.floor(y); let a = x - i, b = y - j; a = a * a * a * (a * (a * 6 - 15) + 10); b = b * b * b * (b * (b * 6 - 15) + 10); const p = (i + 1) % n, q = (j + 1) % n; r += k * ((hash(i, j, s) * (1 - a) + hash(p, j, s) * a) * (1 - b) + (hash(i, q, s) * (1 - a) + hash(p, q, s) * a) * b); } return r; };
  const h = new Float32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) h[j * N + i] = at(i / N, j / N);
  const o = Math.round(STEP / SIZE * N), k = .0044 / (o * SIZE / N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = h[j * N + i]!, q = (j * N + i) * 4; d[q] = 127.5 + 127.5 * Math.max(-1, Math.min(1, (h[j * N + (i + o) % N]! - a) * k)); d[q + 1] = 127.5 + 127.5 * Math.max(-1, Math.min(1, (h[(j + o) % N * N + i]! - a) * k)); d[q + 3] = 255; }
  const t = new T.DataTexture(d, N, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}

/** where his coat lies, x and z (tools/duel/ground.py, COAT) */
export const COAT = new T.Vector2(.90, -3.42);
/** which way it lies: from the hem to the collar */
const spine = (f: Files): T.Vector2 => { const [c, h] = f.place.own.lie; return new T.Vector2(c![0]! - h![0]!, c![2]! - h![2]!).normalize(); };

export function matter(f: Files, s: Shared) {
  const heads = Object.fromEntries((['pushkin', 'dantes', 'darchiac'] as Who[]).map((w) => [w, { turn: { value: new T.Vector3() }, neck: { value: new T.Vector3(...f.place.people[w].neck as [number, number, number]) }, chest: { value: 0 } }])) as Record<Who, { turn: T.IUniform<T.Vector3>; neck: T.IUniform<T.Vector3>; chest: T.IUniform<number> }>;
  const gamma = f.place.gamma.toFixed(2);
  const HEAD = /* glsl */ `
    uniform vec3 turn, neck; uniform float chest;
    vec3 headed(vec3 p, float w) {
      vec3 a = turn * w, q = p - neck;
      q.xz = mat2(cos(a.x), sin(a.x), -sin(a.x), cos(a.x)) * q.xz;
      q.yz = mat2(cos(a.y), sin(a.y), -sin(a.y), cos(a.y)) * q.yz;
      q.xy = mat2(cos(a.z), sin(a.z), -sin(a.z), cos(a.z)) * q.xy;
      return q + neck;
    }`;
  const box = (p: Part) => ({ lo: { value: new T.Vector3(...p.min as [number, number, number]) }, span: { value: new T.Vector3(...p.size as [number, number, number]) } });

  /** the lowest edge of the cloth that swings, as he stood when he was dressed */
  const hemOf = (p: Part): number => { const at = p.geometry.getAttribute('position'), m = p.geometry.getAttribute('moved'); let y = 9; for (let i = 0; i < at.count; i++) if (m.getW(i) < -.02) y = Math.min(y, at.getY(i)); return p.min[1]! + y * p.size[1]!; };

  const headOf = (w: Who | undefined): T.IUniform<T.Matrix4> => (w === 'dantes' || w === 'darchiac' ? { get value(): T.Matrix4 { return s.men[w].bones.value[2]!; }, set value(_: T.Matrix4) { /* his */ } } : { value: new T.Matrix4() });

  function solid(p: Part): T.Material {
    const walks = p.bones !== undefined, falls = p.name === 'greatcoat';
    const who = heads[p.name as Who] ?? { turn: { value: new T.Vector3() }, neck: { value: new T.Vector3() }, chest: { value: 0 } };
    return new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: { ...box(p), ...who, time: s.time, gust: s.gust, ...(walks ? { bone: s.men[p.name as 'dantes'].bones, legs: s.men[p.name as 'dantes'].legs, hem: { value: hemOf(p) } } : {}), settled: s.settled, mid: { value: COAT }, spine: { value: spine(f) }, map: { value: f.light[p.name as keyof Files['light']] }, range: { value: f.place.ranges[p.name] }, lying: { value: p.name === 'greatcoat' || p.name === 'second' ? 1 : 0 } },
      vertexShader: /* glsl */ `
        attribute float extra; uniform vec3 lo, span; uniform float time, gust; varying vec2 vUv; varying vec3 vN, vP, vR; varying float vFace, vSkin;
        attribute vec4 moved; ${walks ? `attribute vec4 bones, weights; uniform mat4 bone[${BONES.length}]; uniform float hem; ${ROUND_LEGS}` : ''}
        ${falls ? 'uniform float settled; uniform vec2 mid, spine;' : ''}
        ${HEAD}
        void main() {
          vec3 p = lo + position * span, n = moved.xyz; float m = moved.w;
          vUv = uv; vR = p; vSkin = extra;
          float w = max(0., m), flap = max(0., -m), low = p.y;
          /* every layer goes out from the spine together, or the lining would come through the cape */
          p += normalize(vec3(p.x - neck.x, .001, p.z - neck.z)) * (chest * .5 + .5) * (1. - w) * smoothstep(.55, .25, distance(p.y, neck.y - .22)) * .0045;
          p = headed(p, w);
          float ph = p.y * 7. + p.x * 5. - time * 5.2;
          p.xz += vec2(${WIND.x}, ${WIND.y}) * flap * flap * gust * (.013 * sin(ph) + .009 * sin(ph * 2.3 + p.z * 9.) + .014);
          ${walks ? 'mat4 b = bone[int(bones.x)] * weights.x + bone[int(bones.y)] * weights.y + bone[int(bones.z)] * weights.z + bone[int(bones.w)] * weights.w; p = (b * vec4(p, 1.)).xyz; n = mat3(b) * n; if (flap > .02) p = cleared(p, normalize(n), .116); else if (m == 0. && low < hem + .22) p = tucked(p, .72 * smoothstep(hem - .035, hem + .055, low));' : ''}
          ${falls ? /* glsl */ `if (settled < 1.) {                     /* the air goes out from under it: the middle first, then the edges */
            float k = settled * settled * (3. - 2. * settled), far = length(p.xz - mid);
            vec2 d = p.xz - mid, side = vec2(-spine.y, spine.x);                 /* it comes folded along its length, as it hung, and falls open */
            p.xz = mix(mid + spine * dot(d, spine) * .92 + side * dot(d, side) * .40, p.xz, k); p.y += (1. - k) * (.40 + .07 * smoothstep(.0, .9, far) + .05 * sin(p.x * 7. + p.z * 5. + settled * 6.));
          }` : ''}
          vN = n; vP = p; vFace = w;
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
        }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D map; uniform float range, lying${falls ? ', settled' : ''}; varying vec2 vUv; varying vec3 vN, vP, vR; varying float vFace, vSkin;
        ${SKY} ${HASH}
        /* pores, and between them the net of fine lines: how deep it is at a place of the head, metres */
        float grain(vec3 p, vec3 k) {
          vec2 u = k.x > k.z ? p.zy : p.xy; if (k.y > max(k.x, k.z)) u = p.xz;
          float a = noise(u * 1150.), b = noise(u * 620. + 7.);
          return -smoothstep(.58, .86, a) * .9 + b * .8 + noise(u * 2300.) * .25;
        }
        void main() {
          vec3 c = pow(texture2D(map, vUv).rgb, vec3(${gamma})) * range;
          vec3 to = vP - cameraPosition; float far = length(to); to /= far;
          vec3 n = normalize(vN); n *= -sign(dot(n, to) + 1e-5);
          if (vSkin > .5) {
            float near = smoothstep(2.6, .7, far) * smoothstep(.004, .03, dot(c, vec3(.33))); vec3 k = abs(normalize(cross(dFdx(vR), dFdy(vR))));
            float h = grain(vR, k), hx = dFdx(h), hy = dFdy(h);
            vec3 px = dFdx(vP), py = dFdy(vP), rx = cross(py, n), ry = cross(n, px); float det = dot(px, rx);
            vec3 slope = sign(det) * (hx * rx + hy * ry) * .00016;
            vec3 m_ = normalize(abs(det) * n - slope);
            n = normalize(mix(n, m_, near * step(1e-12, abs(det))));
            /* blood under it, uneven; the frost has burnt it here and there */
            vec2 u = k.x > k.z ? vR.zy : vR.xy; float spot = noise(u * 95.) * .6 + noise(u * 260. + 3.) * .4 - .5;
            c *= 1. + near * (spot * vec3(.10, .26, .24) + (h - .3) * .10);
            /* cold skin has a dry shine, broken by the pores */
            vec3 g = reflect(to, n); c += dusk(vec3(g.x, abs(g.y), g.z)) * (.010 + .10 * pow(1. - max(0., -dot(n, to)), 4.)) * (.55 + .9 * h) * near;
          }
          /* nap and skin catch the sky at a glance */
          float f = pow(1. - max(0., -dot(n, to)), 4.);
          vec3 r = reflect(to, n); r.y = abs(r.y);
          c *= mix(1.22, 1., lying);
          /* nap against the light: the edge that looks to the glow is warm, the one that looks up is blue; not in a fold */
          float open_ = smoothstep(.0004, .006, dot(c, vec3(.33)));
          vec3 rim = normalize(n + vec3(0., .12, 0.));
          c += dusk(vec3(rim.x, max(rim.y, .015), rim.z)) * pow(1. - max(0., -dot(n, to)), 2.2) * open_ * mix(.085, .03, lying) * (1. - vFace * .7);
          c += dusk(r) * f * mix(.055, .040, lying) * smoothstep(-.3, .3, n.y + .25);
          ${falls ? /* glsl */ `
          /* the snow that flew up as it fell has come down on it: a dusting, thick in some places, none in others, and it slides off what is steep */
          float dust = 0., much = smoothstep(.45, .78, noise(vP.xz * 3.1 + 4.) * .5 + noise(vP.xz * 9.7) * .3 + noise(vP.xz * 41.) * .2) * smoothstep(.55, .9, n.y) * smoothstep(.4, 1., settled);
          if (much > 0.) for (int i = 0; i < 3; i++) {
            float size = i == 0 ? 210. : i == 1 ? 390. : 95.; vec2 q = vP.xz * size + float(i) * 17.3, id = floor(q); float r = hash(id), k = i == 2 ? .07 : i == 1 ? .42 : .22;
            vec2 o = fract(q) - .5 - (vec2(hash(id + 3.), hash(id + 7.)) - .5) * .5; o *= vec2(.8 + r, 1.7 - r);
            dust = max(dust, step(1. - much * k, r) * smoothstep(.42, .20, length(o) + (noise(q * 5.) - .5) * .35) * smoothstep(9., 2., far * size / 210.));
          }
          c = mix(c, dusk(vec3(n.x, .8, n.z)) * (.42 + .16 * n.y), max(dust * (.45 + .5 * much), much * much * .42 * (.5 + noise(vP.xz * 230.))));` : ''}
          gl_FragColor = vec4(aired(c, vP - cameraPosition, far), 1.);
        }`,
    });
  }

  /** where he breathes, as he was drawn */
  const mouthOf = (w: Who): T.Vector3 => { const { eyes: e, way } = f.place.people[w]; return new T.Vector3(e[0]! + Math.sin(way) * .012, e[1]! - .070, e[2]! + Math.cos(way) * .012); };

  function hair(p: Part): T.Material {
    const eye = p.kind === 'eye';
    return new T.ShaderMaterial({
      side: T.DoubleSide, uniforms: { ...box(p), ...heads[p.who!], carry: headOf(p.who), range: { value: p.range }, head: { value: p.head }, time: s.time, gust: s.gust, mouth: { value: mouthOf(p.who!) } },
      vertexShader: /* glsl */ `
        attribute vec4 lit; uniform vec3 lo, span; uniform mat4 carry; uniform float head, time, gust; uniform vec3 mouth; varying vec4 vC; varying vec3 vP; varying float vRime;
        ${HEAD}
        void main() {
          vec3 p = lo + position * span; vRime = smoothstep(.105, .035, distance(p, mouth));
          ${eye ? '' : `float t = lit.a * lit.a, ph = p.x * 31. + p.y * 17. - time * 6.5;
          p.xz += vec2(${WIND.x}, ${WIND.y}) * t * gust * (.0035 + .0030 * sin(ph) + .002 * sin(ph * 2.7)) * (head > .5 ? .8 : 1.7);`}
          p = (carry * vec4(headed(p, head), 1.)).xyz;
          vC = lit; vP = p;
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
        }`,
      fragmentShader: /* glsl */ `
        uniform float range; varying vec4 vC; varying vec3 vP; varying float vRime;
        ${SKY} ${HASH}
        void main() {
          vec3 c = pow(vC.rgb, vec3(${gamma})) * range, to = vP - cameraPosition; float far = length(to);
          ${eye ? '' : /* glsl */ `c += dusk(normalize(vec3(to.x, .10 * far, to.z))) * vC.a * vC.a * .010;                /* the ends of the hairs let the glow through */
          /* his breath has frozen on them, more at the tips */
          c = mix(c, vec3(.20, .235, .32), vRime * smoothstep(.35, 1., vC.a) * (.25 + .6 * hash(floor(vC.rg * 90.))) * .55);`}
          ${eye ? /* glsl */ `
          vec3 n = normalize(cross(dFdx(vP), dFdy(vP))); n *= -sign(dot(n, to));
          vec3 r = reflect(to / far, n); float up = max(r.y, 0.);
          c += dusk(vec3(r.x, up, r.z)) * (.035 + .5 * pow(1. - max(0., -dot(n, to / far)), 5.));
          c += vec3(.55, .60, .70) * smoothstep(.93, .985, dot(r, normalize(vec3(-.35, .55, .75))));` : ''}
          gl_FragColor = vec4(aired(c, to, far), 1.);
        }`,
    });
  }

  const wood = (p: Part): T.Material => {
    const card = p.kind === 'needles';
    return new T.ShaderMaterial({
      side: T.DoubleSide, alphaToCoverage: card,
      uniforms: { ...box(p), range: { value: p.range }, time: s.time, gust: s.gust, at: { value: new T.Vector3(...(p.at ?? [0, 0, 0]) as [number, number, number]) }, map: { value: f.needles }, still: { value: p.name === 'road' ? 0 : 1 } },
      vertexShader: /* glsl */ `
        attribute float extra; attribute vec4 lit; uniform vec3 lo, span, at; uniform float time, gust, still; varying vec4 vC; varying vec3 vP; varying vec2 vUv;
        void main() {
          vec3 p = lo + position * span; vC = lit; ${card ? 'vUv = uv;' : 'vUv = vec2(0.);'}
          float own = at.x * 1.7 + at.z * 2.3, h = extra * 11.;
          float lean = still * gust * (.0032 * h * h) * (1. + .55 * sin(time * 1.15 + own) + .28 * sin(time * 2.9 + own * 1.7));
          p.xz += vec2(${WIND.x}, ${WIND.y}) * min(lean, h * .2);
          float r = length(p.xz - at.xz);
          float q = p.x * 2.1 + p.z * 1.7 + p.y * 1.3 + own;
          p += still * gust * r * vec3(.0075 * sin(time * 3.7 + q * 2.), .011 * sin(time * 2.9 + q * 1.6), .0075 * cos(time * 3.3 + q * 2.3));
          vP = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
        }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D map; uniform float range; varying vec4 vC; varying vec3 vP; varying vec2 vUv;
        ${SKY}
        void main() {
          vec3 c = pow(vC.rgb, vec3(${gamma})) * range, to = vP - cameraPosition; float far = length(to), a = 1.;
          ${card ? /* glsl */ `
          vec4 t = texture2D(map, vUv);
          float cover = t.a * (1. + max(0., log2(max(length(dFdx(vUv * 1024.)), length(dFdy(vUv * 1024.))))) * .32);
          a = clamp((cover - .42) / max(fwidth(cover), .06) + .5, 0., 1.);
          if (a < .04) discard;
          float snow = smoothstep(.16, .34, t.g * vC.a);
          c *= mix(vec3(.030, .050, .031) * (.5 + 1.1 * t.r), vec3(.80, .85, .92), snow);` : ''}
          gl_FragColor = vec4(aired(c, to, far), a);
        }`,
    });
  };

  function snow(): T.Material {
    const men = [s.men.dantes, s.men.darchiac, s.men.me];
    return new T.ShaderMaterial({
      uniforms: {
        bare: { value: f.light.bare }, way: { value: f.light.way }, lain: { value: f.light.laid }, range: { value: new T.Vector3(f.place.ranges.bare, f.place.ranges.way, f.place.ranges.laid) }, rect: { value: new T.Vector4(...f.place.ground.rect as [number, number, number, number]) },
        grain: { value: crust() }, trace: s.trace, laid: s.laid, whole: s.whole, coat: { value: COAT }, time: s.time, gust: s.gust,
        feet: { value: men.flatMap((m) => m.feet.value) }, hips: { value: men.map((m) => m.hips.value) } },
      vertexShader: /* glsl */ `
        attribute vec3 high; attribute vec4 leanA, leanB; uniform float laid, whole; uniform vec2 coat;
        varying vec2 vUv; varying vec4 vS; varying vec3 vP, vK;
        ${TRACE}
        void main() {
          vec4 t = traced(position.xy), a = leanA / (1.004 - abs(leanA)); vec2 b = leanB.xy / (1.004 - abs(leanB.xy));
          float L = laid * max(whole, smoothstep(1.62, 1.22, distance(position.xy, coat)));
          vec3 p = vec3(position.x, mix(high.x, high.y, t.r) + (high.z - high.y) * L - (t.g - .1) * .5 * (1. - t.r * .85), position.y);
          vUv = uv; vP = p; vK = vec3(L, high.y - high.x, 0.); vS = vec4(mix(a.xy, a.zw, t.r) + (b - a.zw) * L, 0., 0.);
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
        }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D bare, way, lain, grain; uniform vec3 range; uniform vec4 rect; uniform float time, gust; uniform vec4 feet[6]; uniform vec3 hips[3]; varying vec2 vUv; varying vec4 vS; varying vec3 vP, vK;
        ${SKY} ${BATHED} ${HASH} ${TRACE}
        /* the crust's own slopes, worked out once (crust()); two layers of unlike size, so that they never repeat together */
        vec2 grains(vec2 p) { return ((texture2D(grain, p / .64).rg - .5) * .72 + (texture2D(grain, vec2(p.y, -p.x) / .8765 + .37).rg - .5) * .60) * 2.; }
        void main() {
          vec3 to = vP - cameraPosition; float far = length(to);
          vec4 t = traced(vP.xz);
          vec3 c = mix(pow(texture2D(bare, vUv).rgb, vec3(${gamma})) * range.x, pow(texture2D(way, vUv).rgb, vec3(${gamma})) * range.y, t.r);
          vec2 q0 = (vUv - rect.xy) / rect.zw, q1 = smoothstep(vec2(.0), vec2(.05), q0) * smoothstep(vec2(1.), vec2(.95), q0);
          if (vK.x * q1.x * q1.y > 0.) c = mix(c, pow(texture2D(lain, q0).rgb, vec3(${gamma})) * range.z, vK.x * q1.x * q1.y);
          /* what feet have done since the light was reckoned: the slopes of it, and how much sky is left down in a hole */
          float e0 = ${FIELD.dx.toFixed(3)}, keep = .5 * (1. - t.r * .85);
          vec4 tx = traced(vP.xz + vec2(e0, 0.)) - traced(vP.xz - vec2(e0, 0.)), tz = traced(vP.xz + vec2(0., e0)) - traced(vP.xz - vec2(0., e0));
          vec2 own = (vec2(tx.r, tz.r) * vK.y - vec2(tx.g, tz.g) * keep) / (2. * e0);
          vec3 v = to / far, n0 = normalize(vec3(-vS.x, 1., -vS.y)), n = normalize(vec3(-vS.x - own.x, 1., -vS.y - own.y));
          float hole = max(0., t.g - .1) * keep;
          /* down in a hole the far lip stands before the glow: its walls are lit by snow, not by the sky's edge */
          float steep = smoothstep(.35, 1.5, length(own));
          c *= mix(bathed(n) / bathed(n0), vec3(.70, .80, .95), steep * .72) * mix(vec3(1.), vec3(.40, .47, .58), smoothstep(.0, .27, hole)) * (1. - .10 * min(1., length(own)));
          /* he who walks keeps the sky off the snow round him, and each boot off its own bed */
          for (int i = 0; i < 3; i++) { float dh = length(vP.xz - hips[i].xz) + max(0., hips[i].y - vP.y - 1.6) * 9. + max(0., -hips[i].y - 3.) * 9.; c *= 1. - .34 * exp(-dh * dh / .11) - .15 * exp(-dh * dh / .75); }
          for (int i = 0; i < 6; i++) { float d = length((vP - feet[i].xyz) * vec3(1., .5, 1.)); c *= 1. - .62 * exp(-d * d / .013) * exp(-feet[i].w * 9.); }
          float near = smoothstep(9., 1.2, far);
          /* grains and small crumbs: they turn a little to the glow or to the blue; on a steep wall they are laid from the side */
          vec2 g = vec2(0.);
          if (near > 0.) {
            vec3 k = abs(n); k = max(k - .2, 0.); k /= k.x + k.y + k.z;
            g = grains(vP.xz) * k.y;
            if (k.y < .97) { vec2 a = grains(vP.zy) * k.x, b = grains(vP.xy) * k.z; g += vec2(b.x, a.x) + (a.y + b.y) * .6; }
            g *= near * (1. + .8 * t.b * (1. - t.r)) * mix(.45, 1., smoothstep(.35, .85, n.y));
          }
          float warm = dot(g, vec2(-.26, .97)), blue = -length(g) * .25;
          c *= 1. + (warm + blue) * vec3(1.25, .85, .62);
          /* the wind carries dry snow low over the crust in streaks that split and close again */
          vec2 w = vec2(dot(vP.xz, vec2(${WIND.x}, ${WIND.y})), dot(vP.xz, vec2(-${WIND.y}, ${WIND.x})));
          float swing = noise(vec2(w.x * .22 - time * .5, w.y * .3)) * 1.6;
          float st = noise(vec2(w.x * .55 - time * 2.7, w.y * 2.6 + swing)) * .62 + noise(vec2(w.x * 1.5 - time * 4.6, w.y * 7. + swing * 2.)) * .38;
          float gustier = smoothstep(.35, .8, noise(vec2(w.x * .09 - time * .42, w.y * .11 + 4.)));
          float veil = smoothstep(.50, .86, st) * gustier * gust * smoothstep(1.5, 5., far) * smoothstep(120., 30., far) * smoothstep(-.1, .25, n.y - .72);
          c = mix(c, dusk(normalize(vec3(v.x, .35, v.z))) * .50 + vec3(.02, .02, .025), veil * .34);
          /* a flat crystal here and there throws the glow back */
          vec2 q = vP.xz * 190.; vec2 id = floor(q);
          float r = hash(id + 11.), face = hash(id + 77.);
          float tw = smoothstep(.9975, 1., r) * smoothstep(.055, .0, abs(fract(face * 7. + dot(v, vec3(3.1, 5.3, 2.7)) * 1.7) - .5)) * smoothstep(7., 1.5, far);
          c += vec3(1., .72, .5) * tw * .55 * smoothstep(.6, .1, length(fract(q) - .5));
          float graze = pow(1. - max(0., -dot(n, v)), 5.);
          c += dusk(vec3(v.x, .06, v.z)) * graze * .055;
          gl_FragColor = vec4(aired(c, to, far), 1.);
        }`,
    });
  }
  /** his own clothes and hands: no light was reckoned for them, he turns and walks; the sky's own is taken from where each thread looks */
  const mine = { undone: { value: 9 }, tuck: { value: 0 }, chin: { value: 0 }, slip: { value: 0 }, at: { value: new T.Vector3() }, right: { value: new T.Vector3(-1, 0, 0) }, ahead: { value: new T.Vector3(0, 0, 1) }, shut: { value: new T.Vector4() }, row: { value: new T.Vector4(0, 0, 1, 0) }, hang: { value: 0 }, hold: { value: new T.Matrix4() }, sway: { value: new T.Vector2() } };
  function own(p: Part): T.Material {
    const coat = p.name === 'coat', hands = p.name === 'body-hands', frock = p.name === 'frock';
    return new T.ShaderMaterial({
      side: T.DoubleSide, uniforms: { ...box(p), ...mine, legs: s.men.me.legs, bone: s.men.me.bones, range: { value: p.range }, time: s.time, gust: s.gust },
      vertexShader: /* glsl */ `
        attribute float extra; attribute vec4 moved, lit, bones, weights; ${hands ? 'attribute vec4 grip; uniform float' : 'uniform float'} time, gust, undone, slip, tuck; ${hands ? 'uniform vec4 shut, row;' : ''} uniform vec3 lo, span, at, right, ahead; uniform mat4 bone[${BONES.length}];
        varying vec3 vN, vP, vR; varying vec4 vC; varying float vA;
        ${coat || frock ? ROUND_LEGS : ''}
        ${coat ? 'uniform float hang; uniform mat4 hold; uniform vec2 sway;' : ''}
        void main() {
          vec3 p = lo + position * span, n = moved.xyz; vR = p; float open_ = 0.;
          ${coat ? /* glsl */ `
          /* undone from the top: each front falls back to its own side */
          float s = moved.w; open_ = smoothstep(undone, undone + .15, p.y) * abs(s);
          p.x += sign(s) * open_ * (.052 + .05 * smoothstep(1.0, .4, p.y)); p.z -= open_ * (.030 + .02 * gust * sin(time * 3. + p.y * 4.));
          n = normalize(n + vec3(sign(s) * open_ * -.5, 0., 0.));
          /* the end of a sleeve is worn soft: it turns in, lies on the wrist and is not cut by a ruler */
          float end_ = smoothstep(.40, .0, (lit.a - .25) / .75); if (abs(p.x) > .02 && end_ > 0.) p += -n * end_ * end_ * (.004 + .003 * sin(p.x * 83. + p.z * 61.) + .002 * sin(p.y * 170.)) - vec3(0., .006 * max(0., n.y) * end_ * end_, 0.) + vec3(1., 0., .6) * .008 * end_ * end_ * sin(p.z * 95. + p.y * 40.);` : ''}
          ${frock ? 'p -= normalize(n + 1e-5) * tuck * mix(.012, .045, smoothstep(1.15, .85, p.y)); p.xz = mix(p.xz, vec2(p.x * .80, p.z * .80), tuck * smoothstep(1.05, .75, p.y));' : ''}
          ${hands ? `if (p.x < 0.) {                    /* the fingers close one after another, the first finger first */
            float at_ = clamp((.030 - dot(row, vec4(p, 1.))) / .020, 0., 3.); vec4 near_ = max(vec4(0.), 1. - abs(at_ - vec4(0., 1., 2., 3.)));
            p += grip.xyz * .1 * dot(shut, near_);
          }` : ''}
          ${coat ? /* glsl */ `/* a cuff goes with the forearm: the hand turns inside it */
          vec4 bw = bones; for (int i = 0; i < 4; i++) if (abs(bw[i] - ${BONES.indexOf('handL')}.) < .5 || abs(bw[i] - ${BONES.indexOf('handR')}.) < .5) bw[i] -= 1.;` : 'vec4 bw = bones;'}
          mat4 b = bone[int(bw.x)] * weights.x + bone[int(bw.y)] * weights.y + bone[int(bw.z)] * weights.z + bone[int(bw.w)] * weights.w;
          ${coat ? `vec3 hung = (bone[${BONES.indexOf('pelvis')}] * vec4(p, 1.)).xyz;` : ''}
          p = (b * vec4(p, 1.)).xyz; n = mat3(b) * n;
          ${coat || frock ? `if (vR.y < .93 && vR.y > ${frock ? '.62' : '.0'} && abs(vR.x) < .27) p = cleared(p, normalize(n), ${coat ? '.118' : '.10'});` : ''}
          ${coat ? /* glsl */ `if (vR.y < .95) {                        /* what no knee pushes hangs by its own weight: the loose edge in front lags, falls in and creases */
            vec3 off = p - hung; float low = smoothstep(.95, .35, vR.y), front = smoothstep(.0, .10, vR.z), lip = smoothstep(.20, .02, abs(vR.x - .02)) * front, far_ = min(length(off), .4);
            p -= off * low * lip * .58; p.y -= far_ * low * lip * .10;
            float w = sin(vR.x * 31. + vR.y * 7.) + .5 * sin(vR.x * 58. - vR.y * 11. + 1.); p += normalize(n) * w * far_ * low * front * .045; n = normalize(n + vec3(cos(vR.x * 31. + vR.y * 7.), 0., 0.) * far_ * low * front * 1.6);
          }` : ''}
          ${coat ? /* glsl */ `if (slip > 0.) {                          /* off the shoulders, back and down to the right hand */
            vec3 q = p - at; float a = slip * 1.15, x = dot(q, right), z = dot(q, ahead);
            float side = smoothstep(.25, -.25, x) * (1. - slip) * .4;
            vec2 r = mat2(cos(a), -sin(a), sin(a), cos(a)) * vec2(x, z);
            q = right * (r.x * (1. - .45 * slip) + .34 * slip - side * slip) + ahead * (r.y * (1. - .3 * slip) - .42 * slip) + vec3(0., q.y * (1. - .15 * slip) - .62 * slip * slip, 0.);
            p = at + q;
          }
          if (hang > 0.) {                          /* empty, by the collar: the shoulders fall in, the skirts swing after the hand */
            float d = clamp((1.60 - vR.y) / 1.3, 0., 1.);
            vec3 q = vec3(vR.x * mix(.26, .74, smoothstep(0., .30, d)), vR.y - 1.60, vR.z * mix(.30, .62, smoothstep(0., .5, d)));
            q.xz += sway * d * d + gust * d * d * vec2(.016 * sin(time * 5. + vR.x * 8.), .022 * sin(time * 4.2 + vR.x * 11.));
            p = mix(p, (hold * vec4(q, 1.)).xyz, hang); n = normalize(mix(n, mat3(hold) * moved.xyz, hang));
          }` : ''}
          vN = n; vP = p; vC = lit; vA = extra * (1. - .3 * open_);
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
        }`,
      fragmentShader: /* glsl */ `
        uniform float range, chin${coat ? ', slip, hang' : ''}; varying vec3 vN, vP, vR; varying vec4 vC; varying float vA;
        ${SKY} ${BATHED} ${HASH}
        void main() {
          /* he looks past his own collar */
          ${coat ? 'if (slip > .01 && hang < .01 && vP.y > cameraPosition.y - .30) discard;' : ''}
          if (chin > .02 && vR.y > 1.505 + .045 * smoothstep(-.04, .10, -vR.z) && abs(vR.x) < .19) discard;
          vec3 c = pow(vC.rgb, vec3(${gamma})) * range, to = vP - cameraPosition; float far = length(to); to /= far;
          ${frock ? 'c = vC.a < .26 ? vec3(.010, .009, .011) : vC.a < .295 ? vec3(.30, .022, .016) : c;' : ''}
          vec3 n = normalize(vN); n *= -sign(dot(n, to) + 1e-5);
          /* the weave and the nap, close by */
          float close = smoothstep(1.7, .25, far); vec3 k = abs(n);
          vec2 u = k.x > k.z ? vR.zy : vR.xy;
          float weave = sin(u.x * 2100.) * sin(u.y * 2100.) * .5 * smoothstep(.5, .2, far) * .6 + (noise(u * 420.) - .5) * .8 + (noise(u * 60.) - .5) * .6;
          c *= 1. + weave * .24 * close;
          c *= bathed(n) * (.10 + .90 * vA) * vec3(.82, .92, 1.06);
          vec3 rim = normalize(n + vec3(0., .12, 0.));
          c += dusk(vec3(rim.x, max(rim.y, .015), rim.z)) * pow(1. - max(0., -dot(n, to)), 2.4) * .05 * vA;
          gl_FragColor = vec4(c, 1.);
        }`,
    });
  }
  return { heads, solid, hair, wood, snow, own, mine };
}

/** the wood on the skyline: pictures of our own trees (tools/duel/bake.py far), each turned to the eye */
export function skyline(f: Files, s: Shared, ground: (x: number, z: number) => number): T.Mesh {
  let seed = 1837;
  const rand = (): number => { seed = Math.imul(seed ^ (seed >>> 15), 2246822519) + 0x9e3779b9 | 0; const t = Math.imul(seed ^ (seed >>> 13), 3266489917); return ((t ^ (t >>> 16)) >>> 0) / 4294967296; };
  const at: number[] = [], pick: number[] = [], heights = [9, 7.4, 10.5, 6, 8.6, 9, 11.5, 3.2];
  const put = (x: number, z: number, k: number, size: number): void => { const h = heights[k]! * 1.04 * size; at.push(x, ground(x, z) - .25, z, h); pick.push(k, rand() < .5 ? 1 : 0, .82 + rand() * .3, rand()); };
  const wild = [0, 1, 3, 4, 0, 1, 4, 3, 2, 0, 4, 6, 1, 5];
  for (let i = 0; i < 2600; i++) {
    const a = (rand() * 2 - 1) * Math.PI, open = Math.abs(a - .30) < .62;
    /* towards the glow the fields run far to a low dark line; to the sides and behind the wood stands nearer */
    const d = open ? 330 + 210 * rand() + 60 * Math.sin(a * 9) : 25 + 290 * rand() ** 1.8;
    const clump = Math.sin(a * 23 + 1.3) + Math.sin(a * 41 + d * .05) + .8 * Math.sin(a * 71 + 2);
    if (clump < (open ? -.9 : -.6) + rand() * .8) continue;
    put(Math.sin(a) * d, -Math.cos(a) * d, wild[Math.floor(rand() * wild.length)]!, (open ? .55 : .75) + rand() * .6);
  }
  for (let i = 0; i < 90; i++) { const a = -.1 + rand() * .95, d = 26 + rand() * 60; put(Math.sin(a) * d, -Math.cos(a) * d, 7, .4 + rand() * .6); }
  const g = new T.InstancedBufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array([-.25, 0, 0, .25, 0, 0, .25, 1, 0, -.25, 1, 0]), 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  /* far ones first, so that the near lie over them */
  const order = pick.map((_, i) => i).filter((i) => i % 4 === 0).map((i) => i / 4).sort((p, q) => Math.hypot(at[q * 4]!, at[q * 4 + 2]!) - Math.hypot(at[p * 4]!, at[p * 4 + 2]!));
  g.setAttribute('at', new T.InstancedBufferAttribute(new Float32Array(order.flatMap((i) => at.slice(i * 4, i * 4 + 4))), 4));
  g.setAttribute('pick', new T.InstancedBufferAttribute(new Float32Array(order.flatMap((i) => pick.slice(i * 4, i * 4 + 4))), 4));
  g.instanceCount = order.length;
  const m = new T.Mesh(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { map: { value: f.far }, range: { value: f.place.ranges.far }, time: s.time, gust: s.gust },
    vertexShader: /* glsl */ `
      attribute vec4 at, pick; uniform float time, gust; varying vec2 vUv; varying vec3 vP; varying float vK;
      void main() {
        vec2 to = normalize(at.xz - cameraPosition.xz), side = vec2(-to.y, to.x);
        vec3 p = vec3(at.x, at.y + position.y * at.w, at.z);
        p.xz += side * position.x * at.w * (pick.y > .5 ? -1. : 1.);
        p.xz += vec2(${WIND.x}, ${WIND.y}) * position.y * position.y * gust * .16 * (1. + .6 * sin(time * 1.2 + pick.w * 40.));
        vUv = vec2((pick.x + position.x * 2. + .5) / 8., position.y); vP = p; vK = pick.z;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D map; uniform float range; varying vec2 vUv; varying vec3 vP; varying float vK;
      ${SKY}
      void main() {
        vec4 t = texture2D(map, vUv); if (t.a < .02) discard;
        vec3 to = vP - cameraPosition;
        gl_FragColor = vec4(aired(pow(t.rgb, vec3(${f.place.gamma.toFixed(2)})) * range * vK * .52, to, length(to)), t.a);
      }`,
  }));
  m.frustumCulled = false; m.renderOrder = -10;
  return m;
}
