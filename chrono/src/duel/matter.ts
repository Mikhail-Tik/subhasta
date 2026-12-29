import * as T from 'three';
import type { Files, Part, Who } from './load';
import { SKY } from './sky';
import { BONES } from './tread';

/* Everything here carries its colour and its light together, reckoned in Blender (tools/duel/bake.py). The page only moves things a little,
   lets the sky glance off them and puts the air between. */
const HASH = /* glsl */ `
  float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.);
    return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y); }`;

export interface Shared { time: T.IUniform<number>; gust: T.IUniform<number>; /** the man who walks: his bones, his soles, his hips */ bones: T.IUniform<T.Matrix4[]>; feet: T.IUniform<T.Vector4[]>; hips: T.IUniform<T.Vector3> }
/** the wind comes from the left and from ahead (north-west over the gulf): its way over the ground, x and z */
export const WIND = new T.Vector2(.80, .60);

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

  const headOf = { get value(): T.Matrix4 { return s.bones.value[2]!; } };

  function solid(p: Part): T.Material {
    const walks = p.bones !== undefined;
    const who = heads[p.name as Who] ?? { turn: { value: new T.Vector3() }, neck: { value: new T.Vector3() }, chest: { value: 0 } };
    return new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: { ...box(p), ...who, time: s.time, gust: s.gust, bone: s.bones, map: { value: f.light[p.name as keyof Files['light']] }, range: { value: f.place.ranges[p.name] }, lying: { value: p.name === 'greatcoat' || p.name === 'second' ? 1 : 0 } },
      vertexShader: /* glsl */ `
        attribute float extra; uniform vec3 lo, span; uniform float time, gust; varying vec2 vUv; varying vec3 vN, vP; varying float vFace;
        attribute vec4 moved; ${walks ? `attribute vec4 bones, weights; uniform mat4 bone[${BONES.length}];` : ''}
        ${HEAD}
        void main() {
          vec3 p = lo + position * span, n = moved.xyz; float m = moved.w;
          vUv = uv;
          float w = max(0., m), flap = max(0., -m);
          /* every layer goes out from the spine together, or the lining would come through the cape */
          p += normalize(vec3(p.x - neck.x, .001, p.z - neck.z)) * (chest * .5 + .5) * (1. - w) * smoothstep(.55, .25, distance(p.y, neck.y - .22)) * .0045;
          p = headed(p, w);
          float ph = p.y * 7. + p.x * 5. - time * 5.2;
          p.xz += vec2(${WIND.x}, ${WIND.y}) * flap * flap * gust * (.013 * sin(ph) + .009 * sin(ph * 2.3 + p.z * 9.) + .014);
          ${walks ? 'mat4 b = bone[int(bones.x)] * weights.x + bone[int(bones.y)] * weights.y + bone[int(bones.z)] * weights.z + bone[int(bones.w)] * weights.w; p = (b * vec4(p, 1.)).xyz; n = mat3(b) * n;' : ''}
          vN = n; vP = p; vFace = w;
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
        }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D map; uniform float range, lying; varying vec2 vUv; varying vec3 vN, vP; varying float vFace;
        ${SKY}
        void main() {
          vec3 c = pow(texture2D(map, vUv).rgb, vec3(${gamma})) * range;
          vec3 to = vP - cameraPosition; float far = length(to); to /= far;
          vec3 n = normalize(vN); n *= -sign(dot(n, to) + 1e-5);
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
      side: T.DoubleSide, uniforms: { ...box(p), ...heads[p.who!], carry: p.who === 'dantes' ? headOf : { value: new T.Matrix4() }, range: { value: p.range }, head: { value: p.head }, time: s.time, gust: s.gust },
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
    return new T.ShaderMaterial({
      uniforms: { map: { value: f.light.ground }, range: { value: f.place.ranges.ground }, time: s.time, gust: s.gust, feet: s.feet, hips: s.hips },
      vertexShader: 'varying vec2 vUv; varying vec3 vN, vP; void main() { vUv = uv; vN = normal; vP = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }',
      fragmentShader: /* glsl */ `
        uniform sampler2D map; uniform float range, time, gust; uniform vec4 feet[2]; uniform vec3 hips; varying vec2 vUv; varying vec3 vN, vP;
        ${SKY} ${HASH}
        float crust(vec2 p) { return noise(p * 31.) * .5 + noise(p * 83. + 7.) * .32 + noise(p * 211. + 3.) * .18; }
        void main() {
          vec3 c = pow(texture2D(map, vUv).rgb, vec3(${gamma})) * range, to = vP - cameraPosition; float far = length(to);
          vec3 v = to / far, n = normalize(vN);
          /* he who walks keeps the sky off the snow round him, and each boot off its own bed */
          float dh = length(vP.xz - hips.xz);
          c *= 1. - .34 * exp(-dh * dh / .11) - .15 * exp(-dh * dh / .75);
          for (int i = 0; i < 2; i++) { float d = length((vP - feet[i].xyz) * vec3(1., .5, 1.)); c *= 1. - .62 * exp(-d * d / .013) * exp(-feet[i].w * 9.); }
          float near = smoothstep(9., 1.2, far);
          /* grains and small crumbs: they turn a little to the glow or to the blue */
          vec2 g = vec2(0.);
          if (near > 0.) {
            float e = .0035; vec3 k = abs(n); k = max(k - .2, 0.); k /= k.x + k.y + k.z;
            float h = crust(vP.xz) * k.y + crust(vP.zy) * k.x + crust(vP.xy) * k.z;
            vec3 a = vP + vec3(e, 0., 0.), b = vP + vec3(0., 0., e), d = vP + vec3(0., e, 0.);
            g = vec2(crust(a.xz) * k.y + crust(a.zy) * k.x + crust(a.xy) * k.z - h, crust(b.xz) * k.y + crust(b.zy) * k.x + crust(b.xy) * k.z - h);
            g += (crust(d.xz) * k.y + crust(d.zy) * k.x + crust(d.xy) * k.z - h) * .6; g *= .0044 / e * near;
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
  return { heads, solid, hair, wood, snow };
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
