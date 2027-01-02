import * as T from 'three';
import { WORLD } from './cards';

/* Взгляд внутрь: воздух в шаре и медь крупинками. Модель, не съёмка: 12 пар кислорода и 45 пар азота на месте всех молекул.
   Из двенадцати пар медь забирает восемь: 0,05 г из 0,075 г. Когда сосуд вскроют, войдёт столько же пар, сколько ушло, и опять смесь. */
const O2 = 12, N2 = 45, TAKEN = 8, R = WORLD.globe - .0045, rnd = ((s: number) => () => (s = (s * 16807) % 2147483647) / 2147483647)(1756);
/** стружка: та же линия, что в tools/sosud/room.py */
export function coil(t: number, to = new T.Vector3()): T.Vector3 {
  const a = t * 4.2 * Math.PI * 2, r = .0135 + .0014 * Math.sin(t * 9) + .002 * (1 - t), x = -.021 + .044 * t, y = r * Math.cos(a), z = r * Math.sin(a) + .004 * Math.cos((x + .001) / .021 * 1.4), c = Math.cos(-.55), s = Math.sin(-.55);
  return to.set(x * c - y * s + .001, x * s + y * c + .002, z - .0195);
}
interface Pair { p: T.Vector3; v: T.Vector3; d: T.Vector3; oxygen: boolean; goes: number; new_: boolean; neck: boolean; ends: [T.Vector3, T.Vector3] }

export function inside() {
  const pairs: Pair[] = Array.from({ length: O2 + N2 }, (_, i) => {
    const p = new T.Vector3(); do p.set(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1); while (p.length() > .92); p.multiplyScalar(R);
    return { p, v: new T.Vector3(rnd() - .5, rnd() - .5, rnd() - .5).normalize().multiplyScalar(.020 + .016 * rnd()), d: new T.Vector3(rnd() - .5, rnd() - .5, rnd() - .5).normalize(), oxygen: i < O2, goes: i < TAKEN ? (i + .6) / TAKEN : 9, new_: false, neck: false, ends: [coil((i + .2 + .2 * rnd()) / TAKEN), coil((i + .6 + .3 * rnd()) / TAKEN)] };
  });
  /* гости после вскрытия: восемь пар воздуха, из них кислорода две */
  for (let i = 0; i < TAKEN; i++) pairs.push({ p: new T.Vector3(0, 0, WORLD.tip), v: new T.Vector3(0, 0, -.05), d: new T.Vector3(rnd() - .5, rnd() - .5, rnd() - .5).normalize(), oxygen: i % 4 === 1, goes: 9, new_: true, neck: true, ends: [new T.Vector3(), new T.Vector3()] });
  const n = pairs.length * 2, pos = new Float32Array(n * 3), kind = new Float32Array(n), see = new Float32Array(n), g = new T.BufferGeometry();
  pairs.forEach((q, i) => { kind[2 * i] = kind[2 * i + 1] = q.oxygen ? 1 : 0; }); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('kind', new T.BufferAttribute(kind, 1)); g.setAttribute('see', new T.BufferAttribute(see, 1));
  const m = new T.ShaderMaterial({ uniforms: { size: { value: 1 }, show: { value: 0 }, call: { value: 0 } }, transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
    vertexShader: /* glsl */ `attribute float kind, see; uniform float size, call; varying float K, S, F; void main() { K = kind; S = see; vec4 p = modelViewMatrix * vec4(position, 1.); F = clamp(.62 + (modelMatrix[1].y > 0. ? -position.y : 0.) * 11., .35, 1.); gl_Position = projectionMatrix * p; gl_PointSize = size * (kind > .5 ? 1.25 + .5 * call : 1.) / -p.z; }`,
    fragmentShader: /* glsl */ `uniform float show, call; varying float K, S, F; void main() { vec2 q = gl_PointCoord * 2. - 1.; float r = dot(q, q); if (r > 1.) discard; float z = sqrt(1. - r), l = .30 + .70 * max(0., dot(vec3(q.x, -q.y, z), vec3(.52, .42, .74))); float s = pow(max(0., dot(vec3(q.x, -q.y, z), vec3(.36, .36, .86))), 24.);
  vec3 c = mix(vec3(.16, .24, .36), vec3(.95, .17, .06) * (1. + 1.1 * call), K) * l + s * .55; float a = (1. - smoothstep(.72, 1., r)) * show * S * F * mix(.5 * (1. - .6 * call), .96, K); gl_FragColor = vec4(c * a, a); }` });
  const o = new T.Points(g, m); o.frustumCulled = false; o.renderOrder = 75; o.matrixAutoUpdate = false;
  const q = new T.Vector3(), flight = new Float32Array(pairs.length);
  return {
    points: o,
    /** burnt: сколько меди сгорело; entered: какая доля гостей уже внутри */
    step(dt: number, burnt: number, entered: number): void {
      pairs.forEach((a, i) => {
        let split = 0; see[2 * i] = see[2 * i + 1] = 1;
        if (a.new_) {
          const k = (i - O2 - N2 + .5) / TAKEN; if (entered < k) { see[2 * i] = see[2 * i + 1] = 0; a.p.set(0, 0, WORLD.tip); a.neck = true; return; }
          if (a.neck) { a.p.z -= .06 * dt; a.p.x = .0022 * Math.sin(a.p.z * 300 + i); if (a.p.z <= R * .8) { a.neck = false; a.v.set(Math.sin(i * 2.1), Math.cos(i * 1.7), -.9).normalize().multiplyScalar(.030); } }
          else a.p.addScaledVector(a.v, dt);
        } else if (burnt >= a.goes) { flight[i] = Math.min(1, flight[i]! + dt / 1.1); split = flight[i]! ** 2 * (3 - 2 * flight[i]!); } else { flight[i] = 0; a.p.addScaledVector(a.v, dt * (1 + (burnt > 0 && burnt < 1 ? 1.4 : 0))); }
        if (!a.neck && a.p.length() > R) { a.p.setLength(R); q.copy(a.p).normalize(); a.v.addScaledVector(q, -2 * Math.max(0, a.v.dot(q))); }
        if (split < .01) a.d.applyAxisAngle(q.set(.3, .5 + i % 3, .8).normalize(), dt * 1.6);
        for (const s of [0, 1] as const) { q.copy(a.p).addScaledVector(a.d, (s ? 1 : -1) * .00125).lerp(a.ends[s], split); pos.set([q.x, q.y, q.z], (2 * i + s) * 3); }
      });
      g.attributes.position!.needsUpdate = true; g.attributes.see!.needsUpdate = true;
    },
    dispose(): void { g.dispose(); m.dispose(); },
  };
}
