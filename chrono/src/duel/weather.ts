import * as T from 'three';
import type { Files, Who } from './load';
import { WIND, type Shared } from './matter';
import { SKY } from './sky';

/** dry snow in the wind: grains that run low over the crust and a few that are lifted to the face */
export function spindrift(s: Shared, count = 5200): T.Points {
  const g = new T.BufferGeometry(), a = new Float32Array(count * 4);
  let k = 18370127;
  const rand = (): number => { k = Math.imul(k ^ (k >>> 15), 2246822519) + 0x9e3779b9 | 0; return ((k ^ (k >>> 13)) >>> 0) / 4294967296; };
  for (let i = 0; i < a.length; i++) a[i] = rand();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(count * 3), 3));
  g.setAttribute('seed', new T.BufferAttribute(a, 4));
  const m = new T.Points(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { time: s.time, gust: s.gust, tall: { value: 1080 } },
    vertexShader: /* glsl */ `
      attribute vec4 seed; uniform float time, gust, tall; varying float vA; varying vec2 vWay; varying vec3 vP;
      void main() {
        const vec3 room = vec3(15., 1., 15.);
        float low = step(seed.w, .82), fast = mix(1.6, 3.6, seed.x) * (low > .5 ? 1.25 : .8);
        vec3 c = vec3(cameraPosition.x, 0., cameraPosition.z), p;
        p.xz = seed.xz * room.xz * 2. + vec2(${WIND.x}, ${WIND.y}) * time * fast;
        p.x += sin(time * 1.3 + seed.y * 40.) * .22; p.z += cos(time * 1.7 + seed.w * 60.) * .22;
        p.xz = mod(p.xz - c.xz + room.xz, room.xz * 2.) - room.xz + c.xz;
        p.y = low > .5 ? pow(seed.y, 3.) * .34 + .015 : seed.y * 2.6;
        p.y += .05 * sin(time * 2.1 + seed.z * 50.);
        vec4 e = viewMatrix * vec4(p, 1.);
        vec3 w = mat3(viewMatrix) * vec3(${WIND.x}, 0., ${WIND.y});
        vWay = normalize(w.xy + 1e-4);
        float pulse = smoothstep(.2, .8, sin(p.x * .35 + p.z * .22 - time * .8) * .5 + .5);
        vP = p; vA = (low > .5 ? .75 : .42) * mix(.25, 1., pulse) * gust * smoothstep(.5, 1.3, -e.z) * smoothstep(15., 7., -e.z);
        gl_PointSize = clamp(tall * .0085 * (.5 + seed.x) / -e.z, 1.6, 15.);
        gl_Position = projectionMatrix * e;
      }`,
    fragmentShader: /* glsl */ `
      varying float vA; varying vec2 vWay; varying vec3 vP;
      ${SKY}
      void main() {
        vec2 q = gl_PointCoord * 2. - 1.; q.y = -q.y;
        float along = dot(q, vWay), over = dot(q, vec2(-vWay.y, vWay.x));
        float a = exp(-along * along * 2.2 - over * over * 26.) * vA;
        if (a < .01) discard;
        vec3 v = normalize(vP - cameraPosition);
        gl_FragColor = vec4(dusk(vec3(v.x, .30, v.z)) * .95 + .02, a);
      }`,
  }));
  m.frustumCulled = false; m.renderOrder = 20;
  return m;
}

/** breath: each man's own, in his own time; the wind takes it at once */
export function breath(f: Files, s: Shared, mine: { carry: T.Matrix4; how: T.IUniform<T.Vector3> }): T.Mesh {
  const PUFFS = 26, who: [Who | 'me', number, number][] = [['pushkin', 3.9, .3], ['dantes', 2.7, 1.2], ['darchiac', 3.4, 2.1], ['me', 1, 0]];
  const g = new T.InstancedBufferGeometry(), at: number[] = [], own: number[] = [];
  for (const [w, beat, off] of who) {
    /* the viewer's own goes from under his eyes, ahead and down; how often and how thick is told each frame */
    if (w === 'me') { for (let i = 0; i < PUFFS; i++) { at.push(0, -.085, -.10, i / PUFFS); own.push(beat, off, 0, -1); } continue; }
    const p = f.place.people[w], a = p.way + (w === 'pushkin' ? -.5 : w === 'darchiac' ? .4 : 0);
    const out = [Math.sin(a), -Math.cos(a)] as const;                 // he faces −y in Blender: (sin a, −cos a) there, z = −y here
    for (let i = 0; i < PUFFS; i++) {
      at.push(p.eyes[0]! + out[0] * .055, p.eyes[1]! - .070 - (w === 'dantes' ? .03 : 0), p.eyes[2]! - out[1] * .055, i / PUFFS);
      own.push(beat, off, out[0], -out[1]);
    }
  }
  g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('at', new T.InstancedBufferAttribute(new Float32Array(at), 4));
  g.setAttribute('own', new T.InstancedBufferAttribute(new Float32Array(own), 4));
  g.setAttribute('walks', new T.InstancedBufferAttribute(new Float32Array(who.flatMap(([w]) => new Array<number>(PUFFS).fill(w === 'dantes' ? 1 : w === 'darchiac' ? 2 : w === 'me' ? 3 : 0))), 1));
  g.instanceCount = at.length / 4;
  const m = new T.Mesh(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { time: s.time, gust: s.gust, how: mine.how, carry: { value: [new T.Matrix4(), s.men.dantes.bones.value[2]!, s.men.darchiac.bones.value[2]!, mine.carry] } },
    vertexShader: /* glsl */ `
      uniform mat4 carry[4]; uniform vec3 how; attribute float walks; attribute vec4 at, own; uniform float time, gust; varying vec2 q; varying float vA, vS; varying vec3 vP;
      void main() {
        float me = step(2.5, walks), t = mix(mod(time + own.y - at.w * 1.15, own.x), how.x - at.w * how.y * .8, me), life = t / 1.7;          /* a breath out lasts a little over a second */
        float turn = sin(at.w * 91.) * .5;
        vec3 from = at.xyz, way = vec3(own.z, -.25, own.w);
        mat4 b = carry[int(walks + .5)]; from = (b * vec4(from, 1.)).xyz; way = mat3(b) * way;
        vec3 p = from + way * ((.26 + .16 * sin(at.w * 57.)) * (1. - exp(-t * 3.2)));
        p.xz += vec2(${WIND.x}, ${WIND.y}) * gust * (t * t * .30 + t * .10);
        p.y += t * .05 + turn * .13 * t; p.x += sin(at.w * 143.) * .10 * t; p.z += cos(at.w * 77.) * .08 * t;
        float r = .016 + .15 * sqrt(max(t, 0.)) * (1. + .3 * turn);
        vA = (me > .5 ? how.z : 1.) * (t > 0. && life < 1. ? 1. : 0.) * (life < 1. ? smoothstep(0., .06, life) * pow(1. - life, 1.5) * .11 : 0.);
        vS = at.w * 37.; q = position.xy; vP = p;
        vec4 e = viewMatrix * vec4(p, 1.); vA *= smoothstep(.06, .20, -e.z); e.xy += position.xy * r;                    /* it thins out before the eye passes through it */
        gl_Position = projectionMatrix * e;
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 q; varying float vA, vS; varying vec3 vP;
      ${SKY}
      float h(vec2 p) { return fract(sin(dot(p, vec2(12.9, 78.2))) * 43758.5); }
      float n(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
      void main() {
        float r = length(q), a = smoothstep(1., .0, r); a *= smoothstep(.18, .85, n(q * 1.7 + vS) * .62 + n(q * 4.3 - vS) * .38) * 1.5 * vA;
        if (a < .003) discard;
        vec3 v = normalize(vP - cameraPosition);
        gl_FragColor = vec4(dusk(vec3(v.x, .22, v.z)) * .85 + vec3(.02), a);
      }`,
  }));
  m.frustumCulled = false; m.renderOrder = 18;
  return m;
}
