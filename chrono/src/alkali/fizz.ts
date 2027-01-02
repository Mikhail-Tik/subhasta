import * as T from 'three';
import { AIR, LIGHT, NOISE } from './light';
import { DISH } from './plates';

/* What the metal gives off: a rim of small bubbles on the water, and thin steam that the lamp shines through. */
const BUBBLES = 560, PUFFS = 90;
export function fizz(shared: Record<string, T.IUniform>) {
  const group = new T.Group();
  const cloud = (n: number, order: number, vertexShader: string, fragmentShader: string): { p: Float32Array; k: Float32Array; o: T.Points } => {
    const g = new T.BufferGeometry(), p = new Float32Array(n * 3), k = new Float32Array(n * 3);
    g.setAttribute('position', new T.BufferAttribute(p, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('kind', new T.BufferAttribute(k, 3).setUsage(T.DynamicDrawUsage));
    const o = new T.Points(g, new T.ShaderMaterial({ vertexShader, fragmentShader, uniforms: { ...shared, tall: { value: 800 } }, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor }));
    o.frustumCulled = false; o.renderOrder = order; group.add(o); return { p, k, o };
  };
  const vertex = /* glsl */ `attribute vec3 kind; uniform float tall; varying vec3 K, P; varying float px;
void main() { K = kind; P = position; vec4 v = viewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * v; px = kind.x * projectionMatrix[1][1] * tall / max(-v.z, .01); gl_PointSize = max(px, 1.5); }`;
  // H₂ is a magnified view of the wet edge and the last part of the real trail.
  // Only its teaching clock runs while the metal, surface and plume are on hold.
  const demo = { value: 0 };
  const bubbles = shared.pulse ? /* glsl */ `attribute vec3 kind;
uniform float tall, demo; uniform vec4 pulse, source;
varying vec3 K, P; varying float px;
void main() {
  K = kind; P = position;
  if (pulse.z == 2.) {
    float id = float(gl_VertexID), a = fract((id + 1.) * .618034);
    float seed = fract((id + 1.) * .754878);
    float age = fract(demo / (.68 + .46 * a) + seed);
    bool fresh = id < 23.;
    vec2 front = normalize(cameraPosition.xy - source.xy);
    vec2 dir = mat2(front.x,front.y,-front.y,front.x) * vec2(cos((a-.5)*4.),sin((a-.5)*4.));
    float dist = length(position.xy - source.xy);
    float strength = fresh ? 1. : kind.y * step(kind.z,.39) * smoothstep(.004,.007,dist) * (1. - smoothstep(.019,.038,dist));
    if (fresh) P.xy = source.xy + dir * (pulse.w * .95 + (.001 + .005 * fract(seed * 14.)) * age);
    if (strength < .01 || length(P.xy) > .087) { gl_Position = vec4(2.,2.,2.,1.); gl_PointSize = 1.; return; }
    float size = (.00072 + .00121 * pow(fract(seed * 7.38), 2.)) * (fresh ? 1. : .92);
    P.z = source.z - size * 1.85 * (1. - smoothstep(.0,.62,age));
    K = vec3(size * 4.7, strength, age);
  }
  vec4 v = viewMatrix * vec4(P, 1.); gl_Position = projectionMatrix * v;
  px = K.x * projectionMatrix[1][1] * tall / max(-v.z, .01); gl_PointSize = max(px, 1.5);
}` : vertex;
  const foam = cloud(BUBBLES, 25, bubbles, /* glsl */ `${LIGHT}
varying vec3 K, P; varying float px;
${shared.pulse ? 'uniform vec4 pulse;' : ''}
${AIR}
void main() {
  vec2 q = gl_PointCoord * 2. - 1.; q.y = -q.y; float r = dot(q, q); if (r > 1. || K.y <= 0.) discard;
  ${shared.pulse ? /* glsl */ `
  if (pulse.z == 2.) {
    float age = K.z, rise = smoothstep(.04,.56,age), pop = smoothstep(.70,1.,age);
    float seen = K.y, grown = .24 + .76 * rise;
    vec2 water = q * 2.35; water.y /= clamp(unit(cameraPosition - P).z, .23, .95);
    float ring = length(water), radial = ring - grown - 1.12 * pop;
    float wave = exp(-abs(radial) * min(14.,px * .38)) * (.45 + .55 * pop);
    vec2 s = (q * 2.35 - vec2(0.,.21 * rise)) / grown;
    s.y *= 1. + .37 * rise;
    float n = length(s);
    float shell = (1. - smoothstep(.72,.76,age)) * (.36 + .64 * rise);
    float line = exp(-abs(n - .87) * min(12.,px * .3));
    float foot = exp(-18. * dot(s + vec2(.22,.61),s + vec2(.22,.61)));
    vec2 lamp = s - vec2(.26,.43);
    float glint = exp(-32. * dot(lamp,lamp));
    vec3 c = (vec3(.31,.75,1.) * (line * .72 + foot * .35) + vec3(2.1,1.98,1.55) * glint) * shell;
    c += vec3(.48,.65,.78) * wave * .68;
    float k = smoothstep(.0,.15,age) * (1. - pop) * seen;
    float a = shell * ((1. - smoothstep(.65,1.1,n)) * .42 + line * .38) + .38 * wave;
    gl_FragColor = vec4(c * k, min(a,1.) * k);
    return;
  }` : ''}
  /* half a bubble: a bright rim, a small lamp in it and the lamp's light gathered on the far side */
  vec3 v = unit(cameraPosition - P), side = unit(cross(vec3(0., 0., 1.), v)), up = cross(v, side);
  vec3 n = unit(side * q.x + up * q.y + v * sqrt(max(0., 1. - r)));
  float f = .03 + .97 * pow(1. - max(dot(n, v), 0.), 4.);
  vec3 l = unit(FLAME - P), c = airAt(reflect(-v, n), 2.) * f; float a = f * .75;
  c += lampOn(P) * (.55 * pow(max(dot(n, unit(l + v)), 0.), 90.) + .10 * pow(max(dot(-n, unit(l + v * .2)), 0.), 6.));
  c += candleOn(P) * .5 * pow(max(dot(n, unit(unit(CANDLE - P) + v)), 0.), 120.);
  float edge = smoothstep(1., 1. - 3. / max(px, 3.), r), k = edge * K.y * min(1., px / 1.5);
  gl_FragColor = vec4(min(c, vec3(8.)) * k, a * k);
}`);
  if (shared.pulse) {
    const mat = foam.o.material as T.ShaderMaterial;
    mat.uniforms.demo = demo;
    // The disc writes 2 into the existing stencil. Even a large pop stays inside the waterline.
    mat.stencilWrite = true; mat.stencilFunc = T.EqualStencilFunc; mat.stencilRef = 2;
  }
  const steam = cloud(PUFFS, 40, vertex, /* glsl */ `${LIGHT}
varying vec3 K, P; varying float px;
${NOISE}
uniform float time, flick;
void main() {
  vec2 q = gl_PointCoord * 2. - 1.; float r = dot(q, q); if (r > 1. || K.y <= 0.) discard;
  float n = heap(vec3(q * 1.5 + K.z * 13., time * .55 + K.z * 7.)), a = K.y * exp(-3.2 * r) * smoothstep(.22, .74, n) * (1. - r);
  vec3 l = FLAME - P, v = unit(P - cameraPosition); float through = .35 + 1.9 * pow(max(dot(v, unit(l)), 0.), 7.);
  vec3 c = vec3(1., .66, .36) * flick * .0021 * through / (dot(l, l) + .004) + vec3(.040, .040, .046);
  gl_FragColor = vec4(c * a, a * .55);
}`);
  interface Bit { x: number; y: number; z: number; r: number; age: number; life: number; vx: number; vy: number; seed: number }
  const bits: Bit[] = [], puffs: Bit[] = [];
  let seed = 7; const rnd = (): number => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  let owed = 0, owedPuff = 0;
  return {
    group,
    /** a ball of radius R at (x, y) going (vx, vy), as lively as `heat` */
    feed(dt: number, x: number, y: number, vx: number, vy: number, R: number, heat: number, steamy = heat): void {
      owed += dt * 340 * heat; owedPuff += dt * 42 * steamy;
      while (owed > 1) { owed--; if (bits.length >= BUBBLES) bits.shift(); const a = rnd() * 6.283, k = R * (.80 + .42 * rnd() ** 2); bits.push({ x: x + Math.cos(a) * k, y: y + Math.sin(a) * k, z: 0, r: .00018 + .00072 * rnd() ** 2.4, age: 0, life: .25 + 1.5 * rnd() ** 2, vx: vx * .22 + Math.cos(a) * .010, vy: vy * .22 + Math.sin(a) * .010, seed: rnd() }); }
      while (owedPuff > 1) { owedPuff--; if (puffs.length >= PUFFS) puffs.shift(); puffs.push({ x: x + (rnd() - .5) * R, y: y + (rnd() - .5) * R, z: DISH.water + R * 1.1, r: .0035 + .002 * rnd(), age: 0, life: 1.3 + .9 * rnd(), vx: vx * .16, vy: vy * .16, seed: rnd() }); }
    },
    step(dt: number, height: (x: number, y: number) => number): void {
      for (const set of [bits, puffs]) for (let i = set.length - 1; i >= 0; i--) { const b = set[i]!; b.age += dt; if (b.age > b.life) { set.splice(i, 1); continue; } b.x += b.vx * dt; b.y += b.vy * dt; const f = Math.exp(-dt * (set === bits ? 5 : 1.2)); b.vx *= f; b.vy *= f; }
      for (let i = 0; i < BUBBLES; i++) { const b = bits[i]; foam.k[3 * i + 1] = 0; if (!b) continue; const R = b.r; foam.p.set([b.x, b.y, DISH.water + height(b.x, b.y) + R * .45], 3 * i); foam.k.set([2 * R * Math.min(1, .4 + b.age * 6), Math.min(1, (b.life - b.age) * 12), b.seed], 3 * i); }
      for (let i = 0; i < PUFFS; i++) { const b = puffs[i]; steam.k[3 * i + 1] = 0; if (!b) continue; const t = b.age / b.life; b.z += dt * .030; b.x += dt * .006 * Math.sin(b.age * 3 + b.seed * 9); steam.p.set([b.x, b.y, b.z], 3 * i); steam.k.set([(b.r + .017 * t ** .8) * 2, .95 * Math.min(1, b.age * 7) * (1 - t) ** 1.5, b.seed], 3 * i); }
      for (const c of [foam, steam]) { c.o.geometry.getAttribute('position').needsUpdate = true; c.o.geometry.getAttribute('kind').needsUpdate = true; }
    },
    explain(dt: number): void { demo.value = shared.pulse?.value.z === 2 ? demo.value + dt : 0; },
    clear(): void { bits.length = puffs.length = 0; },
    face(_camera: T.PerspectiveCamera, tall: number): void { for (const c of [foam, steam]) (c.o.material as T.ShaderMaterial).uniforms.tall!.value = tall / 2; foam.o.visible = bits.length > 0 || shared.pulse?.value.z === 2; steam.o.visible = puffs.length > 0; },
  };
}
