import * as T from 'three';
import { SKYLIT } from './matter';

/** the wind of that day: strong (Ammosov, p. 372; d'Archiac's letter); from where, nobody wrote: here up the river from behind him */
export const WIND = new T.Vector2(-.62, -.78);
type U = Record<string, T.IUniform>;
const NOISE = 'float hh(vec2 p) { return fract(sin(dot(p, vec2(12.9, 78.2))) * 43758.5); } float nn(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f); return mix(mix(hh(i), hh(i + vec2(1., 0.)), f.x), mix(hh(i + vec2(0., 1.)), hh(i + 1.), f.x), f.y); }';

/** soft puffs that face the eye. at: whence and which of the row (0…1); own: beat, offset, way out; big: size, speed, how long it lives, how thick */
function puffs(u: U, rows: { at: number[]; own: number[]; big: number[]; count: number }[], mine: T.IUniform<T.Vector3>, carry: T.IUniform<T.Matrix4>, ride: T.IUniform<T.Vector4> = { value: new T.Vector4() }): T.Mesh {
  const g = new T.InstancedBufferGeometry(), at: number[] = [], own: number[] = [], big: number[] = [];
  for (const r of rows) for (let i = 0; i < r.count; i++) { at.push(...r.at, i / r.count); own.push(...r.own); big.push(...r.big); }
  g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('at', new T.InstancedBufferAttribute(new Float32Array(at), 4)); g.setAttribute('own', new T.InstancedBufferAttribute(new Float32Array(own), 4)); g.setAttribute('big', new T.InstancedBufferAttribute(new Float32Array(big), 4));
  g.instanceCount = at.length / 4;
  const m = new T.Mesh(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { time: u.time!, gust: u.gust!, sky: u.sky!, skyTop: u.skyTop!, sun: u.sun!, beam: u.beam!, how: mine, carry, ride },
    vertexShader: /* glsl */ `
      attribute vec4 at, own, big; uniform float time, gust; uniform vec3 how; uniform vec4 ride; uniform mat4 carry; varying vec2 q; varying float vA, vS; varying vec3 vP;
      void main() {
        bool me = own.x < 0.; bool smoke = big.z > 6.;
        float t = me ? how.x - at.w * how.y * .8 : smoke ? mod(time + own.y + at.w * big.z, big.z) : mod(time + own.y - at.w * 1.1, own.x), life = t / big.z, turn = sin(at.w * 91.) * .5;
        vec3 from = at.xyz, way = vec3(own.z, smoke ? .55 : -.25, own.w); if (me) { from = (carry * vec4(from, 1.)).xyz; way = mat3(carry) * vec3(0., -.25, -1.); } else if (!smoke) from += ride.xyz + vec3(0., 0., ride.w * t); /* (they go on, and leave it behind) */
        vec3 p = from + way * big.y * (smoke ? (1. - exp(-t * .5)) * 2.4 : (.26 + .16 * sin(at.w * 57.)) * (1. - exp(-t * 3.2)));
        float w = smoke ? t * .85 + t * t * .06 : t * t * .30 + t * .10; p.xz += vec2(${WIND.x}, ${WIND.y}) * gust * w * (smoke ? 1. : 1.2);
        p.y += t * (smoke ? .16 : .05) + turn * .13 * t; p.x += sin(at.w * 143.) * .10 * t; p.z += cos(at.w * 77.) * .08 * t;
        float r = big.x * (smoke ? .5 + 1.05 * sqrt(t) : .1 + sqrt(max(t, 0.))) * (1. + .3 * turn);
        vA = (me ? how.z : 1.) * (t > 0. && life < 1. ? smoothstep(0., .06, life) * pow(1. - life, 1.5) * big.w : 0.); vS = at.w * 37. + at.x; q = position.xy;
        vec4 e = viewMatrix * vec4(p, 1.); vA *= smoothstep(.06, .20, -e.z); e.xy += position.xy * r; vP = p; gl_Position = projectionMatrix * e;
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 q; varying float vA, vS; varying vec3 vP; uniform vec3 beam; ${SKYLIT} ${NOISE}
      void main() {
        float r = length(q), a = smoothstep(1., 0., r); a *= smoothstep(.18, .85, nn(q * 1.7 + vS) * .62 + nn(q * 4.3 - vS) * .38) * 1.5 * vA; if (a < .003) discard;
        vec3 v = normalize(vP - cameraPosition); float g = dot(v, sun), on = .30 + .28 * pow(.5 + .5 * g, 6.) + .10 * dot(q, normalize(vec2(1., .3)));
        gl_FragColor = vec4(vec3(.40, .47, .60) * .72 + beam * on, a);
      }` }));
  m.frustumCulled = false; m.renderOrder = 18; m.name = 'puffs'; return m;
}

/** breath of him, of the horse and of those in the sleigh; smoke of the houses across the river */
export function airs(u: U, breathing: { at: number[]; out: number[]; beat: number; off: number; size?: number }[], chimneys: number[][], mine: T.IUniform<T.Vector3>, carry: T.IUniform<T.Matrix4>, ride?: T.IUniform<T.Vector4>): T.Mesh {
  return puffs(u, [
    ...breathing.map((b) => ({ at: b.at, own: [b.beat, b.off, b.out[0]!, b.out[1]!], big: [.10 * (b.size ?? 1), b.size ?? 1, 1.4, .045], count: 22 })),
    ...chimneys.map((c, i) => ({ at: c, own: [1, i * 3.7, 0, 0], big: [1.35 + .35 * Math.sin(i * 5), 1, 17 + 3 * Math.sin(i * 2.3), .62 + .2 * Math.sin(i * 7.1)], count: 40 })),
    { at: [0, -.085, -.10], own: [-1, 0, 0, 0], big: [.10, 1, 1.15, .045], count: 26 },
  ], mine, carry, ride);
}

/** dry snow that the wind takes off the roofs, the rail and the crust; it shows where the sun strikes it */
export function dust(u: U, count = 5200): T.Points {
  const g = new T.BufferGeometry(), a = new Float32Array(count * 4); let k = 27011837;
  for (let i = 0; i < a.length; i++) { k = Math.imul(k ^ (k >>> 15), 2246822519) + 0x9e3779b9 | 0; a[i] = ((k ^ (k >>> 13)) >>> 0) / 4294967296; }
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(count * 3), 3)); g.setAttribute('seed', new T.BufferAttribute(a, 4));
  const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { time: u.time!, gust: u.gust!, tall: { value: 1080 }, beam: u.beam! },
    vertexShader: /* glsl */ `
      attribute vec4 seed; uniform float time, gust, tall; varying float vA; varying vec2 vWay;
      void main() {
        const vec3 room = vec3(16., 1., 16.); float low = step(seed.w, .66), fast = mix(1.5, 3.6, seed.x) * (low > .5 ? 1.2 : .8); vec3 c = vec3(cameraPosition.x, 0., cameraPosition.z), p;
        p.xz = seed.xz * room.xz * 2. + vec2(${WIND.x}, ${WIND.y}) * time * fast; p.x += sin(time * 1.3 + seed.y * 40.) * .22; p.z += cos(time * 1.7 + seed.w * 60.) * .22;
        p.xz = mod(p.xz - c.xz + room.xz, room.xz * 2.) - room.xz + c.xz; p.y = low > .5 ? pow(seed.y, 3.) * .34 + .05 : seed.y * 5.; p.y += .05 * sin(time * 2.1 + seed.z * 50.);
        vec4 e = viewMatrix * vec4(p, 1.); vWay = normalize((mat3(viewMatrix) * vec3(${WIND.x}, 0., ${WIND.y})).xy + 1e-4);
        float pulse = smoothstep(.25, .85, sin(p.x * .35 + p.z * .22 - time * .8) * .5 + .5), glint = pow(.5 + .5 * sin(time * (6. + seed.x * 9.) + seed.z * 90.), 6.);
        vA = (low > .5 ? .50 : .34) * mix(.15, 1., pulse) * (.35 + .9 * glint) * gust * smoothstep(.5, 1.3, -e.z) * smoothstep(16., 8., -e.z);
        gl_PointSize = clamp(tall * .0068 * (.5 + seed.x) / -e.z, 1.4, 12.); gl_Position = projectionMatrix * e;
      }`,
    fragmentShader: 'varying float vA; varying vec2 vWay; uniform vec3 beam; void main() { vec2 q = gl_PointCoord * 2. - 1.; q.y = -q.y; float l = dot(q, vWay), o = dot(q, vec2(-vWay.y, vWay.x)), a = exp(-l * l * 2.2 - o * o * 20.) * vA; if (a < .01) discard; gl_FragColor = vec4(vec3(.3, .36, .46) + beam * .62, a); }' }));
  m.frustumCulled = false; m.renderOrder = 20; m.name = 'dust'; return m;
}
