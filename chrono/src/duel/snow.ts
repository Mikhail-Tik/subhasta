import * as T from 'three';
import type { Files } from './load';
import type { Beat } from './gait';
import type { Ground } from './ground';
import { TRACE, type Shared } from './matter';
import { BATHED, SKY } from './sky';

/* Loose snow: the lumps that lie along the way and crumble in it, and what a boot throws when it is torn out or stamped in. */
const lump = (detail: number, seed: number): T.BufferGeometry => {
  const g = new T.IcosahedronGeometry(1, detail), p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const v = new T.Vector3().fromBufferAttribute(p, i), k = 1 + .22 * Math.sin(v.x * 4.1 + seed) * Math.sin(v.y * 3.3 + seed * 2) + .14 * Math.sin(v.z * 6.7 + seed * 3);
    v.multiplyScalar(k); p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
};

/** the lumps take the light of the snow they lie on */
export function crumbs(f: Files, s: Shared, ground: (x: number, z: number) => number, uv: (x: number, z: number) => [number, number]): T.Group {
  const out = new T.Group();
  let k = 271837;
  const rand = (): number => { k = Math.imul(k ^ (k >>> 15), 2246822519) + 0x9e3779b9 | 0; return ((k ^ (k >>> 13)) >>> 0) / 4294967296; };
  const some = [...Array(f.place.clods.n).keys()].map((i) => [f.clods[i * 3]!, f.clods[i * 3 + 1]!, f.clods[i * 3 + 2]!] as const);
  const mat = new T.ShaderMaterial({
    uniforms: { map: { value: f.light.way }, range: { value: f.place.ranges.way }, trace: s.trace },
    vertexShader: /* glsl */ `
      attribute vec2 on; varying vec3 vN, vP; varying vec2 vOn;
      ${TRACE}
      void main() {
        /* they come as the way is made */
        vec4 o = instanceMatrix * vec4(0., 0., 0., 1.), p = instanceMatrix * vec4(position * smoothstep(.45, .95, traced(o.xz).r), 1.); vP = p.xyz; vN = normalize(mat3(instanceMatrix) * normal); vOn = on; gl_Position = projectionMatrix * viewMatrix * p; }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D map; uniform float range; varying vec3 vN, vP; varying vec2 vOn;
      ${SKY}
      void main() {
        vec3 n = normalize(vN), c = pow(texture2D(map, vOn).rgb, vec3(${f.place.gamma.toFixed(2)})) * range, to = vP - cameraPosition;
        c = c * (.62 + .38 * n.y) + dusk(vec3(n.x, max(n.y, .02), n.z)) * .10 * (.6 + .4 * n.y);
        gl_FragColor = vec4(aired(c, to, length(to)), 1.);
      }`,
  });
  for (const [kind, from, to] of [[0, 0, .011], [1, .011, 1]] as const) for (let c = 0; c < 3; c++) {
    const mine = some.filter(([, , r], i) => r >= from && r < to && i % 3 === c), g = lump(kind, c * 2.1 + 1), on = new Float32Array(mine.length * 2), m = new T.InstancedMesh(g, mat, mine.length), q = new T.Object3D();
    mine.forEach(([x, z, r], i) => {
      q.position.set(x, ground(x, z) + r * .18, z); q.rotation.set(rand() * 6.3, rand() * 6.3, rand() * 6.3); q.scale.set(r * (.8 + rand() * .7), r * (.6 + rand() * .5), r * (.8 + rand() * .6)); q.updateMatrix(); m.setMatrixAt(i, q.matrix);
      on.set(uv(x, z), i * 2);
    });
    g.setAttribute('on', new T.InstancedBufferAttribute(on, 2)); m.frustumCulled = false; m.renderOrder = -4;
    out.add(m);
  }
  return out;
}

/** lumps of the crust that a boot breaks out of whole snow: they stay where they fell */
export function litter(f: Files, ground: Ground): { group: T.Group; drop(x: number, z: number, deep: number): void } {
  const KEEP = 420, group = new T.Group(), kinds = [0, 1, 2].map((c) => {
    const m = new T.InstancedMesh(lump(c === 2 ? 0 : 1, c * 3.3 + 5), new T.ShaderMaterial({
      uniforms: { map: { value: f.light.bare }, range: { value: f.place.ranges.bare } },
      vertexShader: /* glsl */ `attribute vec2 on; varying vec3 vN, vP; varying vec2 vOn;
        void main() { vec4 p = instanceMatrix * vec4(position, 1.); vP = p.xyz; vN = normalize(mat3(instanceMatrix) * normal); vOn = on; gl_Position = projectionMatrix * viewMatrix * p; }`,
      fragmentShader: /* glsl */ `uniform sampler2D map; uniform float range; varying vec3 vN, vP; varying vec2 vOn; ${SKY} ${BATHED}
        void main() { vec3 n = normalize(vN), to = vP - cameraPosition; vec3 c = pow(texture2D(map, vOn).rgb, vec3(${f.place.gamma.toFixed(2)})) * range * bathed(n) / bathed(vec3(0., 1., 0.)) * (.70 + .30 * n.y);
          gl_FragColor = vec4(aired(c, to, length(to)), 1.); }`,
    }), KEEP);
    m.geometry.setAttribute('on', new T.InstancedBufferAttribute(new Float32Array(KEEP * 2), 2)); m.frustumCulled = false; m.renderOrder = -4; m.count = 0; group.add(m);
    return m;
  });
  let n = 0, k = 4177; const rand = (): number => { k = Math.imul(k ^ (k >>> 15), 2246822519) + 0x9e3779b9 | 0; return ((k ^ (k >>> 13)) >>> 0) / 4294967296; }, q = new T.Object3D();
  return { group, drop(x, z, deep) {
    if (deep < .12) return;
    for (let i = 0; i < 13; i++) {
      const a = rand() * 6.283, d = .13 + .20 * rand() ** 1.6, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d, r = .005 + .017 * rand() ** 3, m = kinds[n % 3]!, at = Math.floor(n / 3) % KEEP;
      q.position.set(px, ground.height(px, pz) + r * .25, pz); q.rotation.set(rand() * 6.3, rand() * 6.3, rand() * 6.3); q.scale.set(r * (.8 + rand() * .7), r * (.55 + rand() * .4), r * (.8 + rand() * .6)); q.updateMatrix(); m.setMatrixAt(at, q.matrix); m.instanceMatrix.needsUpdate = true;
      const on = m.geometry.getAttribute('on') as T.InstancedBufferAttribute; on.setXY(at, ...ground.lit(px, pz)); on.needsUpdate = true; m.count = Math.max(m.count, at + 1); n++;
    }
  } };
}

const BEATS = 10, EACH = 130;
/** clods and powder off boots, and off the coat when it falls; each grain flies by its own throw from the beat it belongs to */
export function thrown(s: Shared, beats: (time: number) => Beat[]): { points: T.Points; follow(time: number): void } {
  const n = BEATS * EACH, seed = new Float32Array(n * 4), beat = new Float32Array(n);
  let k = 903;
  const rand = (): number => { k = Math.imul(k ^ (k >>> 15), 2246822519) + 0x9e3779b9 | 0; return ((k ^ (k >>> 13)) >>> 0) / 4294967296; };
  for (let i = 0; i < n; i++) { beat[i] = Math.floor(i / EACH); for (let j = 0; j < 4; j++) seed[i * 4 + j] = rand(); }
  const g = new T.BufferGeometry(), at = Array.from({ length: BEATS }, () => new T.Vector4(0, -9, 0, -9)), how = Array.from({ length: BEATS }, () => new T.Vector3());
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('seed', new T.BufferAttribute(seed, 4)); g.setAttribute('beat', new T.BufferAttribute(beat, 1));
  const points = new T.Points(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { time: s.time, gust: s.gust, tall: { value: 1080 }, at: { value: at }, how: { value: how } },
    vertexShader: /* glsl */ `
      attribute vec4 seed; attribute float beat; uniform vec4 at[${BEATS}]; uniform vec3 how[${BEATS}]; uniform float time, gust, tall; varying float vA, vDust; varying vec3 vP;
      void main() {
        vec4 b = at[int(beat)]; vec3 h = how[int(beat)];
        float t = time - b.w, dust = step(.62, seed.w), a = seed.x * 6.2832;
        vec3 p = b.xyz; vA = 0.;
        if (t >= 0. && t < 1.6) {
          vec2 out_ = vec2(cos(a), sin(a));
          if (h.x > .5) {                                            /* stamped in: low and outwards */
            p.xz += out_ * (h.z * mix(.7, 1.1, seed.z) + t * mix(.25, .95, seed.y) * h.y * mix(1., .55, dust) * (1. - .28 * t));
            p.y += t * mix(.35, 1.25, seed.z) * h.y * mix(1., .35, dust) - mix(4.6, .5, dust) * t * t;
          } else {                                                   /* torn out: it falls from the boot as that goes up */
            float late = seed.y * .34; t -= late;
            p.xz += out_ * (.05 + .06 * seed.z) + out_ * max(t, 0.) * .16;
            p.y += late * .55 + .02 + max(t, 0.) * .15 - mix(4.4, .6, dust) * max(t, 0.) * max(t, 0.);
            if (t < 0.) t = 9.;
          }
          p.xz += vec2(.80, .60) * gust * dust * t * t * .55;
          float ground_ = b.y - .035;
          vA = dust > .5 ? .22 * smoothstep(0., .08, t) * (1. - smoothstep(.45, 1.5, t)) : step(ground_, p.y) * (1. - smoothstep(.5, .9, t));
        }
        vDust = dust; vP = p; vec4 e = viewMatrix * vec4(p, 1.);
        gl_PointSize = clamp(tall * (dust > .5 ? .045 + .09 * min(t, 1.) : mix(.005, .016, seed.y * seed.z)) / -e.z, 1.5, 90.);
        gl_Position = vA > 0. ? projectionMatrix * e : vec4(2., 2., 2., 1.);
      }`,
    fragmentShader: /* glsl */ `
      varying float vA, vDust; varying vec3 vP;
      ${SKY}
      void main() {
        vec2 q = gl_PointCoord * 2. - 1.; float r = length(q), a = vDust > .5 ? pow(max(0., 1. - r), 1.6) : smoothstep(1., .75, r);
        a *= vA; if (a < .01) discard;
        vec3 v = normalize(vP - cameraPosition);
        gl_FragColor = vec4(dusk(vec3(v.x, .32, v.z)) * (vDust > .5 ? .72 : .58) + .015, a);
      }`,
  }));
  points.frustumCulled = false; points.renderOrder = 17;
  return { points, follow(time) { const b = beats(time).sort((p, q) => q.t - p.t).slice(0, BEATS); at.forEach((v, i) => { const q = b[i]; if (q) { v.set(q.x, q.y, q.z, q.t); how[i]!.set(q.stamp ? 1 : 0, q.hard * (.55 + .45 * Math.min(1, q.deep / .15)), q.wide ?? .07); } else v.set(0, -9, 0, -9); }); } };
}
