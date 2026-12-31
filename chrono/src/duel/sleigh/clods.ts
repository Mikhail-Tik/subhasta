import * as T from 'three';

/** lumps and dust of snow that the hind hooves throw back past the sleigh, and what the runners cut up: more of it the faster they go */
export function clods(u: Record<string, T.IUniform>, trot: T.Vector3, ride: T.IUniform<T.Vector4>, count = 520): T.Points {
  const g = new T.BufferGeometry(), a = new Float32Array(count * 4); let k = 1837;
  for (let i = 0; i < a.length; i++) { k = Math.imul(k ^ (k >>> 15), 2246822519) + 0x9e3779b9 | 0; a[i] = ((k ^ (k >>> 13)) >>> 0) / 4294967296; }
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(count * 3), 3)); g.setAttribute('seed', new T.BufferAttribute(a, 4));
  const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { time: u.time!, beam: u.beam!, tall: { value: 1080 }, trot: { value: trot }, ride },
    vertexShader: /* glsl */ `
      attribute vec4 seed; uniform float time, tall; uniform vec3 trot; uniform vec4 ride; varying float vA, vS;
      void main() {
        /* each lump has its own life of .9 s; the way of a stone, seen from the sleigh that comes after it */
        bool cut = seed.w > .72; float life = cut ? .55 : .95, t = mod(time + seed.x * 7.3, life), n = floor((time + seed.x * 7.3) / life), r = fract(sin(n * 12.9 + seed.y * 78.2) * 43758.5), s = fract(r * 57.3), side = seed.z < .5 ? -1. : 1.;
        vec3 from = cut ? vec3(1.70 + side * .47, .04, 7.6 + s * 1.4) : vec3(1.60 + side * (.10 + .12 * s), .10, 6.05), v = cut ? vec3(side * (.25 + .5 * r), .35 + .7 * s, .2) : vec3(side * (.25 + 1.1 * r), 1.5 + 2.0 * s, -.6 + 1.5 * r);
        vec3 p = from + v * t * (.55 + .45 * trot.z) + vec3(0., -4.9 * t * t, ride.w * t); p += ride.xyz; float much = clamp(ride.w / 3.2, 0., 1.4);
        vec4 e = viewMatrix * vec4(p, 1.); vS = seed.x; vA = step(r, much * (cut ? .9 : .62)) * smoothstep(.0, .05, t) * step(ride.y + .02, p.y) * smoothstep(.35, .8, -e.z);
        float size = cut ? .010 + .018 * s : s > .92 ? .018 : .005 + .010 * s; gl_PointSize = clamp(tall * size * 1.1 / -e.z, 1.2, 26.); gl_Position = projectionMatrix * e;
      }`,
    fragmentShader: 'varying float vA, vS; uniform vec3 beam; void main() { vec2 q = gl_PointCoord * 2. - 1.; q.y = -q.y; float r = length(q) + .10 * sin(atan(q.y, q.x) * 3. + vS * 40.) + .06 * sin(atan(q.y, q.x) * 7. + vS * 91.); float a = smoothstep(1., .45, r) * vA; if (a < .02) discard; float on = clamp(.45 + .55 * dot(q, normalize(vec2(.9, .45))), 0., 1.); gl_FragColor = vec4(vec3(.20, .27, .42) + beam * .55 * on, a); }' }));
  m.frustumCulled = false; m.renderOrder = 19; m.name = 'clods'; return m;
}
