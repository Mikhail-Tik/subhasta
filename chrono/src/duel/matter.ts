import * as T from 'three';
import type { Files, Part, Who } from './load';
import { BONES } from './gait';
import { FIELD } from './ground';
import { BATHED, SKY } from './sky';

/* Everything here carries its colour and its light together, reckoned in Blender (tools/duel/bake.py). The page only moves things a little,
   lets the sky glance off them and puts the air between. */
const HASH = /* glsl */ `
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
  /** his coat while it hangs from the hand and flies: 0 held … 1 lying; its place in the hand; how it swings */
  coat: { fly: T.IUniform<number>; hold: T.IUniform<T.Matrix4>; sway: T.IUniform<T.Vector2> };
}
const body = (): Body => ({ legs: { value: Array.from({ length: 6 }, () => new T.Vector3(0, -9, 0)) }, bones: { value: BONES.map(() => new T.Matrix4()) }, feet: { value: [new T.Vector4(0, -9, 0, 9), new T.Vector4(0, -9, 0, 9)] }, hips: { value: new T.Vector3(0, -9, 0) } });
export const shared = (trace: T.Texture): Shared => ({ time: { value: 0 }, gust: { value: 1 }, men: { dantes: body(), darchiac: body(), me: body() }, trace: { value: trace }, laid: { value: 0 }, whole: { value: 0 }, coat: { fly: { value: 1 }, hold: { value: new T.Matrix4() }, sway: { value: new T.Vector2() } } });
/** a knee that comes up pushes the skirts before it and is not seen through them */
const ROUND_LEGS = /* glsl */ `
  uniform vec3 legs[6];
  vec3 cleared(vec3 p, vec3 n, float r) {
    for (int i = 0; i < 6; i++) { if (i == 2 || i == 5) continue;
      vec3 a = legs[i], d = legs[i + 1] - a; float k = clamp(dot(p - a, d) / dot(d, d), 0., 1.); vec3 v = p - (a + d * k); float l = length(v), w = r * (i == 0 || i == 3 ? smoothstep(-.1, .55, k) * (1. - .12 * k) : .74 - .12 * k);
      if (l < w) { vec3 o = normalize(v + n * w * .9); p += o * (w - l) ; }
    }
    return p;
  }`;
/** the snow under a place, as the web's own shader finds it */
export const TRACE = /* glsl */ `
  uniform sampler2D trace;
  vec4 traced(vec2 p) { return texture2D(trace, (p - vec2(${FIELD.x0.toFixed(3)}, ${FIELD.z0.toFixed(3)})) / vec2(${(FIELD.nx * FIELD.dx).toFixed(3)}, ${(FIELD.nz * FIELD.dx).toFixed(3)})); }`;
/** the wind comes from the left and from ahead (north-west over the gulf): its way over the ground, x and z */
export const WIND = new T.Vector2(.80, .60);

/** where his coat lies, x and z (tools/duel/ground.py, COAT) */
export const COAT = new T.Vector2(.90, -3.42);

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

  const headOf = (w: Who | undefined): T.IUniform<T.Matrix4> => (w === 'dantes' || w === 'darchiac' ? { get value(): T.Matrix4 { return s.men[w].bones.value[2]!; }, set value(_: T.Matrix4) { /* his */ } } : { value: new T.Matrix4() });

  function solid(p: Part): T.Material {
    const walks = p.bones !== undefined, flies = p.held !== undefined;
    const who = heads[p.name as Who] ?? { turn: { value: new T.Vector3() }, neck: { value: new T.Vector3() }, chest: { value: 0 } };
    return new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: { ...box(p), ...who, time: s.time, gust: s.gust, ...(walks ? { bone: s.men[p.name as 'dantes'].bones, legs: s.men[p.name as 'dantes'].legs } : {}), ...s.coat, map: { value: f.light[p.name as keyof Files['light']] }, range: { value: f.place.ranges[p.name] }, lying: { value: p.name === 'greatcoat' || p.name === 'second' ? 1 : 0 } },
      vertexShader: /* glsl */ `
        attribute float extra; uniform vec3 lo, span; uniform float time, gust; varying vec2 vUv; varying vec3 vN, vP; varying float vFace;
        attribute vec4 moved; ${walks ? `attribute vec4 bones, weights; uniform mat4 bone[${BONES.length}]; ${ROUND_LEGS}` : ''}
        varying vec2 vHeld; varying float vCrease;
        ${flies ? 'attribute vec4 held; uniform float fly; uniform mat4 hold; uniform vec2 sway;' : ''}
        ${HEAD}
        void main() {
          vec3 p = lo + position * span, n = moved.xyz; float m = moved.w; vHeld = vec2(1., 0.); vCrease = 1.;
          vUv = uv;
          float w = max(0., m), flap = max(0., -m);
          /* every layer goes out from the spine together, or the lining would come through the cape */
          p += normalize(vec3(p.x - neck.x, .001, p.z - neck.z)) * (chest * .5 + .5) * (1. - w) * smoothstep(.55, .25, distance(p.y, neck.y - .22)) * .0045;
          p = headed(p, w);
          float ph = p.y * 7. + p.x * 5. - time * 5.2;
          p.xz += vec2(${WIND.x}, ${WIND.y}) * flap * flap * gust * (.013 * sin(ph) + .009 * sin(ph * 2.3 + p.z * 9.) + .014);
          ${walks ? 'mat4 b = bone[int(bones.x)] * weights.x + bone[int(bones.y)] * weights.y + bone[int(bones.z)] * weights.z + bone[int(bones.w)] * weights.w; p = (b * vec4(p, 1.)).xyz; n = mat3(b) * n; if (flap > .02) p = cleared(p, normalize(n), .094);' : ''}
          ${flies ? /* glsl */ `if (fly < 1.) {
            /* it hangs by the collar, gathered at the hand and wide at the hem; thrown, the hem touches first */
            vec3 h = held.xyz * 2.; float d = clamp(h.y / 1.38, 0., 1.), side = sign(h.x), x = abs(h.x);
            /* the shoulders fall in under the collar, the skirts hang in long folds that open downwards */
            float w = mix(mix(.05, .34, smoothstep(0., .20, d)), .47, d), fold = h.x * 17. + 1.2 * sin(h.x * 6. + d * 2.4) + d * 1.3 * side, deep = smoothstep(.03, .5, d);
            vec3 q = vec3(h.x * w, -h.y - .10 * x * (1. - d), h.z * (.8 + 1.5 * d) + (.030 + .035 * d) * sin(fold) * deep + .020 * sin(fold * 2.3 + 1.) * deep);
            q.xz += sway * d * d + gust * d * d * vec2(.02 * sin(time * 5. + h.x * 6.), .03 * sin(time * 4.2 + h.x * 9.));
            vCrease = 1. - .55 * deep * (.5 - .5 * sin(fold) * (h.z < 0. ? -1. : 1.));
            vec3 H = (hold * vec4(q, 1.)).xyz, hn = normalize(mat3(hold) * vec3(-cos(fold) * 1.1 * deep + h.x * 1.2, .15, h.z < 0. ? -1. : 1.));
            float k = clamp(fly * 1.4 - (1. - d) * .4, 0., 1.); k = k * k * (3. - 2. * k);
            p = mix(H, p, k); p.y += .30 * sin(3.1416 * k) * (.4 + .6 * d) + .05 * sin(h.x * 11. + time * 9.) * sin(3.1416 * k);
            n = normalize(mix(hn, n, k)); vHeld = vec2(smoothstep(.55, 1., k), held.w);
          }` : ''}
          vN = n; vP = p; vFace = w;
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
        }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D map; uniform float range, lying; varying float vCrease; varying vec2 vUv, vHeld; varying vec3 vN, vP; varying float vFace;
        ${SKY} ${flies ? BATHED : ''}
        void main() {
          vec3 c = pow(texture2D(map, vUv).rgb, vec3(${gamma})) * range;
          vec3 to = vP - cameraPosition; float far = length(to); to /= far;
          vec3 n = normalize(vN); n *= -sign(dot(n, to) + 1e-5);
          ${flies ? /* glsl */ `if (vHeld.x < 1.) {                       /* off the snow its light is the open sky's; the stuff keeps its colour */
            vec3 dye = vHeld.y > 1.5 ? vec3(.30, .022, .016) : vHeld.y > .5 ? vec3(.012, .011, .013) : vec3(.215, .225, .222);
            c = mix(dye * bathed(n) * (.66 + .28 * n.y) * vCrease, c, vHeld.x);
          }` : ''}
          /* nap and skin catch the sky at a glance */
          float f = pow(1. - max(0., -dot(n, to)), 4.);
          vec3 r = reflect(to, n); r.y = abs(r.y);
          c *= mix(1.22, 1., lying);
          /* nap against the light: the edge that looks to the glow is warm, the one that looks up is blue; not in a fold */
          float open_ = smoothstep(.0004, .006, dot(c, vec3(.33)));
          vec3 rim = normalize(n + vec3(0., .12, 0.));
          c += dusk(vec3(rim.x, max(rim.y, .015), rim.z)) * pow(1. - max(0., -dot(n, to)), 2.2) * open_ * mix(.085, .03, lying) * (1. - vFace * .7);
          c += dusk(r) * f * mix(.055, .040, lying) * smoothstep(-.3, .3, n.y + .25);
          gl_FragColor = vec4(aired(c, vP - cameraPosition, far), 1.);
        }`,
    });
  }

  function hair(p: Part): T.Material {
    const eye = p.kind === 'eye';
    return new T.ShaderMaterial({
      side: T.DoubleSide, uniforms: { ...box(p), ...heads[p.who!], carry: headOf(p.who), range: { value: p.range }, head: { value: p.head }, time: s.time, gust: s.gust },
      vertexShader: /* glsl */ `
        attribute vec4 lit; uniform vec3 lo, span; uniform mat4 carry; uniform float head, time, gust; varying vec4 vC; varying vec3 vP;
        ${HEAD}
        void main() {
          vec3 p = lo + position * span;
          ${eye ? '' : `float t = lit.a * lit.a, ph = p.x * 31. + p.y * 17. - time * 6.5;
          p.xz += vec2(${WIND.x}, ${WIND.y}) * t * gust * (.0035 + .0030 * sin(ph) + .002 * sin(ph * 2.7)) * (head > .5 ? .8 : 1.7);`}
          p = (carry * vec4(headed(p, head), 1.)).xyz;
          vC = lit; vP = p;
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
        }`,
      fragmentShader: /* glsl */ `
        uniform float range; varying vec4 vC; varying vec3 vP;
        ${SKY}
        void main() {
          vec3 c = pow(vC.rgb, vec3(${gamma})) * range, to = vP - cameraPosition; float far = length(to);
          ${eye ? '' : 'c += dusk(normalize(vec3(to.x, .10 * far, to.z))) * vC.a * vC.a * .010;                /* the ends of the hairs let the glow through */'}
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
        trace: s.trace, laid: s.laid, whole: s.whole, coat: { value: COAT }, time: s.time, gust: s.gust,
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
        uniform sampler2D bare, way, lain; uniform vec3 range; uniform vec4 rect; uniform float time, gust; uniform vec4 feet[6]; uniform vec3 hips[3]; varying vec2 vUv; varying vec4 vS; varying vec3 vP, vK;
        ${SKY} ${BATHED} ${HASH} ${TRACE}
        float crust(vec2 p) { return noise(p * 31.) * .5 + noise(p * 83. + 7.) * .32 + noise(p * 211. + 3.) * .18; }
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
          c *= bathed(n) / bathed(n0) * mix(vec3(1.), vec3(.40, .47, .58), smoothstep(.0, .27, hole)) * (1. - .10 * min(1., length(own)));
          /* he who walks keeps the sky off the snow round him, and each boot off its own bed */
          for (int i = 0; i < 3; i++) { float dh = length(vP.xz - hips[i].xz) + max(0., hips[i].y - vP.y - 1.6) * 9. + max(0., -hips[i].y - 3.) * 9.; c *= 1. - .34 * exp(-dh * dh / .11) - .15 * exp(-dh * dh / .75); }
          for (int i = 0; i < 6; i++) { float d = length((vP - feet[i].xyz) * vec3(1., .5, 1.)); c *= 1. - .62 * exp(-d * d / .013) * exp(-feet[i].w * 9.); }
          float near = smoothstep(9., 1.2, far);
          /* grains and small crumbs: they turn a little to the glow or to the blue */
          vec2 g = vec2(0.);
          if (near > 0.) {
            float e = .0035; vec3 k = abs(n); k = max(k - .2, 0.); k /= k.x + k.y + k.z;
            float h = crust(vP.xz) * k.y + crust(vP.zy) * k.x + crust(vP.xy) * k.z;
            vec3 a = vP + vec3(e, 0., 0.), b = vP + vec3(0., 0., e), d = vP + vec3(0., e, 0.);
            g = vec2(crust(a.xz) * k.y + crust(a.zy) * k.x + crust(a.xy) * k.z - h, crust(b.xz) * k.y + crust(b.zy) * k.x + crust(b.xy) * k.z - h);
            g += (crust(d.xz) * k.y + crust(d.zy) * k.x + crust(d.xy) * k.z - h) * .6; g *= .0044 / e * near * (1. + 1.3 * t.b * (1. - t.r));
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
  const mine = { undone: { value: 9 }, tuck: { value: 0 }, slip: { value: 0 }, at: { value: new T.Vector3() }, right: { value: new T.Vector3(-1, 0, 0) }, ahead: { value: new T.Vector3(0, 0, 1) }, shut: { value: 0 } };
  function own(p: Part): T.Material {
    const coat = p.name === 'coat', hands = p.name === 'body-hands', frock = p.name === 'frock';
    return new T.ShaderMaterial({
      side: T.DoubleSide, uniforms: { ...box(p), ...mine, legs: s.men.me.legs, bone: s.men.me.bones, range: { value: p.range }, time: s.time, gust: s.gust },
      vertexShader: /* glsl */ `
        attribute float extra; attribute vec4 moved, lit, bones, weights; ${hands ? 'attribute vec4 grip; uniform float' : 'uniform float'} time, gust, undone, slip, tuck${hands ? ', shut' : ''}; uniform vec3 lo, span, at, right, ahead; uniform mat4 bone[${BONES.length}];
        varying vec3 vN, vP, vR; varying vec4 vC; varying float vA;
        ${coat || frock ? ROUND_LEGS : ''}
        void main() {
          vec3 p = lo + position * span, n = moved.xyz; vR = p; float open_ = 0.;
          ${coat ? /* glsl */ `
          /* undone from the top: each front falls back to its own side */
          float s = moved.w; open_ = smoothstep(undone, undone + .15, p.y) * abs(s);
          p.x += sign(s) * open_ * (.052 + .05 * smoothstep(1.0, .4, p.y)); p.z -= open_ * (.030 + .02 * gust * sin(time * 3. + p.y * 4.));
          n = normalize(n + vec3(sign(s) * open_ * -.5, 0., 0.));` : ''}
          ${frock ? 'p -= normalize(n + 1e-5) * tuck * mix(.012, .045, smoothstep(1.15, .85, p.y)); p.xz = mix(p.xz, vec2(p.x * .80, p.z * .80), tuck * smoothstep(1.05, .75, p.y));' : ''}
          ${hands ? 'p += grip.xyz * .1 * shut * step(p.x, 0.);' : ''}
          mat4 b = bone[int(bones.x)] * weights.x + bone[int(bones.y)] * weights.y + bone[int(bones.z)] * weights.z + bone[int(bones.w)] * weights.w;
          p = (b * vec4(p, 1.)).xyz; n = mat3(b) * n;
          ${coat || frock ? `if (vR.y < .93 && vR.y > ${frock ? '.62' : '.0'} && abs(vR.x) < .27) p = cleared(p, normalize(n), ${coat ? '.118' : '.10'});` : ''}
          ${coat ? /* glsl */ `if (slip > 0.) {                          /* off the shoulders, back and down to the right hand */
            vec3 q = p - at; float a = slip * 1.15, x = dot(q, right), z = dot(q, ahead);
            float side = smoothstep(.25, -.25, x) * (1. - slip) * .4;
            vec2 r = mat2(cos(a), -sin(a), sin(a), cos(a)) * vec2(x, z);
            q = right * (r.x * (1. - .45 * slip) + .34 * slip - side * slip) + ahead * (r.y * (1. - .3 * slip) - .42 * slip) + vec3(0., q.y * (1. - .15 * slip) - .62 * slip * slip, 0.);
            p = at + q;
          }` : ''}
          vN = n; vP = p; vC = lit; vA = extra * (1. - .3 * open_);
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
        }`,
      fragmentShader: /* glsl */ `
        uniform float range; varying vec3 vN, vP, vR; varying vec4 vC; varying float vA;
        ${SKY} ${BATHED} ${HASH}
        void main() {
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
